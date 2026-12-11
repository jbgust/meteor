package com.rocketmotordesign.security.ratelimit;

import com.rocketmotordesign.security.response.MessageResponse;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class TooManyRequestsHandler {

    @ExceptionHandler(TooManyRequestsException.class)
    public ResponseEntity<MessageResponse> tooManyRequests(TooManyRequestsException e) {
        return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                .header(HttpHeaders.RETRY_AFTER, String.valueOf(e.getRetryAfterSeconds()))
                .body(new MessageResponse(e.getMessage()));
    }
}
