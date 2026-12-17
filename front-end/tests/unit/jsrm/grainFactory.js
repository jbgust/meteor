// Builds a JavaScript JSRM grain from its description in the reference files ({type, ...parameters}).
import {
    createCSlotGrain, createEndBurnerGrain, createFinocylGrain, createHollowCylinderGrain, createMoonBurnerGrain,
    createRodAndTubeGrain, createStarGrain, GrainSurface
} from '../../../src/modules/jsrm/index.mjs'

const FACTORIES = {
    HollowCylinderGrain: createHollowCylinderGrain,
    StarGrain: createStarGrain,
    FinocylGrain: createFinocylGrain,
    CSlotGrain: createCSlotGrain,
    MoonBurnerGrain: createMoonBurnerGrain,
    RodAndTubeGrain: createRodAndTubeGrain,
    EndBurnerGrain: createEndBurnerGrain
}

export function buildGrain({ type, ...params }) {
    // the surfaces (EXPOSED, INHIBITED) are the only text parameters
    const values = Object.fromEntries(Object.entries(params)
        .map(([name, value]) => [name, typeof value === 'string' ? GrainSurface[value] : value]))
    return FACTORIES[type](values)
}
