package com.rocketmotordesign.security.ratelimit;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

/**
 * Limite par adresse IP les requêtes POST sur /auth/** (connexion, inscription, mot de passe…).
 * Enregistré après la chaîne Spring Security, pour que la réponse 429 garde les en-têtes CORS.
 */
@Component
public class AuthRateLimitFilter extends OncePerRequestFilter {

    // set by Cloudflare, in front of every environment: the address of the real client
    static final String CLIENT_IP_HEADER = "CF-Connecting-IP";

    private final AuthRateLimitService rateLimitService;

    public AuthRateLimitFilter(AuthRateLimitService rateLimitService) {
        this.rateLimitService = rateLimitService;
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        return !"POST".equals(request.getMethod()) || !request.getRequestURI().startsWith(request.getContextPath() + "/auth/");
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {
        try {
            rateLimitService.acquireRequest(clientIp(request), route(request));
        } catch (TooManyRequestsException e) {
            writeTooManyRequests(response, e);
            return;
        }
        filterChain.doFilter(request, response);
    }

    private static void writeTooManyRequests(HttpServletResponse response, TooManyRequestsException e) throws IOException {
        response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
        response.setHeader(HttpHeaders.RETRY_AFTER, String.valueOf(e.getRetryAfterSeconds()));
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.getWriter().write("{\"message\":\"Too many requests, retry later.\"}");
    }

    private static String clientIp(HttpServletRequest request) {
        String clientIp = request.getHeader(CLIENT_IP_HEADER);
        return clientIp == null || clientIp.isBlank() ? request.getRemoteAddr() : clientIp.trim();
    }

    // /auth/reset-password/{token} counts with /auth/reset-password: the token does not open a new quota
    private static String route(HttpServletRequest request) {
        String[] segments = request.getRequestURI().substring(request.getContextPath().length()).split("/");
        return segments.length > 2 ? "/" + segments[1] + "/" + segments[2] : request.getRequestURI();
    }
}
