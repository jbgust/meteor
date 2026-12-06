package com.rocketmotordesign.rocket.service;

/**
 * International Standard Atmosphere (troposphere and lower stratosphere, up to 20 km).
 */
public final class Atmosphere {

    public static final double GRAVITY = 9.80665;
    private static final double GAS_CONSTANT = 287.05287;
    private static final double SEA_LEVEL_TEMPERATURE = 288.15;
    private static final double SEA_LEVEL_PRESSURE = 101325;
    private static final double LAPSE_RATE = 0.0065;
    private static final double TROPOPAUSE_ALTITUDE = 11000;
    private static final double TROPOPAUSE_TEMPERATURE = SEA_LEVEL_TEMPERATURE - LAPSE_RATE * TROPOPAUSE_ALTITUDE;
    private static final double TROPOPAUSE_PRESSURE = pressureInTroposphere(TROPOPAUSE_ALTITUDE);

    private Atmosphere() {
    }

    public static double temperature(double altitude) {
        return altitude < TROPOPAUSE_ALTITUDE ? SEA_LEVEL_TEMPERATURE - LAPSE_RATE * Math.max(altitude, 0) : TROPOPAUSE_TEMPERATURE;
    }

    public static double pressure(double altitude) {
        if (altitude < TROPOPAUSE_ALTITUDE) {
            return pressureInTroposphere(Math.max(altitude, 0));
        }
        return TROPOPAUSE_PRESSURE * Math.exp(-GRAVITY * (altitude - TROPOPAUSE_ALTITUDE) / (GAS_CONSTANT * TROPOPAUSE_TEMPERATURE));
    }

    /**
     * @return air density in kg/m3
     */
    public static double density(double altitude) {
        return pressure(altitude) / (GAS_CONSTANT * temperature(altitude));
    }

    /**
     * @return speed of sound in m/s
     */
    public static double speedOfSound(double altitude) {
        return Math.sqrt(1.4 * GAS_CONSTANT * temperature(altitude));
    }

    private static double pressureInTroposphere(double altitude) {
        return SEA_LEVEL_PRESSURE * Math.pow(1 - LAPSE_RATE * altitude / SEA_LEVEL_TEMPERATURE,
                GRAVITY / (GAS_CONSTANT * LAPSE_RATE));
    }
}
