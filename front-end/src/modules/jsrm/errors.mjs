// Erreurs de JSRM (portage de com.github.jbgust.jsrm.application.exception et calculation.exception).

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
 * Cherche une erreur d'un type donné dans la chaîne des causes (équivalent de
 * ExceptionUtils.getThrowableList en Java, utilisé par le back-end pour reconnaître une pression hors limites).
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
