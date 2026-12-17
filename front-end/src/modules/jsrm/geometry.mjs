// 2D geometry of the shaped grains (replaces java.awt.geom used by JSRM).
//
// Shapes are described as in Java2D (same Bézier curves for ellipses and rounded rectangles), flattened
// with the FlatteningPathIterator algorithm, then combined with Clipper2.
// Java combines the curves before flattening them: results therefore differ by at most the order of the
// flattening tolerance (0.001 mm by default).
import { Clipper64, ClipType, FillRule, Path64, Paths64, Point64 } from 'clipper2-js'

// Constants of java.awt.geom.EllipseIterator
const CTRL_VAL = 0.5522847498307933
const PCV = 0.5 + CTRL_VAL * 0.5
const NCV = 0.5 - CTRL_VAL * 0.5
const ELLIPSE_CTRL_POINTS = [
    [1.0, PCV, PCV, 1.0, 0.5, 1.0],
    [NCV, 1.0, 0.0, PCV, 0.0, 0.5],
    [0.0, NCV, NCV, 0.0, 0.5, 0.0],
    [PCV, 0.0, 1.0, NCV, 1.0, 0.5]
]

// Constants of java.awt.geom.RoundRectIterator
const ANGLE = Math.PI / 4.0
const RR_A = 1.0 - Math.cos(ANGLE)
const RR_B = Math.tan(ANGLE)
const RR_C = Math.sqrt(1.0 + RR_B * RR_B) - 1 + RR_A
const RR_CV = 4.0 / 3.0 * RR_A * RR_B / RR_C
const ACV = (1.0 - RR_CV) / 2.0
const ROUND_RECT_SEGMENTS = [
    ['M', [0.0, 0.0, 0.0, 0.5]],
    ['L', [0.0, 0.0, 1.0, -0.5]],
    ['C', [0.0, 0.0, 1.0, -ACV, 0.0, ACV, 1.0, 0.0, 0.0, 0.5, 1.0, 0.0]],
    ['L', [1.0, -0.5, 1.0, 0.0]],
    ['C', [1.0, -ACV, 1.0, 0.0, 1.0, 0.0, 1.0, -ACV, 1.0, 0.0, 1.0, -0.5]],
    ['L', [1.0, 0.0, 0.0, 0.5]],
    ['C', [1.0, 0.0, 0.0, ACV, 1.0, -ACV, 0.0, 0.0, 1.0, -0.5, 0.0, 0.0]],
    ['L', [0.0, 0.5, 0.0, 0.0]],
    ['C', [0.0, ACV, 0.0, 0.0, 0.0, 0.0, 0.0, ACV, 0.0, 0.0, 0.0, 0.5]]
]

/**
 * A path is a list of segments, like a Java PathIterator:
 * { type: 'M' | 'L' | 'C' | 'Z', points: [x1, y1, ...] }.
 */
export function ellipsePath(x, y, w, h) {
    if (w < 0 || h < 0) {
        return []
    }
    const point = (cx, cy) => [x + cx * w, y + cy * h]
    const path = [{ type: 'M', points: point(ELLIPSE_CTRL_POINTS[3][4], ELLIPSE_CTRL_POINTS[3][5]) }]
    for (const c of ELLIPSE_CTRL_POINTS) {
        path.push({ type: 'C', points: [...point(c[0], c[1]), ...point(c[2], c[3]), ...point(c[4], c[5])] })
    }
    path.push({ type: 'Z', points: [] })
    return path
}

export function rectPath(x, y, w, h) {
    if (w < 0 || h < 0) {
        return []
    }
    return [
        { type: 'M', points: [x, y] },
        { type: 'L', points: [x + w, y] },
        { type: 'L', points: [x + w, y + h] },
        { type: 'L', points: [x, y + h] },
        { type: 'L', points: [x, y] },
        { type: 'Z', points: [] }
    ]
}

export function roundRectPath(x, y, w, h, arcWidth, arcHeight) {
    const aw = Math.min(w, Math.abs(arcWidth))
    const ah = Math.min(h, Math.abs(arcHeight))
    const path = ROUND_RECT_SEGMENTS.map(([type, ctrls]) => {
        const points = []
        for (let i = 0; i < ctrls.length; i += 4) {
            points.push(x + ctrls[i] * w + ctrls[i + 1] * aw, y + ctrls[i + 2] * h + ctrls[i + 3] * ah)
        }
        return { type, points }
    })
    path.push({ type: 'Z', points: [] })
    return path
}

export function polygonPath(points) {
    return [
        { type: 'M', points: [...points[0]] },
        ...points.slice(1).map(point => ({ type: 'L', points: [...point] })),
        { type: 'Z', points: [] }
    ]
}

