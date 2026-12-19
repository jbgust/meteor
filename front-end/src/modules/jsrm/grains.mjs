// Derived from MotorSim, Copyright (C) 2009-2013 Bill Kuker, https://github.com/bkuker/motorsim
// (com.billkuker.rocketry.motorsim.grain.util), licensed under the GNU GPL v3 or later, through JSRM.
// This file is distributed under the GNU GPL v3, like the rest of METEOR (see the LICENSE file).
//
// Shaped grains and rod and tube (port of application/motor/grain).
import { InvalidMotorDesignError } from './errors.mjs'
import { hollowCircleArea } from './functions.mjs'
import { GrainSurface } from './motor.mjs'
import { BurningShape, ellipse, polygon, rectangle } from './burningShape.mjs'
import { area, integerBounds, isEmpty, polylinesLength, regionRings } from './geometry.mjs'

// Flattening tolerance of ShapeUtil (extruded grains)
const EXTRUDED_FLATNESS = 0.001
// "Low" quality of RotatedShapeGrain (end burner)
const ROTATED_QUALITY = { surfaceAreaStep: 0.001, squareFlatteningError: 0.1, squareSubdivide: 0.1, areaFlatteningError: 0.1 }

function checkChamber(motor, totalLength, outerDiameter) {
    if (totalLength > motor.combustionChamber.chamberLengthInMillimeter) {
        throw new InvalidMotorDesignError('Combustion chamber length should be >= than Grain total length')
    }
    if (outerDiameter > motor.combustionChamber.chamberInnerDiameterInMillimeter) {
        throw new InvalidMotorDesignError('Combution chamber diameter should be >= than grain outer diameter')
    }
}

// Java Double.toString for the messages: 12 → "12.0"
const javaDoubleToString = value => Number.isInteger(value) ? value.toFixed(1) : String(value)

function check(condition, message) {
    if (condition) {
        throw new InvalidMotorDesignError(message)
    }
}

/** Binary search of the regression that burns the whole section (webThickness). */
function searchWebThickness(burningShape) {
    const bounds = integerBounds(burningShape.getShape(0))
    let max = Math.max(bounds.width, bounds.height)
    let min = 0
    let guess
    do {
        guess = min + (max - min) / 2
        if (isEmpty(burningShape.getShape(guess))) {
            max = guess
        } else {
            min = guess
        }
    } while (!((max - min) < 0.01))
    return guess
}

/**
 * Extruded grain: a constant section along the length of the segment (ExtrudedGrain and ExtrudedShapeGrain).
 * @param {Object} options
 * @param {function(BurningShape): void} options.buildShape builds the section
 * @param {number} options.length length of a segment
 * @param {number} options.numberOfSegment
 * @param {number} options.endSurface GrainSurface of both ends
 */
function createExtrudedShapeGrain({ type, buildShape, length, numberOfSegment, endSurface, checkConfiguration }) {
    const xsection = new BurningShape(EXTRUDED_FLATNESS)
    buildShape(xsection)
    const endsInhibited = endSurface === GrainSurface.INHIBITED
    const numberOfBurningEnds = regression => regression < 0 ? 0 : (endsInhibited ? 0 : 2)
    const regressedLength = regression => regression < 0 ? length : length - regression * numberOfBurningEnds(regression)

    let web = -1
    const webThickness = () => {
        if (web !== -1) {
            return web
        }
        web = searchWebThickness(xsection)
        const ends = numberOfBurningEnds(0)
        if (ends !== 0 && web > length / ends) {
            web = length / ends
        }
        return web
    }

    const areaCache = new Map()
    const sidesSurfaceCache = new Map()
    const computeSidesSurface = (regression, burn) => {
        if (isEmpty(burn)) {
            return NaN
        }
        const rLen = regressedLength(regression)
        if (regression > webThickness() || rLen < 0) {
            return 0
        }
        // the burning contour: band between the section and the section regressed by 0.001 mm
        return xsection.measureBurningFront(regression, 0.001, polylinesLength) * rLen
    }
    const getCachedArea = regression => {
        if (areaCache.has(regression)) {
            return areaCache.get(regression)
        }
        const crossSection = xsection.getShape(regression)
        const crossSectionArea = area(crossSection)
        areaCache.set(regression, crossSectionArea)
        sidesSurfaceCache.set(regression, computeSidesSurface(regression, crossSection))
        return crossSectionArea
    }
    const surfaceArea = regression => {
        if (regression > webThickness() || regressedLength(regression) < 0) {
            return 0
        }
        getCachedArea(regression)
        const sides = sidesSurfaceCache.get(regression)
        if (Number.isNaN(sides)) {
            return 0
        }
        return sides + getCachedArea(regression) * numberOfBurningEnds(regression)
    }
    const volume = regression => {
        const rLen = regressedLength(regression)
        return rLen < 0 ? 0 : getCachedArea(regression) * rLen
    }

    return Object.freeze({
        type,
        webThickness,
        getGrainEndSurface: burnProgression => getCachedArea(burnProgression * webThickness()),
        getGrainVolume: burnProgression => numberOfSegment * volume(burnProgression * webThickness()),
        getBurningArea: burnProgression => numberOfSegment * surfaceArea(burnProgression * webThickness()),
        getXincp: numberOfPoints => webThickness() / numberOfPoints,
        checkConfiguration
    })
}

