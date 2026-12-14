// Compare le portage JavaScript de JSRM aux résultats de la lib Java (reference/jsrm-reference.json,
// généré par reference/generate.sh).
import { describe, expect, it } from 'vitest'
import {
    createCombustionChamber, createConfig, createHollowCylinderGrain, createPropellant, createSolidRocketMotor,
    findCause, GrainSurface, LineCalculatorError, PropellantType, runSimulation
} from '../../../src/modules/jsrm/index.mjs'
import reference from './reference/jsrm-reference.json'

// Java (Math.pow, Math.exp…) et V8 peuvent différer d'un bit sur certains calculs : on tolère un écart relatif infime.
const RELATIVE_TOLERANCE = 1e-9
const ABSOLUTE_TOLERANCE = 1e-12

function expectClose(actual, expected, label) {
    const tolerance = Math.max(ABSOLUTE_TOLERANCE, Math.abs(expected) * RELATIVE_TOLERANCE)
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
    const grain = testCase.grain
    return createSolidRocketMotor(
        propellant,
        createHollowCylinderGrain({
            ...grain,
            outerSurface: GrainSurface[grain.outerSurface],
            endsSurface: GrainSurface[grain.endsSurface],
            coreSurface: GrainSurface[grain.coreSurface]
        }),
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
        it(testCase.name, () => {
            const expected = testCase.result
            const result = runSimulation(buildMotor(testCase), createConfig(testCase.config))

            for (const key of SCALAR_RESULTS) {
                expectClose(result[key], expected[key], key)
            }
            expect(result.motorClassification).toBe(expected.motorClassification)
            expect(result.averageThrustInNewton).toBe(expected.averageThrustInNewton)
            expect(result.numberOfKNCorrection).toBe(expected.numberOfKNCorrection)
            expect(result.portToThroatAreaWarning).toBe(expected.portToThroatAreaWarning)

            for (const key of NOZZLE_RESULTS) {
                expectClose(result.nozzle[key], expected.nozzle[key], `nozzle.${key}`)
            }
            expectClose(result.nozzle.getConvergenceLengthInMillimeter(30), expected.nozzle.convergenceLengthAt30, 'convergence')
            expectClose(result.nozzle.getDivergenceLengthInMillimeter(12), expected.nozzle.divergenceLengthAt12, 'divergence')

            expect(result.motorParameters).toHaveLength(expected.motorParametersCount)
            for (const [line, ...values] of expected.motorParameters) {
                PARAMETER_COLUMNS.forEach((column, index) =>
                    expectClose(result.motorParameters[line][column], values[index], `ligne ${line}, ${column}`))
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
