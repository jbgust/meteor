// Rocket computation in the browser: same responses as /rocket/compute of the back-end (values of RocketControllerIT).
import { describe, expect, it } from 'vitest'
import { computeRocket, InvalidRocketDesignError } from '../../../src/modules/computation/rocketComputation.mjs'

const defaultRocket = (changes = {}) => ({
    noseCone: { shape: 'OGIVE', length: 150, massInGram: 60 },
    bodyTube: { length: 600, diameter: 54, massInGram: 150 },
    fins: { count: 3, rootChord: 120, tipChord: 60, span: 70, sweepLength: 60, distanceFromAftEnd: 0, massInGram: 60 },
    masses: [{ name: 'avionics', massInGram: 150, position: 200 }],
    motor: {
        length: 250, diameter: 40, dryMassInGram: 250, propellantMassInGram: 150,
        thrustCurve: [[0, 0], [0.05, 200], [0.8, 150], [1.0, 0]].map(([timeInSecond, thrustInNewton]) => ({ timeInSecond, thrustInNewton }))
    },
    flight: { railLengthInMeter: 1.5, launchAltitudeInMeter: 0, dragCoefficient: 0.5, parachuteDiameter: 700, parachuteDragCoefficient: 0.75, ejectionDelayInSecond: null },
    ...changes
})

describe('Calcul fusée (/rocket/compute)', () => {
    // values of RocketControllerIT (back-end of master, drag according to the Mach number)
    it('donne la stabilité et le vol du back-end', () => {
        const { stability, flight, warnings } = computeRocket(defaultRocket())

        expect(stability).toMatchObject({ totalLength: 750, liftoffMassInGram: 820, burnoutMassInGram: 670, status: 'STABLE' })
        expect(stability.cp).toBeCloseTo(587.27, 2)
        expect(stability.liftoffCg).toBeCloseTo(482.05, 2)
        expect(stability.burnoutCg).toBeCloseTo(450.05, 2)
        expect(stability.stabilityMargin).toBeCloseTo(1.949, 3)
        expect(stability.burnoutStabilityMargin).toBeCloseTo(2.541, 3)

        expect(flight.apogee).toBeCloseTo(823.5, 1)
        expect(flight.timeToApogee).toBeCloseTo(11.74, 2)
        expect(flight.maxVelocity).toBeCloseTo(180.61, 2)
        expect(flight.maxMach).toBeCloseTo(0.531, 3)
        expect(flight.maxAcceleration).toBeCloseTo(235.55, 2)
        expect(flight.railExitVelocity).toBeCloseTo(26.30, 2)
        expect(flight.burnoutTime).toBe(1.0)
        expect(flight.burnoutAltitude).toBeCloseTo(102.46, 2)
        expect(flight.optimalEjectionDelay).toBeCloseTo(10.74, 2)
        expect(flight.ejectionDelay).toBeCloseTo(10.74, 2)
        expect(flight.deploymentAltitude).toBeCloseTo(823.5, 1)
        expect(flight.groundHitVelocity).toBeCloseTo(6.08, 2)
        expect(flight.flightTime).toBeCloseTo(144.9, 1)
        expect(flight.trajectory).toHaveLength(500)
        expect(flight.trajectory[0].time).toBe(0)
        expect(warnings).toEqual([])
    })

    it('signale les défauts de conception', () => {
        const { warnings } = computeRocket(defaultRocket({
            fins: { count: 3, rootChord: 40, tipChord: 20, span: 20, sweepLength: 20, distanceFromAftEnd: 0, massInGram: 10 },
            flight: { railLengthInMeter: 1.5, launchAltitudeInMeter: 0, dragCoefficient: 0.5, parachuteDiameter: null, parachuteDragCoefficient: 0.75, ejectionDelayInSecond: null }
        }))
        expect(warnings).toContain('UNSTABLE')
        expect(warnings).toContain('NO_PARACHUTE')
    })

    describe('délai d\'éjection du moteur', () => {
        const flightWithDelay = ejectionDelayInSecond => {
            const rocket = defaultRocket()
            rocket.flight = { ...rocket.flight, ejectionDelayInSecond, deploymentEvent: 'BURNOUT' }
            return computeRocket(rocket).flight
        }

        it('garde le même retard optimal quel que soit le délai saisi', () => {
            const optimal = flightWithDelay(null).optimalEjectionDelay
            for (const delay of [0, 3, 6, 10, 14]) {
                expect(flightWithDelay(delay).optimalEjectionDelay).toBeCloseTo(optimal, 6)
            }
        })

        it('met à jour le vol quand le délai change', () => {
            const early = flightWithDelay(3)
            const optimal = flightWithDelay(early.optimalEjectionDelay)
            const late = flightWithDelay(14)

            expect(early.apogee).toBeLessThan(optimal.apogee)
            expect(early.deploymentVelocity).toBeGreaterThan(20)
            expect(optimal.deploymentVelocity).toBeLessThan(1)
            // after apogee, only the deployment and the descent change
            expect(late.apogee).toBeCloseTo(optimal.apogee, 6)
            expect(late.deploymentAltitude).toBeLessThan(optimal.deploymentAltitude)
            expect(late.deploymentVelocity).toBeGreaterThan(20)
            expect(late.flightTime).toBeLessThan(optimal.flightTime)
        })
    })

    it('ne décolle pas avec une poussée inférieure au poids', () => {
        const rocket = defaultRocket()
        rocket.motor.thrustCurve = [{ timeInSecond: 0, thrustInNewton: 0 }, { timeInSecond: 1, thrustInNewton: 1 }]
        const { flight, warnings } = computeRocket(rocket)
        expect(flight).toBeNull()
        expect(warnings).toContain('NO_LIFTOFF')
    })

    it('refuse une fusée incohérente', () => {
        expect(() => computeRocket(defaultRocket({ fins: { ...defaultRocket().fins, count: 2 } })))
            .toThrow(new InvalidRocketDesignError('Fin count should be between 3 and 8'))
        expect(() => computeRocket(defaultRocket({ motor: { ...defaultRocket().motor, diameter: 60 } })))
            .toThrow('Motor diameter should not be greater than body tube diameter')
    })
})