/** Rotation around the origin, like AffineTransform.getRotateInstance (exact quarter turns). */
export function rotatePath(path, theta) {
    let sin = Math.sin(theta)
    let cos
    if (sin === 1.0 || sin === -1.0) {
        cos = 0.0
    } else {
        cos = Math.cos(theta)
        if (cos === 1.0 || cos === -1.0) {
            sin = 0.0
        }
    }
    return path.map(({ type, points }) => {
        const rotated = []
        for (let i = 0; i < points.length; i += 2) {
            rotated.push(cos * points[i] - sin * points[i + 1], sin * points[i] + cos * points[i + 1])
        }
        return { type, points: rotated }
    })
}

function ptSegDistSq(x1, y1, x2, y2, px, py) {
    x2 -= x1
    y2 -= y1
    px -= x1
    py -= y1
    let dotprod = px * x2 + py * y2
    let projlenSq
    if (dotprod <= 0.0) {
        projlenSq = 0.0
    } else {
        px = x2 - px
        py = y2 - py
        dotprod = px * x2 + py * y2
        projlenSq = dotprod <= 0.0 ? 0.0 : dotprod * dotprod / (x2 * x2 + y2 * y2)
    }
    const lenSq = px * px + py * py - projlenSq
    return lenSq < 0 ? 0 : lenSq
}

function cubicFlatnessSq(c) {
    return Math.max(ptSegDistSq(c[0], c[1], c[6], c[7], c[2], c[3]), ptSegDistSq(c[0], c[1], c[6], c[7], c[4], c[5]))
}

/** Splits a cubic curve at t = 0.5 (CubicCurve2D.subdivide, same computations). */
function subdivideCubic(c) {
    let [x1, y1, ctrlx1, ctrly1, ctrlx2, ctrly2, x2, y2] = c
    const left = [x1, y1]
    const rightEnd = [x2, y2]
    x1 = (x1 + ctrlx1) / 2.0
    y1 = (y1 + ctrly1) / 2.0
    x2 = (x2 + ctrlx2) / 2.0
    y2 = (y2 + ctrly2) / 2.0
    let centerx = (ctrlx1 + ctrlx2) / 2.0
    let centery = (ctrly1 + ctrly2) / 2.0
    ctrlx1 = (x1 + centerx) / 2.0
    ctrly1 = (y1 + centery) / 2.0
    ctrlx2 = (x2 + centerx) / 2.0
    ctrly2 = (y2 + centery) / 2.0
    centerx = (ctrlx1 + ctrlx2) / 2.0
    centery = (ctrly1 + ctrly2) / 2.0
    return [
        [...left, x1, y1, ctrlx1, ctrly1, centerx, centery],
        [centerx, centery, ctrlx2, ctrly2, x2, y2, ...rightEnd]
    ]
}

/**
 * Flattens a path into rings of points (FlatteningPathIterator, limit of 10 subdivision levels).
 * @returns {number[][][]} closed rings [[x, y], ...]
 */
export function flattenPath(path, flatness, limit = 10) {
    const squareFlat = flatness * flatness
    const rings = []
    let ring = null
    let current = [0, 0]
    let move = [0, 0]

    const flattenCubic = (curve, level) => {
        if (level < limit && cubicFlatnessSq(curve) >= squareFlat) {
            const [left, right] = subdivideCubic(curve)
            flattenCubic(left, level + 1)
            flattenCubic(right, level + 1)
        } else {
            ring.push([curve[6], curve[7]])
        }
    }

    for (const { type, points } of path) {
        if (type === 'M') {
            ring = [[points[0], points[1]]]
            rings.push(ring)
            current = [points[0], points[1]]
            move = current
        } else if (type === 'L') {
            ring.push([points[0], points[1]])
            current = [points[0], points[1]]
        } else if (type === 'C') {
            flattenCubic([current[0], current[1], ...points], 0)
            current = [points[4], points[5]]
        } else if (type === 'Z') {
            ring.push([move[0], move[1]])
            current = move
        }
    }
    return rings
}

// A region is a set of Clipper2 contours (Paths64) in integer coordinates (SCALE units per mm), read with the
// non-zero rule. Basic shapes are simple contours oriented in the positive direction: putting them side by side
// is their union, without calling Clipper. Results of boolean operations are normalized (outer contours with a
// positive area, holes with a negative area).
const SCALE = 1e6

const EMPTY = new Paths64()

/**
 * Scanline queue of Clipper2, sorted and without duplicates. The one of clipper2-js sorts the whole array again
 * on each insertion (quadratic cost): it is replaced by a binary insertion, with the same behavior.
 */
class ScanlineSet {
    constructor() {
        this.items = []
    }

    clear() {
        this.items.length = 0
    }

