// Simulation d'un moteur (portage de application/JSRMSimulation, infra/ConstantsExtractor et application/result).
import { createConfig } from './config.mjs'
import { MotorClassificationOutOfBoundError, SimulationFailedError } from './errors.mjs'
import { compileExpression } from './expression.mjs'
import { circleArea, formulaFunctions } from './functions.mjs'
import { javaAverage, javaSum } from './calculation.mjs'
import { computeChamberPressure } from './pressure.mjs'
import { computePerformance } from './performance.mjs'

export const UNIVERSAL_GAS_CONSTANT = 8314
export const GRAVITATIONAL_ACCELERATION = 9.806
const PBD = 0.0

// Bornes de classe [min, max] en N.s, min exclu et max inclus (Range.openClosed)
const MOTOR_CLASSIFICATIONS = [
    ['A', 1.25, 2.50], ['B', 2.50, 5.00], ['C', 5.00, 10.0], ['D', 10.0, 20.0], ['E', 20.0, 40.0],
    ['F', 40.0, 80.0], ['G', 80.0, 160.0], ['H', 160.0, 320.0], ['I', 320.0, 640.0], ['J', 640.0, 1280.0],
    ['K', 1280.0, 2560.0], ['L', 2560.0, 5120.0], ['M', 5120.0, 10240.0], ['N', 10240.0, 20560.0],
    ['O', 20560.0, 40960.0], ['P', 40960.0, 81920.0], ['Q', 81920.0, 163840.0], ['R', 163840.0, 327680.0],
    ['S', 327680.0, 655360.0], ['T', 655360.0, 1310000.0], ['U', 1310000.0, 2620000.0], ['V', 2620000.0, 5240000.0]
]

export function getMotorClassification(totalImpulseInNewtonSecond) {
    const classification = MOTOR_CLASSIFICATIONS.find(([, min, max]) =>
        totalImpulseInNewtonSecond > min && totalImpulseInNewtonSecond <= max)
    if (!classification) {
        throw new MotorClassificationOutOfBoundError()
    }
    return classification[0]
}

/** Bornes [classe, min exclu, max inclus] en N.s d'une classe de moteur (« A » à « V »). */
export function getMotorClassificationRange(motorClassification) {
    const classification = MOTOR_CLASSIFICATIONS.find(([name]) => name === motorClassification)
    if (!classification) {
        throw new MotorClassificationOutOfBoundError()
    }
    return classification
}

export function getPortToThroatAreaWarning(portToThroatArea) {
    if (portToThroatArea < 1) {
        return 'DANGER'
    }
    return portToThroatArea < 2 ? 'WARNING' : 'NORMAL'
}

const CSTAR_EXPRESSION = compileExpression('sqrt(rat*to/k*((k+1)/2)^((k+1)/(k-1)))')

function extractConstants(motor, config) {
    const { propellant, grainConfiguration } = motor.propellantGrain
    const constants = {
        dc: motor.combustionChamber.chamberInnerDiameterInMillimeter,
        vc: motor.combustionChamber.getVolume(),
        dto: motor.throatDiameterInMillimeter,
        at: circleArea(motor.throatDiameterInMillimeter),
        safeKN: config.safeKNFailure ? 1 : 0,
        erate: config.nozzleErosionInMillimeter,
        gstar: config.erosiveBurningAreaRatioThreshold,
        kv: config.erosiveBurningVelocityCoefficient,
        to: config.combustionEfficiencyRatio * propellant.chamberTemperature,
        patm: config.ambiantPressureInMPa,
        rhopgrain: config.densityRatio * propellant.idealMassDensity,
        etanoz: config.nozzleEfficiency,
        pbd: PBD,
        rat: UNIVERSAL_GAS_CONSTANT / propellant.effectiveMolecularWeight,
        k: propellant.k,
        // identifiant du propergol dans le registre JSRM ; ici BurnRateCharacteristic est liée au propergol
        propellantId: 0
    }
    constants.cstar = CSTAR_EXPRESSION.evaluate(constants)
    constants.k2ph = propellant.k2Ph
    constants.mgrain = grainConfiguration.getGrainVolume(0) * constants.rhopgrain / 1000 / 1000
    constants.xincp = grainConfiguration.getXincp(config.numberLineDuringBurnCalculation)
    return constants
}

