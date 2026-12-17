// Runs the computations in a Web Worker, or directly when the browser (or the test environment) has none.
let worker = null
let nextId = 0
const pending = new Map()

function rejectAll(error) {
    for (const { reject } of pending.values()) {
        reject(error)
    }
    pending.clear()
}

function getWorker() {
    if (!worker) {
        worker = new Worker(new URL('./computation.worker.mjs', import.meta.url), { type: 'module' })
        worker.onmessage = ({ data: { id, status, data } }) => {
            const call = pending.get(id)
            if (call) {
                pending.delete(id)
                call.resolve({ status, data })
            }
        }
        worker.onerror = event => {
            event.preventDefault?.()
            worker.terminate()
            worker = null
            rejectAll(new Error(event.message || 'Computation worker failed'))
        }
    }
    return worker
}

/**
 * @param {string} kind see computationHandlers.mjs
 * @param {Object} payload
 * @return {Promise<{status: number, data: *}>}
 */
export async function runComputation(kind, payload) {
    if (typeof Worker === 'undefined') {
        const { handleComputation } = await import('./computationHandlers.mjs')
        return handleComputation(kind, payload)
    }
    const id = nextId++
    return new Promise((resolve, reject) => {
        pending.set(id, { resolve, reject })
        getWorker().postMessage({ id, kind, payload })
    })
}
