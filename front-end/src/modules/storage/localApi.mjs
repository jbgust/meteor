// Adaptateur Axios qui remplace le back-end : /motors, /propellants et /rockets sont servis depuis le navigateur
// (IndexedDB), /compute, /export/rasp et /rocket/compute par les calculs JavaScript, avec les mêmes réponses que le
// back-end : les écrans n'ont pas à changer. Aucun appel ne part vers un serveur.
import { AxiosError } from 'axios'
import { get, getAll, MOTORS, newId, PROPELLANTS, put, remove, ROCKETS } from './localDatabase.mjs'
import { MOTOR, RASP, ROCKET } from '../computation/computationHandlers.mjs'
import { runComputation } from '../computation/computationClient.mjs'

const RESOURCE_PATTERN = /^\/?(motors|propellants|rockets)(?:\/([^/?#]+))?\/?(?:[?#].*)?$/
const MAX_ROCKET_NAME_LENGTH = 256
const MAX_ROCKET_DESCRIPTION_LENGTH = 1000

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

const COMPUTATION_PATTERN = /^\/?(compute(?:\/[a-z]+)?|export\/rasp|rocket\/compute)\/?(?:[?#].*)?$/

// grain calculé par chaque URL du back-end, le grain creux utilise /compute
const GRAIN_TYPES = {
    compute: 'HOLLOW',
    'compute/finocyl': 'FINOCYL',
    'compute/star': 'STAR',
    'compute/endburner': 'END_BURNER',
    'compute/moonburner': 'MOON_BURNER',
    'compute/cslot': 'C_SLOT',
    'compute/rodtube': 'ROD_TUBE'
}

/** Calcul visé par une requête Axios ({ kind, grainType }), ou null. */
export function localComputation(url = '') {
    const match = COMPUTATION_PATTERN.exec(url)
    if (!match) {
        return null
    }
    const path = match[1]
    if (path === 'export/rasp') {
        return { kind: RASP }
    }
    if (path === 'rocket/compute') {
        return { kind: ROCKET }
    }
    return GRAIN_TYPES[path] ? { kind: MOTOR, grainType: GRAIN_TYPES[path] } : null
}

/** Propergol personnalisé enregistré dans le navigateur ({ unit, json }), ou null pour un propergol du catalogue. */
async function findCustomPropellant(propellantId) {
    if (!propellantId) {
        return null
    }
    const id = String(propellantId)
    return (await get(PROPELLANTS, id)) || (id.startsWith('CUSTOM_') ? await get(PROPELLANTS, id.substring(7)) : null) || null
}

async function handleComputationRequest({ kind, grainType }, body) {
    if (kind === ROCKET) {
        return runComputation(ROCKET, { request: body })
    }
    const request = kind === RASP ? body : { ...body, grainType: body.grainType || grainType }
    const motorRequest = kind === RASP ? body.computationRequest || {} : request
    const customPropellant = await findCustomPropellant(motorRequest.propellantId)
    return runComputation(kind, {
        request,
        customPropellant: customPropellant && { unit: customPropellant.unit, json: customPropellant.json }
    })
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
 * Réponse simulée par les tests e2e (commande cy.mockApi), uniquement sous Cypress : les appels ne passent plus par
 * le réseau, cy.intercept ne les voit pas. undefined quand aucune simulation ne répond.
 */
function mockedResponse(method, url, body) {
    const mocks = typeof window !== 'undefined' && window.Cypress && window.__meteorApiMocks
    if (!mocks) {
        return undefined
    }
    const path = '/' + (url || '').replace(/^\/+/, '').replace(/[?#].*$/, '')
    const mock = [...mocks].reverse().find(m => m.method === method.toUpperCase() && m.path === path)
    return mock ? mock.handler(body) : undefined
}

async function handleRequest(config) {
    const method = config.method || 'get'
    const mocked = mockedResponse(method, config.url, parseBody(config.data))
    if (mocked !== undefined) {
        return mocked
    }
    const resource = localResource(config.url)
    if (resource) {
        return handleLocalRequest(method, resource, parseBody(config.data))
    }
    const computation = localComputation(config.url)
    if (computation && method.toUpperCase() === 'POST') {
        return handleComputationRequest(computation, parseBody(config.data))
    }
    throw new LocalApiError(404)
}

/** Adaptateur Axios : stockage local et calculs dans le navigateur, une erreur 404 pour toute autre URL. */
export function createLocalAdapter() {
    return async config => {
        let result
        try {
            result = await handleRequest(config)
        } catch (error) {
            if (!(error instanceof LocalApiError)) {
                throw new AxiosError(error.message, AxiosError.ERR_BAD_REQUEST, config, null)
            }
            const response = { data: error.data, status: error.status, statusText: String(error.status), headers: {}, config, request: null }
            throw new AxiosError(error.message, error.status >= 500 ? AxiosError.ERR_BAD_RESPONSE : AxiosError.ERR_BAD_REQUEST,
                config, null, response)
        }
        const { status, data } = result
        const response = { data, status, statusText: String(status), headers: {}, config, request: null }
        if (status >= 400) {
            throw new AxiosError(`Request failed with status code ${status}`, AxiosError.ERR_BAD_REQUEST, config, null, response)
        }
        return response
    }
}

/** Fait passer tous les appels d'une instance Axios par le navigateur (stockage et calculs). */
export function installLocalApi(axios) {
    axios.defaults.adapter = createLocalAdapter()
}
