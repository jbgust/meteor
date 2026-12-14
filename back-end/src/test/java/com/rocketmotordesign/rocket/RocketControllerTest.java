package com.rocketmotordesign.rocket;

import com.rocketmotordesign.api.MeteorConfig;
import com.rocketmotordesign.utils.MockApi;
import com.rocketmotordesign.utils.MockApi.ResultActions;
import com.rocketmotordesign.utils.MockApi.MediaType;
import com.rocketmotordesign.utils.MockApi.HttpHeaders;
import static com.rocketmotordesign.utils.MockApi.*;

import com.rocketmotordesign.rocket.request.RocketComputationRequest;
import com.rocketmotordesign.rocket.request.RocketComputationRequest.FinSet;
import com.rocketmotordesign.rocket.request.RocketComputationRequest.Flight;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.ObjectMapper;

import static com.rocketmotordesign.rocket.RocketTestHelper.*;
import static org.hamcrest.Matchers.*;

public class RocketControllerTest {

    private final MockApi mvc = new MockApi();

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Test
    void shouldComputeRocketStabilityAndFlight() throws Exception {
        // WHEN
        ResultActions resultActions = compute(getDefaultRocket());

        // THEN
        resultActions
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.stability.totalLength", is(750.0)))
                .andExpect(jsonPath("$.stability.liftoffMassInGram", is(820.0)))
                .andExpect(jsonPath("$.stability.burnoutMassInGram", is(670.0)))
                .andExpect(jsonPath("$.stability.cp", closeTo(587.27, 0.01)))
                .andExpect(jsonPath("$.stability.liftoffCg", closeTo(482.05, 0.01)))
                .andExpect(jsonPath("$.stability.burnoutCg", closeTo(450.05, 0.01)))
                .andExpect(jsonPath("$.stability.stabilityMargin", closeTo(1.949, 0.001)))
                .andExpect(jsonPath("$.stability.burnoutStabilityMargin", closeTo(2.541, 0.001)))
                .andExpect(jsonPath("$.stability.status", is("STABLE")))

                .andExpect(jsonPath("$.flight.apogee", closeTo(828.8, 0.1)))
                .andExpect(jsonPath("$.flight.timeToApogee", closeTo(11.77, 0.01)))
                .andExpect(jsonPath("$.flight.maxVelocity", closeTo(180.86, 0.01)))
                .andExpect(jsonPath("$.flight.maxMach", closeTo(0.532, 0.001)))
                .andExpect(jsonPath("$.flight.maxAcceleration", closeTo(235.55, 0.01)))
                .andExpect(jsonPath("$.flight.railExitVelocity", closeTo(26.30, 0.01)))
                .andExpect(jsonPath("$.flight.burnoutTime", is(1.0)))
                .andExpect(jsonPath("$.flight.burnoutAltitude", closeTo(102.51, 0.01)))
                .andExpect(jsonPath("$.flight.optimalEjectionDelay", closeTo(10.77, 0.01)))
                .andExpect(jsonPath("$.flight.ejectionDelay", closeTo(10.77, 0.01)))
                .andExpect(jsonPath("$.flight.deploymentAltitude", closeTo(828.8, 0.1)))
                .andExpect(jsonPath("$.flight.groundHitVelocity", closeTo(6.08, 0.01)))
                .andExpect(jsonPath("$.flight.flightTime", closeTo(145.7, 0.1)))
                .andExpect(jsonPath("$.flight.trajectory", hasSize(500)))
                .andExpect(jsonPath("$.flight.trajectory[0].time", is(0.0)))
                .andExpect(jsonPath("$.warnings", empty()));
    }

    @Test
    void shouldReturnWarnings() throws Exception {
        // GIVEN
        RocketComputationRequest rocket = withFlight(
                withFins(getDefaultRocket(), new FinSet(3, 40, 20, 20, 20, 0, 10)),
                new Flight(1.5, 0, 0.5, null, 0.75, null));

        // WHEN
        ResultActions resultActions = compute(rocket);

        // THEN
        resultActions
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.stability.status", is("UNSTABLE")))
                .andExpect(jsonPath("$.flight.deploymentAltitude", nullValue()))
                .andExpect(jsonPath("$.warnings", contains("UNSTABLE", "NO_PARACHUTE", "HIGH_LANDING_VELOCITY")));
    }

    @Test
    void shouldReturnBadRequestWhenDesignIsInvalid() throws Exception {
        // GIVEN
        RocketComputationRequest rocket = withFins(getDefaultRocket(), new FinSet(2, 120, 60, 70, 60, 0, 60));

        // WHEN
        ResultActions resultActions = compute(rocket);

        // THEN
        resultActions
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message", is("METEOR can't run this rocket computation due to the following error:")))
                .andExpect(jsonPath("$.detail", is("Fin count should be between 3 and 8")));
    }




    private ResultActions compute(RocketComputationRequest rocket) throws Exception {
        return mvc.perform(post("/rocket/compute")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(rocket)));
    }
}