    isEmpty() {
        return this.items.length === 0
    }

    pollLast() {
        return this.items.pop()
    }

    add(item) {
        const items = this.items
        let low = 0
        let high = items.length
        while (low < high) {
            const middle = (low + high) >>> 1
            if (items[middle] < item) {
                low = middle + 1
            } else {
                high = middle
            }
        }
        if (items[low] !== item) {
            items.splice(low, 0, item)
        }
    }
}

/**
 * Clipper2 boolean operation (non-zero rule), without collinear points: Clipper2 keeps them by default, which
 * leaves degenerate contours (zero-area back and forth) that would distort perimeters and empty section tests.
 */
// clipper2-js keeps a reference to the points it receives and may modify them: it is given copies, so that
// cached regions stay intact.
function copyPaths(paths) {
    const copy = new Paths64()
    for (const path of paths) {
        const pathCopy = new Path64()
        for (const point of path) {
            pathCopy.push(new Point64(point.x, point.y))
        }
        copy.push(pathCopy)
    }
    return copy
}

function booleanOp(clipType, subject, clip) {
    const clipper = new Clipper64()
    clipper._scanlineList = new ScanlineSet()
    clipper.preserveCollinear = false
    clipper.addSubjectPaths(copyPaths(subject))
    if (clip) {
        clipper.addClipPaths(copyPaths(clip))
    }
    const solution = new Paths64()
    // clipper2-js swallows its errors: without this check, a failure would give an empty region
    if (!clipper.execute(clipType, FillRule.NonZero, solution)) {
        throw new Error('Polygon clipping failed')
    }
    return solution
}

function signedArea64(path) {
    let sum = 0
    let previous = path[path.length - 1]
    for (const point of path) {
        sum += previous.x * point.y - previous.y * point.x
        previous = point
    }
    return sum / 2
}

/** Region bounded by simple contours in mm, each oriented in the positive direction. */
export function regionFromRings(rings) {
    const paths = new Paths64()
    for (const ring of rings) {
        const path = new Path64()
        for (const [x, y] of ring) {
            path.push(new Point64(Math.round(x * SCALE), Math.round(y * SCALE)))
        }
        const signed = path.length >= 3 ? signedArea64(path) : 0
        if (signed !== 0) {
            paths.push(signed > 0 ? path : path.reverse())
        }
    }
    return paths
}

export function regionFromPath(path, flatness) {
    return regionFromRings(flattenPath(path, flatness))
}

export const isEmpty = region => region.length === 0

function concat(regions) {
    const paths = new Paths64()
    for (const region of regions) {
        paths.push(...region)
    }
    return paths
}

/** Regions side by side, without normalization (union in the sense of the non-zero rule). */
export function combine(...regions) {
    const nonEmpty = regions.filter(region => !isEmpty(region))
    return nonEmpty.length === 1 ? nonEmpty[0] : concat(nonEmpty)
}

/** Normalized union. */
export function union(...regions) {
    const paths = combine(...regions)
    return isEmpty(paths) ? EMPTY : booleanOp(ClipType.Union, paths)
}

/** Normalized difference: region minus all the other regions. */
export function difference(region, ...regions) {
    const removed = combine(...regions)
    if (isEmpty(region)) {
        return EMPTY
    }
    return isEmpty(removed) ? union(region) : booleanOp(ClipType.Difference, region, removed)
}

export function intersection(region, other) {
    if (isEmpty(region) || isEmpty(other)) {
        return EMPTY
    }
    return booleanOp(ClipType.Intersection, region, other)
}

/** Edges of a region (mm) sorted in horizontal slices, for intersection and point-in-region tests. */
class EdgeIndex {
    constructor(region) {
        this.edges = []
        for (const ring of regionRings(region)) {
            for (let i = 1; i < ring.length; i++) {
                this.edges.push([ring[i - 1][0], ring[i - 1][1], ring[i][0], ring[i][1]])
            }
        }
        this.minY = Infinity
        let maxY = -Infinity
        for (const [, y1, , y2] of this.edges) {
            this.minY = Math.min(this.minY, y1, y2)
            maxY = Math.max(maxY, y1, y2)
        }
        this.binCount = Math.max(1, Math.ceil(this.edges.length / 2))
        this.binHeight = (maxY - this.minY) / this.binCount || 1
        this.bins = Array.from({ length: this.binCount }, () => [])
        for (const edge of this.edges) {
            const from = this.bin(Math.min(edge[1], edge[3]))
            const to = this.bin(Math.max(edge[1], edge[3]))
            for (let b = from; b <= to; b++) {
                this.bins[b].push(edge)
            }
        }
    }

    bin(y) {
        return Math.min(this.binCount - 1, Math.max(0, Math.floor((y - this.minY) / this.binHeight)))
    }

