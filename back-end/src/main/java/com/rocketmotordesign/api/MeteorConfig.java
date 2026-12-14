package com.rocketmotordesign.api;

import java.util.Map;

/**
 * Settings of the computations, from the environment variables of the Lambda function.
 *
 * @param responseLimitSize   only one point out of responseLimitSize is sent to the client
 * @param finocylLimitSize    number of calculation lines of the finocyl grains (slow computation)
 * @param maxSafeCorrection   maximum number of KN corrections before failing the computation
 * @param maxRequestBodyBytes maximum size of a request body
 */
public record MeteorConfig(int responseLimitSize, int finocylLimitSize, long maxSafeCorrection, int maxRequestBodyBytes) {

    public static final MeteorConfig DEFAULT = new MeteorConfig(3, 400, 200, 512 * 1024);

    public static MeteorConfig fromEnvironment(Map<String, String> env) {
        return new MeteorConfig(
                intValue(env, "COMPUTATION_RESPONSE_LIMIT_SIZE", DEFAULT.responseLimitSize()),
                intValue(env, "COMPUTATION_FINOCYL_LIMIT_SIZE", DEFAULT.finocylLimitSize()),
                intValue(env, "COMPUTATION_MAX_SAFE_CORRECTION", (int) DEFAULT.maxSafeCorrection()),
                intValue(env, "MAX_REQUEST_BODY_BYTES", DEFAULT.maxRequestBodyBytes()));
    }

    private static int intValue(Map<String, String> env, String name, int defaultValue) {
        String value = env.get(name);
        return value == null || value.isBlank() ? defaultValue : Integer.parseInt(value.trim());
    }
}
