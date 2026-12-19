// Computation of a motor in the browser: port of ComputationController, JSRMService, ConfigRestricterService,
// ResultService and MeasureUnitService of the back-end, with the same responses (performanceResult, motorParameters).
// All the values are in metric units: mm, g, kg, MPa (bar for the displayed pressures).
import {
    ChamberPressureOutOfBoundError, createCombustionChamber, createConfig, createCSlotGrain, createEndBurnerGrain,
    createFinocylGrain, createHollowCylinderGrain, createMoonBurnerGrain, createPropellant, createRodAndTubeGrain,
    createSolidRocketMotor, createStarGrain, findCause, getMotorClassificationRange, GrainSurface, InvalidMotorDesignError,
    MotorClassificationOutOfBoundError, PropellantType, runSimulation, SimulationFailedError
} from '../jsrm/index.mjs'

export const COMPUTATION_ERROR = 'METEOR can\'t run this computation due to the following error:'
export const UNKNOWN_ERROR = 'Computation failed due to unknown error.'
const LOW_PRESSURE_DETAIL = 'This often occurs when the pressure is too low on combustion chamber. Try to increase your KN and/or decrease the throat diameter to reach a sufficient pressure.'

// limits of the back-end (ConfigRestricterService and JSRMService)
const MAX_CALCULATION_LINES = 1000
const MAX_STAR_BRANCHES = 12
const MAX_FINOCYL_FINS = 12
const FINOCYL_CALCULATION_LINES = 400
const MAX_CHAMBER_LENGTH = 1200
const MAX_CHAMBER_DIAMETER = 500
const MAX_SAFE_CORRECTION = 200
// one point of the curve out of RESPONSE_LIMIT_SIZE, like computation.response.limit.size in production
const RESPONSE_LIMIT_SIZE = 3

// grains whose curve stops at the end of the combustion (isRemovePostBurnResult)
const REMOVE_POST_BURN = ['STAR', 'FINOCYL', 'C_SLOT', 'MOON_BURNER', 'END_BURNER']

/** Computation error, rendered like a 400 response of the back-end: { message, detail }. */
export class ComputationError extends Error {
    constructor(message, detail = null) {
        super(detail || message)
        this.response = detail === null ? { message } : { message, detail }
    }
}

const surface = value => GrainSurface[value] ?? Number(value)

const GRAINS = {
    HOLLOW: r => createHollowCylinderGrain({
        outerDiameter: r.outerDiameter, coreDiameter: r.coreDiameter, segmentLength: r.segmentLength,
        numberOfSegment: r.numberOfSegment, outerSurface: surface(r.outerSurface), endsSurface: surface(r.endsSurface),
        coreSurface: surface(r.coreSurface)
    }),
    FINOCYL: r => createFinocylGrain({
        outerDiameter: r.outerDiameter, innerDiameter: r.innerDiameter, finWidth: r.finWidth, finDiameter: r.finDiameter,
        finCount: r.finCount, length: r.segmentLength, numberOfSegment: r.numberOfSegment, endSurface: surface(r.endsSurface)
    }),
    STAR: r => createStarGrain({
        outerDiameter: r.outerDiameter, innerDiameter: r.innerDiameter, pointDiameter: r.pointDiameter,
        pointCount: r.pointCount, numberOfSegment: r.numberOfSegment, segmentLength: r.segmentLength,
        endSurface: surface(r.endsSurface)
    }),
    END_BURNER: r => createEndBurnerGrain({
        length: r.segmentLength, outerDiameter: r.outerDiameter, holeDiameter: r.holeDiameter, holeDepth: r.holeDepth
    }),
    MOON_BURNER: r => createMoonBurnerGrain({
        outerDiameter: r.outerDiameter, coreDiameter: r.coreDiameter, coreOffset: r.coreOffset,
        numberOfSegment: r.numberOfSegment, length: r.segmentLength, endSurface: surface(r.endsSurface)
    }),
    C_SLOT: r => createCSlotGrain({
        outerDiameter: r.outerDiameter, coreDiameter: r.coreDiameter, slotWidth: r.slotWidth, slotDepth: r.slotDepth,
        slotOffset: r.slotOffset, numberOfSegment: r.numberOfSegment, length: r.segmentLength,
        endSurface: surface(r.endsSurface)
    }),
    ROD_TUBE: r => createRodAndTubeGrain({
        rodDiameter: r.rodDiameter, tubeOuterDiameter: r.tubeOuterDiameter, tubeInnerDiameter: r.tubeInnerDiameter,
        numberOfSegment: r.numberOfSegment, length: r.segmentLength, endSurface: surface(r.endsSurface)
    })
}

