package com.rocketmotordesign.rocket.response;

/**
 * @param time in second
 * @param altitude in meter (above the launch site)
 * @param velocity in m/s (positive upward)
 * @param acceleration in m/s2
 */
public record FlightPoint(double time, double altitude, double velocity, double acceleration) {
}
