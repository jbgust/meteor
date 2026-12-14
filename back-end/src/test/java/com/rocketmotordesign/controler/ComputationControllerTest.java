package com.rocketmotordesign.controler;

import com.rocketmotordesign.api.MeteorConfig;
import com.rocketmotordesign.utils.MockApi;
import com.rocketmotordesign.utils.MockApi.ResultActions;
import com.rocketmotordesign.utils.MockApi.MediaType;
import com.rocketmotordesign.utils.MockApi.HttpHeaders;
import static com.rocketmotordesign.utils.MockApi.*;

import com.rocketmotordesign.controler.request.StarGrainComputationRequest;
import tools.jackson.databind.ObjectMapper;
import com.google.common.collect.Sets;
import com.rocketmotordesign.controler.request.BurnRatePressureData;
import com.rocketmotordesign.controler.request.CustomPropellantRequest;
import com.rocketmotordesign.controler.request.FinocylComputationRequest;
import com.rocketmotordesign.controler.request.HollowComputationRequest;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.DeserializationFeature;
import tools.jackson.databind.json.JsonMapper;


import static com.github.jbgust.jsrm.application.motor.grain.GrainSurface.EXPOSED;
import static com.github.jbgust.jsrm.application.motor.grain.GrainSurface.INHIBITED;
import static com.github.jbgust.jsrm.application.motor.propellant.PropellantType.KNDX;
import static com.github.jbgust.jsrm.application.motor.propellant.PropellantType.KNSU;
import static com.rocketmotordesign.utils.TestHelper.*;
import static org.hamcrest.Matchers.*;

public class ComputationControllerTest extends LegacySRMPropellant {

    private final CustomPropellantRequest knsuFromSRM2014 = buildKNSUFromSRM2014();
    private final CustomPropellantRequest kndxFromSRM2014 = buildKNDXFromSRM2014();
    private final MockApi mvc = new MockApi();
    private ObjectMapper jsonObjectMapper = JsonMapper.builder().disable(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES).build();

    @Test
    void shouldRunComputation() throws Exception {
        // GIVEN
        String request = jsonObjectMapper.writeValueAsString(getDefaultRequest());

        // WHEN
        ResultActions resultActions = mvc.perform(post("/compute")
                .contentType(MediaType.APPLICATION_JSON)
                .content(request));

        //THEN
        resultActions
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.performanceResult.motorDescription", is("L1672")))
                .andExpect(jsonPath("$.performanceResult.optimalDesign", is(true)))
                .andExpect(jsonPath("$.performanceResult.convergenceCrossSectionDiameter", is(57.61)))
                .andExpect(jsonPath("$.performanceResult.divergenceCrossSectionDiameter", closeTo(36.6355, 0.0001)))

                .andExpect(jsonPath("$.performanceResult.portToThroatArea", is("4.18")))
                .andExpect(jsonPath("$.performanceResult.portToThroatAreaWarning", is("NORMAL")))
                .andExpect(jsonPath("$.performanceResult.maxThrust", is("2060.35")))

                .andExpect(jsonPath("$.performanceResult.maxThrust", is("2060.35")))
                .andExpect(jsonPath("$.performanceResult.totalImpulse", is("3603.07")))
                .andExpect(jsonPath("$.performanceResult.specificImpulse", is("130.65")))
                .andExpect(jsonPath("$.performanceResult.maxPressure", is("59.36")))
                .andExpect(jsonPath("$.performanceResult.thrustTime", is("2.15")))
                .andExpect(jsonPath("$.performanceResult.nozzleExitDiameter", is("54.03")))
                .andExpect(jsonPath("$.performanceResult.exitSpeedInitial", is("3.07")))
                .andExpect(jsonPath("$.performanceResult.averagePressure", is("49.06")))
                .andExpect(jsonPath("$.performanceResult.optimalNozzleExpansionRatio", is("9.65")))
                .andExpect(jsonPath("$.performanceResult.lowKNCorrection", is(false)))
                .andExpect(jsonPath("$.performanceResult.grainMass", is("2812")))
                .andExpect(jsonPath("$.performanceResult.classPercentage", is(41)))

                .andExpect(jsonPath("$.motorParameters", hasSize(883)))

                .andExpect(jsonPath("$.motorParameters[400].x", is(closeTo(1.0343, 0.01d))))
                .andExpect(jsonPath("$.motorParameters[400].y", is(closeTo(2058.5999, 0.0001d))))
                .andExpect(jsonPath("$.motorParameters[400].p", is(closeTo(59.3117, 0.0001d))))
                .andExpect(jsonPath("$.motorParameters[400].m", is(closeTo(1.584, 0.0001d))));
    }

