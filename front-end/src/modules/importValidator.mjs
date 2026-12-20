import Ajv from 'ajv'
import { C_SLOT, END_BURNER, EXPOSED, FINOCYL, HOLLOW, INHIBITED, MOON_BURNER, ROD_TUBE, STAR } from './grainsConstants.mjs'

export const LAST_VERSION = 3

export const ajvValidator = new Ajv({ useDefaults: true, coerceTypes: true })

function validateGrainConfig(loadedConfig) {
    const schemas = {
        [HOLLOW]: hollowGrainConfigValidatorSchema,
        [FINOCYL]: finocylGrainConfigValidatorSchema,
        [STAR]: starGrainConfigValidatorSchema,
        [END_BURNER]: endBurnerGrainConfigValidatorSchema,
        [MOON_BURNER]: moonBurnerGrainConfigValidatorSchema,
        [C_SLOT]: cSlotGrainConfigValidatorSchema,
        [ROD_TUBE]: rodTubeGrainConfigValidatorSchema
    }
    const schema = schemas[loadedConfig.grainType]
    return schema ? ajvValidator.validate(schema, loadedConfig.grainConfig) : false
}

export function validateImportVersion3(loadedConfig) {
    let valide = false
    if (ajvValidator.validate(importVersion3ValidatorSchema, loadedConfig)) {
        valide = validateGrainConfig(loadedConfig)
    }
    if (!valide) {
        console.error('import V3 fail', ajvValidator.errors)
    }
    return valide
}

const grainSurfacePattern = '^((' + INHIBITED + ')|(' + EXPOSED + '))$'
const unitsPattern = '^((SI)|(IMPERIAL))$'
const grainTypePattern = '^((' + HOLLOW + ')|(' + FINOCYL + ')|(' + STAR + ')|(' + END_BURNER + ')|(' + MOON_BURNER + ')|(' + C_SLOT + ')|(' + ROD_TUBE + '))$'

export const importVersion3ValidatorSchema = {
    type: 'object',
    properties: {
        version: { type: 'number', minimum: 3, maximum: 3 },
        measureUnit: {
            type: 'string',
            default: 'SI',
            pattern: unitsPattern
        },
        throatDiameter: { type: 'number' },
        chamberInnerDiameter: { type: 'number' },
        chamberLength: { type: 'number' },
        propellantId: { type: 'string' },
        customPropellant: { type: 'string' },
        extraConfig: {
            type: 'object',
            properties: {
                densityRatio: { type: 'number' },
                nozzleErosionInMillimeter: { type: 'number' },
                combustionEfficiencyRatio: { type: 'number' },
                ambiantPressureInMPa: { type: 'number' },
                erosiveBurningAreaRatioThreshold: { type: 'number' },
                erosiveBurningVelocityCoefficient: { type: 'number' },
                nozzleEfficiency: { type: 'number' },
                nozzleExpansionRatio: { type: ['number', 'null'] },
                optimalNozzleDesign: { type: 'boolean' }
            },
            required: [
                'densityRatio',
                'nozzleErosionInMillimeter',
                'combustionEfficiencyRatio',
                'ambiantPressureInMPa',
                'erosiveBurningAreaRatioThreshold',
                'erosiveBurningVelocityCoefficient',
                'nozzleEfficiency',
                'nozzleExpansionRatio',
                'optimalNozzleDesign'
            ]
        },
        nozzleDesign: {
            type: 'object',
            properties: {
                divergenceAngle: { type: 'number', minimum: 1, maximum: 90 },
                convergenceAngle: { type: 'number', minimum: 1, maximum: 90 }
            },
            required: [
                'divergenceAngle',
                'convergenceAngle'
            ]
        },
        grainType: {
            type: 'string',
            pattern: grainTypePattern
        },
        grainConfig: {
            type: 'object'
        }
    },
    required: [
        'version',
        'throatDiameter',
        'chamberInnerDiameter',
        'chamberLength',
        'propellantId',
        'extraConfig',
        'grainType',
        'grainConfig'
    ]
}

