import { describe, expect, it } from 'vitest'
import {
    ChamberPressureOutOfBoundError, createConfig, createPropellant, getMotorClassification, getPortToThroatAreaWarning,
    InvalidConfigurationError, MotorClassificationOutOfBoundError, PropellantType
} from '../../../src/modules/jsrm/index.mjs'
import { javaSum } from '../../../src/modules/jsrm/calculation.mjs'

describe('createConfig', () => {
    it('reprend les valeurs par défaut de JSRMConfigBuilder', () => {
        const config = createConfig()
        expect(config).toMatchObject({
            densityRatio: 0.95,
            nozzleErosionInMillimeter: 0,
            combustionEfficiencyRatio: 0.95,
            ambiantPressureInMPa: 0.101,
            erosiveBurningAreaRatioThreshold: 6,
            erosiveBurningVelocityCoefficient: 0,
            nozzleEfficiency: 0.85,
            optimalNozzleDesign: true,
            nozzleExpansionRatio: null,
            safeKNFailure: false,
            numberLineDuringBurnCalculation: 835,
            numberLineDuringPostBurnCalculation: 47,
            lastCalculationLine: 882
        })
    })

    it('répartit les lignes de calcul comme JSRM', () => {
        expect(createConfig({ numberOfCalculationLine: 300 })).toMatchObject({
            numberLineDuringBurnCalculation: 288,
            numberLineDuringPostBurnCalculation: 11
        })
    })

    it('désactive la tuyère optimale quand un rapport de détente est donné', () => {
        expect(createConfig({ nozzleExpansionRatio: 6 }).optimalNozzleDesign).toBe(false)
    })

    it('refuse une configuration de tuyère incohérente', () => {
        expect(() => createConfig({ optimalNozzleDesign: false })).toThrow(InvalidConfigurationError)
        expect(() => createConfig({ optimalNozzleDesign: true, nozzleExpansionRatio: 6 })).toThrow(InvalidConfigurationError)
    })
})

describe('propergols', () => {
    it('choisit la vitesse de combustion selon la plage de pression (borne basse incluse)', () => {
        expect(PropellantType.KNDX.getBurnRateCoefficient(0.5)).toBe(8.87544496778536)
        expect(PropellantType.KNDX.getBurnRateCoefficient(0.779135)).toBe(7.55278442387944)
        expect(PropellantType.KNDX.getPressureExponent(10)).toBe(0.4417)
    })

    it('lève une erreur hors des plages', () => {
        const propellant = createPropellant({
            name: 'TEST', idealMassDensity: 1.8, k2Ph: 1.1, k: 1.1, effectiveMolecularWeight: 40, chamberTemperature: 1600,
            burnRate: [{ from: 0, to: 1, burnRateCoefficient: 5, pressureExponent: 0.3 }]
        })
        expect(() => propellant.getBurnRateCoefficient(1)).toThrow(ChamberPressureOutOfBoundError)
        expect(() => propellant.getPressureExponent(-1)).toThrow('should be in range [0..1)')
    })

    it('refuse des plages qui se chevauchent', () => {
        expect(() => createPropellant({
            name: 'TEST', idealMassDensity: 1.8, k2Ph: 1.1, k: 1.1, effectiveMolecularWeight: 40, chamberTemperature: 1600,
            burnRate: [
                { to: 2, burnRateCoefficient: 5, pressureExponent: 0.3 },
                { from: 1, burnRateCoefficient: 5, pressureExponent: 0.3 }
            ]
        })).toThrow('Overlapping')
    })
})

describe('classification et avertissements', () => {
    it('classe le moteur selon son impulsion totale (borne haute incluse)', () => {
        expect(getMotorClassification(2.5)).toBe('A')
        expect(getMotorClassification(2.51)).toBe('B')
        expect(getMotorClassification(1000)).toBe('J')
        expect(() => getMotorClassification(1.25)).toThrow(MotorClassificationOutOfBoundError)
    })

    it('signale un rapport section de passage / col trop faible', () => {
        expect(getPortToThroatAreaWarning(0.9)).toBe('DANGER')
        expect(getPortToThroatAreaWarning(1.5)).toBe('WARNING')
        expect(getPortToThroatAreaWarning(2)).toBe('NORMAL')
    })
})

describe('javaSum', () => {
    it('compense les erreurs d’arrondi comme DoubleStream.sum', () => {
        expect(javaSum(Array(10).fill(0.1))).toBe(1)
        expect(javaSum([])).toBe(0)
    })
})
