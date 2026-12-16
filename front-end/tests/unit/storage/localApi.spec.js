// Les appels du back-end servis depuis le navigateur (stockage et calculs), avec les mêmes réponses.
import 'fake-indexeddb/auto'
import axios from 'axios'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createLocalAdapter, localComputation, localResource } from '../../../src/modules/storage/localApi.mjs'
import { clearAll, closeDatabase } from '../../../src/modules/storage/localDatabase.mjs'
import { extractIdFromHateoasResponse } from '../../../src/modules/utils.mjs'

let api

beforeEach(async () => {
    api = axios.create()
    api.defaults.adapter = createLocalAdapter()
    await clearAll()
})

afterEach(() => closeDatabase())

const motorRequest = (name, json = '{"version":3}') => ({ name, description: 'desc', json })

describe('Stockage local des moteurs (réponses Spring Data REST)', () => {
    it('crée, liste triée par nom, modifie et supprime un moteur', async () => {
        const created = await api.post('/motors', motorRequest('Zéphyr'))
        expect(created.status).toBe(201)
        const id = extractIdFromHateoasResponse(created)
        await api.post('/motors', motorRequest('meteor v3'))

        const list = (await api.get('/motors')).data._embedded.motors
        expect(list.map(motor => motor.name)).toEqual(['meteor v3', 'Zéphyr'])
        expect(list[1]).toMatchObject({ id, description: 'desc', json: '{"version":3}' })

        await api.put(`/motors/${id}`, motorRequest('Zéphyr 2', '{"version":3,"x":1}'))
        expect((await api.get(`/motors/${id}`)).data).toMatchObject({ name: 'Zéphyr 2', json: '{"version":3,"x":1}' })

        expect((await api.delete(`/motors/${id}`)).status).toBe(204)
        expect((await api.get('/motors')).data._embedded.motors).toHaveLength(1)
    })

    it('refuse un nom déjà pris (409), sans tenir compte de la casse', async () => {
        await api.post('/motors', motorRequest('Meteor V3'))
        await expect(api.post('/motors', motorRequest(' meteor v3 '))).rejects.toMatchObject({ response: { status: 409 } })
    })

    it('répond 404 pour un moteur inconnu', async () => {
        await expect(api.delete('/motors/inconnu')).rejects.toMatchObject({ response: { status: 404 } })
    })

    it('liste les propergols sous _embedded.meteorPropellants avec leur unité', async () => {
        await api.post('/propellants', { name: 'KNDX perso', description: '', unit: 'SI', json: '{}' })
        expect((await api.get('/propellants')).data._embedded.meteorPropellants[0]).toMatchObject({ name: 'KNDX perso', unit: 'SI' })
    })
})

describe('Stockage local des fusées (réponses de RocketDesignController)', () => {
    it('crée et liste les fusées', async () => {
        const created = await api.post('/rockets', { name: ' Horizon ', description: '', rocket: { bodyTube: {} } })
        expect(created.status).toBe(201)
        expect(created.data).toMatchObject({ name: 'Horizon', rocket: { bodyTube: {} } })
        expect((await api.get('/rockets')).data).toEqual([created.data])
    })

    it('refuse un nom vide ou déjà pris (400 avec detail)', async () => {
        await api.post('/rockets', { name: 'Horizon', rocket: {} })
        await expect(api.post('/rockets', { name: 'horizon', rocket: {} }))
            .rejects.toMatchObject({ response: { status: 400, data: { detail: 'A rocket with this name already exists' } } })
        await expect(api.post('/rockets', { name: '  ', rocket: {} }))
            .rejects.toMatchObject({ response: { status: 400, data: { detail: 'Rocket name is required' } } })
    })
})

const hollowRequest = propellantId => ({
    throatDiameter: 17.39, outerDiameter: 69, coreDiameter: 20, segmentLength: 115, numberOfSegment: 4,
    outerSurface: 'INHIBITED', endsSurface: 'EXPOSED', coreSurface: 'EXPOSED', propellantId, chamberInnerDiameter: 75,
    chamberLength: 470, measureUnit: 'SI',
    extraConfig: {
        densityRatio: 0.95, ambiantPressureInMPa: 0.101, combustionEfficiencyRatio: 0.95, erosiveBurningAreaRatioThreshold: 6,
        nozzleEfficiency: 0.85, nozzleErosionInMillimeter: 0, erosiveBurningVelocityCoefficient: 0, nozzleExpansionRatio: null,
        optimalNozzleDesign: true
    }
})

