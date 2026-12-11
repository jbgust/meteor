package com.rocketmotordesign.security.ratelimit;

import java.time.Duration;

public class TooManyRequestsException extends RuntimeException {

    private final Duration retryAfter;

    public TooManyRequestsException(Duration retryAfter) {
        super("Too many requests, retry later.");
        this.retryAfter = retryAfter;
    }

    /** Délai d'attente en secondes, arrondi au supérieur et au moins 1, pour l'en-tête Retry-After. */
    public long getRetryAfterSeconds() {
        return Math.max(1, retryAfter.toSeconds() + (retryAfter.toNanosPart() > 0 ? 1 : 0));
    }
}
