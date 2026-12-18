package com.rocketmotordesign.admin.controller;

import com.rocketmotordesign.admin.controller.request.MigrationMailBatchRequest;
import com.rocketmotordesign.admin.controller.request.MigrationMailTestRequest;
import com.rocketmotordesign.admin.service.MigrationMail;
import com.rocketmotordesign.admin.service.MigrationMailBatchResult;
import com.rocketmotordesign.admin.service.MigrationMailService;
import com.rocketmotordesign.admin.service.MigrationMailStatus;
import jakarta.mail.MessagingException;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

/** Mass mailing announcing the migration to the serverless METEOR, reserved to the admins. */
@RestController
@RequestMapping("admin/migration-mail")
@PreAuthorize("hasRole('ROLE_ADMIN')")
public class MigrationMailController {

    private final MigrationMailService migrationMailService;

    public MigrationMailController(MigrationMailService migrationMailService) {
        this.migrationMailService = migrationMailService;
    }

    @GetMapping
    public MigrationMailStatus status() {
        return migrationMailService.status();
    }

    @GetMapping("preview")
    public MigrationMail preview(@RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        return migrationMailService.preview(endDate);
    }

    @PostMapping("test")
    public ResponseEntity<Void> sendTest(@RequestBody MigrationMailTestRequest request) throws MessagingException {
        migrationMailService.sendTest(request.receiver(), request.endDate());
        return ResponseEntity.noContent().build();
    }

    @PostMapping("send")
    public MigrationMailBatchResult sendNextBatch(@RequestBody MigrationMailBatchRequest request) {
        return migrationMailService.sendNextBatch(request.batchSize(), request.endDate());
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<String> badRequest(IllegalArgumentException e) {
        return ResponseEntity.badRequest().body(e.getMessage());
    }
}
