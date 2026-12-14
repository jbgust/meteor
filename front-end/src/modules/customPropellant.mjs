import { greaterThanValidator, greaterThanValidatorNotRequired } from '../modules/formValidationRules.mjs'
import { NATIVE_PROPELLANTS } from '@/modules/grainsConstants.mjs'

export function isCustomPropellant(propellantId) {
    return propellantId && !NATIVE_PROPELLANTS.map(propellant => propellant.value).includes(propellantId)
}

export function validatePropellant(propellant) {
    return (greaterThanValidator(0)(propellant.cstar) || greaterThanValidator(0)(propellant.chamberTemperature)) &&
        (
            (greaterThanValidator(0)(propellant.burnRateCoefficient) && greaterThanValidator(0)(propellant.pressureExponent)) ||
            validateComplexBurnRateData(propellant.burnRateDataSet)
        ) &&
        greaterThanValidator(0)(propellant.k) &&
        greaterThanValidator(0)(propellant.density) &&
        greaterThanValidator(0)(propellant.molarMass) &&
        greaterThanValidatorNotRequired(0)(propellant.k2ph) &&
        greaterThanValidatorNotRequired(0)(propellant.chamberTemperature)
}

export function validateComplexBurnRateData(burnRateDataSet) {
    return burnRateDataSet && burnRateDataSet.length > 0
}

/**
 * Data of a saved custom propellant, as expected by the API (metric units).
 * @return undefined when the propellant is not found
 */
export function customPropellantData(propellantId, customPropellants = []) {
    const saved = customPropellants.find(propellant => propellant.id === propellantId)
    if (!saved) {
        return undefined
    }
    const data = JSON.parse(saved.json)
    delete data.id
    delete data.name
    delete data.description
    delete data.unit
    return data
}

/**
 * Adds the custom propellant to the computation request: the API has no propellant database.
 */
export function withCustomPropellant(request, customPropellants = []) {
    if (isCustomPropellant(request.propellantId)) {
        request.customPropellant = customPropellantData(request.propellantId, customPropellants)
    } else {
        delete request.customPropellant
    }
    return request
}
