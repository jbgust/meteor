// METEOR only uses metric units: the motors and propellants in imperial units of the old backups are converted
// once and for all on import (same conversions as MeasureUnitService of the back-end).

const INCH_IN_MM = 25.4
const PSI_IN_MPA = 0.006895
const FOOT_IN_M = 0.3048
// lb/in³ → g/cm³
const DENSITY_FACTOR = 453.6 / Math.pow(2.54, 3)

// lengths of a motor, in inches in the imperial files
const MOTOR_LENGTHS = ['throatDiameter', 'chamberInnerDiameter', 'chamberLength']
const GRAIN_LENGTHS = ['outerDiameter', 'coreDiameter', 'innerDiameter', 'segmentLength', 'finWidth', 'finDiameter',
    'pointDiameter', 'holeDiameter', 'holeDepth', 'coreOffset', 'slotWidth', 'slotDepth', 'slotOffset', 'rodDiameter',
    'tubeOuterDiameter', 'tubeInnerDiameter']

const isSet = value => value !== null && value !== undefined && value !== ''
const toMm = value => isSet(value) ? Number(value) * INCH_IN_MM : value

/** Burn rate coefficient (in/s/psi^n) in metric units (mm/s/MPa^n). */
export const burnRateCoefficientToMetric = (coefficient, exponent) =>
    Number(coefficient) * INCH_IN_MM * Math.pow(1000000 / 6895, Number(exponent))

export function isImperial(unit) {
    return unit === 'IMPERIAL'
}

/** Motor (v3 format) in metric units. */
export function motorToMetric(motor) {
    if (!isImperial(motor.measureUnit)) {
        return motor
    }
    const metric = { ...motor, measureUnit: 'SI' }
    for (const field of MOTOR_LENGTHS) {
        metric[field] = toMm(motor[field])
    }
    if (motor.grainConfig) {
        metric.grainConfig = { ...motor.grainConfig }
        for (const field of GRAIN_LENGTHS) {
            if (field in metric.grainConfig) {
                metric.grainConfig[field] = toMm(metric.grainConfig[field])
            }
        }
    }
    if (motor.extraConfig) {
        metric.extraConfig = { ...motor.extraConfig, nozzleErosionInMillimeter: toMm(motor.extraConfig.nozzleErosionInMillimeter) }
    }
    return metric
}

/** Custom propellant in metric units: { unit: 'SI', propellant }. */
export function propellantToMetric(unit, propellant) {
    if (!isImperial(unit)) {
        return { unit, propellant }
    }
    const metric = { ...propellant }
    if (isSet(propellant.cstar)) {
        metric.cstar = Number(propellant.cstar) * FOOT_IN_M
    }
    if (isSet(propellant.density)) {
        metric.density = Number(propellant.density) * DENSITY_FACTOR
    }
    if (isSet(propellant.burnRateCoefficient) && isSet(propellant.pressureExponent)) {
        metric.burnRateCoefficient = burnRateCoefficientToMetric(propellant.burnRateCoefficient, propellant.pressureExponent)
    }
    if (Array.isArray(propellant.burnRateDataSet)) {
        metric.burnRateDataSet = propellant.burnRateDataSet.map(range => ({
            ...range,
            burnRateCoefficient: burnRateCoefficientToMetric(range.burnRateCoefficient, range.pressureExponent),
            fromPressureIncluded: Number(range.fromPressureIncluded) * PSI_IN_MPA,
            toPressureExcluded: Number(range.toPressureExcluded) * PSI_IN_MPA
        }))
    }
    return { unit: 'SI', propellant: metric }
}
