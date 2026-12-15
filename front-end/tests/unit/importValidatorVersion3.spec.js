import { expect, test, describe } from 'vitest'
import {
    validateImportVersion3,
    ajvValidator,
    finocylGrainConfigValidatorSchema,
    hollowGrainConfigValidatorSchema,
    starGrainConfigValidatorSchema,
    endBurnerGrainConfigValidatorSchema,
    moonBurnerGrainConfigValidatorSchema,
    cSlotGrainConfigValidatorSchema,
    rodTubeGrainConfigValidatorSchema
} from '../../src/modules/importValidator.mjs'
import {
    C_SLOT,
    END_BURNER,
    EXPOSED,
    FINOCYL,
    HOLLOW,
    INHIBITED,
    MOON_BURNER, ROD_TUBE,
    STAR
} from '../../src/modules/grainsConstants.mjs'
import { assertAjvError, createVersion1JsonConfig } from './helpers/importConfigs.js'
import { SI_UNITS } from '../../src/modules/computationUtils.mjs'

function createVersion3FinocylJsonConfig() {
    const validJson = {
        version: 3,
        throatDiameter: 10,
        chamberInnerDiameter: 40,
        chamberLength: 150,
        propellantId: 'KNSU',
        extraConfig: {
            densityRatio: 0.96,
            nozzleErosionInMillimeter: 0,
            combustionEfficiencyRatio: 0.97,
            ambiantPressureInMPa: 0.101,
            erosiveBurningAreaRatioThreshold: 6,
            erosiveBurningVelocityCoefficient: 0,
            nozzleEfficiency: 0.85,
            nozzleExpansionRatio: 8,
            optimalNozzleDesign: false
        },
        grainType: FINOCYL,
        grainConfig: {
            segmentLength: 70,
            numberOfSegment: 2,
            outerDiameter: 30,
            innerDiameter: 10,
            finWidth: 2.0,
            finDiameter: 20.0,
            finCount: 5,
            endsSurface: EXPOSED
        },
        nozzleDesign: {
            divergenceAngle: 18,
            convergenceAngle: 38
        }
    }
    return Object.assign(validJson)
}

function createVersion3StarJsonConfig() {
    const validJson = {
        version: 3,
        throatDiameter: 10,
        chamberInnerDiameter: 40,
        chamberLength: 150,
        propellantId: 'KNSU',
        extraConfig: {
            densityRatio: 0.96,
            nozzleErosionInMillimeter: 0,
            combustionEfficiencyRatio: 0.97,
            ambiantPressureInMPa: 0.101,
            erosiveBurningAreaRatioThreshold: 6,
            erosiveBurningVelocityCoefficient: 0,
            nozzleEfficiency: 0.85,
            nozzleExpansionRatio: 8,
            optimalNozzleDesign: false
        },
        grainType: STAR,
        grainConfig: {
            outerDiameter: 30,
            segmentLength: 70,
            numberOfSegment: 2,
            innerDiameter: 5,
            pointDiameter: 15,
            pointCount: 5,
            endsSurface: EXPOSED
        },
        nozzleDesign: {
            divergenceAngle: 18,
            convergenceAngle: 38
        }
    }
    return Object.assign(validJson)
}

function createVersion3EndBurnerJsonConfig() {
    const validJson = {
        version: 3,
        throatDiameter: 6,
        chamberInnerDiameter: 40,
        chamberLength: 75,
        propellantId: 'KNSU',
        extraConfig: {
            densityRatio: 0.96,
            nozzleErosionInMillimeter: 0,
            combustionEfficiencyRatio: 0.97,
            ambiantPressureInMPa: 0.101,
            erosiveBurningAreaRatioThreshold: 6,
            erosiveBurningVelocityCoefficient: 0,
            nozzleEfficiency: 0.85,
            nozzleExpansionRatio: 8,
            optimalNozzleDesign: false
        },
        grainType: END_BURNER,
        grainConfig: {
            outerDiameter: 30,
            segmentLength: 70,
            holeDiameter: 10,
            holeDepth: 10
        },
        nozzleDesign: {
            divergenceAngle: 18,
            convergenceAngle: 38
        }
    }
    return Object.assign(validJson)
}

