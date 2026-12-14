// Calcul de la pression dans la chambre (portage de infra/pressure/ChamberPressureCalculation,
// PressureFormulas, PostBurnPressureFormulas et IncrementTimeBurstSolver).
// Les expressions sont recopiées à l'identique depuis JSRM.
import { LOW_KN_MASS_STORAGE_RATE } from './functions.mjs'
import { calculate, compileFormulas, listProvider } from './calculation.mjs'
import { compileExpression } from './expression.mjs'

export const PMAXPERC = 0.02

const PROGRESSION = 'progression'
const END_GRAIN_SURFACE = 'endGrainSurface'
const GRAIN_VOLUME = 'grainVolume'
const BURNING_SURFACE = 'burningSurface'

const PRESSURE_FORMULAS = {
    THROAT_AREA: { expression: `CircleArea(dto+erate*${PROGRESSION})` },
    NOZZLE_CRITICAL_PASSAGE_AREA: { expression: 'THROAT_AREA / 1000^2', dependencies: ['THROAT_AREA'] },
    EROSIVE_BURN_FACTOR: {
        expression: `ErosiveBurnFactor((CircleArea(dc)-${END_GRAIN_SURFACE})/THROAT_AREA, gstar)`,
        dependencies: ['THROAT_AREA']
    },
    TEMPORARY_CHAMBER_PRESSURE: { expression: 'CHAMBER_PRESSURE_MPA_previous' },
    PROPELLANT_BURN_RATE: {
        expression: '(1 + kv * EROSIVE_BURN_FACTOR) * BurnRateCharacteristic(propellantId, TEMPORARY_CHAMBER_PRESSURE)',
        dependencies: ['EROSIVE_BURN_FACTOR', 'TEMPORARY_CHAMBER_PRESSURE']
    },
    TIME_SINCE_BURN_STARTS: {
        expression: 'xincp / PROPELLANT_BURN_RATE + TIME_SINCE_BURN_STARTS_previous',
        dependencies: ['PROPELLANT_BURN_RATE']
    },
    GRAIN_MASS: { expression: `GrainMass(rhopgrain, ${GRAIN_VOLUME})` },
    MASS_GENERATION_RATE: {
        expression: `(GrainMass(rhopgrain, ${GRAIN_VOLUME}_previous)-GRAIN_MASS) / (TIME_SINCE_BURN_STARTS-TIME_SINCE_BURN_STARTS_previous)`,
        dependencies: ['TIME_SINCE_BURN_STARTS', 'GRAIN_MASS']
    },
    NOZZLE_MASS_FLOW_RATE: {
        expression: 'NozzleMassFlowRate(pbd, MASS_GENERATION_RATE, CHAMBER_PRESSURE_MPA_previous, AI)',
        dependencies: ['MASS_GENERATION_RATE', 'AI']
    },
    MASS_STORAGE_RATE: {
        expression: 'lowKn(MASS_GENERATION_RATE - NOZZLE_MASS_FLOW_RATE, safeKN)',
        dependencies: ['MASS_GENERATION_RATE', 'NOZZLE_MASS_FLOW_RATE']
    },
    MASS_COMBUSTION_PRODUCTS: {
        expression: 'MASS_STORAGE_RATE * (TIME_SINCE_BURN_STARTS-TIME_SINCE_BURN_STARTS_previous) + MASS_COMBUSTION_PRODUCTS_previous',
        dependencies: ['MASS_STORAGE_RATE', 'TIME_SINCE_BURN_STARTS']
    },
    DENSITY_COMBUSTION_PRODUCTS: {
        expression: `MASS_COMBUSTION_PRODUCTS / FreeVolumeInChamber(vc, ${GRAIN_VOLUME})`,
        dependencies: ['MASS_COMBUSTION_PRODUCTS']
    },
    CHAMBER_PRESSURE_MPA: {
        expression: '(DENSITY_COMBUSTION_PRODUCTS * rat * to + patm * 1000000) / 1000000',
        dependencies: ['DENSITY_COMBUSTION_PRODUCTS']
    },
    ABSOLUTE_CHAMBER_PRESSURE: { expression: 'CHAMBER_PRESSURE_MPA - patm', dependencies: ['CHAMBER_PRESSURE_MPA'] },
    ABSOLUTE_CHAMBER_PRESSURE_PSIG: {
        expression: 'ABSOLUTE_CHAMBER_PRESSURE * 1000000 / 6895',
        dependencies: ['ABSOLUTE_CHAMBER_PRESSURE']
    },
    AI: {
        expression: '(TEMPORARY_CHAMBER_PRESSURE - patm) * 1000000 * NOZZLE_CRITICAL_PASSAGE_AREA / sqrt(rat*to) * sqrt(k) * (2/(k+1))^((k+1)/2/(k-1))',
        dependencies: ['TEMPORARY_CHAMBER_PRESSURE', 'NOZZLE_CRITICAL_PASSAGE_AREA']
    },
    KN: { expression: `${BURNING_SURFACE} / throatArea` }
}

