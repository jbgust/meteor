// Seasonal decorations of the app bar: which one is shown, from the date or forced by hand for tests.
//
// Periods (inclusive, local date):
//   christmas  December 15 → January 7
//   ski        February 15 → March 15
//   easter     Holy Week: Monday before Easter → Easter Monday
//   summer     July 1 → August 31
//   halloween  October 24 → November 2
//
// To preview a decoration (test environments, before a release): open the app with ?saison=<id> (or ?season=<id>).
// The choice is kept for the browser tab (sessionStorage) while navigating; ?saison=auto goes back to the date,
// ?saison=aucune (or none) shows no decoration.

export const SEASONS = ['christmas', 'ski', 'easter', 'summer', 'halloween']
export const NO_SEASON = 'none'
export const STORAGE_KEY = 'meteor.season'

const QUERY_PARAMS = ['saison', 'season']
const AUTO = ['auto', 'automatique']
const NONE = ['none', 'aucune', 'off']
// French aliases, easier to type for the testers
const ALIASES = { noel: 'christmas', 'noël': 'christmas', paques: 'easter', 'pâques': 'easter', ete: 'summer', 'été': 'summer' }

const DAY = 24 * 60 * 60 * 1000

/** Easter Sunday of a year (Gregorian calendar, anonymous algorithm of Meeus/Jones/Butcher), as a local date. */
export function easterSunday(year) {
    const a = year % 19
    const b = Math.floor(year / 100)
    const c = year % 100
    const d = Math.floor(b / 4)
    const e = b % 4
    const f = Math.floor((b + 8) / 25)
    const g = Math.floor((b - f + 1) / 3)
    const h = (19 * a + b - d - g + 15) % 30
    const i = Math.floor(c / 4)
    const k = c % 4
    const l = (32 + 2 * e + 2 * i - h - k) % 7
    const m = Math.floor((a + 11 * h + 22 * l) / 451)
    const month = Math.floor((h + l - 7 * m + 114) / 31)
    const day = ((h + l - 7 * m + 114) % 31) + 1
    return new Date(year, month - 1, day)
}

// number of days since the epoch of a local date, without the time (no daylight saving issue)
const dayNumber = date => Math.round(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY)
// month (1-12) and day packed in one comparable number: 1215 for December 15
const monthDay = date => (date.getMonth() + 1) * 100 + date.getDate()

/** Decoration of a date: one of SEASONS, or null outside of the periods. */
export function seasonForDate(date) {
    const md = monthDay(date)
    if (md >= 1215 || md <= 107) return 'christmas'
    if (md >= 215 && md <= 315) return 'ski'
    if (md >= 701 && md <= 831) return 'summer'
    if ((md >= 1024 && md <= 1031) || (md >= 1101 && md <= 1102)) return 'halloween'
    const easter = dayNumber(easterSunday(date.getFullYear()))
    const today = dayNumber(date)
    if (today >= easter - 6 && today <= easter + 1) return 'easter'
    return null
}

/** Normalizes a value typed in the URL: a season, NO_SEASON, 'auto', or null when unknown. */
export function parseSeason(value) {
    if (value === null || value === undefined) return null
    const key = String(value).trim().toLowerCase()
    if (AUTO.includes(key)) return 'auto'
    if (NONE.includes(key)) return NO_SEASON
    const season = ALIASES[key] ?? key
    return SEASONS.includes(season) ? season : null
}

function safeStorage() {
    try {
        return typeof sessionStorage === 'undefined' ? null : sessionStorage
    } catch {
        return null
    }
}

/**
 * Decoration to show now: the one forced in the URL or earlier in the tab, otherwise the one of the date.
 * @param {Object} [options]
 * @param {Date} [options.date] date used when nothing is forced
 * @param {string} [options.search] query string of the page (window.location.search)
 * @param {Storage|null} [options.storage] where the forced choice is kept
 * @returns {string|null} one of SEASONS, or null for no decoration
 */
export function currentSeason({
    date = new Date(),
    search = typeof window === 'undefined' ? '' : window.location.search,
    storage = safeStorage()
} = {}) {
    const params = new URLSearchParams(search)
    const asked = QUERY_PARAMS.map(name => params.get(name)).find(value => value !== null)
    const choice = parseSeason(asked)
    if (choice === 'auto') {
        storage?.removeItem(STORAGE_KEY)
    } else if (choice) {
        storage?.setItem(STORAGE_KEY, choice)
    }
    const forced = choice ?? parseSeason(storage?.getItem(STORAGE_KEY))
    if (forced && forced !== 'auto') {
        return forced === NO_SEASON ? null : forced
    }
    return seasonForDate(date)
}