function createVersion3MoonBurnerJsonConfig() {
    const validJson = {
        version: 3,
        throatDiameter: 10,
        chamberInnerDiameter: 40,
        chamberLength: 75,
        propellantId: 'KNSU',
        extraConfig: {
            densityRatio: 0.96,
            nozzleErosionInMillimeter: 0,
            combustionEfficiencyRatio: 0.97,
            ambiantPressureInMPa: 0.101,
            erosiveBurningAreaRatioThreshold: 6,
            erosiveBurningVelocityCoefficient: 0,
            nozzleEfficiency: 0.85,
            nozzleExpansionRatio: 8,
            optimalNozzleDesign: false
        },
        grainType: MOON_BURNER,
        grainConfig: {
            outerDiameter: 30,
            segmentLength: 80,
            numberOfSegment: 1,
            coreDiameter: 70,
            coreOffset: 10,
            endsSurface: EXPOSED
        },
        nozzleDesign: {
            divergenceAngle: 18,
            convergenceAngle: 38
        }
    }
    return Object.assign(validJson)
}

function createVersion3CSlotJsonConfig() {
    const validJson = {
        version: 3,
        throatDiameter: 10,
        chamberInnerDiameter: 40,
        chamberLength: 75,
        propellantId: 'KNSU',
        extraConfig: {
            densityRatio: 0.96,
            nozzleErosionInMillimeter: 0,
            combustionEfficiencyRatio: 0.97,
            ambiantPressureInMPa: 0.101,
            erosiveBurningAreaRatioThreshold: 6,
            erosiveBurningVelocityCoefficient: 0,
            nozzleEfficiency: 0.85,
            nozzleExpansionRatio: 8,
            optimalNozzleDesign: false
        },
        grainType: C_SLOT,
        grainConfig: {
            outerDiameter: 30,
            segmentLength: 80,
            numberOfSegment: 1,
            coreDiameter: 10,
            slotWidth: 12,
            slotDepth: 5,
            slotOffset: 3,
            endsSurface: EXPOSED
        },
        nozzleDesign: {
            divergenceAngle: 18,
            convergenceAngle: 38
        }
    }
    return Object.assign(validJson)
}

function createVersion3RodTubeJsonConfig() {
    const validJson = {
        version: 3,
        throatDiameter: 10,
        chamberInnerDiameter: 40,
        chamberLength: 75,
        propellantId: 'KNSU',
        extraConfig: {
            densityRatio: 0.96,
            nozzleErosionInMillimeter: 0,
            combustionEfficiencyRatio: 0.97,
            ambiantPressureInMPa: 0.101,
            erosiveBurningAreaRatioThreshold: 6,
            erosiveBurningVelocityCoefficient: 0,
            nozzleEfficiency: 0.85,
            nozzleExpansionRatio: 8,
            optimalNozzleDesign: false
        },
        grainType: ROD_TUBE,
        grainConfig: {
            rodDiameter: 10,
            segmentLength: 80,
            numberOfSegment: 1,
            tubeOuterDiameter: 30,
            tubeInnerDiameter: 20,
            endsSurface: EXPOSED
        },
        nozzleDesign: {
            divergenceAngle: 18,
            convergenceAngle: 38
        }
    }
    return Object.assign(validJson)
}

function createVersion3HollowJsonConfig() {
    const validJson = {
        version: 3,
        throatDiameter: 10,
        chamberInnerDiameter: 40,
        chamberLength: 150,
        propellantId: 'KNSU',
        extraConfig: {
            densityRatio: 0.96,
            nozzleErosionInMillimeter: 0,
            combustionEfficiencyRatio: 0.97,
            ambiantPressureInMPa: 0.101,
            erosiveBurningAreaRatioThreshold: 6,
            erosiveBurningVelocityCoefficient: 0,
            nozzleEfficiency: 0.85,
            nozzleExpansionRatio: 8,
            optimalNozzleDesign: false
        },
        grainType: HOLLOW,
        grainConfig: {
            outerDiameter: 28,
            coreDiameter: 14,
            segmentLength: 80,
            numberOfSegment: 1,
            outerSurface: INHIBITED,
            endsSurface: INHIBITED,
            coreSurface: EXPOSED
        },
        nozzleDesign: {
            divergenceAngle: 18,
            convergenceAngle: 38
        }
    }
    return Object.assign(validJson)
}

