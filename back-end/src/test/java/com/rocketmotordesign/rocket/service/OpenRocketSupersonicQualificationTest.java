package com.rocketmotordesign.rocket.service;

import com.rocketmotordesign.rocket.response.FlightResult;
import com.rocketmotordesign.rocket.response.RocketComputationResponse;
import com.rocketmotordesign.rocket.response.RocketWarning;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

import java.io.IOException;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.withinPercentage;

/**
 * Qualification of the transsonic and supersonic flight against OpenRocket 23.09: Horizon (same rocket as
 * {@link OpenRocketQualificationTest}) with a test motor reaching Mach 1.87, {@code openrocket/meteor-test-i600.eng}.
 * <p>
 * The OpenRocket simulation is "Simulation 3" of {@code openrocket/horizon-meteor-f54.ork} with the motor
 * replaced and no wind, run headless by {@code docs/openrocket/RunOR.java}. The drag coefficient entered in
 * METEOR is still 0.58, the subsonic Cd of OpenRocket. Details: {@code docs/qualification-openrocket.md}.
 */
class OpenRocketSupersonicQualificationTest {

    // OpenRocket flight data, I600 motor, no wind
    private static final double OR_APOGEE = 2327.75;
    private static final double OR_TIME_TO_APOGEE = 11.144;
    private static final double OR_MAX_VELOCITY = 632.226;
    private static final double OR_MAX_MACH = 1.8676;
    private static final double OR_MAX_ACCELERATION = 544.023;
    private static final double OR_RAIL_EXIT_VELOCITY = 32.834;
    private static final double OR_DEPLOYMENT_VELOCITY = 78.936;

    private static final double FLIGHT_TOLERANCE_PERCENT = 5;

    private static RocketComputationResponse response;

    @BeforeAll
    static void computeHorizon() throws IOException {
        RocketService rocketService = new RocketService(new StabilityCalculator(), new FlightSimulator());
        response = rocketService.compute(OpenRocketQualificationTest.horizon("/openrocket/meteor-test-i600.eng"));
    }

    @Test
    void shouldComputeSupersonicAscentCloseToOpenRocket() {
        FlightResult flight = response.flight();

        assertThat(flight.apogee()).isCloseTo(OR_APOGEE, withinPercentage(FLIGHT_TOLERANCE_PERCENT));
        assertThat(flight.timeToApogee()).isCloseTo(OR_TIME_TO_APOGEE, withinPercentage(FLIGHT_TOLERANCE_PERCENT));
        assertThat(flight.maxVelocity()).isCloseTo(OR_MAX_VELOCITY, withinPercentage(FLIGHT_TOLERANCE_PERCENT));
        assertThat(flight.maxMach()).isCloseTo(OR_MAX_MACH, withinPercentage(FLIGHT_TOLERANCE_PERCENT));
        assertThat(flight.maxAcceleration()).isCloseTo(OR_MAX_ACCELERATION, withinPercentage(FLIGHT_TOLERANCE_PERCENT));
        assertThat(flight.railExitVelocity()).isCloseTo(OR_RAIL_EXIT_VELOCITY, withinPercentage(FLIGHT_TOLERANCE_PERCENT));
        assertThat(flight.deploymentVelocity()).isCloseTo(OR_DEPLOYMENT_VELOCITY, withinPercentage(FLIGHT_TOLERANCE_PERCENT));
    }

    @Test
    void shouldWarnAboutSupersonicFlight() {
        assertThat(response.warnings()).contains(RocketWarning.TRANSONIC, RocketWarning.SUPERSONIC);
    }
}
