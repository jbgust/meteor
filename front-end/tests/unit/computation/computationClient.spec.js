import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Faux Web Worker : garde les messages envoyés, le test joue les réponses et les plantages
class FakeWorker {
    static instances = []

    constructor(url, options) {
        this.url = url
        this.options = options
        this.messages = []
        this.terminated = false
        this.onmessage = null
        this.onerror = null
        FakeWorker.instances.push(this)
    }

    postMessage(message) {
        this.messages.push(message)
    }

    terminate() {
        this.terminated = true
    }

    reply(id, status, data) {
        this.onmessage({ data: { id, status, data } })
    }

    crash(message) {
        const event = { message, preventDefault: vi.fn() }
        this.onerror(event)
        return event
    }
}

// le client garde son worker dans une variable du module : un module neuf par test
async function loadClient() {
    vi.resetModules()
    return import('@/modules/computation/computationClient.mjs')
}

describe('Client du Web Worker de calcul', () => {
    beforeEach(() => {
        FakeWorker.instances = []
        vi.stubGlobal('Worker', FakeWorker)
    })

    afterEach(() => {
        vi.unstubAllGlobals()
    })

    it('envoie le calcul au worker et rend sa réponse', async () => {
        const { runComputation } = await loadClient()
        const promise = runComputation('MOTOR', { request: { a: 1 }, customPropellant: null })

        expect(FakeWorker.instances).toHaveLength(1)
        const worker = FakeWorker.instances[0]
        expect(worker.options).toEqual({ type: 'module' })
        expect(String(worker.url)).toContain('computation.worker')
        expect(worker.messages).toEqual([{ id: 0, kind: 'MOTOR', payload: { request: { a: 1 }, customPropellant: null } }])

        worker.reply(0, 200, { result: 'ok' })
        await expect(promise).resolves.toEqual({ status: 200, data: { result: 'ok' } })
    })

    it('garde un seul worker et rend chaque réponse au bon appel, même dans le désordre', async () => {
        const { runComputation } = await loadClient()
        const first = runComputation('MOTOR', { request: 1 })
        const second = runComputation('ROCKET', { request: 2 })

        expect(FakeWorker.instances).toHaveLength(1)
        const worker = FakeWorker.instances[0]
        expect(worker.messages.map(m => m.id)).toEqual([0, 1])

        worker.reply(1, 400, { message: 'second' })
        worker.reply(0, 200, { message: 'first' })
        await expect(first).resolves.toEqual({ status: 200, data: { message: 'first' } })
        await expect(second).resolves.toEqual({ status: 400, data: { message: 'second' } })
    })

    it('ignore une réponse dont l\'appel est inconnu', async () => {
        const { runComputation } = await loadClient()
        const promise = runComputation('MOTOR', { request: 1 })
        const worker = FakeWorker.instances[0]

        expect(() => worker.reply(42, 200, 'orpheline')).not.toThrow()
        worker.reply(0, 200, 'attendue')
        await expect(promise).resolves.toEqual({ status: 200, data: 'attendue' })
    })

    it('rejette tous les calculs en attente quand le worker plante, puis l\'arrête', async () => {
        const { runComputation } = await loadClient()
        const first = runComputation('MOTOR', { request: 1 })
        const second = runComputation('RASP', { request: 2 })
        const worker = FakeWorker.instances[0]

        const event = worker.crash('out of memory')

        await expect(first).rejects.toThrow('out of memory')
        await expect(second).rejects.toThrow('out of memory')
        expect(event.preventDefault).toHaveBeenCalled()
        expect(worker.terminated).toBe(true)
    })

    it('donne un message par défaut quand le plantage n\'en a pas', async () => {
        const { runComputation } = await loadClient()
        const promise = runComputation('MOTOR', { request: 1 })

        FakeWorker.instances[0].crash(undefined)

        await expect(promise).rejects.toThrow('Computation worker failed')
    })

    it('démarre un nouveau worker pour le calcul suivant un plantage', async () => {
        const { runComputation } = await loadClient()
        const failed = runComputation('MOTOR', { request: 1 })
        FakeWorker.instances[0].crash('boom')
        await expect(failed).rejects.toThrow('boom')

        const next = runComputation('MOTOR', { request: 2 })
        expect(FakeWorker.instances).toHaveLength(2)
        const worker = FakeWorker.instances[1]
        expect(worker.messages).toEqual([{ id: 1, kind: 'MOTOR', payload: { request: 2 } }])

        worker.reply(1, 200, 'relancé')
        await expect(next).resolves.toEqual({ status: 200, data: 'relancé' })
        // l'ancien worker est arrêté, et une réponse tardive de sa part est ignorée
        expect(FakeWorker.instances[0].terminated).toBe(true)
        expect(() => FakeWorker.instances[0].reply(0, 200, 'tardive')).not.toThrow()
    })

    it('calcule sans worker quand le navigateur n\'en a pas', async () => {
        vi.stubGlobal('Worker', undefined)
        const { runComputation } = await loadClient()

        await expect(runComputation('INCONNU', {})).resolves.toEqual({ status: 404, data: '' })
        expect(FakeWorker.instances).toHaveLength(0)
    })
})

describe('Web Worker de calcul', () => {
    afterEach(() => {
        vi.restoreAllMocks()
        self.onmessage = null
    })

    it('répond au client avec l\'identifiant de l\'appel et le résultat du calcul', async () => {
        const postMessage = vi.spyOn(self, 'postMessage').mockImplementation(() => {})
        vi.resetModules()
        await import('@/modules/computation/computation.worker.mjs')

        self.onmessage({ data: { id: 7, kind: 'INCONNU', payload: {} } })

        expect(postMessage).toHaveBeenCalledWith({ id: 7, status: 404, data: '' })
    })
})
