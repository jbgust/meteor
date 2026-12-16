package com.rocketmotordesign.rocket.service;

import com.rocketmotordesign.rocket.request.DeploymentEvent;
import com.rocketmotordesign.rocket.request.FinCrossSection;
import com.rocketmotordesign.rocket.request.NoseConeShape;
import com.rocketmotordesign.rocket.request.RocketComputationRequest;
import com.rocketmotordesign.rocket.request.RocketComputationRequest.FinSet;
import com.rocketmotordesign.rocket.request.RocketComputationRequest.Flight;
import com.rocketmotordesign.rocket.request.RocketComputationRequest.MassComponent;
import com.rocketmotordesign.rocket.request.RocketComputationRequest.NoseCone;
import com.rocketmotordesign.rocket.request.RocketComputationRequest.RocketMotor;
import com.rocketmotordesign.rocket.request.RocketComputationRequest.ThrustPoint;
import com.rocketmotordesign.rocket.response.FlightResult;
import com.rocketmotordesign.rocket.response.RocketComputationResponse;
import com.rocketmotordesign.rocket.response.RocketWarning;
import org.junit.jupiter.api.Test;

import java.util.List;

import static com.rocketmotordesign.rocket.RocketTestHelper.*;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.assertj.core.api.Assertions.within;

class RocketServiceTest {

    private final RocketService rocketService = new RocketService(new StabilityCalculator(), new FlightSimulator());

    @Test
    void shouldComputeStabilityAndFlight() {
        RocketComputationResponse response = rocketService.compute(getDefaultRocket());

        assertThat(response.stability()).isNotNull();
        assertThat(response.flight()).isNotNull();
        assertThat(response.flight().apogee()).isPositive();
        assertThat(response.warnings()).isEmpty();
    }

    @Test
    void shouldUseTheMotorMasses() {
        RocketComputationResponse response = rocketService.compute(getDefaultRocket());

        // nose 60 + tube 150 + fins 60 + avionics 150 + motor 250 g, + 150 g of propellant
        assertThat(response.stability().burnoutMassInGram()).isEqualTo(670);
        assertThat(response.stability().liftoffMassInGram()).isEqualTo(820);
    }

    @Test
    void shouldWarnWhenRocketIsUnstable() {
        RocketComputationRequest rocket = withFins(getDefaultRocket(), new FinSet(3, 40, 20, 20, 20, 0, 10));

        assertThat(rocketService.compute(rocket).warnings()).contains(RocketWarning.UNSTABLE);
    }

    @Test
    void shouldWarnWhenRocketIsOverstable() {
        RocketComputationRequest rocket = withMasses(getDefaultRocket(), List.of(new MassComponent("nose weight", 500, 100)));

        assertThat(rocketService.compute(rocket).warnings()).contains(RocketWarning.OVERSTABLE);
    }

    @Test
    void shouldWarnWhenRocketCantLiftOff() {
        RocketComputationRequest rocket = withMotor(getDefaultRocket(), new RocketMotor(250, 40, 250, 300,
                List.of(new ThrustPoint(0, 5), new ThrustPoint(1, 5))));

        RocketComputationResponse response = rocketService.compute(rocket);

        assertThat(response.flight()).isNull();
        assertThat(response.warnings()).contains(RocketWarning.NO_LIFTOFF);
        assertThat(response.stability()).isNotNull();
    }

    @Test
    void shouldWarnWhenRailExitVelocityIsLow() {
        RocketComputationRequest rocket = withFlight(getDefaultRocket(), new Flight(0.2, 0, 0.5, 600d, 0.75, null));

        assertThat(rocketService.compute(rocket).warnings()).contains(RocketWarning.LOW_RAIL_EXIT_VELOCITY);
    }

    @Test
    void shouldWarnWhenThereIsNoParachute() {
        RocketComputationRequest rocket = withFlight(getDefaultRocket(), new Flight(1.5, 0, 0.5, null, 0.75, null));

        assertThat(rocketService.compute(rocket).warnings())
                .contains(RocketWarning.NO_PARACHUTE, RocketWarning.HIGH_LANDING_VELOCITY);
    }

    @Test
    void shouldWarnWhenParachuteIsTooSmall() {
        RocketComputationRequest rocket = withFlight(getDefaultRocket(), new Flight(1.5, 0, 0.5, 200d, 0.75, null));

        assertThat(rocketService.compute(rocket).warnings()).containsExactly(RocketWarning.HIGH_LANDING_VELOCITY);
    }

