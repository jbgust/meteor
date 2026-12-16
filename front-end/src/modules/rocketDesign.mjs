// Rocket design: request building from the last METEOR computation and 2D profile geometry.
// Every length is in mm, every mass in g (SI only in this first version).

import { C_SLOT, END_BURNER, FINOCYL, MOON_BURNER, ROD_TUBE, STAR } from './grainsConstants.mjs'

export const CONICAL = 'CONICAL'
export const OGIVE = 'OGIVE'
export const PARABOLIC = 'PARABOLIC'
export const NOSE_CONE_SHAPES = [OGIVE, CONICAL, PARABOLIC]

// fin cross sections, as in OpenRocket: they set the fin drag rise above Mach 0.8
export const FIN_SQUARE = 'SQUARE'
export const FIN_CROSS_SECTIONS = [FIN_SQUARE, 'ROUNDED', 'AIRFOIL']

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
export function motorFromComputation(computation, motorConfig, motorId = null) {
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
        motorId: motorId || null,
        propellantMassInGram: round(grainMass * (imperial ? POUND_IN_GRAM : 1), 1),
        diameter: isNaN(chamberDiameter) ? null : round(chamberDiameter + 2 * MOTOR_WALL_THICKNESS, 1),
        // nozzle and bulkhead approximated by one chamber diameter
        length: isNaN(chamberLength) ? null : round(chamberLength + (isNaN(chamberDiameter) ? 0 : chamberDiameter), 1),
        thrustCurve: thrustCurve(computation.motorParameters)
    }
}

// computation url of each grain type, the hollow grain uses /compute
const COMPUTATION_URLS = {
    [FINOCYL]: '/compute/finocyl',
    [STAR]: '/compute/star',
    [END_BURNER]: '/compute/endburner',
    [MOON_BURNER]: '/compute/moonburner',
    [C_SLOT]: '/compute/cslot',
    [ROD_TUBE]: '/compute/rodtube'
}

export function computationUrl(grainType) {
    return COMPUTATION_URLS[grainType] || '/compute'
}

/**
 * Computation of a saved motor (/motors), to get its thrust curve without the motor design screen.
 * @param savedMotor motor of the /motors list ({ id, name, json })
 * @return { url, request, config }: config is the saved configuration (chamber dimensions and measure unit)
 */
export function savedMotorComputation(savedMotor) {
    const config = JSON.parse(savedMotor.json)
    // flat grain configuration, without the fields of the saved file only
    const request = { ...config, ...config.grainConfig, grainType: config.grainType, name: savedMotor.name }
    delete request.grainConfig
    delete request.nozzleDesign
    delete request.version
    return { url: computationUrl(config.grainType), request, config }
}

/**
 * Motor of the rocket from the computation of a saved motor, named as the saved motor.
 */
export function motorFromSavedMotor(computation, savedMotor, config) {
    const motor = motorFromComputation(computation, config, savedMotor.id)
    return motor ? { ...motor, description: savedMotor.name || motor.description } : null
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

// ejection delay counted from burnout (motor delay) or from apogee (electronic deployment)
export const DEPLOYMENT_BURNOUT = 'BURNOUT'
export const DEPLOYMENT_APOGEE = 'APOGEE'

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
            massInGram: round(diameter * 1.1, 0),
            thickness: 3,
            crossSection: FIN_SQUARE
        },
        masses: [{ name: 'Recovery', massInGram: round(diameter * 1.5, 0), position: diameter * 4 }],
        motor: motorPart(motor, motorLength, motorDiameter),
        flight: {
            railLengthInMeter: 2,
            launchAltitudeInMeter: 0,
            dragCoefficient: 0.5,
            parachuteDiameter: round(diameter * 12, -1),
            parachuteDragCoefficient: 0.75,
            ejectionDelayInSecond: 3,
            deploymentEvent: DEPLOYMENT_BURNOUT
        }
    }
}

function motorPart(motor, length, diameter) {
    return {
        name: motor?.description || null,
        motorId: motor?.motorId || null,
        length,
        diameter,
        dryMassInGram: motor?.dryMassInGram ?? round(length * diameter * 0.02, 0),
        propellantMassInGram: motor?.propellantMassInGram ?? null,
        thrustCurve: motor?.thrustCurve || []
    }
}

