// Portage JavaScript de Java-Solid-Rocket-Motor (JSRM 4.0, com.github.jbgust:Java-Solid-Rocket-Motor),
// pour calculer les moteurs dans le navigateur, sans back-end.
//
// Les grains à forme (étoile, finocyl, C-slot, moon burner, end burner) utilisent java.awt.geom.Area en Java ;
// ici, la géométrie est reproduite avec Clipper2 (clipper2-js, voir geometry.mjs) : leurs résultats sont très proches
// de ceux de Java sans être identiques au bit près.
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
