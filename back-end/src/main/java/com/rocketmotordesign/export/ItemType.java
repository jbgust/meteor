package com.rocketmotordesign.export;

import com.fasterxml.jackson.annotation.JsonValue;

/**
 * Kind of item of the export file, with the name of its array and of its JSON field.
 */
public enum ItemType {
    PROPELLANT("propellants", "propellant"),
    MOTOR("motors", "motor"),
    ROCKET("rockets", "rocket");

    private final String arrayName;
    private final String fieldName;

    ItemType(String arrayName, String fieldName) {
        this.arrayName = arrayName;
        this.fieldName = fieldName;
    }

    public String arrayName() {
        return arrayName;
    }

    @JsonValue
    public String fieldName() {
        return fieldName;
    }
}