describe('Import Version 3 Validation', () => {
    test('should check finocyl grain config', () => {
        expect(ajvValidator.validate(finocylGrainConfigValidatorSchema, createVersion3FinocylJsonConfig().grainConfig)).toBeTruthy()
    })

    test('should check star grain config', () => {
        let loadedConfig = createVersion3StarJsonConfig()
        expect(validateImportVersion3(loadedConfig)).toBeTruthy()
        expect(ajvValidator.validate(starGrainConfigValidatorSchema, loadedConfig.grainConfig)).toBeTruthy()
    })

    test('should check end burner grain config', () => {
        let loadedConfig = createVersion3EndBurnerJsonConfig()
        expect(validateImportVersion3(loadedConfig)).toBeTruthy()
        expect(ajvValidator.validate(endBurnerGrainConfigValidatorSchema, loadedConfig.grainConfig)).toBeTruthy()
    })

    test('should check moon burner grain config', () => {
        let loadedConfig = createVersion3MoonBurnerJsonConfig()
        expect(validateImportVersion3(loadedConfig)).toBeTruthy()
        expect(ajvValidator.validate(moonBurnerGrainConfigValidatorSchema, loadedConfig.grainConfig)).toBeTruthy()
    })

    test('should check C slot grain config', () => {
        let loadedConfig = createVersion3CSlotJsonConfig()
        expect(validateImportVersion3(loadedConfig)).toBeTruthy()
        expect(ajvValidator.validate(cSlotGrainConfigValidatorSchema, loadedConfig.grainConfig)).toBeTruthy()
    })

    test('should check rod tube grain config', () => {
        let loadedConfig = createVersion3RodTubeJsonConfig()
        expect(validateImportVersion3(loadedConfig)).toBeTruthy()
        expect(ajvValidator.validate(rodTubeGrainConfigValidatorSchema, loadedConfig.grainConfig)).toBeTruthy()
    })

    test('should check hollow grain config', () => {
        expect(ajvValidator.validate(hollowGrainConfigValidatorSchema, createVersion3HollowJsonConfig().grainConfig)).toBeTruthy()
    })

    test('should import valid JSON', () => {
        expect(validateImportVersion3(createVersion3FinocylJsonConfig())).toBeTruthy()
    })

    test('should not import invalid  grain type', () => {
        let loadedConfig = createVersion3FinocylJsonConfig()
        loadedConfig.grainType = 'NEW-GRAIN-TYPE'

        expect(validateImportVersion3(loadedConfig)).toBeFalsy()
        assertAjvError('/grainType')
    })

    test('should not import when grain type missing', () => {
        let loadedConfig = createVersion3FinocylJsonConfig()
        delete loadedConfig.grainType

        expect(validateImportVersion3(loadedConfig)).toBeFalsy()
        assertAjvError('')
    })

    test('should not import invalid grain config', () => {
        let loadedConfig = createVersion3FinocylJsonConfig()
        delete loadedConfig.grainConfig.finCount

        expect(validateImportVersion3(loadedConfig)).toBeFalsy()
    })

    test('should not import when finocyl grain config invalid', () => {
        let loadedConfig = createVersion3FinocylJsonConfig()
        delete loadedConfig.grainConfig.finCount

        expect(validateImportVersion3(loadedConfig)).toBeFalsy()
        assertAjvError('', "must have required property 'finCount'")
    })

    test('should not import when hollow grain config invalid', () => {
        let loadedConfig = createVersion3HollowJsonConfig()
        delete loadedConfig.grainConfig.coreDiameter

        expect(validateImportVersion3(loadedConfig)).toBeFalsy()
        assertAjvError('', "must have required property 'coreDiameter'")
    })

    test('should not import version 1 JSON', () => {
        expect(validateImportVersion3(createVersion1JsonConfig())).toBeFalsy()
        // ajv checks required properties first: a V1 file has no top-level V3 fields
        assertAjvError('', 'must have required property \'throatDiameter\'')
    })

    test('should import custom propellant', () => {
        let jsonToValidate = createVersion3HollowJsonConfig()
        delete jsonToValidate.propellantType

        jsonToValidate.customPropellant = 'UUID'
        expect(validateImportVersion3(jsonToValidate)).toBeTruthy()
    })

    test('should not import when no propellant', () => {
        let jsonToValidate = createVersion3HollowJsonConfig()
        delete jsonToValidate.propellantId
        expect(validateImportVersion3(jsonToValidate)).toBeFalsy()
    })

    test('should not import invalid finocyl surface', () => {
        let jsonToValidate = createVersion3FinocylJsonConfig()
        jsonToValidate.grainConfig.endsSurface = 'INHIBITEDd'
        expect(validateImportVersion3(jsonToValidate)).toBeFalsy()

        jsonToValidate.grainConfig.endsSurface = 'sINHIBITED'
        expect(validateImportVersion3(jsonToValidate)).toBeFalsy()

        jsonToValidate.grainConfig.endsSurface = 'inhibited'
        expect(validateImportVersion3(jsonToValidate)).toBeFalsy()

        assertAjvError('/endsSurface')
    })

    test('should not import invalid hollow core surface', () => {
        let jsonToValidate = createVersion3HollowJsonConfig()
        jsonToValidate.grainConfig.coreSurface = 'INHIBITEDd'
        expect(validateImportVersion3(jsonToValidate)).toBeFalsy()

        jsonToValidate.grainConfig.coreSurface = 'sINHIBITED'
        expect(validateImportVersion3(jsonToValidate)).toBeFalsy()

        jsonToValidate.grainConfig.coreSurface = 'inhibited'
        expect(validateImportVersion3(jsonToValidate)).toBeFalsy()

        assertAjvError('/coreSurface')
    })

    test('should not import invalid hollow end surface', () => {
        let jsonToValidate = createVersion3HollowJsonConfig()
        jsonToValidate.grainConfig.endsSurface = 'INHIBITEDd'
        expect(validateImportVersion3(jsonToValidate)).toBeFalsy()

        jsonToValidate.grainConfig.endsSurface = 'sINHIBITED'
        expect(validateImportVersion3(jsonToValidate)).toBeFalsy()

        jsonToValidate.grainConfig.endsSurface = 'inhibited'
        expect(validateImportVersion3(jsonToValidate)).toBeFalsy()

        assertAjvError('/endsSurface')
    })

    test('should not import invalid hollow outer surface', () => {
        let jsonToValidate = createVersion3HollowJsonConfig()
        jsonToValidate.grainConfig.outerSurface = 'INHIBITEDd'
        expect(validateImportVersion3(jsonToValidate)).toBeFalsy()

        jsonToValidate.grainConfig.outerSurface = 'sINHIBITED'
        expect(validateImportVersion3(jsonToValidate)).toBeFalsy()

        jsonToValidate.grainConfig.outerSurface = 'inhibited'
        expect(validateImportVersion3(jsonToValidate)).toBeFalsy()

        assertAjvError('/outerSurface')
    })

    test('should not import invalid version', () => {
        let jsonToValidate = createVersion3HollowJsonConfig()
        jsonToValidate.version = 2
        expect(validateImportVersion3(jsonToValidate)).toBeFalsy()

        jsonToValidate.version = 0
        expect(validateImportVersion3(jsonToValidate)).toBeFalsy()

        jsonToValidate.version = 'fd'
        expect(validateImportVersion3(jsonToValidate)).toBeFalsy()

        assertAjvError('/version', 'must be number')
    })

    test('should import configs without nozzleDesign', () => {
        let jsonToValidate = createVersion3HollowJsonConfig()
        delete jsonToValidate.nozzleDesign
        expect(validateImportVersion3(jsonToValidate)).toBeTruthy()
    })

    test('should import measure unit', () => {
        let jsonToValidate = createVersion3HollowJsonConfig()
        jsonToValidate.measureUnit = 'IMPERIAL'
        expect(validateImportVersion3(jsonToValidate)).toBeTruthy()
        expect(jsonToValidate.measureUnit).toBe('IMPERIAL')
    })

    test('should replace invalid measure unit with SI', () => {
        let jsonToValidate = createVersion3HollowJsonConfig()
        jsonToValidate.measureUnit = 'xSI'
        expect(validateImportVersion3(jsonToValidate)).toBeFalsy()

        jsonToValidate.measureUnit = 'IMPERIALx'
        expect(validateImportVersion3(jsonToValidate)).toBeFalsy()

        jsonToValidate.measureUnit = 'imperial'
        expect(validateImportVersion3(jsonToValidate)).toBeFalsy()
    })

    test('should use SI as default measure unit', () => {
        let jsonToValidate = createVersion3HollowJsonConfig()

        expect(jsonToValidate.measureUnit).toBeUndefined()
        expect(validateImportVersion3(jsonToValidate)).toBeTruthy()
        expect(jsonToValidate.measureUnit).toBe(SI_UNITS)
    })

    test('should coerceTypes', () => {
        const validJson = {
            version: 3,
            throatDiameter: '17.39',
            propellantId: 'KNDX',
            chamberInnerDiameter: '75',
            chamberLength: '470',
            extraConfig: {
                densityRatio: '0.95',
                nozzleErosionInMillimeter: '0',
                combustionEfficiencyRatio: '0.95',
                ambiantPressureInMPa: '0.101',
                erosiveBurningAreaRatioThreshold: '6',
                erosiveBurningVelocityCoefficient: '0',
                nozzleEfficiency: '0.85',
                nozzleExpansionRatio: '8',
                optimalNozzleDesign: 'true'
            },
            grainType: HOLLOW,
            grainConfig: {
                outerDiameter: '69',
                coreDiameter: '20',
                segmentLength: '115',
                numberOfSegment: '4',
                outerSurface: INHIBITED,
                endsSurface: EXPOSED,
                coreSurface: EXPOSED
            },
            nozzleDesign: {
                divergenceAngle: '18',
                convergenceAngle: '38'
            }
        }
        expect(validateImportVersion3(validJson)).toBeTruthy()
    })

    test('should failed when version is missing', () => {
        expect(validateImportVersion3({})).toBeFalsy()
        assertAjvError('', 'must have required property \'version\'', { field: 'missingProperty', value: 'version' })
    })

    test('should failed when required fields are missing in configs', () => {
        let json = { version: 3 }
        const fieldsValues = {
            throatDiameter: 1,
            chamberInnerDiameter: '2',
            chamberLength: '9',
            propellantId: 'ID-PROPELLANT',
            extraConfig: {
                densityRatio: 0.96,
                nozzleErosionInMillimeter: 0,
                combustionEfficiencyRatio: 0.97,
                ambiantPressureInMPa: 0.101,
                erosiveBurningAreaRatioThreshold: 6,
                erosiveBurningVelocityCoefficient: 0,
                nozzleEfficiency: 0.85,
                nozzleExpansionRatio: 8,
                optimalNozzleDesign: false
            },
            grainType: HOLLOW,
            grainConfig: {}
        }
        let requiredFields = [
            'throatDiameter',
            'chamberInnerDiameter',
            'chamberLength',
            'propellantId',
            'extraConfig',
            'grainType',
            'grainConfig'
        ]
        requiredFields.forEach(field => {
            expect(validateImportVersion3(json)).toBeFalsy()
            assertAjvError('', `must have required property '${field}'`, { field: 'missingProperty', value: field })

            json[field] = fieldsValues[field]
        })
    })

    test('should failed when required fields are missing in hollow grain', () => {
        let json = { }
        const fieldsValues = {
            outerDiameter: 28,
            coreDiameter: 14,
            segmentLength: 80,
            numberOfSegment: 1,
            outerSurface: INHIBITED,
            endsSurface: INHIBITED,
            coreSurface: EXPOSED
        }
        let requiredFields = [
            'outerDiameter',
            'coreDiameter',
            'segmentLength',
            'numberOfSegment',
            'outerSurface',
            'endsSurface',
            'coreSurface'
        ]
        requiredFields.forEach(field => {
            expect(ajvValidator.validate(hollowGrainConfigValidatorSchema, json)).toBeFalsy()
            assertAjvError('', `must have required property '${field}'`, { field: 'missingProperty', value: field })

            json[field] = fieldsValues[field]
        })
    })

    test('should failed when required fields are missing in finocyl grain', () => {
        let json = { }
        const fieldsValues = {
            segmentLength: 70,
            numberOfSegment: 2,
            outerDiameter: 30,
            innerDiameter: 10,
            finWidth: 2.0,
            finDiameter: 20.0,
            finCount: 5,
            endsSurface: EXPOSED
        }
        let requiredFields = [
            'segmentLength',
            'numberOfSegment',
            'outerDiameter',
            'innerDiameter',
            'finWidth',
            'finDiameter',
            'finCount',
            'endsSurface'
        ]
        requiredFields.forEach(field => {
            expect(ajvValidator.validate(finocylGrainConfigValidatorSchema, json)).toBeFalsy()
            assertAjvError('', `must have required property '${field}'`, { field: 'missingProperty', value: field })

            json[field] = fieldsValues[field]
        })
    })

    test('should failed when required fields are missing in star grain', () => {
        let json = { }
        const fieldsValues = {
            segmentLength: 70,
            numberOfSegment: 2,
            outerDiameter: 30,
            innerDiameter: 10,
            pointDiameter: 2.0,
            pointCount: 5,
            endsSurface: EXPOSED
        }
        let requiredFields = [
            'segmentLength',
            'numberOfSegment',
            'outerDiameter',
            'innerDiameter',
            'pointDiameter',
            'pointCount',
            'endsSurface'
        ]
        requiredFields.forEach(field => {
            expect(ajvValidator.validate(starGrainConfigValidatorSchema, json)).toBeFalsy()
            assertAjvError('', `must have required property '${field}'`, { field: 'missingProperty', value: field })

            json[field] = fieldsValues[field]
        })
    })

    test('should failed when required fields are missing in end burner grain', () => {
        let json = { }
        const fieldsValues = {
            segmentLength: 70,
            outerDiameter: 30,
            holeDiameter: 2,
            holeDepth: 10
        }
        let requiredFields = [
            'segmentLength',
            'outerDiameter',
            'holeDiameter',
            'holeDepth'
        ]
        requiredFields.forEach(field => {
            expect(ajvValidator.validate(endBurnerGrainConfigValidatorSchema, json)).toBeFalsy()
            assertAjvError('', `must have required property '${field}'`, { field: 'missingProperty', value: field })

            json[field] = fieldsValues[field]
        })
    })

    test('should failed when required fields are missing in moon burner grain', () => {
        let json = { }
        const fieldsValues = {
            segmentLength: 70,
            numberOfSegment: 2,
            outerDiameter: 30,
            coreDiameter: 2,
            coreOffset: 10,
            endsSurface: EXPOSED
        }
        let requiredFields = [
            'segmentLength',
            'numberOfSegment',
            'outerDiameter',
            'coreDiameter',
            'coreOffset',
            'endsSurface'
        ]
        requiredFields.forEach(field => {
            expect(ajvValidator.validate(moonBurnerGrainConfigValidatorSchema, json)).toBeFalsy()
            assertAjvError('', `must have required property '${field}'`, { field: 'missingProperty', value: field })

            json[field] = fieldsValues[field]
        })
    })

    test('should failed when required fields are missing in C slot grain', () => {
        let json = { }
        const fieldsValues = {
            segmentLength: 70,
            numberOfSegment: 2,
            outerDiameter: 23,
            coreDiameter: 25,
            slotWidth: 26,
            slotDepth: 27,
            slotOffset: 2,
            endsSurface: EXPOSED
        }
        let requiredFields = [
            'segmentLength',
            'numberOfSegment',
            'outerDiameter',
            'coreDiameter',
            'slotWidth',
            'slotDepth',
            'slotOffset',
            'endsSurface'
        ]
        requiredFields.forEach(field => {
            expect(ajvValidator.validate(cSlotGrainConfigValidatorSchema, json)).toBeFalsy()
            assertAjvError('', `must have required property '${field}'`, { field: 'missingProperty', value: field })

            json[field] = fieldsValues[field]
        })
    })

    test('should failed when required fields are missing in rod and tube grain', () => {
        let json = { }
        const fieldsValues = {
            segmentLength: 70,
            numberOfSegment: 2,
            rodDiameter: 10,
            tubeOuterDiameter: 30,
            tubeInnerDiameter: 10,
            endsSurface: EXPOSED
        }
        let requiredFields = [
            'segmentLength',
            'numberOfSegment',
            'rodDiameter',
            'tubeOuterDiameter',
            'tubeInnerDiameter',
            'endsSurface'
        ]
        requiredFields.forEach(field => {
            expect(ajvValidator.validate(rodTubeGrainConfigValidatorSchema, json)).toBeFalsy()
            assertAjvError('', `must have required property '${field}'`, { field: 'missingProperty', value: field })

            json[field] = fieldsValues[field]
        })
    })

    test('should failed when required fields are missing in extraConfig', () => {
        let json = createVersion3HollowJsonConfig()
        json.extraConfig = {}

        const requiredFields = {
            densityRatio: 1,
            nozzleErosionInMillimeter: 1,
            combustionEfficiencyRatio: 1,
            ambiantPressureInMPa: 1,
            erosiveBurningAreaRatioThreshold: 1,
            erosiveBurningVelocityCoefficient: 1,
            nozzleEfficiency: 1,
            nozzleExpansionRatio: 1,
            optimalNozzleDesign: true
        }

        Object.keys(requiredFields).forEach((key, value) => {
            expect(validateImportVersion3(json)).toBeFalsy()
            assertAjvError('/extraConfig', `must have required property '${key}'`, { field: 'missingProperty', value: key })

            json.extraConfig[key] = value
        })
    })

    test('should failed when required fields are missing in nozzleDesign', () => {
        let json = createVersion3HollowJsonConfig()
        json.nozzleDesign = {}

        const requiredFields = {
            divergenceAngle: 60,
            convergenceAngle: 35
        }
        const fields = [
            'divergenceAngle',
            'convergenceAngle'
        ]

        fields.forEach(field => {
            expect(validateImportVersion3(json)).toBeFalsy()
            assertAjvError('/nozzleDesign', `must have required property '${field}'`, { field: 'missingProperty', value: field })

            json.nozzleDesign[field] = requiredFields[field]
        })
    })

    test('should failed when nozzleDesign has invalid field', () => {
        let json = createVersion3HollowJsonConfig()
        json.nozzleDesign = {
            divergenceAngle: 0.9,
            convergenceAngle: 35
        }

        expect(validateImportVersion3(json)).toBeFalsy()
        assertAjvError('/nozzleDesign/divergenceAngle', 'must be >= 1')

        json.nozzleDesign = {
            divergenceAngle: 90.1,
            convergenceAngle: 35
        }
        expect(validateImportVersion3(json)).toBeFalsy()
        assertAjvError('/nozzleDesign/divergenceAngle', 'must be <= 90')

        json.nozzleDesign = {
            divergenceAngle: 45,
            convergenceAngle: 0.9
        }
        expect(validateImportVersion3(json)).toBeFalsy()
        assertAjvError('/nozzleDesign/convergenceAngle', 'must be >= 1')

        json.nozzleDesign = {
            divergenceAngle: 45,
            convergenceAngle: 91
        }
        expect(validateImportVersion3(json)).toBeFalsy()
        assertAjvError('/nozzleDesign/convergenceAngle', 'must be <= 90')
    })
})
