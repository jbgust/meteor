// Motors, custom propellants and rockets saved in the browser (localStorage): METEOR has no account nor database.
// The items keep the shape of the former API: { id, name, description, json } for the motors and the
// propellants, { id, name, description, rocket } for the rockets.

export class DuplicateNameError extends Error {
    constructor(name) {
        super(`An item named "${name}" already exists`)
        this.name = 'DuplicateNameError'
    }
}

export const MOTORS_KEY = 'meteor.motors'
export const PROPELLANTS_KEY = 'meteor.propellants'
export const ROCKETS_KEY = 'meteor.rockets'

function newId() {
    if (globalThis.crypto && typeof globalThis.crypto.randomUUID === 'function') {
        return globalThis.crypto.randomUUID()
    }
    return `${Date.now().toString(16)}-${Math.random().toString(16).slice(2)}`
}

export function createRepository(storageKey, storage = () => globalThis.localStorage) {
    function readAll() {
        try {
            const items = JSON.parse(storage().getItem(storageKey))
            return Array.isArray(items) ? items : []
        } catch {
            return []
        }
    }

    function writeAll(items) {
        storage().setItem(storageKey, JSON.stringify(items))
    }

    return {
        list() {
            return readAll().sort((a, b) => (a.name || '').localeCompare(b.name || ''))
        },
        get(id) {
            return readAll().find(item => item.id === id) || null
        },
        /**
         * Creates the item (without id) or replaces it (with id).
         * @throws DuplicateNameError when another item has the same name
         */
        save(item) {
            const items = readAll()
            if (items.some(existing => existing.name === item.name && existing.id !== item.id)) {
                throw new DuplicateNameError(item.name)
            }
            const saved = { ...item, id: item.id || newId() }
            const index = items.findIndex(existing => existing.id === saved.id)
            if (index >= 0) {
                items[index] = saved
            } else {
                items.push(saved)
            }
            writeAll(items)
            return saved
        },
        remove(id) {
            writeAll(readAll().filter(item => item.id !== id))
        }
    }
}

export const motorRepository = createRepository(MOTORS_KEY)
export const propellantRepository = createRepository(PROPELLANTS_KEY)
export const rocketRepository = createRepository(ROCKETS_KEY)