    /** Edges whose slice overlaps [y1, y2], without duplicates. */
    edgesBetween(y1, y2) {
        const from = this.bin(Math.min(y1, y2))
        const to = this.bin(Math.max(y1, y2))
        if (from === to) {
            return this.bins[from]
        }
        const edges = new Set()
        for (let b = from; b <= to; b++) {
            for (const edge of this.bins[b]) {
                edges.add(edge)
            }
        }
        return edges
    }

    /** Winding number of the region around the point (NonZero rule). */
    contains(x, y) {
        let winding = 0
        for (const [x1, y1, x2, y2] of this.bins[this.bin(y)]) {
            if ((y1 <= y) !== (y2 <= y)) {
                const crossX = x1 + (y - y1) / (y2 - y1) * (x2 - x1)
                if (crossX > x) {
                    winding += y2 > y1 ? 1 : -1
                }
            }
        }
        return winding !== 0
    }
}

/**
 * Parts of the contour of "region" located inside "clip", as segments (mm). Used to measure the burning front:
 * the contour of the channels inside the grain. (Clipping open paths with clipper2-js loses segments, hence this
 * direct clipping.)
 */
export function boundaryInside(region, clip) {
    if (isEmpty(region) || isEmpty(clip)) {
        return []
    }
    const index = new EdgeIndex(clip)
    const segments = []
    for (const ring of regionRings(region)) {
        for (let i = 1; i < ring.length; i++) {
            const [ax, ay] = ring[i - 1]
            const [bx, by] = ring[i]
            const dx = bx - ax
            const dy = by - ay
            const cuts = [0, 1]
            for (const [x1, y1, x2, y2] of index.edgesBetween(ay, by)) {
                const ex = x2 - x1
                const ey = y2 - y1
                const denominator = dx * ey - dy * ex
                if (denominator === 0) {
                    continue
                }
                const t = ((x1 - ax) * ey - (y1 - ay) * ex) / denominator
                const u = ((x1 - ax) * dy - (y1 - ay) * dx) / denominator
                if (t > 0 && t < 1 && u >= 0 && u <= 1) {
                    cuts.push(t)
                }
            }
            cuts.sort((a, b) => a - b)
            for (let c = 1; c < cuts.length; c++) {
                const middle = (cuts[c - 1] + cuts[c]) / 2
                if (cuts[c] > cuts[c - 1] && index.contains(ax + middle * dx, ay + middle * dy)) {
                    segments.push([[ax + cuts[c - 1] * dx, ay + cuts[c - 1] * dy], [ax + cuts[c] * dx, ay + cuts[c] * dy]])
                }
            }
        }
    }
    return segments
}

/** Total length of open paths (mm). */
export function polylinesLength(polylines) {
    let length = 0
    for (const polyline of polylines) {
        for (let i = 1; i < polyline.length; i++) {
            length += Math.sqrt(Math.pow(polyline[i - 1][0] - polyline[i][0], 2) + Math.pow(polyline[i - 1][1] - polyline[i][1], 2))
        }
    }
    return length
}

/** Closed rings of the region, in mm (the first point is repeated at the end). */
export function regionRings(region) {
    return region.map(path => {
        const ring = path.map(point => [point.x / SCALE, point.y / SCALE])
        ring.push(ring[0])
        return ring
    })
}

/** Area (ShapeUtil.area): sum of the signed areas of the contours, as an absolute value. */
export function area(region) {
    let sum = 0
    for (const path of region) {
        let previous = path[path.length - 1]
        for (const point of path) {
            sum += previous.x * point.y - previous.y * point.x
            previous = point
        }
    }
    return Math.abs(sum / 2.0) / (SCALE * SCALE)
}

/** Perimeter (ShapeUtil.perimeter): total length of all the contours. */
export function perimeter(region) {
    let length = 0
    for (const path of region) {
        let previous = path[path.length - 1]
        for (const point of path) {
            length += Math.sqrt(Math.pow(previous.x - point.x, 2) + Math.pow(previous.y - point.y, 2))
            previous = point
        }
    }
    return length / SCALE
}

/** Integer bounds of a region, like Area.getBounds() (floor and ceiling). */
export function integerBounds(region) {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
    for (const path of region) {
        for (const { x, y } of path) {
            minX = Math.min(minX, x)
            minY = Math.min(minY, y)
            maxX = Math.max(maxX, x)
            maxY = Math.max(maxY, y)
        }
    }
    if (minX === Infinity) {
        return { width: 0, height: 0 }
    }
    return {
        width: Math.ceil(maxX / SCALE) - Math.floor(minX / SCALE),
        height: Math.ceil(maxY / SCALE) - Math.floor(minY / SCALE)
    }
}