export function createStarGrain({ outerDiameter, innerDiameter, pointDiameter, pointCount, numberOfSegment, segmentLength, endSurface }) {
    return createExtrudedShapeGrain({
        type: 'StarGrain',
        length: segmentLength,
        numberOfSegment,
        endSurface,
        buildShape: xsection => {
            const idmm = innerDiameter / 2.0
            const pdmm = pointDiameter / 2.0
            const outside = ellipse(-outerDiameter / 2, -outerDiameter / 2, outerDiameter, outerDiameter)
            xsection.add(outside)
            xsection.inhibit(outside)
            const points = [[0, idmm]]
            let theta = 0
            const dTheta = (2.0 * Math.PI) / (pointCount * 2.0)
            for (let i = 0; i < pointCount; i++) {
                theta += dTheta
                points.push([pdmm * Math.sin(theta), pdmm * Math.cos(theta)])
                theta += dTheta
                points.push([idmm * Math.sin(theta), idmm * Math.cos(theta)])
            }
            xsection.subtract(polygon(points))
        },
        checkConfiguration: motor => {
            check(innerDiameter <= 0, 'Inner diameter should be > 0')
            check(outerDiameter <= 0, 'Outer diameter should be > 0')
            check(segmentLength <= 0, 'Grain length should be > 0')
            check(innerDiameter >= outerDiameter, 'Inner diameter should be < than outer diameter')
            check(innerDiameter >= pointDiameter, 'Inner diameter should be < than point diameter')
            check(pointDiameter >= outerDiameter, 'Point diameter should be < than outer diameter')
            check(pointCount <= 0, 'Point count should be > 0')
            check(numberOfSegment <= 0, 'Number of segment should be > 0')
            checkChamber(motor, segmentLength * numberOfSegment, outerDiameter)
        }
    })
}

export function createFinocylGrain({ outerDiameter, innerDiameter, finWidth, finDiameter, finCount, length, numberOfSegment, endSurface }) {
    return createExtrudedShapeGrain({
        type: 'FinocylGrain',
        length,
        numberOfSegment,
        endSurface,
        buildShape: xsection => {
            const outside = ellipse(-outerDiameter / 2, -outerDiameter / 2, outerDiameter, outerDiameter)
            xsection.add(outside)
            xsection.inhibit(outside)
            xsection.subtract(ellipse(-innerDiameter / 2, -innerDiameter / 2, innerDiameter, innerDiameter))
            for (let i = 0; i < finCount; i++) {
                xsection.subtract(rectangle(-finWidth / 2, 0, finWidth, finDiameter / 2), i * (2.0 * Math.PI / finCount))
            }
        },
        checkConfiguration: motor => {
            check(innerDiameter === 0, 'Inner diameter should be > 0')
            check(outerDiameter === 0, 'Outer diameter should be > 0')
            check(length === 0, 'Grain length should be > 0')
            check(numberOfSegment === 0, 'Number of segment should be > 0')
            check(innerDiameter > outerDiameter, 'Inner diameter should be < than outer diameter')
            checkChamber(motor, length * numberOfSegment, outerDiameter)
        }
    })
}

export function createCSlotGrain({ outerDiameter, coreDiameter, slotWidth, slotDepth, slotOffset, numberOfSegment, length, endSurface }) {
    return createExtrudedShapeGrain({
        type: 'CSlotGrain',
        length,
        numberOfSegment,
        endSurface,
        buildShape: xsection => {
            const odmm = outerDiameter
            const outside = ellipse(0, 0, odmm, odmm)
            xsection.add(outside)
            xsection.inhibit(outside)
            const ymm = odmm / 2.0 - slotWidth / 2.0 - slotOffset
            const xmm = odmm - slotDepth
            xsection.subtract(rectangle(xmm, ymm, slotDepth, slotWidth))
            const idymm = odmm / 2.0 - coreDiameter / 2.0 - slotOffset
            const idxmm = xmm - coreDiameter / 2.0
            xsection.subtract(ellipse(idxmm, idymm, coreDiameter, coreDiameter))
        },
        checkConfiguration: motor => {
            check(coreDiameter < 0, 'Core diameter should be positive')
            check(outerDiameter <= 0, 'Outer diameter should be > 0')
            check(length <= 0, 'Grain length should be > 0')
            check(numberOfSegment <= 0, 'Number of segment should be > 0')
            check(coreDiameter >= outerDiameter, 'Core diameter should be < than outer diameter')
            checkChamber(motor, length * numberOfSegment, outerDiameter)
            check(slotOffset < 0, 'Slot offset should be positive')
            check(slotOffset >= outerDiameter / 2, 'Slot offset should be < than grain radius')
            check(slotDepth <= 0, 'Slot depth should be > 0')
            check(slotDepth >= outerDiameter, 'Slot depth should be <= than outer diameter')
            check(slotWidth <= 0, 'Slot width should be > 0')
            check(slotWidth >= outerDiameter, 'Slot width should be <= than outer diameter')
        }
    })
}

