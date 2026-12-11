package com.rocketmotordesign.rocket.service;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.within;

class AtmosphereTest {

    // reference values of the International Standard Atmosphere (U.S. Standard Atmosphere 1976, geopotential altitude)
    @ParameterizedTest
    @CsvSource({
            "0, 288.15, 101325, 1.2250, 340.29",
            "1000, 281.65, 89875, 1.1117, 336.43",
            "5000, 255.65, 54020, 0.7361, 320.53",
            "11000, 216.65, 22632, 0.3639, 295.07",
            "15000, 216.65, 12045, 0.19367, 295.07"
    })
    void shouldComputeStandardAtmosphere(double altitude, double temperature, double pressure, double density, double speedOfSound) {
        assertThat(Atmosphere.temperature(altitude)).isCloseTo(temperature, within(0.01));
        assertThat(Atmosphere.pressure(altitude)).isCloseTo(pressure, within(pressure * 0.001));
        assertThat(Atmosphere.density(altitude)).isCloseTo(density, within(density * 0.001));
        assertThat(Atmosphere.speedOfSound(altitude)).isCloseTo(speedOfSound, within(0.05));
    }
}
