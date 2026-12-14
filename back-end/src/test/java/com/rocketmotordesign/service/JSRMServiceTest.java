package com.rocketmotordesign.service;

import com.github.jbgust.jsrm.application.result.JSRMResult;
import com.rocketmotordesign.controler.request.CustomPropellantRequest;
import com.rocketmotordesign.controler.request.HollowComputationRequest;
import org.junit.jupiter.api.Test;

import static com.rocketmotordesign.utils.TestHelper.CUSTOM_PROPELLANT;
import static com.rocketmotordesign.utils.TestHelper.getDefaultRequest;
import static org.assertj.core.api.Assertions.assertThat;

public class JSRMServiceTest {

    private final JSRMMapper jsrmMapper = new JSRMMapper();
    private final JSRMService jsrmService = new JSRMService(jsrmMapper, new ConfigRestricterService(200), 200);

    @Test
    void shouldUseCustomPropellantViper() throws UnauthorizedValueException {
        // GIVEN: Viper propellant, metric conversion of the former imperial data
        // (c* 5468.4 ft/s, a 0.0174 in/s/psi^n, density 0.06 lb/in3)
        CustomPropellantRequest customPropellant = new CustomPropellantRequest();
        customPropellant.setCstar(5468.4 * 0.3048);
        customPropellant.setBurnRateCoefficient(0.0174 * 25.4 * Math.pow(1000000d / 6895d, 0.4285));
        customPropellant.setPressureExponent(0.4285);
        customPropellant.setDensity(0.06 * 453.6 / Math.pow(2.54, 3));
        customPropellant.setK(1.2768);
        customPropellant.setMolarMass(45.0);

        HollowComputationRequest defaultRequest = getDefaultRequest();
        defaultRequest.setPropellantId(CUSTOM_PROPELLANT);
        defaultRequest.setCustomPropellant(customPropellant);
        defaultRequest.getExtraConfig().setNozzleExpansionRatio(8.0);
        defaultRequest.getExtraConfig().setNozzleEfficiency(0.85);
        defaultRequest.getExtraConfig().setOptimalNozzleDesign(false);
        defaultRequest.getExtraConfig().setCombustionEfficiencyRatio(1);
        defaultRequest.getExtraConfig().setDensityRatio(1);

        JSRMResult jsrmResult = jsrmService.runComputation(defaultRequest).getResult();
        assertThat(100*1878/jsrmResult.getAverageThrustInNewton())
                .describedAs("At least 98% matching burnsim result for viper propellant")
                .isGreaterThanOrEqualTo(98);
    }

    @Test
    void shouldRejectTooLargeCombustionChamber() {
        HollowComputationRequest request = getDefaultRequest();
        request.setChamberLength(1201);

        org.assertj.core.api.Assertions.assertThatThrownBy(() -> jsrmService.runComputation(request))
                .isInstanceOf(UnauthorizedValueException.class)
                .hasMessage("Combustion chamber parameters are out of max range.");
    }

    @Test
    void shouldRejectUnknownPropellantWithoutCustomPropellant() {
        HollowComputationRequest request = getDefaultRequest();
        request.setPropellantId("unknown");
        request.setCustomPropellant(null);

        org.assertj.core.api.Assertions.assertThatThrownBy(() -> jsrmService.runComputation(request))
                .isInstanceOf(UnauthorizedValueException.class);
    }
}
