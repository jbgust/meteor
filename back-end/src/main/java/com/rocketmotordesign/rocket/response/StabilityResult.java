package com.rocketmotordesign.rocket.response;

/**
 * Lengths in millimeters, masses in grams, positions from the nose tip, margins in calibers.
 */
public record StabilityResult(
        double totalLength,
        double liftoffMassInGram,
        double burnoutMassInGram,
        double cp,
        double liftoffCg,
        double burnoutCg,
        double stabilityMargin,
        double burnoutStabilityMargin,
        double normalForceCoefficient,
        Status status) {

    public enum Status {
        UNSTABLE, STABLE, OVERSTABLE;

        public static Status of(double stabilityMargin, double minMargin, double maxMargin) {
            if (stabilityMargin < minMargin) {
                return UNSTABLE;
            }
            return stabilityMargin > maxMargin ? OVERSTABLE : STABLE;
        }
    }
}
