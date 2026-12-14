package com.rocketmotordesign.service;

import com.github.jbgust.jsrm.application.JSRMConfig;
import com.github.jbgust.jsrm.application.JSRMConfigBuilder;
import com.github.jbgust.jsrm.application.motor.CombustionChamber;
import com.github.jbgust.jsrm.application.motor.PropellantGrain;
import com.github.jbgust.jsrm.application.motor.SolidRocketMotor;
import com.github.jbgust.jsrm.application.motor.grain.*;
import com.github.jbgust.jsrm.application.motor.propellant.PropellantType;
import com.github.jbgust.jsrm.application.motor.propellant.SolidPropellant;
import com.github.jbgust.jsrm.application.result.JSRMResult;
import com.github.jbgust.jsrm.application.result.MotorParameters;
import com.rocketmotordesign.controler.request.*;
import com.rocketmotordesign.controler.response.GraphResult;
import com.rocketmotordesign.controler.response.PerformanceResult;

import java.util.Map;
import java.util.function.Function;
import java.util.stream.Stream;

import static java.util.stream.Collectors.toMap;

/**
 * Conversion between the METEOR requests/results and the JSRM objects. METEOR only uses metric units:
 * lengths in mm and chamber pressures in MPa (as JSRM), result pressures in bar, grain masses in g,
 * mass flow rates in kg/s.
 */
public class JSRMMapper {

    private static final double MPA_TO_BAR = 10;
    private static final double KG_TO_GRAM = 1000;
    private static final Map<String, SolidPropellant> NATIVE_PROPELLANTS = Stream.of(PropellantType.values())
            .collect(toMap(Enum::name, Function.identity()));

    public SolidRocketMotor toSolidRocketMotor(BasicComputationRequest request) throws UnauthorizedValueException {
        return new SolidRocketMotor(
                toPropellantGrain(request),
                new CombustionChamber(request.getChamberInnerDiameter(), request.getChamberLength()),
                request.getThroatDiameter());
    }

    public JSRMConfig toJSRMConfig(ExtraConfiguration extraConfig, boolean safeKNRun) {
        JSRMConfigBuilder jsrmConfigBuilder = new JSRMConfigBuilder()
                .withAmbiantPressureInMPa(extraConfig.getAmbiantPressureInMPa())
                .withCombustionEfficiencyRatio(extraConfig.getCombustionEfficiencyRatio())
                .withDensityRatio(extraConfig.getDensityRatio())
                .withErosiveBurningAreaRatioThreshold(extraConfig.getErosiveBurningAreaRatioThreshold())
                .withErosiveBurningVelocityCoefficient(extraConfig.getErosiveBurningVelocityCoefficient())
                .withNozzleEfficiency(extraConfig.getNozzleEfficiency())
                .withNozzleErosionInMillimeter(extraConfig.getNozzleErosionInMillimeter())
                .withOptimalNozzleDesign(extraConfig.isOptimalNozzleDesign())
                .withSafeKNFailure(safeKNRun);

        if (extraConfig.getNumberOfCalculationLine() != null) {
            jsrmConfigBuilder.withNumberOfCalculationLine(extraConfig.getNumberOfCalculationLine());
        }
        if (extraConfig.getNozzleExpansionRatio() != null) {
            jsrmConfigBuilder.withNozzleExpansionRatio(extraConfig.getNozzleExpansionRatio());
        }
        return jsrmConfigBuilder.createJSRMConfig();
    }

    public PerformanceResult toPerformanceResult(JSRMResult jsrmResult, boolean optimalNozzleDesign) {
        return new PerformanceResult(
                jsrmResult.getMotorClassification() + String.valueOf(jsrmResult.getAverageThrustInNewton()),
                jsrmResult.getMaxThrustInNewton(),
                jsrmResult.getTotalImpulseInNewtonSecond(),
                jsrmResult.getSpecificImpulseInSecond(),
                jsrmResult.getMaxChamberPressureInMPa() * MPA_TO_BAR,
                jsrmResult.getThrustTimeInSecond(),
                optimalNozzleDesign,
                jsrmResult.getNozzle().getNozzleExitDiameterInMillimeter(),
                jsrmResult.getNozzle().getInitialNozzleExitSpeedInMach(),
                jsrmResult.getAverageChamberPressureInMPa() * MPA_TO_BAR,
                jsrmResult.getNozzle().getChamberInsideDiameterInMillimeter() - jsrmResult.getNozzle().getNozzleThroatDiameterInMillimeter(),
                jsrmResult.getNozzle().getNozzleExitDiameterInMillimeter() - jsrmResult.getNozzle().getNozzleThroatDiameterInMillimeter(),
                jsrmResult.getNozzle().getOptimalNozzleExpansionRatio(),
                jsrmResult.getNumberOfKNCorrection(),
                jsrmResult.getGrainMassInKg() * KG_TO_GRAM,
                jsrmResult.getMotorClassification(),
                jsrmResult.getPortToThroatArea(),
                jsrmResult.getPortToThroatAreaWarning());
    }