    @Test
    void shouldRunFinocylComputationWithFullNumberOfPoints() throws Exception {
        // GIVEN
        FinocylComputationRequest defaultFinocylRequest = getDefaultFinocylRequest();
        defaultFinocylRequest.getExtraConfig().setNumberOfCalculationLine(883);
        String request = jsonObjectMapper.writeValueAsString(defaultFinocylRequest);

        // WHEN
        ResultActions resultActions = mvc.perform(post("/compute/finocyl")
                .contentType(MediaType.APPLICATION_JSON)
                .content(request));

        //THEN
        resultActions
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.performanceResult.motorDescription", is("H214")))
                .andExpect(jsonPath("$.performanceResult.optimalDesign", is(false)))
                .andExpect(jsonPath("$.performanceResult.maxThrust", is("392.73")))
                .andExpect(jsonPath("$.performanceResult.totalImpulse", is("181.36")))
                .andExpect(jsonPath("$.performanceResult.specificImpulse", is("126.00")))
                .andExpect(jsonPath("$.performanceResult.nozzleExitDiameter", is("28.28")))
                .andExpect(jsonPath("$.performanceResult.lowKNCorrection", is(false)))
                .andExpect(jsonPath("$.performanceResult.grainMass", is("146")))

                .andExpect(jsonPath("$.motorParameters", hasSize(847)));
    }

    @Test
    void shouldRunFinocylComputation() throws Exception {
        // GIVEN
        String request = jsonObjectMapper.writeValueAsString(getDefaultFinocylRequest());

        // WHEN
        ResultActions resultActions = mvc.perform(post("/compute/finocyl")
                .contentType(MediaType.APPLICATION_JSON)
                .content(request));

        //THEN
        resultActions
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.motorParameters", hasSize(192)))
                .andExpect(jsonPath("$.performanceResult.motorDescription", is("H216")))
                .andExpect(jsonPath("$.performanceResult.optimalDesign", is(false)))
                .andExpect(jsonPath("$.performanceResult.maxThrust", is("396.17")))
                .andExpect(jsonPath("$.performanceResult.totalImpulse", is("182.59")))
                .andExpect(jsonPath("$.performanceResult.specificImpulse", is("126.86")))
                .andExpect(jsonPath("$.performanceResult.nozzleExitDiameter", is("28.28")))
                .andExpect(jsonPath("$.performanceResult.lowKNCorrection", is(false)))
                .andExpect(jsonPath("$.performanceResult.grainMass", is("146")));
    }

    @Test
    void shouldRunStarGrainComputation() throws Exception {
        // GIVEN
        StarGrainComputationRequest starGrainRequest = getDefaultStarGrainRequest();
        // the star grain number of calculation lines was limited to 200 by config (computation.star.limit.size),
        // the expected results have been computed with 200 lines
        starGrainRequest.getExtraConfig().setNumberOfCalculationLine(200);
        String request = jsonObjectMapper.writeValueAsString(starGrainRequest);

        // WHEN
        ResultActions resultActions = mvc.perform(post("/compute/star")
                .contentType(MediaType.APPLICATION_JSON)
                .content(request));

        //THEN
        resultActions
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.motorParameters", hasSize(192)))
                .andExpect(jsonPath("$.performanceResult.motorDescription", is("H197")))
                .andExpect(jsonPath("$.performanceResult.optimalDesign", is(false)))
                .andExpect(jsonPath("$.performanceResult.maxThrust", is("366.78")))
                .andExpect(jsonPath("$.performanceResult.totalImpulse", is("201.53")))
                .andExpect(jsonPath("$.performanceResult.specificImpulse", is("124.17")))
                .andExpect(jsonPath("$.performanceResult.nozzleExitDiameter", is("28.28")))
                .andExpect(jsonPath("$.performanceResult.lowKNCorrection", is(false)))
                .andExpect(jsonPath("$.performanceResult.grainMass", is("165")));
    }

