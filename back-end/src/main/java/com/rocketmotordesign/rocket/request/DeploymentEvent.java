package com.rocketmotordesign.rocket.request;

/**
 * Event from which the ejection delay is counted.
 */
public enum DeploymentEvent {
    /**
     * Pyrotechnic delay of the motor: the delay starts at burnout.
     */
    BURNOUT,
    /**
     * Electronic deployment (altimeter): the delay starts at apogee.
     */
    APOGEE
}
