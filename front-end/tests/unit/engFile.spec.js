import { describe, expect, it } from 'vitest'
import { EngParseError, MAX_THRUST_POINTS, motorFromEng, parseEngFile } from '../../src/modules/engFile.mjs'
import { applyMotor, defaultRocket } from '../../src/modules/rocketDesign.mjs'

const H128 = `; AeroTech H128W
; from thrustcurve.org
H128W 29 194 6-10-14 0.0947 0.2059 AT
   0.011 165.0
   0.5 140.2
   1.36 0.0
;
`

describe('parseEngFile', () => {
    it('reads the header and the thrust curve of a motor', () => {
        const [motor] = parseEngFile(H128)
        expect(motor).toMatchObject({
            name: 'H128W',
            manufacturer: 'AT',
            diameter: 29,
            length: 194,
            delays: '6-10-14',
            propellantMassInGram: 94.7,
            totalMassInGram: 205.9
        })
    })

    it('starts the thrust curve at t = 0', () => {
        const [motor] = parseEngFile(H128)
        expect(motor.thrustCurve).toEqual([
            { timeInSecond: 0, thrustInNewton: 0 },
            { timeInSecond: 0.011, thrustInNewton: 165 },
            { timeInSecond: 0.5, thrustInNewton: 140.2 },
            { timeInSecond: 1.36, thrustInNewton: 0 }
        ])
    })

    it('keeps a curve that already starts at t = 0', () => {
        const [motor] = parseEngFile('F10 29 93 P 0.04 0.08 Apogee\n0 0\n1 10\n2 0\n')
        expect(motor.thrustCurve).toHaveLength(3)
    })

    it('reads Windows line endings, tabs, comments at the end of a line and a manufacturer with spaces', () => {
        const [motor] = parseEngFile('G80T\t29\t124\t4-7-10\t0.0625\t0.1247\tAero Tech ; comment\r\n0.1\t80 ; peak\r\n1.0\t0\r\n')
        expect(motor.manufacturer).toBe('Aero Tech')
        expect(motor.thrustCurve).toHaveLength(3)
    })

    it('reads several motors, separated by ";" or not', () => {
        const motors = parseEngFile(`${H128}F10 29 93 P 0.04 0.08 Apogee\n0 0\n1 10\n2 0\nG80T 29 124 7 0.0625 0.1247 AT\n0 0\n1 80\n1.2 0\n`)
        expect(motors.map(motor => motor.name)).toEqual(['H128W', 'F10', 'G80T'])
    })

    it.each([
        ['an empty file', ''],
        ['a file with comments only', '; nothing\n;\n'],
        ['an invalid header', 'H128W 29 abc 6 0.09 0.2 AT\n0 0\n1 10\n'],
        ['a header without manufacturer', 'H128W 29 194 6 0.09 0.2\n0 0\n1 10\n'],
        ['an invalid point', 'H128W 29 194 6 0.09 0.2 AT\n0 0\n1 x\n'],
        ['a negative thrust', 'H128W 29 194 6 0.09 0.2 AT\n0 0\n1 -10\n'],
        ['decreasing times', 'H128W 29 194 6 0.09 0.2 AT\n0 0\n1 10\n0.5 0\n'],
        ['a single point at t = 0', 'H128W 29 194 6 0.09 0.2 AT\n0 0\n']
    ])('rejects %s', (_, content) => {
        expect(() => parseEngFile(content)).toThrow(EngParseError)
    })

    it('gives the line of the error', () => {
        expect(() => parseEngFile('; c\nH128W 29 194 6 0.09 0.2 AT\n0 0\n1 x\n')).toThrow('line 4')
    })

    it('rejects a thrust curve longer than the backend limit', () => {
        const points = Array.from({ length: MAX_THRUST_POINTS }, (_, i) => `${(i + 1) / 1000} 10`).join('\n')
        expect(() => parseEngFile(`H128W 29 194 6 0.09 0.2 AT\n${points}\n`)).toThrow(EngParseError)
    })
})

describe('motorFromEng', () => {
    it('gives the motor of the rocket with its dry mass', () => {
        const motor = motorFromEng(parseEngFile(H128)[0])
        expect(motor).toMatchObject({
            description: 'AT H128W',
            motorId: null,
            diameter: 29,
            length: 194,
            propellantMassInGram: 94.7,
            dryMassInGram: 111.2
        })
        expect(motor.thrustCurve).toHaveLength(4)
    })

    it('ignores a total mass lower than the propellant mass', () => {
        const [engMotor] = parseEngFile('F10 29 93 P 0.04 0.03 Apogee\n0 0\n1 10\n')
        expect(motorFromEng(engMotor).dryMassInGram).toBeNull()
    })

    it('replaces the motor of the rocket, dry mass included', () => {
        const form = defaultRocket({ diameter: 38, length: 300 })
        applyMotor(form, motorFromEng(parseEngFile(H128)[0]))
        expect(form.motor).toMatchObject({ name: 'AT H128W', motorId: null, diameter: 29, length: 194, dryMassInGram: 111.2, propellantMassInGram: 94.7 })
    })

    it('proposes a rocket around the motor of the file', () => {
        const form = defaultRocket(motorFromEng(parseEngFile(H128)[0]))
        expect(form.motor.dryMassInGram).toBe(111.2)
        expect(form.motor.name).toBe('AT H128W')
    })
})
