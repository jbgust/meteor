package com.rocketmotordesign.admin.service;

/**
 * Result of a batch of migration mails.
 * @param sent mails sent
 * @param failed mails that could not be sent: their users stay in the users to notify
 * @param invalidAddress mails not sent because the address of the user is invalid: their users are marked as
 *                       notified, so the next batches skip them
 * @param remaining users still to notify after the batch
 */
public record MigrationMailBatchResult(int sent, int failed, int invalidAddress, long remaining) {
}
