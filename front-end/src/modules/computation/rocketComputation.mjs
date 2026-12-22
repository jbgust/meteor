// Computation of a rocket in the browser: port of RocketService, StabilityCalculator, FlightSimulator and
// Atmosphere of the back-end, with the same response (stability, flight, warnings).
// Lengths in mm, masses in g, positions from the tip of the nose cone; the flight is in SI units.

import { constantDrag, dragWithMachEffects, FIN_CROSS_SECTIONS } from './dragModel.mjs'

export const ROCKET_COMPUTATION_ERROR = 'METEOR can\'t run this rocket computation due to the following error:'
export const ROCKET_UNKNOWN_ERROR = 'Rocket computation failed due to unknown error.'

const MIN_RAIL_EXIT_VELOCITY = 15
const MAX_DEPLOYMENT_VELOCITY = 20
const MAX_LANDING_VELOCITY = 7
const MAX_SUBSONIC_MACH = 0.8
const SONIC_MACH = 1
const MAX_FIN_THICKNESS = 50
const MAX_THRUST_POINTS = 5000
const MAX_LENGTH = 10000
const MAX_MASS = 100000

const MIN_STABILITY_MARGIN = 1
const MAX_STABILITY_MARGIN = 3
const NOSE_INTEGRATION_STEPS = 1000

const POWERED_TIME_STEP = 0.001
const COASTING_TIME_STEP = 0.01
const MAX_FLIGHT_TIME = 3600
const MAX_TRAJECTORY_POINTS = 500

export class InvalidRocketDesignError extends Error {}

// ---------- Standard atmosphere (ISA, up to 20 km)

const GRAVITY = 9.80665
const GAS_CONSTANT = 287.05287
const SEA_LEVEL_TEMPERATURE = 288.15
const SEA_LEVEL_PRESSURE = 101325
const LAPSE_RATE = 0.0065
const TROPOPAUSE_ALTITUDE = 11000
const TROPOPAUSE_TEMPERATURE = SEA_LEVEL_TEMPERATURE - LAPSE_RATE * TROPOPAUSE_ALTITUDE

const pressureInTroposphere = altitude =>
    SEA_LEVEL_PRESSURE * Math.pow(1 - LAPSE_RATE * altitude / SEA_LEVEL_TEMPERATURE, GRAVITY / (GAS_CONSTANT * LAPSE_RATE))
const TROPOPAUSE_PRESSURE = pressureInTroposphere(TROPOPAUSE_ALTITUDE)

export const Atmosphere = Object.freeze({
    temperature: altitude => altitude < TROPOPAUSE_ALTITUDE
        ? SEA_LEVEL_TEMPERATURE - LAPSE_RATE * Math.max(altitude, 0)
        : TROPOPAUSE_TEMPERATURE,
    pressure: altitude => altitude < TROPOPAUSE_ALTITUDE
        ? pressureInTroposphere(Math.max(altitude, 0))
        : TROPOPAUSE_PRESSURE * Math.exp(-GRAVITY * (altitude - TROPOPAUSE_ALTITUDE) / (GAS_CONSTANT * TROPOPAUSE_TEMPERATURE)),
    /** air density in kg/m3 */
    density: altitude => Atmosphere.pressure(altitude) / (GAS_CONSTANT * Atmosphere.temperature(altitude)),
    /** speed of sound in m/s */
    speedOfSound: altitude => Math.sqrt(1.4 * GAS_CONSTANT * Atmosphere.temperature(altitude))
})

// ---------- Static stability (Barrowman)

const NOSE_CP_COEFFICIENTS = { CONICAL: 2 / 3, OGIVE: 0.466, PARABOLIC: 0.5 }

const totalLength = rocket => rocket.noseCone.length + rocket.bodyTube.length
const finRootLeadingEdge = rocket => totalLength(rocket) - rocket.fins.distanceFromAftEnd - rocket.fins.rootChord

