// Portage JavaScript de Java-Solid-Rocket-Motor (JSRM 4.0, com.github.jbgust:Java-Solid-Rocket-Motor),
// pour calculer les moteurs dans le navigateur, sans back-end.
//
// Prototype : seul le grain cylindrique creux (HollowCylinderGrain) est porté. Les autres grains
// (étoile, finocyl, C-slot, moon burner, rod and tube, end burner) restent à porter ; la plupart
// s'appuient sur java.awt.geom.Area côté Java.
export { createConfig } from './config.mjs'
export { createCombustionChamber, createHollowCylinderGrain, createSolidRocketMotor, GrainSurface } from './motor.mjs'
export { createPropellant, PropellantType } from './propellant.mjs'
export { runSimulation, getMotorClassification, getPortToThroatAreaWarning } from './simulation.mjs'
export {
    JSRMError, InvalidMotorDesignError, InvalidConfigurationError, ChamberPressureOutOfBoundError,
    MotorClassificationOutOfBoundError, InvalidResultError, LineCalculatorError, SimulationFailedError, findCause
} from './errors.mjs'
