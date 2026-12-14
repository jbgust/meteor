package com.rocketmotordesign.service;

import com.github.jbgust.jsrm.application.JSRMConfig;
import com.github.jbgust.jsrm.application.motor.SolidRocketMotor;
import com.github.jbgust.jsrm.application.motor.grain.FinocylGrain;
import com.github.jbgust.jsrm.application.motor.grain.GrainSurface;
import com.github.jbgust.jsrm.application.motor.grain.HollowCylinderGrain;
import com.github.jbgust.jsrm.application.motor.propellant.SolidPropellant;
import com.github.jbgust.jsrm.application.result.*;
import com.google.common.collect.Sets;
import com.rocketmotordesign.controler.request.*;
import com.rocketmotordesign.controler.response.GraphResult;
import com.rocketmotordesign.controler.response.PerformanceResult;
import com.rocketmotordesign.utils.TestHelper;
import org.assertj.core.data.Offset;
import org.junit.jupiter.api.Test;


import java.util.Locale;

import static com.github.jbgust.jsrm.application.motor.propellant.PropellantType.KNDX;
import static com.github.jbgust.jsrm.application.motor.propellant.PropellantType.KNSU;
import static com.github.jbgust.jsrm.application.result.PortToThroatAreaWarning.NORMAL;
import static com.rocketmotordesign.utils.TestHelper.CUSTOM_PROPELLANT;
import static com.rocketmotordesign.utils.TestHelper.*;
import static java.util.Collections.emptyList;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.data.Offset.offset;


public class JSRMMapperTest {

    private static final Offset<Double> DEFAULT_OFFSET = offset(0.0001);

    private final JSRMMapper jsrmMapper = new JSRMMapper();




    @Test
    void shouldConvertPropellantFromSIUnitToJSRMUnit() throws Exception {
        // GIVEN
        HollowComputationRequest request = getDefaultRequest();
        CustomPropellantRequest propellantRequest = createPropellantWithBasicInfo(KNSU);

        request.setPropellantId(CUSTOM_PROPELLANT);
        request.setCustomPropellant(propellantRequest);

        // WHEN
        SolidRocketMotor solidRocketMotor = jsrmMapper.toSolidRocketMotor(request);

        // THEN
        SolidPropellant propellant = solidRocketMotor.getPropellantGrain().getPropellant();
        assertThat(propellant.getBurnRateCoefficient(0)).isEqualTo(propellantRequest.getBurnRateCoefficient());
        assertThat(propellant.getPressureExponent(0)).isEqualTo(propellantRequest.getPressureExponent());
        assertThat(propellant.getIdealMassDensity()).isEqualTo(propellantRequest.getDensity());
        assertThat(propellant.getK()).isEqualTo(propellantRequest.getK());
        assertThat(propellant.getK2Ph()).isEqualTo(propellantRequest.getK2ph());
        assertThat(propellant.getChamberTemperature()).isEqualTo(propellantRequest.getChamberTemperature());
        assertThat(propellant.getEffectiveMolecularWeight()).isEqualTo(propellantRequest.getMolarMass());
    }

    @Test
    void shouldConvertPropellantWithComplexBurnRateFromSIUnitToJSRMUnit() throws Exception {
        // GIVEN
        CustomPropellantRequest propellantRequest = createPropellantWithBasicInfo(KNSU);
        propellantRequest.setBurnRateDataSet(Sets.newHashSet(
                new BurnRatePressureData(1, 2, 12, 24),
                new BurnRatePressureData(3, 4, 24, 30)
        ));

        HollowComputationRequest request = getDefaultRequest();
        request.setPropellantId(CUSTOM_PROPELLANT);
        request.setCustomPropellant(propellantRequest);

        // THEN
        SolidRocketMotor solidRocketMotor = jsrmMapper.toSolidRocketMotor(request);

        // WHEN
        SolidPropellant propellant = solidRocketMotor.getPropellantGrain().getPropellant();
        assertThat(propellant.getIdealMassDensity()).isEqualTo(propellantRequest.getDensity());
        assertThat(propellant.getK()).isEqualTo(propellantRequest.getK());
        assertThat(propellant.getK2Ph()).isEqualTo(propellantRequest.getK2ph());
        assertThat(propellant.getChamberTemperature()).isEqualTo(propellantRequest.getChamberTemperature());
        assertThat(propellant.getEffectiveMolecularWeight()).isEqualTo(propellantRequest.getMolarMass());

        assertThat(propellant.getBurnRateCoefficient(12.1)).isEqualTo(1);
        assertThat(propellant.getBurnRateCoefficient(23.)).isEqualTo(1);
        assertThat(propellant.getBurnRateCoefficient(24.1)).isEqualTo(3);
        assertThat(propellant.getBurnRateCoefficient(29.)).isEqualTo(3);
    }

    @Test
    void shouldConvertPropellantWithCstarFromSIUnitToJSRMUnit() throws Exception {
        // GIVEN
        CustomPropellantRequest propellantRequest = buildKNDXFromSRM2014();
        propellantRequest.setCstar(912.38154);
        propellantRequest.setChamberTemperature(null);

        HollowComputationRequest request = getDefaultRequest();
        request.setPropellantId(CUSTOM_PROPELLANT);
        request.setCustomPropellant(propellantRequest);

        // WHEN
        SolidRocketMotor solidRocketMotor = jsrmMapper.toSolidRocketMotor(request);

        // THEN
        SolidPropellant propellant = solidRocketMotor.getPropellantGrain().getPropellant();

        assertThat(propellant.getBurnRateCoefficient(0)).isCloseTo(KNDX.getBurnRateCoefficient(0), offset(0.01));
        assertThat(propellant.getPressureExponent(0)).isCloseTo(KNDX.getPressureExponent(0), offset(0.01));
        assertThat(propellant.getIdealMassDensity()).isCloseTo(KNDX.getIdealMassDensity(), offset(0.01));
        assertThat(propellant.getChamberTemperature()).isCloseTo(KNDX.getChamberTemperature(), offset(0.01));
    }





    @Test
    void shouldSetMaxNumberOfCalculationLine() throws Exception {
        ExtraConfiguration extraConfiguration = getDefaultExtraConfiguration();
        extraConfiguration.setNumberOfCalculationLine(200);

        JSRMConfig jsrmConfig = jsrmMapper.toJSRMConfig(extraConfiguration, true);

        assertThat(jsrmConfig.getNumberLineDuringBurnCalculation() + jsrmConfig.getNumberLineDuringPostBurnCalculation()).isEqualTo(199);
    }





    private String format(Double aDouble, String format) {
        return String.format(Locale.ENGLISH, format, aDouble);
    }

    private String format(Double aDouble) {
        return format(aDouble, "%.2f");
    }

    private CustomPropellantRequest createPropellantWithBasicInfo(SolidPropellant solidPropellant) {
        CustomPropellantRequest propellantRequest = new CustomPropellantRequest();
        propellantRequest.setBurnRateCoefficient(solidPropellant.getBurnRateCoefficient(0));
        propellantRequest.setPressureExponent(solidPropellant.getPressureExponent(0));
        propellantRequest.setDensity(solidPropellant.getIdealMassDensity());
        propellantRequest.setK(solidPropellant.getK());
        propellantRequest.setK2ph(solidPropellant.getK2Ph());
        propellantRequest.setMolarMass(solidPropellant.getEffectiveMolecularWeight());
        propellantRequest.setChamberTemperature(solidPropellant.getChamberTemperature());
        return propellantRequest;
    }
}
