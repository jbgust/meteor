package com.rocketmotordesign.rocket.response;

import java.util.List;

/**
 * @param flight null when the rocket can't lift off
 * @param warnings codes of the design problems (see RocketWarning)
 */
public record RocketComputationResponse(StabilityResult stability, FlightResult flight, List<RocketWarning> warnings) {
}