// numeric fields of the requests (numbers in Java: a missing value is 0)
const NUMBER_FIELDS = ['throatDiameter', 'chamberInnerDiameter', 'chamberLength', 'segmentLength', 'numberOfSegment',
    'outerDiameter', 'coreDiameter', 'innerDiameter', 'finWidth', 'finDiameter', 'finCount', 'pointDiameter', 'pointCount',
    'holeDiameter', 'holeDepth', 'coreOffset', 'slotWidth', 'slotDepth', 'slotOffset', 'rodDiameter', 'tubeOuterDiameter',
    'tubeInnerDiameter']
const INTEGER_FIELDS = ['numberOfSegment', 'finCount', 'pointCount']

function normalizeRequest(request) {
    const normalized = { ...request, extraConfig: { ...(request.extraConfig || {}) } }
    for (const field of NUMBER_FIELDS) {
        const value = Number(request[field] ?? 0)
        normalized[field] = INTEGER_FIELDS.includes(field) ? Math.trunc(value) : value
    }
    return normalized
}

function isCustomPropellant(propellantId) {
    return !Object.prototype.hasOwnProperty.call(PropellantType, propellantId)
}

/**
 * Custom propellant (port of CustomPropellant), from its saved JSON, in metric units.
 * A missing chamber temperature is deduced from the characteristic velocity (cstar).
 */
export function createCustomPropellant(json) {
    const data = typeof json === 'string' ? JSON.parse(json) : json
    const k = Number(data.k)
    const molarMass = Number(data.molarMass)
    const k2Ph = data.k2ph != null ? Number(data.k2ph) : k
    let chamberTemperature = data.chamberTemperature != null ? Number(data.chamberTemperature) : null
    if (chamberTemperature === null) {
        const x = k * Math.pow(2 / (k + 1), (k + 1) / (k - 1))
        chamberTemperature = Math.pow(Number(data.cstar), 2) * x / (8314 / molarMass)
    }

    const ranges = Array.isArray(data.burnRateDataSet) && data.burnRateDataSet.length
        ? data.burnRateDataSet.map(range => ({
            from: Number(range.fromPressureIncluded),
            to: Number(range.toPressureExcluded),
            burnRateCoefficient: Number(range.burnRateCoefficient),
            pressureExponent: Number(range.pressureExponent)
        }))
        : [{ burnRateCoefficient: Number(data.burnRateCoefficient), pressureExponent: Number(data.pressureExponent) }]

    let propellant
    try {
        propellant = createPropellant({
            name: 'CUSTOM',
            idealMassDensity: Number(data.density),
            k2Ph,
            k,
            effectiveMolecularWeight: molarMass,
            chamberTemperature,
            burnRate: ranges
        })
    } catch (error) {
        throw new ComputationError(COMPUTATION_ERROR, 'Your burn rate data are invalid. ' + error.message)
    }

    const span = ranges.some(range => Number.isNaN(range.from) || range.from === undefined)
        ? '(-∞..+∞)'
        : `[${Math.min(...ranges.map(range => range.from))}..${Math.max(...ranges.map(range => range.to))})`
    const withMessage = (getter, what) => pressure => {
        try {
            return getter(pressure)
        } catch (error) {
            if (error instanceof ChamberPressureOutOfBoundError) {
                throw new ChamberPressureOutOfBoundError(`Your custom propellant has no ${what} for this pressure (${pressure} MPa). The pressure should be in the range you defined ${span}`)
            }
            throw error
        }
    }
    return Object.freeze({
        ...propellant,
        custom: true,
        getBurnRateCoefficient: withMessage(propellant.getBurnRateCoefficient, 'burn rate coefficient'),
        getPressureExponent: withMessage(propellant.getPressureExponent, 'pressure exponent')
    })
}

