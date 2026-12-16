// Propergols (portage de application/motor/propellant/PropellantType et SolidPropellant).
import { ChamberPressureOutOfBoundError } from './errors.mjs'

/**
 * @typedef {Object} BurnRateRange
 * @property {number} [from] pression minimale incluse en MPa (absente : pas de borne basse)
 * @property {number} [to] pression maximale exclue en MPa (absente : pas de borne haute)
 * @property {number} burnRateCoefficient
 * @property {number} pressureExponent
 */

function rangeToString(ranges) {
    const lower = ranges.some(range => range.from === undefined) ? '-∞' : Math.min(...ranges.map(range => range.from))
    const upper = ranges.some(range => range.to === undefined) ? '+∞' : Math.max(...ranges.map(range => range.to))
    return `[${lower}..${upper})`
}

function checkRanges(ranges) {
    if (!ranges.length) {
        throw new Error('A propellant needs at least one burn rate range')
    }
    const sorted = [...ranges].sort((a, b) => (a.from ?? -Infinity) - (b.from ?? -Infinity))
    for (let i = 1; i < sorted.length; i++) {
        if ((sorted[i - 1].to ?? Infinity) > (sorted[i].from ?? -Infinity)) {
            throw new Error(`Overlapping burn rate ranges: ${rangeToString([sorted[i - 1]])} and ${rangeToString([sorted[i]])}`)
        }
    }
}

/**
 * Crée un propergol solide.
 *
 * @param {Object} definition
 * @param {string} definition.name
 * @param {string} [definition.description]
 * @param {number} definition.idealMassDensity g/cm3
 * @param {number} definition.k2Ph rapport des chaleurs spécifiques, écoulement biphasique
 * @param {number} definition.k rapport des chaleurs spécifiques, chambre
 * @param {number} definition.effectiveMolecularWeight g/mol
 * @param {number} definition.chamberTemperature K
 * @param {BurnRateRange[]} definition.burnRate vitesse de combustion par plage de pression
 */
export function createPropellant(definition) {
    const { burnRate, ...properties } = definition
    checkRanges(burnRate)
    const ranges = burnRate.map(range => Object.freeze({ ...range }))

    const findRange = chamberPressure => {
        // Guava (Double.compareTo) range NaN au-delà de toutes les valeurs
        const pressure = Number.isNaN(chamberPressure) ? Infinity : chamberPressure
        return ranges.find(range => (range.from === undefined || pressure >= range.from)
            && (range.to === undefined || pressure < range.to))
    }
    const getRange = (chamberPressure, what) => {
        const range = findRange(chamberPressure)
        if (!range) {
            throw new ChamberPressureOutOfBoundError(`${properties.name} has no ${what} for this pressure (${chamberPressure}) should be in range ${rangeToString(ranges)}`)
        }
        return range
    }

    return Object.freeze({
        ...properties,
        burnRate: Object.freeze(ranges),
        getBurnRateCoefficient: chamberPressure => getRange(chamberPressure, 'burn rate coefficient').burnRateCoefficient,
        getPressureExponent: chamberPressure => getRange(chamberPressure, 'pressure exponent').pressureExponent
    })
}

const lessThan = (to, burnRateCoefficient, pressureExponent) => ({ to, burnRateCoefficient, pressureExponent })
const closedOpen = (from, to, burnRateCoefficient, pressureExponent) => ({ from, to, burnRateCoefficient, pressureExponent })
const atLeast = (from, burnRateCoefficient, pressureExponent) => ({ from, burnRateCoefficient, pressureExponent })
const all = (burnRateCoefficient, pressureExponent) => ({ burnRateCoefficient, pressureExponent })

const propellantType = (name, description, idealMassDensity, k2Ph, k, effectiveMolecularWeight, chamberTemperature, burnRate) =>
    createPropellant({ name, description, idealMassDensity, k2Ph, k, effectiveMolecularWeight, chamberTemperature, burnRate })

/** Propergols prédéfinis de JSRM, avec les mêmes noms que l'enum PropellantType. */
export const PropellantType = Object.freeze({
    KNDX: propellantType('KNDX', 'KNDX = Potassium Nitrate/Dextrose, 65/35 O/F ratio',
        1.879, 1.1308, 1.1308, 42.42, 1710, [
            lessThan(0.779135, 8.87544496778536, 0.6193),
            closedOpen(0.779135, 2.571835, 7.55278442387944, -0.0087),
            closedOpen(2.571835, 5.9297, 3.84087990499602, 0.6882),
            closedOpen(5.9297, 8.501535, 17.2041864098062, -0.1481),
            atLeast(8.501535, 4.77524086347659, 0.4417)
        ]),
    KNSB_FINE: propellantType('KNSB_FINE', 'KNSB fine = Potassium nitrate/sorbitol 65/35 O/F ratio, oxidizer finely milled',
        1.841, 1.1370, 1.1370, 39.90, 1600, [
            lessThan(0.806715, 10.7076837980331, 0.6247),
            closedOpen(0.806715, 1.50311, 8.76328007101773, -0.3142),
            closedOpen(1.50311, 3.79225, 7.85216579497841, -0.013),
            closedOpen(3.79225, 7.0329, 3.90676830413905, 0.5354),
            atLeast(7.0329, 9.65320361987685, 0.0638)
        ]),
    KNSB_COARSE: propellantType('KNSB_COARSE', 'KNSB coarse = Potassium nitrate/sorbitol 65/35 O/F ratio, oxidizer granular or lightly milled prills',
        1.841, 1.1370, 1.1370, 39.90, 1600, [all(5.13, 0.22)]),
    KNSU: propellantType('KNSU', 'KNSU = Potassium nitrate/sucrose 65/35 O/F ratio, oxidizer finely milled',
        1.889, 1.133, 1.133, 42.02, 1720, [all(8.26, 0.319)]),
    KNER_COARSE: propellantType('KNER_COARSE', 'KNER coarse = Potassium nitrate/erythritol 65/35 O/F ratio, oxidizer granular or lightly milled prills',
        1.820, 1.14, 1.14, 38.58, 1608, [all(2.9, 0.4)]),
    KNMN_COARSE: propellantType('KNMN_COARSE', 'KNMN coarse = Potassium nitrate/mannitol 65/35 O/F ratio, oxidizer granular or lightly milled prills',
        1.854, 1.1363, 1.1363, 39.826, 1616, [all(5.13, 0.22)]),
    KNXY: propellantType('KNXY', 'KNXY = Potassium nitrate/Xylitol 65/35 O/F ratio',
        1.8654, 1.138, 1.138, 39.293, 1623, [all(3.23, 0.483)]),
    KNFR: propellantType('KNFR', 'KNFR = Potassium Nitrate/Fructose 65/35 O/F ratio',
        1.942, 1.1308, 1.1308, 42.42, 1710, [all(7.4, 0.25)]),
    KNPSB: propellantType('KNPSB', 'KNPSB = Potassium Nitrate/Potassium Perchlorate/Sorbitol 35/30/35 O/O/F ratio',
        1.923, 1.163, 1.163, 36.39, 1858, [all(6.5, 0.628)])
})
