// Errors of JSRM (port of com.github.jbgust.jsrm.application.exception and calculation.exception).

export class JSRMError extends Error {
    constructor(message, options) {
        super(message, options)
        this.name = this.constructor.name
    }
}

export class InvalidMotorDesignError extends JSRMError {}

export class InvalidConfigurationError extends JSRMError {}

export class ChamberPressureOutOfBoundError extends JSRMError {}

export class MotorClassificationOutOfBoundError extends JSRMError {
    constructor() {
        super('Motor classification out of bound')
    }
}

export class InvalidResultError extends JSRMError {}

export class LineCalculatorError extends JSRMError {
    constructor(formulaName, lineNumber, variables, cause) {
        super(`Failed to compute ${formulaName} at line ${lineNumber}: ${cause?.message}`, { cause })
        this.formulaName = formulaName
        this.lineNumber = lineNumber
        this.variables = variables
    }
}

export class SimulationFailedError extends JSRMError {
    constructor(cause) {
        super(`Simulation failed: ${cause?.message}`, { cause })
    }
}

/**
 * Looks for an error of a given type in the chain of causes (equivalent of
 * ExceptionUtils.getThrowableList in Java, used by the back-end to recognize an out of bounds pressure).
 */
export function findCause(error, type) {
    let current = error
    while (current) {
        if (current instanceof type) {
            return current
        }
        current = current.cause
    }
    return null
}