function resolvePropellant(propellantId, customPropellant) {
    if (!isCustomPropellant(propellantId)) {
        return PropellantType[propellantId]
    }
    if (!customPropellant) {
        throw new ComputationError(COMPUTATION_ERROR, 'The custom propellant of this motor was not found, it may have been deleted.')
    }
    if (customPropellant.unit && customPropellant.unit !== 'SI') {
        throw new ComputationError(COMPUTATION_ERROR, 'METEOR only uses metric units: edit and save this propellant in metric units.')
    }
    return createCustomPropellant(customPropellant.json)
}

/** Computation limits (ConfigRestricterService); sets the default number of lines of the finocyl. */
function applyRestriction(request) {
    const lines = request.extraConfig.numberOfCalculationLine
    if (lines != null && (lines < 1 || lines > MAX_CALCULATION_LINES)) {
        throw new ComputationError(COMPUTATION_ERROR, `The number of calculation lines should be between 1 and ${MAX_CALCULATION_LINES}.`)
    }
    if (request.grainType === 'STAR' && request.pointCount > MAX_STAR_BRANCHES) {
        throw new ComputationError(COMPUTATION_ERROR, `A star grain can't have more than ${MAX_STAR_BRANCHES} branches.`)
    }
    if (request.grainType === 'FINOCYL') {
        if (request.finCount > MAX_FINOCYL_FINS) {
            throw new ComputationError(COMPUTATION_ERROR, `A finocyl grain can't have more than ${MAX_FINOCYL_FINS} fins.`)
        }
        if (lines == null) {
            request.extraConfig.numberOfCalculationLine = FINOCYL_CALCULATION_LINES
        }
    }
}

function toConfig(extraConfig, safeKN) {
    const options = {
        densityRatio: Number(extraConfig.densityRatio ?? 0),
        nozzleErosionInMillimeter: Number(extraConfig.nozzleErosionInMillimeter ?? 0),
        combustionEfficiencyRatio: Number(extraConfig.combustionEfficiencyRatio ?? 0),
        ambiantPressureInMPa: Number(extraConfig.ambiantPressureInMPa ?? 0),
        erosiveBurningAreaRatioThreshold: Number(extraConfig.erosiveBurningAreaRatioThreshold ?? 0),
        erosiveBurningVelocityCoefficient: Number(extraConfig.erosiveBurningVelocityCoefficient ?? 0),
        nozzleEfficiency: Number(extraConfig.nozzleEfficiency ?? 0),
        optimalNozzleDesign: !!extraConfig.optimalNozzleDesign,
        safeKNFailure: safeKN
    }
    if (extraConfig.numberOfCalculationLine != null) {
        options.numberOfCalculationLine = Math.trunc(Number(extraConfig.numberOfCalculationLine))
    }
    if (extraConfig.nozzleExpansionRatio != null && extraConfig.nozzleExpansionRatio !== '') {
        options.nozzleExpansionRatio = Number(extraConfig.nozzleExpansionRatio)
    }
    return createConfig(options)
}

/** JSRM simulation of a request of the motor form (JSRMService.runComputation). */
function simulate(request, propellant, safeKN) {
    if (request.measureUnit && request.measureUnit !== 'SI') {
        throw new ComputationError(COMPUTATION_ERROR, 'METEOR only uses metric units.')
    }
    applyRestriction(request)
    const config = toConfig(request.extraConfig, safeKN)
    if (request.chamberLength > MAX_CHAMBER_LENGTH || request.chamberInnerDiameter > MAX_CHAMBER_DIAMETER) {
        throw new ComputationError(COMPUTATION_ERROR, 'Combustion chamber parameters are out of max range.')
    }
    const grainFactory = GRAINS[request.grainType]
    if (!grainFactory) {
        throw new ComputationError(UNKNOWN_ERROR)
    }
    const motor = createSolidRocketMotor(propellant, grainFactory(request),
        createCombustionChamber(request.chamberInnerDiameter, request.chamberLength), request.throatDiameter)
    const result = runSimulation(motor, config)
    if (result.numberOfKNCorrection > MAX_SAFE_CORRECTION) {
        throw new SimulationFailedError(new Error('Safe correction exceeded'))
    }
    return { result, config }
}

