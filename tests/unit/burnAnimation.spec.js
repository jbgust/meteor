import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { BURN_DURATION, HOLD_START, LOOP_DURATION, burnProgressAt, createBurnLoop } from '../../src/modules/burnAnimation.mjs'

describe('burnProgressAt', () => {
    it('holds the unburnt shape, burns, then holds the burnt-out state', () => {
        expect(burnProgressAt(0)).toBe(0)
        expect(burnProgressAt(HOLD_START)).toBe(0)
        expect(burnProgressAt(HOLD_START + BURN_DURATION / 2)).toBe(0.5)
        expect(burnProgressAt(HOLD_START + BURN_DURATION)).toBe(1)
        expect(burnProgressAt(LOOP_DURATION - 1)).toBe(1)
    })

    it('loops', () => {
        expect(burnProgressAt(LOOP_DURATION + HOLD_START + BURN_DURATION / 2)).toBe(0.5)
    })
})

describe('createBurnLoop', () => {
    let frames
    beforeEach(() => {
        frames = []
        vi.stubGlobal('requestAnimationFrame', callback => frames.push(callback))
        vi.stubGlobal('cancelAnimationFrame', () => { frames = [] })
    })
    afterEach(() => vi.unstubAllGlobals())

    const runFrame = timestamp => frames.shift()(timestamp)

    it('reports progress from elapsed time and restarts at 0', () => {
        const progress = []
        const loop = createBurnLoop(value => progress.push(value))
        loop.start()
        runFrame(1000)
        runFrame(1000 + HOLD_START + BURN_DURATION / 2)
        expect(progress).toEqual([0, 0.5])
        loop.restart()
        expect(progress.at(-1)).toBe(0)
        loop.stop()
        expect(frames).toHaveLength(0)
    })

    it('starts only once', () => {
        const loop = createBurnLoop(() => {})
        loop.start()
        loop.start()
        expect(frames).toHaveLength(1)
    })
})
