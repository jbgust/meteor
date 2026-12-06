package com.rocketmotordesign.controler;

import com.github.jbgust.jsrm.application.exception.InvalidMotorDesignException;
import com.github.jbgust.jsrm.application.exception.JSRMException;
import com.github.jbgust.jsrm.application.exception.MotorClassificationOutOfBoundException;
import com.github.jbgust.jsrm.application.motor.propellant.PropellantType;
import com.github.jbgust.jsrm.application.motor.propellant.SolidPropellant;
import com.rocketmotordesign.controler.request.*;
import com.rocketmotordesign.controler.response.ComputationResponse;
import com.rocketmotordesign.controler.response.ErrorMessage;
import com.rocketmotordesign.security.models.User;
import com.rocketmotordesign.service.*;
import org.springframework.http.HttpStatus;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;
import java.util.function.Function;
import java.util.stream.Stream;

import static java.util.stream.Collectors.toMap;

@RestController()
@RequestMapping("compute")
public class ComputationController {

    private static final Logger LOGGER = LoggerFactory.getLogger(ComputationController.class);

    private final JSRMService jsrmService;
    private final MeasureUnitService measureUnitService;
    private final ResultService resultService;
    private final ComputationQueue computationQueue;

    public ComputationController(JSRMService jsrmService,
                                MeasureUnitService measureUnitService,
                                ResultService resultService,
                                ComputationQueue computationQueue) {
        this.jsrmService = jsrmService;
        this.measureUnitService = measureUnitService;
        this.resultService = resultService;
        this.computationQueue = computationQueue;
    }

    @PostMapping("finocyl")
    public ResponseEntity computeFinocyl(@RequestBody FinocylComputationRequest request) {
        return computeHeavyRequest(request);
    }

    @PostMapping("star")
    public ResponseEntity computeStar(@RequestBody StarGrainComputationRequest request) {
        return computeHeavyRequest(request);
    }

    @PostMapping("moonburner")
    public ResponseEntity computeMoonBurner(@RequestBody MoonBurnerGrainComputationRequest request) {
        return computeHeavyRequest(request);
    }

    @PostMapping("cslot")
    public ResponseEntity computeCSlot(@RequestBody CSlotGrainComputationRequest request) {
        return computeHeavyRequest(request);
    }

    @PostMapping("rodtube")
    public ResponseEntity computeRodTube(@RequestBody RodTubeGrainComputationRequest request) {
        return computeRequest(request, true);
    }

    @PostMapping("endburner")
    public ResponseEntity computeEndBurner(@RequestBody EndBurnerGrainComputationRequest request) {
        return computeHeavyRequest(request);
    }

    @PostMapping
    public ResponseEntity computeHollowCylinderGrain(@RequestBody HollowComputationRequest request) {
        return computeRequest(request, true);
    }

    /**
     * Shape grains are slow and use a lot of memory: they wait for their turn in the computation queue.
     */
    private ResponseEntity computeHeavyRequest(BasicComputationRequest request) {
        try {
            return computationQueue.run(() -> computeRequest(request, true));
        } catch (ServerBusyException e) {
            LOGGER.warn("METEOR[BUSY|{}] {}", request.getGrainType(), e.getMessage());
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(
                    new ErrorMessage("METEOR is busy, too many computations are running.",
                            "Please try again in a few moments."));
        }
    }

