// Export et import des données du navigateur, avec les fichiers d'exemple du dossier export/.
import 'fake-indexeddb/auto'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { buildBackup, countStoredItems, ImportError, importBackup, parseImport } from '../../../src/modules/storage/backup.mjs'
import { clearAll, closeDatabase, getAll, MOTORS, PROPELLANTS, ROCKETS } from '../../../src/modules/storage/localDatabase.mjs'
import horizon from '../../../../export/horizon.json'
import meteorV3 from '../../../../export/meteor-v3.json'
import customPropellantMotor from '../../../../export/moteur-propergol-personnalise.json'
import finocyl from '../../../../export/moteur-finocyl.json'

beforeEach(() => clearAll())
afterEach(() => closeDatabase())

const text = content => JSON.stringify(content)

async function expectImportError(content, code) {
    let error
    try {
        await importBackup(typeof content === 'string' ? content : text(content))
    } catch (e) {
        error = e
    }
    expect(error).toBeInstanceOf(ImportError)
    expect(error.code).toBe(code)
}

describe('Import des fichiers d\'exemple', () => {
    for (const [file, content, expected] of [
        ['meteor-v3.json', meteorV3, { motors: 1, propellants: 0, rockets: 0 }],
        ['horizon.json', horizon, { motors: 1, propellants: 0, rockets: 1 }],
        ['moteur-propergol-personnalise.json', customPropellantMotor, { motors: 1, propellants: 1, rockets: 0 }],
        ['moteur-finocyl.json', finocyl, { motors: 1, propellants: 0, rockets: 0 }]
    ]) {
        it(`importe ${file}`, async () => {
            const result = await importBackup(text(content))
            expect(result).toMatchObject({ ...expected, renamed: [], missingPropellants: [] })
            expect(await countStoredItems()).toEqual(expected)
        })
    }

    it('garde le lien entre la fusée Horizon et son moteur', async () => {
        await importBackup(text(horizon))
        const [rocket] = await getAll(ROCKETS)
        const [motor] = await getAll(MOTORS)
        expect(rocket.rocket.motor.motorId).toBe(motor.id)
        expect(JSON.parse(motor.json)).toMatchObject({ version: 3, propellantId: 'KNSB_COARSE', grainType: 'HOLLOW' })
    })

    it('garde le lien entre le moteur et son propergol personnalisé', async () => {
        await importBackup(text(customPropellantMotor))
        const [propellant] = await getAll(PROPELLANTS)
        const [motor] = await getAll(MOTORS)
        expect(JSON.parse(motor.json).propellantId).toBe(propellant.id)
        expect(propellant.unit).toBe('SI')
    })
})

describe('Fusion avec les données du navigateur', () => {
    it('remplace un élément déjà importé (même id)', async () => {
        await importBackup(text(horizon))
        const result = await importBackup(text(horizon))
        expect(result.renamed).toEqual([])
        expect(await countStoredItems()).toEqual({ motors: 1, propellants: 0, rockets: 1 })
    })

    it('renomme un nouvel élément dont le nom est déjà pris', async () => {
        await importBackup(text(meteorV3))
        const copy = structuredClone(meteorV3)
        copy.motors[0].id = 'autre-id'
        const result = await importBackup(text(copy))
        expect(result.renamed).toEqual([{ type: 'motor', from: 'Meteor V3', to: 'Meteor V3 (2)' }])
        expect((await getAll(MOTORS)).map(motor => motor.name).sort()).toEqual(['Meteor V3', 'Meteor V3 (2)'])
    })

    it('signale un moteur dont le propergol personnalisé manque', async () => {
        const motorOnly = { ...customPropellantMotor, propellants: [] }
        expect((await importBackup(text(motorOnly))).missingPropellants).toEqual(['Meteor V3 KNDX'])
    })
})

describe('Export', () => {
    it('ré-importe ce qu\'il exporte', async () => {
        await importBackup(text(horizon))
        await importBackup(text(customPropellantMotor))
        const exported = await buildBackup(new Date('2026-12-14T10:00:00Z'))
        expect(exported).toMatchObject({ format: 'meteor-export', version: 1, exportedAt: '2026-12-14T10:00:00.000Z' })
        expect(exported.motors.map(motor => motor.name)).toEqual(['Meteor V3', 'Meteor V3 KNDX'])
        expect(exported.rockets[0].rocket).toEqual(horizon.rockets[0].rocket)

        await clearAll()
        await importBackup(text(exported))
        expect(await buildBackup(new Date('2026-12-14T10:00:00Z'))).toEqual(exported)
    })
})

describe('Fichiers refusés', () => {
    it('refuse un fichier qui n\'est pas du JSON ou pas une sauvegarde', async () => {
        await expectImportError('pas du json', 'notJson')
        await expectImportError({ hello: 'world' }, 'unknownFormat')
        await expectImportError({ ...meteorV3, version: 2 }, 'unsupportedVersion')
    })

    it('n\'importe rien si un élément est invalide', async () => {
        const broken = structuredClone(horizon)
        delete broken.motors[0].motor.grainConfig
        await expectImportError(broken, 'invalidMotor')
        expect(await countStoredItems()).toEqual({ motors: 0, propellants: 0, rockets: 0 })
    })

    it('refuse un propergol invalide', async () => {
        const broken = structuredClone(customPropellantMotor)
        broken.propellants[0].propellant.density = 0
        await expectImportError(broken, 'invalidPropellant')
    })
})

describe('Anciens exports d\'un moteur seul', () => {
    it('importe un moteur au format v3', async () => {
        const legacy = { ...meteorV3.motors[0].motor, name: 'Ancien moteur', description: 'v3' }
        expect(parseImport(text(legacy)).motors[0]).toMatchObject({ name: 'Ancien moteur', description: 'v3' })
        await importBackup(text(legacy))
        expect((await getAll(MOTORS))[0].name).toBe('Ancien moteur')
    })

    it('refuse les anciens formats v1 et v2', async () => {
        const motor = { ...meteorV3.motors[0].motor, name: 'Ancien moteur' }
        await expectImportError({ ...motor, version: 1 }, 'unknownFormat')
        await expectImportError({ version: 2, measureUnit: 'SI', configs: [motor] }, 'unknownFormat')
        expect(await countStoredItems()).toEqual({ motors: 0, propellants: 0, rockets: 0 })
    })
})