    public GraphResult toGraphResult(MotorParameters motorParameters) {
        return new GraphResult(
                motorParameters.getTimeSinceBurnStartInSecond(),
                motorParameters.getThrustInNewton(),
                motorParameters.getKn(),
                motorParameters.getChamberPressureInMPa() * MPA_TO_BAR,
                motorParameters.getMassFlowRateInKgPerSec(),
                motorParameters.getGrainMassInKg() * KG_TO_GRAM);
    }

    private PropellantGrain toPropellantGrain(BasicComputationRequest request) throws UnauthorizedValueException {
        return new PropellantGrain(getPropellant(request), toGrainConfiguration(request));
    }

    private GrainConfigutation toGrainConfiguration(BasicComputationRequest request) {
        return switch (request) {
            case HollowComputationRequest hollow -> new HollowCylinderGrain(
                    hollow.getOuterDiameter(),
                    hollow.getCoreDiameter(),
                    hollow.getSegmentLength(),
                    hollow.getNumberOfSegment(),
                    hollow.getOuterSurface(),
                    hollow.getEndsSurface(),
                    hollow.getCoreSurface());
            case FinocylComputationRequest finocyl -> new FinocylGrain(
                    finocyl.getOuterDiameter(),
                    finocyl.getInnerDiameter(),
                    finocyl.getFinWidth(),
                    finocyl.getFinDiameter(),
                    finocyl.getFinCount(),
                    finocyl.getSegmentLength(),
                    finocyl.getNumberOfSegment(),
                    finocyl.getEndsSurface());
            case StarGrainComputationRequest star -> new StarGrain(
                    star.getOuterDiameter(),
                    star.getInnerDiameter(),
                    star.getPointDiameter(),
                    star.getPointCount(),
                    star.getNumberOfSegment(),
                    star.getSegmentLength(),
                    star.getEndsSurface());
            case EndBurnerGrainComputationRequest endBurner -> new EndBurnerGrain(
                    endBurner.getSegmentLength(),
                    endBurner.getOuterDiameter(),
                    endBurner.getHoleDiameter(),
                    endBurner.getHoleDepth());
            case MoonBurnerGrainComputationRequest moonBurner -> new MoonBurnerGrain(
                    moonBurner.getOuterDiameter(),
                    moonBurner.getCoreDiameter(),
                    moonBurner.getCoreOffset(),
                    moonBurner.getNumberOfSegment(),
                    moonBurner.getSegmentLength(),
                    moonBurner.getEndsSurface());
            case CSlotGrainComputationRequest cSlot -> new CSlotGrain(
                    cSlot.getOuterDiameter(),
                    cSlot.getCoreDiameter(),
                    cSlot.getSlotWidth(),
                    cSlot.getSlotDepth(),
                    cSlot.getSlotOffset(),
                    cSlot.getNumberOfSegment(),
                    cSlot.getSegmentLength(),
                    cSlot.getEndsSurface());
            case RodTubeGrainComputationRequest rodTube -> new RodAndTubeGrain(
                    rodTube.getRodDiameter(),
                    rodTube.getTubeOuterDiameter(),
                    rodTube.getTubeInnerDiameter(),
                    rodTube.getNumberOfSegment(),
                    rodTube.getSegmentLength(),
                    rodTube.getEndsSurface());
            default -> throw new IllegalStateException("Unknown request: " + request.getClass().getSimpleName());
        };
    }

    /**
     * Native JSRM propellant (KNDX, KNSU...) or the custom propellant sent with the request.
     */
    private SolidPropellant getPropellant(BasicComputationRequest request) throws UnauthorizedValueException {
        SolidPropellant nativePropellant = NATIVE_PROPELLANTS.get(request.getPropellantId());
        if (nativePropellant != null) {
            return nativePropellant;
        }
        CustomPropellantRequest custom = request.getCustomPropellant();
        if (custom == null) {
            throw new UnauthorizedValueException("Unknown propellant: choose a native propellant or send a custom propellant.");
        }
        return new CustomPropellant(
                custom.getCstar(),
                custom.getBurnRateCoefficient(),
                custom.getPressureExponent(),
                custom.getDensity(),
                custom.getK(),
                custom.getK2ph(),
                custom.getMolarMass(),
                custom.getChamberTemperature(),
                custom.getBurnRateDataSet());
    }
}
