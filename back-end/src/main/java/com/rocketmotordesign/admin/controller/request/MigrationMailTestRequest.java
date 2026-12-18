package com.rocketmotordesign.admin.controller.request;

import java.time.LocalDate;

public record MigrationMailTestRequest(String receiver, LocalDate endDate) {
}
