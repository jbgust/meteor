package com.rocketmotordesign.security.ratelimit;

import org.junit.jupiter.api.Test;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;

import static org.assertj.core.api.Assertions.assertThat;

class RateLimiterTest {

    private final MutableClock clock = new MutableClock();
    private final RateLimiter rateLimiter = new RateLimiter(2, Duration.ofMinutes(1), clock);

    @Test
    void shouldAllowEventsUntilLimitThenRefuse() {
        assertThat(rateLimiter.tryAcquire("key")).isTrue();
        assertThat(rateLimiter.tryAcquire("key")).isTrue();
        assertThat(rateLimiter.tryAcquire("key")).isFalse();
        assertThat(rateLimiter.tryAcquire("other key")).isTrue();
    }

    @Test
    void shouldForgetEventsOutOfTheSlidingWindow() {
        rateLimiter.tryAcquire("key");
        clock.advance(Duration.ofSeconds(30));
        rateLimiter.tryAcquire("key");
        assertThat(rateLimiter.retryAfter("key")).isEqualTo(Duration.ofSeconds(30));

        clock.advance(Duration.ofSeconds(30));

        assertThat(rateLimiter.tryAcquire("key")).isTrue();
        assertThat(rateLimiter.tryAcquire("key")).isFalse();
    }

    @Test
    void shouldCountRecordedEvents() {
        rateLimiter.record("key");
        assertThat(rateLimiter.isLimited("key")).isFalse();
        rateLimiter.record("key");
        assertThat(rateLimiter.isLimited("key")).isTrue();

        clock.advance(Duration.ofMinutes(1));

        assertThat(rateLimiter.isLimited("key")).isFalse();
        assertThat(rateLimiter.retryAfter("key")).isZero();
    }

    private static class MutableClock extends Clock {
        private Instant now = Instant.parse("2026-12-11T12:00:00Z");

        void advance(Duration duration) {
            now = now.plus(duration);
        }

        @Override
        public Instant instant() {
            return now;
        }

        @Override
        public ZoneId getZone() {
            return ZoneId.of("UTC");
        }

        @Override
        public Clock withZone(ZoneId zone) {
            return this;
        }
    }
}
