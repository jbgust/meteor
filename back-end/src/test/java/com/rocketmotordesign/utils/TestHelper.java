package com.rocketmotordesign.utils;

import com.github.jbgust.jsrm.infra.propellant.BurnRateData;
import com.google.common.collect.ImmutableRangeMap;
import com.rocketmotordesign.controler.request.*;

import java.util.Set;

import static com.github.jbgust.jsrm.application.motor.grain.GrainSurface.EXPOSED;
import static com.github.jbgust.jsrm.application.motor.grain.GrainSurface.INHIBITED;
import static com.github.jbgust.jsrm.application.motor.propellant.PropellantType.KNDX;
import static com.github.jbgust.jsrm.application.motor.propellant.PropellantType.KNSU;
import static com.google.common.collect.Range.*;

public class TestHelper {

    /**
     * Id of a propellant that is not a native JSRM propellant: the custom propellant of the request is used.
     */
    public static final String CUSTOM_PROPELLANT = "CUSTOM";







    public static CustomPropellantRequest buildKNDXFromSRM2014() {
        CustomPropellantRequest oldKNDX = new CustomPropellantRequest();
        oldKNDX.setDensity(KNDX.getIdealMassDensity());
        oldKNDX.setChamberTemperature(KNDX.getChamberTemperature());
        oldKNDX.setK(KNDX.getK());
        oldKNDX.setK2ph(1.043);
        oldKNDX.setMolarMass(42.39);
        oldKNDX.setBurnRateDataSet(Set.of(
                new BurnRatePressureData(8.87544496778536, 0.6193, -1000, 0.779135),
                new BurnRatePressureData(7.55278442387944, -0.0087, 0.779135, 2.571835),
                new BurnRatePressureData(3.84087990499602, 0.6882, 2.571835, 5.9297),
                new BurnRatePressureData(17.2041864098062, -0.1481, 5.9297, 8.501535),
                new BurnRatePressureData(4.77524086347659, 0.4417, 8.501535, 1000)
        ));
        return oldKNDX;
    }


    public static CustomPropellantRequest buildKNSUFromSRM2014() {
        CustomPropellantRequest oldKNSU = new CustomPropellantRequest();
        oldKNSU.setDensity(KNSU.getIdealMassDensity());
        oldKNSU.setChamberTemperature(KNSU.getChamberTemperature());
        oldKNSU.setK(KNSU.getK());
        oldKNSU.setK2ph(1.044);
        oldKNSU.setMolarMass(41.98);
        oldKNSU.setBurnRateCoefficient(8.26);
        oldKNSU.setPressureExponent(0.319);
        return oldKNSU;
    }

    public static HollowComputationRequest getDefaultRequest() {
        HollowComputationRequest hollowComputationRequest = new HollowComputationRequest();
        hollowComputationRequest.setThroatDiameter(17.39);
        hollowComputationRequest.setOuterDiameter(69);
        hollowComputationRequest.setCoreDiameter(20);
        hollowComputationRequest.setSegmentLength(115);
        hollowComputationRequest.setNumberOfSegment(4);
        hollowComputationRequest.setOuterSurface(INHIBITED);
        hollowComputationRequest.setEndsSurface(EXPOSED);
        hollowComputationRequest.setCoreSurface(EXPOSED);
        hollowComputationRequest.setPropellantId(CUSTOM_PROPELLANT);
        hollowComputationRequest.setCustomPropellant(buildKNDXFromSRM2014());
        hollowComputationRequest.setChamberInnerDiameter(75);
        hollowComputationRequest.setChamberLength(470);
        hollowComputationRequest.setExtraConfig(getDefaultExtraConfiguration());

        return hollowComputationRequest;
    }

    public static FinocylComputationRequest getDefaultFinocylRequest() {
        FinocylComputationRequest computationRequest = new FinocylComputationRequest();
        computationRequest.setOuterDiameter(30d);
        computationRequest.setInnerDiameter(10d);
        computationRequest.setFinWidth(2d);
        computationRequest.setFinDiameter(20d);
        computationRequest.setFinCount(5);
        computationRequest.setEndsSurface(EXPOSED);
        basicMotorSimConfig(computationRequest);

        return computationRequest;
    }

    public static StarGrainComputationRequest getDefaultStarGrainRequest() {
        StarGrainComputationRequest computationRequest = new StarGrainComputationRequest();
        computationRequest.setOuterDiameter(30d);
        computationRequest.setInnerDiameter(5d);
        computationRequest.setPointDiameter(15d);
        computationRequest.setPointCount(5);
        computationRequest.setEndsSurface(EXPOSED);

        basicMotorSimConfig(computationRequest);

        return computationRequest;
    }