    @Test
    void shouldRejectStarGrainWithTooManyBranches() throws Exception {
        // GIVEN
        StarGrainComputationRequest starGrainRequest = getDefaultStarGrainRequest();
        starGrainRequest.setPointCount(13);

        // WHEN
        ResultActions resultActions = mvc.perform(post("/compute/star")
                .contentType(MediaType.APPLICATION_JSON)
                .content(jsonObjectMapper.writeValueAsString(starGrainRequest)));

        //THEN
        resultActions
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.detail", is("A star grain can't have more than 12 branches.")));
    }

    @Test
    void shouldRejectTooManyCalculationLines() throws Exception {
        // GIVEN
        HollowComputationRequest request = getDefaultRequest();
        request.getExtraConfig().setNumberOfCalculationLine(100000);

        // WHEN
        ResultActions resultActions = mvc.perform(post("/compute")
                .contentType(MediaType.APPLICATION_JSON)
                .content(jsonObjectMapper.writeValueAsString(request)));

        //THEN
        resultActions
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.detail", is("The number of calculation lines should be between 1 and 1000.")));
    }


    @Test
    void shouldRunMoonBurnerGrainComputation() throws Exception {
        // GIVEN
        String request = jsonObjectMapper.writeValueAsString(getDefaultMoonBurnerGrainRequest());

        // WHEN
        ResultActions resultActions = mvc.perform(post("/compute/moonburner")
                .contentType(MediaType.APPLICATION_JSON)
                .content(request));

        //THEN
        resultActions
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.motorParameters", hasSize(835)))
                .andExpect(jsonPath("$.performanceResult.motorDescription", is("H100")))
                .andExpect(jsonPath("$.performanceResult.optimalDesign", is(false)))
                .andExpect(jsonPath("$.performanceResult.maxThrust", is("204.00")))
                .andExpect(jsonPath("$.performanceResult.totalImpulse", is("181.87")))
                .andExpect(jsonPath("$.performanceResult.specificImpulse", is("116.24")))
                .andExpect(jsonPath("$.performanceResult.nozzleExitDiameter", is("28.28")))
                .andExpect(jsonPath("$.performanceResult.lowKNCorrection", is(false)))
                .andExpect(jsonPath("$.performanceResult.grainMass", is("159")));
    }


    @Test
    void shouldRunCSlotGrainComputation() throws Exception {
        // GIVEN
        String request = jsonObjectMapper.writeValueAsString(getDefaultCSlotGrainRequest());

        // WHEN
        ResultActions resultActions = mvc.perform(post("/compute/cslot")
                .contentType(MediaType.APPLICATION_JSON)
                .content(request));

        //THEN
        resultActions
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.motorParameters", hasSize(835)))
                .andExpect(jsonPath("$.performanceResult.motorDescription", is("H74")))
                .andExpect(jsonPath("$.performanceResult.optimalDesign", is(false)))
                .andExpect(jsonPath("$.performanceResult.maxThrust", is("180.77")))
                .andExpect(jsonPath("$.performanceResult.totalImpulse", is("166.58")))
                .andExpect(jsonPath("$.performanceResult.specificImpulse", is("114.08")))
                .andExpect(jsonPath("$.performanceResult.nozzleExitDiameter", is("28.28")))
                .andExpect(jsonPath("$.performanceResult.lowKNCorrection", is(false)))
                .andExpect(jsonPath("$.performanceResult.grainMass", is("148")));
    }


    @Test
    void shouldRunRodTubeGrainComputation() throws Exception {
        // GIVEN
        String request = jsonObjectMapper.writeValueAsString(getDefaultRodTubeGrainRequest());

        // WHEN
        ResultActions resultActions = mvc.perform(post("/compute/rodtube")
                .contentType(MediaType.APPLICATION_JSON)
                .content(request));

        //THEN
        resultActions
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.motorParameters", hasSize(883)))
                .andExpect(jsonPath("$.performanceResult.motorDescription", is("G350")))
                .andExpect(jsonPath("$.performanceResult.optimalDesign", is(false)))
                .andExpect(jsonPath("$.performanceResult.maxThrust", is("438.59")))
                .andExpect(jsonPath("$.performanceResult.totalImpulse", is("149.47")))
                .andExpect(jsonPath("$.performanceResult.specificImpulse", is("127.40")))
                .andExpect(jsonPath("$.performanceResult.nozzleExitDiameter", is("28.28")))
                .andExpect(jsonPath("$.performanceResult.lowKNCorrection", is(false)))
                .andExpect(jsonPath("$.performanceResult.grainMass", is("119")));
    }


