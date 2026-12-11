// Timing of the grain burn loop (ms): unburnt shape, burn, burnt-out pause.
export const HOLD_START = 700
export const BURN_DURATION = 3500
export const HOLD_END = 900
export const LOOP_DURATION = HOLD_START + BURN_DURATION + HOLD_END

// Burn progress (0 to 1) at a given time in the loop.
export function burnProgressAt(elapsed) {
    const inLoop = ((elapsed % LOOP_DURATION) + LOOP_DURATION) % LOOP_DURATION
    return Math.min(Math.max(inLoop - HOLD_START, 0), BURN_DURATION) / BURN_DURATION
}

// requestAnimationFrame loop calling onProgress(progress); the elapsed time is kept across stop/start.
export function createBurnLoop(onProgress) {
    let frameId = null
    let elapsed = 0
    let lastTimestamp = null

    function tick(timestamp) {
        if (lastTimestamp !== null) {
            elapsed = (elapsed + timestamp - lastTimestamp) % LOOP_DURATION
        }
        lastTimestamp = timestamp
        onProgress(burnProgressAt(elapsed))
        frameId = requestAnimationFrame(tick)
    }

    return {
        start() {
            if (frameId === null) {
                lastTimestamp = null
                frameId = requestAnimationFrame(tick)
            }
        },
        stop() {
            if (frameId !== null) {
                cancelAnimationFrame(frameId)
                frameId = null
            }
        },
        restart() {
            elapsed = 0
            lastTimestamp = null
            onProgress(0)
        }
    }
}
