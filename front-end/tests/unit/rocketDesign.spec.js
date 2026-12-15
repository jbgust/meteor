import { describe, expect, it } from 'vitest'
import {
    applyMotor,
    buildRocketRequest,
    buildSavedRocket,
    formFromSavedRocket,
    hasMotor,
    massBreakdown,
    massMarkers,
    motorSummary,
    stabilityGaugePercent,
    CONICAL,
    defaultRocket,
    computationUrl,
    motorFromComputation,
    motorFromSavedMotor,
    noseConeRadius,
    OGIVE,
    PARABOLIC,
    pointsToSvgPath,
    rocketProfile,
    savedMotorComputation,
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

describe('savedMotorComputation', () => {
    const savedMotor = {
        id: 'motor-1',
        name: 'My H motor',
        json: JSON.stringify({
            version: 3,
            grainType: 'FINOCYL',
            measureUnit: 'SI',
            chamberLength: '170',
            chamberInnerDiameter: '30',
            propellantId: 'KNSB_FINE',
            extraConfig: { densityRatio: 0.96 },
            nozzleDesign: { divergenceAngle: 24 },
            grainConfig: { outerDiameter: 28, numberOfSegment: 2 }
        })
    }

    it('gives the computation url of each grain type', () => {
        expect(computationUrl('HOLLOW')).toBe('/compute')
        expect(computationUrl('FINOCYL')).toBe('/compute/finocyl')
        expect(computationUrl('ROD_TUBE')).toBe('/compute/rodtube')
        expect(computationUrl(undefined)).toBe('/compute')
    })

    it('builds the request as the motor design screen', () => {
        const { url, request, config } = savedMotorComputation(savedMotor)
        expect(url).toBe('/compute/finocyl')
        expect(request).toEqual({
            grainType: 'FINOCYL',
            measureUnit: 'SI',
            chamberLength: '170',
            chamberInnerDiameter: '30',
            propellantId: 'KNSB_FINE',
            extraConfig: { densityRatio: 0.96 },
            outerDiameter: 28,
            numberOfSegment: 2,
            name: 'My H motor'
        })
        expect(config.chamberInnerDiameter).toBe('30')
    })

    it('names the motor of the rocket as the saved motor', () => {
        const { config } = savedMotorComputation(savedMotor)
        const motor = motorFromSavedMotor(computation, savedMotor, config)
        expect(motor).toMatchObject({ description: 'My H motor', motorId: 'motor-1', propellantMassInGram: 220, diameter: 34, length: 200 })
        expect(motorFromSavedMotor({ motorParameters: [] }, savedMotor, config)).toBeNull()
    })
})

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

    it('keeps the id of the saved motor', () => {
        expect(motorFromComputation(computation, { chamberInnerDiameter: '25', chamberLength: '150' }, 'motor-1').motorId).toBe('motor-1')
        expect(motorFromComputation(computation, { chamberInnerDiameter: '25', chamberLength: '150' }).motorId).toBeNull()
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
    const motor = { description: 'H150', propellantMassInGram: 220, diameter: 29, length: 175, thrustCurve: [{ timeInSecond: 0, thrustInNewton: 1 }, { timeInSecond: 1, thrustInNewton: 0 }] }

    it('converts the form values to numbers', () => {
        const form = defaultRocket(motor)
        form.bodyTube.length = '600'
        form.masses[0].massInGram = '45.5'
        form.flight.parachuteDiameter = ''
        form.flight.ejectionDelayInSecond = '6'
        const request = buildRocketRequest(form)

        expect(request.bodyTube.length).toBe(600)
        expect(request.noseCone.shape).toBe(OGIVE)
        expect(request.masses[0]).toEqual({ name: 'Recovery', massInGram: 45.5, position: 144 })
        expect(request.flight.parachuteDiameter).toBeNull()
        expect(request.flight.ejectionDelayInSecond).toBe(6)
        expect(request.flight.deploymentEvent).toBe('BURNOUT')
        expect(request.motor.propellantMassInGram).toBe(220)
        expect(request.motor.thrustCurve).toHaveLength(2)
    })

    it('uses a 2 m rail and a 3 s motor delay by default', () => {
        expect(defaultRocket(motor).flight).toMatchObject({ railLengthInMeter: 2, ejectionDelayInSecond: 3, deploymentEvent: 'BURNOUT' })
    })

    it('sends the deployment after apogee', () => {
        const form = defaultRocket(motor)
        form.flight.deploymentEvent = 'APOGEE'
        expect(buildRocketRequest(form).flight.deploymentEvent).toBe('APOGEE')
    })

    it('deploys from burnout for the rockets saved without deployment event', () => {
        const form = formFromSavedRocket({ flight: { railLengthInMeter: 1, ejectionDelayInSecond: 5 } })
        expect(form.flight).toMatchObject({ railLengthInMeter: 1, ejectionDelayInSecond: 5, deploymentEvent: 'BURNOUT' })
    })

    it('keeps the saved motor to edit it from the rocket', () => {
        const form = defaultRocket({ ...motor, motorId: 'motor-1' })
        expect(form.motor.motorId).toBe('motor-1')
        expect(buildSavedRocket(form).motor.motorId).toBe('motor-1')
        expect(buildRocketRequest(form).motor).not.toHaveProperty('motorId')
        applyMotor(form, { ...motor, description: 'F54' })
        expect(form.motor.motorId).toBeNull()
    })

    it('sends only the fields of the computation', () => {
        const request = buildRocketRequest(defaultRocket(motor))
        expect(request.motor).not.toHaveProperty('name')
        expect(Object.keys(request.noseCone)).toEqual(['shape', 'length', 'massInGram'])
    })

    it('sends the fin thickness and cross section', () => {
        const form = defaultRocket(motor)
        expect(buildRocketRequest(form).fins).toMatchObject({ thickness: 3, crossSection: 'SQUARE' })
        form.fins.thickness = '4.5'
        form.fins.crossSection = 'ROUNDED'
        expect(buildRocketRequest(form).fins).toMatchObject({ thickness: 4.5, crossSection: 'ROUNDED' })
    })

    it('sends an unknown fin thickness when it is empty', () => {
        const form = defaultRocket(motor)
        form.fins.thickness = ''
        expect(buildRocketRequest(form).fins.thickness).toBeNull()
    })

    it('keeps the motor name in the saved rocket', () => {
        expect(buildSavedRocket(defaultRocket(motor)).motor.name).toBe('H150')
    })
})

describe('saved rocket', () => {
    it('restores the form of a saved rocket', () => {
        const saved = buildSavedRocket(defaultRocket({ description: 'H150', diameter: 29, length: 175, propellantMassInGram: 220, thrustCurve: [] }))
        const form = formFromSavedRocket(saved)
        expect(form.motor.name).toBe('H150')
        expect(form.bodyTube).toEqual(saved.bodyTube)
        expect(form.masses).toEqual(saved.masses)
    })

    it('keeps the fin thickness unknown for the rockets saved without it', () => {
        const form = formFromSavedRocket({ fins: { count: 4, span: 50 } })
        expect(form.fins).toMatchObject({ count: 4, span: 50, thickness: '', crossSection: 'SQUARE' })
        expect(buildRocketRequest(form).fins.thickness).toBeNull()
    })

    it('completes an incomplete saved rocket', () => {
        const form = formFromSavedRocket({ noseCone: { length: 200 } })
        expect(form.noseCone).toMatchObject({ shape: OGIVE, length: 200 })
        expect(form.fins.count).toBe(3)
        expect(form.masses).toEqual([])
        expect(hasMotor(form)).toBe(false)
    })
})

describe('applyMotor', () => {
    it('replaces the motor and keeps the dry mass', () => {
        const form = defaultRocket(null)
        form.motor.dryMassInGram = 123
        applyMotor(form, { description: 'G80', length: 120, diameter: 29, propellantMassInGram: 60, thrustCurve: [{ timeInSecond: 0, thrustInNewton: 0 }, { timeInSecond: 1, thrustInNewton: 1 }] })
        expect(form.motor).toMatchObject({ name: 'G80', length: 120, diameter: 29, dryMassInGram: 123, propellantMassInGram: 60 })
        expect(hasMotor(form)).toBe(true)
    })
})

describe('motorSummary', () => {
    it('integrates the thrust curve', () => {
        const summary = motorSummary([
            { timeInSecond: 0, thrustInNewton: 0 },
            { timeInSecond: 0.5, thrustInNewton: 100 },
            { timeInSecond: 1.5, thrustInNewton: 100 },
            { timeInSecond: 2, thrustInNewton: 0 }
        ])
        expect(summary).toEqual({ burnTime: 2, totalImpulse: 150, averageThrust: 75, maxThrust: 100 })
    })

    it('returns null without thrust curve', () => {
        expect(motorSummary([])).toBeNull()
        expect(motorSummary(undefined)).toBeNull()
    })
})

describe('massBreakdown', () => {
    const form = {
        noseCone: { massInGram: '50' },
        bodyTube: { massInGram: 100 },
        fins: { massInGram: 30 },
        masses: [{ massInGram: 15 }, { massInGram: '25' }],
        motor: { dryMassInGram: 80, propellantMassInGram: 100 }
    }

    it('sums the masses of the parts', () => {
        const breakdown = massBreakdown(form)
        expect(breakdown.structure).toBe(220)
        expect(breakdown.burnout).toBe(300)
        expect(breakdown.liftoff).toBe(400)
        expect(breakdown.parts.map(part => part.mass)).toEqual([50, 100, 30, 40, 80, 100])
        expect(breakdown.parts[1].percent).toBe(25)
    })

    it('counts invalid values as 0 while the form is edited', () => {
        const breakdown = massBreakdown({ ...form, noseCone: { massInGram: '' }, fins: { massInGram: 'abc' }, masses: [{ massInGram: -5 }] })
        expect(breakdown.structure).toBe(100)
        expect(massBreakdown(null).liftoff).toBe(0)
        expect(massBreakdown(null).parts[0].percent).toBe(0)
    })
})

describe('massMarkers', () => {
    it('places the labels of distant masses on the same level', () => {
        const { markers, levelCount } = massMarkers([
            { name: 'SEP', massInGram: '92', position: 720 },
            { name: 'Parachute', massInGram: 86, position: 265 }
        ], 910, 10)
        expect(levelCount).toBe(1)
        expect(markers.map(marker => marker.text)).toEqual(['Parachute · 86 g', 'SEP · 92 g'])
        expect(markers.map(marker => marker.index)).toEqual([1, 0])
        expect(markers.every(marker => marker.level === 0)).toBe(true)
    })

    it('spreads the labels of close masses on several levels', () => {
        const { markers, levelCount } = massMarkers([
            { name: 'Parachute', massInGram: 86, position: 265 },
            { name: 'Support parachute', massInGram: 26.6, position: 362.5 },
            { name: 'SEP', massInGram: 92, position: 720 }
        ], 910, 10)
        expect(levelCount).toBe(2)
        expect(markers.map(marker => marker.level)).toEqual([0, 1, 0])
    })

    it('keeps the labels above the rocket', () => {
        const { markers } = massMarkers([{ name: 'Nose weight', massInGram: 20, position: 5 }], 500, 10)
        expect(markers[0].x).toBe(5)
        expect(markers[0].labelX).toBeCloseTo('Nose weight · 20 g'.length * 10 * 0.6 / 2, 9)
    })

    it('ignores the masses without valid position and labels the masses without name', () => {
        const { markers } = massMarkers([
            { name: '', massInGram: 10, position: 100 },
            { name: 'Outside', massInGram: 10, position: 600 },
            { name: 'Empty', massInGram: 10, position: '' }
        ], 500, 10)
        expect(markers).toHaveLength(1)
        expect(markers[0].text).toBe('10 g')
        expect(massMarkers(undefined, 500, 10)).toEqual({ markers: [], levelCount: 0 })
    })
})

describe('stabilityGaugePercent', () => {
    it('places the margin on a 0 to 4 calibers gauge', () => {
        expect(stabilityGaugePercent(2)).toBe(50)
        expect(stabilityGaugePercent(-1)).toBe(0)
        expect(stabilityGaugePercent(13)).toBe(100)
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