    @Test
    void shouldRunEndBurnerGrainComputation() throws Exception {
        // GIVEN
        String request = jsonObjectMapper.writeValueAsString(getDefaultEndBurnerGrainRequest());

        // WHEN
        ResultActions resultActions = mvc.perform(post("/compute/endburner")
                .contentType(MediaType.APPLICATION_JSON)
                .content(request));

        //THEN
        resultActions
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.motorParameters", hasSize(835)))
                .andExpect(jsonPath("$.performanceResult.motorDescription", is("G9")))
                .andExpect(jsonPath("$.performanceResult.optimalDesign", is(false)))
                .andExpect(jsonPath("$.performanceResult.maxThrust", is("33.97")))
                .andExpect(jsonPath("$.performanceResult.totalImpulse", is("92.36")))
                .andExpect(jsonPath("$.performanceResult.specificImpulse", is("106.66")))
                .andExpect(jsonPath("$.performanceResult.nozzleExitDiameter", is("16.97")))
                .andExpect(jsonPath("$.performanceResult.lowKNCorrection", is(false)))
                .andExpect(jsonPath("$.performanceResult.grainMass", is("88")));
    }




    @Test
    void shouldFailedComputationWhenTooManySafeCorrections() throws Exception {
        // GIVEN
        HollowComputationRequest lowKNRequest = new HollowComputationRequest();
        lowKNRequest.setThroatDiameter(8);
        lowKNRequest.setOuterDiameter(28);
        lowKNRequest.setCoreDiameter(12);
        lowKNRequest.setSegmentLength(98);
        lowKNRequest.setNumberOfSegment(1);
        lowKNRequest.setOuterSurface(INHIBITED);
        lowKNRequest.setEndsSurface(EXPOSED);
        lowKNRequest.setCoreSurface(EXPOSED);
        lowKNRequest.setPropellantId(KNDX.name());
        lowKNRequest.setChamberInnerDiameter(28);
        lowKNRequest.setChamberLength(98);
        lowKNRequest.setExtraConfig(getDefaultExtraConfiguration());

        // WHEN
        ResultActions resultActions = mvc.perform(post("/compute")
                .contentType(MediaType.APPLICATION_JSON)
                .content(jsonObjectMapper.writeValueAsString(lowKNRequest)));

        //THEN
        resultActions
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message", is("METEOR can't run this computation due to the following error:")))
                .andExpect(jsonPath("$.detail", is("This often occurs when the pressure is too low on combustion chamber. Try to increase your KN and/or decrease the throat diameter to reach a sufficient pressure.")));
    }

    @Test
    void shouldRunComputationForLowKNMotor() throws Exception {
        // GIVEN
        HollowComputationRequest lowKNRequest = new HollowComputationRequest();
        lowKNRequest.setThroatDiameter(4);
        lowKNRequest.setCoreDiameter(4.5);
        lowKNRequest.setOuterDiameter(28);
        lowKNRequest.setSegmentLength(90);
        lowKNRequest.setNumberOfSegment(1);
        lowKNRequest.setOuterSurface(INHIBITED);
        lowKNRequest.setEndsSurface(EXPOSED);
        lowKNRequest.setCoreSurface(EXPOSED);
        withKNDXFromSRM2014(lowKNRequest);
        lowKNRequest.setChamberInnerDiameter(28);
        lowKNRequest.setChamberLength(90);
        lowKNRequest.setExtraConfig(getDefaultExtraConfiguration());

        // WHEN
        ResultActions resultActions = mvc.perform(post("/compute")
                .contentType(MediaType.APPLICATION_JSON)
                .content(jsonObjectMapper.writeValueAsString(lowKNRequest)));

        //THEN
        resultActions
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.performanceResult.safeKN", is(true)))
                .andExpect(jsonPath("$.performanceResult.lowKNCorrection", is(true)))
                .andExpect(jsonPath("$.performanceResult.motorDescription", is("G136")));
    }


