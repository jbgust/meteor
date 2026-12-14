// Construit un grain JSRM JavaScript à partir de sa description dans les fichiers de référence ({type, ...paramètres}).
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
    // les surfaces (EXPOSED, INHIBITED) sont les seuls paramètres textuels
    const values = Object.fromEntries(Object.entries(params)
        .map(([name, value]) => [name, typeof value === 'string' ? GrainSurface[value] : value]))
    return FACTORIES[type](values)
}
