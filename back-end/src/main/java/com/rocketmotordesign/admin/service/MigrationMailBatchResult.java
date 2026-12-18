package com.rocketmotordesign.admin.service;

/**
 * Result of a batch of migration mails.
 * @param sent mails sent
 * @param failed mails that could not be sent: their users stay in the users to notify
 * @param remaining users still to notify after the batch
 */
public record MigrationMailBatchResult(int sent, int failed, long remaining) {
}
