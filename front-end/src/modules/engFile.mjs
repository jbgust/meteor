// RASP motor files (.eng), the format of commercial motor thrust curves (thrustcurve.org, OpenRocket, RockSim...).
//
// ; comment
// H128W 29 194 6-10-14 0.0947 0.2059 AT        <- name, diameter (mm), length (mm), delays, propellant and total mass (kg), manufacturer
//    0.011 165.0                                 <- time (s) and thrust (N), one point per line
//    ...
//    1.36 0.0
// ;                                              <- optional end of the motor, several motors can follow

const KG_IN_GRAM = 1000
// same limit as the backend
export const MAX_THRUST_POINTS = 5000

export class EngParseError extends Error {
    constructor(reason, line) {
        super(line ? `${reason} (line ${line})` : reason)
        this.reason = reason
        this.line = line
    }
}

const isNumber = value => value !== '' && !isNaN(Number(value)) && isFinite(Number(value))

function parseHeader(fields, lineNumber) {
    if (fields.length < 7 || ![1, 2, 4, 5].every(index => isNumber(fields[index]))) {
        throw new EngParseError('Invalid motor header', lineNumber)
    }
    const [name, diameter, length, delays, propellantMass, totalMass, ...manufacturer] = fields
    return {
        name,
        diameter: Number(diameter),
        length: Number(length),
        delays,
        propellantMassInGram: Number(propellantMass) * KG_IN_GRAM,
        totalMassInGram: Number(totalMass) * KG_IN_GRAM,
        manufacturer: manufacturer.join(' '),
        points: []
    }
}

function parsePoint(fields, lineNumber) {
    if (fields.length !== 2 || !fields.every(isNumber)) {
        throw new EngParseError('Invalid thrust point', lineNumber)
    }
    const [time, thrust] = fields.map(Number)
    if (time < 0 || thrust < 0) {
        throw new EngParseError('Negative time or thrust', lineNumber)
    }
    return { timeInSecond: time, thrustInNewton: thrust }
}

/**
 * Thrust curve as expected by the backend: starts at t = 0 and strictly increasing times.
 */
function normalizeCurve(motor) {
    const curve = []
    for (const point of motor.points) {
        if (curve.length && point.timeInSecond <= curve[curve.length - 1].timeInSecond) {
            throw new EngParseError(`Thrust curve times of ${motor.name} should be increasing`)
        }
        curve.push(point)
    }
    if (curve.length && curve[0].timeInSecond > 0) {
        curve.unshift({ timeInSecond: 0, thrustInNewton: 0 })
    }
    if (curve.length < 2) {
        throw new EngParseError(`Thrust curve of ${motor.name} should have at least 2 points`)
    }
    if (curve.length > MAX_THRUST_POINTS) {
        throw new EngParseError(`Thrust curve of ${motor.name} should have at most ${MAX_THRUST_POINTS} points`)
    }
    return curve
}

/**
 * Motors of a RASP file (.eng).
 * @return [{ name, manufacturer, diameter, length, delays, propellantMassInGram, totalMassInGram, thrustCurve }]
 * @throws EngParseError when the file is not a valid RASP file
 */
export function parseEngFile(content) {
    const motors = []
    let current = null
    const close = () => {
        if (current) {
            const thrustCurve = normalizeCurve(current)
            delete current.points
            motors.push({ ...current, thrustCurve })
            current = null
        }
    }

    String(content ?? '').split(/\r?\n/).forEach((rawLine, index) => {
        const lineNumber = index + 1
        const commentStart = rawLine.indexOf(';')
        const line = (commentStart >= 0 ? rawLine.slice(0, commentStart) : rawLine).trim()
        // a ';' after the thrust points ends the motor
        if (!line) {
            if (commentStart >= 0 && current?.points.length) close()
            return
        }
        const fields = line.split(/\s+/)
        if (!current) {
            current = parseHeader(fields, lineNumber)
        } else if (fields.length >= 7 && !isNumber(fields[0]) && current.points.length) {
            // next motor without a ';' separator
            close()
            current = parseHeader(fields, lineNumber)
        } else {
            current.points.push(parsePoint(fields, lineNumber))
        }
    })
    close()

    if (!motors.length) {
        throw new EngParseError('No motor found')
    }
    return motors
}

/**
 * Motor of the rocket (as built by motorFromComputation) from a motor of a RASP file.
 * The dry mass is the total mass minus the propellant mass.
 */
export function motorFromEng(engMotor) {
    const dryMass = engMotor.totalMassInGram - engMotor.propellantMassInGram
    return {
        description: [engMotor.manufacturer, engMotor.name].filter(Boolean).join(' '),
        motorId: null,
        propellantMassInGram: round1(engMotor.propellantMassInGram),
        dryMassInGram: dryMass >= 0 ? round1(dryMass) : null,
        diameter: engMotor.diameter > 0 ? engMotor.diameter : null,
        length: engMotor.length > 0 ? engMotor.length : null,
        thrustCurve: engMotor.thrustCurve
    }
}

const round1 = value => Math.round(value * 10) / 10
