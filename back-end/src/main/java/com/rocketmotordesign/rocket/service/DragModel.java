package com.rocketmotordesign.rocket.service;

import com.rocketmotordesign.rocket.request.FinCrossSection;
import com.rocketmotordesign.rocket.request.RocketComputationRequest.FinSet;

/**
 * Drag coefficient of the rocket as a function of the Mach number.
 * <p>
 * The drag coefficient entered by the user is the subsonic one, nearly constant up to Mach 0.8.
 * Above Mach 0.8, the drag rise of the transonic and supersonic regions is added, with the methods of
 * the OpenRocket technical documentation (S. Niskanen, 2009, section 3.4):
 * <ul>
 *     <li>nose cone pressure (wave) drag, computed for a cone with the same length and diameter
 *     (the drag of ogive and parabolic noses is close to the one of the cone with the same fineness ratio);</li>
 *     <li>base drag, whose rise near Mach 1 is followed by a decrease in supersonic flight;</li>
 *     <li>fin pressure drag when the fin thickness is known: leading edge pressure drag and trailing edge
 *     base drag, which depend on the fin cross section.</li>
 * </ul>
 * Skin friction compressibility is not taken into account. When the fin thickness is unknown, the fin wave
 * drag is missing: the drag coefficient is then never lower than the subsonic one, even when the base drag
 * decreases at high Mach numbers.
 */
public final class DragModel {

    static final double SUBSONIC_LIMIT_MACH = 0.8;
    private static final double GAMMA = 1.4;
    private static final double TRANSONIC_END_MACH = 1.3;

    private final double subsonicDragCoefficient;
    private final boolean machEffects;
    private final double sinNoseAngle;
    private final double noseDragAtMach0;
    private final double noseDragAtMach1;
    private final double noseDragSlopeAtMach1;
    private final double noseSubsonicExponent;
    private final Fins fins;
    private final double machEffectsAtSubsonicLimit;

    private DragModel(double subsonicDragCoefficient, boolean machEffects, double noseLength, double diameter, Fins fins) {
        this.subsonicDragCoefficient = subsonicDragCoefficient;
        this.machEffects = machEffects;
        this.fins = fins;
        sinNoseAngle = Math.sin(Math.atan(diameter / 2 / noseLength));
        noseDragAtMach0 = 0.8 * sinNoseAngle * sinNoseAngle;
        noseDragAtMach1 = sinNoseAngle;
        noseDragSlopeAtMach1 = 4 / (GAMMA + 1) * (1 - 0.5 * noseDragAtMach1);
        noseSubsonicExponent = noseDragSlopeAtMach1 / (noseDragAtMach1 - noseDragAtMach0);
        machEffectsAtSubsonicLimit = machEffects(SUBSONIC_LIMIT_MACH);
    }

    /**
     * @return a drag coefficient that doesn't depend on the Mach number
     */
    public static DragModel constant(double dragCoefficient) {
        return new DragModel(dragCoefficient, false, 1, 1, null);
    }

    /**
     * Drag rise of the nose cone and of the base only, the fin thickness being unknown.
     *
     * @param subsonicDragCoefficient drag coefficient below Mach 0.8
     * @param noseLength nose cone length in mm
     * @param diameter body tube diameter in mm
     */
    public static DragModel withMachEffects(double subsonicDragCoefficient, double noseLength, double diameter) {
        return new DragModel(subsonicDragCoefficient, true, noseLength, diameter, null);
    }

    /**
     * @param subsonicDragCoefficient drag coefficient below Mach 0.8
     * @param noseLength nose cone length in mm
     * @param diameter body tube diameter in mm
     * @param finSet fins in mm: their drag rise is added when their thickness is known
     */
    public static DragModel withMachEffects(double subsonicDragCoefficient, double noseLength, double diameter,
                                            FinSet finSet) {
        Fins fins = finSet != null && finSet.thickness() != null ? new Fins(finSet, diameter) : null;
        return new DragModel(subsonicDragCoefficient, true, noseLength, diameter, fins);
    }

    public double dragCoefficient(double mach) {
        if (!machEffects || mach <= SUBSONIC_LIMIT_MACH) {
            return subsonicDragCoefficient;
        }
        double dragRise = machEffects(mach) - machEffectsAtSubsonicLimit;
        if (fins == null) {
            return subsonicDragCoefficient + Math.max(dragRise, 0);
        }
        return Math.max(subsonicDragCoefficient + dragRise, 0);
    }

