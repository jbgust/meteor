// Commercial motors of thrustcurve.org (the database used by OpenRocket), through its public API.
// fetch is used instead of Axios on purpose: the global Axios instance is bound to the local adapter (browser storage
// and computation), it cannot reach another site. This is the only feature that needs the network.

import { motorFromEng, parseEngFile } from './engFile.mjs'

export const THRUSTCURVE_URL = 'https://www.thrustcurve.org'
const API_URL = `${THRUSTCURVE_URL}/api/v1`
export const MAX_SEARCH_RESULTS = 100
// thrust curve sources, from the most reliable: certification test, manufacturer, user
const SOURCE_PRIORITY = ['cert', 'mfr', 'user']

export class ThrustCurveError extends Error {
}

async function post(path, body, fetchFn) {
    const response = await fetchFn(`${API_URL}/${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
    })
    if (!response.ok) {
        throw new ThrustCurveError(`thrustcurve.org answered ${response.status}`)
    }
    return response.json()
}

/**
 * Manufacturers, diameters and impulse classes to filter the search.
 */
export async function fetchMetadata(fetchFn = fetch) {
    const response = await fetchFn(`${API_URL}/metadata.json`)
    if (!response.ok) {
        throw new ThrustCurveError(`thrustcurve.org answered ${response.status}`)
    }
    const metadata = await response.json()
    return {
        manufacturers: (metadata.manufacturers || []).map(manufacturer => manufacturer.abbrev).filter(Boolean).sort(),
        diameters: metadata.diameters || [],
        impulseClasses: metadata.impulseClasses || []
    }
}

/**
 * Search request: empty filters are not sent, only the motors that can be bought by default.
 * thrustcurve.org only finds exact names: the common name (H128) or the designation (H128W).
 * @param nameField 'commonName' or 'designation'
 */
export function searchRequest({ name, impulseClass, diameter, manufacturer, availableOnly = true } = {}, nameField = 'commonName') {
    const request = { maxResults: MAX_SEARCH_RESULTS }
    const text = (name || '').trim()
    if (text) request[nameField] = text
    if (impulseClass) request.impulseClass = impulseClass
    if (diameter) request.diameter = Number(diameter)
    if (manufacturer) request.manufacturer = manufacturer
    if (availableOnly) request.availability = 'available'
    return request
}

/**
 * Motors matching the filters, only those with a thrust curve.
 * @return { motors, total }: total is the number of matching motors, more than motors.length when the result is truncated
 */
export async function searchMotors(filters, fetchFn = fetch) {
    let response = await post('search.json', searchRequest(filters), fetchFn)
    if (!response.matches && (filters?.name || '').trim()) {
        response = await post('search.json', searchRequest(filters, 'designation'), fetchFn)
    }
    const motors = (response.results || []).filter(motor => motor.dataFiles > 0)
    return { motors, total: response.matches ?? motors.length }
}

/**
 * Best RASP file of a motor: certification data first, then the manufacturer and the users.
 */
export function bestSimFile(results) {
    const files = (results || []).filter(result => result.format === 'RASP' && result.data)
    const rank = file => {
        const index = SOURCE_PRIORITY.indexOf(file.source)
        return index < 0 ? SOURCE_PRIORITY.length : index
    }
    return files.sort((a, b) => rank(a) - rank(b))[0] || null
}

function decodeBase64(data) {
    const bytes = Uint8Array.from(atob(data), character => character.charCodeAt(0))
    return new TextDecoder().decode(bytes)
}

/**
 * Motor of the rocket from a motor of the search: its RASP file is downloaded and parsed.
 * @param searchResult motor of searchMotors
 */
export async function downloadMotor(searchResult, fetchFn = fetch) {
    const response = await post('download.json', { motorIds: [searchResult.motorId], format: 'RASP', data: 'file' }, fetchFn)
    const file = bestSimFile(response.results)
    if (!file) {
        throw new ThrustCurveError(`No thrust curve for ${searchResult.designation}`)
    }
    const [engMotor] = parseEngFile(decodeBase64(file.data))
    return {
        ...motorFromEng(engMotor),
        description: [searchResult.manufacturerAbbrev, searchResult.designation].filter(Boolean).join(' ') || motorFromEng(engMotor).description
    }
}
