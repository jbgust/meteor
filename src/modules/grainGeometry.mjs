import { C_SLOT, END_BURNER, FINOCYL, HOLLOW, MOON_BURNER, ROD_TUBE, STAR } from './grainsConstants.mjs'

// Builds a 2D description of a grain cross-section, in the same unit as the form values.
// Layers are painted in order: 'grain' is propellant, 'port' is empty space (drawn on top of grain).

function toNumber(value) {
    if (value === null || value === undefined || value === '') {
        return null
    }
    const number = Number(value)
    return Number.isFinite(number) && number >= 0 ? number : null
}

function optional(value) {
    const number = toNumber(value)
    return number === null ? 0 : number
}

function allDefined(...values) {
    return values.every(value => value !== null)
}

function circle(fill, r, cx = 0, cy = 0) {
    return { fill, circle: { cx, cy, r } }
}

function polygon(fill, points) {
    return { fill, points }
}

function rotate([x, y], angle) {
    const cos = Math.cos(angle)
    const sin = Math.sin(angle)
    return [x * cos - y * sin, x * sin + y * cos]
}

// Angles start at the top (12 o'clock) so shapes look upright.
const TOP = -Math.PI / 2

function starPoints(count, tipRadius, valleyRadius) {
    const points = []
    for (let i = 0; i < count * 2; i++) {
        const radius = i % 2 === 0 ? tipRadius : valleyRadius
        const angle = TOP + i * Math.PI / count
        points.push([radius * Math.cos(angle), radius * Math.sin(angle)])
    }
    return points
}

function finPoints(index, count, finRadius, finWidth) {
    const angle = TOP + index * 2 * Math.PI / count
    const half = finWidth / 2
    return [[0, -half], [finRadius, -half], [finRadius, half], [0, half]]
        .map(point => rotate(point, angle))
}

function hollow(config) {
    const outer = toNumber(config.outerDiameter)
    const core = toNumber(config.coreDiameter)
    if (!allDefined(outer, core)) return null
    const warnings = core >= outer ? ['Core diameter must be smaller than outer diameter'] : []
    return { outerRadius: outer / 2, layers: [circle('grain', outer / 2), circle('port', core / 2)], warnings }
}

function finocyl(config) {
    const outer = toNumber(config.outerDiameter)
    const inner = toNumber(config.innerDiameter)
    const finWidth = toNumber(config.finWidth)
    const finDiameter = toNumber(config.finDiameter)
    const finCount = toNumber(config.finCount)
    if (!allDefined(outer, inner, finWidth, finDiameter, finCount) || !Number.isInteger(finCount) || finCount < 1) return null
    const layers = [circle('grain', outer / 2), circle('port', inner / 2)]
    for (let i = 0; i < finCount; i++) {
        layers.push(polygon('port', finPoints(i, finCount, finDiameter / 2, finWidth)))
    }
    const warnings = finDiameter >= outer ? ['Fin diameter must be smaller than outer diameter'] : []
    return { outerRadius: outer / 2, layers, warnings }
}

function star(config) {
    const outer = toNumber(config.outerDiameter)
    const inner = toNumber(config.innerDiameter)
    const point = toNumber(config.pointDiameter)
    const count = toNumber(config.pointCount)
    if (!allDefined(outer, inner, point, count) || !Number.isInteger(count) || count < 1) return null
    const warnings = point >= outer ? ['Star diameter must be smaller than outer diameter'] : []
    return {
        outerRadius: outer / 2,
        layers: [circle('grain', outer / 2), polygon('port', starPoints(count, point / 2, inner / 2))],
        warnings
    }
}

