package com.rocketmotordesign.security.jwt;

import com.rocketmotordesign.security.models.User;
import io.jsonwebtoken.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.time.Instant;
import java.util.Date;
import java.util.Map;

import static java.time.LocalDateTime.now;

@Component
public class JwtUtils {
	private static final Logger logger = LoggerFactory.getLogger(JwtUtils.class);

	private final String jwtSecret;
	private final int jwtExpirationMs;
	private final Duration durationOfActiveDonation;

	public JwtUtils(
			@Value("${app.jwtSecret}") String jwtSecret,
			@Value("${app.jwtExpirationMs}")int jwtExpirationMs,
			@Value("${donationvalidity.in.days}") long daysOfActiveDonation) {
		this.jwtSecret = jwtSecret;
		this.jwtExpirationMs = jwtExpirationMs;
		durationOfActiveDonation = Duration.ofDays(daysOfActiveDonation);
	}

	public String generateJwtToken(Authentication authentication) {

		User userPrincipal = (User) authentication.getPrincipal();

		return Jwts.builder()
				.setSubject((userPrincipal.getUsername()))
				.setIssuedAt(new Date())
				.setExpiration(new Date((new Date()).getTime() + jwtExpirationMs))
				.addClaims(Map.of(
						"donator", userPrincipal.isActiveDonator(durationOfActiveDonation, now()),
						"betaTester", userPrincipal.isBetaTester(),
						"admin", userPrincipal.isAdmin()))
				.signWith(SignatureAlgorithm.HS512, jwtSecret)
				.compact();
	}

	public Instant getIssuedAtFromJwtToken(String token) {
		Date issuedAt = Jwts.parser().setSigningKey(jwtSecret).parseClaimsJws(token).getBody().getIssuedAt();
		return issuedAt == null ? null : issuedAt.toInstant();
	}

	public String getUserNameFromJwtToken(String token) {
		return Jwts.parser().setSigningKey(jwtSecret).parseClaimsJws(token).getBody().getSubject();
	}

	// a rejected token comes from the client (signed before a jwtSecret rotation, expired, garbage): it is logged as a
	// warning, an error would send a mail alert through the EMAIL appender for every user still logged in
	public boolean validateJwtToken(String authToken) {
		try {
			Jwts.parser().setSigningKey(jwtSecret).parseClaimsJws(authToken);
			return true;
		} catch (SignatureException e) {
			logger.warn("Invalid JWT signature: {}", e.getMessage());
		} catch (MalformedJwtException e) {
			logger.warn("Invalid JWT token: {}", e.getMessage());
		} catch (ExpiredJwtException e) {
			logger.warn("JWT token is expired: {}", e.getMessage());
		} catch (UnsupportedJwtException e) {
			logger.warn("JWT token is unsupported: {}", e.getMessage());
		} catch (IllegalArgumentException e) {
			logger.warn("JWT claims string is empty: {}", e.getMessage());
		}

		return false;
	}
}
