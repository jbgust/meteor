// Fonctions utilisées dans les formules JSRM (portage de infra/function, infra/pressure/function
// et infra/performance/function). Comme NaNThrowExceptionFunction, elles lèvent une erreur si le résultat est NaN.
import { InvalidResultError } from './errors.mjs'

function nanSafe(name, fn) {
    return (...args) => {
        const result = fn(...args)
        if (Number.isNaN(result)) {
            throw new InvalidResultError(`Function ${name} return NaN\n\tparams : [${args.join(', ')}]`)
        }
        return result
    }
}

export const LOW_KN_MASS_STORAGE_RATE = 0.0001

export const circleArea = nanSafe('CircleArea', diameter => Math.PI / 4 * Math.pow(diameter, 2))

export const hollowCircleArea = nanSafe('HollowCircleArea',
    (outerDiameter, innerDiameter) => Math.PI / 4 * (Math.pow(outerDiameter, 2) - Math.pow(innerDiameter, 2)))

const erosiveBurnFactor = nanSafe('ErosiveBurnFactor', (aductDividedByThroatArea, gstar) => {
    const factor = gstar - aductDividedByThroatArea
    return factor < 0 ? 0 : factor
})

const freeVolumeInChamber = nanSafe('FreeVolumeInChamber',
    (volumeChamber, grainVolumeInCubicMillimeter) => (volumeChamber - grainVolumeInCubicMillimeter) / Math.pow(1000, 3))

const grainMass = nanSafe('GrainMass',
    (grainDensity, grainVolumeInCubicMillimeter) => grainDensity * grainVolumeInCubicMillimeter / Math.pow(1000, 2))

const lowKn = nanSafe('lowKn', (massStorageRate, useSafeKn) =>
    useSafeKn === 1 && massStorageRate < 0 ? LOW_KN_MASS_STORAGE_RATE : massStorageRate)

const nozzleMassFlowRate = nanSafe('NozzleMassFlowRate', (pbd, massGenerationRate, chamberPressurePrevious, ai) => {
    if (massGenerationRate < ai) {
        return chamberPressurePrevious > pbd ? ai : 0
    }
    return ai
})

const nozzleExitPressure = nanSafe('NozzleExitPressure', (chamberPressurePa, k2ph, machSpeedAtNozzleExit, patm) => {
    const exitPressure = chamberPressurePa
        / Math.pow(1 + (k2ph - 1) / 2 * Math.pow(machSpeedAtNozzleExit, 2), k2ph / (k2ph - 1))
    return exitPressure < patm * 1000000 ? patm * 1000000 : exitPressure
})

const safeMinValue = nanSafe('SafeMinValue',
    (value, minAllowed, replacementValue) => value < minAllowed ? replacementValue : value)

/**
 * Fonctions disponibles dans les formules d'une simulation.
 * BurnRateCharacteristic est liée au propergol simulé : elle remplace le registre RegisteredPropellant de JSRM.
 */
export function formulaFunctions(propellant) {
    return {
        CircleArea: circleArea,
        HollowCircleArea: hollowCircleArea,
        ErosiveBurnFactor: erosiveBurnFactor,
        FreeVolumeInChamber: freeVolumeInChamber,
        GrainMass: grainMass,
        lowKn,
        NozzleMassFlowRate: nozzleMassFlowRate,
        NozzleExitPressure: nozzleExitPressure,
        SafeMinValue: safeMinValue,
        BurnRateCharacteristic: nanSafe('BurnRateCharacteristic', (propellantId, chamberPressure) =>
            propellant.getBurnRateCoefficient(chamberPressure)
            * Math.pow(chamberPressure, propellant.getPressureExponent(chamberPressure)))
    }
}
