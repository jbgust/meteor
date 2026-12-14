// Compare la géométrie des grains du portage JavaScript de JSRM à celle de la lib Java
// (reference/jsrm-grain-reference.json, généré par reference/generate.sh).
import { describe, expect, it } from 'vitest'
import { buildGrain } from './grainFactory.js'
import reference from './reference/jsrm-grain-reference.json'

const SHAPED_GRAINS = ['StarGrain', 'FinocylGrain', 'CSlotGrain', 'MoonBurnerGrain', 'EndBurnerGrain']

// Écart toléré, rapporté au maximum de la série (surface d'extrémité, volume, surface en combustion).
// Les grains analytiques (creux, rod and tube) sont identiques à Java au bit près.
function tolerances(grain) {
    if (!SHAPED_GRAINS.includes(grain.type)) {
        return { endSurface: 1e-12, volume: 1e-12, burningArea: 1e-12 }
    }
    // java.awt.geom.Area mesure mal la bande de 0,001 mm dont JSRM tire la surface en combustion. Le portage
    // mesure directement le front de combustion, qui colle à −dV/dr (voir plus bas) ; les écarts avec Java sont :
    // - C-slot à extrémités inhibées : Java sous-estime la surface jusqu'à 23 % en début de combustion ;
    // - étoile, finocyl : jusqu'à 7 % en fin de combustion (1,6 % du maximum) ;
    // - end burner avec trou : Java trouve une épaisseur de toile de 74,139 mm au lieu de √(24,5² + 70²) = 74,164 mm.
    if (grain.type === 'CSlotGrain' && grain.endSurface === 'INHIBITED') {
        return { endSurface: 1e-4, volume: 1e-4, burningArea: 0.15 }
    }
    if (grain.type === 'EndBurnerGrain' && grain.holeDiameter > 0) {
        return { endSurface: 5e-3, volume: 1e-3, burningArea: 5e-3 }
    }
    return { endSurface: 1e-4, volume: 1e-4, burningArea: 0.02 }
}

const label = grain => `${grain.type} ${JSON.stringify(grain)}`

describe('Géométrie des grains JSRM en JavaScript', () => {
    for (const testCase of reference) {
        const { grain } = testCase

        it(`est proche de Java : ${label(grain)}`, () => {
            const jsGrain = buildGrain(grain)
            if (grain.type === 'EndBurnerGrain' && grain.holeDiameter > 0) {
                const radius = (grain.outerDiameter - grain.holeDiameter) / 2
                const expected = Math.sqrt(radius * radius + Math.pow(grain.length - grain.holeDepth, 2))
                // la recherche dichotomique de JSRM s'arrête à moins de 0,01 mm
                expect(Math.abs(jsGrain.webThickness() - expected)).toBeLessThan(0.01)
            } else if (testCase.webThickness !== null) {
                expect(jsGrain.webThickness()).toBe(testCase.webThickness)
            }

            const tolerance = tolerances(grain)
            const series = ['endSurface', 'volume', 'burningArea']
            const max = series.map((_, k) => Math.max(...testCase.values.map(values => values[k + 1])))
            for (const [progression, ...expected] of testCase.values) {
                const actual = [
                    jsGrain.getGrainEndSurface(progression), jsGrain.getGrainVolume(progression), jsGrain.getBurningArea(progression)
                ]
                series.forEach((name, k) => {
                    const deviation = Math.abs(actual[k] - expected[k]) / max[k]
                    if (!(deviation <= tolerance[name])) {
                        expect.fail(`${name} à ${progression} : ${actual[k]} au lieu de ${expected[k]} (${deviation} du maximum)`)
                    }
                })
            }
        })

        if (grain.type !== 'HollowCylinderGrain') {
            it(`brûle sur une surface égale à −dV/dr : ${label(grain)}`, () => {
                const jsGrain = buildGrain(grain)
                const web = jsGrain.getXincp(1)
                const progressions = [0.05, 0.1, 0.25, 0.333, 0.5, 0.666, 0.75, 0.9, 0.95]
                const max = Math.max(...progressions.map(p => jsGrain.getBurningArea(p)))
                const epsilon = 1e-4
                for (const p of progressions) {
                    const dVdr = (jsGrain.getGrainVolume(p - epsilon) - jsGrain.getGrainVolume(p + epsilon)) / (2 * epsilon * web)
                    expect(Math.abs(dVdr - jsGrain.getBurningArea(p)) / max).toBeLessThan(2e-3)
                }
            })
        }
    }
})