    public static EndBurnerGrainComputationRequest getDefaultEndBurnerGrainRequest() {
        EndBurnerGrainComputationRequest computationRequest = new EndBurnerGrainComputationRequest();
        computationRequest.setOuterDiameter(30d);
        computationRequest.setHoleDiameter(10d);
        computationRequest.setHoleDepth(10d);

        //BasicComputationRequest
        computationRequest.setThroatDiameter(6d);
        computationRequest.setSegmentLength(70d);
        computationRequest.setPropellantId(CUSTOM_PROPELLANT);
        computationRequest.setCustomPropellant(buildKNSUFromSRM2014());
        computationRequest.setChamberInnerDiameter(40d);
        computationRequest.setChamberLength(75d);

        computationRequest.setExtraConfig(configMotorSim());

        return computationRequest;
    }


    public static MoonBurnerGrainComputationRequest getDefaultMoonBurnerGrainRequest() {
        MoonBurnerGrainComputationRequest computationRequest = new MoonBurnerGrainComputationRequest();
        computationRequest.setOuterDiameter(30d);
        computationRequest.setCoreDiameter(10d);
        computationRequest.setCoreOffset(5d);
        computationRequest.setEndsSurface(EXPOSED);

        basicMotorSimConfig(computationRequest);

        return computationRequest;
    }


    public static CSlotGrainComputationRequest getDefaultCSlotGrainRequest() {
        CSlotGrainComputationRequest computationRequest = new CSlotGrainComputationRequest();
        computationRequest.setOuterDiameter(30d);
        computationRequest.setCoreDiameter(10d);
        computationRequest.setSlotWidth(5d);
        computationRequest.setSlotDepth(15d);
        computationRequest.setSlotOffset(7d);
        computationRequest.setEndsSurface(EXPOSED);

        basicMotorSimConfig(computationRequest);

        return computationRequest;
    }


    public static RodTubeGrainComputationRequest getDefaultRodTubeGrainRequest() {
        RodTubeGrainComputationRequest computationRequest = new RodTubeGrainComputationRequest();
        computationRequest.setRodDiameter(10d);
        computationRequest.setTubeOuterDiameter(30d);
        computationRequest.setTubeInnerDiameter(20d);
        computationRequest.setEndsSurface(EXPOSED);

        basicMotorSimConfig(computationRequest);

        return computationRequest;
    }




    private static ExtraConfiguration configMotorSim() {
        ExtraConfiguration extraConfig = new ExtraConfiguration();
        extraConfig.setDensityRatio(0.96);
        extraConfig.setAmbiantPressureInMPa(0.101);
        extraConfig.setCombustionEfficiencyRatio(0.97);
        extraConfig.setErosiveBurningAreaRatioThreshold(6.0);
        extraConfig.setNozzleEfficiency(0.85);
        extraConfig.setNozzleErosionInMillimeter(0);
        extraConfig.setErosiveBurningVelocityCoefficient(0);
        extraConfig.setNozzleExpansionRatio(8d);
        extraConfig.setOptimalNozzleDesign(false);
        return extraConfig;
    }



    public static ExtraConfiguration getDefaultExtraConfiguration() {
        ExtraConfiguration extraConfig = new ExtraConfiguration();
        extraConfig.setDensityRatio(0.95);
        extraConfig.setAmbiantPressureInMPa(0.101);
        extraConfig.setCombustionEfficiencyRatio(0.95);
        extraConfig.setErosiveBurningAreaRatioThreshold(6.0);
        extraConfig.setNozzleEfficiency(0.85);
        extraConfig.setNozzleErosionInMillimeter(0);
        extraConfig.setErosiveBurningVelocityCoefficient(0);
        extraConfig.setNozzleExpansionRatio(null);
        extraConfig.setOptimalNozzleDesign(true);
        return extraConfig;
    }


    private static void basicMotorSimConfig(BasicComputationRequest computationRequest) {
        //BasicComputationRequest
        computationRequest.setThroatDiameter(10d);
        computationRequest.setSegmentLength(70d);
        computationRequest.setNumberOfSegment(2);
        computationRequest.setPropellantId(CUSTOM_PROPELLANT);
        computationRequest.setCustomPropellant(buildKNSUFromSRM2014());
        computationRequest.setChamberInnerDiameter(40d);
        computationRequest.setChamberLength(150d);

        computationRequest.setExtraConfig(configMotorSim());
    }


}
