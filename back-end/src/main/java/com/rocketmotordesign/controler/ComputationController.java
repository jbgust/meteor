package com.rocketmotordesign.controler;

import com.github.jbgust.jsrm.application.exception.InvalidMotorDesignException;
import com.github.jbgust.jsrm.application.exception.JSRMException;
import com.github.jbgust.jsrm.application.exception.MotorClassificationOutOfBoundException;
import com.github.jbgust.jsrm.application.motor.propellant.PropellantType;
import com.rocketmotordesign.api.ApiResponse;
import com.rocketmotordesign.controler.request.BasicComputationRequest;
import com.rocketmotordesign.controler.response.ComputationResponse;
import com.rocketmotordesign.controler.response.ErrorMessage;
import com.rocketmotordesign.service.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/**
 * Motor computation, for every grain type (the grain type is in the request).
 */
public class ComputationController {

    private static final Logger LOGGER = LoggerFactory.getLogger(ComputationController.class);
    private static final String COMPUTATION_ERROR = "METEOR can't run this computation due to the following error:";
    private static final String LOW_PRESSURE_ERROR = "This often occurs when the pressure is too low on combustion chamber. Try to increase your KN and/or decrease the throat diameter to reach a sufficient pressure.";
    private static final Set<String> NATIVE_PROPELLANTS = Stream.of(PropellantType.values()).map(Enum::name).collect(Collectors.toSet());

    private final JSRMService jsrmService;
    private final JSRMMapper jsrmMapper;
    private final ResultService resultService;

    public ComputationController(JSRMService jsrmService, JSRMMapper jsrmMapper, ResultService resultService) {
        this.jsrmService = jsrmService;
        this.jsrmMapper = jsrmMapper;
        this.resultService = resultService;
    }

    public ApiResponse compute(BasicComputationRequest request) {
        try {
            return success(request, jsrmService.runComputation(request));
        } catch (JSRMException e) {
            LOGGER.warn("METEOR[FAILED|{}]", e.getClass().getSimpleName());
            if (e instanceof InvalidMotorDesignException) {
                LOGGER.warn("InvalidMotorDesignException : {}", e.getMessage());
                return ApiResponse.badRequest(new ErrorMessage(e.getMessage()));
            }
            ApiResponse knownError = knownComputationError(e);
            if (knownError != null) {
                return knownError;
            }
            LOGGER.warn("Computation failed, retry with low KN");
            return retryWithSafeKN(request);
        } catch (BurnRateDataException e) {
            return ApiResponse.badRequest(new ErrorMessage(COMPUTATION_ERROR, "Your burn rate data are invalid. " + e.getMessage()));
        } catch (UnauthorizedValueException e) {
            return ApiResponse.badRequest(new ErrorMessage(COMPUTATION_ERROR, e.getMessage()));
        } catch (Exception e) {
            LOGGER.error("Unknown computation error with request : " + request, e);
            return ApiResponse.badRequest(new ErrorMessage("Computation failed due to unknown error, please contact us."));
        }
    }

    private ApiResponse retryWithSafeKN(BasicComputationRequest request) {
        try {
            LOGGER.warn("METEOR[safeKN]");
            return success(request, jsrmService.runComputation(request, true));
        } catch (JSRMException e) {
            LOGGER.warn("METEOR[FAILED|{}]", e.getClass().getSimpleName());
            ApiResponse knownError = knownComputationError(e);
            return knownError != null ? knownError : ApiResponse.badRequest(new ErrorMessage(COMPUTATION_ERROR, LOW_PRESSURE_ERROR));
        } catch (Exception e) {
            LOGGER.error("Unknown computation error with request : " + request, e);
            return ApiResponse.badRequest(new ErrorMessage("Computation failed due to unknown error, please contact us."));
        }
    }

    /**
     * @return the error of the custom propellant pressure range or of the motor class, null for the other errors
     */
    private static ApiResponse knownComputationError(JSRMException e) {
        if (e.getCause() != null && e.getCause().getCause() instanceof CustomPropellantChamberPressureOutOfBoundException) {
            LOGGER.warn("CustomPropellantChamberPressureOutOfBoundException", e);
            return ApiResponse.badRequest(new ErrorMessage(COMPUTATION_ERROR, e.getCause().getCause().getMessage()));
        }
        if (e.getCause() instanceof MotorClassificationOutOfBoundException) {
            LOGGER.warn("MotorClassificationOutOfBoundException", e);
            return ApiResponse.badRequest(new ErrorMessage(COMPUTATION_ERROR, e.getCause().getMessage()));
        }
        return null;
    }

    private ApiResponse success(BasicComputationRequest request, SimulationResult simulationResult) {
        ComputationResponse response = new ComputationResponse(
                jsrmMapper.toPerformanceResult(simulationResult.getResult(), request.getExtraConfig().isOptimalNozzleDesign()),
                resultService.reduceGraphResults(simulationResult, request));
        logSuccess(request, response);
        return ApiResponse.ok(response);
    }

    private static void logSuccess(BasicComputationRequest request, ComputationResponse response) {
        LOGGER.info("METEOR[GRAIN|{}]", request.getGrainType());
        LOGGER.info("METEOR[PROPELLANT|{}]", NATIVE_PROPELLANTS.contains(request.getPropellantId()) ? request.getPropellantId() : "CUSTOM");
        LOGGER.info("METEOR[MOTORCLASS|{}]", response.getPerformanceResult().getMotorDescription().substring(0, 1));
    }
}
