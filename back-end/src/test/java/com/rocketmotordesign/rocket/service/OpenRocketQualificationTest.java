package com.rocketmotordesign.rocket.service;

import com.rocketmotordesign.rocket.request.DeploymentEvent;
import com.rocketmotordesign.rocket.request.FinCrossSection;
import com.rocketmotordesign.rocket.request.NoseConeShape;
import com.rocketmotordesign.rocket.request.RocketComputationRequest;
import com.rocketmotordesign.rocket.request.RocketComputationRequest.BodyTube;
import com.rocketmotordesign.rocket.request.RocketComputationRequest.FinSet;
import com.rocketmotordesign.rocket.request.RocketComputationRequest.Flight;
import com.rocketmotordesign.rocket.request.RocketComputationRequest.MassComponent;
import com.rocketmotordesign.rocket.request.RocketComputationRequest.NoseCone;
import com.rocketmotordesign.rocket.request.RocketComputationRequest.RocketMotor;
import com.rocketmotordesign.rocket.request.RocketComputationRequest.ThrustPoint;
import com.rocketmotordesign.rocket.response.FlightResult;
import com.rocketmotordesign.rocket.response.RocketComputationResponse;
import com.rocketmotordesign.rocket.response.StabilityResult;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.within;
import static org.assertj.core.api.Assertions.withinPercentage;

/**
 * Qualification of the rocket design algorithms against an OpenRocket 23.09 simulation of the same rocket.
 * <p>
 * Reference: Horizon with the METEOR V3 F54 motor, "Simulation 3" of {@code openrocket/horizon-meteor-f54.ork}
 * (test resources). Flight values come from the {@code flightdata} of the simulation, CP and CG from its
 * data export (CP at zero angle of attack, 2 s after liftoff). The thrust curve is the RASP export of the motor
 * used by OpenRocket ({@code openrocket/meteor-v3-f54.eng}).
 * <p>
 * Our model is simpler than OpenRocket (1 DOF, no wind, Cd constant below Mach 0.8, Barrowman CP at zero angle of attack),
 * so values are compared with a tolerance, not for equality. Known differences of the input mapping:
 * <ul>
 *     <li>the motor sticks out 30 mm from the aft end in OpenRocket, it is flush with the aft end here;</li>
 *     <li>the drag coefficient is the mean Cd computed by OpenRocket during the ascent (0.575 to 0.583);</li>
 *     <li>OpenRocket simulates a 2 m/s wind and the rocket attitude (angle of attack after apogee).</li>
 * </ul>
 * Details of the comparison: {@code docs/qualification-openrocket.md}.
 */
class OpenRocketQualificationTest {

    // OpenRocket flightdata
    private static final double OR_APOGEE = 273.16;
    private static final double OR_TIME_TO_APOGEE = 7.857;
    private static final double OR_MAX_VELOCITY = 76.342;
    private static final double OR_MAX_ACCELERATION = 89.728;
    private static final double OR_MAX_MACH = 0.225;
    private static final double OR_RAIL_EXIT_VELOCITY = 9.487;
    private static final double OR_DEPLOYMENT_VELOCITY = 19.323;
    private static final double OR_GROUND_HIT_VELOCITY = 7.037;
    private static final double OR_FLIGHT_TIME = 45.251;

    // OpenRocket data export
    private static final double OR_LIFTOFF_MASS = 762.6;
    private static final double OR_BURNOUT_MASS = 700.6;
    private static final double OR_CP = 673.5;
    private static final double OR_LIFTOFF_CG = 576.4;
    private static final double OR_BURNOUT_CG = 551.2;
    private static final double OR_BURNOUT_STABILITY_MARGIN = 2.446;

    private static final double FLIGHT_TOLERANCE_PERCENT = 5;
    private static final double DESCENT_TOLERANCE_PERCENT = 10;

    private static RocketComputationResponse response;

    @BeforeAll
    static void computeHorizon() throws IOException {
        RocketService rocketService = new RocketService(new StabilityCalculator(), new FlightSimulator());
        response = rocketService.compute(horizon("/openrocket/meteor-v3-f54.eng"));
    }

    @Test
    void shouldComputeTheSameMassesAsOpenRocket() {
        StabilityResult stability = response.stability();

        assertThat(stability.liftoffMassInGram()).isCloseTo(OR_LIFTOFF_MASS, within(1d));
        assertThat(stability.burnoutMassInGram()).isCloseTo(OR_BURNOUT_MASS, within(1d));
    }

    @Test
    void shouldComputeStabilityCloseToOpenRocket() {
        StabilityResult stability = response.stability();

        assertThat(stability.cp()).isCloseTo(OR_CP, within(10d));
        // the motor overhang moves the OpenRocket CG 4 to 6 mm aft
        assertThat(stability.liftoffCg()).isCloseTo(OR_LIFTOFF_CG, within(10d));
        assertThat(stability.burnoutCg()).isCloseTo(OR_BURNOUT_CG, within(10d));
        assertThat(stability.burnoutStabilityMargin()).isCloseTo(OR_BURNOUT_STABILITY_MARGIN, within(0.3));
    }

