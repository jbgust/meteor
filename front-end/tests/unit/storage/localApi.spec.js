// Les appels /motors, /propellants et /rockets servis depuis le navigateur, avec les réponses du back-end.
import 'fake-indexeddb/auto'
import axios from 'axios'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createLocalAdapter, localResource } from '../../../src/modules/storage/localApi.mjs'
import { clearAll, closeDatabase } from '../../../src/modules/storage/localDatabase.mjs'
import { extractIdFromHateoasResponse } from '../../../src/modules/utils.mjs'

let api
let fallback

beforeEach(async () => {
    fallback = vi.fn(async config => ({ data: 'backend', status: 200, statusText: 'OK', headers: {}, config }))
    api = axios.create({ baseURL: 'http://localhost:8090' })
    api.defaults.adapter = createLocalAdapter(fallback)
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
        expect(fallback).not.toHaveBeenCalled()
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

describe('Appels hors stockage local', () => {
    it('partent vers le back-end', async () => {
        expect((await api.post('/compute', {})).data).toBe('backend')
        expect(fallback).toHaveBeenCalledTimes(1)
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
