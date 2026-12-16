import { t } from '@/i18n/index.js'

// A message is a string, or a function giving it when the validation fails (translated in the current language)
function resolveMessage(message) {
    return typeof message === 'function' ? message() : message
}
// translated message, resolved lazily so it follows a language change
const msg = (key, params) => () => t(key, params)

// Validators
export function requiredValidator(valueIfFalse = false) {
    return fieldValue => (fieldValue === 0 || !!fieldValue) || resolveMessage(valueIfFalse)
}

export function numberValidator(valueIfFalse = false) {
    return fieldValue => !isNaN(fieldValue) || resolveMessage(valueIfFalse)
}

function isFieldEmpty(fieldValue) {
    return fieldValue == null || fieldValue === ''
}

export function numberValidatorNotRequired(valueIfFalse = false) {
    return fieldValue => isFieldEmpty(fieldValue) || !isNaN(fieldValue) || resolveMessage(valueIfFalse)
}

export function integerValidator(valueIfFalse = false) {
    return fieldValue => {
        const convertedValue = typeof fieldValue === 'string' ? Number(fieldValue) : fieldValue
        return Number.isInteger(convertedValue) || resolveMessage(valueIfFalse)
    }
}

export function rangeValidator(minValue, maxValue, valueIfFalse = false) {
    return fieldValue => (fieldValue >= minValue && fieldValue <= maxValue) || resolveMessage(valueIfFalse)
}

export function greaterThanValidator(minValueExcluded, valueIfFalse = false) {
    return fieldValue => (fieldValue > minValueExcluded) || resolveMessage(valueIfFalse)
}

export function greaterThanValidatorNotRequired(minValueExcluded, valueIfFalse = false) {
    return fieldValue => isFieldEmpty(fieldValue) || (fieldValue > minValueExcluded) || resolveMessage(valueIfFalse)
}

export function greaterOrEqualsThanValidator(minValue, valueIfFalse = false) {
    return fieldValue => (fieldValue >= minValue) || resolveMessage(valueIfFalse)
}

// Form Rules
export const requiredRule = [requiredValidator(msg('validation.required'))]

export function greaterThanRuleNotRequired(minValueExcluded) {
    return [
        numberValidatorNotRequired(msg('validation.notNumber')),
        greaterThanValidatorNotRequired(minValueExcluded, msg('validation.greaterThan', { min: minValueExcluded }))
    ]
}

export function regexValidator(regex, valueIfFalse = false) {
    return fieldValue => (fieldValue && fieldValue.match(regex) !== null) || resolveMessage(valueIfFalse)
}

export function greaterThanRule(minValueExcluded) {
    return [
        requiredValidator(msg('validation.required')),
        numberValidator(msg('validation.notNumber')),
        greaterThanValidator(minValueExcluded, msg('validation.greaterThan', { min: minValueExcluded }))
    ]
}

export function stringMaxSizeValidator(maxLength) {
    return fieldValue => !fieldValue || (fieldValue.length <= maxLength) || t('validation.maxSize', { max: maxLength })
}

export function stringRequiredMaxLengthRule(maxLength) {
    return [
        requiredValidator(msg('validation.required')),
        stringMaxSizeValidator(maxLength)
    ]
}

export function stringMaxLengthRule(maxLength) {
    return [
        stringMaxSizeValidator(maxLength)
    ]
}

export function integerGreaterThanRule(minValueExcluded) {
    return [
        requiredValidator(msg('validation.required')),
        integerValidator(msg('validation.notInteger')),
        greaterThanValidator(minValueExcluded, msg('validation.greaterThan', { min: minValueExcluded }))
    ]
}

export function greaterOrEqualsThanRule(minValue) {
    return [
        requiredValidator(msg('validation.required')),
        numberValidator(msg('validation.notNumber')),
        greaterOrEqualsThanValidator(minValue, msg('validation.greaterOrEqual', { min: minValue }))
    ]
}

export function rangeRule(minValue, maxValue) {
    return [
        requiredValidator(msg('validation.required')),
        numberValidator(msg('validation.notNumber')),
        rangeValidator(minValue, maxValue, msg('validation.range', { min: minValue, max: maxValue }))
    ]
}

export function numberRule() {
    return [
        requiredValidator(msg('validation.required')),
        numberValidator(msg('validation.notNumber'))
    ]
}
