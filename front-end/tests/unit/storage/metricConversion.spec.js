// Conversion en unités métriques des moteurs et propergols impériaux, à l'import des anciennes sauvegardes.
import { describe, expect, it } from 'vitest'
import { motorToMetric, propellantToMetric } from '../../../src/modules/storage/metricConversion.mjs'

describe('Conversion en unités métriques', () => {
    it('convertit les longueurs d\'un moteur impérial en mm', () => {
        const motor = motorToMetric({
            measureUnit: 'IMPERIAL', throatDiameter: 1, chamberInnerDiameter: 2, chamberLength: 10,
            grainType: 'HOLLOW', grainConfig: { outerDiameter: 1.5, coreDiameter: 0.5, segmentLength: 3, numberOfSegment: 4 },
            extraConfig: { nozzleErosionInMillimeter: 0.1, ambiantPressureInMPa: 0.101 }
        })
        expect(motor).toMatchObject({
            measureUnit: 'SI', throatDiameter: 25.4, chamberInnerDiameter: 50.8, chamberLength: 254,
            grainConfig: { outerDiameter: 38.099999999999994, coreDiameter: 12.7, segmentLength: 76.19999999999999, numberOfSegment: 4 },
            extraConfig: { ambiantPressureInMPa: 0.101 }
        })
        expect(motor.extraConfig.nozzleErosionInMillimeter).toBeCloseTo(2.54, 10)
    })

    it('laisse un moteur métrique tel quel', () => {
        const motor = { measureUnit: 'SI', throatDiameter: 10 }
        expect(motorToMetric(motor)).toBe(motor)
    })

    it('convertit un propergol impérial comme le back-end', () => {
        const { unit, propellant } = propellantToMetric('IMPERIAL', {
            cstar: 1000, density: 0.0635, burnRateCoefficient: 0.0665, pressureExponent: 0.319, k: 1.133,
            burnRateDataSet: [{ burnRateCoefficient: 0.0665, pressureExponent: 0.319, fromPressureIncluded: 100, toPressureExcluded: 1000 }]
        })
        expect(unit).toBe('SI')
        expect(propellant.cstar).toBeCloseTo(304.8, 10)
        expect(propellant.density).toBeCloseTo(1.7577, 4)
        expect(propellant.burnRateCoefficient).toBeCloseTo(0.0665 * 25.4 * Math.pow(1000000 / 6895, 0.319), 10)
        expect(propellant.burnRateDataSet[0].fromPressureIncluded).toBeCloseTo(0.6895, 10)
        expect(propellant.burnRateDataSet[0].toPressureExcluded).toBeCloseTo(6.895, 10)
        expect(propellant.k).toBe(1.133)
    })
})