    @Test
    void shouldUseCustomPropellantInSIUnits() throws Exception {
        // GIVEN
        HollowComputationRequest request = getDefaultRequest();
        request.setPropellantId("To be defined");
        CustomPropellantRequest customPropellant = new CustomPropellantRequest();
        customPropellant.setDensity(knsuFromSRM2014.getDensity());
        customPropellant.setChamberTemperature(knsuFromSRM2014.getChamberTemperature());
        customPropellant.setK(knsuFromSRM2014.getK());
        customPropellant.setK2ph(knsuFromSRM2014.getK2ph());
        customPropellant.setMolarMass(knsuFromSRM2014.getMolarMass());
        customPropellant.setBurnRateCoefficient(knsuFromSRM2014.getBurnRateCoefficient());
        customPropellant.setPressureExponent(knsuFromSRM2014.getPressureExponent());
        request.setPropellantId(CUSTOM_PROPELLANT);
        request.setCustomPropellant(customPropellant);

        // WHEN
        ResultActions resultActions = mvc.perform(post("/compute")
                .contentType(MediaType.APPLICATION_JSON)
                .content(jsonObjectMapper.writeValueAsString(request)));

        //THEN
        resultActions
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.performanceResult.motorDescription", is("L2174")))
                .andExpect(jsonPath("$.performanceResult.optimalDesign", is(true)));
    }

    @Test
    void shouldUseCustomPropellantInSIUnitsWithMultipleBurnRateData() throws Exception {
        // GIVEN
        HollowComputationRequest request = getDefaultRequest();
        CustomPropellantRequest customPropellantRequest = new CustomPropellantRequest();
        customPropellantRequest.setDensity(kndxFromSRM2014.getDensity());
        customPropellantRequest.setChamberTemperature(kndxFromSRM2014.getChamberTemperature());
        customPropellantRequest.setK(kndxFromSRM2014.getK());
        customPropellantRequest.setK2ph(kndxFromSRM2014.getK2ph());
        customPropellantRequest.setMolarMass(kndxFromSRM2014.getMolarMass());
        customPropellantRequest.setBurnRateDataSet(Sets.newHashSet(
                //data taken from SRM_2014
                new BurnRatePressureData(8.87544496778536, 0.6193, 0.1, 0.779135),
                new BurnRatePressureData(7.55278442387944, -0.0087, 0.779135, 2.571835),
                new BurnRatePressureData(3.84087990499602, 0.6882, 2.571835, 5.9297),
                new BurnRatePressureData(17.2041864098062, -0.1481, 5.9297, 8.501535),
                new BurnRatePressureData(4.77524086347659, 0.4417, 8.501535, 11.20)
        ));
        request.setPropellantId(CUSTOM_PROPELLANT);
        request.setCustomPropellant(customPropellantRequest);

        // WHEN
        ResultActions resultActions = mvc.perform(post("/compute")
                .contentType(MediaType.APPLICATION_JSON)
                .content(jsonObjectMapper.writeValueAsString(request)));

        //THEN
        resultActions
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.performanceResult.motorDescription", is("L1672")))
                .andExpect(jsonPath("$.performanceResult.optimalDesign", is(true)))
                .andExpect(jsonPath("$.performanceResult.convergenceCrossSectionDiameter", is(57.61)))
                .andExpect(jsonPath("$.performanceResult.divergenceCrossSectionDiameter", closeTo(36.6355, 0.001d)))

                .andExpect(jsonPath("$.performanceResult.maxThrust", is("2060.35")))
                .andExpect(jsonPath("$.performanceResult.totalImpulse", is("3603.07")))
                .andExpect(jsonPath("$.performanceResult.specificImpulse", is("130.65")))
                .andExpect(jsonPath("$.performanceResult.maxPressure", is("59.36")))
                .andExpect(jsonPath("$.performanceResult.thrustTime", is("2.15")))
                .andExpect(jsonPath("$.performanceResult.nozzleExitDiameter", is("54.03")))
                .andExpect(jsonPath("$.performanceResult.exitSpeedInitial", is("3.07")))
                .andExpect(jsonPath("$.performanceResult.averagePressure", is("49.06")))
                .andExpect(jsonPath("$.performanceResult.optimalNozzleExpansionRatio", is("9.65")))
                .andExpect(jsonPath("$.performanceResult.lowKNCorrection", is(false)))

                .andExpect(jsonPath("$.motorParameters", hasSize(883)))

                .andExpect(jsonPath("$.motorParameters[400].x", is(closeTo(1.0343, 0.01d))))
                .andExpect(jsonPath("$.motorParameters[400].y", is(closeTo(2058.5999, 0.0001d))))
                .andExpect(jsonPath("$.motorParameters[400].p", is(closeTo(59.3117, 0.0001d))))
                .andExpect(jsonPath("$.motorParameters[400].m", is(closeTo(1.584, 0.0001d))));
    }