export function createMoonBurnerGrain({ outerDiameter, coreDiameter, coreOffset, numberOfSegment, length, endSurface }) {
    return createExtrudedShapeGrain({
        type: 'MoonBurnerGrain',
        length,
        numberOfSegment,
        endSurface,
        buildShape: xsection => {
            const outside = ellipse(0, 0, outerDiameter, outerDiameter)
            xsection.add(outside)
            xsection.inhibit(outside)
            xsection.subtract(ellipse(outerDiameter / 2 - coreDiameter / 2 + coreOffset, outerDiameter / 2 - coreDiameter / 2,
                coreDiameter, coreDiameter))
        },
        checkConfiguration: motor => {
            check(coreDiameter <= 0, 'Core diameter should be positive')
            check(outerDiameter <= 0, 'Outer diameter should be > 0')
            check(length <= 0, 'Grain length should be > 0')
            check(numberOfSegment <= 0, 'Number of segment should be > 0')
            check(coreDiameter >= outerDiameter, 'Core diameter should be < than outer diameter')
            checkChamber(motor, length * numberOfSegment, outerDiameter)
            check(coreOffset < 0, 'Core offset should be positive')
            check(coreOffset >= (coreDiameter + outerDiameter) / 2, 'Core offset should be inside the grain')
        }
    })
}

/** Area of a region after the x → x² transformation (RotatedShapeGrain.square), for the volume of revolution. */
function squaredArea(region) {
    let sum = 0
    for (const ring of regionRings(region)) {
        const squared = [[Math.pow(ring[0][0], 2), ring[0][1]]]
        let last = ring[0]
        for (let i = 1; i < ring.length; i++) {
            const point = ring[i]
            let x = last[0]
            let y = last[1]
            const len = Math.sqrt(Math.pow(last[0] - point[0], 2) + Math.pow(last[1] - point[1], 2))
            const steps = Math.trunc(len / ROTATED_QUALITY.squareSubdivide) + 5
            for (let s = 0; s < steps; s++) {
                x += (point[0] - last[0]) / steps
                y += (point[1] - last[1]) / steps
                squared.push([Math.pow(x, 2), y])
            }
            last = point
        }
        squared.push(squared[0])
        for (let i = 1; i < squared.length; i++) {
            sum += squared[i - 1][0] * squared[i][1] - squared[i - 1][1] * squared[i][0]
        }
    }
    return Math.abs(sum / 2.0)
}

/** Surface of revolution of paths around the y axis (RotatedShapeGrain.yRotatedSurfaceArea). */
function yRotatedSurfaceArea(polylines) {
    let total = 0
    for (const ring of polylines) {
        for (let i = 1; i < ring.length; i++) {
            const [x, y] = ring[i - 1]
            const [nx, ny] = ring[i]
            const dy = Math.abs(y - ny)
            const dx = Math.abs(x - nx)
            const xl = x > nx ? x : nx
            const xs = x < nx ? x : nx
            if (dx === 0) {
                total += 2 * Math.PI * xl * dy
            } else if (dy === 0) {
                total += Math.PI * xl * xl - Math.PI * xs * xs
            } else {
                const h = xl / dx * dy
                const s1 = Math.sqrt(xl * xl + h * h)
                const s2 = Math.sqrt(xs * xs + (h - dy) * (h - dy))
                total += Math.PI * (xl * s1 - xs * s2)
            }
        }
    }
    return total
}

/**
 * Grain burning from one end (EndBurnerGrain, grain of revolution): the section is in the (radius, axis) plane,
 * with an optional central hole ("punt") at the burning end.
 */
