// Export et import des données du navigateur (propergols, moteurs, fusées) dans un fichier JSON.
//
// Format « meteor-export » version 1 :
// {
//   format: 'meteor-export', version: 1, exportedAt,
//   propellants: [{ id, name, description, unit, propellant }],
//   motors: [{ id, name, description, motor }],      // motor : format moteur v3 (importValidator.mjs)
//   rockets: [{ id, name, description, rocket }]     // rocket.motor.motorId : id d'un moteur
// }
// L'import accepte aussi un moteur seul aux formats v1, v2 et v3 des anciens exports METEOR.
// Les moteurs et propergols en unités impériales sont convertis en unités métriques à l'import.
import {
    convertFromVersion1ToVersion2, convertFromVersion2ToVersion3, LAST_VERSION, validateImportVersion1,
    validateImportVersion2, validateImportVersion3
} from '../importValidator.mjs'
import { isCustomPropellant, validatePropellant } from '../customPropellant.mjs'
import { sortByName } from './localApi.mjs'
import { getAll, MOTORS, newId, PROPELLANTS, putAll, ROCKETS } from './localDatabase.mjs'
import { motorToMetric, propellantToMetric } from './metricConversion.mjs'

export const EXPORT_FORMAT = 'meteor-export'
export const EXPORT_VERSION = 1

const UNITS = ['SI', 'IMPERIAL']

/** Erreur d'import ; « code » sert de clé de traduction (backup.errors.<code>). */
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

/** Contenu du fichier de sauvegarde de toutes les données du navigateur. */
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

/** Nom du fichier de sauvegarde, par exemple meteor-sauvegarde-2026-12-14.json. */
export const backupFileName = (now = new Date()) => `meteor-sauvegarde-${now.toISOString().slice(0, 10)}.json`

/** Nombre d'éléments enregistrés dans le navigateur, par type. */
export async function countStoredItems() {
    const [propellants, motors, rockets] = await Promise.all([getAll(PROPELLANTS), getAll(MOTORS), getAll(ROCKETS)])
    return { propellants: propellants.length, motors: motors.length, rockets: rockets.length }
}

const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value)
const isName = value => typeof value === 'string' && value.trim().length > 0

/** Ancien export d'un moteur seul (v1, v2 ou v3) → contenu au format meteor-export. */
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

/** Lit et vérifie le contenu d'un fichier à importer. */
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
        // le validateur complète et convertit les valeurs (« 6 » → 6) : on garde sa version du moteur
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

/** Nom libre parmi « names » : « Horizon », sinon « Horizon (2) », « Horizon (3) »… */
function freeName(name, names) {
    const taken = candidate => names.has(candidate.trim().toLowerCase())
    let candidate = name.trim()
    for (let i = 2; taken(candidate); i++) {
        candidate = `${name.trim()} (${i})`
    }
    return candidate
}

/**
 * Prépare les enregistrements d'un type : un élément déjà présent (même id) est remplacé, un nouvel élément dont
 * le nom est déjà pris est renommé.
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
 * Importe le contenu d'un fichier dans le navigateur, en une seule transaction.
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

    // moteurs dont le propergol personnalisé n'est ni dans le fichier ni dans le navigateur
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
