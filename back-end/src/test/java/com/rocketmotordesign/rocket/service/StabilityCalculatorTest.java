package com.rocketmotordesign.rocket.service;

import com.rocketmotordesign.rocket.request.NoseConeShape;
import com.rocketmotordesign.rocket.request.RocketComputationRequest;
import com.rocketmotordesign.rocket.request.RocketComputationRequest.FinSet;
import com.rocketmotordesign.rocket.request.RocketComputationRequest.MassComponent;
import com.rocketmotordesign.rocket.response.StabilityResult;
import org.junit.jupiter.api.Test;

import java.util.List;

import static com.rocketmotordesign.rocket.RocketTestHelper.getSmallRocket;
import static com.rocketmotordesign.rocket.RocketTestHelper.withFins;
import static com.rocketmotordesign.rocket.RocketTestHelper.withMasses;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.within;

/**
 * Expected values computed by hand with the Barrowman equations (see comments).
 */
class StabilityCalculatorTest {

    private final StabilityCalculator stabilityCalculator = new StabilityCalculator();

    // 3 fins, root chord 60, tip chord 30, span 40, sweep 30, body diameter 40 mm
    private static final FinSet FINS = new FinSet(3, 60, 30, 40, 30, 0, 30);

    @Test
    void shouldComputeFinsNormalForceCoefficient() {
        // mid chord line length Lf = sqrt(40² + (30 + 30/2 - 60/2)²) = 42.72
        // CNf = (1 + R/(S+R)) * 4N(S/d)² / (1 + sqrt(1 + (2Lf/(Cr+Ct))²)) = 1.3333 * 12 / 2.37885 = 6.7259
        assertThat(StabilityCalculator.finsNormalForceCoefficient(FINS, 40)).isCloseTo(6.725932, within(1e-6));
    }

    @Test
    void shouldComputeFinsCpPosition() {
        // Xf = Xr(Cr+2Ct)/(3(Cr+Ct)) + 1/6 [(Cr+Ct) - CrCt/(Cr+Ct)] = 30*120/270 + (90 - 20)/6 = 25
        assertThat(StabilityCalculator.finsCpFromRootLeadingEdge(FINS)).isCloseTo(25, within(1e-9));
    }

    @Test
    void shouldComputeFinCentroid() {
        // rectangular fin: middle of the chord
        assertThat(StabilityCalculator.finCgFromRootLeadingEdge(new FinSet(4, 50, 50, 40, 0, 0, 10))).isCloseTo(25, within(1e-9));
        // trapezoidal fin: (Xr(Cr+2Ct) + Cr² + CrCt + Ct²) / (3(Cr+Ct)) = (3600 + 3600 + 1800 + 900) / 270
        assertThat(StabilityCalculator.finCgFromRootLeadingEdge(FINS)).isCloseTo(36.666667, within(1e-6));
    }

    @Test
    void shouldComputeConicalNoseConeShellCg() {
        // thin conical shell: CG at 2/3 of the length from the tip
        assertThat(StabilityCalculator.noseConeShellCg(NoseConeShape.CONICAL, 120, 20)).isCloseTo(80, within(0.01));
    }

    @Test
    void shouldComputeNoseConeShellCgInsideTheNoseCone() {
        // a rounded nose cone has more surface near its base than a conical one
        double conical = StabilityCalculator.noseConeShellCg(NoseConeShape.CONICAL, 100, 20);
        assertThat(StabilityCalculator.noseConeShellCg(NoseConeShape.OGIVE, 100, 20)).isBetween(50d, conical);
        assertThat(StabilityCalculator.noseConeShellCg(NoseConeShape.PARABOLIC, 100, 20)).isBetween(50d, conical);
    }

    @Test
    void shouldComputeNoseConeProfiles() {
        for (NoseConeShape shape : NoseConeShape.values()) {
            var profile = StabilityCalculator.noseConeProfile(shape, 100, 20);
            assertThat(profile.applyAsDouble(0)).as(shape.name()).isCloseTo(0, within(1e-9));
            assertThat(profile.applyAsDouble(100)).as(shape.name()).isCloseTo(20, within(1e-9));
        }
    }

    @Test
    void shouldComputeStability() {
        StabilityResult result = stabilityCalculator.compute(getSmallRocket());

        assertThat(result.totalLength()).isEqualTo(500);
        assertThat(result.burnoutMassInGram()).isEqualTo(320);
        assertThat(result.liftoffMassInGram()).isEqualTo(470);
        assertThat(result.normalForceCoefficient()).isCloseTo(8.725932, within(1e-6));
        // CP = (2 * 66.667 + 6.7259 * (440 + 25)) / 8.7259
        assertThat(result.cp()).isCloseTo(373.7012, within(1e-3));
        // nose 50 g @ 66.667, tube 100 g @ 300, fins 30 g @ 476.667, motor 100 g @ 400, payload 40 g @ 150
        assertThat(result.burnoutCg()).isCloseTo(292.6042, within(1e-3));
        // + propellant 150 g @ 400
        assertThat(result.liftoffCg()).isCloseTo(326.8794, within(1e-3));
        assertThat(result.stabilityMargin()).isCloseTo(1.1705, within(1e-4));
        assertThat(result.burnoutStabilityMargin()).isCloseTo(2.0274, within(1e-4));
        assertThat(result.status()).isEqualTo(StabilityResult.Status.STABLE);
    }

    @Test
    void shouldBeUnstableWithSmallFins() {
        StabilityResult result = stabilityCalculator.compute(withFins(getSmallRocket(), new FinSet(3, 30, 15, 15, 15, 0, 10)));

        assertThat(result.stabilityMargin()).isLessThan(1);
        assertThat(result.status()).isEqualTo(StabilityResult.Status.UNSTABLE);
    }

    @Test
    void shouldBeOverstableWithBigFinsAndNoseWeight() {
        RocketComputationRequest rocket = withMasses(withFins(getSmallRocket(), new FinSet(4, 150, 100, 120, 50, 0, 30)),
                List.of(new MassComponent("payload", 40, 150), new MassComponent("nose weight", 200, 60)));

        StabilityResult result = stabilityCalculator.compute(rocket);

        assertThat(result.stabilityMargin()).isGreaterThan(3);
        assertThat(result.status()).isEqualTo(StabilityResult.Status.OVERSTABLE);
    }

    @Test
    void shouldMoveCpBackwardWhenFinsAreBigger() {
        double cp = stabilityCalculator.compute(getSmallRocket()).cp();
        double cpWithBiggerFins = stabilityCalculator.compute(withFins(getSmallRocket(), new FinSet(3, 60, 30, 60, 30, 0, 30))).cp();

        assertThat(cpWithBiggerFins).isGreaterThan(cp);
    }
}