    private ResponseEntity computeRequest(BasicComputationRequest request, boolean enableSafeKn) {
        try {
            ComputationResponse response = toComputationResponse(request, jsrmService.runComputation(request));
            logSuccess(request, response);
            return ResponseEntity.ok(response);
        } catch (JSRMException e) {
            LOGGER.warn("METEOR[FAILED|{}]", e.getClass().getSimpleName());
            if (e instanceof InvalidMotorDesignException) {
                LOGGER.warn("InvalidMotorDesignException : {}", e.getMessage());
                LOGGER.debug("InvalidMotorDesignException suite : {}", e.getMessage());
                return ResponseEntity.badRequest().body(
                        new ErrorMessage(e.getMessage()));
            } else if (e.getCause() != null && e.getCause().getCause() instanceof CustomPropellantChamberPressureOutOfBoundException) {
                LOGGER.warn("CustomPropellantChamberPressureOutOfBoundException : " + request.toString(), e);
                return ResponseEntity.badRequest().body(
                        new ErrorMessage("METEOR can't run this computation due to the following error:", e.getCause().getCause().getMessage()));
            } else if (e.getCause() != null && e.getCause() instanceof MotorClassificationOutOfBoundException) {
                LOGGER.warn("MotorClassificationOutOfBoundException : " + request.toString(), e);
                return ResponseEntity.badRequest().body(
                        new ErrorMessage("METEOR can't run this computation due to the following error:", e.getCause().getMessage()));
            } else if (enableSafeKn){
                LOGGER.warn("Computation failed, retry with low KN");
                LOGGER.warn("Computation failed request {} : {}", request.hashCode(), request.toString());
                return retryWithSafeKN(request);
            } else {
                LOGGER.warn("Computation failed, safe KN retry NOT ALLOWED");
                return ResponseEntity.badRequest().body(
                        new ErrorMessage("METEOR can't run this computation due to the following error:",
                                "This often occurs when the pressure is too low on combustion chamber. Try to increase your KN and/or decrease the throat diameter to reach a sufficient pressure."));
            }
        } catch (BurnRateDataException e) {
            return ResponseEntity.badRequest().body(
                    new ErrorMessage("METEOR can't run this computation due to the following error:", "Your burn rate data are invalid. " + e.getMessage()));
        } catch (UnauthorizedValueException e) {
            return ResponseEntity.badRequest().body(
                    new ErrorMessage("METEOR can't run this computation due to the following error:",
                            e.getMessage()));
        } catch (Exception e) {
            LOGGER.error("Unknown computation error with request : " + request.toString(), e);
            return ResponseEntity.badRequest().body(
                    new ErrorMessage("Computation failed due to unknown error, please contact us."));
        }
    }

    private void logSuccess(BasicComputationRequest request, ComputationResponse response) {
        LOGGER.info("METEOR[REQUEST|{}]", request.hashCode());

        LOGGER.info("METEOR[GRAIN|{}]", request.getGrainType());
        LOGGER.info("METEOR[CLIENT-ID|{}]", getUserId());
        LOGGER.info("METEOR[UNITS|{}]", request.getMeasureUnit());
        Map<String, SolidPropellant> propellants = Stream.of(PropellantType.values())
                .collect(toMap(Enum::name, Function.identity()));
        LOGGER.info("METEOR[PROPELLANT|{}]", propellants.containsKey(request.getPropellantId()) ? request.getPropellantId() : "CUSTOM");
        LOGGER.info("METEOR[MOTORCLASS|{}]", response.getPerformanceResult().getMotorDescription().substring(0, 1));
    }

    private String getUserId() {
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();

        if (principal instanceof User) {
            return ((User)principal).getId().toString();
        } else {
            return principal.toString();
        }
    }

    private ResponseEntity retryWithSafeKN(BasicComputationRequest request) {
        try {
            LOGGER.warn("METEOR[safeKN]");
            ComputationResponse response = toComputationResponse(request, jsrmService.runComputation(request, true));
            logSuccess(request, response);
            return ResponseEntity.ok(response);
        } catch (JSRMException e) {
            LOGGER.warn("METEOR[FAILED|{}]", e.getClass().getSimpleName());
            if (e.getCause() != null && e.getCause().getCause() instanceof CustomPropellantChamberPressureOutOfBoundException) {
                LOGGER.warn("CustomPropellantChamberPressureOutOfBoundException : " + request.toString(), e);
                return ResponseEntity.badRequest().body(
                        new ErrorMessage("METEOR can't run this computation due to the following error:", e.getCause().getCause().getMessage()));
            } else if (e.getCause() != null && e.getCause() instanceof MotorClassificationOutOfBoundException) {
                LOGGER.warn("MotorClassificationOutOfBoundException : " + request.toString(), e);
                return ResponseEntity.badRequest().body(
                        new ErrorMessage("METEOR can't run this computation due to the following error:", e.getCause().getMessage()));
            } else {
                LOGGER.warn("Computation failed : CAUSE : {}", e.getCause().getMessage());
                return ResponseEntity.badRequest().body(
                        new ErrorMessage("METEOR can't run this computation due to the following error:",
                                "This often occurs when the pressure is too low on combustion chamber. Try to increase your KN and/or decrease the throat diameter to reach a sufficient pressure."));
            }
        } catch (Exception e) {
            LOGGER.error("Unknown computation error with request : " + request.toString(), e);
            return ResponseEntity.badRequest().body(
                    new ErrorMessage("Computation failed due to unknown error, please contact us."));
        }
    }

    private ComputationResponse toComputationResponse(BasicComputationRequest request, SimulationResult simulationResult) {
        MeasureUnit userUnits = request.getMeasureUnit();
        return new ComputationResponse(
                measureUnitService.toPerformanceResult(simulationResult.getResult(), request.getExtraConfig().isOptimalNozzleDesign(), userUnits),
                resultService.reduceGraphResults(simulationResult, userUnits, request));
    }

}
