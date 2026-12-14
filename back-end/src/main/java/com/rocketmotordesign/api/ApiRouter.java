package com.rocketmotordesign.api;

import com.rocketmotordesign.controler.ComputationController;
import com.rocketmotordesign.controler.ExportController;
import com.rocketmotordesign.controler.request.BasicComputationRequest;
import com.rocketmotordesign.controler.request.ExportRASPRequest;
import com.rocketmotordesign.controler.response.ErrorMessage;
import com.rocketmotordesign.rocket.controller.RocketController;
import com.rocketmotordesign.rocket.request.RocketComputationRequest;
import com.rocketmotordesign.rocket.service.FlightSimulator;
import com.rocketmotordesign.rocket.service.RocketService;
import com.rocketmotordesign.rocket.service.StabilityCalculator;
import com.rocketmotordesign.service.ConfigRestricterService;
import com.rocketmotordesign.service.JSRMMapper;
import com.rocketmotordesign.service.JSRMService;
import com.rocketmotordesign.service.ResultService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.DeserializationFeature;
import tools.jackson.databind.json.JsonMapper;

import java.nio.charset.StandardCharsets;
import java.util.Map;
import java.util.Set;

/**
 * Routes of the METEOR API (public, no authentication, no database). Every route is under /api.
 * Independent of AWS: the Lambda handler and the local development server both use it.
 */
public class ApiRouter {

    private static final Logger LOGGER = LoggerFactory.getLogger(ApiRouter.class);
    private static final String PREFIX = "/api";
    private static final Set<String> COMPUTATION_PATHS = Set.of(
            "/compute", "/compute/finocyl", "/compute/star", "/compute/moonburner",
            "/compute/cslot", "/compute/rodtube", "/compute/endburner");

    private final JsonMapper jsonMapper;
    private final int maxRequestBodyBytes;
    private final ComputationController computationController;
    private final ExportController exportController;
    private final RocketController rocketController;

    public ApiRouter(MeteorConfig config) {
        // the client sends the whole motor form (name, description...): unknown properties are ignored
        this.jsonMapper = JsonMapper.builder()
                .disable(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES)
                .build();
        this.maxRequestBodyBytes = config.maxRequestBodyBytes();

        JSRMMapper jsrmMapper = new JSRMMapper();
        ConfigRestricterService configRestricterService = new ConfigRestricterService(config.finocylLimitSize());
        JSRMService jsrmService = new JSRMService(jsrmMapper, configRestricterService, config.maxSafeCorrection());
        ResultService resultService = new ResultService(config.responseLimitSize(), jsrmMapper);
        this.computationController = new ComputationController(jsrmService, jsrmMapper, resultService);
        this.exportController = new ExportController(jsrmService, resultService);
        this.rocketController = new RocketController(new RocketService(new StabilityCalculator(), new FlightSimulator()));
    }

    public ApiResponse handle(String method, String path, String body) {
        String route = path != null && path.startsWith(PREFIX + "/") ? path.substring(PREFIX.length()) : null;
        if (route == null) {
            return ApiResponse.status(404, new ErrorMessage("Not found"));
        }
        if ("GET".equals(method) && "/health".equals(route)) {
            return ApiResponse.ok(Map.of("status", "UP"));
        }
        if (!"POST".equals(method)) {
            return ApiResponse.status(405, new ErrorMessage("Method not allowed"));
        }
        if (body == null || body.isBlank()) {
            return ApiResponse.badRequest(new ErrorMessage("Request body is required"));
        }
        if (body.getBytes(StandardCharsets.UTF_8).length > maxRequestBodyBytes) {
            return ApiResponse.status(413, new ErrorMessage("Request body is too large"));
        }
        try {
            if (COMPUTATION_PATHS.contains(route)) {
                return computationController.compute(jsonMapper.readValue(body, BasicComputationRequest.class));
            }
            return switch (route) {
                case "/export/rasp" -> exportController.exportRASP(jsonMapper.readValue(body, ExportRASPRequest.class));
                case "/rocket/compute" -> rocketController.compute(jsonMapper.readValue(body, RocketComputationRequest.class));
                default -> ApiResponse.status(404, new ErrorMessage("Not found"));
            };
        } catch (JacksonException e) {
            LOGGER.warn("Invalid request on {} : {}", route, e.getOriginalMessage());
            return ApiResponse.badRequest(new ErrorMessage("Invalid request"));
        }
    }

    /**
     * @return the body of the response: JSON, or the text itself for text/plain
     */
    public String serialize(ApiResponse response) {
        if (response.body() == null) {
            return "";
        }
        return response.body() instanceof String text && !ApiResponse.JSON.equals(response.contentType())
                ? text
                : jsonMapper.writeValueAsString(response.body());
    }
}
