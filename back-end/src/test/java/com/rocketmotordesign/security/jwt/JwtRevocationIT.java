package com.rocketmotordesign.security.jwt;

import com.rocketmotordesign.security.models.User;
import com.rocketmotordesign.security.repository.UserRepository;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.Date;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Un JWT émis avant le dernier changement de mot de passe est refusé : changer son mot de passe
 * déconnecte toutes les sessions, y compris celle d'un attaquant qui aurait volé un jeton.
 */
@SpringBootTest
@AutoConfigureMockMvc
class JwtRevocationIT {

    private static final String EMAIL = "another-user@meteor.fr";

    @Autowired
    private MockMvc mvc;

    @Autowired
    private UserRepository userRepository;

    @Value("${app.jwtSecret}")
    private String jwtSecret;

    @AfterEach
    void tearDown() {
        setPasswordChangedAt(null);
    }

    @Test
    void shouldAcceptTokenWhenPasswordNeverChanged() throws Exception {
        mvc.perform(get("/motors").header("Authorization", "Bearer " + tokenIssuedAt(Instant.now())))
                .andExpect(status().isOk());
    }

    @Test
    void shouldRejectTokenIssuedBeforePasswordChange() throws Exception {
        Instant now = Instant.now();
        setPasswordChangedAt(LocalDateTime.ofInstant(now, ZoneId.systemDefault()));

        mvc.perform(get("/motors").header("Authorization", "Bearer " + tokenIssuedAt(now.minus(Duration.ofMinutes(5)))))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void shouldAcceptTokenIssuedAfterPasswordChange() throws Exception {
        Instant now = Instant.now();
        setPasswordChangedAt(LocalDateTime.ofInstant(now.minus(Duration.ofMinutes(5)), ZoneId.systemDefault()));

        mvc.perform(get("/motors").header("Authorization", "Bearer " + tokenIssuedAt(now)))
                .andExpect(status().isOk());
    }

    private void setPasswordChangedAt(LocalDateTime passwordChangedAt) {
        User user = userRepository.findByEmail(EMAIL).orElseThrow();
        user.setPasswordChangedAt(passwordChangedAt);
        userRepository.save(user);
    }

    private String tokenIssuedAt(Instant issuedAt) {
        return Jwts.builder()
                .setSubject(EMAIL)
                .setIssuedAt(Date.from(issuedAt))
                .setExpiration(Date.from(issuedAt.plus(Duration.ofHours(1))))
                .signWith(SignatureAlgorithm.HS512, jwtSecret)
                .compact();
    }
}