    @Test
    void shouldWarnWhenParachuteIsDeployedTooEarly() {
        RocketComputationRequest rocket = withFlight(getDefaultRocket(), new Flight(1.5, 0, 0.5, 600d, 0.75, 0d));

        assertThat(rocketService.compute(rocket).warnings()).contains(RocketWarning.HIGH_DEPLOYMENT_VELOCITY);
    }

    @Test
    void shouldDeployParachuteAfterApogeeWithElectronicDeployment() {
        RocketComputationRequest rocket = withFlight(getDefaultRocket(), new Flight(1.5, 0, 0.5, 600d, 0.75, 3d, DeploymentEvent.APOGEE));

        FlightResult flight = rocketService.compute(rocket).flight();

        assertThat(flight.ejectionDelay()).isCloseTo(flight.optimalEjectionDelay() + 3, within(0.05));
        assertThat(flight.deploymentAltitude()).isLessThan(flight.apogee());
    }

    @Test
    void shouldWarnWhenParachuteIsDeployedAfterLanding() {
        RocketComputationRequest rocket = withFlight(getDefaultRocket(), new Flight(1.5, 0, 0.5, 600d, 0.75, 60d));

        assertThat(rocketService.compute(rocket).warnings()).contains(RocketWarning.DEPLOYMENT_AFTER_LANDING);
    }

    @Test
    void shouldWarnWhenRocketIsTransonic() {
        RocketComputationRequest rocket = withMotor(getDefaultRocket(), new RocketMotor(250, 40, 250, 300,
                List.of(new ThrustPoint(0, 0), new ThrustPoint(0.05, 400), new ThrustPoint(1.0, 350), new ThrustPoint(1.2, 0))));

        RocketComputationResponse response = rocketService.compute(rocket);

        assertThat(response.flight().maxMach()).isGreaterThan(0.8);
        assertThat(response.warnings()).contains(RocketWarning.TRANSONIC);
    }

    @Test
    void shouldNotWarnASubsonicRocketAboutSupersonicFlight() {
        assertThat(rocketService.compute(getDefaultRocket()).warnings())
                .doesNotContain(RocketWarning.TRANSONIC, RocketWarning.SUPERSONIC);
    }

    @Test
    void shouldWarnWhenRocketIsSupersonic() {
        RocketComputationRequest rocket = withMotor(getDefaultRocket(), new RocketMotor(250, 40, 250, 400,
                List.of(new ThrustPoint(0, 0), new ThrustPoint(0.05, 1200), new ThrustPoint(1.0, 1000), new ThrustPoint(1.2, 0))));

        RocketComputationResponse response = rocketService.compute(rocket);

        assertThat(response.flight().maxMach()).isGreaterThan(1);
        assertThat(response.warnings()).contains(RocketWarning.TRANSONIC, RocketWarning.SUPERSONIC);
    }

    @Test
    void shouldTakeTheDragRiseNearMach1IntoAccount() {
        RocketComputationRequest rocket = withMotor(getDefaultRocket(), new RocketMotor(250, 40, 250, 400,
                List.of(new ThrustPoint(0, 0), new ThrustPoint(0.05, 1200), new ThrustPoint(1.0, 1000), new ThrustPoint(1.2, 0))));
        RocketComputationRequest bluntNose = new RocketComputationRequest(
                new NoseCone(NoseConeShape.CONICAL, 40, rocket.noseCone().massInGram()),
                rocket.bodyTube(), rocket.fins(), rocket.masses(), rocket.motor(), rocket.flight());

        // same entered Cd: the blunt conical nose cone adds more wave drag in transonic and supersonic flight
        assertThat(rocketService.compute(bluntNose).flight().maxVelocity())
                .isLessThan(rocketService.compute(rocket).flight().maxVelocity());
    }

