// Export and import of the browser data (propellants, motors, rockets) in a JSON file.
//
// "meteor-export" format, version 1:
// {
//   format: 'meteor-export', version: 1, exportedAt,
//   propellants: [{ id, name, description, unit, propellant }],
//   motors: [{ id, name, description, motor }],      // motor: v3 motor format (importValidator.mjs)
//   rockets: [{ id, name, description, rocket }]     // rocket.motor.motorId: id of a motor
// }
// The import also accepts a single motor in the v1, v2 and v3 formats of the old METEOR exports.
// Motors and propellants in imperial units are converted to metric units on import.
import {
    convertFromVersion1ToVersion2, convertFromVersion2ToVersion3, LAST_VERSION, validateImportVersion1,
    validateImportVersion2, validateImportVersion3
} from '../importValidator.mjs'
import { isCustomPropellant, validatePropellant } from '../customPropellant.mjs'
import { sortByName } from './localApi.mjs'
import { getAll, MOTORS, newId, PROPELLANTS, putAll, ROCKETS } from './localDatabase.mjs'
import { motorToMetric, propellantToMetric } from './metricConversion.mjs'
import { recordExport } from './backupReminder.mjs'

export const EXPORT_FORMAT = 'meteor-export'
export const EXPORT_VERSION = 1

const UNITS = ['SI', 'IMPERIAL']

/** Import error; "code" is the translation key (backup.errors.<code>). */
export class ImportError extends Error {
    constructor(code, details = {}) {
        super(code)
        this.name = 'ImportError'
        this.code = code
        this.details = details
    }
}

const parseJson = (json, fallback = {}) => {
    try {
        return JSON.parse(json)
    } catch {
        return fallback
    }
}

/** Content of the backup file of all the browser data. */
export async function buildBackup(now = new Date()) {
    const [propellants, motors, rockets] = await Promise.all([getAll(PROPELLANTS), getAll(MOTORS), getAll(ROCKETS)])
    return {
        format: EXPORT_FORMAT,
        version: EXPORT_VERSION,
        exportedAt: now.toISOString(),
        propellants: sortByName(propellants).map(({ id, name, description, unit, json }) =>
            ({ id, name, description, unit, propellant: parseJson(json) })),
        motors: sortByName(motors).map(({ id, name, description, json }) => ({ id, name, description, motor: parseJson(json) })),
        rockets: sortByName(rockets).map(({ id, name, description, rocket }) => ({ id, name, description, rocket }))
    }
}

/** Name of the backup file, for example meteor-sauvegarde-2026-12-14.json. */
export const backupFileName = (now = new Date()) => `meteor-sauvegarde-${now.toISOString().slice(0, 10)}.json`

