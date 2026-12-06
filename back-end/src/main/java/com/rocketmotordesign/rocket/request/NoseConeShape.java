package com.rocketmotordesign.rocket.request;

/**
 * Nose cone shapes supported by the Barrowman method (CP position coefficient of the nose length).
 */
public enum NoseConeShape {
    CONICAL(2d / 3d),
    OGIVE(0.466),
    PARABOLIC(0.5);

    private final double cpCoefficient;

    NoseConeShape(double cpCoefficient) {
        this.cpCoefficient = cpCoefficient;
    }

    /**
     * @return the CP position from the nose tip, as a ratio of the nose length (Barrowman)
     */
    public double getCpCoefficient() {
        return cpCoefficient;
    }
}
