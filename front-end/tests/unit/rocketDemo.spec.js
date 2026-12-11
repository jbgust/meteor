import { describe, expect, it } from 'vitest'
import { demoRocket, demoRocketName, demoRocketResult } from '../../src/modules/dataRocketDemo.mjs'
import { buildRocketRequest, DEPLOYMENT_APOGEE, formFromSavedRocket, hasMotor, massBreakdown, rocketProfile } from '../../src/modules/rocketDesign.mjs'

describe('Rocket design demo', () => {
    const form = formFromSavedRocket(demoRocket)

    it('is Horizon with the METEOR V3 F54 motor of the OpenRocket qualification', () => {
        expect(demoRocketName).toBe('Horizon')
        expect(form.motor).toMatchObject({ length: 155, diameter: 32, dryMassInGram: 93, propellantMassInGram: 62 })
        expect(hasMotor(form)).toBe(true)
    })

    it('deploys the parachute with an altimeter, 3 s after apogee', () => {
        expect(buildRocketRequest(form).flight).toMatchObject({ deploymentEvent: DEPLOYMENT_APOGEE, ejectionDelayInSecond: 3 })
    })

    it('has no link to a saved motor: the demo is public', () => {
        expect(form.motor.motorId).toBeNull()
    })

    it('result was computed for this rocket', () => {
        const masses = massBreakdown(form)
        expect(demoRocketResult.stability.liftoffMassInGram).toBeCloseTo(masses.liftoff, 1)
        expect(demoRocketResult.stability.burnoutMassInGram).toBeCloseTo(masses.burnout, 1)
        expect(demoRocketResult.stability.totalLength).toBe(rocketProfile(form).totalLength)
        expect(demoRocketResult.stability.status).toBe('STABLE')
        expect(demoRocketResult.flight.trajectory.length).toBeGreaterThan(2)
    })
})