    @Test
    void shouldSendErrorIfBurnRateDataAreOverlaping() throws Exception {
        // GIVEN
        HollowComputationRequest request = getDefaultRequest();

        // metric conversion of the former imperial data (14.63, 113, 110 and 373 psi)
        CustomPropellantRequest customPropellant = new CustomPropellantRequest();
        customPropellant.setBurnRateDataSet(Sets.newHashSet(
                //data taken from SRM_2014
                new BurnRatePressureData(burnRateCoefficientFromImperial(0.0160236, 0.6193000), 0.6193000, 0.10087385, 0.779135),
                new BurnRatePressureData(burnRateCoefficientFromImperial(0.3105118, -0.0087000), -0.0087000, 0.75845, 2.571835)
        ));
        customPropellant.setDensity(KNDX.getIdealMassDensity());
        customPropellant.setChamberTemperature(KNDX.getChamberTemperature());
        customPropellant.setK(KNDX.getK());
        customPropellant.setK2ph(KNDX.getK2Ph());
        customPropellant.setMolarMass(KNDX.getEffectiveMolecularWeight());
        request.setPropellantId(CUSTOM_PROPELLANT);
        request.setCustomPropellant(customPropellant);

        // WHEN
        ResultActions resultActions = mvc.perform(post("/compute")
                .contentType(MediaType.APPLICATION_JSON)
                .content(jsonObjectMapper.writeValueAsString(request)));

        //THEN
        resultActions
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message", is("METEOR can't run this computation due to the following error:")))
                .andExpect(jsonPath("$.detail", is(
                        "Your burn rate data are invalid. " +
                                "Overlapping ranges: range [0.10087385..0.779135) overlaps with entry [0.75845..2.571835)")));
    }

    @Test
    void shouldSendErrorWhenPressureIsOutOfBound() throws Exception {
        // GIVEN
        HollowComputationRequest request = getDefaultRequest();

        // metric conversion of the former imperial data (15, 113 and 373 psi)
        CustomPropellantRequest customPropellant = new CustomPropellantRequest();
        customPropellant.setBurnRateDataSet(Sets.newHashSet(
                new BurnRatePressureData(burnRateCoefficientFromImperial(0.0160236, 0.6193000), 0.6193000, 0.103425, 0.779135),
                new BurnRatePressureData(burnRateCoefficientFromImperial(0.3105118, -0.0087000), -0.0087000, 0.779135, 2.571835)
        ));
        customPropellant.setDensity(KNDX.getIdealMassDensity());
        customPropellant.setChamberTemperature(KNDX.getChamberTemperature());
        customPropellant.setK(KNDX.getK());
        customPropellant.setK2ph(KNDX.getK2Ph());
        customPropellant.setMolarMass(KNDX.getEffectiveMolecularWeight());
        request.setPropellantId(CUSTOM_PROPELLANT);
        request.setCustomPropellant(customPropellant);

        // WHEN
        ResultActions resultActions = mvc.perform(post("/compute")
                .contentType(MediaType.APPLICATION_JSON)
                .content(jsonObjectMapper.writeValueAsString(request)));

        //THEN
        resultActions
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message", is("METEOR can't run this computation due to the following error:")))
                .andExpect(jsonPath("$.detail", is(
                        "Your custom propellant has no burn rate coefficient for this pressure (0.101 MPa). " +
                                "The pressure should be in the range you defined [0.103425..2.571835)")));
    }