export function createEndBurnerGrain({ length, outerDiameter, holeDiameter, holeDepth }) {
    const shape = new BurningShape(ROTATED_QUALITY.areaFlatteningError)
    const grain = rectangle(0, 0, outerDiameter / 2.0, length)
    shape.add(grain)
    shape.inhibit(grain)
    shape.subtract(rectangle(0, length - holeDepth, holeDiameter / 2.0, holeDepth))
    shape.subtract(rectangle(0, length, outerDiameter, 0))

    let web = -1
    const webThickness = () => {
        if (web === -1) {
            web = searchWebThickness(shape)
        }
        return web
    }
    const surfaceArea = regression => {
        if (regression > webThickness()) {
            return 0
        }
        const burn = shape.getShape(regression)
        if (isEmpty(burn)) {
            return 0
        }
        return shape.measureBurningFront(regression, ROTATED_QUALITY.surfaceAreaStep, yRotatedSurfaceArea)
    }
    const volume = regression => squaredArea(shape.getShape(regression)) * Math.PI

    const burningAreaCache = new Map()
    const getCachedBurningArea = regression => {
        if (!burningAreaCache.has(regression)) {
            burningAreaCache.set(regression, surfaceArea(regression))
        }
        return burningAreaCache.get(regression)
    }

    return Object.freeze({
        type: 'EndBurnerGrain',
        isEndBurner: true,
        webThickness,
        getGrainEndSurface: burnProgression => getCachedBurningArea(burnProgression * webThickness()),
        getGrainVolume: burnProgression => volume(burnProgression * webThickness()),
        getBurningArea: burnProgression => getCachedBurningArea(burnProgression * webThickness()),
        getXincp: numberOfPoints => webThickness() / numberOfPoints,
        checkConfiguration: () => {
            check(outerDiameter <= 0, 'Outer diameter should be > 0')
            check(length <= 0, 'Grain length should be > 0')
            check(holeDiameter > outerDiameter, 'Hole diameter should be < than outer diameter')
            check(holeDepth > length, 'Hole length diameter should be < than grain length')
        }
    })
}

/** "Rod and tube" grain: a central rod in a tube (RodAndTubeGrain), analytical formulas. */
export function createRodAndTubeGrain({ rodDiameter, tubeOuterDiameter, tubeInnerDiameter, numberOfSegment, length, endSurface }) {
    const webThickness = () => Math.max(rodDiameter / 2, (tubeOuterDiameter - tubeInnerDiameter) / 2)
    const regressionAt = burnProgression => webThickness() * burnProgression
    const rodRadius = burnProgression => {
        const radius = rodDiameter / 2 - regressionAt(burnProgression)
        return radius < 0 ? 0 : radius
    }
    const tubeInnerDiameterAt = burnProgression => tubeInnerDiameter + 2 * regressionAt(burnProgression)
    const rodArea = burnProgression => Math.PI * Math.pow(rodRadius(burnProgression), 2)
    const tubeArea = burnProgression => {
        const inner = tubeInnerDiameterAt(burnProgression)
        return inner > tubeOuterDiameter ? 0 : hollowCircleArea(tubeOuterDiameter, inner)
    }
    const grainLength = burnProgression => endSurface === GrainSurface.EXPOSED
        ? length - 2 * regressionAt(burnProgression)
        : length
    const getGrainEndSurface = burnProgression => rodArea(burnProgression) + tubeArea(burnProgression)

    return Object.freeze({
        type: 'RodAndTubeGrain',
        webThickness,
        getGrainEndSurface,
        getGrainVolume: burnProgression => getGrainEndSurface(burnProgression) * (grainLength(burnProgression) * numberOfSegment),
        getBurningArea: burnProgression => {
            const rodPerimeter = rodRadius(burnProgression) * 2 * Math.PI
            const inner = tubeInnerDiameterAt(burnProgression)
            const tubeInnerPerimeter = inner <= tubeOuterDiameter ? inner * Math.PI : 0
            const endBurningSurfaces = endSurface === GrainSurface.EXPOSED
                ? getGrainEndSurface(burnProgression) * 2 * numberOfSegment
                : 0
            return (rodPerimeter + tubeInnerPerimeter) * grainLength(burnProgression) * numberOfSegment + endBurningSurfaces
        },
        getXincp: numberOfPoints => webThickness() / numberOfPoints,
        checkConfiguration: motor => {
            check(rodDiameter <= 0, 'Rod diameter should be > 0')
            check(rodDiameter >= tubeInnerDiameter, 'Rod diameter should be < than tube inner diameter')
            check(tubeOuterDiameter <= 0, 'Tube outer diameter should be > 0')
            check(tubeOuterDiameter <= tubeInnerDiameter, 'Tube outer diameter should be > than tube inner diameter')
            check(tubeOuterDiameter > motor.combustionChamber.chamberInnerDiameterInMillimeter,
                'Combution chamber diameter should be >= than tube outer diameter')
            check(numberOfSegment <= 0, 'Number of segment should be > 0')
            check(length <= webThickness(), `Grain length should be > ${javaDoubleToString(webThickness())}`)
            check(length * numberOfSegment > motor.combustionChamber.chamberLengthInMillimeter,
                'Combustion chamber length should be >= than Grain total length')
        }
    })
}