    @Test
    void shouldSlowDownASupersonicRocketWithThickFins() {
        RocketComputationRequest rocket = withMotor(getDefaultRocket(), new RocketMotor(250, 40, 250, 400,
                List.of(new ThrustPoint(0, 0), new ThrustPoint(0.05, 1200), new ThrustPoint(1.0, 1000), new ThrustPoint(1.2, 0))));
        FinSet fins = rocket.fins();
        RocketComputationRequest thinFins = withFins(rocket, new FinSet(fins.count(), fins.rootChord(), fins.tipChord(),
                fins.span(), fins.sweepLength(), fins.distanceFromAftEnd(), fins.massInGram(), 1d, FinCrossSection.AIRFOIL));
        RocketComputationRequest thickFins = withFins(rocket, new FinSet(fins.count(), fins.rootChord(), fins.tipChord(),
                fins.span(), fins.sweepLength(), fins.distanceFromAftEnd(), fins.massInGram(), 6d, FinCrossSection.SQUARE));

        assertThat(rocketService.compute(thickFins).flight().maxVelocity())
                .isLessThan(rocketService.compute(thinFins).flight().maxVelocity());
    }

    @Test
    void shouldRejectInvalidFinThickness() {
        FinSet fins = getDefaultRocket().fins();
        RocketComputationRequest rocket = withFins(getDefaultRocket(), new FinSet(fins.count(), fins.rootChord(),
                fins.tipChord(), fins.span(), fins.sweepLength(), fins.distanceFromAftEnd(), fins.massInGram(), 0d, null));

        assertThatThrownBy(() -> rocketService.compute(rocket))
                .isInstanceOf(InvalidRocketDesignException.class)
                .hasMessage("Fin thickness should be between 0 and 50 mm");
    }

    @Test
    void shouldRejectInvalidFinCount() {
        RocketComputationRequest rocket = withFins(getDefaultRocket(), new FinSet(2, 100, 50, 60, 50, 0, 60));

        assertThatThrownBy(() -> rocketService.compute(rocket))
                .isInstanceOf(InvalidRocketDesignException.class)
                .hasMessage("Fin count should be between 3 and 8");
    }

    @Test
    void shouldRejectFinsOutsideTheBodyTube() {
        RocketComputationRequest rocket = withFins(getDefaultRocket(), new FinSet(3, 100, 50, 60, 50, 550, 60));

        assertThatThrownBy(() -> rocketService.compute(rocket))
                .isInstanceOf(InvalidRocketDesignException.class)
                .hasMessage("Fins should be on the body tube (root chord + distance from aft end <= body tube length)");
    }

    @Test
    void shouldRejectMotorWiderThanBodyTube() {
        RocketComputationRequest rocket = withMotor(getDefaultRocket(), new RocketMotor(250, 60, 250, 300, getDefaultRocket().motor().thrustCurve()));

        assertThatThrownBy(() -> rocketService.compute(rocket))
                .isInstanceOf(InvalidRocketDesignException.class)
                .hasMessage("Motor diameter should not be greater than body tube diameter");
    }

    @Test
    void shouldAcceptMinimumDiameterRocket() {
        // the motor casing is the body tube
        RocketComputationRequest rocket = withMotor(getDefaultRocket(), new RocketMotor(250, 54, 250, 150, getDefaultRocket().motor().thrustCurve()));

        assertThat(rocketService.compute(rocket).flight()).isNotNull();
    }

    @Test
    void shouldRejectInvalidThrustCurve() {
        RocketComputationRequest rocket = withMotor(getDefaultRocket(), new RocketMotor(250, 40, 250, 300,
                List.of(new ThrustPoint(0, 10), new ThrustPoint(1, 10), new ThrustPoint(0.5, 10))));

        assertThatThrownBy(() -> rocketService.compute(rocket))
                .isInstanceOf(InvalidRocketDesignException.class)
                .hasMessage("Thrust curve times should be increasing");
    }

    @Test
    void shouldRejectMassOutsideTheRocket() {
        RocketComputationRequest rocket = withMasses(getDefaultRocket(), List.of(new MassComponent("ballast", 10, 1000)));

        assertThatThrownBy(() -> rocketService.compute(rocket))
                .isInstanceOf(InvalidRocketDesignException.class)
                .hasMessage("Mass position should be inside the rocket");
    }

    @Test
    void shouldRejectMissingComponent() {
        RocketComputationRequest rocket = new RocketComputationRequest(null, getDefaultRocket().bodyTube(), getDefaultRocket().fins(),
                null, getDefaultRocket().motor(), defaultFlight());

        assertThatThrownBy(() -> rocketService.compute(rocket))
                .isInstanceOf(InvalidRocketDesignException.class)
                .hasMessage("Nose cone is required");
    }
}
