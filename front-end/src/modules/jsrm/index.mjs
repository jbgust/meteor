// JavaScript port of Java-Solid-Rocket-Motor (JSRM 4.0, com.github.jbgust:Java-Solid-Rocket-Motor),
// to compute the motors in the browser, without back-end.
//
// The shaped grains (star, finocyl, C-slot, moon burner, end burner) use java.awt.geom.Area in Java;
// here, the geometry is reproduced with Clipper2 (clipper2-js, see geometry.mjs): their results are very close
// to the Java ones without being bit for bit identical.
export { createConfig } from './config.mjs'
export { createCombustionChamber, createHollowCylinderGrain, createSolidRocketMotor, GrainSurface } from './motor.mjs'
export {
    createCSlotGrain, createEndBurnerGrain, createFinocylGrain, createMoonBurnerGrain, createRodAndTubeGrain, createStarGrain
} from './grains.mjs'
export { createPropellant, PropellantType } from './propellant.mjs'
export { runSimulation, getMotorClassification, getMotorClassificationRange, getPortToThroatAreaWarning } from './simulation.mjs'
export {
    JSRMError, InvalidMotorDesignError, InvalidConfigurationError, ChamberPressureOutOfBoundError,
    MotorClassificationOutOfBoundError, InvalidResultError, LineCalculatorError, SimulationFailedError, findCause
} from './errors.mjs'