const POST_BURN_PRESSURE_FORMULAS = {
    POST_BURN_TIME_SINCE_BURN_STARTS: { expression: 'POST_BURN_TIME_SINCE_BURN_STARTS_previous + tbinc' },
    POST_BURN_CHAMBER_PRESSURE_MPA: {
        expression: 'pbout*exp(-rat*to*astarf*(POST_BURN_TIME_SINCE_BURN_STARTS-tbout)/vc*1000000000/cstar)',
        dependencies: ['POST_BURN_TIME_SINCE_BURN_STARTS']
    },
    POST_BURN_ABSOLUTE_CHAMBER_PRESSURE: {
        expression: 'POST_BURN_CHAMBER_PRESSURE_MPA-patm',
        dependencies: ['POST_BURN_CHAMBER_PRESSURE_MPA']
    },
    POST_BURN_ABSOLUTE_CHAMBER_PRESSURE_PSIG: {
        expression: 'POST_BURN_ABSOLUTE_CHAMBER_PRESSURE*1000000/6895',
        dependencies: ['POST_BURN_ABSOLUTE_CHAMBER_PRESSURE']
    }
}

const TBINC_EXPRESSION = compileExpression(
    '(vc log(expectedPfinal / pbout)) / (-rat * to * astarf * nbLine * (1000000000/cstar))')

/** Avancement de la combustion (0 à 1) pour une ligne (AbstractGrainResultProvider.getProgression). */
function progression(lineNumber, numberLineDuringBurnCalculation) {
    return lineNumber / (numberLineDuringBurnCalculation - 1)
}

function grainProvider(name, numberLines, valueAt) {
    return { name, getResult: lineNumber => valueAt(progression(lineNumber, numberLines)) }
}

const repeat = (count, value) => Array.from({ length: count }, () => value)
const last = list => list[list.length - 1]

/**
 * @param {Object} motor createSolidRocketMotor
 * @param {Object} config createConfig
 * @param {Object<string, number>} constants constantes extraites ; complétées ici avec tbout, pbout, astarf, expectedPfinal, tbinc
 * @param {Object} functions formulaFunctions(propellant)
 */
