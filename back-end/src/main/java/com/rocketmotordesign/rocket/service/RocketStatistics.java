package com.rocketmotordesign.rocket.service;

import com.rocketmotordesign.rocket.request.DeploymentEvent;
import com.rocketmotordesign.rocket.request.RocketComputationRequest;
import com.rocketmotordesign.rocket.request.RocketComputationRequest.Flight;
import com.rocketmotordesign.rocket.request.RocketComputationRequest.ThrustPoint;
import com.rocketmotordesign.rocket.response.RocketComputationResponse;
import com.rocketmotordesign.rocket.response.RocketWarning;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.ArrayList;
import java.util.List;

/**
 * Usage statistics of the rocket design, logged as METEOR[KEY|VALUE] markers like the motor computations:
 * the stat-meteor scripts count them in the logs.
 */
public final class RocketStatistics {

    private static final Logger LOGGER = LoggerFactory.getLogger(RocketStatistics.class);
    /** upper limit of the A class, the impulse doubles at each class */
    private static final double A_CLASS_MAX_IMPULSE = 2.5;
    private static final int[] APOGEE_RANGES = {100, 300, 1000, 3000};

    private RocketStatistics() {
    }

    public static void log(RocketComputationRequest rocket, RocketComputationResponse response, String clientId) {
        markers(rocket, response, clientId).forEach(marker -> LOGGER.info("METEOR[{}]", marker));
    }

    static List<String> markers(RocketComputationRequest rocket, RocketComputationResponse response, String clientId) {
        List<String> markers = new ArrayList<>();
        markers.add("ROCKET-COMPUTE|" + rocket.hashCode());
        markers.add("ROCKET-CLIENT-ID|" + clientId);
        markers.add("ROCKET-NOSE|" + rocket.noseCone().shape());
        markers.add("ROCKET-FINS|" + rocket.fins().count());
        markers.add("ROCKET-MOTORCLASS|" + motorClass(rocket.motor().thrustCurve()));
        markers.add("ROCKET-STABILITY|" + response.stability().status());
        markers.add("ROCKET-APOGEE|" + (response.flight() == null ? "NO_LIFTOFF" : apogeeRange(response.flight().apogee())));
        markers.add("ROCKET-RECOVERY|" + recovery(rocket.flight()));
        if (response.warnings().isEmpty()) {
            markers.add("ROCKET-WARNING|NONE");
        }
        for (RocketWarning warning : response.warnings()) {
            markers.add("ROCKET-WARNING|" + warning);
        }
        return markers;
    }

    static String motorClass(List<ThrustPoint> thrustCurve) {
        double totalImpulse = 0;
        for (int i = 1; i < thrustCurve.size(); i++) {
            ThrustPoint previous = thrustCurve.get(i - 1);
            ThrustPoint current = thrustCurve.get(i);
            totalImpulse += (previous.thrustInNewton() + current.thrustInNewton()) / 2
                    * (current.timeInSecond() - previous.timeInSecond());
        }
        char motorClass = 'A';
        for (double classMaxImpulse = A_CLASS_MAX_IMPULSE; totalImpulse > classMaxImpulse && motorClass < 'Z'; classMaxImpulse *= 2) {
            motorClass++;
        }
        return String.valueOf(motorClass);
    }

    static String apogeeRange(double apogee) {
        int lowerLimit = 0;
        for (int upperLimit : APOGEE_RANGES) {
            if (apogee < upperLimit) {
                return lowerLimit + "-" + upperLimit;
            }
            lowerLimit = upperLimit;
        }
        return lowerLimit + "+";
    }

    private static String recovery(Flight flight) {
        if (flight.parachuteDiameter() == null || flight.parachuteDiameter() <= 0) {
            return "NONE";
        }
        if (flight.ejectionDelayInSecond() == null) {
            return "APOGEE";
        }
        return flight.deploymentEvent() == DeploymentEvent.APOGEE ? "AFTER_APOGEE" : "BURNOUT";
    }
}
