package com.rocketmotordesign.rocket.service;

import com.rocketmotordesign.rocket.request.DeploymentEvent;
import com.rocketmotordesign.rocket.request.NoseConeShape;
import com.rocketmotordesign.rocket.request.RocketComputationRequest.NoseCone;
import com.rocketmotordesign.rocket.request.RocketComputationRequest.ThrustPoint;
import com.rocketmotordesign.rocket.response.FlightPoint;
import com.rocketmotordesign.rocket.response.FlightResult;
import com.rocketmotordesign.rocket.service.FlightSimulator.Motor;
import org.junit.jupiter.api.Test;

import java.util.List;

import static com.rocketmotordesign.rocket.service.Atmosphere.GRAVITY;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.within;

class FlightSimulatorTest {

    private static final double NO_DRAG = 0;
    private static final double NO_PARACHUTE = 0;

    private final FlightSimulator flightSimulator = new FlightSimulator();

    /**
     * 1 kg, constant thrust giving 20 m/s² during 2 s, no propellant mass, no drag:
     * burnout velocity = 40 m/s, burnout altitude = 40 m,
     * apogee = 40 + 40² / 2g = 121.577 m reached at 2 + 40 / g = 6.0789 s
     */
    @Test
    void shouldMatchAnalyticalSolutionWithoutDrag() {
        Motor motor = new Motor(constantThrust(GRAVITY + 20, 2), 0);

        FlightResult result = flightSimulator.simulate(motor, 1, 0.001, NO_DRAG, 1, 0, NO_PARACHUTE, null);

        assertThat(result.burnoutTime()).isEqualTo(2);
        assertThat(result.burnoutAltitude()).isCloseTo(40, within(0.05));
        assertThat(result.maxVelocity()).isCloseTo(40, within(0.01));
        assertThat(result.maxAcceleration()).isCloseTo(20, within(0.01));
        assertThat(result.apogee()).isCloseTo(121.577, within(0.05));
        assertThat(result.timeToApogee()).isCloseTo(6.0789, within(0.01));
        assertThat(result.optimalEjectionDelay()).isCloseTo(4.0789, within(0.01));
        // rail exit: v = sqrt(2 * a * railLength)
        assertThat(result.railExitVelocity()).isCloseTo(Math.sqrt(2 * 20 * 1), within(0.01));
        // ballistic descent from the apogee: v = sqrt(2 g h)
        assertThat(result.groundHitVelocity()).isCloseTo(Math.sqrt(2 * GRAVITY * 121.577), within(0.1));
        assertThat(result.flightTime()).isCloseTo(6.0789 + Math.sqrt(2 * 121.577 / GRAVITY), within(0.02));
    }

    @Test
    void shouldReachTerminalVelocityUnderParachute() {
        Motor motor = new Motor(constantThrust(50, 1), 0);
        double mass = 1;
        double rocketDragArea = 0.5 * 0.002;
        double parachuteDragArea = 0.75 * Math.PI * 0.6 * 0.6 / 4;

        FlightResult result = flightSimulator.simulate(motor, mass, 0.002, 0.5, 1, 0, parachuteDragArea, null);

        // terminal velocity near the ground: v = sqrt(2 m g / (rho Cd A))
        double terminalVelocity = Math.sqrt(2 * mass * GRAVITY / (Atmosphere.density(0) * (rocketDragArea + parachuteDragArea)));
        assertThat(result.groundHitVelocity()).isCloseTo(terminalVelocity, within(terminalVelocity * 0.01));
        // deployed at apogee by default
        assertThat(result.ejectionDelay()).isCloseTo(result.optimalEjectionDelay(), within(1e-9));
        assertThat(result.deploymentAltitude()).isCloseTo(result.apogee(), within(0.5));
        assertThat(result.deploymentVelocity()).isLessThan(1);
    }

