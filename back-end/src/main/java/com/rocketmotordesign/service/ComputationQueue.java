package com.rocketmotordesign.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.concurrent.Semaphore;
import java.util.concurrent.TimeUnit;
import java.util.function.Supplier;

/**
 * Queue of the heavy computations (shape grains: star, finocyl, c-slot, moon burner, end burner).
 * On a small server (1 core), running them in parallel doesn't go faster and adds up the memory:
 * only a few of them run at the same time, the others wait for their turn.
 * A computation is rejected when the queue is full or when it waits too long.
 */
@Service
public class ComputationQueue {

    private static final Logger LOGGER = LoggerFactory.getLogger(ComputationQueue.class);

    private final Semaphore slots;
    private final int maxWaiting;
    private final long maxWaitInMillis;

    public ComputationQueue(@Value("${computation.heavy.max.concurrent:1}") int maxConcurrent,
                            @Value("${computation.heavy.max.waiting:10}") int maxWaiting,
                            @Value("${computation.heavy.max.wait.millis:30000}") long maxWaitInMillis) {
        this.slots = new Semaphore(maxConcurrent, true);
        this.maxWaiting = maxWaiting;
        this.maxWaitInMillis = maxWaitInMillis;
    }

    /**
     * Runs the computation when a slot is free.
     *
     * @throws ServerBusyException when the queue is full or when no slot is freed in time
     */
    public <T> T run(Supplier<T> computation) throws ServerBusyException {
        if (slots.getQueueLength() >= maxWaiting) {
            LOGGER.warn("METEOR[QUEUE|FULL]");
            throw new ServerBusyException("Too many computations are waiting");
        }
        boolean acquired;
        try {
            acquired = slots.tryAcquire(maxWaitInMillis, TimeUnit.MILLISECONDS);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new ServerBusyException("Interrupted while waiting for a computation slot");
        }
        if (!acquired) {
            LOGGER.warn("METEOR[QUEUE|TIMEOUT]");
            throw new ServerBusyException("No computation slot freed in " + maxWaitInMillis + " ms");
        }
        try {
            return computation.get();
        } finally {
            slots.release();
        }
    }

    public int waitingComputations() {
        return slots.getQueueLength();
    }
}