/** Downloads the backup file of all the browser data. */
export async function downloadBackup(now = new Date()) {
    const content = JSON.stringify(await buildBackup(now), null, 2)
    const url = URL.createObjectURL(new Blob([content], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = url
    link.download = backupFileName(now)
    document.body.appendChild(link) // required for firefox
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
    recordExport(now)
}

/** Number of items saved in the browser, by type. */
export async function countStoredItems() {
    const [propellants, motors, rockets] = await Promise.all([getAll(PROPELLANTS), getAll(MOTORS), getAll(ROCKETS)])
    return { propellants: propellants.length, motors: motors.length, rockets: rockets.length }
}

const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value)
const isName = value => typeof value === 'string' && value.trim().length > 0

/** Old export of a single motor (v1, v2 or v3) → content in the meteor-export format. */
function legacyMotorToBackup(content) {
    let config = structuredClone(content)
    let propellants = []
    if (config.version === 1) {
        if (!validateImportVersion1(config)) {
            throw new ImportError('invalidMotor', { name: config.configs?.[0]?.name })
        }
        convertFromVersion1ToVersion2(config)
    }
    if (config.version === 2) {
        if (!validateImportVersion2(config)) {
            throw new ImportError('invalidMotor', { name: config.configs?.[0]?.name })
        }
        const { motor, customPropellant, name } = convertFromVersion2ToVersion3(config)
        if (customPropellant) {
            const { unit, name: propellantName, description, ...propellant } = customPropellant
            const id = newId()
            motor.propellantId = id
            propellants = [{ id, name: propellantName || name, description: description || '', unit, propellant }]
        }
        config = { ...motor, name }
    }
    const { name, description, id, ...motor } = config
    return {
        format: EXPORT_FORMAT,
        version: EXPORT_VERSION,
        propellants,
        motors: [{ id: id || newId(), name: name || 'METEOR', description: description || '', motor }],
        rockets: []
    }
}

/** Reads and checks the content of a file to import. */
export function parseImport(text) {
    let content
    try {
        content = JSON.parse(text)
    } catch {
        throw new ImportError('notJson')
    }
    if (!isObject(content)) {
        throw new ImportError('unknownFormat')
    }
    if (content.format !== EXPORT_FORMAT) {
        if (![1, 2, LAST_VERSION].includes(content.version)) {
            throw new ImportError('unknownFormat')
        }
        content = legacyMotorToBackup(content)
    }
    if (content.version !== EXPORT_VERSION) {
        throw new ImportError('unsupportedVersion', { version: content.version })
    }
    for (const key of ['propellants', 'motors', 'rockets']) {
        if (content[key] !== undefined && !Array.isArray(content[key])) {
            throw new ImportError('unknownFormat')
        }
    }

    const propellants = (content.propellants || []).map(item => {
        if (!isObject(item) || !isName(item.name) || !isObject(item.propellant) || !UNITS.includes(item.unit) ||
            !validatePropellant(item.propellant)) {
            throw new ImportError('invalidPropellant', { name: item?.name })
        }
        return { ...item, ...propellantToMetric(item.unit, item.propellant) }
    })
    const motors = (content.motors || []).map(item => {
        if (!isObject(item) || !isName(item.name) || !isObject(item.motor)) {
            throw new ImportError('invalidMotor', { name: item?.name })
        }
        // the validator completes and converts the values ("6" → 6): its version of the motor is kept
        const motor = structuredClone(item.motor)
        if (!validateImportVersion3(motor)) {
            throw new ImportError('invalidMotor', { name: item.name })
        }
        return { ...item, motor: motorToMetric(motor) }
    })
    const rockets = (content.rockets || []).map(item => {
        if (!isObject(item) || !isName(item.name) || !isObject(item.rocket)) {
            throw new ImportError('invalidRocket', { name: item?.name })
        }
        return item
    })
    return { ...content, propellants, motors, rockets }
}

/** Free name among "names": "Horizon", otherwise "Horizon (2)", "Horizon (3)"... */
function freeName(name, names) {
    const taken = candidate => names.has(candidate.trim().toLowerCase())
    let candidate = name.trim()
    for (let i = 2; taken(candidate); i++) {
        candidate = `${name.trim()} (${i})`
    }
    return candidate
}

/**
 * Prepares the records of a type: an item already present (same id) is replaced, a new item whose name is
 * already taken is renamed.
 */
function mergeItems(existing, imported, toRecord, renamed, type) {
    const byId = new Map(existing.map(item => [item.id, item]))
    const names = new Set(existing.map(item => item.name.trim().toLowerCase()))
    const records = []
    for (const item of imported) {
        const id = typeof item.id === 'string' && item.id ? item.id : newId()
        const current = byId.get(id)
        if (current) {
            names.delete(current.name.trim().toLowerCase())
        }
        const name = freeName(item.name, names)
        if (name !== item.name.trim()) {
            renamed.push({ type, from: item.name, to: name })
        }
        names.add(name.toLowerCase())
        records.push(toRecord({ ...item, id, name }))
        byId.set(id, { id, name })
    }
    return records
}

/**
 * Imports the content of a file in the browser, in a single transaction.
 * @returns {Promise<{propellants: number, motors: number, rockets: number, renamed: Array, missingPropellants: string[]}>}
 */
export async function importBackup(text) {
    const content = parseImport(text)
    const [propellants, motors, rockets] = await Promise.all([getAll(PROPELLANTS), getAll(MOTORS), getAll(ROCKETS)])
    const renamed = []

    const propellantRecords = mergeItems(propellants, content.propellants, item => ({
        id: item.id, name: item.name, description: item.description || '', unit: item.unit, json: JSON.stringify(item.propellant)
    }), renamed, 'propellant')
    const motorRecords = mergeItems(motors, content.motors, item => ({
        id: item.id, name: item.name, description: item.description || '', json: JSON.stringify(item.motor)
    }), renamed, 'motor')
    const rocketRecords = mergeItems(rockets, content.rockets, item => ({
        id: item.id, name: item.name, description: item.description || '', rocket: item.rocket
    }), renamed, 'rocket')

    // motors whose custom propellant is neither in the file nor in the browser
    const knownPropellants = new Set([...propellants, ...propellantRecords].map(item => item.id))
    const missingPropellants = content.motors
        .filter(item => isCustomPropellant(item.motor.propellantId) && !knownPropellants.has(item.motor.propellantId))
        .map(item => item.name)

    await putAll({ [PROPELLANTS]: propellantRecords, [MOTORS]: motorRecords, [ROCKETS]: rocketRecords })
    return {
        propellants: propellantRecords.length,
        motors: motorRecords.length,
        rockets: rocketRecords.length,
        renamed,
        missingPropellants
    }
}
