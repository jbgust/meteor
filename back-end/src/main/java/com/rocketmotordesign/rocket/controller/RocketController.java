package com.rocketmotordesign.rocket.controller;

import com.rocketmotordesign.api.ApiResponse;
import com.rocketmotordesign.controler.response.ErrorMessage;
import com.rocketmotordesign.rocket.request.RocketComputationRequest;
import com.rocketmotordesign.rocket.response.RocketComputationResponse;
import com.rocketmotordesign.rocket.service.InvalidRocketDesignException;
import com.rocketmotordesign.rocket.service.RocketService;
import com.rocketmotordesign.rocket.service.RocketStatistics;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

public class RocketController {

    private static final Logger LOGGER = LoggerFactory.getLogger(RocketController.class);
    private static final String COMPUTATION_ERROR = "METEOR can't run this rocket computation due to the following error:";

    private final RocketService rocketService;

    public RocketController(RocketService rocketService) {
        this.rocketService = rocketService;
    }

    public ApiResponse compute(RocketComputationRequest request) {
        try {
            RocketComputationResponse response = rocketService.compute(request);
            RocketStatistics.log(request, response);
            return ApiResponse.ok(response);
        } catch (InvalidRocketDesignException e) {
            LOGGER.warn("METEOR[ROCKET|INVALID] {}", e.getMessage());
            return ApiResponse.badRequest(new ErrorMessage(COMPUTATION_ERROR, e.getMessage()));
        } catch (Exception e) {
            LOGGER.error("Unknown rocket computation error with request : " + request, e);
            return ApiResponse.badRequest(new ErrorMessage("Rocket computation failed due to unknown error, please contact us."));
        }
    }
}
