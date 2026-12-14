// Adaptateur Axios qui sert les appels /motors, /propellants et /rockets depuis le navigateur (IndexedDB), avec
// les mêmes réponses que le back-end : les écrans n'ont pas à changer. Les autres appels (calculs, export RASP,
// authentification) partent toujours vers le back-end.
import { AxiosError, getAdapter } from 'axios'
import { get, getAll, MOTORS, newId, PROPELLANTS, put, remove, ROCKETS } from './localDatabase.mjs'

const RESOURCE_PATTERN = /^\/?(motors|propellants|rockets)(?:\/([^/?#]+))?\/?(?:[?#].*)?$/
const MAX_ROCKET_NAME_LENGTH = 256
const MAX_ROCKET_DESCRIPTION_LENGTH = 1000

export const isBrowserStorageEnabled = () => import.meta.env.VITE_METEOR_STORAGE !== 'server'

/** Ressource visée par une requête Axios, ou null si elle ne relève pas du stockage local. */
export function localResource(url = '') {
    if (/^https?:\/\//.test(url)) {
        return null
    }
    const match = RESOURCE_PATTERN.exec(url)
    return match ? { store: match[1], id: match[2] ? decodeURIComponent(match[2]) : null } : null
}

const sameName = (a, b) => (a || '').trim().toLowerCase() === (b || '').trim().toLowerCase()

export const sortByName = items => [...items].sort((a, b) => (a.name || '').localeCompare(b.name || '', undefined, { sensitivity: 'base' }))

/** Représentation HAL d'un moteur ou d'un propergol, comme Spring Data REST. */
const withLinks = (store, item) => ({ ...item, _links: { self: { href: `/${store}/${item.id}` } } })

const HAL_COLLECTION = { [MOTORS]: 'motors', [PROPELLANTS]: 'meteorPropellants' }

/** Champs enregistrés pour chaque ressource, à partir du corps d'une requête POST ou PUT. */
const FIELDS = {
    [MOTORS]: body => ({ name: body.name, description: body.description, json: body.json }),
    [PROPELLANTS]: body => ({ name: body.name, description: body.description, unit: body.unit, json: body.json }),
    [ROCKETS]: body => ({ name: body.name?.trim(), description: body.description, rocket: body.rocket })
}

class LocalApiError extends Error {
    constructor(status, data = '') {
        super(`Request failed with status code ${status}`)
        this.status = status
        this.data = data
    }
}

function checkRocket(body) {
    const name = body.name?.trim()
    if (!name) {
        throw new LocalApiError(400, { message: 'Rocket name is required', detail: 'Rocket name is required' })
    }
    if (name.length > MAX_ROCKET_NAME_LENGTH) {
        const detail = `Rocket name should have at most ${MAX_ROCKET_NAME_LENGTH} characters`
        throw new LocalApiError(400, { message: detail, detail })
    }
    if (body.description && body.description.length > MAX_ROCKET_DESCRIPTION_LENGTH) {
        const detail = `Rocket description should have at most ${MAX_ROCKET_DESCRIPTION_LENGTH} characters`
        throw new LocalApiError(400, { message: detail, detail })
    }
}

async function checkUniqueName(store, name, id) {
    const items = await getAll(store)
    if (items.some(item => item.id !== id && sameName(item.name, name))) {
        if (store === ROCKETS) {
            const detail = 'A rocket with this name already exists'
            throw new LocalApiError(400, { message: detail, detail })
        }
        // contrainte d'unicité de la base : le back-end renvoie 409
        throw new LocalApiError(409)
    }
}

const parseBody = data => typeof data === 'string' && data ? JSON.parse(data) : (data || {})

/** Traite une requête sur le stockage local : { status, data }. */
export async function handleLocalRequest(method, { store, id }, body) {
    const verb = method.toUpperCase()
    if (verb === 'GET' && !id) {
        const items = sortByName(await getAll(store))
        return store === ROCKETS
            ? { status: 200, data: items }
            : { status: 200, data: { _embedded: { [HAL_COLLECTION[store]]: items.map(item => withLinks(store, item)) } } }
    }
    if (verb === 'POST' && !id) {
        if (store === ROCKETS) {
            checkRocket(body)
        }
        await checkUniqueName(store, body.name, null)
        const item = { id: newId(), ...FIELDS[store](body) }
        await put(store, item)
        return { status: 201, data: store === ROCKETS ? item : withLinks(store, item) }
    }
    if (!id) {
        throw new LocalApiError(405)
    }
    const existing = await get(store, id)
    if (!existing) {
        throw new LocalApiError(404, store === ROCKETS ? { message: 'Rocket not found' } : '')
    }
    switch (verb) {
        case 'GET':
            return { status: 200, data: store === ROCKETS ? existing : withLinks(store, existing) }
        case 'PUT': {
            if (store === ROCKETS) {
                checkRocket(body)
            }
            await checkUniqueName(store, body.name, id)
            const item = { ...existing, ...FIELDS[store](body), id }
            await put(store, item)
            return { status: 200, data: store === ROCKETS ? item : withLinks(store, item) }
        }
        case 'DELETE':
            await remove(store, id)
            return { status: 204, data: '' }
        default:
            throw new LocalApiError(405)
    }
}

/**
 * Adaptateur Axios : le stockage local pour /motors, /propellants et /rockets, « fallback » pour le reste.
 * @param {function} fallback adaptateur Axios d'origine
 */
export function createLocalAdapter(fallback) {
    return async config => {
        const resource = localResource(config.url)
        if (!resource) {
            return fallback(config)
        }
        try {
            const { status, data } = await handleLocalRequest(config.method || 'get', resource, parseBody(config.data))
            return { data, status, statusText: String(status), headers: {}, config, request: null }
        } catch (error) {
            if (!(error instanceof LocalApiError)) {
                throw new AxiosError(error.message, AxiosError.ERR_BAD_REQUEST, config, null)
            }
            const response = { data: error.data, status: error.status, statusText: String(error.status), headers: {}, config, request: null }
            throw new AxiosError(error.message, error.status >= 500 ? AxiosError.ERR_BAD_RESPONSE : AxiosError.ERR_BAD_REQUEST,
                config, null, response)
        }
    }
}

/** Fait passer les appels /motors, /propellants et /rockets d'une instance Axios par le stockage local. */
export function installLocalApi(axios) {
    axios.defaults.adapter = createLocalAdapter(getAdapter(axios.defaults.adapter))
}
