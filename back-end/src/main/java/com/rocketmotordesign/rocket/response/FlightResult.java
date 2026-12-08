package com.rocketmotordesign.rocket.response;

import java.util.List;

/**
 * Vertical flight (1 degree of freedom, no wind). Times in second, altitudes in meter (above the launch site),
 * velocities in m/s, accelerations in m/s2.
 *
 * @param ejectionDelay delay between burnout and parachute deployment used by the simulation
 * @param deploymentAltitude altitude at parachute deployment, null when the rocket lands before deployment
 * @param deploymentVelocity speed at parachute deployment, null when the rocket lands before deployment
 * @param groundHitVelocity vertical speed when the rocket lands (descent rate under parachute)
 */
public record FlightResult(
        double apogee,
        double timeToApogee,
        double maxVelocity,
        double maxMach,
        double maxAcceleration,
        double railExitVelocity,
        double burnoutTime,
        double burnoutAltitude,
        double optimalEjectionDelay,
        double ejectionDelay,
        Double deploymentAltitude,
        Double deploymentVelocity,
        double groundHitVelocity,
        double flightTime,
        List<FlightPoint> trajectory) {
}
