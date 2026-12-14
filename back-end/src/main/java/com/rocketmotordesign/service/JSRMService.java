package com.rocketmotordesign.service;

import com.github.jbgust.jsrm.application.JSRMConfig;
import com.github.jbgust.jsrm.application.JSRMSimulation;
import com.github.jbgust.jsrm.application.exception.SimulationFailedException;
import com.github.jbgust.jsrm.application.motor.SolidRocketMotor;
import com.github.jbgust.jsrm.application.result.JSRMResult;
import com.rocketmotordesign.controler.request.BasicComputationRequest;

public class JSRMService {

    static final double MAX_CHAMBER_LENGTH_IN_MILLIMETER = 1200;
    static final double MAX_CHAMBER_DIAMETER_IN_MILLIMETER = 500;

    private final JSRMMapper jsrmMapper;
    private final ConfigRestricterService configRestricterService;
    private final long maxSafeCorrection;

    public JSRMService(JSRMMapper jsrmMapper, ConfigRestricterService configRestricterService, long maxSafeCorrection) {
        this.jsrmMapper = jsrmMapper;
        this.configRestricterService = configRestricterService;
        this.maxSafeCorrection = maxSafeCorrection;
    }

    public SimulationResult runComputation(BasicComputationRequest request) throws UnauthorizedValueException {
        return runComputation(request, false);
    }

    public SimulationResult runComputation(BasicComputationRequest request, boolean safeKnRun) throws UnauthorizedValueException {
        configRestricterService.applyRestriction(request);

        JSRMConfig customConfig = jsrmMapper.toJSRMConfig(request.getExtraConfig(), safeKnRun);
        SolidRocketMotor solidRocketMotor = jsrmMapper.toSolidRocketMotor(request);

        if (solidRocketMotor.getCombustionChamber().getChamberLengthInMillimeter() > MAX_CHAMBER_LENGTH_IN_MILLIMETER ||
                solidRocketMotor.getCombustionChamber().getChamberInnerDiameterInMillimeter() > MAX_CHAMBER_DIAMETER_IN_MILLIMETER) {
            throw new UnauthorizedValueException("Combustion chamber parameters are out of max range.");
        }

        JSRMResult jsrmResult = new JSRMSimulation(solidRocketMotor).run(customConfig);
        if (jsrmResult.getNumberOfKNCorrection() > maxSafeCorrection) {
            throw new SimulationFailedException(new Exception("Safe correction exceeded"));
        }
        return new SimulationResult(jsrmResult, customConfig);
    }
}
