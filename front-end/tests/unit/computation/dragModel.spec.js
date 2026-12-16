// Portage de DragModelTest (back-end de master).
import { describe, expect, it } from 'vitest'
import { constantDrag, dragWithMachEffects } from '../../../src/modules/computation/dragModel.mjs'

const ENTERED_CD = 0.5
const OGIVE_NOSE = { shape: 'OGIVE', length: 150 }
const DIAMETER = 50
// Horizon (voir openRocketQualification.spec.js) : ogive 100 mm, tube 50 mm, 3 ailerons arrondis de 3 mm
const HORIZON_NOSE = { shape: 'OGIVE', length: 100 }
const HORIZON_FINS = { count: 3, rootChord: 94.5, tipChord: 45, span: 49.5, sweepLength: 49.5, thickness: 3, crossSection: 'ROUNDED' }
const HORIZON_OPENROCKET_CD_AT_MACH_03 = 0.5888

const fins = (thickness, crossSection, sweepLength = 50) =>
    ({ count: 3, rootChord: 100, tipChord: 50, span: 60, sweepLength, thickness, crossSection })
const withFins = (thickness, crossSection) => dragWithMachEffects(ENTERED_CD, OGIVE_NOSE, DIAMETER, fins(thickness, crossSection))
const unknownFins = dragWithMachEffects(ENTERED_CD, OGIVE_NOSE, DIAMETER, null)
const conical = length => dragWithMachEffects(ENTERED_CD, { shape: 'CONICAL', length }, DIAMETER, null)

const expectWithinPercent = (actual, expected, percent) =>
    expect(Math.abs(actual - expected)).toBeLessThanOrEqual(Math.abs(expected) * percent / 100)

describe('Traînée en fonction du Mach', () => {
    it('garde le Cx saisi jusqu\'à Mach 0,3', () => {
        const drag = withFins(3, 'SQUARE')
        expect(drag(0)).toBe(ENTERED_CD)
        expect(drag(0.2)).toBe(ENTERED_CD)
        expect(drag(0.3)).toBe(ENTERED_CD)
    })

    it('suit le Cx calculé par OpenRocket 23.09 pour Horizon', () => {
        const horizon = dragWithMachEffects(HORIZON_OPENROCKET_CD_AT_MACH_03, HORIZON_NOSE, 50, HORIZON_FINS)
        const openRocketCd = [[0.5, 0.6149], [0.7, 0.6614], [0.8, 0.7000], [0.9, 0.7703], [1.0, 0.7561], [1.05, 0.7921],
            [1.1, 0.7891], [1.2, 0.7238], [1.5, 0.6141], [1.87, 0.5416], [2.5, 0.4475], [3.0, 0.3924]]
        for (const [mach, cd] of openRocketCd) {
            expectWithinPercent(horizon(mach), cd, 2)
        }
    })

    it('a plus de traînée d\'onde avec une ogive conique', () => {
        expect(conical(150)(1.5)).toBeGreaterThan(unknownFins(1.5))
    })

    it('a moins de traînée transsonique avec une ogive parabolique qu\'avec une conique', () => {
        const parabolic = dragWithMachEffects(ENTERED_CD, { shape: 'PARABOLIC', length: 150 }, DIAMETER, null)
        expect(parabolic(1)).toBeLessThan(conical(150)(1))
    })

    it('a plus de traînée d\'onde avec une ogive plus courte', () => {
        expect(conical(50)(1.5)).toBeGreaterThan(conical(250)(1.5))
    })

    it('réduit le frottement en supersonique', () => {
        const drag = withFins(3, 'ROUNDED')
        expect(drag(3)).toBeLessThan(drag(1.1))
    })

    it('ne descend jamais sous le Cx saisi quand l\'épaisseur des ailerons est inconnue', () => {
        for (let mach = 0; mach <= 5; mach += 0.01) {
            expect(unknownFins(mach)).toBeGreaterThanOrEqual(ENTERED_CD)
        }
        const withoutThickness = dragWithMachEffects(ENTERED_CD, OGIVE_NOSE, DIAMETER, fins(null, 'SQUARE'))
        expect(withoutThickness(1.5)).toBe(unknownFins(1.5))
    })

    it('ajoute la traînée de pression des ailerons quand leur épaisseur est connue', () => {
        expect(withFins(3, 'SQUARE')(1.5)).toBeGreaterThan(withFins(0.5, 'SQUARE')(1.5))
        expect(withFins(5, 'SQUARE')(1.5)).toBeGreaterThan(withFins(3, 'SQUARE')(1.5))
    })

    it('dépend du profil des ailerons', () => {
        const square = withFins(3, 'SQUARE')(1.5)
        const rounded = withFins(3, 'ROUNDED')(1.5)
        const airfoil = withFins(3, 'AIRFOIL')(1.5)
        expect(square).not.toBe(rounded)
        expect(rounded).not.toBe(airfoil)
    })

    it('a moins de traînée d\'ailerons avec de la flèche', () => {
        const swept = dragWithMachEffects(ENTERED_CD, OGIVE_NOSE, DIAMETER, fins(3, 'SQUARE', 120))
        expect(swept(1.5)).toBeLessThan(withFins(3, 'SQUARE')(1.5))
    })

    it('est continue', () => {
        const drag = withFins(3, 'ROUNDED')
        const epsilon = 1e-6
        // la formule du bord d'attaque arrondi d'OpenRocket a une petite marche à Mach 0,9 (0,9987 à 1)
        for (const mach of [0.3, 0.9, 1, 1.1, 1.3, 2]) {
            expect(Math.abs(drag(mach + epsilon) - drag(mach - epsilon))).toBeLessThan(1e-3)
        }
    })

    it('garde un Cx constant', () => {
        const constant = constantDrag(0.75)
        expect(constant(0.3)).toBe(0.75)
        expect(constant(1.2)).toBe(0.75)
    })
})