function endBurner(config) {
    const outer = toNumber(config.outerDiameter)
    if (outer === null) return null
    const hole = optional(config.holeDiameter)
    const layers = [circle('grain', outer / 2)]
    if (hole > 0) {
        layers.push(circle('port', hole / 2))
    }
    const length = toNumber(config.segmentLength)
    const holeDepth = optional(config.holeDepth)
    // Longitudinal cut, nozzle on the right: the hole is drilled from the burning (aft) face.
    const sideView = length === null ? null : { length, radius: outer / 2, holeRadius: hole / 2, holeDepth: Math.min(holeDepth, length) }
    const warnings = hole >= outer ? ['Hole diameter must be smaller than outer diameter'] : []
    if (length !== null && holeDepth > length) warnings.push('Hole depth is longer than the segment')
    return { outerRadius: outer / 2, layers, sideView, warnings }
}

function moonBurner(config) {
    const outer = toNumber(config.outerDiameter)
    const core = toNumber(config.coreDiameter)
    if (!allDefined(outer, core)) return null
    const offset = optional(config.coreOffset)
    const warnings = core / 2 + offset >= outer / 2 ? ['Core (diameter + offset) goes past the outer diameter'] : []
    return { outerRadius: outer / 2, layers: [circle('grain', outer / 2), circle('port', core / 2, 0, -offset)], warnings }
}

function cSlot(config) {
    const outer = toNumber(config.outerDiameter)
    const width = toNumber(config.slotWidth)
    const depth = toNumber(config.slotDepth)
    if (!allDefined(outer, width, depth)) return null
    const core = optional(config.coreDiameter)
    const offset = optional(config.slotOffset)
    const radius = outer / 2
    const layers = [circle('grain', radius)]
    if (core > 0) {
        layers.push(circle('port', core / 2))
    }
    // Slot runs from the outer surface inward (to the right), its axis shifted up by the offset.
    // It is drawn past the outer edge; the drawing is clipped to the grain outline.
    const top = -offset - width / 2
    const bottom = -offset + width / 2
    const start = radius - depth
    const end = radius * 1.5
    layers.push(polygon('port', [[start, top], [end, top], [end, bottom], [start, bottom]]))
    const warnings = depth > outer ? ['Slot depth is larger than outer diameter'] : []
    return { outerRadius: radius, layers, warnings }
}

function rodTube(config) {
    const rod = toNumber(config.rodDiameter)
    const tubeOuter = toNumber(config.tubeOuterDiameter)
    const tubeInner = toNumber(config.tubeInnerDiameter)
    if (!allDefined(rod, tubeOuter, tubeInner)) return null
    const warnings = []
    if (tubeInner >= tubeOuter) warnings.push('Tube inner diameter must be smaller than tube outer diameter')
    if (rod >= tubeInner) warnings.push('Rod diameter must be smaller than tube inner diameter')
    return {
        outerRadius: tubeOuter / 2,
        layers: [circle('grain', tubeOuter / 2), circle('port', tubeInner / 2), circle('grain', rod / 2)],
        warnings
    }
}

const BUILDERS = {
    [HOLLOW]: hollow,
    [FINOCYL]: finocyl,
    [STAR]: star,
    [END_BURNER]: endBurner,
    [MOON_BURNER]: moonBurner,
    [C_SLOT]: cSlot,
    [ROD_TUBE]: rodTube
}

export function buildGrainSection(grainType, grainConfig, chamberDiameter) {
    const builder = BUILDERS[grainType]
    if (!builder || !grainConfig) return null
    const section = builder(grainConfig)
    if (!section || section.outerRadius <= 0) return null
    const chamber = toNumber(chamberDiameter)
    const chamberRadius = chamber > 0 ? chamber / 2 : null
    if (chamberRadius !== null && section.outerRadius > chamberRadius) {
        section.warnings.push('Grain is larger than the combustion chamber')
    }
    return {
        sideView: null,
        ...section,
        chamberRadius,
        viewRadius: Math.max(section.outerRadius, chamberRadius || 0)
    }
}

export function pointsToPath(points) {
    return points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x} ${y}`).join(' ') + ' Z'
}
