package com.rocketmotordesign.export;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonPropertyOrder;
import tools.jackson.databind.JsonNode;

import java.util.List;

/**
 * File "meteor-export" version 1, imported by the serverless METEOR: see contrat/CONTRAT-EXPORT.md.
 */
@JsonPropertyOrder({"format", "version", "exportedAt", "source", "propellants", "motors", "rockets", "skipped"})
public record MeteorExport(
        String exportedAt,
        List<Propellant> propellants,
        List<Motor> motors,
        List<Rocket> rockets,
        @JsonInclude(JsonInclude.Include.NON_EMPTY) List<SkippedItem> skipped) {

    public String getFormat() {
        return "meteor-export";
    }

    public int getVersion() {
        return 1;
    }

    public String getSource() {
        return "meteor-server";
    }

    /** Fields always written, even when null, as in the reference file. */
    @JsonPropertyOrder({"id", "name", "description", "unit", "propellant"})
    @JsonInclude(JsonInclude.Include.ALWAYS)
    public record Propellant(String id, String name, String description, String unit, JsonNode propellant) {
    }

    @JsonPropertyOrder({"id", "name", "description", "motor"})
    @JsonInclude(JsonInclude.Include.ALWAYS)
    public record Motor(String id, String name, String description, JsonNode motor) {
    }

    @JsonPropertyOrder({"id", "name", "description", "rocket"})
    @JsonInclude(JsonInclude.Include.ALWAYS)
    public record Rocket(String id, String name, String description, JsonNode rocket) {
    }

    /** Item left out of the file because its JSON can't be read or does not respect the schema, and why. */
    public record SkippedItem(ItemType type, String id, String name, String reason) {
    }
}
