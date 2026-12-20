import { describe, expect, it } from 'vitest'
import { currentSeason, easterSunday, parseSeason, seasonForDate, STORAGE_KEY } from '../../src/modules/seasons.mjs'

const day = (y, m, d) => new Date(y, m - 1, d, 12)
const iso = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

class MemoryStorage {
    constructor() { this.values = new Map() }
    getItem(key) { return this.values.has(key) ? this.values.get(key) : null }
    setItem(key, value) { this.values.set(key, String(value)) }
    removeItem(key) { this.values.delete(key) }
}

describe('Dimanche de Pâques', () => {
    it.each([
        [2024, '2024-03-31'], [2025, '2025-04-20'], [2026, '2026-04-05'], [2027, '2027-03-28'],
        [2028, '2028-04-16'], [2038, '2038-04-25'], [2285, '2285-03-22']
    ])('%i : %s', (year, expected) => {
        expect(iso(easterSunday(year))).toBe(expected)
    })
})

describe('Décoration selon la date', () => {
    it.each([
        // Noël : du 15 décembre au 7 janvier
        [day(2026, 12, 14), null], [day(2026, 12, 15), 'christmas'], [day(2026, 12, 31), 'christmas'],
        [day(2027, 1, 1), 'christmas'], [day(2027, 1, 7), 'christmas'], [day(2027, 1, 8), null],
        // ski : de mi-février à mi-mars
        [day(2027, 2, 14), null], [day(2027, 2, 15), 'ski'], [day(2028, 2, 29), 'ski'], [day(2027, 3, 15), 'ski'],
        [day(2027, 3, 16), null],
        // Pâques 2027 le 28 mars : du lundi 22 au lundi de Pâques 29
        [day(2027, 3, 21), null], [day(2027, 3, 22), 'easter'], [day(2027, 3, 28), 'easter'], [day(2027, 3, 29), 'easter'],
        [day(2027, 3, 30), null],
        // Pâques 2026 le 5 avril
        [day(2026, 3, 30), 'easter'], [day(2026, 4, 6), 'easter'], [day(2026, 4, 7), null],
        // été : juillet et août
        [day(2027, 6, 30), null], [day(2027, 7, 1), 'summer'], [day(2027, 8, 31), 'summer'], [day(2027, 9, 1), null],
        // Halloween : du 24 octobre au 2 novembre
        [day(2027, 10, 23), null], [day(2027, 10, 24), 'halloween'], [day(2027, 10, 31), 'halloween'],
        [day(2027, 11, 2), 'halloween'], [day(2027, 11, 3), null], [day(2027, 11, 20), null]
    ])('%s', (date, expected) => {
        expect(seasonForDate(date)).toBe(expected)
    })

    it('prend la date locale à minuit et juste avant minuit', () => {
        expect(seasonForDate(new Date(2027, 2, 15, 23, 59))).toBe('ski')
        expect(seasonForDate(new Date(2027, 2, 16, 0, 0))).toBe(null)
    })
})

describe('Forçage manuel', () => {
    it('reconnaît les noms et les alias français', () => {
        expect(parseSeason('ski')).toBe('ski')
        expect(parseSeason('Noël')).toBe('christmas')
        expect(parseSeason('paques')).toBe('easter')
        expect(parseSeason('ete')).toBe('summer')
        expect(parseSeason('HALLOWEEN')).toBe('halloween')
        expect(parseSeason('aucune')).toBe('none')
        expect(parseSeason('auto')).toBe('auto')
        expect(parseSeason('carnaval')).toBe(null)
        expect(parseSeason(null)).toBe(null)
    })

    it('suit la date sans forçage', () => {
        const storage = new MemoryStorage()
        expect(currentSeason({ date: day(2027, 7, 14), search: '', storage })).toBe('summer')
        expect(currentSeason({ date: day(2027, 5, 14), search: '', storage })).toBe(null)
    })

    it('force la décoration demandée dans l\'URL et la garde pendant la navigation', () => {
        const storage = new MemoryStorage()
        expect(currentSeason({ date: day(2027, 5, 14), search: '?saison=halloween', storage })).toBe('halloween')
        expect(storage.getItem(STORAGE_KEY)).toBe('halloween')
        expect(currentSeason({ date: day(2027, 5, 14), search: '', storage })).toBe('halloween')
        expect(currentSeason({ date: day(2027, 5, 14), search: '?season=ski', storage })).toBe('ski')
    })

    it('peut retirer toute décoration, puis revenir à la date', () => {
        const storage = new MemoryStorage()
        expect(currentSeason({ date: day(2026, 12, 20), search: '?saison=aucune', storage })).toBe(null)
        expect(currentSeason({ date: day(2026, 12, 20), search: '', storage })).toBe(null)
        expect(currentSeason({ date: day(2026, 12, 20), search: '?saison=auto', storage })).toBe('christmas')
        expect(storage.getItem(STORAGE_KEY)).toBe(null)
    })

    it('ignore une valeur inconnue', () => {
        const storage = new MemoryStorage()
        expect(currentSeason({ date: day(2027, 7, 14), search: '?saison=carnaval', storage })).toBe('summer')
        expect(storage.getItem(STORAGE_KEY)).toBe(null)
    })

    it('fonctionne sans stockage', () => {
        expect(currentSeason({ date: day(2027, 5, 14), search: '?saison=ski', storage: null })).toBe('ski')
    })
})
