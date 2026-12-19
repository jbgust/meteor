// Computations served instead of the back-end (/compute, /export/rasp, /rocket/compute): { status, data }, with the
// same error codes and bodies as the back-end. Run in a Web Worker (computation.worker.mjs) or directly.
import { ComputationError, computeMotor, exportRASP, UNKNOWN_ERROR } from './motorComputation.mjs'
import { computeRocket, InvalidRocketDesignError, ROCKET_COMPUTATION_ERROR, ROCKET_UNKNOWN_ERROR } from './rocketComputation.mjs'

export const MOTOR = 'motor'
export const RASP = 'rasp'
export const ROCKET = 'rocket'

const badRequest = data => ({ status: 400, data })

function motorFailure(error) {
    if (error instanceof ComputationError) {
        return badRequest(error.response)
    }
    console.error(error)
    return badRequest({ message: UNKNOWN_ERROR })
}

/**
 * @param {string} kind MOTOR, RASP or ROCKET
 * @param {Object} payload { request, customPropellant }; request only for ROCKET
 * @return {{status: number, data: *}}
 */
export function handleComputation(kind, { request, customPropellant = null }) {
    switch (kind) {
        case MOTOR:
            try {
                return { status: 200, data: computeMotor(request, customPropellant) }
            } catch (error) {
                return motorFailure(error)
            }
        case RASP:
            try {
                return { status: 200, data: exportRASP(request, customPropellant) }
            } catch (error) {
                return motorFailure(error)
            }
        case ROCKET:
            try {
                return { status: 200, data: computeRocket(request) }
            } catch (error) {
                if (error instanceof InvalidRocketDesignError) {
                    return badRequest({ message: ROCKET_COMPUTATION_ERROR, detail: error.message })
                }
                console.error(error)
                return badRequest({ message: ROCKET_UNKNOWN_ERROR })
            }
        default:
            return { status: 404, data: '' }
    }
}
