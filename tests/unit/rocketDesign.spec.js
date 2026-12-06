import { describe, expect, it } from 'vitest'
import {
    buildRocketRequest,
    CONICAL,
    defaultRocket,
    motorFromComputation,
    noseConeRadius,
    OGIVE,
    PARABOLIC,
    pointsToSvgPath,
    rocketProfile,
    thrustCurve
} from '../../src/modules/rocketDesign.mjs'

const computation = {
    performanceResult: { motorDescription: 'H150', grainMass: '220' },
    motorParameters: [
        { x: 0, y: 0, kn: 45 },
        { x: 0.01, y: 210.5, kn: 46 },
        { x: 0.01, y: 211, kn: 46 },
        { x: 1.2, y: 150 },
        { x: 1.4, y: -0.2 }
    ]
}

describe('motorFromComputation', () => {
    it('returns null without computation', () => {
        expect(motorFromComputation(null, {})).toBeNull()
        expect(motorFromComputation({ motorParameters: [] }, {})).toBeNull()
    })

    it('proposes the motor from a SI computation', () => {
        const motor = motorFromComputation(computation, { chamberInnerDiameter: '25', chamberLength: '150', measureUnit: 'SI' })
        expect(motor).toMatchObject({ description: 'H150', propellantMassInGram: 220, diameter: 29, length: 175 })
        expect(motor.thrustCurve).toHaveLength(4)
    })

    it('converts an imperial computation', () => {
        const imperialComputation = { ...computation, performanceResult: { grainMass: '0.5' } }
        const motor = motorFromComputation(imperialComputation, { chamberInnerDiameter: 1, chamberLength: 6, measureUnit: 'IMPERIAL' })
        expect(motor.propellantMassInGram).toBeCloseTo(226.8, 1)
        expect(motor.diameter).toBeCloseTo(29.4, 1)
        expect(motor.length).toBeCloseTo(177.8, 1)
    })

    it('leaves the dimensions empty without motor configuration', () => {
        const motor = motorFromComputation(computation, null)
        expect(motor.diameter).toBeNull()
        expect(motor.length).toBeNull()
    })
})

describe('thrustCurve', () => {
    it('keeps increasing times and positive thrusts', () => {
        expect(thrustCurve(computation.motorParameters)).toEqual([
            { timeInSecond: 0, thrustInNewton: 0 },
            { timeInSecond: 0.01, thrustInNewton: 210.5 },
            { timeInSecond: 1.2, thrustInNewton: 150 },
            { timeInSecond: 1.4, thrustInNewton: 0 }
        ])
    })
})

describe('defaultRocket', () => {
    it('builds a rocket around the motor', () => {
        const rocket = defaultRocket({ diameter: 29, length: 175 })
        expect(rocket.bodyTube.diameter).toBeGreaterThan(29)
        expect(rocket.bodyTube.length).toBeGreaterThan(175)
        expect(rocket.motor).toMatchObject({ diameter: 29, length: 175 })
        expect(rocket.fins.rootChord + rocket.fins.distanceFromAftEnd).toBeLessThanOrEqual(rocket.bodyTube.length)
    })

    it('works without motor dimensions', () => {
        expect(defaultRocket(null).bodyTube.diameter).toBe(36)
    })
})

describe('buildRocketRequest', () => {
    it('converts the form values to numbers', () => {
        const form = defaultRocket({ diameter: 29, length: 175 })
        form.bodyTube.length = '600'
        form.masses[0].massInGram = '45.5'
        form.flight.parachuteDiameter = ''
        form.flight.ejectionDelayInSecond = '6'
        const request = buildRocketRequest(form, { propellantMassInGram: 220, thrustCurve: [{ timeInSecond: 0, thrustInNewton: 1 }] })

        expect(request.bodyTube.length).toBe(600)
        expect(request.noseCone.shape).toBe(OGIVE)
        expect(request.masses[0]).toMatchObject({ name: 'Recovery', massInGram: 45.5 })
        expect(request.flight.parachuteDiameter).toBeNull()
        expect(request.flight.ejectionDelayInSecond).toBe(6)
        expect(request.motor.propellantMassInGram).toBe(220)
        expect(request.motor.thrustCurve).toHaveLength(1)
    })
})

describe('noseConeRadius', () => {
    it.each([CONICAL, OGIVE, PARABOLIC])('%s goes from the tip to the body radius', shape => {
        expect(noseConeRadius(shape, 100, 20, 0)).toBeCloseTo(0, 9)
        expect(noseConeRadius(shape, 100, 20, 100)).toBeCloseTo(20, 9)
    })

    it('rounded shapes are wider than the cone', () => {
        expect(noseConeRadius(OGIVE, 100, 20, 50)).toBeGreaterThan(noseConeRadius(CONICAL, 100, 20, 50))
        expect(noseConeRadius(PARABOLIC, 100, 20, 50)).toBeCloseTo(15, 9)
    })
})

describe('rocketProfile', () => {
    const rocket = {
        noseCone: { shape: CONICAL, length: '100' },
        bodyTube: { length: 400, diameter: 40 },
        fins: { rootChord: 60, tipChord: 30, span: 40, sweepLength: 30, distanceFromAftEnd: 10 },
        motor: { length: 200, diameter: 29 }
    }

    it('returns null while a dimension is missing', () => {
        expect(rocketProfile(null)).toBeNull()
        expect(rocketProfile({ ...rocket, bodyTube: { length: 400, diameter: '' } })).toBeNull()
        expect(rocketProfile({ ...rocket, fins: { ...rocket.fins, span: -1 } })).toBeNull()
    })

    it('builds the side view', () => {
        const profile = rocketProfile(rocket)
        expect(profile.totalLength).toBe(500)
        expect(profile.maxHalfHeight).toBe(60)
        expect(profile.body).toEqual({ x: 100, y: -20, width: 400, height: 40 })
        expect(profile.fins[0]).toEqual([[430, 20], [460, 60], [490, 60], [490, 20]])
        expect(profile.fins[1][1]).toEqual([460, -60])
        expect(profile.motor).toEqual({ x: 300, y: -14.5, width: 200, height: 29 })
        expect(profile.nose[0]).toEqual([0, 0])
        expect(profile.nose).toHaveLength(82)
    })

    it('draws a SVG path', () => {
        expect(pointsToSvgPath([[0, 0], [1.234, 2], [3, -4]])).toBe('M0,0 L1.23,2 L3,-4 Z')
    })
})
