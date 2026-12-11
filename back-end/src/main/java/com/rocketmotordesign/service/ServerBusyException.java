package com.rocketmotordesign.service;

/**
 * The server can't run the computation now, the user should try again later.
 */
public class ServerBusyException extends Exception {
    public ServerBusyException(String message) {
        super(message);
    }
}
