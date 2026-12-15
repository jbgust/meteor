// Local data and mocked responses for the e2e tests.
//
// The application has no backend: its Axios adapter (src/modules/storage/localApi.mjs) answers from IndexedDB and
// from the JavaScript computations, so cy.intercept() never sees a request. These commands write the local database
// directly, and replace the answer of the adapter for some requests (window.meteorAxios, set by main.js under
// Cypress).

export function generateId(maxInt = 1000) {
    return Number(Math.random() * maxInt).toFixed(0)
}

// same database as src/modules/storage/localDatabase.mjs: the specs are served from the origin of the application
const DATABASE_NAME = 'meteor'
const STORES = ['propellants', 'motors', 'rockets']

function openDatabase() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DATABASE_NAME, 1)
        request.onupgradeneeded = () => {
            for (const store of STORES) {
                if (!request.result.objectStoreNames.contains(store)) {
                    request.result.createObjectStore(store, { keyPath: 'id' })
                }
            }
        }
        request.onsuccess = () => resolve(request.result)
        request.onerror = () => reject(request.error)
    })
}

async function writeLocalData(work) {
    const database = await openDatabase()
    try {
        await new Promise((resolve, reject) => {
            const transaction = database.transaction(STORES, 'readwrite')
            work(name => transaction.objectStore(name))
            transaction.oncomplete = resolve
            transaction.onerror = () => reject(transaction.error)
        })
    } finally {
        database.close()
    }
}

/** Empties the motors, propellants and rockets saved in the browser. */
Cypress.Commands.add('clearLocalData', () => {
    cy.wrap(writeLocalData(store => STORES.forEach(name => store(name).clear())), { log: false })
})

/** Saves items in the browser, as the application does: { motors: [...], propellants: [...], rockets: [...] }. */
Cypress.Commands.add('saveLocalData', itemsByStore => {
    cy.wrap(writeLocalData(store => {
        for (const [name, items] of Object.entries(itemsByStore)) {
            items.forEach(item => store(name).put(item))
        }
    }), { log: false })
})

/** Saved motors: [{ name, config }], config being the motor form. */
Cypress.Commands.add('mockMotorList', motors => {
    cy.clearLocalData()
    cy.saveLocalData({
        motors: motors.map(motor => ({ id: `mock-${generateId(1000000)}`, name: motor.name, description: null, json: JSON.stringify(motor.config) }))
    })
})

const pathOf = url => (url || '').replace(/^\//, '').replace(/[?#].*$/, '')

function installMockAdapter(win) {
    if (win.meteorMocks) {
        return win.meteorMocks
    }
    const axios = win.meteorAxios
    if (!axios) {
        throw new Error('window.meteorAxios is missing: the application must be loaded (cy.visit) before mocking it')
    }
    const mocks = []
    const localAdapter = axios.defaults.adapter
    axios.defaults.adapter = async config => {
        const method = (config.method || 'get').toUpperCase()
        const mock = [...mocks].reverse().find(candidate => candidate.method === method && candidate.path === pathOf(config.url))
        if (!mock) {
            return localAdapter(config)
        }
        const body = typeof config.data === 'string' && config.data ? JSON.parse(config.data) : config.data
        mock.calls.push(body)
        if (mock.spy) {
            // answered by the application, the status of each answer is kept
            try {
                const response = await localAdapter(config)
                mock.statuses.push(response.status)
                return response
            } catch (error) {
                mock.statuses.push(error.response ? error.response.status : null)
                throw error
            }
        }
        const reply = typeof mock.response === 'function' ? mock.response(body) : mock.response
        const status = reply && reply.statusCode !== undefined ? reply.statusCode : 200
        const data = reply && reply.statusCode !== undefined ? reply.body : reply
        const response = { data, status, statusText: String(status), headers: {}, config, request: null }
        if (status >= 400) {
            const error = new Error(`Request failed with status code ${status}`)
            error.isAxiosError = true
            error.config = config
            error.response = response
            throw error
        }
        return response
    }
    win.meteorMocks = mocks
    return mocks
}

/**
 * Replaces the answer of the application to a request, like cy.intercept() did with the backend. response: the
 * body, { statusCode, body }, or a function of the request body returning one of them. The mock is kept as the
 * alias, if given: cy.waitApi('@alias') waits for its next call.
 */
Cypress.Commands.add('mockApi', (method, url, response, alias) => {
    cy.window({ log: false }).then(win => {
        const mock = { method: method.toUpperCase(), path: pathOf(url), response, calls: [], waited: 0 }
        installMockAdapter(win).push(mock)
        if (alias) {
            cy.wrap(mock, { log: false }).as(alias)
        }
    })
})

/**
 * Records the requests the application answers itself, without changing the answers: the alias holds
 * { calls: [request bodies], statuses: [response statuses] }.
 */
Cypress.Commands.add('spyApi', (method, url, alias) => {
    cy.window({ log: false }).then(win => {
        const mock = { method: method.toUpperCase(), path: pathOf(url), spy: true, calls: [], statuses: [], waited: 0 }
        installMockAdapter(win).push(mock)
        cy.wrap(mock, { log: false }).as(alias)
    })
})

/** Waits for the next call of a mock (cy.mockApi alias) and yields { request: { body } }, like cy.wait() does. */
Cypress.Commands.add('waitApi', alias => {
    cy.get(alias, { log: false }).then(mock => {
        const index = mock.waited
        mock.waited++
        cy.wrap(mock, { log: false })
            .should(m => expect(m.calls.length, `calls of ${alias}`).to.be.greaterThan(index))
            .then(m => ({ request: { body: m.calls[index] } }))
    })
})
