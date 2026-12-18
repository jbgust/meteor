package com.rocketmotordesign.admin.service;

/**
 * Progress of the migration mail.
 * @param total valid and not banned users
 * @param remaining those who have not received the mail yet
 */
public record MigrationMailStatus(long total, long remaining) {
}