    @Test
    void shouldReduceApogeeWithDrag() {
        Motor motor = new Motor(constantThrust(GRAVITY + 20, 2), 0);

        FlightResult withoutDrag = flightSimulator.simulate(motor, 1, 0.002, NO_DRAG, 1, 0, NO_PARACHUTE, null);
        FlightResult withDrag = flightSimulator.simulate(motor, 1, 0.002, 0.75, 1, 0, NO_PARACHUTE, null);
        FlightResult withDragInAltitude = flightSimulator.simulate(motor, 1, 0.002, 0.75, 1, 3000, NO_PARACHUTE, null);

        assertThat(withDrag.apogee()).isLessThan(withoutDrag.apogee());
        // thinner air
        assertThat(withDragInAltitude.apogee()).isBetween(withDrag.apogee(), withoutDrag.apogee());
    }

    @Test
    void shouldDeployParachuteAfterTheEjectionDelay() {
        Motor motor = new Motor(constantThrust(50, 1), 0);

        FlightResult result = flightSimulator.simulate(motor, 1, 0.002, 0.5, 1, 0, 0.2, 1.5);

        assertThat(result.ejectionDelay()).isEqualTo(1.5);
        FlightPoint deploymentPoint = result.trajectory().stream()
                .filter(point -> point.time() >= 2.5)
                .findFirst().orElseThrow();
        assertThat(result.deploymentAltitude()).isCloseTo(deploymentPoint.altitude(), within(1d));
        // still climbing at deployment
        assertThat(result.deploymentVelocity()).isGreaterThan(5);
    }

    @Test
    void shouldDeployParachuteAfterTheDelayCountedFromApogee() {
        Motor motor = new Motor(constantThrust(50, 1), 0);

        FlightResult result = flightSimulator.simulate(motor, 1, 0.002, 0.5, 1, 0, 0.2, 3d, DeploymentEvent.APOGEE);

        assertThat(result.ejectionDelay()).isCloseTo(result.timeToApogee() + 3 - result.burnoutTime(), within(0.02));
        FlightPoint deploymentPoint = result.trajectory().stream()
                .filter(point -> point.time() >= result.timeToApogee() + 3)
                .findFirst().orElseThrow();
        assertThat(result.deploymentAltitude()).isCloseTo(deploymentPoint.altitude(), within(1d));
        // falling for 3 s at deployment
        assertThat(result.deploymentAltitude()).isLessThan(result.apogee());
        assertThat(result.deploymentVelocity()).isGreaterThan(15);
    }

    @Test
    void shouldDeployParachuteAtApogeeWithoutDelay() {
        Motor motor = new Motor(constantThrust(50, 1), 0);

        FlightResult result = flightSimulator.simulate(motor, 1, 0.002, 0.5, 1, 0, 0.2, 0d, DeploymentEvent.APOGEE);

        assertThat(result.ejectionDelay()).isCloseTo(result.optimalEjectionDelay(), within(0.02));
        assertThat(result.deploymentVelocity()).isLessThan(1);
    }

    @Test
    void shouldNotDeployParachuteIfTheRocketLandsBefore() {
        Motor motor = new Motor(constantThrust(50, 1), 0);

        FlightResult result = flightSimulator.simulate(motor, 1, 0.002, 0.5, 1, 0, 0.2, 60d);

        assertThat(result.deploymentAltitude()).isNull();
        assertThat(result.deploymentVelocity()).isNull();
    }

    @Test
    void shouldNotLiftOffIfThrustIsLowerThanWeight() {
        Motor motor = new Motor(constantThrust(GRAVITY * 0.9, 2), 0);

        assertThat(flightSimulator.simulate(motor, 1, 0.002, 0.5, 1, 0, NO_PARACHUTE, null)).isNull();
    }

    @Test
    void shouldWaitOnThePadUntilThrustIsGreaterThanWeight() {
        // thrust grows linearly from 0 to 40 N in 1 s, the 1 kg rocket lifts off at t = g / 40 s
        Motor motor = new Motor(List.of(new ThrustPoint(0, 0), new ThrustPoint(1, 40), new ThrustPoint(2, 40)), 0);

        FlightResult result = flightSimulator.simulate(motor, 1, 0.002, 0.5, 1, 0, NO_PARACHUTE, null);

        assertThat(result.trajectory()).allSatisfy(point -> assertThat(point.altitude()).isGreaterThanOrEqualTo(0));
        double liftoffTime = GRAVITY / 40;
        assertThat(result.trajectory().stream().filter(point -> point.time() < liftoffTime))
                .allSatisfy(point -> assertThat(point.altitude()).isZero());
    }

