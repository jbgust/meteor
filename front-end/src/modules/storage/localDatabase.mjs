// Storage of the propellants, motors and rockets in the browser (IndexedDB), instead of the back-end.
//
// Each store keeps the records as the back-end returned them: { id, name, description, json } for the motors,
// with "unit" as well for the propellants, and { id, name, description, rocket } for the rockets.
import { recordChange, recordClear } from './backupReminder.mjs'

const DATABASE_NAME = 'meteor'
const DATABASE_VERSION = 1

export const PROPELLANTS = 'propellants'
export const MOTORS = 'motors'
export const ROCKETS = 'rockets'
export const STORES = [PROPELLANTS, MOTORS, ROCKETS]

let databasePromise = null

function openDatabase() {
    if (!databasePromise) {
        databasePromise = new Promise((resolve, reject) => {
            const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION)
            request.onupgradeneeded = () => {
                const database = request.result
                for (const store of STORES) {
                    if (!database.objectStoreNames.contains(store)) {
                        database.createObjectStore(store, { keyPath: 'id' })
                    }
                }
            }
            request.onsuccess = () => resolve(request.result)
            request.onerror = () => reject(request.error)
        }).catch(error => {
            databasePromise = null
            throw error
        })
    }
    return databasePromise
}

/**
 * Runs "work" in a transaction and waits for its end: when writing, nothing is saved if a request fails.
 * @param {function(Object<string, IDBObjectStore>): (IDBRequest|undefined)} work receives the stores by name
 */
async function transaction(storeNames, mode, work) {
    const database = await openDatabase()
    return new Promise((resolve, reject) => {
        const tx = database.transaction(storeNames, mode)
        const stores = Object.fromEntries(storeNames.map(name => [name, tx.objectStore(name)]))
        const request = work(stores)
        tx.oncomplete = () => resolve(request ? request.result : undefined)
        tx.onerror = () => reject(tx.error)
        tx.onabort = () => reject(tx.error)
    })
}

export const getAll = store => transaction([store], 'readonly', stores => stores[store].getAll())

export const get = (store, id) => transaction([store], 'readonly', stores => stores[store].get(id))

// each write is recorded for the export reminder, and asks the browser to keep the data (backupReminder.mjs)
async function write(storeNames, work) {
    const result = await transaction(storeNames, 'readwrite', work)
    recordChange()
    return result
}

export const put = (store, item) => write([store], stores => stores[store].put(item))

export const remove = (store, id) => write([store], stores => stores[store].delete(id))

/** Saves items of several stores in a single transaction: { motors: [...], rockets: [...] }. */
export function putAll(itemsByStore) {
    const storeNames = Object.keys(itemsByStore)
    return write(storeNames, stores => {
        for (const name of storeNames) {
            for (const item of itemsByStore[name]) {
                stores[name].put(item)
            }
        }
    })
}

/** Empties all the stores. */
export async function clearAll() {
    await transaction(STORES, 'readwrite', stores => STORES.forEach(name => stores[name].clear()))
    recordClear()
}

/** Closes and forgets the database (tests). */
export async function closeDatabase() {
    if (databasePromise) {
        const database = await databasePromise
        database.close()
        databasePromise = null
    }
}

// crypto.randomUUID only exists on https and localhost: getRandomValues covers the dev server opened by its IP address
export function newId() {
    if (crypto.randomUUID) {
        return crypto.randomUUID()
    }
    const bytes = crypto.getRandomValues(new Uint8Array(16))
    bytes[6] = (bytes[6] & 0x0f) | 0x40
    bytes[8] = (bytes[8] & 0x3f) | 0x80
    const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('')
    return hex.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5')
}
