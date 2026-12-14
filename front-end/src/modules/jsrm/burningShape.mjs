// Section d'un grain qui régresse en brûlant (portage de application/motor/grain/core/BurningShape).
//
// Une section est faite de formes ajoutées (le grain) et retranchées (les canaux). Les formes non inhibées
// régressent : un canal grossit de « regression » mm dans toutes les directions (somme de Minkowski avec un disque).
import {
    boundaryInside, combine, difference, ellipsePath, flattenPath, polygonPath, rectPath, regionFromPath, regionFromRings, regionRings,
    rotatePath, roundRectPath, union
} from './geometry.mjs'

export const ellipse = (x, y, w, h) => ({ kind: 'ellipse', x, y, w, h })
export const rectangle = (x, y, w, h) => ({ kind: 'rectangle', x, y, w, h })
export const polygon = points => ({ kind: 'polygon', points })

/** Forme quelconque qui régresse par somme de Minkowski (RegressableShape). */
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
        // Cercle de Bézier aplati (comme Java) centré sur l'origine, avec l'angle de chaque point
        const circle = flattenPath(ellipsePath(-er, -er, 2 * er, 2 * er), this.flatness)[0]
            .map(([x, y]) => [x, y, Math.atan2(y, x)])
        const pieces = []
        // java.awt.geom.Area parcourt les contours extérieurs dans le sens horaire et les trous dans le sens
        // trigonométrique, à l'inverse de Clipper2 : les normales (-dy, dx) pointent alors hors de la forme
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
                // Le cercle placé à chaque sommet ne déborde des bandes des deux arêtes voisines que dans le
                // secteur compris entre leurs deux normales : seul ce secteur est ajouté.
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

/** Secteur du cercle « circle » (centré sur l'origine) en (x, y), entre les directions « from » et « to ». */
function vertexSector(x, y, from, to, circle) {
    const start = Math.atan2(from[1], from[0])
    const sweep = normalizeAngle(Math.atan2(to[1], to[0]) - start)
    if (sweep === 0) {
        return null
    }
    if (Math.abs(sweep) > Math.PI - 1e-9) {
        // Pointe : demi-tour sur l'arête, on garde le cercle entier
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
    /** @param {number} flatness tolérance d'aplatissement des courbes, en mm */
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

    /** @param {number} [rotation] rotation (radians) autour de l'origine, appliquée après la régression */
    subtract(shape, rotation) {
        this.minus.push({ shape, rotation })
    }

    inhibit(shape) {
        this.inhibited.add(shape)
    }

    /** Formes ajoutées et retranchées après une régression donnée (les deux derniers résultats sont gardés). */
    getParts(regression) {
        const cached = this.partsCache.find(entry => entry.regression === regression)
        if (cached) {
            return cached
        }
        const toRegion = (entry, plus) => this.inhibited.has(entry.shape)
            ? this.inhibitedRegion(entry)
            : this.regress(entry.shape, regression, plus, entry.rotation)
        // les canaux sont normalisés par une union : clipper2-js se trompe parfois quand une soustraction porte
        // sur des contours bruts qui partagent exactement des arêtes (étoile et ses décalages)
        const normalize = region => region.length > 1 ? union(region) : region
        const parts = {
            regression,
            added: normalize(combine(...this.plus.map(entry => toRegion(entry, true)))),
            removed: normalize(combine(...this.minus.map(entry => toRegion(entry, false))))
        }
        this.partsCache = [parts, ...this.partsCache.slice(0, 1)]
        return parts
    }

    /** Section après une régression donnée (mm). */
    getShape(regression) {
        if (regression !== this.lastRegression) {
            const { added, removed } = this.getParts(regression)
            this.lastRegion = difference(added, removed)
            this.lastRegression = regression
        }
        return this.lastRegion
    }

    /**
     * Front de combustion à une régression donnée, mesuré par « measure » (longueur, surface de révolution…).
     *
     * JSRM mesure la bande getShape(regression) − getShape(regression + step) et en divise la mesure par deux :
     * c'est, à l'ordre près de « step », le contour des canaux à l'intérieur du grain. Quand les formes ajoutées
     * sont inhibées (tous les grains JSRM), on mesure directement ce contour, en tracés ouverts : c'est plus
     * rapide, et on évite les fausses bandes dues aux arrondis le long de la paroi inhibée.
     *
     * @param {function(number[][][], boolean): number} measure mesure de tracés (le booléen indique s'ils sont fermés)
     */
    measureBurningFront(regression, step, measure) {
        if (!this.plus.every(({ shape }) => this.inhibited.has(shape))) {
            const sliver = difference(this.getShape(regression), this.getShape(regression + step))
            return measure(regionRings(sliver), true) / 2
        }
        // Au départ, les canaux touchent souvent les parois du grain (face d'un end burner, fente d'un C-slot) :
        // le front est alors mesuré au milieu de la bande, où il ne se confond plus avec elles. Ensuite, on le
        // mesure à « regression » même, pour réutiliser les parties déjà calculées pour la section.
        const { added, removed } = this.getParts(regression === 0 ? step / 2 : regression)
        return measure(boundaryInside(removed, added), false)
    }

    /** Les formes inhibées ne changent pas : leur région est calculée une seule fois. */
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