describe('Calculs dans le navigateur', () => {
    it('calcule un moteur avec un propergol du catalogue (/compute)', async () => {
        const response = await api.post('/compute', hollowRequest('KNDX'))
        expect(response.status).toBe(200)
        expect(response.data.performanceResult.motorDescription).toMatch(/^L\d+$/)
        expect(response.data.motorParameters.length).toBeGreaterThan(100)
    })

    it('calcule un moteur avec un propergol personnalisé enregistré dans le navigateur', async () => {
        const propellantJson = JSON.stringify({ density: 1.879, chamberTemperature: 1710, k: 1.1308, k2ph: 1.043, molarMass: 42.39, burnRateCoefficient: 8.26, pressureExponent: 0.319 })
        const created = await api.post('/propellants', { name: 'KNDX perso', unit: 'SI', json: propellantJson })
        const id = extractIdFromHateoasResponse(created)

        const response = await api.post('/compute', hollowRequest(id))
        expect(response.data.performanceResult.motorDescription).toMatch(/^[A-Z]\d+$/)
    })

    it('renvoie les erreurs de calcul comme le back-end (400 avec message et detail)', async () => {
        await expect(api.post('/compute', hollowRequest('inconnu')))
            .rejects.toMatchObject({ response: { status: 400, data: { detail: expect.stringContaining('custom propellant') } } })
    })

    it('exporte un fichier RASP (/export/rasp)', async () => {
        const response = await api.post('/export/rasp', {
            computationRequest: { ...hollowRequest('KNDX'), grainType: 'HOLLOW' }, delay: 'P', motorDiameter: 72, motorLength: 500,
            motorWeight: 3.2, safeKN: false
        })
        expect(response.data).toMatch(/^L\d+ 72\.0 500\.0 P [\d.]+ 3\.200 METEOR\n {4}0\.0 0\.0\n/)
    })

    it('calcule une fusée (/rocket/compute)', async () => {
        const thrustCurve = [[0, 0], [0.05, 200], [0.8, 150], [1.0, 0]].map(([timeInSecond, thrustInNewton]) => ({ timeInSecond, thrustInNewton }))
        const response = await api.post('/rocket/compute', {
            noseCone: { shape: 'OGIVE', length: 150, massInGram: 60 },
            bodyTube: { length: 600, diameter: 54, massInGram: 150 },
            fins: { count: 3, rootChord: 120, tipChord: 60, span: 70, sweepLength: 60, distanceFromAftEnd: 0, massInGram: 60 },
            masses: [],
            motor: { length: 250, diameter: 40, dryMassInGram: 250, propellantMassInGram: 150, thrustCurve },
            flight: { railLengthInMeter: 1.5, launchAltitudeInMeter: 0, dragCoefficient: 0.5, parachuteDiameter: 700, parachuteDragCoefficient: 0.75 }
        })
        expect(response.data.stability.status).toBeDefined()
        expect(response.data.flight.apogee).toBeGreaterThan(0)

        await expect(api.post('/rocket/compute', {}))
            .rejects.toMatchObject({ response: { status: 400, data: { detail: 'Nose cone is required' } } })
    })
})

describe('Appels sans équivalent dans le navigateur', () => {
    it('répondent 404, aucun appel ne part vers un serveur', async () => {
        await expect(api.post('/auth/signin', {})).rejects.toMatchObject({ response: { status: 404 } })
    })

    it('reconnaît les calculs', () => {
        expect(localComputation('/compute')).toEqual({ kind: 'motor', grainType: 'HOLLOW' })
        expect(localComputation('/compute/finocyl')).toEqual({ kind: 'motor', grainType: 'FINOCYL' })
        expect(localComputation('/export/rasp')).toEqual({ kind: 'rasp' })
        expect(localComputation('/rocket/compute')).toEqual({ kind: 'rocket' })
        expect(localComputation('/compute/inconnu')).toBeNull()
    })

    it('reconnaît seulement les ressources stockées', () => {
        expect(localResource('/motors')).toEqual({ store: 'motors', id: null })
        expect(localResource('motors/abc')).toEqual({ store: 'motors', id: 'abc' })
        expect(localResource('/rockets/abc?x=1')).toEqual({ store: 'rockets', id: 'abc' })
        expect(localResource('/rocket/compute')).toBeNull()
        expect(localResource('/export/rasp')).toBeNull()
        expect(localResource('https://example.org/motors')).toBeNull()
    })
})
