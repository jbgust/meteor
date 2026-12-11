package com.rocketmotordesign.security.services;

import com.rocketmotordesign.security.models.User;
import com.rocketmotordesign.security.models.UserValidationToken;
import com.rocketmotordesign.security.models.UserValidationTokenType;
import com.rocketmotordesign.security.repository.UserValidationTokenRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;

import jakarta.mail.MessagingException;
import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

import static com.rocketmotordesign.security.models.UserValidationTokenType.CREATION_COMPTE;
import static com.rocketmotordesign.security.models.UserValidationTokenType.RESET_PASSWORD;
import static com.rocketmotordesign.security.services.ResourceReader.asString;

@Service
public class UserTokenService {

    private static final Logger logger = LoggerFactory.getLogger(UserTokenService.class);

    private final IMailService mailService;
    private final String baseUrl;
    private final long tokenValidationExpirationInSeconde;
    private final UserValidationTokenRepository userValidationTokenRepository;
    private final String mailTemplate;

    public UserTokenService(IMailService mailService,
                            @Value("${meteor.base-url}") String baseUrl,
                            @Value("${app.userTokenExpirationSeconde}") long tokenValidationExpirationInSeconde,
                            @Value("classpath:mail/mailModel.html") Resource mailModelResourceFile,
                            UserValidationTokenRepository userValidationTokenRepository) {
        this.mailService = mailService;
        this.baseUrl = baseUrl;
        this.tokenValidationExpirationInSeconde = tokenValidationExpirationInSeconde;
        this.userValidationTokenRepository = userValidationTokenRepository;

        mailTemplate = asString(mailModelResourceFile);
    }

    private String buildValidationEmail(UserValidationToken validationToken, String message) {
        String url = baseUrl+"/validate?token="+validationToken.getId()+"&tokenType="+ validationToken.getTokenType();
        return String.format("<div class=\"bloc\">\n" +
                "    <p>\n" +
                "        <b>" + message + "</b>\n" +
                "    </p>\n" +
                "    <a href=\"%s\">%1$s</a>\n" +
                "</div>", url);
    }

    public void envoyerLienValidation(User utilisateur) throws EnvoiLienException {

        UserValidationToken validationToken = new UserValidationToken(UUID.randomUUID().toString(), utilisateur, CREATION_COMPTE, tokenValidationExpirationInSeconde);
        userValidationTokenRepository.save(validationToken);
        try {
            String texte = mailTemplate
                    .replace("${METEOR_BASE_URL}", baseUrl)
                    .replace("${METEOR_TITLE}", "Welcome to METEOR")
                    .replace("${MAIL_CONTENT}",
                            buildValidationEmail(validationToken, "Click on the link below to activate your account."));
            mailService.sendHtmlMessage("METEOR : activate your account", texte, utilisateur.getEmail());
        } catch (MessagingException e) {
            logger.error("Echec envoi mail validation pour utilisateur : "+utilisateur.getId(), e);
            throw new EnvoiLienException();
        }
    }

    public void envoyerLienResetPassword(User utilisateur) throws EnvoiLienException {
        UserValidationToken resetToken = new UserValidationToken(UUID.randomUUID().toString(), utilisateur, RESET_PASSWORD, tokenValidationExpirationInSeconde);
        userValidationTokenRepository.save(resetToken);
        try {
            String texte = mailTemplate
                    .replace("${METEOR_BASE_URL}", baseUrl)
                    .replace("${METEOR_TITLE}", "METEOR")
                    .replace("${MAIL_CONTENT}",
                            buildValidationEmail(resetToken, "Click on the link below to reset your password."));
            mailService.sendHtmlMessage("METEOR : reset your password", texte, utilisateur.getEmail());
        } catch (MessagingException e) {
            logger.error("Echec envoi mail validation pour utilisateur : "+utilisateur.getId(), e);
            throw new EnvoiLienException();
        }
    }

    /** Prévient le propriétaire d'une adresse déjà enregistrée qu'une inscription a été tentée. */
    public void envoyerMailCompteExistant(User utilisateur) throws EnvoiLienException {
        String url = baseUrl + "/lost-password";
        String contenu = String.format("<div class=\"bloc\">\n" +
                "    <p>\n" +
                "        <b>Someone, maybe you, tried to sign up with this address, which already has a METEOR account.</b>\n" +
                "    </p>\n" +
                "    <p>If you forgot your password, reset your password here:</p>\n" +
                "    <a href=\"%s\">%1$s</a>\n" +
                "    <p>Otherwise, you can ignore this email.</p>\n" +
                "</div>", url);
        try {
            String texte = mailTemplate
                    .replace("${METEOR_BASE_URL}", baseUrl)
                    .replace("${METEOR_TITLE}", "METEOR")
                    .replace("${MAIL_CONTENT}", contenu);
            mailService.sendHtmlMessage("METEOR : you already have an account", texte, utilisateur.getEmail());
        } catch (MessagingException e) {
            logger.error("Echec envoi mail compte existant pour utilisateur : " + utilisateur.getId(), e);
            throw new EnvoiLienException();
        }
    }

    public Optional<UserValidationToken> checkToken(String idToken, UserValidationTokenType tokenType) throws TokenExpireException {
        Optional<UserValidationToken> userToken = userValidationTokenRepository.findByIdAndTokenType(idToken, tokenType);
        if(userToken.isPresent()){
            UserValidationToken userValidationToken = userToken.get();
            if(userValidationToken.getExpiryDate().isBefore(LocalDateTime.now())){
                throw new TokenExpireException();
            }
        }
        return userToken;
    }

    public void deleteToken(UserValidationToken userValidationToken) {
        userValidationTokenRepository.delete(userValidationToken);
    }

    public void renvoyerActivation(String idToken) throws EnvoiLienException {
        Optional<UserValidationToken> oldToken = userValidationTokenRepository.findByIdAndTokenType(idToken, CREATION_COMPTE);
        if(oldToken.isPresent()){
            envoyerLienValidation(oldToken.get().getUtilisateur());
            userValidationTokenRepository.delete(oldToken.get());
        } else {
            throw new IllegalArgumentException("Token ot found");
        }
    }
}
