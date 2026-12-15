import { describe, expect, it } from 'vitest'
import {
    addToComparison,
    bestEntries,
    canAddToComparison,
    comparisonEntry,
    COMPARISON_STORAGE_KEY,
    MAX_COMPARED_SIMULATIONS,
    readComparison,
    removeFromComparison,
    writeComparison
} from '../../src/modules/simulationComparison.mjs'
import { defaultRocket } from '../../src/modules/rocketDesign.mjs'

const form = defaultRocket({ description: 'H150', propellantMassInGram: 200, thrustCurve: [] })
const result = {
    stability: { stabilityMargin: 1.8 },
    warnings: ['LOW_RAIL_EXIT_VELOCITY'],
    flight: {
        apogee: 512, timeToApogee: 9.5, maxVelocity: 140, maxMach: 0.41, railExitVelocity: 14,
        groundHitVelocity: 5.2, flightTime: 60,
        trajectory: [{ time: 0, altitude: 0, velocity: 0, acceleration: 0 }, { time: 1, altitude: 50, velocity: 90, acceleration: 80 }]
    }
}

const entry = (id, values = {}) => ({ id, label: `S${id}`, trajectory: [], ...values })

function memoryStorage() {
    const items = {}
    return {
        getItem: key => key in items ? items[key] : null,
        setItem: (key, value) => { items[key] = String(value) },
        removeItem: key => { delete items[key] },
        items
    }
}

describe('comparisonEntry', () => {
    it('keeps the results of the simulation', () => {
        expect(comparisonEntry(result, form, ' Horizon ', 7)).toMatchObject({
            id: 7, label: 'Horizon', motorName: 'H150', stabilityMargin: 1.8, apogee: 512, timeToApogee: 9.5,
            maxVelocity: 140, maxMach: 0.41, railExitVelocity: 14, groundHitVelocity: 5.2, flightTime: 60,
            warnings: ['LOW_RAIL_EXIT_VELOCITY']
        })
    })

    it('keeps the liftoff mass of the rocket', () => {
        const entryValue = comparisonEntry(result, form, 'Horizon', 7)
        expect(entryValue.liftoffMass).toBeGreaterThan(200)
    })

    it('keeps only time, altitude and velocity of the trajectory', () => {
        expect(comparisonEntry(result, form, 'Horizon', 7).trajectory).toEqual([
            { time: 0, altitude: 0, velocity: 0 }, { time: 1, altitude: 50, velocity: 90 }])
    })

    it('is named after the motor without label', () => {
        expect(comparisonEntry(result, form, '  ', 7).label).toBe('H150')
    })

    it('is null without flight', () => {
        expect(comparisonEntry({ stability: {} }, form, 'x')).toBeNull()
        expect(comparisonEntry(null, form, 'x')).toBeNull()
    })
})

describe('comparison list', () => {
    it('adds an entry at the end', () => {
        expect(addToComparison([entry(1)], entry(2)).map(e => e.id)).toEqual([1, 2])
    })

    it(`keeps at most ${MAX_COMPARED_SIMULATIONS} entries`, () => {
        const full = Array.from({ length: MAX_COMPARED_SIMULATIONS }, (_, i) => entry(i))
        expect(canAddToComparison(full)).toBe(false)
        expect(addToComparison(full, entry(99))).toBe(full)
        expect(canAddToComparison(full.slice(1))).toBe(true)
    })

    it('ignores a null entry', () => {
        expect(addToComparison([], null)).toEqual([])
    })

    it('removes an entry', () => {
        expect(removeFromComparison([entry(1), entry(2)], 1).map(e => e.id)).toEqual([2])
    })
})

describe('bestEntries', () => {
    it('gives the highest apogee, velocities and the lowest landing velocity', () => {
        const entries = [
            entry(1, { apogee: 500, maxVelocity: 150, railExitVelocity: 12, groundHitVelocity: 6 }),
            entry(2, { apogee: 600, maxVelocity: 140, railExitVelocity: 18, groundHitVelocity: 4 })
        ]
        expect(bestEntries(entries)).toEqual({ apogee: 2, maxVelocity: 1, railExitVelocity: 2, groundHitVelocity: 2 })
    })

    it('gives no best value with a single entry or equal values', () => {
        expect(bestEntries([entry(1, { apogee: 500 })])).toEqual({})
        expect(bestEntries([entry(1, { apogee: 500 }), entry(2, { apogee: 500 })])).toEqual({})
    })
})

describe('comparison storage', () => {
    it('writes and reads the entries', () => {
        const storage = memoryStorage()
        writeComparison(storage, [entry(1), entry(2)])
        expect(readComparison(storage).map(e => e.id)).toEqual([1, 2])
    })

    it('removes the stored value when the list is empty', () => {
        const storage = memoryStorage()
        writeComparison(storage, [entry(1)])
        writeComparison(storage, [])
        expect(storage.items[COMPARISON_STORAGE_KEY]).toBeUndefined()
    })

    it.each([['nothing', null], ['invalid JSON', '{'], ['an object', '{"id":1}']])('reads an empty list from %s', (_, value) => {
        const storage = memoryStorage()
        if (value !== null) storage.setItem(COMPARISON_STORAGE_KEY, value)
        expect(readComparison(storage)).toEqual([])
    })

    it('ignores invalid entries', () => {
        const storage = memoryStorage()
        storage.setItem(COMPARISON_STORAGE_KEY, JSON.stringify([null, { id: 1 }, entry(2)]))
        expect(readComparison(storage).map(e => e.id)).toEqual([2])
    })
})
