// Évaluateur d'expressions compatible avec exp4j 0.4.8, utilisé par JSRM pour décrire ses formules.
// Les formules sont recopiées telles quelles depuis JSRM : on reproduit donc la sémantique d'exp4j
// (priorité des opérateurs, multiplication implicite, division par zéro en erreur).
//
// Priorités exp4j : + - (500) < * / % et multiplication implicite (1000) < moins unaire (5000) < ^ (10000).
// ^ est associatif à droite : -a^b = -(a^b), a^-b = a^(-b), a^b^c = a^(b^c).

const BUILTIN_FUNCTIONS = {
    sqrt: Math.sqrt,
    log: Math.log,
    log10: Math.log10,
    log2: Math.log2,
    log1p: Math.log1p,
    exp: Math.exp,
    expm1: Math.expm1,
    abs: Math.abs,
    cbrt: Math.cbrt,
    floor: Math.floor,
    ceil: Math.ceil,
    signum: Math.sign,
    sin: Math.sin,
    cos: Math.cos,
    tan: Math.tan,
    asin: Math.asin,
    acos: Math.acos,
    atan: Math.atan,
    sinh: Math.sinh,
    cosh: Math.cosh,
    tanh: Math.tanh
}

const BUILTIN_CONSTANTS = {
    pi: Math.PI,
    π: Math.PI,
    e: Math.E
}

export class ExpressionError extends Error {}

function divide(a, b) {
    if (b === 0) {
        throw new ExpressionError('Division by zero!')
    }
    return a / b
}

function modulo(a, b) {
    if (b === 0) {
        throw new ExpressionError('Division by zero!')
    }
    return a % b
}

function tokenize(source) {
    const tokens = []
    let i = 0
    while (i < source.length) {
        const c = source[i]
        if (/\s/.test(c)) {
            i++
        } else if (/[0-9.]/.test(c)) {
            const match = /^(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?/.exec(source.slice(i))
            tokens.push({ type: 'number', value: Number(match[0]) })
            i += match[0].length
        } else if (/[A-Za-z_π]/.test(c)) {
            const match = /^[A-Za-z_π][A-Za-z0-9_]*/.exec(source.slice(i))
            tokens.push({ type: 'name', value: match[0] })
            i += match[0].length
        } else if ('+-*/%^(),'.includes(c)) {
            tokens.push({ type: c })
            i++
        } else {
            throw new ExpressionError(`Unexpected character '${c}' in expression: ${source}`)
        }
    }
    return tokens
}

/**
 * Compile une expression exp4j en fonction JavaScript.
 *
 * @param {string} source expression, par exemple "CircleArea(dto+erate*progression)"
 * @param {Object<string, Function>} functions fonctions personnalisées (nom → fonction)
 * @returns {{source: string, variableNames: Set<string>, evaluate: function(Object<string, number>): number}}
 */
export function compileExpression(source, functions = {}) {
    const tokens = tokenize(source)
    const variableNames = new Set()
    let position = 0

    const peek = () => tokens[position]
    const next = () => tokens[position++]
    const expect = type => {
        const token = next()
        if (!token || token.type !== type) {
            throw new ExpressionError(`Expected '${type}' in expression: ${source}`)
        }
        return token
    }
    const startsOperand = token => token && (token.type === 'number' || token.type === 'name' || token.type === '(')

    function parseExpression() {
        let left = parseTerm()
        while (peek() && (peek().type === '+' || peek().type === '-')) {
            const operator = next().type
            const l = left
            const r = parseTerm()
            left = operator === '+' ? vars => l(vars) + r(vars) : vars => l(vars) - r(vars)
        }
        return left
    }

    function parseTerm() {
        let left = parseUnary()
        for (;;) {
            const token = peek()
            const l = left
            if (token && (token.type === '*' || token.type === '/' || token.type === '%')) {
                next()
                const r = parseUnary()
                if (token.type === '*') {
                    left = vars => l(vars) * r(vars)
                } else if (token.type === '/') {
                    left = vars => divide(l(vars), r(vars))
                } else {
                    left = vars => modulo(l(vars), r(vars))
                }
            } else if (startsOperand(token)) {
                // multiplication implicite d'exp4j, par exemple "vc log(x)" ou "2x"
                const r = parseUnary()
                left = vars => l(vars) * r(vars)
            } else {
                return left
            }
        }
    }

    function parseUnary() {
        const token = peek()
        if (token && token.type === '-') {
            next()
            const operand = parseUnary()
            return vars => -operand(vars)
        }
        if (token && token.type === '+') {
            next()
            return parseUnary()
        }
        return parsePower()
    }

    function parsePower() {
        const base = parsePrimary()
        if (peek() && peek().type === '^') {
            next()
            const exponent = parseUnary()
            return vars => Math.pow(base(vars), exponent(vars))
        }
        return base
    }

    function parsePrimary() {
        const token = next()
        if (!token) {
            throw new ExpressionError(`Unexpected end of expression: ${source}`)
        }
        if (token.type === 'number') {
            const value = token.value
            return () => value
        }
        if (token.type === '(') {
            const inner = parseExpression()
            expect(')')
            return inner
        }
        if (token.type === 'name') {
            const name = token.value
            if (peek() && peek().type === '(') {
                return parseFunctionCall(name)
            }
            if (Object.hasOwn(BUILTIN_CONSTANTS, name)) {
                const value = BUILTIN_CONSTANTS[name]
                return () => value
            }
            variableNames.add(name)
            return vars => {
                const value = vars[name]
                if (value === undefined || value === null) {
                    throw new ExpressionError(`No value has been set for the setVariable '${name}'.`)
                }
                return value
            }
        }
        throw new ExpressionError(`Unexpected token '${token.type}' in expression: ${source}`)
    }

    function parseFunctionCall(name) {
        const fn = Object.hasOwn(functions, name) ? functions[name] : BUILTIN_FUNCTIONS[name]
        if (!fn) {
            throw new ExpressionError(`Unknown function '${name}' in expression: ${source}`)
        }
        expect('(')
        const args = [parseExpression()]
        while (peek() && peek().type === ',') {
            next()
            args.push(parseExpression())
        }
        expect(')')
        return vars => fn(...args.map(arg => arg(vars)))
    }

    const root = parseExpression()
    if (position !== tokens.length) {
        throw new ExpressionError(`Unexpected token in expression: ${source}`)
    }
    return { source, variableNames, evaluate: root }
}