function finsNormalForceCoefficient(fins, referenceDiameter) {
    const radius = referenceDiameter / 2
    const { rootChord, tipChord, span } = fins
    const midChordLength = Math.sqrt(Math.pow(span, 2) + Math.pow(fins.sweepLength + tipChord / 2 - rootChord / 2, 2))
    const interferenceFactor = 1 + radius / (span + radius)
    const finsCoefficient = (4 * fins.count * Math.pow(span / referenceDiameter, 2))
        / (1 + Math.sqrt(1 + Math.pow(2 * midChordLength / (rootChord + tipChord), 2)))
    return interferenceFactor * finsCoefficient
}

function finsCpFromRootLeadingEdge(fins) {
    const { rootChord, tipChord } = fins
    const chordSum = rootChord + tipChord
    return fins.sweepLength * (rootChord + 2 * tipChord) / (3 * chordSum) + (chordSum - rootChord * tipChord / chordSum) / 6
}

function finCgFromRootLeadingEdge(fins) {
    const { rootChord, tipChord } = fins
    return (fins.sweepLength * (rootChord + 2 * tipChord) + rootChord * rootChord + rootChord * tipChord + tipChord * tipChord)
        / (3 * (rootChord + tipChord))
}

function noseConeProfile(shape, length, radius) {
    switch (shape) {
        case 'CONICAL':
            return x => radius * x / length
        case 'OGIVE': {
            // tangent ogive
            const rho = (radius * radius + length * length) / (2 * radius)
            return x => Math.sqrt(Math.max(rho * rho - Math.pow(length - x, 2), 0)) + radius - rho
        }
        default:
            return x => radius * (2 * x / length - Math.pow(x / length, 2))
    }
}

/** Center of gravity of a thin shell nose cone, from the tip. */
function noseConeShellCg(shape, length, radius) {
    const profile = noseConeProfile(shape, length, radius)
    const step = length / NOSE_INTEGRATION_STEPS
    let surface = 0
    let moment = 0
    for (let i = 0; i < NOSE_INTEGRATION_STEPS; i++) {
        const x1 = i * step
        const x2 = x1 + step
        const r1 = profile(x1)
        const r2 = profile(x2)
        const elementSurface = Math.PI * (r1 + r2) * Math.hypot(step, r2 - r1)
        surface += elementSurface
        moment += elementSurface * (x1 + x2) / 2
    }
    return moment / surface
}

function stabilityStatus(margin) {
    if (margin < MIN_STABILITY_MARGIN) {
        return 'UNSTABLE'
    }
    return margin > MAX_STABILITY_MARGIN ? 'OVERSTABLE' : 'STABLE'
}

export function computeStability(rocket) {
    const { noseCone, bodyTube, fins, motor } = rocket
    const referenceDiameter = bodyTube.diameter

    const noseNormalForce = 2
    const noseCp = NOSE_CP_COEFFICIENTS[noseCone.shape] * noseCone.length
    const finsNormalForce = finsNormalForceCoefficient(fins, referenceDiameter)
    const finsCp = finRootLeadingEdge(rocket) + finsCpFromRootLeadingEdge(fins)
    const cp = (noseNormalForce * noseCp + finsNormalForce * finsCp) / (noseNormalForce + finsNormalForce)

    const motorCg = totalLength(rocket) - motor.length / 2
    const structureMasses = [
        [noseCone.massInGram, noseConeShellCg(noseCone.shape, noseCone.length, referenceDiameter / 2)],
        [bodyTube.massInGram, noseCone.length + bodyTube.length / 2],
        [fins.massInGram, finRootLeadingEdge(rocket) + finCgFromRootLeadingEdge(fins)],
        [motor.dryMassInGram, motorCg],
        ...(rocket.masses || []).map(mass => [mass.massInGram, mass.position])
    ]

    const burnoutMass = structureMasses.reduce((sum, [mass]) => sum + mass, 0)
    const burnoutMoment = structureMasses.reduce((sum, [mass, position]) => sum + mass * position, 0)
    const propellantMass = motor.propellantMassInGram
    const liftoffMass = burnoutMass + propellantMass
    const burnoutCg = burnoutMoment / burnoutMass
    const liftoffCg = (burnoutMoment + propellantMass * motorCg) / liftoffMass
    const stabilityMargin = (cp - liftoffCg) / referenceDiameter

    return {
        totalLength: totalLength(rocket),
        liftoffMassInGram: liftoffMass,
        burnoutMassInGram: burnoutMass,
        cp,
        liftoffCg,
        burnoutCg,
        stabilityMargin,
        burnoutStabilityMargin: (cp - burnoutCg) / referenceDiameter,
        normalForceCoefficient: noseNormalForce + finsNormalForce,
        status: stabilityStatus(stabilityMargin)
    }
}

