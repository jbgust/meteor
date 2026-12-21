// Port of OpenRocketQualificationTest and OpenRocketSupersonicQualificationTest (back-end of master): the Horizon
// rocket computed in the browser, compared with the flight simulated by OpenRocket 23.09
// (details: back-end/docs/qualification-openrocket.md on the master branch).
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { computeRocket } from '../../../src/modules/computation/rocketComputation.mjs'

const expectWithinPercent = (actual, expected, percent) =>
    expect(Math.abs(actual - expected)).toBeLessThanOrEqual(Math.abs(expected) * percent / 100)

// RASP format: header "name diameter(mm) length(mm) delays propMass(kg) totalMass(kg) manufacturer", then
// "time(s) thrust(N)".
function readRaspMotor(fileName) {
    const lines = readFileSync(resolve('tests/unit/computation/openrocket', fileName), 'ascii').split(/\r?\n/)
        .map(line => line.trim())
        .filter(line => line && !line.startsWith(';'))
    const header = lines[0].split(/\s+/)
    const propellantMassInGram = Number(header[4]) * 1000
    const totalMass = Number(header[5]) * 1000
    return {
        length: Number(header[2]),
        diameter: Number(header[1]),
        dryMassInGram: totalMass - propellantMassInGram,
        propellantMassInGram,
        thrustCurve: lines.slice(1).map(line => line.split(/\s+/))
            .map(([time, thrust]) => ({ timeInSecond: Number(time), thrustInNewton: Number(thrust) }))
    }
}

// Horizon as in the .ork file; the two OpenRocket tubes are a single 810 mm tube, their masses are point
// masses at their own center of gravity.
function horizon(motorFile) {
    const motor = readRaspMotor(motorFile)
    const burnTime = motor.thrustCurve[motor.thrustCurve.length - 1].timeInSecond
    return {
        noseCone: { shape: 'OGIVE', length: 100, massInGram: 25 },
        bodyTube: { length: 810, diameter: 50, massInGram: 0 },
        fins: { count: 3, rootChord: 94.5, tipChord: 45, span: 49.5, sweepLength: 49.5, distanceFromAftEnd: 0, massInGram: 0, thickness: 3, crossSection: 'ROUNDED' },
        masses: [
            { name: 'Corps carbone', massInGram: 291, position: 100 + 700 / 2 },
            { name: 'Bloc ailerons', massInGram: 87, position: 100 + 700 + 110 / 2 },
            { name: 'Parachute', massInGram: 86, position: 100 + 80 + 170 / 2 },
            { name: 'Support parachute', massInGram: 26.6, position: 100 + 250 + 25 / 2 },
            { name: 'SEP', massInGram: 92, position: 100 + 700 - 20 - 120 / 2 }
        ],
        motor,
        // 600 mm parachute, Cd 0.8, deployed 10 s after liftoff
        flight: { railLengthInMeter: 1, launchAltitudeInMeter: 0, dragCoefficient: 0.58, parachuteDiameter: 600, parachuteDragCoefficient: 0.8, ejectionDelayInSecond: 10 - burnTime, deploymentEvent: 'BURNOUT' }
    }
}

describe('Qualification OpenRocket : Horizon avec le Meteor V3 F54 (subsonique)', () => {
    const { stability, flight } = computeRocket(horizon('meteor-v3-f54.eng'))

    it('a les mêmes masses', () => {
        expect(Math.abs(stability.liftoffMassInGram - 762.6)).toBeLessThanOrEqual(1)
        expect(Math.abs(stability.burnoutMassInGram - 700.6)).toBeLessThanOrEqual(1)
    })

    it('a une stabilité proche', () => {
        expect(Math.abs(stability.cp - 673.5)).toBeLessThanOrEqual(10)
        expect(Math.abs(stability.liftoffCg - 576.4)).toBeLessThanOrEqual(10)
        expect(Math.abs(stability.burnoutCg - 551.2)).toBeLessThanOrEqual(10)
        expect(Math.abs(stability.burnoutStabilityMargin - 2.446)).toBeLessThanOrEqual(0.3)
    })

    it('a une montée proche', () => {
        expectWithinPercent(flight.apogee, 273.16, 5)
        expectWithinPercent(flight.timeToApogee, 7.857, 5)
        expectWithinPercent(flight.maxVelocity, 76.342, 5)
        expectWithinPercent(flight.maxAcceleration, 89.728, 5)
        expectWithinPercent(flight.maxMach, 0.225, 5)
        expectWithinPercent(flight.railExitVelocity, 9.487, 5)
    })

    it('a une descente proche', () => {
        expectWithinPercent(flight.deploymentVelocity, 19.323, 10)
        expectWithinPercent(flight.groundHitVelocity, 7.037, 5)
        expectWithinPercent(flight.flightTime, 45.251, 5)
    })
})

describe('Qualification OpenRocket : Horizon avec le moteur de test I600 (Mach 1,87)', () => {
    const { flight, warnings } = computeRocket(horizon('meteor-test-i600.eng'))

    it('a une montée supersonique proche', () => {
        expectWithinPercent(flight.apogee, 2327.75, 5)
        expectWithinPercent(flight.timeToApogee, 11.144, 5)
        expectWithinPercent(flight.maxVelocity, 632.226, 5)
        expectWithinPercent(flight.maxMach, 1.8676, 5)
        expectWithinPercent(flight.maxAcceleration, 544.023, 5)
        expectWithinPercent(flight.railExitVelocity, 32.834, 5)
        expectWithinPercent(flight.deploymentVelocity, 78.936, 5)
    })

    it('signale le vol transsonique et supersonique', () => {
        expect(warnings).toEqual(expect.arrayContaining(['TRANSONIC', 'SUPERSONIC']))
    })
})
