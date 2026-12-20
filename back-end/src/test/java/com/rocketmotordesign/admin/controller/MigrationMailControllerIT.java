package com.rocketmotordesign.admin.controller;

import com.rocketmotordesign.admin.service.MigrationMail;
import com.rocketmotordesign.admin.service.MigrationMailBatchResult;
import com.rocketmotordesign.admin.service.MigrationMailService;
import com.rocketmotordesign.admin.service.MigrationMailStatus;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.security.test.context.support.WithAnonymousUser;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDate;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.BDDMockito.given;
import static org.mockito.BDDMockito.willThrow;
import static org.mockito.Mockito.*;
import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@WithMockUser(value = "admin", roles = "ADMIN")
class MigrationMailControllerIT {

    private static final LocalDate END_DATE = LocalDate.of(2099, 3, 31);

    @Autowired
    private MockMvc mvc;

    @MockitoBean
    private MigrationMailService migrationMailService;

    @Test
    void shouldGiveTheProgress() throws Exception {
        given(migrationMailService.status()).willReturn(new MigrationMailStatus(120L, 80L));

        mvc.perform(get("/admin/migration-mail"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.total").value(120))
                .andExpect(jsonPath("$.remaining").value(80));
    }

    @Test
    void shouldGiveThePreviewForAnEndOfServiceDate() throws Exception {
        given(migrationMailService.preview(END_DATE)).willReturn(new MigrationMail("METEOR is moving", "<html>mail</html>"));

        mvc.perform(get("/admin/migration-mail/preview").param("endDate", "2099-03-31"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.subject").value("METEOR is moving"))
                .andExpect(jsonPath("$.html").value("<html>mail</html>"));
    }

    @Test
    void shouldSendATestMail() throws Exception {
        mvc.perform(post("/admin/migration-mail/test")
                        .contentType(APPLICATION_JSON)
                        .content("{\"receiver\": \"admin@meteor.test\", \"endDate\": \"2099-03-31\"}"))
                .andExpect(status().isNoContent());

        verify(migrationMailService).sendTest("admin@meteor.test", END_DATE);
    }

    @Test
    void shouldSendTheNextBatch() throws Exception {
        given(migrationMailService.sendNextBatch(20, END_DATE)).willReturn(new MigrationMailBatchResult(19, 1, 2, 61L));

        mvc.perform(post("/admin/migration-mail/send")
                        .contentType(APPLICATION_JSON)
                        .content("{\"batchSize\": 20, \"endDate\": \"2099-03-31\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.sent").value(19))
                .andExpect(jsonPath("$.failed").value(1))
                .andExpect(jsonPath("$.invalidAddress").value(2))
                .andExpect(jsonPath("$.remaining").value(61));
    }

    @Test
    void shouldRefuseAnInvalidRequest() throws Exception {
        given(migrationMailService.sendNextBatch(anyInt(), any())).willThrow(new IllegalArgumentException("batch size"));
        willThrow(new IllegalArgumentException("receiver")).given(migrationMailService).sendTest(anyString(), any());

        mvc.perform(post("/admin/migration-mail/send")
                        .contentType(APPLICATION_JSON)
                        .content("{\"batchSize\": 0, \"endDate\": \"2099-03-31\"}"))
                .andExpect(status().isBadRequest());
        mvc.perform(post("/admin/migration-mail/test")
                        .contentType(APPLICATION_JSON)
                        .content("{\"receiver\": \"\", \"endDate\": \"2099-03-31\"}"))
                .andExpect(status().isBadRequest());
        mvc.perform(get("/admin/migration-mail/preview"))
                .andExpect(status().isBadRequest());
    }

    @Test
    @WithMockUser(value = "user", roles = "USER")
    void shouldBeReservedToAdmins() throws Exception {
        mvc.perform(get("/admin/migration-mail")).andExpect(status().isForbidden());
        mvc.perform(get("/admin/migration-mail/preview").param("endDate", "2099-03-31")).andExpect(status().isForbidden());
        mvc.perform(post("/admin/migration-mail/test")
                        .contentType(APPLICATION_JSON)
                        .content("{\"receiver\": \"user@meteor.test\", \"endDate\": \"2099-03-31\"}"))
                .andExpect(status().isForbidden());
        mvc.perform(post("/admin/migration-mail/send")
                        .contentType(APPLICATION_JSON)
                        .content("{\"batchSize\": 20, \"endDate\": \"2099-03-31\"}"))
                .andExpect(status().isForbidden());

        verifyNoInteractions(migrationMailService);
    }

    @Test
    @WithAnonymousUser
    void shouldRequireAuthentication() throws Exception {
        mvc.perform(get("/admin/migration-mail")).andExpect(status().isUnauthorized());
        verifyNoInteractions(migrationMailService);
    }
}
