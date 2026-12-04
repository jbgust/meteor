import { describe, expect, it } from 'vitest'
import { buildGrainSection, computeWebThickness, pointsToPath } from '../../src/modules/grainGeometry.mjs'
import { C_SLOT, END_BURNER, EXPOSED, FINOCYL, HOLLOW, INHIBITED, MOON_BURNER, ROD_TUBE, STAR } from '../../src/modules/grainsConstants.mjs'

describe('buildGrainSection', () => {
    it('returns null for an unknown grain type or missing config', () => {
        expect(buildGrainSection(undefined, {})).toBeNull()
        expect(buildGrainSection(HOLLOW, null)).toBeNull()
    })

    it('returns null while required dimensions are missing', () => {
        expect(buildGrainSection(HOLLOW, { outerDiameter: 69, coreDiameter: null })).toBeNull()
        expect(buildGrainSection(FINOCYL, { outerDiameter: 69, innerDiameter: 20, finWidth: 2, finDiameter: 50 })).toBeNull()
        expect(buildGrainSection(STAR, { outerDiameter: 69, innerDiameter: 20, pointDiameter: 40, pointCount: 2.5 })).toBeNull()
    })

    it('builds a hollow cylinder from string values', () => {
        const section = buildGrainSection(HOLLOW, { outerDiameter: '69', coreDiameter: '20' }, '75')
        expect(section.outerRadius).toBe(34.5)
        expect(section.chamberRadius).toBe(37.5)
        expect(section.viewRadius).toBe(37.5)
        expect(section.layers).toEqual([
            { fill: 'grain', circle: { cx: 0, cy: 0, r: 34.5 }, burns: false },
            { fill: 'port', circle: { cx: 0, cy: 0, r: 10 }, burns: true }
        ])
        expect(section.warnings).toEqual([])
    })

    it('warns when the grain does not fit', () => {
        const section = buildGrainSection(HOLLOW, { outerDiameter: 80, coreDiameter: 90 }, 75)
        expect(section.warnings).toHaveLength(2)
    })

    it('builds one fin polygon per fin', () => {
        const section = buildGrainSection(FINOCYL, { outerDiameter: 69, innerDiameter: 20, finWidth: 2, finDiameter: 50, finCount: 5 })
        expect(section.layers.filter(layer => layer.points)).toHaveLength(5)
    })

    it('builds a star with alternating tip and valley radii', () => {
        const section = buildGrainSection(STAR, { outerDiameter: 69, innerDiameter: 20, pointDiameter: 40, pointCount: 5 })
        const points = section.layers[1].points
        expect(points).toHaveLength(10)
        expect(Math.hypot(...points[0])).toBeCloseTo(20)
        expect(Math.hypot(...points[1])).toBeCloseTo(10)
    })

    it('offsets the moon burner core', () => {
        const section = buildGrainSection(MOON_BURNER, { outerDiameter: 69, coreDiameter: 20, coreOffset: 8 })
        expect(section.layers[1].circle).toEqual({ cx: 0, cy: -8, r: 10 })
    })

    it('builds a C-slot without core', () => {
        const section = buildGrainSection(C_SLOT, { outerDiameter: 69, slotWidth: 10, slotDepth: 30 })
        expect(section.layers).toHaveLength(2)
        expect(section.layers[1].points[0]).toEqual([4.5, -5])
    })

    it('draws the rod on top of the tube port', () => {
        const section = buildGrainSection(ROD_TUBE, { rodDiameter: 10, tubeOuterDiameter: 60, tubeInnerDiameter: 30 })
        expect(section.outerRadius).toBe(30)
        expect(section.layers.map(layer => layer.fill)).toEqual(['grain', 'port', 'grain'])
    })

    it('adds a side view to the end burner', () => {
        const section = buildGrainSection(END_BURNER, { outerDiameter: 60, segmentLength: 100, holeDiameter: 10, holeDepth: 20 })
        expect(section.sideView).toEqual({ length: 100, radius: 30, holeRadius: 5, holeDepth: 20 })
        const noLength = buildGrainSection(END_BURNER, { outerDiameter: 60 })
        expect(noLength.sideView).toBeNull()
        expect(noLength.layers).toHaveLength(1)
    })
})

describe('pointsToPath', () => {
    it('builds a closed SVG path', () => {
        expect(pointsToPath([[0, 0], [1, 0], [1, 1]])).toBe('M0 0 L1 0 L1 1 Z')
    })
})

describe('computeWebThickness', () => {
    const web = (type, config) => computeWebThickness(buildGrainSection(type, config), 200)

    it('is 0 without a section', () => {
        expect(computeWebThickness(null)).toBe(0)
    })

    it('burns a hollow grain from the core only by default', () => {
        expect(web(HOLLOW, { outerDiameter: 69, coreDiameter: 20 })).toBeCloseTo(24.5, 0)
    })

    it('burns a hollow grain from both sides when the outer surface is exposed', () => {
        expect(web(HOLLOW, { outerDiameter: 69, coreDiameter: 20, outerSurface: EXPOSED })).toBeCloseTo(12.25, 0)
    })

    it('does not burn an inhibited core', () => {
        expect(web(HOLLOW, { outerDiameter: 69, coreDiameter: 20, coreSurface: INHIBITED })).toBe(0)
        expect(web(HOLLOW, { outerDiameter: 69, coreDiameter: 20, coreSurface: INHIBITED, outerSurface: EXPOSED })).toBeCloseTo(24.5, 0)
    })

    it('takes the thickest part between rod and tube', () => {
        expect(web(ROD_TUBE, { rodDiameter: 10, tubeOuterDiameter: 60, tubeInnerDiameter: 30 })).toBeCloseTo(15, 0)
        expect(web(ROD_TUBE, { rodDiameter: 40, tubeOuterDiameter: 60, tubeInnerDiameter: 50 })).toBeCloseTo(20, 0)
    })

    it('burns a moon burner up to the far wall', () => {
        expect(web(MOON_BURNER, { outerDiameter: 60, coreDiameter: 10, coreOffset: 20 })).toBeCloseTo(45, 0)
    })

    it('burns an end burner along its length', () => {
        expect(web(END_BURNER, { outerDiameter: 60, segmentLength: 100 })).toBeCloseTo(100, 0)
    })

    it('is thinner for a finocyl than for the same core without fins', () => {
        const withoutFins = web(HOLLOW, { outerDiameter: 30, coreDiameter: 10 })
        const finocyl = web(FINOCYL, { outerDiameter: 30, innerDiameter: 10, finWidth: 2, finDiameter: 20, finCount: 5 })
        expect(finocyl).toBeGreaterThan(5)
        expect(finocyl).toBeLessThan(withoutFins)
    })
})
