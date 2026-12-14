// Calcul des performances (portage de infra/performance/PerformanceCalculation, PerformanceFormulas
// et MachSpeedAtNozzleExitSolver). Les expressions sont recopiées à l'identique depuis JSRM.
import { calculate, compileFormulas, javaAverage, listProvider } from './calculation.mjs'
import { compileExpression } from './expression.mjs'

const PERFORMANCE_FORMULAS = {
    CHAMBER_PRESSURE_PA: { expression: 'chamberPressureMPA * 1000000' },
    NOZZLE_EXPANSION_RATIO: { expression: 'aexit/throatArea' },
    NOZZLE_EXIT_PRESSURE: {
        expression: 'NozzleExitPressure(CHAMBER_PRESSURE_PA, k2ph, MACH_SPEED_AT_NOZZLE_EXIT, patm)',
        dependencies: ['MACH_SPEED_AT_NOZZLE_EXIT', 'CHAMBER_PRESSURE_PA']
    },
    SAFE_CHAMMBER_PRESSURE: {
        expression: 'SafeMinValue(CHAMBER_PRESSURE_PA, patm*1000000, patm*1000000+1000)',
        dependencies: ['CHAMBER_PRESSURE_PA']
    },
    OPTIMUM_NOZZLE_EXPANSION_RATIO: {
        expression: '1/(((k2ph+1)/2)^(1/(k2ph-1))*(patm*1000000/SAFE_CHAMMBER_PRESSURE)^(1/k2ph) * '
            + 'sqrt((k2ph+1)/(k2ph-1)*(1-(patm*1000000/SAFE_CHAMMBER_PRESSURE)^((k2ph-1)/k2ph))))',
        dependencies: ['SAFE_CHAMMBER_PRESSURE']
    },
    DELIVERED_THRUST_COEFFICIENT: {
        expression: 'etanoz * '
            + 'sqrt(2*k2ph^2/(k2ph-1)*(2/(k2ph+1))^((k2ph+1)/(k2ph-1)) * '
            + '(1-(NOZZLE_EXIT_PRESSURE / SAFE_CHAMMBER_PRESSURE)^((k2ph-1)/k2ph)))+(NOZZLE_EXIT_PRESSURE - patm * 1000000) '
            + '/ SAFE_CHAMMBER_PRESSURE * NOZZLE_EXPANSION_RATIO',
        dependencies: ['NOZZLE_EXPANSION_RATIO', 'NOZZLE_EXIT_PRESSURE', 'SAFE_CHAMMBER_PRESSURE']
    },
    THRUST: {
        expression: 'DELIVERED_THRUST_COEFFICIENT * nozzleCriticalPassageArea * CHAMBER_PRESSURE_PA',
        dependencies: ['DELIVERED_THRUST_COEFFICIENT', 'CHAMBER_PRESSURE_PA']
    },
    DELIVERED_IMPULSE: {
        expression: '(THRUST + THRUST_previous) / 2 * (timeSinceBurnStart - timeSinceBurnStart_previous)',
        dependencies: ['THRUST']
    },
    MACH_SPEED_AT_NOZZLE_EXIT: { expression: 'MACH_SPEED_AT_NOZZLE_EXIT_previous - 1 / 834 * (me - mef)' }
}

const MIN_MACH_EXIT_SPEED = 0.2
const MAX_MACH_EXIT_SPEED = 10.0
const SOLVER_PRECISION = 0.0001
const MAX_DICHOTOMIC_LOOP = 100

const MACH_EXPRESSION = compileExpression('nozzleExpansionRation-1/me*((1+(k-1)/2*me^2)/(1+(k-1)/2))^((k+1)/2/(k-1))')

