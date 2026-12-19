// Keeps the browser data as long as possible and reminds the user to export it.
//
// - Persistent storage: without it, the browser may delete the IndexedDB data when the disk is full, and Safari
//   deletes it after 7 days without a visit. It is requested at the first save of each visit.
// - Export reminder: a change not exported for REMINDER_DELAY_DAYS days shows a reminder, which can be put off
//   for REMINDER_DELAY_DAYS days.
const UNSAVED_SINCE_KEY = 'meteor-unsaved-since'
const LAST_EXPORT_KEY = 'meteor-last-export'
const SNOOZED_UNTIL_KEY = 'meteor-backup-reminder-snoozed-until'

export const REMINDER_DELAY_DAYS = 7
const DAY = 24 * 60 * 60 * 1000

// localStorage can be unavailable (blocked cookies): the reminder is then simply never shown
function read(key) {
    try {
        const value = localStorage.getItem(key)
        const date = value ? new Date(value) : null
        return date && !Number.isNaN(date.getTime()) ? date : null
    } catch {
        return null
    }
}

function write(key, date) {
    try {
        if (date) {
            localStorage.setItem(key, date.toISOString())
        } else {
            localStorage.removeItem(key)
        }
    } catch {
        // nothing to do: see read()
    }
}

let persistenceRequested = false

/** Asks the browser not to delete the data (once per visit). */
export async function requestPersistentStorage() {
    if (persistenceRequested || !globalThis.navigator?.storage?.persist) {
        return
    }
    persistenceRequested = true
    try {
        if (!(await navigator.storage.persisted())) {
            await navigator.storage.persist()
        }
    } catch (error) {
        console.warn('Persistent storage unavailable', error)
    }
}

/** True when the browser guarantees it will not delete the data. */
export async function isStoragePersisted() {
    try {
        return globalThis.navigator?.storage?.persisted ? await navigator.storage.persisted() : false
    } catch {
        return false
    }
}

/** To call after each save or deletion in the browser. */
export function recordChange(now = new Date()) {
    if (!read(UNSAVED_SINCE_KEY)) {
        write(UNSAVED_SINCE_KEY, now)
    }
    requestPersistentStorage()
}

/** To call after an export: everything is saved in the file. */
export function recordExport(now = new Date()) {
    write(LAST_EXPORT_KEY, now)
    write(UNSAVED_SINCE_KEY, null)
    write(SNOOZED_UNTIL_KEY, null)
}

/** To call when all the data is deleted: there is nothing left to export. */
export function recordClear() {
    write(UNSAVED_SINCE_KEY, null)
    write(SNOOZED_UNTIL_KEY, null)
}

/** Date of the last export, or null. */
export const lastExportDate = () => read(LAST_EXPORT_KEY)

/** True when changes have not been exported for REMINDER_DELAY_DAYS days, and the reminder is not put off. */
export function needsBackupReminder(now = new Date()) {
    const unsavedSince = read(UNSAVED_SINCE_KEY)
    if (!unsavedSince) {
        return false
    }
    const snoozedUntil = read(SNOOZED_UNTIL_KEY)
    if (snoozedUntil && now < snoozedUntil) {
        return false
    }
    return now - unsavedSince >= REMINDER_DELAY_DAYS * DAY
}

/** Puts off the reminder for REMINDER_DELAY_DAYS days. */
export function snoozeBackupReminder(now = new Date()) {
    write(SNOOZED_UNTIL_KEY, new Date(now.getTime() + REMINDER_DELAY_DAYS * DAY))
}

/** Resets the state of the visit (tests). */
export function resetPersistenceRequest() {
    persistenceRequested = false
}
