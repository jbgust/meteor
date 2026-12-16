package com.rocketmotordesign.rocket.service;

import com.rocketmotordesign.rocket.request.FinCrossSection;
import com.rocketmotordesign.rocket.request.NoseConeShape;
import com.rocketmotordesign.rocket.request.RocketComputationRequest.FinSet;
import com.rocketmotordesign.rocket.request.RocketComputationRequest.NoseCone;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.within;
import static org.assertj.core.api.Assertions.withinPercentage;

class DragModelTest {

    private static final double ENTERED_CD = 0.5;
    private static final NoseCone OGIVE_NOSE = new NoseCone(NoseConeShape.OGIVE, 150, 50);
    private static final double DIAMETER = 50;

    // Horizon (see OpenRocketQualificationTest): ogive 100 mm, tube 50 mm, 3 rounded fins 3 mm thick
    private static final NoseCone HORIZON_NOSE = new NoseCone(NoseConeShape.OGIVE, 100, 25);
    private static final FinSet HORIZON_FINS = new FinSet(3, 94.5, 45, 49.5, 49.5, 0, 0, 3d, FinCrossSection.ROUNDED);
    private static final double HORIZON_OPENROCKET_CD_AT_MACH_03 = 0.5888;

    private final DragModel unknownFins = DragModel.withMachEffects(ENTERED_CD, OGIVE_NOSE, DIAMETER, null);

    @Test
    void shouldKeepTheEnteredDragCoefficientUpToMach03() {
        DragModel dragModel = withFins(3, FinCrossSection.SQUARE);

        assertThat(dragModel.dragCoefficient(0)).isEqualTo(ENTERED_CD);
        assertThat(dragModel.dragCoefficient(0.2)).isEqualTo(ENTERED_CD);
        assertThat(dragModel.dragCoefficient(0.3)).isEqualTo(ENTERED_CD);
    }

    /**
     * Drag coefficient computed by OpenRocket 23.09 for Horizon (component analysis, zero angle of attack).
     */
    @Test
    void shouldFollowOpenRocketDragCoefficientForHorizon() {
        DragModel horizon = DragModel.withMachEffects(HORIZON_OPENROCKET_CD_AT_MACH_03, HORIZON_NOSE, 50, HORIZON_FINS);

        double[][] openRocketCd = {
                {0.5, 0.6149}, {0.7, 0.6614}, {0.8, 0.7000}, {0.9, 0.7703}, {1.0, 0.7561}, {1.05, 0.7921},
                {1.1, 0.7891}, {1.2, 0.7238}, {1.5, 0.6141}, {1.87, 0.5416}, {2.5, 0.4475}, {3.0, 0.3924}};
        for (double[] point : openRocketCd) {
            assertThat(horizon.dragCoefficient(point[0])).as("Cd at Mach %s", point[0])
                    .isCloseTo(point[1], withinPercentage(2));
        }
    }

    @Test
    void shouldHaveMoreWaveDragWithAConicalNoseCone() {
        DragModel conical = DragModel.withMachEffects(ENTERED_CD, new NoseCone(NoseConeShape.CONICAL, 150, 50), DIAMETER, null);

        assertThat(conical.dragCoefficient(1.5)).isGreaterThan(unknownFins.dragCoefficient(1.5));
    }

    @Test
    void shouldHaveLessTransonicDragWithAParabolicThanAConicalNoseCone() {
        DragModel conical = DragModel.withMachEffects(ENTERED_CD, new NoseCone(NoseConeShape.CONICAL, 150, 50), DIAMETER, null);
        DragModel parabolic = DragModel.withMachEffects(ENTERED_CD, new NoseCone(NoseConeShape.PARABOLIC, 150, 50), DIAMETER, null);

        assertThat(parabolic.dragCoefficient(1)).isLessThan(conical.dragCoefficient(1));
    }

    @Test
    void shouldHaveMoreWaveDragWithABlunterNoseCone() {
        DragModel blunt = DragModel.withMachEffects(ENTERED_CD, new NoseCone(NoseConeShape.CONICAL, 50, 50), DIAMETER, null);
        DragModel slender = DragModel.withMachEffects(ENTERED_CD, new NoseCone(NoseConeShape.CONICAL, 250, 50), DIAMETER, null);

        assertThat(blunt.dragCoefficient(1.5)).isGreaterThan(slender.dragCoefficient(1.5));
    }

