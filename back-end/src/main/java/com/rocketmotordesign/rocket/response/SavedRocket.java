package com.rocketmotordesign.rocket.response;

import tools.jackson.databind.JsonNode;

import java.util.UUID;

public record SavedRocket(UUID id, String name, String description, JsonNode rocket) {
}
