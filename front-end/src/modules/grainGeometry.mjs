import { C_SLOT, END_BURNER, EXPOSED, FINOCYL, HOLLOW, INHIBITED, MOON_BURNER, ROD_TUBE, STAR } from './grainsConstants.mjs'

// 2D model of a grain, in the unit of the form values.
//
// Cross-section: a propellant disk of radius `outerRadius`, minus `ports` (empty space: core, fins, slot...),
// plus `islands` (propellant inside a port, such as the rod of a rod and tube grain).
// Burning follows a uniform regression: every burning surface recedes by the burnt web distance.
//   - a burning port grows (offset outward),
//   - a burning island shrinks,
//   - when `outerBurns`, the disk shrinks from its outer surface.
//
// Side view (end burner only): a segment of `length`, burning from its aft (nozzle side) face,
// with an optional hole drilled from that face.

function toNumber(value) {
    if (value === null || value === undefined || value === '') {
        return null
    }
    const number = Number(value)
    return Number.isFinite(number) && number >= 0 ? number : null
}

function optional(value) {
    return toNumber(value) ?? 0
}

function allDefined(...values) {
    return values.every(value => value !== null)
}

function isPositiveInteger(value) {
    return Number.isInteger(value) && value >= 1
}

function circlePort(r, { cx = 0, cy = 0, burns = true } = {}) {
    return { circle: { cx, cy, r }, burns }
}

function polygonPort(points) {
    return { points, burns: true }
}

function rotate([x, y], angle) {
    const cos = Math.cos(angle)
    const sin = Math.sin(angle)
    return [x * cos - y * sin, x * sin + y * cos]
}

// Angles start at the top (12 o'clock) so shapes look upright.
const TOP = -Math.PI / 2

function starPoints(count, tipRadius, valleyRadius) {
    return Array.from({ length: count * 2 }, (_, i) => {
        const radius = i % 2 === 0 ? tipRadius : valleyRadius
        const angle = TOP + i * Math.PI / count
        return [radius * Math.cos(angle), radius * Math.sin(angle)]
    })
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
    return {
        outerRadius: outer / 2,
        outerBurns: config.outerSurface === EXPOSED,
        ports: [circlePort(core / 2, { burns: config.coreSurface !== INHIBITED })],
        warnings: core >= outer ? ['Core diameter must be smaller than outer diameter'] : []
    }
}

function finocyl(config) {
    const outer = toNumber(config.outerDiameter)
    const inner = toNumber(config.innerDiameter)
    const finWidth = toNumber(config.finWidth)
    const finDiameter = toNumber(config.finDiameter)
    const finCount = toNumber(config.finCount)
    if (!allDefined(outer, inner, finWidth, finDiameter) || !isPositiveInteger(finCount)) return null
    const fins = Array.from({ length: finCount }, (_, i) => polygonPort(finPoints(i, finCount, finDiameter / 2, finWidth)))
    return {
        outerRadius: outer / 2,
        ports: [circlePort(inner / 2), ...fins],
        warnings: finDiameter >= outer ? ['Fin diameter must be smaller than outer diameter'] : []
    }
}

function star(config) {
    const outer = toNumber(config.outerDiameter)
    const inner = toNumber(config.innerDiameter)
    const point = toNumber(config.pointDiameter)
    const count = toNumber(config.pointCount)
    if (!allDefined(outer, inner, point) || !isPositiveInteger(count)) return null
    return {
        outerRadius: outer / 2,
        ports: [polygonPort(starPoints(count, point / 2, inner / 2))],
        warnings: point >= outer ? ['Star diameter must be smaller than outer diameter'] : []
    }
}

function endBurner(config) {
    const outer = toNumber(config.outerDiameter)
    if (outer === null) return null
    const hole = optional(config.holeDiameter)
    const length = toNumber(config.segmentLength)
    const holeDepth = optional(config.holeDepth)
    const warnings = hole >= outer ? ['Hole diameter must be smaller than outer diameter'] : []
    if (length !== null && holeDepth > length) warnings.push('Hole depth is longer than the segment')
    return {
        outerRadius: outer / 2,
        // It burns along its axis: the burn shows in the side view, the cross-section stays as is.
        ports: hole > 0 ? [circlePort(hole / 2, { burns: false })] : [],
        sideView: length === null ? null : { length, radius: outer / 2, holeRadius: hole / 2, holeDepth: Math.min(holeDepth, length) },
        warnings
    }
}

function moonBurner(config) {
    const outer = toNumber(config.outerDiameter)
    const core = toNumber(config.coreDiameter)
    if (!allDefined(outer, core)) return null
    const offset = optional(config.coreOffset)
    return {
        outerRadius: outer / 2,
        ports: [circlePort(core / 2, { cy: -offset })],
        warnings: core / 2 + offset >= outer / 2 ? ['Core (diameter + offset) goes past the outer diameter'] : []
    }
}

