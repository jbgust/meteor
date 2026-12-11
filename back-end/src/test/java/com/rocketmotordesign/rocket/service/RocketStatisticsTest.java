package com.rocketmotordesign.rocket.service;

import com.rocketmotordesign.rocket.request.DeploymentEvent;
import com.rocketmotordesign.rocket.request.RocketComputationRequest;
import com.rocketmotordesign.rocket.request.RocketComputationRequest.Flight;
import com.rocketmotordesign.rocket.request.RocketComputationRequest.ThrustPoint;
import com.rocketmotordesign.rocket.response.RocketComputationResponse;
import org.junit.jupiter.api.Test;

import java.util.List;

import static com.rocketmotordesign.rocket.RocketTestHelper.*;
import static org.assertj.core.api.Assertions.assertThat;

class RocketStatisticsTest {

    private final RocketService rocketService = new RocketService(new StabilityCalculator(), new FlightSimulator());

    @Test
    void shouldDescribeTheComputedRocket() {
        RocketComputationRequest rocket = getDefaultRocket();
        RocketComputationResponse response = rocketService.compute(rocket);

        assertThat(RocketStatistics.markers(rocket, response, "42")).containsExactly(
                "ROCKET-COMPUTE|" + rocket.hashCode(),
                "ROCKET-CLIENT-ID|42",
                "ROCKET-NOSE|OGIVE",
                "ROCKET-FINS|3",
                "ROCKET-MOTORCLASS|G",
                "ROCKET-STABILITY|STABLE",
                "ROCKET-APOGEE|300-1000",
                "ROCKET-RECOVERY|APOGEE",
                "ROCKET-WARNING|NONE");
    }

    @Test
    void shouldReportEveryWarningAndTheRocketsThatDontLiftOff() {
        RocketComputationRequest rocket = withMotor(getDefaultRocket(), new RocketComputationRequest.RocketMotor(250, 40, 250, 150,
                List.of(new ThrustPoint(0, 0), new ThrustPoint(0.5, 2), new ThrustPoint(1, 0))));
        RocketComputationResponse response = rocketService.compute(rocket);

        assertThat(RocketStatistics.markers(rocket, response, "42"))
                .contains("ROCKET-MOTORCLASS|A", "ROCKET-APOGEE|NO_LIFTOFF", "ROCKET-WARNING|NO_LIFTOFF")
                .doesNotContain("ROCKET-WARNING|NONE");
    }

    @Test
    void shouldReportTheRecoveryMode() {
        Flight noParachute = new Flight(1, 0, 0.5, null, 0.75, null);
        Flight afterBurnout = new Flight(1, 0, 0.5, 400.0, 0.75, 6.0, DeploymentEvent.BURNOUT);
        Flight afterApogee = new Flight(1, 0, 0.5, 400.0, 0.75, 2.0, DeploymentEvent.APOGEE);

        assertThat(recovery(withFlight(getDefaultRocket(), noParachute))).isEqualTo("ROCKET-RECOVERY|NONE");
        assertThat(recovery(withFlight(getDefaultRocket(), afterBurnout))).isEqualTo("ROCKET-RECOVERY|BURNOUT");
        assertThat(recovery(withFlight(getDefaultRocket(), afterApogee))).isEqualTo("ROCKET-RECOVERY|AFTER_APOGEE");
    }

    @Test
    void shouldClassifyTheMotorWithItsTotalImpulse() {
        // 2 s at 10 N: 20 N.s, upper limit of the D class
        assertThat(RocketStatistics.motorClass(List.of(new ThrustPoint(0, 10), new ThrustPoint(2, 10)))).isEqualTo("D");
        assertThat(RocketStatistics.motorClass(List.of(new ThrustPoint(0, 10), new ThrustPoint(2.1, 10)))).isEqualTo("E");
        assertThat(RocketStatistics.motorClass(List.of(new ThrustPoint(0, 1), new ThrustPoint(1, 1)))).isEqualTo("A");
    }

    @Test
    void shouldGroupTheApogeesByRange() {
        assertThat(RocketStatistics.apogeeRange(50)).isEqualTo("0-100");
        assertThat(RocketStatistics.apogeeRange(100)).isEqualTo("100-300");
        assertThat(RocketStatistics.apogeeRange(2999)).isEqualTo("1000-3000");
        assertThat(RocketStatistics.apogeeRange(12000)).isEqualTo("3000+");
    }

    private String recovery(RocketComputationRequest rocket) {
        return RocketStatistics.markers(rocket, rocketService.compute(rocket), "42").stream()
                .filter(marker -> marker.startsWith("ROCKET-RECOVERY|"))
                .findFirst().orElseThrow();
    }
}
