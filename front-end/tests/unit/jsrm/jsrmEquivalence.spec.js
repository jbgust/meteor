// Compare le portage JavaScript de JSRM aux résultats de la lib Java (reference/jsrm-reference.json,
// généré par reference/generate.sh).
import { describe, expect, it } from 'vitest'
import {
    createCombustionChamber, createConfig, createPropellant, createSolidRocketMotor, findCause, LineCalculatorError,
    PropellantType, runSimulation
} from '../../../src/modules/jsrm/index.mjs'
import { buildGrain } from './grainFactory.js'
import reference from './reference/jsrm-reference.json'

// Java (Math.pow, Math.exp…) et V8 peuvent différer d'un bit sur certains calculs : on tolère un écart relatif infime.
const EXACT = { relative: 1e-9, absolute: 1e-12, curve: 1e-9 }
// Les grains à forme passent par java.awt.geom.Area en Java et par Clipper2 ici, avec des artefacts différents
// (voir grainGeometry.spec.js) : les résultats sont proches sans être identiques. « curve » est l'écart toléré sur
// la courbe, rapporté au maximum de la colonne ; le Kn, proportionnel à la surface en combustion, reprend
// directement les artefacts de Java (jusqu'à 3 % du maximum sur le finocyl), que la pression lisse ensuite.
const SHAPED = { relative: 2e-3, absolute: 1e-6, curve: 5e-3, knCurve: 0.05 }
const SHAPED_GRAINS = ['StarGrain', 'FinocylGrain', 'CSlotGrain', 'MoonBurnerGrain', 'EndBurnerGrain']

function expectClose(actual, expected, label, { relative, absolute } = EXACT) {
    const tolerance = Math.max(absolute, Math.abs(expected) * relative)
    if (!(Math.abs(actual - expected) <= tolerance)) {
        expect.fail(`${label}: ${actual} au lieu de ${expected} (écart ${Math.abs(actual - expected)})`)
    }
}

const JAVA_ERROR_NAMES = {
    SimulationFailedException: 'SimulationFailedError',
    LineCalculatorException: 'LineCalculatorError',
    InvalidResultException: 'InvalidResultError',
    InvalidMotorDesignException: 'InvalidMotorDesignError',
    ChamberPressureOutOfBoundException: 'ChamberPressureOutOfBoundError'
}

function buildMotor(testCase) {
    const propellant = testCase.propellantType
        ? PropellantType[testCase.propellantType]
        : createPropellant(testCase.customPropellant)
    return createSolidRocketMotor(
        propellant,
        buildGrain(testCase.grain),
        createCombustionChamber(testCase.chamberDiameter, testCase.chamberLength),
        testCase.throatDiameter)
}

const PARAMETER_COLUMNS = ['timeSinceBurnStartInSecond', 'thrustInNewton', 'kn', 'chamberPressureInMPa',
    'massFlowRateInKgPerSec', 'grainMassInKg']

const SCALAR_RESULTS = ['maxThrustInNewton', 'totalImpulseInNewtonSecond', 'specificImpulseInSecond', 'maxChamberPressureInMPa',
    'averageChamberPressureInMPa', 'thrustTimeInSecond', 'grainMassInKg', 'portToThroatArea']

const NOZZLE_RESULTS = ['nozzleThroatDiameterInMillimeter', 'chamberInsideDiameterInMillimeter', 'optimalNozzleExpansionRatio',
    'optimalNozzleExitDiameterInMillimeter', 'nozzleExpansionRatio', 'nozzleExitDiameterInMillimeter',
    'initialNozzleExitSpeedInMach', 'finalNozzleExitSpeedInMach']

describe('JSRM JavaScript donne les mêmes résultats que JSRM Java', () => {
    for (const testCase of reference.filter(c => c.result)) {
        const shaped = SHAPED_GRAINS.includes(testCase.grain.type)
        const tolerance = shaped ? SHAPED : EXACT
        // les grains à forme demandent plusieurs secondes de calcul géométrique
        it(testCase.name, { timeout: shaped ? 60000 : 5000 }, () => {
            const expected = testCase.result
            const result = runSimulation(buildMotor(testCase), createConfig(testCase.config))

            for (const key of SCALAR_RESULTS) {
                expectClose(result[key], expected[key], key, tolerance)
            }
            expect(result.motorClassification).toBe(expected.motorClassification)
            if (shaped) {
                expectClose(result.averageThrustInNewton, expected.averageThrustInNewton, 'averageThrustInNewton', tolerance)
            } else {
                expect(result.averageThrustInNewton).toBe(expected.averageThrustInNewton)
            }
            expect(result.numberOfKNCorrection).toBe(expected.numberOfKNCorrection)
            expect(result.portToThroatAreaWarning).toBe(expected.portToThroatAreaWarning)

            for (const key of NOZZLE_RESULTS) {
                expectClose(result.nozzle[key], expected.nozzle[key], `nozzle.${key}`, tolerance)
            }
            expectClose(result.nozzle.getConvergenceLengthInMillimeter(30), expected.nozzle.convergenceLengthAt30, 'convergence', tolerance)
            expectClose(result.nozzle.getDivergenceLengthInMillimeter(12), expected.nozzle.divergenceLengthAt12, 'divergence', tolerance)

            expect(result.motorParameters).toHaveLength(expected.motorParametersCount)
            const columnMax = PARAMETER_COLUMNS.map((_, index) =>
                Math.max(...expected.motorParameters.map(values => Math.abs(values[index + 1]))))
            for (const [line, ...values] of expected.motorParameters) {
                PARAMETER_COLUMNS.forEach((column, index) => {
                    const actual = result.motorParameters[line][column]
                    if (shaped) {
                        const deviation = Math.abs(actual - values[index]) / columnMax[index]
                        if (!(deviation <= (column === 'kn' ? tolerance.knCurve : tolerance.curve))) {
                            expect.fail(`ligne ${line}, ${column}: ${actual} au lieu de ${values[index]} (${deviation} du maximum)`)
                        }
                    } else {
                        expectClose(actual, values[index], `ligne ${line}, ${column}`)
                    }
                })
            }
        })
    }
})

describe('JSRM JavaScript échoue comme JSRM Java', () => {
    for (const testCase of reference.filter(c => c.error)) {
        it(testCase.name, () => {
            const expected = testCase.error
            let error
            try {
                runSimulation(buildMotor(testCase), createConfig(testCase.config))
            } catch (e) {
                error = e
            }
            expect(error).toBeDefined()

            const causes = []
            for (let current = error; current; current = current.cause) {
                causes.push(current.name)
            }
            expect(causes).toEqual(expected.causes.map(name => JAVA_ERROR_NAMES[name]))
            if (expected.formula) {
                expect(findCause(error, LineCalculatorError).formulaName).toBe(expected.formula)
            } else {
                expect(error.message).toBe(expected.message)
            }
        })
    }
})