// ---------- Vertical flight (1 degree of freedom, no wind, Runge-Kutta 4)

/** Thrust curve and propellant mass, burnt in proportion to the delivered impulse. */
function createFlightMotor(thrustCurve, propellantMass) {
    const times = thrustCurve.map(point => point.timeInSecond)
    const thrusts = thrustCurve.map(point => point.thrustInNewton)
    const cumulatedImpulses = new Array(times.length).fill(0)
    for (let i = 1; i < times.length; i++) {
        cumulatedImpulses[i] = cumulatedImpulses[i - 1] + (times[i] - times[i - 1]) * (thrusts[i] + thrusts[i - 1]) / 2
    }
    const burnTime = times[times.length - 1]
    const totalImpulse = cumulatedImpulses[cumulatedImpulses.length - 1]
    const segment = time => {
        let i = 0
        while (i < times.length - 2 && time > times[i + 1]) {
            i++
        }
        return i
    }
    const thrust = time => {
        if (time < times[0] || time > burnTime) {
            return 0
        }
        const i = segment(time)
        return thrusts[i] + (thrusts[i + 1] - thrusts[i]) * (time - times[i]) / (times[i + 1] - times[i])
    }
    const consumedPropellant = time => {
        if (time <= times[0] || totalImpulse <= 0) {
            return 0
        }
        if (time >= burnTime) {
            return propellantMass
        }
        const i = segment(time)
        const impulse = cumulatedImpulses[i] + (time - times[i]) * (thrusts[i] + thrust(time)) / 2
        return propellantMass * impulse / totalImpulse
    }
    return { burnTime, thrust, consumedPropellant }
}

function reduceTrajectory(trajectory) {
    if (trajectory.length <= MAX_TRAJECTORY_POINTS) {
        return trajectory
    }
    const reduced = []
    const stride = (trajectory.length - 1) / (MAX_TRAJECTORY_POINTS - 1)
    for (let i = 0; i < MAX_TRAJECTORY_POINTS - 1; i++) {
        // Java Math.round: rounds .5 up, like Math.round in JavaScript for a positive number
        reduced.push(trajectory[Math.round(i * stride)])
    }
    reduced.push(trajectory[trajectory.length - 1])
    return reduced
}

const flightPoint = (time, altitude, velocity, acceleration) => ({ time, altitude, velocity, acceleration })

/**
 * @param {number} [dragCoefficient] constant Cd, ignored when dragModel is given
 * @param {(mach: number) => number} [dragModel] Cd according to the Mach number (see dragModel.mjs)
 * @param {number} parachuteDragArea Cd of the parachute × area (m²), 0 without parachute
 * @param {number|null} ejectionDelay delay after the deployment event, null to deploy at apogee
 * @param {string} deploymentEvent 'BURNOUT' or 'APOGEE'
 * @return {Object|null} the flight, null when the rocket doesn't lift off
 */