    @Test
    void shouldReduceTheSkinFrictionInSupersonicFlight() {
        DragModel dragModel = withFins(3, FinCrossSection.ROUNDED);

        // the skin friction decrease is larger than the base drag and fin drag rise at high Mach numbers
        assertThat(dragModel.dragCoefficient(3)).isLessThan(dragModel.dragCoefficient(1.1));
    }

    @Test
    void shouldNeverBeLowerThanTheEnteredDragCoefficientWhenTheFinThicknessIsUnknown() {
        // the fin wave drag is missing: no decrease below the entered Cd, to stay conservative
        for (double mach = 0; mach <= 5; mach += 0.01) {
            assertThat(unknownFins.dragCoefficient(mach)).isGreaterThanOrEqualTo(ENTERED_CD);
        }
        DragModel withoutThickness = DragModel.withMachEffects(ENTERED_CD, OGIVE_NOSE, DIAMETER,
                new FinSet(3, 100, 50, 60, 50, 0, 50));
        assertThat(withoutThickness.dragCoefficient(1.5)).isEqualTo(unknownFins.dragCoefficient(1.5));
    }

    @Test
    void shouldAddTheFinPressureDragWhenTheFinThicknessIsKnown() {
        assertThat(withFins(3, FinCrossSection.SQUARE).dragCoefficient(1.5))
                .isGreaterThan(withFins(0.5, FinCrossSection.SQUARE).dragCoefficient(1.5));
    }

    @Test
    void shouldHaveMoreFinDragWithThickerFins() {
        assertThat(withFins(5, FinCrossSection.SQUARE).dragCoefficient(1.5))
                .isGreaterThan(withFins(3, FinCrossSection.SQUARE).dragCoefficient(1.5));
    }

    @Test
    void shouldDependOnTheFinCrossSection() {
        double square = withFins(3, FinCrossSection.SQUARE).dragCoefficient(1.5);
        double rounded = withFins(3, FinCrossSection.ROUNDED).dragCoefficient(1.5);
        double airfoil = withFins(3, FinCrossSection.AIRFOIL).dragCoefficient(1.5);

        assertThat(square).isNotEqualTo(rounded);
        assertThat(rounded).isNotEqualTo(airfoil);
    }

    @Test
    void shouldHaveLessFinDragWithSweptFins() {
        DragModel swept = DragModel.withMachEffects(ENTERED_CD, OGIVE_NOSE, DIAMETER,
                new FinSet(3, 100, 50, 60, 120, 0, 50, 3d, FinCrossSection.SQUARE));

        assertThat(swept.dragCoefficient(1.5)).isLessThan(withFins(3, FinCrossSection.SQUARE).dragCoefficient(1.5));
    }

    @Test
    void shouldBeContinuous() {
        DragModel dragModel = withFins(3, FinCrossSection.ROUNDED);
        double epsilon = 1e-6;
        // the rounded leading edge formula of OpenRocket has a small step at Mach 0.9 (0.9987 to 1)
        for (double mach : new double[]{0.3, 0.9, 1, 1.1, 1.3, 2}) {
            assertThat(dragModel.dragCoefficient(mach + epsilon))
                    .isCloseTo(dragModel.dragCoefficient(mach - epsilon), within(1e-3));
        }
    }

    @Test
    void shouldKeepAConstantDragCoefficient() {
        DragModel constant = DragModel.constant(0.75);

        assertThat(constant.dragCoefficient(0.3)).isEqualTo(0.75);
        assertThat(constant.dragCoefficient(1.2)).isEqualTo(0.75);
    }

    private static DragModel withFins(double thickness, FinCrossSection crossSection) {
        return DragModel.withMachEffects(ENTERED_CD, OGIVE_NOSE, DIAMETER,
                new FinSet(3, 100, 50, 60, 50, 0, 50, thickness, crossSection));
    }
}
