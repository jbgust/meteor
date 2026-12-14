// Configuration d'une simulation (portage de JSRMConfig et JSRMConfigBuilder, mêmes valeurs par défaut).
import { InvalidConfigurationError } from './errors.mjs'

const DEFAULTS = Object.freeze({
    densityRatio: 0.95,
    nozzleErosionInMillimeter: 0.0,
    combustionEfficiencyRatio: 0.95,
    ambiantPressureInMPa: 0.101,
    erosiveBurningAreaRatioThreshold: 6.0,
    erosiveBurningVelocityCoefficient: 0,
    nozzleEfficiency: 0.85,
    safeKNFailure: false,
    numberLineDuringBurnCalculation: 835,
    numberLineDuringPostBurnCalculation: 47
})

/**
 * @param {Object} [options]
 * @param {number} [options.densityRatio]
 * @param {number} [options.nozzleErosionInMillimeter]
 * @param {number} [options.combustionEfficiencyRatio]
 * @param {number} [options.ambiantPressureInMPa]
 * @param {number} [options.erosiveBurningAreaRatioThreshold]
 * @param {number} [options.erosiveBurningVelocityCoefficient]
 * @param {number} [options.nozzleEfficiency]
 * @param {boolean} [options.optimalNozzleDesign] vrai par défaut, sauf si nozzleExpansionRatio est donné
 * @param {number} [options.nozzleExpansionRatio]
 * @param {number} [options.numberOfCalculationLine] 96 % des lignes pendant la combustion, le reste après
 * @param {boolean} [options.safeKNFailure]
 */
export function createConfig(options = {}) {
    const { numberOfCalculationLine, nozzleExpansionRatio = null, ...rest } = options
    const config = { ...DEFAULTS, ...rest, nozzleExpansionRatio }
    config.optimalNozzleDesign = options.optimalNozzleDesign ?? nozzleExpansionRatio === null

    if (numberOfCalculationLine !== undefined) {
        config.numberLineDuringBurnCalculation = Math.trunc(numberOfCalculationLine * 0.96)
        config.numberLineDuringPostBurnCalculation = numberOfCalculationLine - config.numberLineDuringBurnCalculation - 1
    }
    if (!config.optimalNozzleDesign && config.nozzleExpansionRatio === null) {
        throw new InvalidConfigurationError("Your configuration should defined a nozzleExpansionRatio if you don't use optimalNozzleDesign")
    }
    if (config.optimalNozzleDesign && config.nozzleExpansionRatio !== null) {
        throw new InvalidConfigurationError('Your configuration should not use both optimalNozzleDesign and nozzleExpansionRatio')
    }
    config.lastCalculationLine = config.numberLineDuringBurnCalculation + config.numberLineDuringPostBurnCalculation
    return Object.freeze(config)
}
