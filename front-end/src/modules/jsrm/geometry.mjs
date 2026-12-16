// Géométrie 2D des grains à forme (remplace java.awt.geom utilisé par JSRM).
//
// Les formes sont décrites comme en Java2D (mêmes courbes de Bézier pour les ellipses et les rectangles
// arrondis), aplaties avec l'algorithme de FlatteningPathIterator, puis combinées avec Clipper2.
// Java combine les courbes avant de les aplatir : les résultats diffèrent donc au plus de l'ordre de la
// tolérance d'aplatissement (0,001 mm par défaut).
import { Clipper64, ClipType, FillRule, Path64, Paths64, Point64 } from 'clipper2-js'

// Constantes de java.awt.geom.EllipseIterator
const CTRL_VAL = 0.5522847498307933
const PCV = 0.5 + CTRL_VAL * 0.5
const NCV = 0.5 - CTRL_VAL * 0.5
const ELLIPSE_CTRL_POINTS = [
    [1.0, PCV, PCV, 1.0, 0.5, 1.0],
    [NCV, 1.0, 0.0, PCV, 0.0, 0.5],
    [0.0, NCV, NCV, 0.0, 0.5, 0.0],
    [PCV, 0.0, 1.0, NCV, 1.0, 0.5]
]

// Constantes de java.awt.geom.RoundRectIterator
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
 * Un chemin est une liste de segments, comme un PathIterator Java :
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

/** Rotation autour de l'origine, comme AffineTransform.getRotateInstance (quarts de tour exacts). */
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

/** Découpe une cubique en t = 0,5 (CubicCurve2D.subdivide, mêmes calculs). */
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
 * Aplatit un chemin en anneaux de points (FlatteningPathIterator, limite de 10 niveaux de découpe).
 * @returns {number[][][]} anneaux fermés [[x, y], ...]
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

// Une région est un ensemble de contours Clipper2 (Paths64) en coordonnées entières (SCALE unités par mm),
// lu avec la règle non nulle. Les formes de base sont des contours simples orientés dans le sens positif :
// les juxtaposer revient à en faire l'union, sans appel à Clipper. Les résultats d'opérations booléennes
// sont normalisés (contours extérieurs d'aire positive, trous d'aire négative).
const SCALE = 1e6

const EMPTY = new Paths64()

/**
 * File des lignes de balayage de Clipper2, triée et sans doublon. Celle de clipper2-js retrie tout le tableau
 * à chaque ajout (coût quadratique) : on la remplace par une insertion dichotomique, de même comportement.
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
 * Opération booléenne Clipper2 (règle non nulle), sans points alignés : Clipper2 les garde par défaut, ce qui
 * laisse des contours dégénérés (allers-retours d'aire nulle) qui fausseraient périmètres et tests de section vide.
 */
// clipper2-js garde une référence vers les points reçus et peut les modifier : on lui passe des copies,
// pour que les régions mises en cache restent intactes.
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
    // clipper2-js avale ses erreurs : sans ce contrôle, un échec donnerait une région vide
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

/** Région délimitée par des contours simples en mm, chacun orienté dans le sens positif. */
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

/** Juxtaposition de régions, sans normalisation (union au sens de la règle non nulle). */
export function combine(...regions) {
    const nonEmpty = regions.filter(region => !isEmpty(region))
    return nonEmpty.length === 1 ? nonEmpty[0] : concat(nonEmpty)
}

/** Union normalisée. */
export function union(...regions) {
    const paths = combine(...regions)
    return isEmpty(paths) ? EMPTY : booleanOp(ClipType.Union, paths)
}

/** Différence normalisée : region privée de toutes les autres régions. */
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

/** Arêtes d'une région (mm) rangées par tranches horizontales, pour les tests d'intersection et d'appartenance. */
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

    /** Arêtes dont la tranche recoupe [y1, y2], sans doublon. */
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

    /** Nombre d'enroulement de la région autour du point (règle NonZero). */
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
 * Parties du contour de « region » situées dans « clip », en segments (mm). Sert à mesurer le front de
 * combustion : le contour des canaux à l'intérieur du grain. (La découpe de tracés ouverts de clipper2-js perd
 * des segments, d'où cette découpe directe.)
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

/** Longueur cumulée de tracés ouverts (mm). */
export function polylinesLength(polylines) {
    let length = 0
    for (const polyline of polylines) {
        for (let i = 1; i < polyline.length; i++) {
            length += Math.sqrt(Math.pow(polyline[i - 1][0] - polyline[i][0], 2) + Math.pow(polyline[i - 1][1] - polyline[i][1], 2))
        }
    }
    return length
}

/** Anneaux fermés de la région, en mm (le premier point est répété à la fin). */
export function regionRings(region) {
    return region.map(path => {
        const ring = path.map(point => [point.x / SCALE, point.y / SCALE])
        ring.push(ring[0])
        return ring
    })
}

/** Aire (ShapeUtil.area) : somme des aires signées des contours, en valeur absolue. */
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

/** Périmètre (ShapeUtil.perimeter) : longueur cumulée de tous les contours. */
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

/** Bornes entières d'une région, comme Area.getBounds() (plancher et plafond). */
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
