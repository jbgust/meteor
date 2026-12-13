package com.rocketmotordesign.security.ratelimit;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.Clock;
import java.time.Duration;
import java.util.Locale;

/**
 * Limites de débit de l'authentification, uniquement par compte (aucune par adresse IP, qui dépendrait
 * du proxy placé devant le back-end) :
 * <ul>
 *     <li>sur les échecs de connexion, quelle que soit l'adresse IP (force brute) ;</li>
 *     <li>sur les emails de réinitialisation du mot de passe (envoi d'emails en boucle).</li>
 * </ul>
 */
@Service
public class AuthRateLimitService {

    private final RateLimiter signinFailuresPerAccount;
    private final RateLimiter resetPasswordMailsPerAccount;

    public AuthRateLimitService(
            @Value("${meteor.rate-limit.signin.failures-per-account:10}") int signinFailuresPerAccount,
            @Value("${meteor.rate-limit.reset-password.mails-per-account:3}") int resetPasswordMailsPerAccount) {
        Clock clock = Clock.systemUTC();
        this.signinFailuresPerAccount = new RateLimiter(signinFailuresPerAccount, Duration.ofMinutes(15), clock);
        this.resetPasswordMailsPerAccount = new RateLimiter(resetPasswordMailsPerAccount, Duration.ofHours(1), clock);
    }

    public void checkSigninAllowed(String email) {
        String key = normalize(email);
        if (signinFailuresPerAccount.isLimited(key)) {
            throw new TooManyRequestsException(signinFailuresPerAccount.retryAfter(key));
        }
    }

    public void recordSigninFailure(String email) {
        signinFailuresPerAccount.record(normalize(email));
    }

    public void acquireResetPasswordMail(String email) {
        acquire(resetPasswordMailsPerAccount, normalize(email));
    }

    private static void acquire(RateLimiter limiter, String key) {
        if (!limiter.tryAcquire(key)) {
            throw new TooManyRequestsException(limiter.retryAfter(key));
        }
    }

    private static String normalize(String email) {
        return email == null ? "" : email.trim().toLowerCase(Locale.ROOT);
    }
}
