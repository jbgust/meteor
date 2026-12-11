package com.rocketmotordesign.security;

import com.rocketmotordesign.security.repository.UserRepository;
import com.rocketmotordesign.security.repository.UserValidationTokenRepository;
import com.rocketmotordesign.security.services.MailService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.is;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.contains;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Les réponses de l'inscription et de la demande de réinitialisation ne doivent pas révéler si un
 * compte existe pour une adresse email : seul le propriétaire de l'adresse l'apprend, par email.
 */
@SpringBootTest
@AutoConfigureMockMvc
class AccountEnumerationIT {

    private static final String EXISTING_EMAIL = "another-user@meteor.fr";

    @Autowired
    private MockMvc mvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private UserValidationTokenRepository tokenRepository;

    @MockitoBean
    private MailService mailService;

    @BeforeEach
    void setUp() {
        tokenRepository.deleteAll();
    }

    @Test
    void shouldAnswerTheSameToResetPasswordOfUnknownEmail() throws Exception {
        resetPassword(EXISTING_EMAIL)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message", is("Reset link sent successfully!")));
        resetPassword("unknown@meteor.fr")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message", is("Reset link sent successfully!")));

        verify(mailService, times(1)).sendHtmlMessage(anyString(), anyString(), anyString());
        verify(mailService, never()).sendHtmlMessage(anyString(), anyString(), eq("unknown@meteor.fr"));
    }

    @Test
    void shouldAnswerTheSameToSignupWithExistingEmailAndWarnItsOwner() throws Exception {
        String passwordHash = userRepository.findByEmail(EXISTING_EMAIL).orElseThrow().getPassword();

        signup(EXISTING_EMAIL)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message", is("User registered successfully!")));

        verify(mailService).sendHtmlMessage(eq("METEOR : you already have an account"), contains("reset your password"), eq(EXISTING_EMAIL));
        assertThat(userRepository.findByEmail(EXISTING_EMAIL).orElseThrow().getPassword()).isEqualTo(passwordHash);
    }

    @Test
    void shouldSendANewResetLinkWhenAskedAgain() throws Exception {
        resetPassword(EXISTING_EMAIL).andExpect(status().isOk());
        resetPassword(EXISTING_EMAIL).andExpect(status().isOk());

        verify(mailService, times(2)).sendHtmlMessage(eq("METEOR : reset your password"), anyString(), eq(EXISTING_EMAIL));
    }

    private ResultActions resetPassword(String email) throws Exception {
        return mvc.perform(post("/auth/reset-password")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\": \"" + email + "\"}"));
    }

    private ResultActions signup(String email) throws Exception {
        return mvc.perform(post("/auth/signup")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\": \"" + email + "\", \"password\": \"Toto$it1\"}"));
    }
}