/** Nombre de Mach en sortie de tuyère pour un rapport de détente donné (MachSpeedAtNozzleExitSolver). */
export function solveMachSpeedAtNozzleExit(k, nozzleExpansionRation) {
    const evaluate = me => MACH_EXPRESSION.evaluate({ k, nozzleExpansionRation, me })

    const slowSolver = () => {
        if (nozzleExpansionRation === 1) {
            return 1
        }
        let best = null
        let bestValue = Infinity
        for (let me = 0.5; me < 10; me += 0.0001) {
            const value = Math.abs(evaluate(me))
            // Stream.min garde le premier minimum rencontré ; NaN est plus grand que tout pour Double.compare
            if (best === null || value < bestValue || (Number.isNaN(bestValue) && !Number.isNaN(value))) {
                best = me
                bestValue = value
            }
        }
        return best
    }

    const dichotomicSolver = () => {
        let lower = MIN_MACH_EXIT_SPEED
        let upper = MAX_MACH_EXIT_SPEED
        for (let iteration = 0; iteration <= MAX_DICHOTOMIC_LOOP; iteration++) {
            const me = lower + (upper - lower) / 2
            const result = evaluate(me)
            if (result >= -SOLVER_PRECISION && result <= SOLVER_PRECISION) {
                return me
            } else if (result < 0) {
                upper = me
            } else {
                lower = me
            }
        }
        return null
    }

    if (nozzleExpansionRation < 2) {
        return slowSolver()
    }
    return dichotomicSolver() ?? slowSolver()
}

/**
 * @param {Object} motor createSolidRocketMotor
 * @param {Object} config createConfig
 * @param {Object<string, number>} baseConstants constantes, avec atfinal
 * @param {Object} pressure résultat de computeChamberPressure
 * @param {Object} functions formulaFunctions(propellant)
 */
export function computePerformance(motor, config, baseConstants, pressure, functions) {
    const constants = { ...baseConstants }
    const formulas = compileFormulas(PERFORMANCE_FORMULAS, functions)
    const lastLine = config.lastCalculationLine
    const initialValues = new Map([
        ['OPTIMUM_NOZZLE_EXPANSION_RATIO', 1.0],
        ['DELIVERED_THRUST_COEFFICIENT', constants.etanoz],
        ['THRUST', 0.0],
        ['DELIVERED_IMPULSE', 0.0]
    ])
    const chamberPressureProvider = listProvider('chamberPressureMPA', pressure.chamberPressureMPA)
    const timeProvider = listProvider('timeSinceBurnStart', pressure.timeSinceBurnStart)

    const optimalNozzleExpansionRatio = javaAverage(calculate({
        formulas,
        root: 'OPTIMUM_NOZZLE_EXPANSION_RATIO',
        constants: { ...constants },
        initialValues,
        providers: [chamberPressureProvider]
    }, 0, lastLine).OPTIMUM_NOZZLE_EXPANSION_RATIO)

    // vitesse d'éjection en début et en fin de combustion
    const initialNozzleExpansionRatio = config.optimalNozzleDesign ? optimalNozzleExpansionRatio : config.nozzleExpansionRatio
    const nozzleExitArea = constants.at * initialNozzleExpansionRatio
    const k = motor.propellantGrain.propellant.k
    constants.aexit = nozzleExitArea
    constants.me = solveMachSpeedAtNozzleExit(k, initialNozzleExpansionRatio)
    constants.mef = solveMachSpeedAtNozzleExit(k, nozzleExitArea / constants.atfinal)
    initialValues.set('MACH_SPEED_AT_NOZZLE_EXIT', constants.me)

    const results = calculate({
        formulas,
        root: 'DELIVERED_IMPULSE',
        constants: { ...constants },
        initialValues,
        providers: [
            chamberPressureProvider,
            listProvider('throatArea', pressure.throatArea),
            listProvider('nozzleCriticalPassageArea', pressure.nozzleCriticalPassageArea),
            timeProvider
        ],
        resultsToSave: ['THRUST', 'DELIVERED_IMPULSE']
    }, 0, lastLine)

    // dernière ligne : poussée nulle
    results.THRUST.push(0.0)
    results.DELIVERED_IMPULSE.push(formulas.DELIVERED_IMPULSE.evaluate({
        THRUST: 0.0,
        THRUST_previous: results.THRUST[lastLine - 1],
        timeSinceBurnStart: timeProvider.getResult(lastLine),
        timeSinceBurnStart_previous: timeProvider.getResult(lastLine - 1)
    }))

    return {
        thrust: results.THRUST,
        deliveredImpulse: results.DELIVERED_IMPULSE,
        optimalNozzleExpansionRatio,
        initialNozzleExitSpeedInMach: constants.me,
        finalNozzleExitSpeedInMach: constants.mef,
        optimalNozzleExitDiameterInMillimeter: Math.sqrt(optimalNozzleExpansionRatio) * motor.throatDiameterInMillimeter,
        nozzleExitDiameterInMillimeter: Math.sqrt(4 * constants.aexit / Math.PI)
    }
}
