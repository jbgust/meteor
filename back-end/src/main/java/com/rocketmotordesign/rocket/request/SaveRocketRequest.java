package com.rocketmotordesign.rocket.request;

import tools.jackson.databind.JsonNode;

/**
 * @param rocket the rocket computation request, saved as is
 */
public record SaveRocketRequest(String name, String description, JsonNode rocket) {
}