export const hollowGrainConfigValidatorSchema = {
    type: 'object',
    properties: {
        outerDiameter: { type: 'number' },
        coreDiameter: { type: 'number' },
        segmentLength: { type: 'number' },
        numberOfSegment: { type: 'number' },
        outerSurface: { type: 'string', pattern: grainSurfacePattern },
        endsSurface: { type: 'string', pattern: grainSurfacePattern },
        coreSurface: { type: 'string', pattern: grainSurfacePattern }
    },
    required: [
        'outerDiameter',
        'coreDiameter',
        'segmentLength',
        'numberOfSegment',
        'outerSurface',
        'endsSurface',
        'coreSurface'
    ]
}

export const finocylGrainConfigValidatorSchema = {
    type: 'object',
    properties: {
        segmentLength: { type: 'number' },
        numberOfSegment: { type: 'number' },
        outerDiameter: { type: 'number' },
        innerDiameter: { type: 'number' },
        finWidth: { type: 'number' },
        finDiameter: { type: 'number' },
        finCount: { type: 'number' },
        endsSurface: { type: 'string', pattern: grainSurfacePattern }
    },
    required: [
        'segmentLength',
        'numberOfSegment',
        'outerDiameter',
        'innerDiameter',
        'finWidth',
        'finDiameter',
        'finCount',
        'endsSurface'
    ]
}

export const starGrainConfigValidatorSchema = {
    type: 'object',
    properties: {
        segmentLength: { type: 'number' },
        numberOfSegment: { type: 'number' },
        outerDiameter: { type: 'number' },
        innerDiameter: { type: 'number' },
        pointDiameter: { type: 'number' },
        pointCount: { type: 'number' },
        endsSurface: { type: 'string', pattern: grainSurfacePattern }
    },
    required: [
        'segmentLength',
        'numberOfSegment',
        'outerDiameter',
        'innerDiameter',
        'pointDiameter',
        'pointCount',
        'endsSurface'
    ]
}

export const endBurnerGrainConfigValidatorSchema = {
    type: 'object',
    properties: {
        segmentLength: { type: 'number' },
        outerDiameter: { type: 'number' },
        holeDiameter: { type: 'number' },
        holeDepth: { type: 'number' }
    },
    required: [
        'segmentLength',
        'outerDiameter',
        'holeDiameter',
        'holeDepth'
    ]
}

export const moonBurnerGrainConfigValidatorSchema = {
    type: 'object',
    properties: {
        segmentLength: { type: 'number' },
        numberOfSegment: { type: 'number' },
        outerDiameter: { type: 'number' },
        coreDiameter: { type: 'number' },
        coreOffset: { type: 'number' },
        endsSurface: { type: 'string', pattern: grainSurfacePattern }
    },
    required: [
        'segmentLength',
        'numberOfSegment',
        'outerDiameter',
        'coreDiameter',
        'coreOffset',
        'endsSurface'
    ]
}

export const cSlotGrainConfigValidatorSchema = {
    type: 'object',
    properties: {
        segmentLength: { type: 'number' },
        numberOfSegment: { type: 'number' },
        outerDiameter: { type: 'number' },
        coreDiameter: { type: 'number' },
        slotWidth: { type: 'number' },
        slotDepth: { type: 'number' },
        slotOffset: { type: 'number' },
        endsSurface: { type: 'string', pattern: grainSurfacePattern }
    },
    required: [
        'segmentLength',
        'numberOfSegment',
        'outerDiameter',
        'coreDiameter',
        'slotWidth',
        'slotDepth',
        'slotOffset',
        'endsSurface'
    ]
}

export const rodTubeGrainConfigValidatorSchema = {
    type: 'object',
    properties: {
        segmentLength: { type: 'number' },
        numberOfSegment: { type: 'number' },
        rodDiameter: { type: 'number' },
        tubeOuterDiameter: { type: 'number' },
        tubeInnerDiameter: { type: 'number' },
        endsSurface: { type: 'string', pattern: grainSurfacePattern }
    },
    required: [
        'segmentLength',
        'numberOfSegment',
        'rodDiameter',
        'tubeOuterDiameter',
        'tubeInnerDiameter',
        'endsSurface'
    ]
}
