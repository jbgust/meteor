package com.rocketmotordesign.rocket.controller;

import com.rocketmotordesign.controler.response.ErrorMessage;
import com.rocketmotordesign.security.BetaTesterOnly;
import com.rocketmotordesign.rocket.request.RocketComputationRequest;
import com.rocketmotordesign.rocket.response.RocketComputationResponse;
import com.rocketmotordesign.rocket.service.InvalidRocketDesignException;
import com.rocketmotordesign.rocket.service.RocketService;
import com.rocketmotordesign.rocket.service.RocketStatistics;
import com.rocketmotordesign.security.models.User;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@BetaTesterOnly
@RequestMapping("rocket")
public class RocketController {

    private static final Logger LOGGER = LoggerFactory.getLogger(RocketController.class);
    private static final String COMPUTATION_ERROR = "METEOR can't run this rocket computation due to the following error:";

    private final RocketService rocketService;

    public RocketController(RocketService rocketService) {
        this.rocketService = rocketService;
    }

    @PostMapping("compute")
    public ResponseEntity<?> compute(@RequestBody RocketComputationRequest request) {
        try {
            RocketComputationResponse response = rocketService.compute(request);
            RocketStatistics.log(request, response, getUserId());
            return ResponseEntity.ok(response);
        } catch (InvalidRocketDesignException e) {
            LOGGER.warn("METEOR[ROCKET|INVALID] {}", e.getMessage());
            return ResponseEntity.badRequest().body(new ErrorMessage(COMPUTATION_ERROR, e.getMessage()));
        } catch (Exception e) {
            LOGGER.error("Unknown rocket computation error with request : " + request, e);
            return ResponseEntity.badRequest().body(new ErrorMessage("Rocket computation failed due to unknown error, please contact us."));
        }
    }

    private String getUserId() {
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return principal instanceof User user ? user.getId().toString() : principal.toString();
    }
}
