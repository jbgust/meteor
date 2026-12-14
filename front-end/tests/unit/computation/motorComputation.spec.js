// Calcul moteur dans le navigateur : mêmes réponses que /compute et /export/rasp du back-end
// (valeurs de ComputationControllerIT et ExportControllerIT, avec computation.response.limit.size=1).
import { describe, expect, it } from 'vitest'
import { computeMotor, exportRASP, javaDoubleToString } from '../../../src/modules/computation/motorComputation.mjs'

const extraConfig = {
    densityRatio: 0.95, ambiantPressureInMPa: 0.101, combustionEfficiencyRatio: 0.95, erosiveBurningAreaRatioThreshold: 6,
    nozzleEfficiency: 0.85, nozzleErosionInMillimeter: 0, erosiveBurningVelocityCoefficient: 0, nozzleExpansionRatio: null,
    optimalNozzleDesign: true
}

// KNDX de SRM 2014 (TestHelper.buildKNDXFromSRM2014 du back-end), enregistré comme un propergol personnalisé
const kndxSrm2014 = {
    unit: 'SI',
    json: JSON.stringify({
        density: 1.879, chamberTemperature: 1710, k: 1.1308, k2ph: 1.043, molarMass: 42.39,
        burnRateDataSet: [
            [8.87544496778536, 0.6193, -1000, 0.779135],
            [7.55278442387944, -0.0087, 0.779135, 2.571835],
            [3.84087990499602, 0.6882, 2.571835, 5.9297],
            [17.2041864098062, -0.1481, 5.9297, 8.501535],
            [4.77524086347659, 0.4417, 8.501535, 1000]
        ].map(([burnRateCoefficient, pressureExponent, fromPressureIncluded, toPressureExcluded]) =>
            ({ burnRateCoefficient, pressureExponent, fromPressureIncluded, toPressureExcluded }))
    })
}

const hollowRequest = (changes = {}) => ({
    grainType: 'HOLLOW', throatDiameter: 17.39, outerDiameter: 69, coreDiameter: 20, segmentLength: 115, numberOfSegment: 4,
    outerSurface: 'INHIBITED', endsSurface: 'EXPOSED', coreSurface: 'EXPOSED', propellantId: 'e1b6e0a0-kndx',
    chamberInnerDiameter: 75, chamberLength: 470, extraConfig: { ...extraConfig }, measureUnit: 'SI', ...changes
})

const FULL_CURVE = { responseLimitSize: 1 }

describe('Calcul moteur (/compute)', () => {
    it('donne les performances du back-end pour un grain creux', () => {
        const { performanceResult, motorParameters } = computeMotor(hollowRequest(), kndxSrm2014, FULL_CURVE)

        expect(performanceResult).toMatchObject({
            motorDescription: 'L1672', optimalDesign: true, convergenceCrossSectionDiameter: 57.61,
            portToThroatArea: '4.18', portToThroatAreaWarning: 'NORMAL', maxThrust: '2060.35', totalImpulse: '3603.07',
            specificImpulse: '130.65', maxPressure: '59.36', thrustTime: '2.15', nozzleExitDiameter: '54.03',
            exitSpeedInitial: '3.07', averagePressure: '49.06', optimalNozzleExpansionRatio: '9.65', lowKNCorrection: false,
            grainMass: '2812', classPercentage: 41, safeKN: false
        })
        expect(Math.abs(performanceResult.divergenceCrossSectionDiameter - 36.6355)).toBeLessThan(1e-4)
        expect(motorParameters).toHaveLength(883)
        expect(motorParameters[400]).toMatchObject({ y: 2058.5999, p: 59.3117, m: 1.584 })
        expect(motorParameters[400].x).toBeCloseTo(1.0343, 2)
    })

    it('ne garde qu\'un point sur trois de la courbe, comme en production', () => {
        expect(computeMotor(hollowRequest(), kndxSrm2014).motorParameters).toHaveLength(295)
    })

    it('calcule un propergol du catalogue sans propergol personnalisé', () => {
        const { performanceResult } = computeMotor(hollowRequest({ propellantId: 'KNSB_COARSE' }))
        expect(performanceResult.motorDescription).toMatch(/^[A-Z]\d+$/)
    })

    it('calcule un finocyl avec toutes les lignes de calcul demandées', { timeout: 60000 }, () => {
        const request = {
            grainType: 'FINOCYL', outerDiameter: 30, innerDiameter: 10, finWidth: 2, finDiameter: 20, finCount: 5,
            endsSurface: 'EXPOSED', throatDiameter: 6, segmentLength: 70, numberOfSegment: 1, propellantId: 'KNDX',
            chamberInnerDiameter: 30, chamberLength: 70, measureUnit: 'SI',
            extraConfig: { ...extraConfig, optimalNozzleDesign: false, nozzleExpansionRatio: 8, numberOfCalculationLine: 883 }
        }
        const { motorParameters } = computeMotor(request)
        // la courbe s'arrête à la fin de la combustion : 96 % des lignes
        expect(motorParameters).toHaveLength(847)
    })

    it('refuse les valeurs hors limites du back-end (400 avec detail)', () => {
        expect(() => computeMotor(hollowRequest({ chamberLength: 1300 }), kndxSrm2014))
            .toThrow(expect.objectContaining({ response: expect.objectContaining({ detail: 'Combustion chamber parameters are out of max range.' }) }))
        expect(() => computeMotor(hollowRequest({ extraConfig: { ...extraConfig, numberOfCalculationLine: 2000 } }), kndxSrm2014))
            .toThrow(expect.objectContaining({ response: expect.objectContaining({ detail: 'The number of calculation lines should be between 1 and 1000.' }) }))
    })

    it('signale un propergol personnalisé absent ou en unités impériales', () => {
        expect(() => computeMotor(hollowRequest())).toThrow(/custom propellant/)
        expect(() => computeMotor(hollowRequest(), { ...kndxSrm2014, unit: 'IMPERIAL' })).toThrow(/metric/)
    })

    it('signale une pression hors des plages du propergol personnalisé', () => {
        const narrow = {
            unit: 'SI',
            json: JSON.stringify({
                density: 1.879, chamberTemperature: 1710, k: 1.1308, molarMass: 42.39,
                burnRateDataSet: [{ burnRateCoefficient: 8.875, pressureExponent: 0.619, fromPressureIncluded: 0, toPressureExcluded: 0.5 }]
            })
        }
        expect(() => computeMotor(hollowRequest(), narrow)).toThrow(/Your custom propellant has no burn rate coefficient/)
    })
})

describe('Export RASP (/export/rasp)', () => {
    it('donne le même fichier que le back-end', () => {
        const eng = exportRASP({
            computationRequest: hollowRequest(), delay: 'P', motorDiameter: 72, motorLength: 500, motorWeight: 3.2, safeKN: false
        }, kndxSrm2014, FULL_CURVE)

        expect(eng.startsWith('L1672 72.0 500.0 P 2.812 3.200 METEOR\n' +
            '    0.0 0.0\n' +
            '    0.0137 580.829\n' +
            '    0.0176 797.3091\n')).toBe(true)
        expect(eng.endsWith('    2.1545 29.6699\n    2.156 0.0')).toBe(true)
    })

    it('écrit les nombres comme Double.toString de Java', () => {
        expect(javaDoubleToString(12)).toBe('12.0')
        expect(javaDoubleToString(0.0137)).toBe('0.0137')
        expect(javaDoubleToString(0.0001)).toBe('1.0E-4')
        expect(javaDoubleToString(0)).toBe('0.0')
    })
})
