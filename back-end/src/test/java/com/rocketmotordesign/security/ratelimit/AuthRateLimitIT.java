package com.rocketmotordesign.security.ratelimit;

import com.rocketmotordesign.security.services.MailService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Limite de débit sur l'authentification : par adresse IP, par compte pour les échecs de
 * connexion, et par compte pour les emails de réinitialisation du mot de passe.
 */
@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(properties = {
        "meteor.rate-limit.auth.requests-per-ip=3",
        "meteor.rate-limit.signin.failures-per-account=2",
        "meteor.rate-limit.reset-password.mails-per-account=1"
})
class AuthRateLimitIT {

    @Autowired
    private MockMvc mvc;

    @MockitoBean
    private MailService mailService;

    @Test
    void shouldLimitAuthenticationRequestsPerIp() throws Exception {
        for (int i = 0; i < 3; i++) {
            signin("10.0.0.1", "unknown-" + i + "@meteor.fr").andExpect(status().isUnauthorized());
        }

        signin("10.0.0.1", "unknown-3@meteor.fr")
                .andExpect(status().isTooManyRequests())
                .andExpect(header().exists("Retry-After"));
        signin("10.0.0.2", "unknown-4@meteor.fr").andExpect(status().isUnauthorized());
    }

    @Test
    void shouldLimitFailedSigninPerAccountWhateverTheIp() throws Exception {
        signin("10.0.1.1", "another-user@meteor.fr").andExpect(status().isUnauthorized());
        signin("10.0.1.2", "another-user@meteor.fr").andExpect(status().isUnauthorized());

        signin("10.0.1.3", "another-user@meteor.fr").andExpect(status().isTooManyRequests());
        signin("10.0.1.3", "test@meteor.fr").andExpect(status().isUnauthorized());
    }

    @Test
    void shouldLimitResetPasswordMailsPerAccount() throws Exception {
        resetPassword("10.0.2.1", "test@meteor.fr").andExpect(status().isOk());

        resetPassword("10.0.2.2", "test@meteor.fr").andExpect(status().isTooManyRequests());
    }

    private ResultActions signin(String ip, String email) throws Exception {
        return mvc.perform(post("/auth/signin")
                .header("CF-Connecting-IP", ip)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"username\": \"" + email + "\", \"password\": \"Wrong$pass1\"}"));
    }

    private ResultActions resetPassword(String ip, String email) throws Exception {
        return mvc.perform(post("/auth/reset-password")
                .header("CF-Connecting-IP", ip)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\": \"" + email + "\"}"));
    }
}
