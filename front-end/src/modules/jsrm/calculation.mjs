// Moteur de calcul ligne par ligne de JSRM (portage de calculation/LineCalculator, Calculator, CalculatorResults).
//
// Une formule est une expression exp4j qui peut utiliser :
//  - les résultats d'autres formules de la même ligne (ses dépendances),
//  - les résultats de la ligne précédente (suffixe _previous),
//  - des valeurs fournies pour chaque ligne (providers),
//  - des constantes.
// Une formule peut avoir une valeur initiale, utilisée à la première ligne à la place de son calcul.
import { InvalidResultError, LineCalculatorError } from './errors.mjs'
import { compileExpression } from './expression.mjs'

export const PREVIOUS_VARIABLE_SUFFIX = '_previous'

/**
 * Compile un ensemble de formules : { NOM: { expression, dependencies } }.
 * @returns {Object<string, {name: string, dependencies: string[], variableNames: Set<string>, evaluate: Function}>}
 */
export function compileFormulas(definitions, functions) {
    const formulas = {}
    for (const [name, { expression, dependencies = [] }] of Object.entries(definitions)) {
        const compiled = compileExpression(expression, functions)
        formulas[name] = { name, dependencies, variableNames: compiled.variableNames, evaluate: compiled.evaluate }
    }
    return formulas
}

/** Fournit une valeur par ligne à partir d'une liste de résultats (KnDependenciesResultsProvider, PerformanceResultProvider). */
export function listProvider(name, results) {
    return { name, getResult: lineNumber => results[lineNumber], size: results.length }
}

class LineCalculator {
    constructor(formulas, rootName, constants, initialValues, providers) {
        this.formulas = formulas
        this.root = formulas[rootName]
        this.constants = constants
        this.initialValues = new Map(initialValues)
        this.providers = providers
        this.previousLineResults = {}
    }

    compute(lineNumber) {
        this.currentLineResults = new Map()
        this.currentLineProvidedResult = {}
        for (const provider of this.providers) {
            this.currentLineProvidedResult[provider.name] = provider.getResult(lineNumber)
        }
        this.run(this.root, lineNumber)

        this.previousLineResults = {}
        for (const [name, value] of this.currentLineResults) {
            this.previousLineResults[name + PREVIOUS_VARIABLE_SUFFIX] = value
        }
        for (const [name, value] of Object.entries(this.currentLineProvidedResult)) {
            this.previousLineResults[name + PREVIOUS_VARIABLE_SUFFIX] = value
        }
        return this.currentLineResults
    }

    run(formula, lineNumber) {
        for (const dependency of formula.dependencies) {
            if (!this.currentLineResults.has(dependency)) {
                this.run(this.formulas[dependency], lineNumber)
            }
        }
        if (this.initialValues.has(formula.name)) {
            this.currentLineResults.set(formula.name, this.initialValues.get(formula.name))
            this.initialValues.delete(formula.name)
            return
        }

        const variables = { ...this.currentLineProvidedResult }
        for (const dependency of formula.dependencies) {
            variables[dependency] = this.currentLineResults.get(dependency)
        }
        for (const variableName of formula.variableNames) {
            if (Object.hasOwn(this.previousLineResults, variableName)) {
                variables[variableName] = this.previousLineResults[variableName]
            }
        }
        Object.assign(variables, this.constants)

        try {
            const result = formula.evaluate(variables)
            if (Number.isNaN(result)) {
                throw new InvalidResultError('The result is not a number')
            }
            this.currentLineResults.set(formula.name, result)
        } catch (error) {
            const variablesUsed = Object.fromEntries(
                [...formula.variableNames].filter(name => name in variables).map(name => [name, variables[name]]))
            throw new LineCalculatorError(formula.name, lineNumber, variablesUsed, error)
        }
    }
}

/**
 * Calcule la formule racine (et ses dépendances) pour les lignes [fromLine, toLine[.
 *
 * @param {Object} options
 * @param {Object} options.formulas formules compilées (compileFormulas)
 * @param {string} options.root nom de la formule racine
 * @param {Object<string, number>} [options.constants]
 * @param {Map<string, number>} [options.initialValues]
 * @param {{name: string, getResult: function(number): number}[]} [options.providers]
 * @param {string[]} [options.resultsToSave] par défaut, la formule racine
 * @returns {Object<string, number[]>} résultats sauvegardés, par nom de formule
 */
export function calculate({ formulas, root, constants = {}, initialValues = new Map(), providers = [], resultsToSave = [root] },
    fromLine, toLine) {
    const results = Object.fromEntries(resultsToSave.map(name => [name, []]))
    const lineCalculator = new LineCalculator(formulas, root, constants, initialValues, providers)
    for (let line = fromLine; line < toLine; line++) {
        for (const [name, value] of lineCalculator.compute(line)) {
            results[name]?.push(value)
        }
    }
    return results
}

/** Somme d'un DoubleStream Java (sommation compensée de Kahan), pour retrouver les mêmes arrondis que JSRM. */
export function javaSum(values) {
    let sum = 0
    let compensation = 0
    let simpleSum = 0
    for (const value of values) {
        const corrected = value - compensation
        const velvel = sum + corrected
        compensation = (velvel - sum) - corrected
        sum = velvel
        simpleSum += value
    }
    const result = sum - compensation
    if (Number.isNaN(result) && !Number.isFinite(simpleSum) && !Number.isNaN(simpleSum)) {
        return simpleSum
    }
    return result
}

export function javaAverage(values) {
    return javaSum(values) / values.length
}
