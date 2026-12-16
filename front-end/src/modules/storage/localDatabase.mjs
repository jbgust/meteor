// Stockage des propergols, moteurs et fusées dans le navigateur (IndexedDB), à la place du back-end.
//
// Chaque magasin garde les enregistrements tels que le back-end les renvoyait : { id, name, description, json }
// pour les moteurs, avec « unit » en plus pour les propergols, et { id, name, description, rocket } pour les fusées.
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
 * Lance « work » dans une transaction et attend sa fin : en écriture, rien n'est enregistré si une requête échoue.
 * @param {function(Object<string, IDBObjectStore>): (IDBRequest|undefined)} work reçoit les magasins par nom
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

export const put = (store, item) => transaction([store], 'readwrite', stores => stores[store].put(item))

export const remove = (store, id) => transaction([store], 'readwrite', stores => stores[store].delete(id))

/** Enregistre en une seule transaction des éléments de plusieurs magasins : { motors: [...], rockets: [...] }. */
export function putAll(itemsByStore) {
    const storeNames = Object.keys(itemsByStore)
    return transaction(storeNames, 'readwrite', stores => {
        for (const name of storeNames) {
            for (const item of itemsByStore[name]) {
                stores[name].put(item)
            }
        }
    })
}

/** Vide tous les magasins. */
export const clearAll = () => transaction(STORES, 'readwrite', stores => STORES.forEach(name => stores[name].clear()))

/** Ferme et oublie la base (tests). */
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