function cSlot(config) {
    const outer = toNumber(config.outerDiameter)
    const width = toNumber(config.slotWidth)
    const depth = toNumber(config.slotDepth)
    if (!allDefined(outer, width, depth)) return null
    const core = optional(config.coreDiameter)
    const offset = optional(config.slotOffset)
    const radius = outer / 2
    // The slot runs from the outer surface inward (to the right), its axis shifted up by the offset.
    // It is drawn past the outer edge: the drawing is clipped to the disk.
    const top = -offset - width / 2
    const bottom = -offset + width / 2
    const start = radius - depth
    const end = radius * 1.5
    const slot = polygonPort([[start, top], [end, top], [end, bottom], [start, bottom]])
    return {
        outerRadius: radius,
        ports: core > 0 ? [circlePort(core / 2), slot] : [slot],
        warnings: depth > outer ? ['Slot depth is larger than outer diameter'] : []
    }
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
        ports: [circlePort(tubeInner / 2)],
        islands: [{ cx: 0, cy: 0, r: rod / 2 }],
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
    const warnings = [...section.warnings]
    if (chamberRadius !== null && section.outerRadius > chamberRadius) {
        warnings.push('Grain is larger than the combustion chamber')
    }
    return {
        outerBurns: false,
        islands: [],
        sideView: null,
        ...section,
        warnings,
        chamberRadius,
        viewRadius: Math.max(section.outerRadius, chamberRadius ?? 0)
    }
}

export function pointsToPath(points) {
    return points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x} ${y}`).join(' ') + ' Z'
}

// ---------------------------------------------------------------------------------------------------------------------
// Shapes after `burnt` web distance, ready to draw in SVG.
// A port polygon is offset by drawing it with a stroke of width 2 x burnt and round joins:
// fill + stroke covers exactly the polygon grown by `burnt`.

export function burnCrossSection(section, burnt) {
    return {
        grainRadius: section.outerBurns ? Math.max(section.outerRadius - burnt, 0) : section.outerRadius,
        ports: section.ports.map(port => {
            const grow = port.burns ? burnt : 0
            return port.circle
                ? { circle: { ...port.circle, r: port.circle.r + grow } }
                : { path: pointsToPath(port.points), strokeWidth: grow * 2 }
        }),
        islands: section.islands.map(island => ({ ...island, r: Math.max(island.r - burnt, 0) }))
    }
}

export function burnSideView(sideView, burnt) {
    const { length, radius, holeRadius, holeDepth } = sideView
    const hasHole = holeRadius > 0 && holeDepth > 0
    return {
        grainLength: Math.max(length - burnt, 0),
        hole: hasHole
            ? { x: length - holeDepth, y: -holeRadius, width: holeDepth, height: holeRadius * 2, strokeWidth: burnt * 2 }
            : null,
        radius
    }
}

// ---------------------------------------------------------------------------------------------------------------------
// Web thickness: how far the burning surfaces must recede for the grain to be fully consumed.
// It is the largest distance from any propellant point to its nearest burning surface, estimated on a
// sample grid (accuracy about 1% of the grain size; fins, star and slot have no simple closed form).

function pointInPolygon([x, y], points) {
    let inside = false
    for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
        const [xi, yi] = points[i]
        const [xj, yj] = points[j]
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) {
            inside = !inside
        }
    }
    return inside
}

function distanceToSegment([px, py], [ax, ay], [bx, by]) {
    const dx = bx - ax
    const dy = by - ay
    const lengthSquared = dx * dx + dy * dy
    const t = lengthSquared === 0 ? 0 : Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lengthSquared))
    return Math.hypot(px - (ax + t * dx), py - (ay + t * dy))
}

// Distance from a point to a port region (0 inside it).
function distanceToPort(port, point) {
    if (port.circle) {
        const { cx, cy, r } = port.circle
        return Math.max(Math.hypot(point[0] - cx, point[1] - cy) - r, 0)
    }
    if (pointInPolygon(point, port.points)) return 0
    const { points } = port
    let distance = Infinity
    for (let i = 0; i < points.length; i++) {
        distance = Math.min(distance, distanceToSegment(point, points[i], points[(i + 1) % points.length]))
    }
    return distance
}

function gridMax(xMin, xMax, yMin, yMax, step, distanceAt) {
    let max = 0
    for (let x = xMin; x <= xMax; x += step) {
        for (let y = yMin; y <= yMax; y += step) {
            const distance = distanceAt(x, y)
            if (distance !== null && Number.isFinite(distance)) max = Math.max(max, distance)
        }
    }
    return max
}

function crossSectionWeb({ outerRadius, outerBurns, ports, islands }, samples) {
    const burningPorts = ports.filter(port => port.burns)
    const R = outerRadius
    return gridMax(-R, R, -R, R, (2 * R) / samples, (x, y) => {
        const radius = Math.hypot(x, y)
        if (radius > R) return null
        const island = islands.find(({ cx, cy, r }) => Math.hypot(x - cx, y - cy) <= r)
        if (island) return island.r - Math.hypot(x - island.cx, y - island.cy)
        const point = [x, y]
        if (ports.some(port => distanceToPort(port, point) === 0)) return null
        let distance = outerBurns ? R - radius : Infinity
        for (const port of burningPorts) distance = Math.min(distance, distanceToPort(port, point))
        return distance
    })
}

function sideViewWeb({ length, radius, holeRadius, holeDepth }, samples) {
    const hole = holeRadius > 0 && holeDepth > 0
        ? polygonPort([[length - holeDepth, -holeRadius], [length, -holeRadius], [length, holeRadius], [length - holeDepth, holeRadius]])
        : null
    const step = Math.max(length, radius * 2) / samples
    return gridMax(0, length, -radius, radius, step, (x, y) => {
        const toAftFace = length - x
        return hole ? Math.min(toAftFace, distanceToPort(hole, [x, y])) : toAftFace
    })
}

export function computeWebThickness(section, samples = 100) {
    if (!section) return 0
    const crossSection = crossSectionWeb(section, samples)
    const side = section.sideView ? sideViewWeb(section.sideView, samples) : 0
    return Math.max(crossSection, side)
}
