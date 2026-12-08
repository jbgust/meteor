package com.rocketmotordesign.service;

import org.junit.jupiter.api.Test;

import java.util.concurrent.CompletableFuture;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class ComputationQueueTest {

    @Test
    void shouldRunTheComputation() throws ServerBusyException {
        ComputationQueue queue = new ComputationQueue(1, 10, 1000);

        assertThat(queue.run(() -> "result")).isEqualTo("result");
        // the slot is released
        assertThat(queue.run(() -> "again")).isEqualTo("again");
    }

    @Test
    void shouldReleaseTheSlotWhenTheComputationFails() throws ServerBusyException {
        ComputationQueue queue = new ComputationQueue(1, 10, 100);

        assertThatThrownBy(() -> queue.run(() -> { throw new IllegalStateException("failure"); }))
                .isInstanceOf(IllegalStateException.class);

        assertThat(queue.run(() -> "result")).isEqualTo("result");
    }

    @Test
    void shouldRejectTheComputationWhenNoSlotIsFreedInTime() throws Exception {
        ComputationQueue queue = new ComputationQueue(1, 10, 50);
        CountDownLatch running = new CountDownLatch(1);
        CountDownLatch release = new CountDownLatch(1);
        CompletableFuture<String> longComputation = CompletableFuture.supplyAsync(() -> runAndWait(queue, running, release));
        assertThat(running.await(5, TimeUnit.SECONDS)).isTrue();

        assertThatThrownBy(() -> queue.run(() -> "too late"))
                .isInstanceOf(ServerBusyException.class);

        release.countDown();
        assertThat(longComputation.get(5, TimeUnit.SECONDS)).isEqualTo("long");
        assertThat(queue.run(() -> "result")).isEqualTo("result");
    }

    @Test
    void shouldRunTheWaitingComputationOneAfterTheOther() throws Exception {
        ComputationQueue queue = new ComputationQueue(1, 10, 5000);
        AtomicInteger running = new AtomicInteger();
        AtomicInteger maxRunning = new AtomicInteger();

        CompletableFuture<?>[] computations = new CompletableFuture<?>[4];
        for (int i = 0; i < computations.length; i++) {
            computations[i] = CompletableFuture.runAsync(() -> {
                try {
                    queue.run(() -> {
                        maxRunning.accumulateAndGet(running.incrementAndGet(), Math::max);
                        sleep(30);
                        return running.decrementAndGet();
                    });
                } catch (ServerBusyException e) {
                    throw new IllegalStateException(e);
                }
            });
        }
        CompletableFuture.allOf(computations).get(10, TimeUnit.SECONDS);

        assertThat(maxRunning.get()).isEqualTo(1);
    }

    @Test
    void shouldRejectTheComputationImmediatelyWhenTheQueueIsFull() throws Exception {
        ComputationQueue queue = new ComputationQueue(1, 1, 10000);
        CountDownLatch running = new CountDownLatch(1);
        CountDownLatch release = new CountDownLatch(1);
        CompletableFuture<String> longComputation = CompletableFuture.supplyAsync(() -> runAndWait(queue, running, release));
        assertThat(running.await(5, TimeUnit.SECONDS)).isTrue();
        CompletableFuture<String> waiting = CompletableFuture.supplyAsync(() -> {
            try {
                return queue.run(() -> "waiting");
            } catch (ServerBusyException e) {
                throw new IllegalStateException(e);
            }
        });
        long deadline = System.currentTimeMillis() + 5000;
        while (queue.waitingComputations() < 1 && System.currentTimeMillis() < deadline) {
            sleep(5);
        }
        assertThat(queue.waitingComputations()).isEqualTo(1);

        long start = System.nanoTime();
        assertThatThrownBy(() -> queue.run(() -> "rejected"))
                .isInstanceOf(ServerBusyException.class);
        assertThat(TimeUnit.NANOSECONDS.toMillis(System.nanoTime() - start)).isLessThan(1000);

        release.countDown();
        assertThat(longComputation.get(5, TimeUnit.SECONDS)).isEqualTo("long");
        assertThat(waiting.get(5, TimeUnit.SECONDS)).isEqualTo("waiting");
    }

    private static String runAndWait(ComputationQueue queue, CountDownLatch running, CountDownLatch release) {
        try {
            return queue.run(() -> {
                running.countDown();
                try {
                    release.await(10, TimeUnit.SECONDS);
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                }
                return "long";
            });
        } catch (ServerBusyException e) {
            throw new IllegalStateException(e);
        }
    }

    private static void sleep(long millis) {
        try {
            Thread.sleep(millis);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}
