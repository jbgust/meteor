package com.rocketmotordesign.export;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.security.Principal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;

/**
 * Download of all the data of the connected user, to import them in the serverless METEOR.
 */
@RestController
public class UserDataExportController {

    private static final Logger LOGGER = LoggerFactory.getLogger(UserDataExportController.class);

    private final UserDataExportService exportService;

    public UserDataExportController(UserDataExportService exportService) {
        this.exportService = exportService;
    }

    @GetMapping("/export")
    public ResponseEntity<MeteorExport> export(Principal principal) {
        Instant now = Instant.now();
        MeteorExport export = exportService.export(principal.getName(), now);
        LOGGER.info("METEOR[EXPORT-USER-DATA] {} propellants, {} motors, {} rockets, {} skipped",
                export.propellants().size(), export.motors().size(), export.rockets().size(), export.skipped().size());
        String fileName = "meteor-sauvegarde-" + LocalDate.ofInstant(now, ZoneOffset.UTC) + ".json";
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_JSON)
                .header(HttpHeaders.CONTENT_DISPOSITION, ContentDisposition.attachment().filename(fileName).build().toString())
                .body(export);
    }
}
