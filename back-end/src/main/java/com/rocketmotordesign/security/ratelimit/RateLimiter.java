package com.rocketmotordesign.security.ratelimit;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Limiteur en mémoire à fenêtre glissante : au plus {@code limit} événements par clé sur la
 * durée {@code window}. Suffisant pour une instance unique du back-end.
 */
public class RateLimiter {

    private static final int CLEANUP_THRESHOLD = 10_000;

    private final int limit;
    private final Duration window;
    private final Clock clock;
    private final Map<String, Deque<Instant>> events = new ConcurrentHashMap<>();

    public RateLimiter(int limit, Duration window, Clock clock) {
        this.limit = limit;
        this.window = window;
        this.clock = clock;
    }

    /**
     * Enregistre un événement s'il reste de la place dans la fenêtre.
     *
     * @return false si la limite est atteinte (l'événement n'est alors pas enregistré)
     */
    public boolean tryAcquire(String key) {
        boolean[] acquired = {false};
        events.compute(key, (k, timestamps) -> {
            Deque<Instant> recent = withoutExpired(timestamps);
            if (recent.size() < limit) {
                recent.addLast(clock.instant());
                acquired[0] = true;
            }
            return recent;
        });
        cleanupIfNeeded();
        return acquired[0];
    }

    /** Enregistre un événement sans condition, par exemple un échec de connexion. */
    public void record(String key) {
        events.compute(key, (k, timestamps) -> {
            Deque<Instant> recent = withoutExpired(timestamps);
            recent.addLast(clock.instant());
            return recent;
        });
        cleanupIfNeeded();
    }

    /** @return true si la clé a atteint la limite dans la fenêtre. */
    public boolean isLimited(String key) {
        boolean[] limited = {false};
        events.computeIfPresent(key, (k, timestamps) -> {
            Deque<Instant> recent = withoutExpired(timestamps);
            limited[0] = recent.size() >= limit;
            return recent.isEmpty() ? null : recent;
        });
        return limited[0];
    }

    /** Délai avant que la clé repasse sous la limite. */
    public Duration retryAfter(String key) {
        Duration[] retryAfter = {Duration.ZERO};
        events.computeIfPresent(key, (k, timestamps) -> {
            Deque<Instant> recent = withoutExpired(timestamps);
            if (!recent.isEmpty()) {
                retryAfter[0] = Duration.between(clock.instant(), recent.peekFirst().plus(window));
            }
            return recent.isEmpty() ? null : recent;
        });
        return retryAfter[0];
    }

    private Deque<Instant> withoutExpired(Deque<Instant> timestamps) {
        Deque<Instant> recent = timestamps == null ? new ArrayDeque<>() : timestamps;
        Instant expiry = clock.instant().minus(window);
        while (!recent.isEmpty() && !recent.peekFirst().isAfter(expiry)) {
            recent.removeFirst();
        }
        return recent;
    }

    private void cleanupIfNeeded() {
        if (events.size() > CLEANUP_THRESHOLD) {
            // each key is cleaned under its own lock; a key without recent event is removed
            events.keySet().forEach(key -> events.computeIfPresent(key, (k, timestamps) -> {
                Deque<Instant> recent = withoutExpired(timestamps);
                return recent.isEmpty() ? null : recent;
            }));
        }
    }
}