export function simulateFlight(parameters) {
    const { motor, liftoffMass, referenceArea, dragCoefficient, dragModel, railLength, launchAltitude,
        parachuteDragArea, ejectionDelay, deploymentEvent } = parameters
    const rocketDragCoefficient = dragModel || constantDrag(dragCoefficient)
    let liftoff = false
    let deployed = false

    const mass = time => liftoffMass - motor.consumedPropellant(time)
    const acceleration = (time, altitude, velocity) => {
        const currentMass = mass(time)
        const thrust = motor.thrust(time)
        if (!liftoff) {
            return 0
        }
        const mach = Math.abs(velocity) / Atmosphere.speedOfSound(launchAltitude + altitude)
        const dragArea = referenceArea * rocketDragCoefficient(mach) + (deployed ? parachuteDragArea : 0)
        const drag = 0.5 * Atmosphere.density(launchAltitude + altitude) * velocity * Math.abs(velocity) * dragArea
        return (thrust - drag) / currentMass - GRAVITY
    }
    const rungeKutta4 = (time, altitude, velocity, step) => {
        const k1h = velocity
        const k1v = acceleration(time, altitude, velocity)
        const k2h = velocity + step / 2 * k1v
        const k2v = acceleration(time + step / 2, altitude + step / 2 * k1h, k2h)
        const k3h = velocity + step / 2 * k2v
        const k3v = acceleration(time + step / 2, altitude + step / 2 * k2h, k3h)
        const k4h = velocity + step * k3v
        const k4v = acceleration(time + step, altitude + step * k3h, k4h)
        return [
            altitude + step / 6 * (k1h + 2 * k2h + 2 * k3h + k4h),
            velocity + step / 6 * (k1v + 2 * k2v + 2 * k3v + k4v)
        ]
    }

    const afterApogee = deploymentEvent === 'APOGEE'
    const burnTime = motor.burnTime
    const trajectory = [flightPoint(0, 0, 0, 0)]

    let time = 0
    let altitude = 0
    let velocity = 0
    let railExitVelocity = null
    let apogeeTime = null
    let apogee = 0
    let burnoutAltitude = null
    let maxVelocity = 0
    let maxMach = 0
    let maxAcceleration = 0
    let deploymentAltitude = null
    let deploymentVelocity = null
    let deploymentTime = ejectionDelay != null && !afterApogee ? burnTime + ejectionDelay : null

    while (time < MAX_FLIGHT_TIME) {
        if (!liftoff && motor.thrust(time) > mass(time) * GRAVITY) {
            liftoff = true
        }
        if (!liftoff && time > burnTime) {
            return null
        }

        const step = time < burnTime ? POWERED_TIME_STEP : COASTING_TIME_STEP
        let [nextAltitude, nextVelocity] = rungeKutta4(time, altitude, velocity, step)
        const nextTime = time + step
        if (nextAltitude < 0 && apogeeTime === null) {
            // thrust lower than the weight just after liftoff: the rocket stays on the launch pad
            nextAltitude = 0
            nextVelocity = 0
        }
        const nextAcceleration = acceleration(nextTime, nextAltitude, nextVelocity)

        if (liftoff && nextAltitude <= 0 && apogeeTime !== null) {
            // landing: interpolation of the time when the altitude is 0
            const ratio = altitude / (altitude - nextAltitude)
            const landingTime = time + ratio * step
            const landingVelocity = velocity + ratio * (nextVelocity - velocity)
            trajectory.push(flightPoint(landingTime, 0, landingVelocity, nextAcceleration))
            // a parachute opened during the ascent brings the apogee forward: the optimal delay is the one of the flight
            // without parachute, otherwise it would depend on the delay entered
            const coastingApogeeTime = parachuteDragArea > 0 && deploymentTime < apogeeTime
                ? simulateFlight({ ...parameters, parachuteDragArea: 0 }).timeToApogee
                : apogeeTime
            return {
                apogee,
                timeToApogee: apogeeTime,
                maxVelocity,
                maxMach,
                maxAcceleration,
                railExitVelocity: railExitVelocity ?? 0,
                burnoutTime: burnTime,
                burnoutAltitude: burnoutAltitude ?? apogee,
                optimalEjectionDelay: Math.max(coastingApogeeTime - burnTime, 0),
                ejectionDelay: deploymentTime !== null ? deploymentTime - burnTime : Math.max(apogeeTime - burnTime, 0),
                deploymentAltitude,
                deploymentVelocity,
                groundHitVelocity: Math.abs(landingVelocity),
                flightTime: landingTime,
                trajectory: reduceTrajectory(trajectory)
            }
        }

        if (railExitVelocity === null && nextAltitude >= railLength) {
            const ratio = (railLength - altitude) / (nextAltitude - altitude)
            railExitVelocity = velocity + ratio * (nextVelocity - velocity)
        }
        if (burnoutAltitude === null && nextTime >= burnTime) {
            burnoutAltitude = nextAltitude
        }
        if (apogeeTime === null && liftoff && velocity > 0 && nextVelocity <= 0) {
            const ratio = velocity / (velocity - nextVelocity)
            apogeeTime = time + ratio * step
            apogee = Math.max(altitude, nextAltitude)
            if (deploymentTime === null) {
                deploymentTime = apogeeTime + (afterApogee && ejectionDelay != null ? ejectionDelay : 0)
            }
        }
        if (!deployed) {
            maxAcceleration = Math.max(maxAcceleration, nextAcceleration)
        }
        if (!deployed && deploymentTime !== null && nextTime >= deploymentTime && parachuteDragArea > 0) {
            deployed = true
            deploymentAltitude = nextAltitude
            deploymentVelocity = Math.abs(nextVelocity)
        }
        maxVelocity = Math.max(maxVelocity, nextVelocity)
        maxMach = Math.max(maxMach, nextVelocity / Atmosphere.speedOfSound(launchAltitude + nextAltitude))

        time = nextTime
        altitude = liftoff ? nextAltitude : 0
        velocity = liftoff ? nextVelocity : 0
        trajectory.push(flightPoint(time, altitude, velocity, liftoff ? nextAcceleration : 0))
    }

    throw new InvalidRocketDesignError(`The flight lasts more than ${MAX_FLIGHT_TIME} seconds`)
}

