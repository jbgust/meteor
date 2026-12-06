// Rocket design: request building from the last METEOR computation and 2D profile geometry.
// Every length is in mm, every mass in g (SI only in this first version).

export const CONICAL = 'CONICAL'
export const OGIVE = 'OGIVE'
export const PARABOLIC = 'PARABOLIC'
export const NOSE_CONE_SHAPES = [OGIVE, CONICAL, PARABOLIC]

const INCH_IN_MM = 25.4
const POUND_IN_GRAM = 453.59237
// casing wall and closures around the chamber, used to propose the motor dimensions
const MOTOR_WALL_THICKNESS = 2
const PROFILE_STEPS = 40

const toNumber = value => (value === null || value === undefined || value === '') ? NaN : Number(value)

/**
 * Motor data from the last METEOR computation.
 * @param computation result of /compute (motorParameters: x = time in s, y = thrust in N)
 * @param motorConfig request of the computation (chamber dimensions and measure unit)
 * @return null when no computation is available
 */
export function motorFromComputation(computation, motorConfig) {
    if (!computation || !Array.isArray(computation.motorParameters) || computation.motorParameters.length < 2) {
        return null
    }
    const imperial = motorConfig?.measureUnit === 'IMPERIAL'
    const lengthFactor = imperial ? INCH_IN_MM : 1
    const grainMass = toNumber(computation.performanceResult?.grainMass)
    const chamberDiameter = toNumber(motorConfig?.chamberInnerDiameter) * lengthFactor
    const chamberLength = toNumber(motorConfig?.chamberLength) * lengthFactor

    return {
        description: computation.performanceResult?.motorDescription,
        propellantMassInGram: round(grainMass * (imperial ? POUND_IN_GRAM : 1), 1),
        diameter: isNaN(chamberDiameter) ? null : round(chamberDiameter + 2 * MOTOR_WALL_THICKNESS, 1),
        // nozzle and bulkhead approximated by one chamber diameter
        length: isNaN(chamberLength) ? null : round(chamberLength + (isNaN(chamberDiameter) ? 0 : chamberDiameter), 1),
        thrustCurve: thrustCurve(computation.motorParameters)
    }
}

/**
 * Thrust curve with strictly increasing times, as expected by the backend.
 */
export function thrustCurve(motorParameters) {
    const curve = []
    for (const point of motorParameters) {
        const time = Number(point.x)
        const thrust = Math.max(Number(point.y), 0)
        if (isNaN(time) || isNaN(thrust)) continue
        if (curve.length && time <= curve[curve.length - 1].timeInSecond) continue
        curve.push({ timeInSecond: time, thrustInNewton: thrust })
    }
    return curve
}

/**
 * Rocket proposed around the motor: body tube a bit wider and 3 times longer than the motor.
 */
export function defaultRocket(motor) {
    const motorDiameter = motor?.diameter || 29
    const motorLength = motor?.length || 150
    const diameter = Math.ceil((motorDiameter + 6) / 2) * 2
    const tubeLength = Math.ceil(Math.max(motorLength * 2.5, diameter * 8) / 10) * 10
    return {
        noseCone: { shape: OGIVE, length: diameter * 3, massInGram: round(diameter * 1.2, 0) },
        bodyTube: { length: tubeLength, diameter, massInGram: round(tubeLength * diameter * 0.006, 0) },
        fins: {
            count: 3,
            rootChord: round(diameter * 2, 0),
            tipChord: diameter,
            span: round(diameter * 1.25, 0),
            sweepLength: diameter,
            distanceFromAftEnd: 0,
            massInGram: round(diameter * 1.1, 0)
        },
        masses: [{ name: 'Recovery', massInGram: round(diameter * 1.5, 0), position: diameter * 4 }],
        motor: { length: motorLength, diameter: motorDiameter, dryMassInGram: round(motorLength * motorDiameter * 0.02, 0) },
        flight: {
            railLengthInMeter: 1.5,
            launchAltitudeInMeter: 0,
            dragCoefficient: 0.5,
            parachuteDiameter: round(diameter * 12, -1),
            parachuteDragCoefficient: 0.75,
            ejectionDelayInSecond: null
        }
    }
}

