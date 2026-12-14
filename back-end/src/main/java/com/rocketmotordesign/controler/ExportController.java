package com.rocketmotordesign.controler;

import com.rocketmotordesign.api.ApiResponse;
import com.rocketmotordesign.controler.request.ExportRASPRequest;
import com.rocketmotordesign.controler.response.ErrorMessage;
import com.rocketmotordesign.service.JSRMService;
import com.rocketmotordesign.service.ResultService;
import com.rocketmotordesign.service.SimulationResult;
import com.rocketmotordesign.service.UnauthorizedValueException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.Map;

import static com.rocketmotordesign.controler.response.GraphResult.toFrontendPrecision;
import static com.rocketmotordesign.controler.response.PerformanceResult.format;

/**
 * Export of the thrust curve in the RASP format (.eng), for the flight simulators.
 * Motor diameter and length in mm, motor weight in kg.
 */
public class ExportController {

    private static final Logger LOGGER = LoggerFactory.getLogger(ExportController.class);
    private static final int MAX_FILE_NAME_LENGTH = 100;

    private final JSRMService jsrmService;
    private final ResultService resultService;

    public ExportController(JSRMService jsrmService, ResultService resultService) {
        this.jsrmService = jsrmService;
        this.resultService = resultService;
    }

    public ApiResponse exportRASP(ExportRASPRequest request) {
        try {
            SimulationResult jsrmResult = jsrmService.runComputation(request.getComputationRequest(), request.isSafeKN());
            StringBuilder response = new StringBuilder();
            String motorClass = jsrmResult.getResult().getMotorClassification() + String.valueOf(jsrmResult.getResult().getAverageThrustInNewton());
            response
                    .append(motorClass).append(" ")
                    .append(format(request.getMotorDiameter(), "%.1f")).append(" ")
                    .append(format(request.getMotorLength(), "%.1f")).append(" ")
                    .append(raspToken(request.getDelay())).append(" ")
                    .append(format(jsrmResult.getResult().getGrainMassInKg(), "%.3f")).append(" ")
                    .append(format(request.getMotorWeight(), "%.3f")).append(" ")
                    .append("METEOR");

            resultService.reduceGraphResults(jsrmResult, request.getComputationRequest())
                    .forEach(motorParameters -> response
                            .append("\n    ")
                            .append(toFrontendPrecision(motorParameters.getX()))
                            .append(" ").append(toFrontendPrecision(motorParameters.getY())));

            LOGGER.info("METEOR[EXPORT]");
            String fileName = safeFileName("meteor_" + request.getProjectName() + "_" + motorClass + ".eng");
            return ApiResponse.text(response.toString(),
                    Map.of("Content-Disposition", "attachment;filename=" + fileName));
        } catch (UnauthorizedValueException e) {
            return ApiResponse.badRequest(new ErrorMessage("METEOR can't run this computation due to the following error:",
                    e.getMessage()));
        }
    }

    /**
     * The file name comes from the user: only letters, digits, dots, dashes and underscores (no header injection).
     */
    static String safeFileName(String fileName) {
        String safe = fileName.replaceAll("[^A-Za-z0-9._-]", "_");
        return safe.length() > MAX_FILE_NAME_LENGTH ? safe.substring(safe.length() - MAX_FILE_NAME_LENGTH) : safe;
    }

    /**
     * The delays are a single token of the RASP header (e.g. "6-10-P"): no spaces nor line breaks.
     */
    static String raspToken(String value) {
        if (value == null || value.isBlank()) {
            return "P";
        }
        String token = value.replaceAll("[^A-Za-z0-9.-]", "");
        return token.isEmpty() ? "P" : token.substring(0, Math.min(token.length(), 30));
    }
}
