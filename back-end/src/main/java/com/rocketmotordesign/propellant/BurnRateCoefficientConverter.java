package com.rocketmotordesign.propellant;

public class BurnRateCoefficientConverter {

    private BurnRateCoefficientConverter() {
    }

    /**
     * a * 25.4 * (1000000/6895)^n
     * (a shared static exp4j Expression was used before, it's not thread safe: setVariable/evaluate from
     * concurrent requests could mix the values)
     */
    public static double toMetrique(double burnRateCoefficient, double burnRateExponent) {
        return burnRateCoefficient * 25.4 * Math.pow(1000000d / 6895d, burnRateExponent);
    }
}
