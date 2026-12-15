import { describe, expect, it, vi } from 'vitest'
import {
    bestSimFile,
    downloadMotor,
    fetchMetadata,
    MAX_SEARCH_RESULTS,
    searchMotors,
    searchRequest,
    ThrustCurveError
} from '../../src/modules/thrustCurveOrg.mjs'

const ENG = `; AeroTech H128W
H128W 29 194 14 0.09408 0.2016 AT
   0.024 102.423
   0.5 180
   1.3 0.0
`
const H128 = { motorId: 'h128', manufacturerAbbrev: 'AeroTech', designation: 'H128W', dataFiles: 2 }

const base64 = text => btoa(text)

function fakeFetch(body, ok = true, status = 200) {
    return vi.fn().mockResolvedValue({ ok, status, json: () => Promise.resolve(body) })
}

describe('searchRequest', () => {
    it('sends only the filled filters', () => {
        expect(searchRequest({ name: ' H128 ', impulseClass: 'H', diameter: '29', manufacturer: 'AeroTech' })).toEqual({
            maxResults: MAX_SEARCH_RESULTS, commonName: 'H128', impulseClass: 'H', diameter: 29, manufacturer: 'AeroTech', availability: 'available'
        })
        expect(searchRequest({ name: '', impulseClass: null })).toEqual({ maxResults: MAX_SEARCH_RESULTS, availability: 'available' })
    })

    it('can search by designation', () => {
        expect(searchRequest({ name: 'H128W' }, 'designation')).toMatchObject({ designation: 'H128W' })
    })

    it('can search the motors that are no longer sold', () => {
        expect(searchRequest({ availableOnly: false })).toEqual({ maxResults: MAX_SEARCH_RESULTS })
    })
})

describe('searchMotors', () => {
    it('posts the search and keeps the motors with a thrust curve', async () => {
        const fetchFn = fakeFetch({ matches: 120, results: [H128, { motorId: 'x', dataFiles: 0 }] })
        const result = await searchMotors({ impulseClass: 'H' }, fetchFn)
        expect(result).toEqual({ motors: [H128], total: 120 })
        const [url, options] = fetchFn.mock.calls[0]
        expect(url).toBe('https://www.thrustcurve.org/api/v1/search.json')
        expect(options.method).toBe('POST')
        expect(JSON.parse(options.body)).toMatchObject({ impulseClass: 'H' })
    })

    it('searches by designation when no common name matches', async () => {
        const fetchFn = vi.fn()
            .mockResolvedValueOnce({ ok: true, json: () => Promise.resolve({ matches: 0, results: [] }) })
            .mockResolvedValueOnce({ ok: true, json: () => Promise.resolve({ matches: 1, results: [H128] }) })
        const result = await searchMotors({ name: 'H128W' }, fetchFn)
        expect(result.motors).toEqual([H128])
        expect(JSON.parse(fetchFn.mock.calls[0][1].body)).toMatchObject({ commonName: 'H128W' })
        expect(JSON.parse(fetchFn.mock.calls[1][1].body)).toMatchObject({ designation: 'H128W' })
    })

    it('does not search again without name', async () => {
        const fetchFn = fakeFetch({ matches: 0, results: [] })
        await searchMotors({ impulseClass: 'O' }, fetchFn)
        expect(fetchFn).toHaveBeenCalledTimes(1)
    })

    it('never sends the METEOR token', async () => {
        const fetchFn = fakeFetch({ results: [] })
        await searchMotors({}, fetchFn)
        expect(fetchFn.mock.calls[0][1].headers).toEqual({ 'Content-Type': 'application/json' })
    })

    it('fails when thrustcurve.org answers an error', async () => {
        await expect(searchMotors({}, fakeFetch({}, false, 500))).rejects.toThrow(ThrustCurveError)
    })
})

describe('fetchMetadata', () => {
    it('gives the sorted manufacturers, the diameters and the impulse classes', async () => {
        const fetchFn = fakeFetch({
            manufacturers: [{ name: 'Estes Industries', abbrev: 'Estes' }, { name: 'AeroTech', abbrev: 'AeroTech' }],
            diameters: [18, 29], impulseClasses: ['A', 'B']
        })
        expect(await fetchMetadata(fetchFn)).toEqual({ manufacturers: ['AeroTech', 'Estes'], diameters: [18, 29], impulseClasses: ['A', 'B'] })
    })

    it('fails when thrustcurve.org answers an error', async () => {
        await expect(fetchMetadata(fakeFetch({}, false, 503))).rejects.toThrow(ThrustCurveError)
    })
})

describe('bestSimFile', () => {
    it('prefers the certification data, then the manufacturer, then the users', () => {
        const files = [
            { simfileId: 'user', source: 'user', format: 'RASP', data: 'x' },
            { simfileId: 'mfr', source: 'mfr', format: 'RASP', data: 'x' },
            { simfileId: 'cert', source: 'cert', format: 'RASP', data: 'x' }
        ]
        expect(bestSimFile(files).simfileId).toBe('cert')
        expect(bestSimFile(files.slice(0, 2)).simfileId).toBe('mfr')
    })

    it('ignores the files that are not RASP files', () => {
        expect(bestSimFile([{ source: 'cert', format: 'RockSim', data: 'x' }])).toBeNull()
        expect(bestSimFile(undefined)).toBeNull()
    })
})

describe('downloadMotor', () => {
    it('downloads the RASP file and gives the motor of the rocket', async () => {
        const fetchFn = fakeFetch({ results: [{ motorId: 'h128', source: 'cert', format: 'RASP', data: base64(ENG) }] })
        const motor = await downloadMotor(H128, fetchFn)
        expect(motor).toMatchObject({ description: 'AeroTech H128W', diameter: 29, length: 194, propellantMassInGram: 94.1, dryMassInGram: 107.5 })
        expect(motor.thrustCurve[0]).toEqual({ timeInSecond: 0, thrustInNewton: 0 })
        expect(JSON.parse(fetchFn.mock.calls[0][1].body)).toEqual({ motorIds: ['h128'], format: 'RASP', data: 'file' })
    })

    it('fails without thrust curve', async () => {
        await expect(downloadMotor(H128, fakeFetch({ results: [] }))).rejects.toThrow(ThrustCurveError)
    })
})
