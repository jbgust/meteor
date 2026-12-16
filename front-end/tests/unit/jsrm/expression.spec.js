import { describe, expect, it } from 'vitest'
import { compileExpression, ExpressionError } from '../../../src/modules/jsrm/expression.mjs'

const evaluate = (source, variables = {}, functions = {}) => compileExpression(source, functions).evaluate(variables)

describe('compileExpression (sémantique exp4j)', () => {
    it('respecte les priorités des opérateurs', () => {
        expect(evaluate('1 + 2 * 3')).toBe(7)
        expect(evaluate('(1 + 2) * 3')).toBe(9)
        expect(evaluate('10 - 4 - 3')).toBe(3)
        expect(evaluate('12 / 3 / 2')).toBe(2)
        expect(evaluate('7 % 4')).toBe(3)
        expect(evaluate('THROAT_AREA / 1000^2', { THROAT_AREA: 2e6 })).toBe(2)
    })

    it('rend ^ prioritaire sur le moins unaire et associatif à droite', () => {
        expect(evaluate('-2^2')).toBe(-4)
        expect(evaluate('2^-1')).toBe(0.5)
        expect(evaluate('2^3^2')).toBe(512)
        expect(evaluate('-a*b', { a: 2, b: 3 })).toBe(-6)
        expect(evaluate('a*-b', { a: 2, b: 3 })).toBe(-6)
    })

    it('gère la multiplication implicite', () => {
        expect(evaluate('vc log(x)', { vc: 2, x: Math.E })).toBe(2)
        expect(evaluate('2x', { x: 4 })).toBe(8)
        expect(evaluate('(1+1)(2+1)')).toBe(6)
    })

    it('lit les nombres décimaux et en notation scientifique', () => {
        expect(evaluate('0.5 + .25 + 1e-3 + 2E2')).toBe(200.751)
    })

    it('appelle les fonctions prédéfinies et personnalisées', () => {
        expect(evaluate('sqrt(16) + exp(0) + abs(-2)')).toBe(7)
        expect(evaluate('Add(a, 2 * b)', { a: 1, b: 2 }, { Add: (x, y) => x + y })).toBe(5)
        expect(evaluate('pi')).toBe(Math.PI)
    })

    it('liste les variables utilisées', () => {
        expect([...compileExpression('a + Fn(b, c_previous) * pi', { Fn: () => 0 }).variableNames])
            .toEqual(['a', 'b', 'c_previous'])
    })

    it('lève une erreur comme exp4j', () => {
        expect(() => evaluate('1 / x', { x: 0 })).toThrow('Division by zero!')
        expect(() => evaluate('1 % 0')).toThrow(ExpressionError)
        expect(() => evaluate('a + 1')).toThrow("No value has been set for the setVariable 'a'.")
        expect(() => evaluate('unknown(1)')).toThrow(ExpressionError)
        expect(() => evaluate('(1 + 2')).toThrow(ExpressionError)
        expect(() => evaluate('1 + $')).toThrow(ExpressionError)
    })

    it('ne lève pas d’erreur sur une division flottante qui donne l’infini', () => {
        expect(evaluate('1 / x', { x: 1e-320 })).toBe(Infinity)
    })
})
