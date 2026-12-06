package com.rocketmotordesign.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.rocketmotordesign.controler.request.BasicComputationRequest;
import com.rocketmotordesign.controler.request.FinocylComputationRequest;

@Service
public class ConfigRestricterService {

    private final Integer finocylLimit;

    public ConfigRestricterService(
            @Value("${computation.finocyl.limit.size:400}") Integer finocylLimit) {
        this.finocylLimit = finocylLimit;
    }

    public void applyRestriction(BasicComputationRequest request) throws UnauthorizedValueException {
        if(request instanceof FinocylComputationRequest) {
            if(request.getExtraConfig().getNumberOfCalculationLine() == null){
                request.getExtraConfig().setNumberOfCalculationLine(finocylLimit);
            }
        }
    }
}
