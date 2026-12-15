package com.rocketmotordesign.rocket.response;

public enum RocketWarning {
    /** stability margin below 1 caliber */
    UNSTABLE,
    /** stability margin above 3 calibers: the rocket weathercocks with wind */
    OVERSTABLE,
    /** the motor thrust is lower than the rocket weight */
    NO_LIFTOFF,
    /** rail exit velocity below 15 m/s: the fins are not efficient enough yet */
    LOW_RAIL_EXIT_VELOCITY,
    /** no parachute: ballistic descent */
    NO_PARACHUTE,
    /** the rocket lands before the parachute deployment */
    DEPLOYMENT_AFTER_LANDING,
    /** parachute deployed far from apogee (more than 20 m/s): risk of zipper / broken shock cord */
    HIGH_DEPLOYMENT_VELOCITY,
    /** landing velocity above 7 m/s */
    HIGH_LANDING_VELOCITY,
    /** max speed above Mach 0.8: the drag rise near Mach 1 is estimated, the results are less accurate */
    TRANSONIC,
    /** max speed above Mach 1: Barrowman stability is only valid in subsonic flight, risk of fin flutter */
    SUPERSONIC
}
