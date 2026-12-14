package com.rocketmotordesign.api;

import java.util.Map;

/**
 * HTTP response of the API, independent of the AWS Lambda types.
 *
 * @param body object serialized in JSON, or text sent as is when the content type is text/plain
 */
public record ApiResponse(int status, Object body, String contentType, Map<String, String> headers) {

    public static final String JSON = "application/json";
    public static final String TEXT = "text/plain;charset=UTF-8";

    public static ApiResponse ok(Object body) {
        return new ApiResponse(200, body, JSON, Map.of());
    }

    public static ApiResponse badRequest(Object body) {
        return status(400, body);
    }

    public static ApiResponse status(int status, Object body) {
        return new ApiResponse(status, body, JSON, Map.of());
    }

    public static ApiResponse text(String body, Map<String, String> headers) {
        return new ApiResponse(200, body, TEXT, headers);
    }
}
