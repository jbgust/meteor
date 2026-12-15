// Comparison of rocket flight simulations: the user pins simulations and compares their results and curves.

import { massBreakdown } from './rocketDesign.mjs'

export const MAX_COMPARED_SIMULATIONS = 5
export const COMPARISON_STORAGE_KEY = 'meteor-rocket-comparison'

/**
 * Snapshot of a simulation, kept when the rocket is modified afterwards.
 * Only time, altitude and velocity of the trajectory are kept (stored in the browser).
 * @param result response of POST /rocket/compute
 * @param form rocket form of the simulation
 * @return null when the result has no flight
 */
export function comparisonEntry(result, form, label, id = Date.now()) {
    const flight = result?.flight
    if (!flight) return null
    return {
        id,
        label: (label || '').trim() || form?.motor?.name || '-',
        motorName: form?.motor?.name || null,
        liftoffMass: massBreakdown(form).liftoff,
        stabilityMargin: result.stability?.stabilityMargin ?? null,
        apogee: flight.apogee,
        timeToApogee: flight.timeToApogee,
        maxVelocity: flight.maxVelocity,
        maxMach: flight.maxMach,
        railExitVelocity: flight.railExitVelocity,
        groundHitVelocity: flight.groundHitVelocity,
        flightTime: flight.flightTime,
        warnings: [...(result.warnings || [])],
        trajectory: (flight.trajectory || []).map(({ time, altitude, velocity }) => ({ time, altitude, velocity }))
    }
}

export function canAddToComparison(entries) {
    return (entries || []).length < MAX_COMPARED_SIMULATIONS
}

/**
 * @return a new list with the entry at the end, the list unchanged when it is full or the entry is null
 */
export function addToComparison(entries, entry) {
    const list = entries || []
    return entry && canAddToComparison(list) ? [...list, entry] : list
}

export function removeFromComparison(entries, id) {
    return (entries || []).filter(entry => entry.id !== id)
}

// results compared in the table: key, and whether the best value is the highest
export const COMPARED_RESULTS = [
    { key: 'apogee', highestIsBest: true },
    { key: 'maxVelocity', highestIsBest: true },
    { key: 'railExitVelocity', highestIsBest: true },
    { key: 'groundHitVelocity', highestIsBest: false }
]

/**
 * Id of the entry with the best value of each compared result, only when at least 2 values differ.
 * @return { apogee: id, ... }
 */
export function bestEntries(entries) {
    const best = {}
    for (const { key, highestIsBest } of COMPARED_RESULTS) {
        const values = (entries || []).filter(entry => typeof entry[key] === 'number' && !isNaN(entry[key]))
        if (values.length < 2 || values.every(entry => entry[key] === values[0][key])) continue
        best[key] = values.reduce((winner, entry) =>
            (highestIsBest ? entry[key] > winner[key] : entry[key] < winner[key]) ? entry : winner).id
    }
    return best
}

/**
 * Entries read from the browser storage, an empty list when the stored value is invalid.
 */
export function readComparison(storage) {
    try {
        const entries = JSON.parse(storage.getItem(COMPARISON_STORAGE_KEY))
        return Array.isArray(entries)
            ? entries.filter(entry => entry && entry.id != null && Array.isArray(entry.trajectory)).slice(0, MAX_COMPARED_SIMULATIONS)
            : []
    } catch {
        return []
    }
}

export function writeComparison(storage, entries) {
    if ((entries || []).length) {
        storage.setItem(COMPARISON_STORAGE_KEY, JSON.stringify(entries))
    } else {
        storage.removeItem(COMPARISON_STORAGE_KEY)
    }
}
