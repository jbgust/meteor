package com.rocketmotordesign.admin.service;

/** Mail announcing the migration to the serverless METEOR, with the transfer procedure. */
public record MigrationMail(String subject, String html) {
}
