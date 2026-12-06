package com.rocketmotordesign.rocket.service;

public class RocketDesignNotFoundException extends RuntimeException {
    public RocketDesignNotFoundException() {
        super("Rocket not found");
    }
}