function createNozzle({ nozzleThroatDiameterInMillimeter, chamberInsideDiameterInMillimeter, optimalNozzleExitDiameterInMillimeter,
    nozzleExitDiameterInMillimeter, ...rest }) {
    const length = (halfAngleInDegree, crossSectionDiameter) =>
        crossSectionDiameter / 2 / Math.tan(halfAngleInDegree * Math.PI / 180)
    return Object.freeze({
        nozzleThroatDiameterInMillimeter,
        chamberInsideDiameterInMillimeter,
        optimalNozzleExitDiameterInMillimeter,
        nozzleExitDiameterInMillimeter,
        ...rest,
        getConvergenceLengthInMillimeter: angle =>
            length(angle, chamberInsideDiameterInMillimeter - nozzleThroatDiameterInMillimeter),
        getDivergenceLengthInMillimeter: angle =>
            length(angle, nozzleExitDiameterInMillimeter - nozzleThroatDiameterInMillimeter),
        getOptimalDivergenceLengthInMillimeter: angle =>
            length(angle, optimalNozzleExitDiameterInMillimeter - nozzleThroatDiameterInMillimeter)
    })
}

function buildResult(motor, config, constants, pressure, performance) {
    const { grainConfiguration } = motor.propellantGrain
    const totalImpulse = javaSum(performance.deliveredImpulse)
    const time = pressure.timeSinceBurnStart
    const thrustTime = time[time.length - 2]
    const chamberCrossSectionArea = circleArea(motor.combustionChamber.chamberInnerDiameterInMillimeter)
    const grainEndSurface = grainConfiguration.isEndBurner ? 0 : grainConfiguration.getGrainEndSurface(0)
    const portToThroatArea = (chamberCrossSectionArea - grainEndSurface) / constants.at

    const motorParameters = []
    for (let i = 0; i <= config.lastCalculationLine; i++) {
        motorParameters.push(Object.freeze({
            timeSinceBurnStartInSecond: time[i],
            thrustInNewton: performance.thrust[i],
            kn: pressure.kn[i],
            chamberPressureInMPa: pressure.absoluteChamberPressure[i],
            massFlowRateInKgPerSec: pressure.massFlowRate[i],
            grainMassInKg: pressure.grainMass[i]
        }))
    }

    return Object.freeze({
        maxThrustInNewton: Math.max(...performance.thrust),
        totalImpulseInNewtonSecond: totalImpulse,
        specificImpulseInSecond: totalImpulse / GRAVITATIONAL_ACCELERATION / constants.mgrain,
        maxChamberPressureInMPa: Math.max(...pressure.absoluteChamberPressure),
        averageChamberPressureInMPa: javaAverage(pressure.absoluteChamberPressure),
        thrustTimeInSecond: thrustTime,
        motorClassification: getMotorClassification(totalImpulse),
        motorParameters,
        nozzle: createNozzle({
            nozzleThroatDiameterInMillimeter: motor.throatDiameterInMillimeter,
            chamberInsideDiameterInMillimeter: motor.combustionChamber.chamberInnerDiameterInMillimeter,
            optimalNozzleExpansionRatio: performance.optimalNozzleExpansionRatio,
            optimalNozzleExitDiameterInMillimeter: performance.optimalNozzleExitDiameterInMillimeter,
            nozzleExpansionRatio: config.optimalNozzleDesign ? performance.optimalNozzleExpansionRatio : config.nozzleExpansionRatio,
            nozzleExitDiameterInMillimeter: performance.nozzleExitDiameterInMillimeter,
            initialNozzleExitSpeedInMach: performance.initialNozzleExitSpeedInMach,
            finalNozzleExitSpeedInMach: performance.finalNozzleExitSpeedInMach
        }),
        averageThrustInNewton: Math.round(totalImpulse / thrustTime),
        grainMassInKg: constants.mgrain,
        numberOfKNCorrection: pressure.lowKNCorrection,
        portToThroatAreaWarning: getPortToThroatAreaWarning(portToThroatArea),
        portToThroatArea
    })
}

/**
 * Lance la simulation d'un moteur, comme new JSRMSimulation(motor).run(config).
 *
 * @param {Object} motor createSolidRocketMotor
 * @param {Object} [config] createConfig ; configuration par défaut si absente
 * @throws {InvalidMotorDesignError} si le moteur est incohérent (non encapsulée, comme en Java)
 * @throws {SimulationFailedError} si le calcul échoue ; la cause d'origine est dans error.cause
 */
export function runSimulation(motor, config = createConfig()) {
    motor.propellantGrain.grainConfiguration.checkConfiguration(motor)
    try {
        const constants = extractConstants(motor, config)
        const functions = formulaFunctions(motor.propellantGrain.propellant)
        const pressure = computeChamberPressure(motor, config, constants, functions)
        const performanceConstants = { ...constants, atfinal: pressure.throatArea[pressure.throatArea.length - 1] }
        const performance = computePerformance(motor, config, performanceConstants, pressure, functions)
        return buildResult(motor, config, constants, pressure, performance)
    } catch (error) {
        throw new SimulationFailedError(error)
    }
}
