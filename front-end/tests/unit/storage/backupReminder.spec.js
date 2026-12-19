// Persistent storage and export reminder of the browser data.
import 'fake-indexeddb/auto'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
    isStoragePersisted, lastExportDate, needsBackupReminder, recordChange, recordClear, recordExport,
    requestPersistentStorage, resetPersistenceRequest, snoozeBackupReminder
} from '../../../src/modules/storage/backupReminder.mjs'
import { clearAll, closeDatabase, MOTORS, put, remove } from '../../../src/modules/storage/localDatabase.mjs'

const DAY = 24 * 60 * 60 * 1000
const start = new Date('2026-12-01T10:00:00Z')
const after = days => new Date(start.getTime() + days * DAY)

function mockStorage(persisted) {
    const storage = { persisted: vi.fn().mockResolvedValue(persisted), persist: vi.fn().mockResolvedValue(true) }
    vi.stubGlobal('navigator', { ...navigator, storage })
    return storage
}

beforeEach(() => {
    localStorage.clear()
    resetPersistenceRequest()
})
afterEach(() => {
    vi.unstubAllGlobals()
})

describe('Rappel d\'export', () => {
    it('ne rappelle rien sans modification', () => {
        expect(needsBackupReminder(after(30))).toBe(false)
    })

    it('rappelle 7 jours après la première modification non exportée', () => {
        recordChange(start)
        recordChange(after(5))
        expect(needsBackupReminder(after(6.9))).toBe(false)
        expect(needsBackupReminder(after(7))).toBe(true)
    })

    it('ne rappelle plus après un export, jusqu\'à la modification suivante', () => {
        recordChange(start)
        recordExport(after(8))
        expect(lastExportDate()).toEqual(after(8))
        expect(needsBackupReminder(after(30))).toBe(false)
        recordChange(after(30))
        expect(needsBackupReminder(after(36))).toBe(false)
        expect(needsBackupReminder(after(37))).toBe(true)
    })

    it('« Plus tard » repousse le rappel de 7 jours', () => {
        recordChange(start)
        snoozeBackupReminder(after(8))
        expect(needsBackupReminder(after(14))).toBe(false)
        expect(needsBackupReminder(after(15))).toBe(true)
    })

    it('ne rappelle rien quand tout est effacé', () => {
        recordChange(start)
        recordClear()
        expect(needsBackupReminder(after(30))).toBe(false)
    })

    it('ignore une date illisible', () => {
        localStorage.setItem('meteor-unsaved-since', 'n\'importe quoi')
        expect(needsBackupReminder(after(30))).toBe(false)
        expect(lastExportDate()).toBe(null)
    })
})

describe('Stockage persistant', () => {
    it('demande le stockage persistant une seule fois par visite', async () => {
        const storage = mockStorage(false)
        await requestPersistentStorage()
        await requestPersistentStorage()
        expect(storage.persist).toHaveBeenCalledTimes(1)
    })

    it('ne redemande pas un stockage déjà persistant', async () => {
        const storage = mockStorage(true)
        await requestPersistentStorage()
        expect(storage.persist).not.toHaveBeenCalled()
        expect(await isStoragePersisted()).toBe(true)
    })

    it('fonctionne sans l\'API Storage', async () => {
        vi.stubGlobal('navigator', {})
        await requestPersistentStorage()
        expect(await isStoragePersisted()).toBe(false)
    })
})

describe('Enregistrements dans le navigateur', () => {
    afterEach(() => closeDatabase())

    it('un enregistrement ou une suppression compte comme modification et demande le stockage persistant', async () => {
        const storage = mockStorage(false)
        await put(MOTORS, { id: 'm1', name: 'Meteor', description: '', json: '{}' })
        expect(localStorage.getItem('meteor-unsaved-since')).not.toBe(null)
        expect(storage.persist).toHaveBeenCalledTimes(1)

        recordExport()
        await remove(MOTORS, 'm1')
        expect(localStorage.getItem('meteor-unsaved-since')).not.toBe(null)
    })

    it('tout effacer retire le rappel', async () => {
        await put(MOTORS, { id: 'm1', name: 'Meteor', description: '', json: '{}' })
        await clearAll()
        expect(localStorage.getItem('meteor-unsaved-since')).toBe(null)
    })
})
