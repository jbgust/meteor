package com.rocketmotordesign.admin.controller.request;

import java.time.LocalDate;

public record MigrationMailBatchRequest(int batchSize, LocalDate endDate) {
}
