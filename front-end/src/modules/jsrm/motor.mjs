// Moteur, chambre et grains (portage de application/motor et application/motor/grain).
import { InvalidMotorDesignError } from './errors.mjs'
import { circleArea, hollowCircleArea } from './functions.mjs'

export const GrainSurface = Object.freeze({
    EXPOSED: 1,
    INHIBITED: 0
})

/**
 * @typedef {Object} GrainConfiguration
 * @property {function(number): number} getGrainEndSurface surface d'une extrémité (mm²) selon l'avancement (0 à 1)
 * @property {function(number): number} getGrainVolume volume (mm³) selon l'avancement
 * @property {function(number): number} getBurningArea surface en combustion (mm²) selon l'avancement
 * @property {function(number): number} getXincp incrément de régression par ligne de calcul
 * @property {function(Object): void} checkConfiguration lève InvalidMotorDesignError si le moteur est incohérent
 * @property {boolean} [isEndBurner]
 */

export function createCombustionChamber(chamberInnerDiameterInMillimeter, chamberLengthInMillimeter) {
    return Object.freeze({
        chamberInnerDiameterInMillimeter,
        chamberLengthInMillimeter,
        // CircleArea(dc) * lc
        getVolume: () => circleArea(chamberInnerDiameterInMillimeter) * chamberLengthInMillimeter
    })
}

/**
 * @param {Object} propellant voir createPropellant
 * @param {GrainConfiguration} grainConfiguration
 * @param {ReturnType<typeof createCombustionChamber>} combustionChamber
 * @param {number} throatDiameterInMillimeter
 */
export function createSolidRocketMotor(propellant, grainConfiguration, combustionChamber, throatDiameterInMillimeter) {
    return Object.freeze({
        propellantGrain: Object.freeze({ propellant, grainConfiguration }),
        combustionChamber,
        throatDiameterInMillimeter
    })
}

/**
 * Grain cylindrique creux (BATES), portage de HollowCylinderGrain.
 */
export function createHollowCylinderGrain({
    outerDiameter, coreDiameter, segmentLength, numberOfSegment,
    outerSurface, endsSurface, coreSurface
}) {
    const webRegressionDivider = () => coreSurface + outerSurface
    const webRegression = burnProgression => (outerDiameter - coreDiameter) * burnProgression / webRegressionDivider()
    const getOuterDiameter = burnProgression => outerDiameter - webRegression(burnProgression) * outerSurface
    const getCoreDiameter = burnProgression => coreDiameter + webRegression(burnProgression) * coreSurface
    const getGrainLength = burnProgression => (segmentLength - webRegression(burnProgression) * endsSurface) * numberOfSegment

    const getGrainEndSurface = burnProgression =>
        hollowCircleArea(getOuterDiameter(burnProgression), getCoreDiameter(burnProgression))

    return Object.freeze({
        type: 'HollowCylinderGrain',
        getGrainEndSurface,
        getGrainVolume: burnProgression => getGrainEndSurface(burnProgression) * getGrainLength(burnProgression),
        getBurningArea: burnProgression =>
            endsSurface * getGrainEndSurface(burnProgression) * numberOfSegment * 2
            + coreSurface * Math.PI * getCoreDiameter(burnProgression) * getGrainLength(burnProgression)
            + outerSurface * Math.PI * getOuterDiameter(burnProgression) * getGrainLength(burnProgression),
        getXincp: numberOfPoints => (outerDiameter - coreDiameter) / (numberOfPoints - 1) / 2 / webRegressionDivider(),
        checkConfiguration: motor => {
            const chamber = motor.combustionChamber
            if (coreDiameter < motor.throatDiameterInMillimeter) {
                throw new InvalidMotorDesignError('Throat diameter should be <= than grain core diameter')
            }
            if (outerDiameter > chamber.chamberInnerDiameterInMillimeter) {
                throw new InvalidMotorDesignError('Combution chamber diameter should be >= than grain outer diameter')
            }
            if (outerDiameter <= coreDiameter) {
                throw new InvalidMotorDesignError('Grain outer diameter should be > than grain core diameter')
            }
            if (segmentLength * numberOfSegment > chamber.chamberLengthInMillimeter) {
                throw new InvalidMotorDesignError('Combustion chamber length should be >= than Grain total length')
            }
            if (coreSurface === GrainSurface.INHIBITED && outerSurface === GrainSurface.INHIBITED) {
                throw new InvalidMotorDesignError('The motor should have at least core surface or outer surface exposed.')
            }
        }
    })
}
