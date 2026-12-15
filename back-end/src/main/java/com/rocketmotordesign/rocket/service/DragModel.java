package com.rocketmotordesign.rocket.service;

import com.rocketmotordesign.rocket.request.FinCrossSection;
import com.rocketmotordesign.rocket.request.RocketComputationRequest.FinSet;
import com.rocketmotordesign.rocket.request.RocketComputationRequest.NoseCone;

/**
 * Drag coefficient of the rocket as a function of the Mach number.
 * <p>
 * The drag coefficient entered by the user is the one at low speed, up to Mach 0.3 (the Cd given by OpenRocket).
 * Above Mach 0.3, the variation of each drag component relative to Mach 0.3 is added, as computed by
 * OpenRocket (technical documentation of S. Niskanen, 2009, section 3.4, and OpenRocket 23.09):
 * <ul>
 *     <li>nose cone pressure (wave) drag, tabulated from OpenRocket by shape and fineness ratio
 *     ({@link NoseConeWaveDrag});</li>
 *     <li>base drag, whose rise near Mach 1 is followed by a decrease in supersonic flight;</li>
 *     <li>fin pressure drag when the fin thickness is known: leading edge pressure drag and trailing edge
 *     base drag, which depend on the fin cross section;</li>
 *     <li>skin friction, which decreases with the Mach number (compressibility of a rough surface). The skin
 *     friction at Mach 0.3 is the entered Cd minus the pressure and base drag computed at Mach 0.3.</li>
 * </ul>
 * When the fin thickness is unknown, the fin wave drag is missing: the drag coefficient is then never lower than the
 * entered one, to stay conservative.
 */
public final class DragModel {

    static final double REFERENCE_MACH = 0.3;
    private static final double FRICTION_SUBSONIC_LIMIT_MACH = 0.9;
    private static final double FRICTION_SUPERSONIC_LIMIT_MACH = 1.1;

    private final double enteredDragCoefficient;
    private final boolean machEffects;
    private final NoseCone noseCone;
    private final double finenessRatio;
    private final Fins fins;
    private final double referenceFriction;
    private final double pressureAndBaseDragAtReferenceMach;

    private DragModel(double enteredDragCoefficient, boolean machEffects, NoseCone noseCone, double diameter, Fins fins) {
        this.enteredDragCoefficient = enteredDragCoefficient;
        this.machEffects = machEffects;
        this.noseCone = noseCone;
        this.finenessRatio = noseCone != null ? noseCone.length() / diameter : 0;
        this.fins = fins;
        pressureAndBaseDragAtReferenceMach = machEffects ? pressureAndBaseDrag(REFERENCE_MACH) : 0;
        referenceFriction = Math.max(enteredDragCoefficient - pressureAndBaseDragAtReferenceMach, 0);
    }

    /**
     * @return a drag coefficient that doesn't depend on the Mach number
     */
    public static DragModel constant(double dragCoefficient) {
        return new DragModel(dragCoefficient, false, null, 1, null);
    }

    /**
     * @param enteredDragCoefficient drag coefficient up to Mach 0.3
     * @param noseCone nose cone, length in mm
     * @param diameter body tube diameter in mm
     * @param finSet fins in mm, null when unknown: their drag is added when their thickness is known
     */
    public static DragModel withMachEffects(double enteredDragCoefficient, NoseCone noseCone, double diameter,
                                            FinSet finSet) {
        Fins fins = finSet != null && finSet.thickness() != null ? new Fins(finSet, diameter) : null;
        return new DragModel(enteredDragCoefficient, true, noseCone, diameter, fins);
    }

    public double dragCoefficient(double mach) {
        if (!machEffects || mach <= REFERENCE_MACH) {
            return enteredDragCoefficient;
        }
        double variation = pressureAndBaseDrag(mach) - pressureAndBaseDragAtReferenceMach
                + referenceFriction * (frictionFactor(mach) / frictionFactor(REFERENCE_MACH) - 1);
        if (fins == null) {
            return enteredDragCoefficient + Math.max(variation, 0);
        }
        return Math.max(enteredDragCoefficient + variation, 0);
    }

    private double pressureAndBaseDrag(double mach) {
        return NoseConeWaveDrag.dragCoefficient(noseCone.shape(), finenessRatio, mach)
                + baseDrag(mach)
                + (fins != null ? fins.pressureDrag(mach) : 0);
    }

    /**
     * Compressibility correction of the skin friction of a rough surface (Niskanen 3.4.1), linearly interpolated
     * between Mach 0.9 and 1.1 as in OpenRocket.
     */
    private static double frictionFactor(double mach) {
        if (mach <= FRICTION_SUBSONIC_LIMIT_MACH) {
            return 1 - 0.1 * mach * mach;
        }
        if (mach >= FRICTION_SUPERSONIC_LIMIT_MACH) {
            return 1 / (1 + 0.18 * mach * mach);
        }
        double subsonic = frictionFactor(FRICTION_SUBSONIC_LIMIT_MACH);
        double supersonic = frictionFactor(FRICTION_SUPERSONIC_LIMIT_MACH);
        double ratio = (mach - FRICTION_SUBSONIC_LIMIT_MACH) / (FRICTION_SUPERSONIC_LIMIT_MACH - FRICTION_SUBSONIC_LIMIT_MACH);
        return subsonic + (supersonic - subsonic) * ratio;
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