    @Test
    void shouldSlowDownASupersonicRocketWithTheDragRiseNearMach1() {
        Motor motor = new Motor(constantThrust(1000, 1.5), 0.3);

        FlightResult constantDrag = flightSimulator.simulate(motor, 1.5, 0.002, DragModel.constant(0.5), 1, 0, NO_PARACHUTE, null, DeploymentEvent.BURNOUT);
        FlightResult machDependentDrag = flightSimulator.simulate(motor, 1.5, 0.002, DragModel.withMachEffects(0.5, new NoseCone(NoseConeShape.OGIVE, 150, 50), 50, null), 1, 0, NO_PARACHUTE, null, DeploymentEvent.BURNOUT);

        assertThat(constantDrag.maxMach()).isGreaterThan(1);
        assertThat(machDependentDrag.maxVelocity()).isLessThan(constantDrag.maxVelocity());
        assertThat(machDependentDrag.apogee()).isLessThan(constantDrag.apogee());
    }

    @Test
    void shouldNotChangeASlowFlightWithMachEffects() {
        Motor motor = new Motor(constantThrust(30, 2), 0.1);

        FlightResult constantDrag = flightSimulator.simulate(motor, 1, 0.002, 0.5, 1, 0, NO_PARACHUTE, null);
        FlightResult machDependentDrag = flightSimulator.simulate(motor, 1, 0.002, DragModel.withMachEffects(0.5, new NoseCone(NoseConeShape.OGIVE, 150, 50), 50, null), 1, 0, NO_PARACHUTE, null, DeploymentEvent.BURNOUT);

        assertThat(constantDrag.maxMach()).isLessThan(0.3);
        assertThat(machDependentDrag.apogee()).isEqualTo(constantDrag.apogee());
    }

    @Test
    void shouldConsumePropellantProportionallyToTheImpulse() {
        Motor motor = new Motor(constantThrust(100, 2), 0.5);

        assertThat(motor.totalImpulse()).isCloseTo(200, within(1e-9));
        assertThat(motor.consumedPropellant(0)).isZero();
        assertThat(motor.consumedPropellant(1)).isCloseTo(0.25, within(1e-9));
        assertThat(motor.consumedPropellant(2)).isCloseTo(0.5, within(1e-9));
        assertThat(motor.consumedPropellant(3)).isCloseTo(0.5, within(1e-9));
    }

    @Test
    void shouldInterpolateThrust() {
        Motor motor = new Motor(List.of(new ThrustPoint(0, 0), new ThrustPoint(0.1, 100), new ThrustPoint(1.1, 50)), 0.1);

        assertThat(motor.thrust(0.05)).isCloseTo(50, within(1e-9));
        assertThat(motor.thrust(0.6)).isCloseTo(75, within(1e-9));
        assertThat(motor.thrust(1.2)).isZero();
        assertThat(motor.burnTime()).isEqualTo(1.1);
    }

    @Test
    void shouldGoHigherWhenPropellantMassIsConsumed() {
        FlightResult constantMass = flightSimulator.simulate(new Motor(constantThrust(50, 2), 0), 2, 0.002, 0.5, 1, 0, NO_PARACHUTE, null);
        FlightResult decreasingMass = flightSimulator.simulate(new Motor(constantThrust(50, 2), 0.5), 2, 0.002, 0.5, 1, 0, NO_PARACHUTE, null);

        assertThat(decreasingMass.apogee()).isGreaterThan(constantMass.apogee());
    }

    @Test
    void shouldLimitTheTrajectorySize() {
        FlightResult result = flightSimulator.simulate(new Motor(constantThrust(50, 2), 0.1), 1, 0.002, 0.5, 1, 0, 0.2, null);

        assertThat(result.trajectory()).hasSizeLessThanOrEqualTo(500);
        assertThat(result.trajectory().getFirst().time()).isZero();
        assertThat(result.trajectory().getLast().altitude()).isZero();
        assertThat(result.trajectory().getLast().time()).isEqualTo(result.flightTime());
    }

    private static List<ThrustPoint> constantThrust(double thrust, double burnTime) {
        return List.of(new ThrustPoint(0, thrust), new ThrustPoint(burnTime, thrust));
    }
}