/**
 * Replaces the motor of the rocket by the one of a METEOR computation or of a RASP file (.eng).
 * The dry mass is kept, unless the motor gives it (.eng file).
 */
export function applyMotor(form, motor) {
    form.motor = {
        ...form.motor,
        name: motor.description || null,
        motorId: motor.motorId || null,
        length: motor.length ?? form.motor.length,
        diameter: motor.diameter ?? form.motor.diameter,
        dryMassInGram: motor.dryMassInGram ?? form.motor.dryMassInGram,
        propellantMassInGram: motor.propellantMassInGram,
        thrustCurve: motor.thrustCurve
    }
    return form
}

export function hasMotor(form) {
    return Array.isArray(form?.motor?.thrustCurve) && form.motor.thrustCurve.length >= 2
}

const numberOrNull = value => (value === null || value === undefined || value === '') ? null : Number(value)
const pick = (object, keys, convert = toNumber) => Object.fromEntries(keys.map(key => [key, convert(object?.[key])]))

/**
 * Request for POST /rocket/compute, from the form values (strings while edited).
 */
export function buildRocketRequest(form) {
    return {
        noseCone: { shape: form.noseCone.shape, ...pick(form.noseCone, ['length', 'massInGram']) },
        bodyTube: pick(form.bodyTube, ['length', 'diameter', 'massInGram']),
        fins: {
            ...pick(form.fins, ['count', 'rootChord', 'tipChord', 'span', 'sweepLength', 'distanceFromAftEnd', 'massInGram']),
            thickness: numberOrNull(form.fins.thickness),
            crossSection: FIN_CROSS_SECTIONS.includes(form.fins.crossSection) ? form.fins.crossSection : FIN_SQUARE
        },
        masses: (form.masses || []).map(mass => ({ name: mass.name || '', ...pick(mass, ['massInGram', 'position']) })),
        motor: {
            ...pick(form.motor, ['length', 'diameter', 'dryMassInGram', 'propellantMassInGram']),
            thrustCurve: form.motor.thrustCurve
        },
        flight: {
            ...pick(form.flight, ['railLengthInMeter', 'launchAltitudeInMeter', 'dragCoefficient', 'parachuteDragCoefficient']),
            ...pick(form.flight, ['parachuteDiameter', 'ejectionDelayInSecond'], numberOrNull),
            deploymentEvent: form.flight.deploymentEvent === DEPLOYMENT_APOGEE ? DEPLOYMENT_APOGEE : DEPLOYMENT_BURNOUT
        }
    }
}

/**
 * Saved rocket: the computation request and the name of the motor.
 */
export function buildSavedRocket(form) {
    const rocket = buildRocketRequest(form)
    rocket.motor.name = form.motor.name || null
    rocket.motor.motorId = form.motor.motorId || null
    return rocket
}

/**
 * Form from a saved rocket, missing parts are taken from the default rocket.
 */
export function formFromSavedRocket(rocket) {
    const defaults = defaultRocket(null)
    return {
        noseCone: { ...defaults.noseCone, ...rocket.noseCone },
        bodyTube: { ...defaults.bodyTube, ...rocket.bodyTube },
        // fin thickness unknown for the rockets saved before it was asked: no fin drag rise
        fins: { ...defaults.fins, thickness: '', ...rocket.fins },
        masses: Array.isArray(rocket.masses) ? rocket.masses.map(mass => ({ ...mass })) : [],
        motor: { ...defaults.motor, ...rocket.motor },
        flight: { ...defaults.flight, ...rocket.flight }
    }
}

/**
 * Burn time, total impulse, average and max thrust of a thrust curve (trapezoidal integration).
 */