    /**
     * Burn rate coefficient in mm/s/MPa^n from in/s/psi^n (former imperial conversion of METEOR).
     */
    private static double burnRateCoefficientFromImperial(double burnRateCoefficient, double pressureExponent) {
        return burnRateCoefficient * 25.4 * Math.pow(1000000d / 6895d, pressureExponent);
    }

    @Test
    void shouldReturnErrorOnWrongMotorDesing() throws Exception {

        // GIVEN
        HollowComputationRequest invalidMotorDesignRequest = new HollowComputationRequest();
        invalidMotorDesignRequest.setThroatDiameter(17.39);
        invalidMotorDesignRequest.setOuterDiameter(69);
        invalidMotorDesignRequest.setCoreDiameter(20);
        invalidMotorDesignRequest.setSegmentLength(115);
        invalidMotorDesignRequest.setNumberOfSegment(4);
        invalidMotorDesignRequest.setOuterSurface(INHIBITED);
        invalidMotorDesignRequest.setEndsSurface(EXPOSED);
        invalidMotorDesignRequest.setCoreSurface(EXPOSED);
        invalidMotorDesignRequest.setPropellantId(KNDX.name());
        invalidMotorDesignRequest.setChamberInnerDiameter(75);
        invalidMotorDesignRequest.setChamberLength(47);
        invalidMotorDesignRequest.setExtraConfig(getDefaultExtraConfiguration());

        // WHEN
        ResultActions resultActions = mvc.perform(post("/compute")
                .contentType(MediaType.APPLICATION_JSON)
                .content(jsonObjectMapper.writeValueAsString(invalidMotorDesignRequest)));

        //THEN
        resultActions
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message", is("Combustion chamber length should be >= than Grain total length")))
                .andExpect(jsonPath("$.detail", is(emptyOrNullString())));
    }

    @Test
    void shouldReturnErrorWheCoreDiamIsLowerThanThroat() throws Exception {

        // GIVEN
        HollowComputationRequest invalidMotorDesignRequest = new HollowComputationRequest();
        invalidMotorDesignRequest.setThroatDiameter(17.39);
        invalidMotorDesignRequest.setOuterDiameter(69);
        invalidMotorDesignRequest.setCoreDiameter(15);
        invalidMotorDesignRequest.setSegmentLength(115);
        invalidMotorDesignRequest.setNumberOfSegment(4);
        invalidMotorDesignRequest.setOuterSurface(INHIBITED);
        invalidMotorDesignRequest.setEndsSurface(EXPOSED);
        invalidMotorDesignRequest.setCoreSurface(EXPOSED);
        invalidMotorDesignRequest.setPropellantId(KNDX.name());
        invalidMotorDesignRequest.setChamberInnerDiameter(75);
        invalidMotorDesignRequest.setChamberLength(475);
        invalidMotorDesignRequest.setExtraConfig(getDefaultExtraConfiguration());

        // WHEN
        ResultActions resultActions = mvc.perform(post("/compute")
                .contentType(MediaType.APPLICATION_JSON)
                .content(jsonObjectMapper.writeValueAsString(invalidMotorDesignRequest)));

        //THEN
        resultActions
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message", is("Throat diameter should be <= than grain core diameter")))
                .andExpect(jsonPath("$.detail", is(emptyOrNullString())));
    }

    @Test
    void shouldReturnErrorWhenComputationFailed() throws Exception {

        // GIVEN
        HollowComputationRequest request = new HollowComputationRequest();
        request.setThroatDiameter(100);
        request.setOuterDiameter(300);
        request.setCoreDiameter(150);
        request.setSegmentLength(1000);
        request.setNumberOfSegment(15);
        request.setOuterSurface(INHIBITED);
        request.setEndsSurface(INHIBITED);
        request.setCoreSurface(EXPOSED);
        request.setPropellantId(KNSU.name());
        request.setChamberInnerDiameter(400);
        request.setChamberLength(20000);
        request.setExtraConfig(getDefaultExtraConfiguration());

        // WHEN
        ResultActions resultActions = mvc.perform(post("/compute")
                .contentType(MediaType.APPLICATION_JSON)
                .content(jsonObjectMapper.writeValueAsString(request)));

        //THEN
        resultActions
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message", is("METEOR can't run this computation due to the following error:")))
                .andExpect(jsonPath("$.detail", is("Combustion chamber parameters are out of max range.")));
    }

}