    @Test
    void shouldComputeAscentCloseToOpenRocket() {
        FlightResult flight = response.flight();

        assertThat(flight.apogee()).isCloseTo(OR_APOGEE, withinPercentage(FLIGHT_TOLERANCE_PERCENT));
        assertThat(flight.timeToApogee()).isCloseTo(OR_TIME_TO_APOGEE, withinPercentage(FLIGHT_TOLERANCE_PERCENT));
        assertThat(flight.maxVelocity()).isCloseTo(OR_MAX_VELOCITY, withinPercentage(FLIGHT_TOLERANCE_PERCENT));
        assertThat(flight.maxAcceleration()).isCloseTo(OR_MAX_ACCELERATION, withinPercentage(FLIGHT_TOLERANCE_PERCENT));
        assertThat(flight.maxMach()).isCloseTo(OR_MAX_MACH, withinPercentage(FLIGHT_TOLERANCE_PERCENT));
        assertThat(flight.railExitVelocity()).isCloseTo(OR_RAIL_EXIT_VELOCITY, withinPercentage(FLIGHT_TOLERANCE_PERCENT));
    }

    @Test
    void shouldComputeRecoveryCloseToOpenRocket() {
        FlightResult flight = response.flight();

        // after apogee OpenRocket falls with a high angle of attack (wind, 3 DOF): more drag than our axial Cd,
        // so the rocket falls slower before deployment (19.3 m/s against 20.6 m/s here)
        assertThat(flight.deploymentVelocity()).isCloseTo(OR_DEPLOYMENT_VELOCITY, withinPercentage(DESCENT_TOLERANCE_PERCENT));
        assertThat(flight.groundHitVelocity()).isCloseTo(OR_GROUND_HIT_VELOCITY, withinPercentage(FLIGHT_TOLERANCE_PERCENT));
        assertThat(flight.flightTime()).isCloseTo(OR_FLIGHT_TIME, withinPercentage(FLIGHT_TOLERANCE_PERCENT));
    }

    /**
     * Horizon as described in the .ork file, with the motor of a RASP file of the test resources.
     * The two OpenRocket body tubes (carbon tube 700 mm, 291 g and fin can 110 mm, 87 g) are one 810 mm tube here: their masses are point masses at their own CG
     * so that the CG is the same as in OpenRocket.
     */
    static RocketComputationRequest horizon(String motorResource) throws IOException {
        RocketMotor motor = readRaspMotor(motorResource);
        double burnTime = motor.thrustCurve().getLast().timeInSecond();
        return new RocketComputationRequest(
                new NoseCone(NoseConeShape.OGIVE, 100, 25),
                new BodyTube(810, 50, 0),
                new FinSet(3, 94.5, 45, 49.5, 49.5, 0, 0, 3d, FinCrossSection.ROUNDED),
                List.of(
                        new MassComponent("Corps carbone", 291, 100 + 700 / 2d),
                        new MassComponent("Bloc ailerons", 87, 100 + 700 + 110 / 2d),
                        new MassComponent("Parachute", 86, 100 + 80 + 170 / 2d),
                        new MassComponent("Support parachute", 26.6, 100 + 250 + 25 / 2d),
                        new MassComponent("SEP", 92, 100 + 700 - 20 - 120 / 2d)),
                motor,
                // parachute: 600 mm, Cd auto = 0.8, deployed 10 s after launch
                new Flight(1, 0, 0.58, 600d, 0.8, 10 - burnTime, DeploymentEvent.BURNOUT));
    }

    /**
     * RASP format: a header line "name diameter(mm) length(mm) delays propellantMass(kg) totalMass(kg) maker",
     * then "time(s) thrust(N)" lines.
     */
    private static RocketMotor readRaspMotor(String resource) throws IOException {
        try (InputStream input = OpenRocketQualificationTest.class.getResourceAsStream(resource)) {
            List<String> lines = new String(input.readAllBytes(), StandardCharsets.US_ASCII).lines()
                    .map(String::trim)
                    .filter(line -> !line.isEmpty() && !line.startsWith(";"))
                    .toList();
            String[] header = lines.getFirst().split("\\s+");
            double propellantMass = Double.parseDouble(header[4]) * 1000;
            double totalMass = Double.parseDouble(header[5]) * 1000;
            List<ThrustPoint> thrustCurve = lines.stream().skip(1)
                    .map(line -> line.split("\\s+"))
                    .map(point -> new ThrustPoint(Double.parseDouble(point[0]), Double.parseDouble(point[1])))
                    .toList();
            return new RocketMotor(Double.parseDouble(header[2]), Double.parseDouble(header[1]),
                    totalMass - propellantMass, propellantMass, thrustCurve);
        }
    }
}