/** Computation error recognized by the back-end (propellant out of range, class out of bounds), otherwise null. */
function knownFailure(error) {
    const pressureError = findCause(error, ChamberPressureOutOfBoundError)
    if (pressureError && pressureError.message.startsWith('Your custom propellant')) {
        return new ComputationError(COMPUTATION_ERROR, pressureError.message)
    }
    const classError = findCause(error, MotorClassificationOutOfBoundError)
    if (classError) {
        return new ComputationError(COMPUTATION_ERROR, classError.message)
    }
    return null
}

/**
 * Runs the simulation like ComputationController: on failure, a second simulation with the correction of the
 * too low Kn values (safeKN).
 */
function simulateWithRetry(request, propellant) {
    try {
        return simulate(request, propellant, false)
    } catch (error) {
        if (error instanceof ComputationError) {
            throw error
        }
        if (error instanceof InvalidMotorDesignError) {
            throw new ComputationError(error.message)
        }
        if (!(error instanceof SimulationFailedError)) {
            console.error(error)
            throw new ComputationError(UNKNOWN_ERROR)
        }
        const known = knownFailure(error)
        if (known) {
            throw known
        }
    }
    try {
        return simulate(request, propellant, true)
    } catch (error) {
        if (error instanceof ComputationError) {
            throw error
        }
        if (!(error instanceof SimulationFailedError)) {
            console.error(error)
            throw new ComputationError(UNKNOWN_ERROR)
        }
        throw knownFailure(error) || new ComputationError(COMPUTATION_ERROR, LOW_PRESSURE_DETAIL)
    }
}

/** String.format(Locale.ENGLISH, "%.<n>f", value) */
const format = (value, decimals = 2) => Number(value).toFixed(decimals)

/** BigDecimal.setScale(4, HALF_UP) */
export const toFrontendPrecision = value => Number(Number(value).toFixed(4))

function toPerformanceResult(result, optimalNozzleDesign) {
    const { nozzle } = result
    const [, lower, upper] = getMotorClassificationRange(result.motorClassification)
    return {
        motorDescription: result.motorClassification + String(result.averageThrustInNewton),
        maxThrust: format(result.maxThrustInNewton),
        totalImpulse: format(result.totalImpulseInNewtonSecond),
        specificImpulse: format(result.specificImpulseInSecond),
        // pressures displayed in bar
        maxPressure: format(result.maxChamberPressureInMPa * 10),
        thrustTime: format(result.thrustTimeInSecond),
        optimalDesign: optimalNozzleDesign,
        nozzleExitDiameter: format(nozzle.nozzleExitDiameterInMillimeter),
        exitSpeedInitial: format(nozzle.initialNozzleExitSpeedInMach),
        averagePressure: format(result.averageChamberPressureInMPa * 10),
        convergenceCrossSectionDiameter: nozzle.chamberInsideDiameterInMillimeter - nozzle.nozzleThroatDiameterInMillimeter,
        divergenceCrossSectionDiameter: nozzle.nozzleExitDiameterInMillimeter - nozzle.nozzleThroatDiameterInMillimeter,
        optimalNozzleExpansionRatio: format(nozzle.optimalNozzleExpansionRatio),
        lowKNCorrection: result.numberOfKNCorrection > 100,
        // propellant mass in grams, truncated
        grainMass: String(Math.trunc(result.grainMassInKg * 1000)),
        safeKN: result.numberOfKNCorrection > 0,
        classPercentage: Math.ceil(100 * (result.totalImpulseInNewtonSecond - lower) / (upper - lower)),
        portToThroatArea: format(result.portToThroatArea),
        portToThroatAreaWarning: result.portToThroatAreaWarning
    }
}

