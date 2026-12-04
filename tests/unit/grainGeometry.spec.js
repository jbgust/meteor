import { describe, expect, it } from 'vitest'
import {
    buildGrainSection,
    burnCrossSection,
    burnSideView,
    computeWebThickness,
    pointsToPath
} from '../../src/modules/grainGeometry.mjs'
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
        expect(buildGrainSection(HOLLOW, { outerDiameter: -5, coreDiameter: 2 })).toBeNull()
    })

    it('builds a hollow cylinder from string values', () => {
        const section = buildGrainSection(HOLLOW, { outerDiameter: '69', coreDiameter: '20' }, '75')
        expect(section).toMatchObject({
            outerRadius: 34.5,
            outerBurns: false,
            chamberRadius: 37.5,
            viewRadius: 37.5,
            ports: [{ circle: { cx: 0, cy: 0, r: 10 }, burns: true }],
            islands: [],
            sideView: null,
            warnings: []
        })
    })

    it('follows the hollow surface settings', () => {
        const section = buildGrainSection(HOLLOW, { outerDiameter: 69, coreDiameter: 20, coreSurface: INHIBITED, outerSurface: EXPOSED })
        expect(section.outerBurns).toBe(true)
        expect(section.ports[0].burns).toBe(false)
    })

    it('warns when the grain does not fit', () => {
        const section = buildGrainSection(HOLLOW, { outerDiameter: 80, coreDiameter: 90 }, 75)
        expect(section.warnings).toHaveLength(2)
    })

    it('builds one fin polygon per fin, after the core', () => {
        const section = buildGrainSection(FINOCYL, { outerDiameter: 69, innerDiameter: 20, finWidth: 2, finDiameter: 50, finCount: 5 })
        expect(section.ports).toHaveLength(6)
        expect(section.ports[0].circle.r).toBe(10)
        expect(section.ports.slice(1).every(port => port.points.length === 4)).toBe(true)
    })

    it('builds a star with alternating tip and valley radii', () => {
        const section = buildGrainSection(STAR, { outerDiameter: 69, innerDiameter: 20, pointDiameter: 40, pointCount: 5 })
        const { points } = section.ports[0]
        expect(points).toHaveLength(10)
        expect(Math.hypot(...points[0])).toBeCloseTo(20)
        expect(Math.hypot(...points[1])).toBeCloseTo(10)
    })

    it('offsets the moon burner core', () => {
        const section = buildGrainSection(MOON_BURNER, { outerDiameter: 69, coreDiameter: 20, coreOffset: 8 })
        expect(section.ports[0].circle).toEqual({ cx: 0, cy: -8, r: 10 })
    })

    it('builds a C-slot without core', () => {
        const section = buildGrainSection(C_SLOT, { outerDiameter: 69, slotWidth: 10, slotDepth: 30 })
        expect(section.ports).toHaveLength(1)
        expect(section.ports[0].points[0]).toEqual([4.5, -5])
    })

    it('puts the rod as an island inside the tube port', () => {
        const section = buildGrainSection(ROD_TUBE, { rodDiameter: 10, tubeOuterDiameter: 60, tubeInnerDiameter: 30 })
        expect(section.outerRadius).toBe(30)
        expect(section.ports[0].circle.r).toBe(15)
        expect(section.islands).toEqual([{ cx: 0, cy: 0, r: 5 }])
    })

    it('adds a side view to the end burner and keeps its cross-section still', () => {
        const section = buildGrainSection(END_BURNER, { outerDiameter: 60, segmentLength: 100, holeDiameter: 10, holeDepth: 20 })
        expect(section.sideView).toEqual({ length: 100, radius: 30, holeRadius: 5, holeDepth: 20 })
        expect(section.ports[0].burns).toBe(false)
        const noLength = buildGrainSection(END_BURNER, { outerDiameter: 60 })
        expect(noLength.sideView).toBeNull()
        expect(noLength.ports).toEqual([])
    })
})

describe('pointsToPath', () => {
    it('builds a closed SVG path', () => {
        expect(pointsToPath([[0, 0], [1, 0], [1, 1]])).toBe('M0 0 L1 0 L1 1 Z')
    })
})

describe('burnCrossSection', () => {
    it('grows burning circle ports and leaves the others', () => {
        const section = buildGrainSection(HOLLOW, { outerDiameter: 69, coreDiameter: 20 })
        expect(burnCrossSection(section, 3).ports[0].circle.r).toBe(13)
        const inhibited = buildGrainSection(HOLLOW, { outerDiameter: 69, coreDiameter: 20, coreSurface: INHIBITED })
        expect(burnCrossSection(inhibited, 3).ports[0].circle.r).toBe(10)
    })

    it('offsets polygon ports with a stroke of twice the burnt web', () => {
        const section = buildGrainSection(STAR, { outerDiameter: 69, innerDiameter: 20, pointDiameter: 40, pointCount: 5 })
        const port = burnCrossSection(section, 2.5).ports[0]
        expect(port.strokeWidth).toBe(5)
        expect(port.path).toMatch(/^M.* Z$/)
    })

    it('shrinks the disk only when the outer surface burns', () => {
        const inhibited = buildGrainSection(HOLLOW, { outerDiameter: 69, coreDiameter: 20 })
        expect(burnCrossSection(inhibited, 4).grainRadius).toBe(34.5)
        const exposed = buildGrainSection(HOLLOW, { outerDiameter: 69, coreDiameter: 20, outerSurface: EXPOSED })
        expect(burnCrossSection(exposed, 4).grainRadius).toBe(30.5)
        expect(burnCrossSection(exposed, 50).grainRadius).toBe(0)
    })

    it('shrinks islands down to zero', () => {
        const section = buildGrainSection(ROD_TUBE, { rodDiameter: 10, tubeOuterDiameter: 60, tubeInnerDiameter: 30 })
        expect(burnCrossSection(section, 2).islands[0].r).toBe(3)
        expect(burnCrossSection(section, 9).islands[0].r).toBe(0)
    })
})

describe('burnSideView', () => {
    it('moves the aft face and widens the hole', () => {
        const burnt = burnSideView({ length: 100, radius: 30, holeRadius: 5, holeDepth: 20 }, 10)
        expect(burnt).toEqual({ grainLength: 90, radius: 30, hole: { x: 80, y: -5, width: 20, height: 10, strokeWidth: 20 } })
        expect(burnSideView({ length: 100, radius: 30, holeRadius: 0, holeDepth: 0 }, 150)).toEqual({ grainLength: 0, radius: 30, hole: null })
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

    it('burns an end burner to the bottom of its hole', () => {
        // farthest point: front corner, to the hole bottom corner
        expect(web(END_BURNER, { outerDiameter: 69, segmentLength: 150, holeDiameter: 10, holeDepth: 60 }))
            .toBeCloseTo(Math.hypot(90, 29.5), 0)
    })

    it('is thinner for a finocyl than for the same core without fins', () => {
        const withoutFins = web(HOLLOW, { outerDiameter: 30, coreDiameter: 10 })
        const finocyl = web(FINOCYL, { outerDiameter: 30, innerDiameter: 10, finWidth: 2, finDiameter: 20, finCount: 5 })
        expect(finocyl).toBeGreaterThan(5)
        expect(finocyl).toBeLessThan(withoutFins)
    })
})
