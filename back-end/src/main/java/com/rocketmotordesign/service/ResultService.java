package com.rocketmotordesign.service;

import com.rocketmotordesign.controler.request.BasicComputationRequest;
import com.rocketmotordesign.controler.response.GraphResult;

import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;

public class ResultService {

    private final int moduloLimitSize;
    private final JSRMMapper jsrmMapper;

    /**
     * @param moduloLimitSize only one point out of moduloLimitSize is sent to the client (lighter responses)
     */
    public ResultService(int moduloLimitSize, JSRMMapper jsrmMapper) {
        this.moduloLimitSize = moduloLimitSize;
        this.jsrmMapper = jsrmMapper;
    }

    public List<GraphResult> reduceGraphResults(SimulationResult result, BasicComputationRequest request) {
        boolean allResults = request.getExtraConfig().getNumberOfCalculationLine() != null;
        AtomicInteger i = new AtomicInteger();
        return result.getMotorParameters(request.isRemovePostBurnResult()).stream()
                .filter(thrustResult -> allResults || (moduloLimitSize == 1 || i.getAndIncrement() % moduloLimitSize == 0))
                .map(jsrmMapper::toGraphResult)
                .toList();
    }
}
