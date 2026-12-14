package com.rocketmotordesign.service;


import com.rocketmotordesign.controler.request.BasicComputationRequest;
import com.rocketmotordesign.controler.request.FinocylComputationRequest;
import com.rocketmotordesign.controler.request.StarGrainComputationRequest;

/**
 * Limits of the computations, the cost (time and memory) of the shape grains grows with the number
 * of calculation lines and with the number of branches or fins.
 */
public class ConfigRestricterService {

    public static final int DEFAULT_MAX_CALCULATION_LINES = 1000;
    public static final int DEFAULT_MAX_STAR_BRANCHES = 12;
    public static final int DEFAULT_MAX_FINOCYL_FINS = 12;

    private final Integer finocylLimit;
    private final int maxCalculationLines;
    private final int maxStarBranches;
    private final int maxFinocylFins;


    public ConfigRestricterService(
            Integer finocylLimit,
            int maxCalculationLines,
            int maxStarBranches,
            int maxFinocylFins) {
        this.finocylLimit = finocylLimit;
        this.maxCalculationLines = maxCalculationLines;
        this.maxStarBranches = maxStarBranches;
        this.maxFinocylFins = maxFinocylFins;
    }

    public ConfigRestricterService(Integer finocylLimit) {
        this(finocylLimit, DEFAULT_MAX_CALCULATION_LINES, DEFAULT_MAX_STAR_BRANCHES, DEFAULT_MAX_FINOCYL_FINS);
    }

    public void applyRestriction(BasicComputationRequest request) throws UnauthorizedValueException {
        Integer calculationLines = request.getExtraConfig() != null ? request.getExtraConfig().getNumberOfCalculationLine() : null;
        if (calculationLines != null && (calculationLines < 1 || calculationLines > maxCalculationLines)) {
            throw new UnauthorizedValueException("The number of calculation lines should be between 1 and " + maxCalculationLines + ".");
        }
        if (request instanceof StarGrainComputationRequest star && star.getPointCount() > maxStarBranches) {
            throw new UnauthorizedValueException("A star grain can't have more than " + maxStarBranches + " branches.");
        }
        if (request instanceof FinocylComputationRequest finocyl) {
            if (finocyl.getFinCount() > maxFinocylFins) {
                throw new UnauthorizedValueException("A finocyl grain can't have more than " + maxFinocylFins + " fins.");
            }
            if (calculationLines == null) {
                request.getExtraConfig().setNumberOfCalculationLine(finocylLimit);
            }
        }
    }
}
