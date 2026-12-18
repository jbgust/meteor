package com.rocketmotordesign.security.jwt;

import com.rocketmotordesign.security.models.User;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import ch.qos.logback.classic.Level;
import ch.qos.logback.classic.Logger;
import ch.qos.logback.classic.spi.ILoggingEvent;
import ch.qos.logback.core.read.ListAppender;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.slf4j.LoggerFactory;
import org.springframework.security.core.Authentication;

import java.time.Duration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.*;

class JwtUtilsTest {

    private static final String JWT_SECRET = "your512BitSecret".repeat(20);
    private JwtUtils jwtUtils;
    private final Logger jwtLogger = (Logger) LoggerFactory.getLogger(JwtUtils.class);
    private final ListAppender<ILoggingEvent> logs = new ListAppender<>();

    @BeforeEach
    void setUp() {
        jwtUtils = new JwtUtils(JWT_SECRET, 86400000, 1L);
        logs.start();
        jwtLogger.addAppender(logs);
    }

    @AfterEach
    void tearDown() {
        jwtLogger.detachAppender(logs);
    }

    @Test
    void doitGenererUnTokenJWT(){
        Authentication authentication = mock(Authentication.class);
        User user = mock(User.class);
        given(user.isActiveDonator(any(), any())).willReturn(true);
        given(user.isBetaTester()).willReturn(true);
        given(user.isAdmin()).willReturn(true);
        given(authentication.getPrincipal()).willReturn(user);


        String generateJwtToken = jwtUtils.generateJwtToken(authentication);
        assertThat(jwtUtils.validateJwtToken(generateJwtToken)).isTrue();
        Claims claims = (Claims)Jwts.parser().setSigningKey(JWT_SECRET).parse(generateJwtToken).getBody();
        assertThat(claims.get("donator")).isEqualTo(true);
        assertThat(claims.get("betaTester")).isEqualTo(true);
        assertThat(claims.get("admin")).isEqualTo(true);
        verify(user, times(1)).isActiveDonator(eq(Duration.ofDays(1L)), any());
    }

    @Test
    void doitIndiquerQueLUtilisateurNEstPasBetaTesteur(){
        Authentication authentication = mock(Authentication.class);
        given(authentication.getPrincipal()).willReturn(new User("email", "password"));

        String generateJwtToken = jwtUtils.generateJwtToken(authentication);

        Claims claims = (Claims)Jwts.parser().setSigningKey(JWT_SECRET).parse(generateJwtToken).getBody();
        assertThat(claims.get("betaTester")).isEqualTo(false);
        assertThat(claims.get("admin")).isEqualTo(false);
    }

    @Test
    void doitRecupererleUsername(){
        Authentication authentication = mock(Authentication.class);
        given(authentication.getPrincipal()).willReturn(new User("email", "password"));


        String generateJwtToken = jwtUtils.generateJwtToken(authentication);
        assertThat(jwtUtils.getUserNameFromJwtToken(generateJwtToken)).isEqualTo("email");
    }

    @Test
    void doitIdentifierUnTokenInvalide(){
        Authentication authentication = mock(Authentication.class);
        given(authentication.getPrincipal()).willReturn(new User("email", "password"));
        String generateJwtToken = jwtUtils.generateJwtToken(authentication);

        assertThat(new JwtUtils("faussecle".repeat(30), 86400000, 1L).validateJwtToken(generateJwtToken)).isFalse();
    }

    @Test
    void doitIdentifierUnTokenExpire(){
        Authentication authentication = mock(Authentication.class);
        given(authentication.getPrincipal()).willReturn(new User("email", "password"));
        JwtUtils jwtUtils1 = new JwtUtils(JWT_SECRET, 0, 1L);
        String generateJwtToken = jwtUtils1.generateJwtToken(authentication);

        assertThat(jwtUtils1.validateJwtToken(generateJwtToken)).isFalse();
    }


    // a token rejected because of the client (old signing key, garbage, empty) is not a server error:
    // an ERROR would send a mail alert (EMAIL appender) for every user still logged in after a jwtSecret rotation
    @Test
    void doitJournaliserEnWarnUnTokenSigneAvecUneAncienneCle() {
        Authentication authentication = mock(Authentication.class);
        given(authentication.getPrincipal()).willReturn(new User("email", "password"));
        String tokenAncienneCle = new JwtUtils("anciennecle".repeat(30), 86400000, 1L).generateJwtToken(authentication);

        assertThat(jwtUtils.validateJwtToken(tokenAncienneCle)).isFalse();

        assertThat(logs.list).extracting(ILoggingEvent::getLevel).containsExactly(Level.WARN);
    }

    @ParameterizedTest
    @ValueSource(strings = {"pas-un-jwt", ""})
    void doitJournaliserEnWarnUnTokenIllisible(String token) {
        assertThat(jwtUtils.validateJwtToken(token)).isFalse();

        assertThat(logs.list).extracting(ILoggingEvent::getLevel).containsExactly(Level.WARN);
    }

}
