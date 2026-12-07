package com.rocketmotordesign.security;

import org.springframework.security.access.prepost.PreAuthorize;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/**
 * Reserves an endpoint (or every endpoint of a controller) to the beta testers:
 * other authenticated users get a 403.
 */
@Target({ElementType.TYPE, ElementType.METHOD})
@Retention(RetentionPolicy.RUNTIME)
@PreAuthorize("hasRole('BETA_TESTER')")
public @interface BetaTesterOnly {
}
