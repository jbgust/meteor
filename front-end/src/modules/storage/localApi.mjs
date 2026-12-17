// Axios adapter that replaces the back-end: /motors, /propellants and /rockets are served from the browser
// (IndexedDB), /compute, /export/rasp and /rocket/compute by the JavaScript computations, with the same responses as
// the back-end: the screens don't have to change. No call goes to a server.
import { AxiosError } from 'axios'
import { get, getAll, MOTORS, newId, PROPELLANTS, put, remove, ROCKETS } from './localDatabase.mjs'
import { MOTOR, RASP, ROCKET } from '../computation/computationHandlers.mjs'
import { runComputation } from '../computation/computationClient.mjs'

const RESOURCE_PATTERN = /^\/?(motors|propellants|rockets)(?:\/([^/?#]+))?\/?(?:[?#].*)?$/
const MAX_ROCKET_NAME_LENGTH = 256
const MAX_ROCKET_DESCRIPTION_LENGTH = 1000

/** Resource targeted by an Axios request, or null when it isn't handled by the local storage. */
export function localResource(url = '') {
    if (/^https?:\/\//.test(url)) {
        return null
    }
    const match = RESOURCE_PATTERN.exec(url)
    return match ? { store: match[1], id: match[2] ? decodeURIComponent(match[2]) : null } : null
}

const sameName = (a, b) => (a || '').trim().toLowerCase() === (b || '').trim().toLowerCase()

export const sortByName = items => [...items].sort((a, b) => (a.name || '').localeCompare(b.name || '', undefined, { sensitivity: 'base' }))

/** HAL representation of a motor or a propellant, like Spring Data REST. */
const withLinks = (store, item) => ({ ...item, _links: { self: { href: `/${store}/${item.id}` } } })

const HAL_COLLECTION = { [MOTORS]: 'motors', [PROPELLANTS]: 'meteorPropellants' }

/** Fields saved for each resource, from the body of a POST or PUT request. */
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
        // uniqueness constraint of the database: the back-end returns 409
        throw new LocalApiError(409)
    }
}

const COMPUTATION_PATTERN = /^\/?(compute(?:\/[a-z]+)?|export\/rasp|rocket\/compute)\/?(?:[?#].*)?$/

// grain computed by each URL of the back-end, the hollow grain uses /compute
const GRAIN_TYPES = {
    compute: 'HOLLOW',
    'compute/finocyl': 'FINOCYL',
    'compute/star': 'STAR',
    'compute/endburner': 'END_BURNER',
    'compute/moonburner': 'MOON_BURNER',
    'compute/cslot': 'C_SLOT',
    'compute/rodtube': 'ROD_TUBE'
}

/** Computation targeted by an Axios request ({ kind, grainType }), or null. */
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

/** Custom propellant saved in the browser ({ unit, json }), or null for a propellant of the catalog. */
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

/** Handles a request on the local storage: { status, data }. */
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
 * Response mocked by the e2e tests (cy.mockApi command), only under Cypress: the calls no longer go through the
 * network, cy.intercept doesn't see them. undefined when no mock answers.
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

/** Axios adapter: local storage and computations in the browser, a 404 error for any other URL. */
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

/** Routes all the calls of an Axios instance through the browser (storage and computations). */
export function installLocalApi(axios) {
    axios.defaults.adapter = createLocalAdapter()
}
