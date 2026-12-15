package com.rocketmotordesign.rocket.service;

import com.rocketmotordesign.rocket.request.FinCrossSection;
import com.rocketmotordesign.rocket.request.RocketComputationRequest.FinSet;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.within;

class DragModelTest {

    private static final double SUBSONIC_CD = 0.5;
    // nose 150 mm long, 50 mm in diameter: fineness ratio 3
    private final DragModel dragModel = DragModel.withMachEffects(SUBSONIC_CD, 150, 50);

    @Test
    void shouldKeepTheSubsonicDragCoefficientUpToMach08() {
        assertThat(dragModel.dragCoefficient(0)).isEqualTo(SUBSONIC_CD);
        assertThat(dragModel.dragCoefficient(0.5)).isEqualTo(SUBSONIC_CD);
        assertThat(dragModel.dragCoefficient(0.8)).isEqualTo(SUBSONIC_CD);
    }

    @Test
    void shouldRiseInTheTransonicRegion() {
        assertThat(dragModel.dragCoefficient(0.9)).isGreaterThan(SUBSONIC_CD);
        assertThat(dragModel.dragCoefficient(1)).isGreaterThan(dragModel.dragCoefficient(0.9));
        // drag rise of the nose cone (pressure drag) and of the base near Mach 1
        assertThat(dragModel.dragCoefficient(1)).isCloseTo(0.67, within(0.02));
    }

    @Test
    void shouldDecreaseInTheSupersonicRegion() {
        assertThat(dragModel.dragCoefficient(1.6)).isLessThan(dragModel.dragCoefficient(1.3));
        assertThat(dragModel.dragCoefficient(2)).isLessThan(dragModel.dragCoefficient(1.6));
    }

    @Test
    void shouldNeverBeLowerThanTheSubsonicDragCoefficient() {
        // the fin wave drag is not modeled: the base drag decrease at high Mach is not enough to go below
        for (double mach = 0; mach <= 5; mach += 0.01) {
            assertThat(dragModel.dragCoefficient(mach)).isGreaterThanOrEqualTo(SUBSONIC_CD);
        }
    }

    @Test
    void shouldBeContinuous() {
        double epsilon = 1e-6;
        for (double mach : new double[]{0.8, 1, 1.3, 2}) {
            assertThat(dragModel.dragCoefficient(mach + epsilon))
                    .isCloseTo(dragModel.dragCoefficient(mach - epsilon), within(1e-4));
        }
    }

    @Test
    void shouldHaveMoreWaveDragWithABlunterNoseCone() {
        DragModel bluntNose = DragModel.withMachEffects(SUBSONIC_CD, 50, 50);

        assertThat(bluntNose.dragCoefficient(1.5)).isGreaterThan(dragModel.dragCoefficient(1.5));
        assertThat(bluntNose.dragCoefficient(0.8)).isEqualTo(SUBSONIC_CD);
    }

    @Test
    void shouldAddTheFinPressureDragWhenTheFinThicknessIsKnown() {
        DragModel withFins = withFins(3, FinCrossSection.SQUARE);

        assertThat(withFins.dragCoefficient(0.8)).isEqualTo(SUBSONIC_CD);
        assertThat(withFins.dragCoefficient(1.5)).isGreaterThan(dragModel.dragCoefficient(1.5));
    }

    @Test
    void shouldHaveMoreFinDragWithThickerFins() {
        assertThat(withFins(5, FinCrossSection.SQUARE).dragCoefficient(1.5))
                .isGreaterThan(withFins(3, FinCrossSection.SQUARE).dragCoefficient(1.5));
    }

    @Test
    void shouldDependOnTheFinCrossSection() {
        // only the rise above Mach 0.8 is added: square edges already have a high subsonic drag (in the entered Cd),
        // so their drag rise is lower than the one of a rounded leading edge
        double square = withFins(3, FinCrossSection.SQUARE).dragCoefficient(1.5);
        double rounded = withFins(3, FinCrossSection.ROUNDED).dragCoefficient(1.5);
        double airfoil = withFins(3, FinCrossSection.AIRFOIL).dragCoefficient(1.5);

        assertThat(square).isLessThan(rounded);
        assertThat(rounded).isLessThan(airfoil);
        assertThat(square).isGreaterThan(dragModel.dragCoefficient(1.5));
    }

    @Test
    void shouldHaveLessFinDragWithSweptFins() {
        DragModel swept = DragModel.withMachEffects(SUBSONIC_CD, 150, 50,
                new FinSet(3, 100, 50, 60, 120, 0, 50, 3d, FinCrossSection.SQUARE));

        assertThat(swept.dragCoefficient(1.5)).isLessThan(withFins(3, FinCrossSection.SQUARE).dragCoefficient(1.5));
    }

    @Test
    void shouldBeContinuousWithFins() {
        DragModel withFins = withFins(3, FinCrossSection.ROUNDED);
        double epsilon = 1e-6;
        // the rounded leading edge formula of OpenRocket has a small step at Mach 0.9 (0.9987 to 1)
        for (double mach : new double[]{0.8, 0.9, 1, 1.3, 2}) {
            assertThat(withFins.dragCoefficient(mach + epsilon))
                    .isCloseTo(withFins.dragCoefficient(mach - epsilon), within(1e-3));
        }
    }

    @Test
    void shouldIgnoreTheFinsWhenTheirThicknessIsUnknown() {
        DragModel unknownThickness = DragModel.withMachEffects(SUBSONIC_CD, 150, 50,
                new FinSet(3, 100, 50, 60, 50, 0, 50));

        assertThat(unknownThickness.dragCoefficient(1.5)).isEqualTo(dragModel.dragCoefficient(1.5));
    }

    @Test
    void shouldKeepAConstantDragCoefficient() {
        DragModel constant = DragModel.constant(0.75);

        assertThat(constant.dragCoefficient(0.3)).isEqualTo(0.75);
        assertThat(constant.dragCoefficient(1.2)).isEqualTo(0.75);
    }

    private static DragModel withFins(double thickness, FinCrossSection crossSection) {
        return DragModel.withMachEffects(SUBSONIC_CD, 150, 50, new FinSet(3, 100, 50, 60, 50, 0, 50, thickness, crossSection));
    }
}
