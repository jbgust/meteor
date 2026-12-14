package com.rocketmotordesign.controler;

import com.rocketmotordesign.controler.request.BasicComputationRequest;

import static com.rocketmotordesign.utils.TestHelper.CUSTOM_PROPELLANT;
import static com.rocketmotordesign.utils.TestHelper.buildKNDXFromSRM2014;
import static com.rocketmotordesign.utils.TestHelper.buildKNSUFromSRM2014;

/**
 * KNDX and KNSU propellants of SRM 2014, sent as custom propellants (there is no more propellant database).
 */
public abstract class LegacySRMPropellant {

    protected static <T extends BasicComputationRequest> T withKNDXFromSRM2014(T request) {
        request.setPropellantId(CUSTOM_PROPELLANT);
        request.setCustomPropellant(buildKNDXFromSRM2014());
        return request;
    }

    protected static <T extends BasicComputationRequest> T withKNSUFromSRM2014(T request) {
        request.setPropellantId(CUSTOM_PROPELLANT);
        request.setCustomPropellant(buildKNSUFromSRM2014());
        return request;
    }
}