    private double machEffects(double mach) {
        return noseDrag(mach) + baseDrag(mach) + (fins != null ? fins.pressureDrag(mach) : 0);
    }

    /**
     * Nose cone pressure drag (Niskanen 3.4.2, conical nose): power law in subsonic flight, cubic
     * interpolation between Mach 1 and 1.3, then supersonic formula.
     */
    private double noseDrag(double mach) {
        if (mach <= 1) {
            return (noseDragAtMach1 - noseDragAtMach0) * Math.pow(mach, noseSubsonicExponent) + noseDragAtMach0;
        }
        if (mach >= TRANSONIC_END_MACH) {
            return supersonicNoseDrag(mach);
        }
        return hermite(mach, 1, TRANSONIC_END_MACH,
                noseDragAtMach1, noseDragSlopeAtMach1,
                supersonicNoseDrag(TRANSONIC_END_MACH), supersonicNoseDragSlope(TRANSONIC_END_MACH));
    }

    private double supersonicNoseDrag(double mach) {
        return 2.1 * sinNoseAngle * sinNoseAngle + 0.5 * sinNoseAngle / Math.sqrt(mach * mach - 1);
    }

    private double supersonicNoseDragSlope(double mach) {
        return -0.5 * sinNoseAngle * mach / Math.pow(mach * mach - 1, 1.5);
    }

    /**
     * Base drag of a blunt aft end, relative to the base area (Niskanen 3.4.4).
     */
    private static double baseDrag(double mach) {
        return mach < 1 ? 0.12 + 0.13 * mach * mach : 0.25 / mach;
    }

    /**
     * Stagnation pressure relative to the dynamic pressure (Niskanen 3.4.3).
     */
    private static double stagnationPressureRatio(double mach) {
        if (mach <= 1) {
            return 1 + mach * mach / 4 + Math.pow(mach, 4) / 40;
        }
        return 1.84 - 0.76 / Math.pow(mach, 2) + 0.166 / Math.pow(mach, 4) + 0.035 / Math.pow(mach, 6);
    }

    /**
     * Pressure drag of a rounded leading edge, perpendicular to the flow (Niskanen 3.4.3).
     */
    private static double roundedLeadingEdgeDrag(double mach) {
        if (mach < 0.9) {
            return Math.pow(1 - mach * mach, -0.417) - 1;
        }
        if (mach < 1) {
            return 1 - 1.785 * (mach - 0.9);
        }
        return 1.214 - 0.502 / Math.pow(mach, 2) + 0.1095 / Math.pow(mach, 4);
    }

    /**
     * Cubic Hermite interpolation between (x0, y0) with slope d0 and (x1, y1) with slope d1.
     */
    private static double hermite(double x, double x0, double x1, double y0, double d0, double y1, double d1) {
        double width = x1 - x0;
        double t = (x - x0) / width;
        double t2 = t * t;
        double t3 = t2 * t;
        return (2 * t3 - 3 * t2 + 1) * y0
                + (t3 - 2 * t2 + t) * width * d0
                + (-2 * t3 + 3 * t2) * y1
                + (t3 - t2) * width * d1;
    }

    /**
     * Fin pressure drag (Niskanen 3.4.3): leading edge pressure drag reduced by the sweep angle, and base drag
     * of the trailing edge, relative to the frontal area of the fins (thickness x span).
     */
    private static final class Fins {
        private final double frontalAreaRatio;
        private final double cosSquaredSweep;
        private final FinCrossSection crossSection;

        Fins(FinSet finSet, double diameter) {
            double referenceArea = Math.PI * diameter * diameter / 4;
            frontalAreaRatio = finSet.count() * finSet.thickness() * finSet.span() / referenceArea;
            double sweepAngle = Math.atan2(finSet.sweepLength(), finSet.span());
            cosSquaredSweep = Math.pow(Math.cos(sweepAngle), 2);
            crossSection = finSet.crossSection();
        }

        double pressureDrag(double mach) {
            return frontalAreaRatio * (leadingEdgeDrag(mach) * cosSquaredSweep + trailingEdgeDrag(mach));
        }

        private double leadingEdgeDrag(double mach) {
            return crossSection == FinCrossSection.SQUARE
                    ? 0.85 * stagnationPressureRatio(mach)
                    : roundedLeadingEdgeDrag(mach);
        }

        private double trailingEdgeDrag(double mach) {
            return switch (crossSection) {
                case SQUARE -> baseDrag(mach);
                case ROUNDED -> baseDrag(mach) / 2;
                case AIRFOIL -> 0;
            };
        }
    }
}