/**
 * Request for POST /rocket/compute: numbers from the form values (strings) and the thrust curve.
 */
export function buildRocketRequest(form, motor) {
    const numbers = object => Object.fromEntries(Object.entries(object).map(([key, value]) =>
        [key, typeof value === 'string' && key !== 'shape' && key !== 'name' ? toNumber(value) : value]))
    const optional = value => (value === null || value === undefined || value === '') ? null : Number(value)
    return {
        noseCone: numbers(form.noseCone),
        bodyTube: numbers(form.bodyTube),
        fins: numbers(form.fins),
        masses: (form.masses || []).map(numbers),
        motor: {
            ...numbers(form.motor),
            propellantMassInGram: motor.propellantMassInGram,
            thrustCurve: motor.thrustCurve
        },
        flight: {
            ...numbers(form.flight),
            parachuteDiameter: optional(form.flight.parachuteDiameter),
            ejectionDelayInSecond: optional(form.flight.ejectionDelayInSecond)
        }
    }
}

/**
 * Radius of the nose cone at the distance x from the tip (same formulas as the backend).
 */
export function noseConeRadius(shape, length, radius, x) {
    switch (shape) {
        case CONICAL:
            return radius * x / length
        case PARABOLIC:
            return radius * (2 * x / length - (x / length) ** 2)
        default: {
            // tangent ogive
            const rho = (radius * radius + length * length) / (2 * radius)
            return Math.sqrt(Math.max(rho * rho - (length - x) ** 2, 0)) + radius - rho
        }
    }
}

/**
 * Side view of the rocket, nose on the left, x along the rocket axis and y = 0 on the axis.
 * @return null while a dimension is missing or invalid
 */
export function rocketProfile(rocket) {
    const noseLength = toNumber(rocket?.noseCone?.length)
    const tubeLength = toNumber(rocket?.bodyTube?.length)
    const radius = toNumber(rocket?.bodyTube?.diameter) / 2
    const fins = rocket?.fins || {}
    const rootChord = toNumber(fins.rootChord)
    const tipChord = toNumber(fins.tipChord)
    const span = toNumber(fins.span)
    const sweep = toNumber(fins.sweepLength)
    const fromAftEnd = toNumber(fins.distanceFromAftEnd)
    const values = [noseLength, tubeLength, radius, rootChord, tipChord, span, sweep, fromAftEnd]
    if (values.some(value => isNaN(value) || value < 0) || noseLength === 0 || tubeLength === 0 || radius === 0) {
        return null
    }

    const totalLength = noseLength + tubeLength
    const nose = []
    for (let i = 0; i <= PROFILE_STEPS; i++) {
        const x = noseLength * i / PROFILE_STEPS
        nose.push([x, noseConeRadius(rocket.noseCone.shape, noseLength, radius, x)])
    }
    const noseOutline = [...nose, ...nose.slice().reverse().map(([x, y]) => [x, -y])]

    const finLeadingEdge = totalLength - fromAftEnd - rootChord
    const fin = [
        [finLeadingEdge, radius],
        [finLeadingEdge + sweep, radius + span],
        [finLeadingEdge + sweep + tipChord, radius + span],
        [finLeadingEdge + rootChord, radius]
    ]

    const motorLength = toNumber(rocket?.motor?.length)
    const motorRadius = toNumber(rocket?.motor?.diameter) / 2
    const motor = motorLength > 0 && motorRadius > 0
        ? { x: totalLength - motorLength, y: -motorRadius, width: motorLength, height: 2 * motorRadius }
        : null

    return {
        totalLength,
        radius,
        maxHalfHeight: radius + span,
        nose: noseOutline,
        body: { x: noseLength, y: -radius, width: tubeLength, height: 2 * radius },
        fins: [fin, fin.map(([x, y]) => [x, -y])],
        motor
    }
}

export function pointsToSvgPath(points) {
    return points.map(([x, y], index) => `${index ? 'L' : 'M'}${round(x, 2)},${round(y, 2)}`).join(' ') + ' Z'
}

export function round(value, digits = 2) {
    const factor = 10 ** digits
    return Math.round(value * factor) / factor
}
