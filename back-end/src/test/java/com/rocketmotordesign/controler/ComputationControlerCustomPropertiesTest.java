package com.rocketmotordesign.controler;

import com.rocketmotordesign.api.MeteorConfig;
import com.rocketmotordesign.utils.MockApi;
import com.rocketmotordesign.utils.MockApi.ResultActions;
import com.rocketmotordesign.utils.MockApi.MediaType;
import com.rocketmotordesign.utils.MockApi.HttpHeaders;
import static com.rocketmotordesign.utils.MockApi.*;

import tools.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;

import static com.rocketmotordesign.utils.TestHelper.getDefaultRequest;
import static com.rocketmotordesign.utils.TestHelper.getDefaultStarGrainRequest;
import static org.hamcrest.Matchers.*;

public class ComputationControlerCustomPropertiesTest extends LegacySRMPropellant {

    private final MockApi mvc = new MockApi(new MeteorConfig(4, 200, 200, 512 * 1024));

    @Test
    void shoulReduceResultSize() throws Exception {
        // GIVEN
        String request = new ObjectMapper().writeValueAsString(getDefaultRequest());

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
                .andExpect(jsonPath("$.performanceResult.divergenceCrossSectionDiameter", is(closeTo(36.6355, 0.0001d))))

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

                .andExpect(jsonPath("$.motorParameters", hasSize(221)));
    }

    @Test
    void shouldRunStarGrainComputationEvenIfOldStarEnableFlagIsFalse() throws Exception {
        // GIVEN : computation.star.enable=false (see @TestPropertySource), this flag has been removed
        // and must not disable the star grain anymore (it may still be set in old configurations)
        String request = new ObjectMapper().writeValueAsString(getDefaultStarGrainRequest());

        // WHEN
        ResultActions resultActions = mvc.perform(post("/compute/star")
                .contentType(MediaType.APPLICATION_JSON)
                .content(request));

        //THEN
        resultActions
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.performanceResult", notNullValue()))
                .andExpect(jsonPath("$.motorParameters", not(empty())));
    }


}