export function computeChamberPressure(motor, config, constants, functions) {
    const grain = motor.propellantGrain.grainConfiguration
    const burnLines = config.numberLineDuringBurnCalculation
    const postBurnLines = config.numberLineDuringPostBurnCalculation
    const pressureFormulas = compileFormulas(PRESSURE_FORMULAS, functions)

    const pressureResults = calculate({
        formulas: pressureFormulas,
        root: 'ABSOLUTE_CHAMBER_PRESSURE_PSIG',
        constants: { ...constants },
        initialValues: new Map([
            ['TEMPORARY_CHAMBER_PRESSURE', config.ambiantPressureInMPa],
            ['TIME_SINCE_BURN_STARTS', 0],
            ['MASS_GENERATION_RATE', 0],
            ['NOZZLE_MASS_FLOW_RATE', 0],
            ['MASS_STORAGE_RATE', 0],
            ['MASS_COMBUSTION_PRODUCTS', 0],
            ['DENSITY_COMBUSTION_PRODUCTS', 0]
        ]),
        resultsToSave: ['THROAT_AREA', 'NOZZLE_CRITICAL_PASSAGE_AREA', 'TIME_SINCE_BURN_STARTS', 'CHAMBER_PRESSURE_MPA',
            'ABSOLUTE_CHAMBER_PRESSURE', 'ABSOLUTE_CHAMBER_PRESSURE_PSIG', 'NOZZLE_MASS_FLOW_RATE', 'GRAIN_MASS', 'MASS_STORAGE_RATE'],
        providers: [
            grainProvider(PROGRESSION, burnLines, value => value),
            grainProvider(END_GRAIN_SURFACE, burnLines, grain.getGrainEndSurface),
            grainProvider(GRAIN_VOLUME, burnLines, grain.getGrainVolume)
        ]
    }, 0, burnLines)

    const knResults = calculate({
        formulas: pressureFormulas,
        root: 'KN',
        constants: { ...constants },
        providers: [
            grainProvider(BURNING_SURFACE, burnLines, grain.getBurningArea),
            listProvider('throatArea', pressureResults.THROAT_AREA)
        ]
    }, 0, burnLines)

    // nouvelles constantes issues de la phase de combustion
    const lastLine = burnLines - 1
    constants.tbout = pressureResults.TIME_SINCE_BURN_STARTS[lastLine]
    constants.pbout = pressureResults.CHAMBER_PRESSURE_MPA[lastLine]
    constants.astarf = pressureResults.NOZZLE_CRITICAL_PASSAGE_AREA[lastLine]
    constants.expectedPfinal = 2 * constants.patm + PMAXPERC / 100 * Math.max(...pressureResults.ABSOLUTE_CHAMBER_PRESSURE)
    constants.tbinc = TBINC_EXPRESSION.evaluate({ ...constants, nbLine: postBurnLines })

    const postBurnResults = calculate({
        formulas: compileFormulas(POST_BURN_PRESSURE_FORMULAS, functions),
        root: 'POST_BURN_ABSOLUTE_CHAMBER_PRESSURE_PSIG',
        constants: { ...constants },
        initialValues: new Map([['POST_BURN_TIME_SINCE_BURN_STARTS', constants.tbout + constants.tbinc]]),
        resultsToSave: Object.keys(POST_BURN_PRESSURE_FORMULAS)
    }, 0, postBurnLines)

    const tail = postBurnLines + 1
    const lastMassFlowRate = last(pressureResults.NOZZLE_MASS_FLOW_RATE)
    const massFlowIncrement = lastMassFlowRate / tail

    const timeSinceBurnStart = [...pressureResults.TIME_SINCE_BURN_STARTS, ...postBurnResults.POST_BURN_TIME_SINCE_BURN_STARTS]
    timeSinceBurnStart.push(constants.tbinc + last(timeSinceBurnStart))

    const lowKNCorrection = constants.safeKN === 1
        ? pressureResults.MASS_STORAGE_RATE.filter(value => value === LOW_KN_MASS_STORAGE_RATE).length
        : 0

    return {
        throatArea: [...pressureResults.THROAT_AREA, ...repeat(tail, pressureResults.THROAT_AREA[lastLine])],
        nozzleCriticalPassageArea: [...pressureResults.NOZZLE_CRITICAL_PASSAGE_AREA,
            ...repeat(tail, pressureResults.NOZZLE_CRITICAL_PASSAGE_AREA[lastLine])],
        timeSinceBurnStart,
        chamberPressureMPA: [...pressureResults.CHAMBER_PRESSURE_MPA, ...postBurnResults.POST_BURN_CHAMBER_PRESSURE_MPA, 0],
        absoluteChamberPressure: [...pressureResults.ABSOLUTE_CHAMBER_PRESSURE,
            ...postBurnResults.POST_BURN_ABSOLUTE_CHAMBER_PRESSURE, 0],
        absoluteChamberPressurePSIG: [...pressureResults.ABSOLUTE_CHAMBER_PRESSURE_PSIG,
            ...postBurnResults.POST_BURN_ABSOLUTE_CHAMBER_PRESSURE_PSIG, 0],
        kn: [...knResults.KN, ...repeat(tail, 0)],
        massFlowRate: [...pressureResults.NOZZLE_MASS_FLOW_RATE,
            ...Array.from({ length: tail }, (_, i) => lastMassFlowRate - (massFlowIncrement * (i + 1)))],
        grainMass: [...pressureResults.GRAIN_MASS, ...repeat(tail, 0)],
        lowKNCorrection
    }
}
