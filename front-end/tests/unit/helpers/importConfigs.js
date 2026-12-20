// Shared fixtures and assertions for the import validator tests.
import { expect } from 'vitest'
import { ajvValidator } from '../../../src/modules/importValidator.mjs'
import { EXPOSED, INHIBITED } from '../../../src/modules/grainsConstants.mjs'

export function createVersion1JsonConfig() {
    return {
        version: 1,
        configs: [
            {
                throatDiameter: 17.39,
                outerDiameter: 69,
                coreDiameter: 20,
                segmentLength: 115,
                numberOfSegment: 4,
                outerSurface: INHIBITED,
                endsSurface: EXPOSED,
                coreSurface: EXPOSED,
                propellantType: 'KNDX',
                chamberInnerDiameter: 75,
                chamberLength: 470,
                extraConfig: {
                    densityRatio: 0.95,
                    nozzleErosionInMillimeter: 0,
                    combustionEfficiencyRatio: 0.95,
                    ambiantPressureInMPa: 0.101,
                    erosiveBurningAreaRatioThreshold: 6,
                    erosiveBurningVelocityCoefficient: 0,
                    nozzleEfficiency: 0.85,
                    nozzleExpansionRatio: null,
                    optimalNozzleDesign: true
                },
                nozzleDesign: {
                    divergenceAngle: 18,
                    convergenceAngle: 38
                }
            }
        ]
    }
}

export function assertAjvError(instancePath, message = false, params = false) {
    expect(ajvValidator.errors[0].instancePath).toBe(instancePath)
    if (message) {
        expect(ajvValidator.errors[0].message).toBe(message)
    }

    if (params) {
        expect(ajvValidator.errors[0].params[params.field]).toBe(params.value)
    }
}
