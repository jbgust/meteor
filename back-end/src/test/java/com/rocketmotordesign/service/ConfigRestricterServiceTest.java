package com.rocketmotordesign.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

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

    @Test
    void doitRefuserUnStarGrainAvecTropDeBranches() {
        StarGrainComputationRequest request = TestHelper.getDefaultStarGrainRequest();
        request.setPointCount(13);

        assertThatThrownBy(() -> configRestricterService.applyRestriction(request))
                .isInstanceOf(UnauthorizedValueException.class)
                .hasMessage("A star grain can't have more than 12 branches.");
    }

    @Test
    void doitRefuserUnFinocylAvecTropDAilettes() {
        FinocylComputationRequest request = TestHelper.getDefaultFinocylRequest();
        request.setFinCount(13);

        assertThatThrownBy(() -> configRestricterService.applyRestriction(request))
                .isInstanceOf(UnauthorizedValueException.class)
                .hasMessage("A finocyl grain can't have more than 12 fins.");
    }

    @Test
    void doitRefuserTropDeLignesDeCalcul() {
        StarGrainComputationRequest request = TestHelper.getDefaultStarGrainRequest();
        request.getExtraConfig().setNumberOfCalculationLine(1001);

        assertThatThrownBy(() -> configRestricterService.applyRestriction(request))
                .isInstanceOf(UnauthorizedValueException.class)
                .hasMessage("The number of calculation lines should be between 1 and 1000.");
    }

    @Test
    void doitRefuserUnNombreDeLignesDeCalculNul() {
        BasicComputationRequest request = TestHelper.getDefaultFinocylRequest();
        request.getExtraConfig().setNumberOfCalculationLine(0);

        assertThatThrownBy(() -> configRestricterService.applyRestriction(request))
                .isInstanceOf(UnauthorizedValueException.class);
    }

    @Test
    void doitAccepterLeMaximumDeLignesDeCalcul() throws UnauthorizedValueException {
        BasicComputationRequest request = TestHelper.getDefaultFinocylRequest();
        request.getExtraConfig().setNumberOfCalculationLine(1000);

        configRestricterService.applyRestriction(request);

        assertThat(request.getExtraConfig().getNumberOfCalculationLine()).isEqualTo(1000);
    }

    @Test
    void doitUtiliserLesLimitesConfigurees() {
        ConfigRestricterService restricter = new ConfigRestricterService(2, 300, 6, 8);
        StarGrainComputationRequest star = TestHelper.getDefaultStarGrainRequest();
        star.setPointCount(7);
        FinocylComputationRequest finocyl = TestHelper.getDefaultFinocylRequest();
        finocyl.getExtraConfig().setNumberOfCalculationLine(301);

        assertThatThrownBy(() -> restricter.applyRestriction(star)).hasMessageContaining("6 branches");
        assertThatThrownBy(() -> restricter.applyRestriction(finocyl)).hasMessageContaining("1 and 300");
    }
}
