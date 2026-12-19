// Derived from MotorSim, Copyright (C) 2009-2013 Bill Kuker, https://github.com/bkuker/motorsim
// (com.billkuker.rocketry.motorsim.grain.util), licensed under the GNU GPL v3 or later, through JSRM.
// This file is distributed under the GNU GPL v3, like the rest of METEOR (see the LICENSE file).
//
// Section of a grain that regresses while burning (port of application/motor/grain/core/BurningShape).
//
// A section is made of added shapes (the grain) and subtracted shapes (the channels). Non-inhibited shapes
// regress: a channel grows by "regression" mm in all directions (Minkowski sum with a disk).
import {
    boundaryInside, combine, difference, ellipsePath, flattenPath, polygonPath, rectPath, regionFromPath, regionFromRings, regionRings,
    rotatePath, roundRectPath, union
} from './geometry.mjs'

export const ellipse = (x, y, w, h) => ({ kind: 'ellipse', x, y, w, h })
export const rectangle = (x, y, w, h) => ({ kind: 'rectangle', x, y, w, h })
export const polygon = points => ({ kind: 'polygon', points })

/** Any shape that regresses by Minkowski sum (RegressableShape). */
class RegressableShape {
    constructor(path, flatness) {
        this.flatness = flatness
        this.region = regionFromPath(path, flatness)
    }

    getRegressedRegion(regression) {
        if (regression === 0) {
            return this.region
        }
        const er = Math.abs(regression)
        // Flattened Bézier circle (like Java) centered on the origin, with the angle of each point
        const circle = flattenPath(ellipsePath(-er, -er, 2 * er, 2 * er), this.flatness)[0]
            .map(([x, y]) => [x, y, Math.atan2(y, x)])
        const pieces = []
        // java.awt.geom.Area walks the outer contours clockwise and the holes counterclockwise, the opposite of
        // Clipper2: the normals (-dy, dx) then point out of the shape
        for (const ring of regionRings(this.region)) {
            const points = ring.slice(0, -1).reverse()
            const offsets = points.map((point, i) => {
                const [lx, ly] = points[(i + points.length - 1) % points.length]
                const dx = point[0] - lx
                const dy = point[1] - ly
                const len = Math.sqrt(dx * dx + dy * dy)
                return len > 0 ? [regression * (-dy / len), regression * (dx / len)] : null
            })
            for (let i = 0; i < points.length; i++) {
                const [x, y] = points[i]
                const offset = offsets[i]
                if (offset) {
                    const [lx, ly] = points[(i + points.length - 1) % points.length]
                    const [ddx, ddy] = offset
                    pieces.push([[lx, ly], [lx + ddx, ly + ddy], [x + ddx, y + ddy], [x, y]])
                }
                // The circle placed at each vertex only goes beyond the bands of the two neighbor edges in the
                // sector between their two normals: only this sector is added.
                const next = offsets[(i + 1) % points.length]
                if (offset && next) {
                    pieces.push(vertexSector(x, y, offset, next, circle))
                }
            }
        }
        const offsets = combine(...pieces.filter(piece => piece).map(piece => regionFromRings([piece])))
        return regression > 0 ? combine(this.region, offsets) : difference(this.region, offsets)
    }
}

const normalizeAngle = angle => {
    let normalized = angle % (2 * Math.PI)
    if (normalized <= -Math.PI) {
        normalized += 2 * Math.PI
    } else if (normalized > Math.PI) {
        normalized -= 2 * Math.PI
    }
    return normalized
}

/** Sector of the circle "circle" (centered on the origin) in (x, y), between the directions "from" and "to". */
function vertexSector(x, y, from, to, circle) {
    const start = Math.atan2(from[1], from[0])
    const sweep = normalizeAngle(Math.atan2(to[1], to[0]) - start)
    if (sweep === 0) {
        return null
    }
    if (Math.abs(sweep) > Math.PI - 1e-9) {
        // Spike: U-turn on the edge, the whole circle is kept
        return circle.map(([cx, cy]) => [x + cx, y + cy])
    }
    const arc = []
    for (const [cx, cy, angle] of circle) {
        const along = normalizeAngle(angle - start) * Math.sign(sweep)
        if (along > 0 && along < Math.abs(sweep)) {
            arc.push([along, x + cx, y + cy])
        }
    }
    arc.sort((a, b) => a[0] - b[0])
    return [[x, y], [x + from[0], y + from[1]], ...arc.map(([, px, py]) => [px, py]), [x + to[0], y + to[1]]]
}

export class BurningShape {
    /** @param {number} flatness flattening tolerance of the curves, in mm */
    constructor(flatness) {
        this.flatness = flatness
        this.plus = []
        this.minus = []
        this.inhibited = new Set()
        this.regressableShapes = new Map()
        this.lastRegression = -1
        this.lastRegion = null
        this.partsCache = []
    }