// ---------- Validation and complete computation

// values of the Java records: a missing number is 0, a missing Double is null
const num = value => value === null || value === undefined || value === '' ? 0 : Number(value)
const optional = value => value === null || value === undefined || value === '' ? null : Number(value)

function required(value, name) {
    if (value === null || value === undefined) {
        throw new InvalidRocketDesignError(`${name} is required`)
    }
    return value
}

function normalizeRocket(request) {
    const noseCone = required(request.noseCone, 'Nose cone')
    const bodyTube = required(request.bodyTube, 'Body tube')
    const fins = required(request.fins, 'Fins')
    const motor = required(request.motor, 'Motor')
    const flight = required(request.flight, 'Flight configuration')
    return {
        noseCone: { shape: noseCone.shape, length: num(noseCone.length), massInGram: num(noseCone.massInGram) },
        bodyTube: { length: num(bodyTube.length), diameter: num(bodyTube.diameter), massInGram: num(bodyTube.massInGram) },
        fins: {
            count: Math.trunc(num(fins.count)),
            rootChord: num(fins.rootChord),
            tipChord: num(fins.tipChord),
            span: num(fins.span),
            sweepLength: num(fins.sweepLength),
            distanceFromAftEnd: num(fins.distanceFromAftEnd),
            massInGram: num(fins.massInGram),
            // unknown thickness (rockets already saved): no wave drag of the fins
            thickness: optional(fins.thickness),
            crossSection: fins.crossSection || 'SQUARE'
        },
        masses: Array.isArray(request.masses)
            ? request.masses.map(mass => ({ name: mass.name, massInGram: num(mass.massInGram), position: num(mass.position) }))
            : null,
        motor: {
            length: num(motor.length),
            diameter: num(motor.diameter),
            dryMassInGram: num(motor.dryMassInGram),
            propellantMassInGram: num(motor.propellantMassInGram),
            thrustCurve: Array.isArray(motor.thrustCurve)
                ? motor.thrustCurve.map(point => ({ timeInSecond: num(point.timeInSecond), thrustInNewton: num(point.thrustInNewton) }))
                : null
        },
        flight: {
            railLengthInMeter: num(flight.railLengthInMeter),
            launchAltitudeInMeter: num(flight.launchAltitudeInMeter),
            dragCoefficient: num(flight.dragCoefficient),
            parachuteDiameter: optional(flight.parachuteDiameter),
            parachuteDragCoefficient: num(flight.parachuteDragCoefficient),
            ejectionDelayInSecond: optional(flight.ejectionDelayInSecond),
            deploymentEvent: flight.deploymentEvent || 'BURNOUT'
        }
    }
}

