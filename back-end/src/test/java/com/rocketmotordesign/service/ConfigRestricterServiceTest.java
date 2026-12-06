package com.rocketmotordesign.service;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import com.rocketmotordesign.controler.request.BasicComputationRequest;
import com.rocketmotordesign.controler.request.FinocylComputationRequest;
import com.rocketmotordesign.controler.request.StarGrainComputationRequest;
import com.rocketmotordesign.utils.TestHelper;

class ConfigRestricterServiceTest {

    private ConfigRestricterService configRestricterService;

    @BeforeEach
    void setUp() {
        configRestricterService = new ConfigRestricterService(2);
    }

    @Test
    void doitLimiterLeNombreDeResultatPourFinocyl() throws UnauthorizedValueException {
        BasicComputationRequest request = TestHelper.getDefaultFinocylRequest();
        configRestricterService.applyRestriction(request);

        assertThat(request.getExtraConfig().getNumberOfCalculationLine()).isEqualTo(2);
    }

    @Test
    void neDoitPlusLimiterLeNombreDeResultatPourStar() throws UnauthorizedValueException {
        StarGrainComputationRequest request = TestHelper.getDefaultStarGrainRequest();
        configRestricterService.applyRestriction(request);

        assertThat(request.getExtraConfig().getNumberOfCalculationLine()).isNull();
    }

    @Test
    void neDoitPlusLimiterLeNombreBranchePourStar() throws UnauthorizedValueException {
        StarGrainComputationRequest request = TestHelper.getDefaultStarGrainRequest();
        request.setPointCount(12);

        configRestricterService.applyRestriction(request);

        assertThat(request.getPointCount()).isEqualTo(12);
    }
}