export function motorSummary(thrustCurve) {
    if (!Array.isArray(thrustCurve) || thrustCurve.length < 2) return null
    let impulse = 0
    let maxThrust = 0
    for (let i = 0; i < thrustCurve.length; i++) {
        maxThrust = Math.max(maxThrust, thrustCurve[i].thrustInNewton)
        if (i > 0) {
            const previous = thrustCurve[i - 1]
            impulse += (thrustCurve[i].timeInSecond - previous.timeInSecond) * (thrustCurve[i].thrustInNewton + previous.thrustInNewton) / 2
        }
    }
    const burnTime = thrustCurve[thrustCurve.length - 1].timeInSecond - thrustCurve[0].timeInSecond
    return { burnTime, totalImpulse: impulse, averageThrust: burnTime > 0 ? impulse / burnTime : 0, maxThrust }
}

/**
 * Mass of each part (g) and totals: without motor, at burnout (dry motor) and at liftoff (with propellant).
 * Invalid values count as 0, the masses are summed while the form is edited.
 */
export function massBreakdown(form) {
    const mass = value => {
        const number = toNumber(value)
        return isNaN(number) || number < 0 ? 0 : number
    }
    const parts = [
        { key: 'noseCone', mass: mass(form?.noseCone?.massInGram) },
        { key: 'bodyTube', mass: mass(form?.bodyTube?.massInGram) },
        { key: 'fins', mass: mass(form?.fins?.massInGram) },
        { key: 'masses', mass: (form?.masses || []).reduce((total, item) => total + mass(item.massInGram), 0) },
        { key: 'motorDry', mass: mass(form?.motor?.dryMassInGram) },
        { key: 'propellant', mass: mass(form?.motor?.propellantMassInGram) }
    ]
    const structure = parts.slice(0, 4).reduce((total, part) => total + part.mass, 0)
    const burnout = structure + parts[4].mass
    const liftoff = burnout + parts[5].mass
    return {
        parts: parts.map(part => ({ ...part, percent: liftoff > 0 ? part.mass / liftoff * 100 : 0 })),
        structure,
        burnout,
        liftoff
    }
}

// stability gauge from 0 to 4 calibers: unstable below 1, overstable above 3
export const STABILITY_GAUGE_MAX = 4

export function stabilityGaugePercent(margin) {
    return Math.min(Math.max(margin / STABILITY_GAUGE_MAX, 0), 1) * 100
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

// width of a character relative to the font size, to estimate the width of a label
const CHARACTER_WIDTH = 0.6

/**
 * Markers of the other masses on the side view, with their labels above the rocket.
 * The labels are spread on several levels so that they don't overlap.
 * @param fontSize font size of the labels, in the unit of the lengths (mm)
 * @return markers sorted by position, levelCount: number of label levels
 */
export function massMarkers(masses, totalLength, fontSize) {
    const markers = (masses || [])
        .map((mass, index) => ({ index, x: toNumber(mass.position), name: (mass.name || '').trim(), mass: toNumber(mass.massInGram) }))
        .filter(marker => !isNaN(marker.x) && marker.x >= 0 && marker.x <= totalLength)
        .sort((a, b) => a.x - b.x)
    const levelEnds = []
    const gap = fontSize
    for (const marker of markers) {
        const mass = isNaN(marker.mass) ? '' : `${round(marker.mass, 0)} g`
        marker.text = [marker.name, mass].filter(Boolean).join(' · ')
        const width = marker.text.length * fontSize * CHARACTER_WIDTH
        // the label stays above the rocket, the leader line joins it to the marker
        marker.labelX = Math.min(Math.max(marker.x, width / 2), Math.max(totalLength - width / 2, width / 2))
        const left = marker.labelX - width / 2
        let level = levelEnds.findIndex(end => end + gap <= left)
        if (level < 0) {
            level = levelEnds.length
            levelEnds.push(0)
        }
        levelEnds[level] = marker.labelX + width / 2
        marker.level = level
    }
    return { markers, levelCount: levelEnds.length }
}

export function pointsToSvgPath(points) {
    return points.map(([x, y], index) => `${index ? 'L' : 'M'}${round(x, 2)},${round(y, 2)}`).join(' ') + ' Z'
}

export function round(value, digits = 2) {
    const factor = 10 ** digits
    return Math.round(value * factor) / factor
}