function checkLength(value, name) {
    if (!(value > 0) || value > MAX_LENGTH) {
        throw new InvalidRocketDesignError(`${name} should be between 0 and ${MAX_LENGTH} mm`)
    }
}

function checkMass(value, name) {
    if (!(value >= 0) || value > MAX_MASS) {
        throw new InvalidRocketDesignError(`${name} should be between 0 and ${MAX_MASS} g`)
    }
}

function checkPositive(value, name) {
    if (!(value >= 0) || value > MAX_LENGTH) {
        throw new InvalidRocketDesignError(`${name} should be positive`)
    }
}

function checkThrustCurve(thrustCurve) {
    if (!thrustCurve || thrustCurve.length < 2) {
        throw new InvalidRocketDesignError('Thrust curve should have at least 2 points')
    }
    if (thrustCurve.length > MAX_THRUST_POINTS) {
        throw new InvalidRocketDesignError(`Thrust curve should have at most ${MAX_THRUST_POINTS} points`)
    }
    let previousTime = -1
    for (const point of thrustCurve) {
        if (point.timeInSecond < 0 || point.thrustInNewton < 0 || Number.isNaN(point.thrustInNewton)) {
            throw new InvalidRocketDesignError('Thrust curve should have positive times and thrusts')
        }
        if (point.timeInSecond <= previousTime) {
            throw new InvalidRocketDesignError('Thrust curve times should be increasing')
        }
        previousTime = point.timeInSecond
    }
}

function validate(rocket) {
    const { noseCone, bodyTube, fins, motor, flight } = rocket
    if (!Object.prototype.hasOwnProperty.call(NOSE_CP_COEFFICIENTS, required(noseCone.shape, 'Nose cone shape'))) {
        throw new InvalidRocketDesignError('Nose cone shape is unknown')
    }
    checkLength(noseCone.length, 'Nose cone length')
    checkMass(noseCone.massInGram, 'Nose cone mass')

    checkLength(bodyTube.length, 'Body tube length')
    checkLength(bodyTube.diameter, 'Body tube diameter')
    checkMass(bodyTube.massInGram, 'Body tube mass')

    if (fins.count < 3 || fins.count > 8) {
        throw new InvalidRocketDesignError('Fin count should be between 3 and 8')
    }
    checkLength(fins.rootChord, 'Fin root chord')
    checkLength(fins.span, 'Fin span')
    checkPositive(fins.tipChord, 'Fin tip chord')
    checkPositive(fins.sweepLength, 'Fin sweep length')
    checkPositive(fins.distanceFromAftEnd, 'Fin distance from aft end')
    checkMass(fins.massInGram, 'Fins mass')
    if (fins.thickness !== null && !(fins.thickness > 0 && fins.thickness <= MAX_FIN_THICKNESS)) {
        throw new InvalidRocketDesignError(`Fin thickness should be between 0 and ${MAX_FIN_THICKNESS} mm`)
    }
    if (!FIN_CROSS_SECTIONS.includes(fins.crossSection)) {
        throw new InvalidRocketDesignError('Fin cross section is unknown')
    }
    if (fins.rootChord + fins.distanceFromAftEnd > bodyTube.length) {
        throw new InvalidRocketDesignError('Fins should be on the body tube (root chord + distance from aft end <= body tube length)')
    }

    checkLength(motor.length, 'Motor length')
    checkLength(motor.diameter, 'Motor diameter')
    checkMass(motor.dryMassInGram, 'Motor dry mass')
    checkMass(motor.propellantMassInGram, 'Propellant mass')
    if (motor.diameter > bodyTube.diameter) {
        throw new InvalidRocketDesignError('Motor diameter should not be greater than body tube diameter')
    }
    if (motor.length > bodyTube.length) {
        throw new InvalidRocketDesignError('Motor length should be lower than body tube length')
    }
    checkThrustCurve(motor.thrustCurve)
    if (noseCone.massInGram + bodyTube.massInGram + fins.massInGram + motor.dryMassInGram + motor.propellantMassInGram <= 0) {
        throw new InvalidRocketDesignError('Rocket mass should be greater than 0')
    }

    for (const mass of rocket.masses || []) {
        checkMass(mass.massInGram, 'Mass')
        checkPositive(mass.position, 'Mass position')
        if (mass.position > totalLength(rocket)) {
            throw new InvalidRocketDesignError('Mass position should be inside the rocket')
        }
    }

    checkPositive(flight.railLengthInMeter, 'Rail length')
    if (flight.launchAltitudeInMeter < 0 || flight.launchAltitudeInMeter > 5000) {
        throw new InvalidRocketDesignError('Launch altitude should be between 0 and 5000 m')
    }
    if (flight.dragCoefficient <= 0 || flight.dragCoefficient > 2) {
        throw new InvalidRocketDesignError('Drag coefficient should be between 0 and 2')
    }
    if (flight.parachuteDiameter !== null && flight.parachuteDiameter > 0
        && (flight.parachuteDragCoefficient <= 0 || flight.parachuteDragCoefficient > 3)) {
        throw new InvalidRocketDesignError('Parachute drag coefficient should be between 0 and 3')
    }
    if (flight.ejectionDelayInSecond !== null && (flight.ejectionDelayInSecond < 0 || flight.ejectionDelayInSecond > 60)) {
        throw new InvalidRocketDesignError('Ejection delay should be between 0 and 60 s')
    }
}