/** Points of the curve sent to the screen (ResultService.reduceGraphResults). */
function reduceGraphResults({ result, config }, request, responseLimitSize = RESPONSE_LIMIT_SIZE) {
    const allResults = request.extraConfig.numberOfCalculationLine != null
    const parameters = REMOVE_POST_BURN.includes(request.grainType)
        ? result.motorParameters.slice(0, config.numberLineDuringBurnCalculation)
        : result.motorParameters
    return parameters
        .filter((_, index) => allResults || index % responseLimitSize === 0)
        .map(parameters => ({
            x: toFrontendPrecision(parameters.timeSinceBurnStartInSecond),
            y: toFrontendPrecision(parameters.thrustInNewton),
            kn: toFrontendPrecision(parameters.kn),
            p: toFrontendPrecision(parameters.chamberPressureInMPa * 10),
            m: toFrontendPrecision(parameters.massFlowRateInKgPerSec),
            grainMass: toFrontendPrecision(parameters.grainMassInKg * 1000)
        }))
}

/**
 * Computes a motor: same response as POST /compute of the back-end.
 *
 * @param {Object} request request of the motor form (grainType, dimensions in mm, propellantId, extraConfig)
 * @param {Object} [customPropellant] saved custom propellant ({ unit, json }) when propellantId isn't a
 *     propellant of the catalog
 * @param {Object} [options]
 * @param {number} [options.responseLimitSize] one point of the curve out of responseLimitSize (3 by default)
 * @return {{performanceResult: Object, motorParameters: Object[]}}
 * @throws {ComputationError}
 */
export function computeMotor(request, customPropellant = null, { responseLimitSize = RESPONSE_LIMIT_SIZE } = {}) {
    const normalized = normalizeRequest(request)
    const propellant = resolvePropellant(normalized.propellantId, customPropellant)
    const simulation = simulateWithRetry(normalized, propellant)
    return {
        performanceResult: toPerformanceResult(simulation.result, !!normalized.extraConfig.optimalNozzleDesign),
        motorParameters: reduceGraphResults(simulation, normalized, responseLimitSize)
    }
}

/** Java Double.toString, for the points of the RASP file ("12.0", "1.0E-4"). */
export function javaDoubleToString(value) {
    if (!Number.isFinite(value)) {
        return Number.isNaN(value) ? 'NaN' : (value > 0 ? 'Infinity' : '-Infinity')
    }
    if (value === 0) {
        return Object.is(value, -0) ? '-0.0' : '0.0'
    }
    const magnitude = Math.abs(value)
    if (magnitude >= 1e-3 && magnitude < 1e7) {
        const text = String(value)
        return text.includes('.') ? text : `${text}.0`
    }
    const [mantissa, exponent] = value.toExponential().split('e')
    return `${mantissa.includes('.') ? mantissa : `${mantissa}.0`}E${Number(exponent)}`
}

/**
 * RASP motor file (.eng): same content as POST /export/rasp of the back-end.
 *
 * @param {Object} exportRequest { computationRequest, motorDiameter (mm), motorLength (mm), motorWeight (kg), delay, safeKN }
 * @param {Object} [customPropellant] see computeMotor
 * @param {Object} [options] see computeMotor
 * @return {string}
 */
export function exportRASP(exportRequest, customPropellant = null, { responseLimitSize = RESPONSE_LIMIT_SIZE } = {}) {
    const request = normalizeRequest(exportRequest.computationRequest || {})
    const propellant = resolvePropellant(request.propellantId, customPropellant)
    let simulation
    try {
        simulation = simulate(request, propellant, !!exportRequest.safeKN)
    } catch (error) {
        if (error instanceof ComputationError) {
            throw error
        }
        console.error(error)
        throw new ComputationError(UNKNOWN_ERROR)
    }
    const { result } = simulation
    const header = [
        result.motorClassification + String(result.averageThrustInNewton),
        format(Number(exportRequest.motorDiameter), 1),
        format(Number(exportRequest.motorLength), 1),
        exportRequest.delay,
        format(result.grainMassInKg, 3),
        format(Number(exportRequest.motorWeight), 3),
        'METEOR'
    ].join(' ')
    const points = reduceGraphResults(simulation, request, responseLimitSize)
        .map(point => `\n    ${javaDoubleToString(toFrontendPrecision(point.x))} ${javaDoubleToString(toFrontendPrecision(point.y))}`)
    return header + points.join('')
}
