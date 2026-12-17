// Contrat d'interface « meteor-export » v1 (contrat/CONTRAT-EXPORT.md) : le fichier de référence et les exemples
// respectent le schéma, le navigateur les importe et son propre export respecte aussi le schéma.
import 'fake-indexeddb/auto'
import Ajv from 'ajv'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { buildBackup, importBackup } from '../../../src/modules/storage/backup.mjs'
import { clearAll, closeDatabase, getAll, MOTORS, PROPELLANTS, ROCKETS } from '../../../src/modules/storage/localDatabase.mjs'
import { buildRocketRequest, formFromSavedRocket } from '../../../src/modules/rocketDesign.mjs'
import { computeRocket } from '../../../src/modules/computation/rocketComputation.mjs'
import schema from '../../../../contrat/meteor-export-v1.schema.json'
import reference from '../../../../contrat/exemples/meteor-export-v1-reference.json'
import horizon from '../../../../export/horizon.json'
import meteorV3 from '../../../../export/meteor-v3.json'
import customPropellantMotor from '../../../../export/moteur-propergol-personnalise.json'
import finocyl from '../../../../export/moteur-finocyl.json'

beforeEach(() => clearAll())
afterEach(() => closeDatabase())

const validate = new Ajv({ allErrors: true }).compile(schema)
const isValid = content => {
    const valid = validate(content)
    if (!valid) {
        console.error(validate.errors)
    }
    return valid
}

describe('Schéma meteor-export v1', () => {
    for (const [file, content] of [
        ['contrat/exemples/meteor-export-v1-reference.json', reference],
        ['export/horizon.json', horizon],
        ['export/meteor-v3.json', meteorV3],
        ['export/moteur-propergol-personnalise.json', customPropellantMotor],
        ['export/moteur-finocyl.json', finocyl]
    ]) {
        it(`accepte ${file}`, () => {
            expect(isValid(content)).toBe(true)
        })
    }

    const invalid = mutate => {
        const content = structuredClone(reference)
        mutate(content)
        return validate(content)
    }

    it('refuse un fichier sans tableau rockets', () => {
        expect(invalid(content => delete content.rockets)).toBe(false)
    })

    it('refuse un élément sans id UUID', () => {
        expect(invalid(content => { content.motors[0].id = 42 })).toBe(false)
    })

    it('refuse un propergol personnalisé référencé avec le préfixe CUSTOM_', () => {
        expect(invalid(content => { content.motors[1].motor.propellantId = 'CUSTOM_' + content.propellants[0].id })).toBe(false)
    })

    it('refuse un grain auquel il manque un champ', () => {
        expect(invalid(content => { delete content.motors.find(item => item.motor.grainType === 'FINOCYL').motor.grainConfig.finCount })).toBe(false)
    })

    it('refuse une colonne JSON laissée en texte', () => {
        expect(invalid(content => { content.motors[0].motor = JSON.stringify(content.motors[0].motor) })).toBe(false)
    })

    it('refuse une épaisseur d\'ailerons nulle ou un profil inconnu', () => {
        expect(invalid(content => { content.rockets[1].rocket.fins.thickness = 0 })).toBe(false)
        expect(invalid(content => { content.rockets[1].rocket.fins.crossSection = 'DIAMOND' })).toBe(false)
    })

    it('accepte une fusée sans épaisseur ni profil d\'ailerons (enregistrée avant leur ajout)', () => {
        expect(invalid(content => {
            delete content.rockets[1].rocket.fins.thickness
            delete content.rockets[1].rocket.fins.crossSection
        })).toBe(true)
    })
})

describe('Import du fichier de référence dans le navigateur', () => {
    it('importe tout, sans renommage ni propergol manquant', async () => {
        const result = await importBackup(JSON.stringify(reference))
        expect(result).toMatchObject({ propellants: 2, motors: 4, rockets: 3, renamed: [], missingPropellants: [] })
    })

    it('convertit en métrique le propergol et le moteur impériaux', async () => {
        await importBackup(JSON.stringify(reference))
        const propellant = (await getAll(PROPELLANTS)).find(item => item.name === 'KNSU impérial')
        expect(propellant.unit).toBe('SI')
        expect(JSON.parse(propellant.json).density).toBeCloseTo(1.888, 2)
        const motor = JSON.parse((await getAll(MOTORS)).find(item => item.name === 'Meteor V3 impérial').json)
        expect(motor.measureUnit).toBe('SI')
        expect(motor.throatDiameter).toBeCloseTo(6, 2)
    })

    it('garde l\'épaisseur et le profil des ailerons, et calcule la fusée', async () => {
        await importBackup(JSON.stringify(reference))
        const rocket = (await getAll(ROCKETS)).find(item => item.name === 'Horizon ailerons profilés').rocket
        expect(rocket.fins).toMatchObject({ thickness: 3, crossSection: 'AIRFOIL' })
        const { flight } = computeRocket(buildRocketRequest(formFromSavedRocket(rocket)))
        expect(flight.apogee).toBeGreaterThan(0)
    })

    it('réexporte un fichier conforme au schéma', async () => {
        await importBackup(JSON.stringify(reference))
        const exported = await buildBackup(new Date('2026-12-16T10:00:00Z'))
        expect(isValid(exported)).toBe(true)
        expect(exported.motors.map(item => item.id).sort()).toEqual(reference.motors.map(item => item.id).sort())
    })
})