function flightWarnings(flight, hasParachute) {
    const warnings = []
    if (flight.railExitVelocity < MIN_RAIL_EXIT_VELOCITY) {
        warnings.push('LOW_RAIL_EXIT_VELOCITY')
    }
    if (!hasParachute) {
        warnings.push('NO_PARACHUTE')
    } else if (flight.deploymentAltitude === null) {
        warnings.push('DEPLOYMENT_AFTER_LANDING')
    } else if (flight.deploymentVelocity > MAX_DEPLOYMENT_VELOCITY) {
        warnings.push('HIGH_DEPLOYMENT_VELOCITY')
    }
    if (flight.groundHitVelocity > MAX_LANDING_VELOCITY) {
        warnings.push('HIGH_LANDING_VELOCITY')
    }
    if (flight.maxMach > MAX_SUBSONIC_MACH) {
        warnings.push('TRANSONIC')
    }
    if (flight.maxMach > SONIC_MACH) {
        warnings.push('SUPERSONIC')
    }
    return warnings
}

/**
 * Computes a rocket: same response as POST /rocket/compute of the back-end.
 * @return {{stability: Object, flight: Object|null, warnings: string[]}}
 * @throws {InvalidRocketDesignError} if the rocket is inconsistent
 */
export function computeRocket(request) {
    const rocket = normalizeRocket(request || {})
    validate(rocket)

    const warnings = []
    const stability = computeStability(rocket)
    if (stability.status === 'UNSTABLE') {
        warnings.push('UNSTABLE')
    } else if (stability.status === 'OVERSTABLE') {
        warnings.push('OVERSTABLE')
    }

    const { flight } = rocket
    const referenceArea = Math.PI * Math.pow(rocket.bodyTube.diameter / 1000, 2) / 4
    const hasParachute = flight.parachuteDiameter !== null && flight.parachuteDiameter > 0
    const parachuteDragArea = hasParachute
        ? flight.parachuteDragCoefficient * Math.PI * Math.pow(flight.parachuteDiameter / 1000, 2) / 4
        : 0

    const flightResult = simulateFlight({
        motor: createFlightMotor(rocket.motor.thrustCurve, rocket.motor.propellantMassInGram / 1000),
        liftoffMass: stability.liftoffMassInGram / 1000,
        referenceArea,
        dragModel: dragWithMachEffects(flight.dragCoefficient, rocket.noseCone, rocket.bodyTube.diameter, rocket.fins),
        railLength: flight.railLengthInMeter,
        launchAltitude: flight.launchAltitudeInMeter,
        parachuteDragArea,
        ejectionDelay: flight.ejectionDelayInSecond,
        deploymentEvent: flight.deploymentEvent
    })

    if (flightResult === null) {
        warnings.push('NO_LIFTOFF')
    } else {
        warnings.push(...flightWarnings(flightResult, hasParachute))
    }
    return { stability, flight: flightResult, warnings }
}