    add(shape) {
        this.plus.push({ shape })
    }

    /** @param {number} [rotation] rotation (radians) around the origin, applied after the regression */
    subtract(shape, rotation) {
        this.minus.push({ shape, rotation })
    }

    inhibit(shape) {
        this.inhibited.add(shape)
    }

    /** Added and subtracted shapes after a given regression (the last two results are kept). */
    getParts(regression) {
        const cached = this.partsCache.find(entry => entry.regression === regression)
        if (cached) {
            return cached
        }
        const toRegion = (entry, plus) => this.inhibited.has(entry.shape)
            ? this.inhibitedRegion(entry)
            : this.regress(entry.shape, regression, plus, entry.rotation)
        // the channels are normalized by a union: clipper2-js is sometimes wrong when a subtraction applies
        // to raw contours that share exactly the same edges (star and its offsets)
        const normalize = region => region.length > 1 ? union(region) : region
        const parts = {
            regression,
            added: normalize(combine(...this.plus.map(entry => toRegion(entry, true)))),
            removed: normalize(combine(...this.minus.map(entry => toRegion(entry, false))))
        }
        this.partsCache = [parts, ...this.partsCache.slice(0, 1)]
        return parts
    }

    /** Section after a given regression (mm). */
    getShape(regression) {
        if (regression !== this.lastRegression) {
            const { added, removed } = this.getParts(regression)
            this.lastRegion = difference(added, removed)
            this.lastRegression = regression
        }
        return this.lastRegion
    }

    /**
     * Burning front at a given regression, measured by "measure" (length, surface of revolution...).
     *
     * JSRM measures the band getShape(regression) − getShape(regression + step) and divides its measure by two:
     * up to the order of "step", it is the contour of the channels inside the grain. When the added shapes are
     * inhibited (all the JSRM grains), this contour is measured directly, as open paths: it is faster, and it
     * avoids the false bands due to rounding along the inhibited wall.
     *
     * @param {function(number[][][], boolean): number} measure measure of paths (the boolean tells whether they are closed)
     */
    measureBurningFront(regression, step, measure) {
        if (!this.plus.every(({ shape }) => this.inhibited.has(shape))) {
            const sliver = difference(this.getShape(regression), this.getShape(regression + step))
            return measure(regionRings(sliver), true) / 2
        }
        // At the start, the channels often touch the walls of the grain (face of an end burner, slot of a C-slot):
        // the front is then measured in the middle of the band, where it no longer merges with them. Afterwards, it
        // is measured at "regression" itself, to reuse the parts already computed for the section.
        const { added, removed } = this.getParts(regression === 0 ? step / 2 : regression)
        return measure(boundaryInside(removed, added), false)
    }

    /** Inhibited shapes don't change: their region is computed only once. */
    inhibitedRegion(entry) {
        if (!entry.region) {
            entry.region = this.toRegion(this.pathOf(entry.shape), entry.rotation)
        }
        return entry.region
    }

    pathOf(shape) {
        switch (shape.kind) {
            case 'ellipse': return ellipsePath(shape.x, shape.y, shape.w, shape.h)
            case 'rectangle': return rectPath(shape.x, shape.y, shape.w, shape.h)
            case 'polygon': return polygonPath(shape.points)
            default: throw new Error(`Unknown shape ${shape.kind}`)
        }
    }

    toRegion(path, rotation) {
        return regionFromPath(rotation ? rotatePath(path, rotation) : path, this.flatness)
    }

    regress(shape, mm, plus, rotation) {
        if (shape.kind === 'ellipse') {
            const d = plus ? -2 * mm : 2 * mm
            return this.toRegion(ellipsePath(shape.x - d / 2, shape.y - d / 2, shape.w + d, shape.h + d), rotation)
        }
        if (shape.kind === 'rectangle') {
            const d = plus ? -2 * mm : 2 * mm
            const path = plus
                ? rectPath(shape.x - d / 2, shape.y - d / 2, shape.w + d, shape.h + d)
                : roundRectPath(shape.x - d / 2, shape.y - d / 2, shape.w + d, shape.h + d, d, d)
            return this.toRegion(path, rotation)
        }
        if (rotation) {
            throw new Error('Rotation of polygons is not supported')
        }
        let regressable = this.regressableShapes.get(shape)
        if (!regressable) {
            regressable = new RegressableShape(this.pathOf(shape), this.flatness)
            this.regressableShapes.set(shape, regressable)
        }
        return regressable.getRegressedRegion(mm * (plus ? -1 : 1))
    }
}
