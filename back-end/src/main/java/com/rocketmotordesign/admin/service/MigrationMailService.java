package com.rocketmotordesign.admin.service;

import com.rocketmotordesign.security.models.User;
import com.rocketmotordesign.security.repository.UserRepository;
import com.rocketmotordesign.security.services.IMailService;
import jakarta.mail.MessagingException;
import org.apache.commons.lang3.StringUtils;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.data.domain.Limit;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.time.format.FormatStyle;
import java.util.List;
import java.util.Locale;
import java.util.Map;

import static com.rocketmotordesign.security.services.ResourceReader.asString;

/**
 * Mass mailing announcing the migration to the serverless METEOR, with the transfer procedure in English, French,
 * Spanish and Italian, and the end of service date of METEOR, entered by the admin. The mail is sent by batches to stay under the quota of the SMTP server; each user who received
 * it is remembered, so a batch never sends it twice and the next batch resumes where the last one stopped.
 */
@Service
public class MigrationMailService {

    public static final int MAX_BATCH_SIZE = 200;

    private static final Logger LOGGER = LoggerFactory.getLogger(MigrationMailService.class);
    private static final String SUBJECT = "METEOR is moving / METEOR déménage / METEOR se muda / METEOR si trasferisce";

    /** Placeholder of the end of service date in the content, by language, and how the date is written in it. */
    private static final Map<String, DateTimeFormatter> END_DATE_FORMATS = Map.of(
            "${END_DATE_EN}", longDate(Locale.ENGLISH),
            "${END_DATE_FR}", longDate(Locale.FRENCH),
            "${END_DATE_ES}", longDate(Locale.forLanguageTag("es")),
            "${END_DATE_IT}", longDate(Locale.ITALIAN));

    private final UserRepository userRepository;
    private final IMailService mailService;
    private final String htmlWithoutDate;

    public MigrationMailService(UserRepository userRepository,
                                IMailService mailService,
                                @Value("${meteor.base-url}") String meteorUrl,
                                @Value("${meteor.serverless-url}") String serverlessUrl,
                                @Value("classpath:mail/mailModel.html") Resource mailModel,
                                @Value("classpath:mail/migrationContent.html") Resource migrationContent) {
        this.userRepository = userRepository;
        this.mailService = mailService;
        this.htmlWithoutDate = buildHtml(withoutTrailingSlash(meteorUrl), withoutTrailingSlash(serverlessUrl),
                asString(mailModel), asString(migrationContent));
    }

    /** The mail as the users receive it, for the end of service date of METEOR (today or later). */
    public MigrationMail preview(LocalDate endDate) {
        if (endDate == null || endDate.isBefore(LocalDate.now())) {
            throw new IllegalArgumentException("The end of service date is required and cannot be in the past");
        }
        String html = htmlWithoutDate;
        for (Map.Entry<String, DateTimeFormatter> format : END_DATE_FORMATS.entrySet()) {
            html = html.replace(format.getKey(), endDate.format(format.getValue()));
        }
        return new MigrationMail(SUBJECT, html);
    }

    public MigrationMailStatus status() {
        return new MigrationMailStatus(
                userRepository.countByCompteValideIsTrueAndBanIsFalse(),
                userRepository.countByCompteValideIsTrueAndBanIsFalseAndMigrationMailSentAtIsNull());
    }

    /** Sends the mail to one address, to check it before the mass mailing: no user is marked as notified. */
    public void sendTest(String receiver, LocalDate endDate) throws MessagingException {
        MigrationMail mail = preview(endDate);
        if (StringUtils.isBlank(receiver)) {
            throw new IllegalArgumentException("A receiver is required");
        }
        mailService.sendHtmlMessage(mail.subject(), mail.html(), receiver.trim());
    }

    /**
     * Sends the mail to the next users who have not received it yet, in the order of their id.
     * A user whose mail fails stays in the users to notify: the next batch tries again.
     */
    public MigrationMailBatchResult sendNextBatch(int batchSize, LocalDate endDate) {
        MigrationMail mail = preview(endDate);
        if (batchSize < 1 || batchSize > MAX_BATCH_SIZE) {
            throw new IllegalArgumentException("The batch size must be between 1 and " + MAX_BATCH_SIZE);
        }
        List<User> users = userRepository
                .findByCompteValideIsTrueAndBanIsFalseAndMigrationMailSentAtIsNullOrderByIdAsc(Limit.of(batchSize));
        int sent = 0;
        int failed = 0;
        for (User user : users) {
            if (send(mail, user)) {
                sent++;
            } else {
                failed++;
            }
        }
        long remaining = userRepository.countByCompteValideIsTrueAndBanIsFalseAndMigrationMailSentAtIsNull();
        LOGGER.info("Migration mail: {} sent, {} failed, {} remaining", sent, failed, remaining);
        return new MigrationMailBatchResult(sent, failed, remaining);
    }

    private boolean send(MigrationMail mail, User user) {
        try {
            mailService.sendHtmlMessage(mail.subject(), mail.html(), user.getEmail());
            user.setMigrationMailSentAt(LocalDateTime.now());
            userRepository.save(user);
            return true;
        } catch (MessagingException | RuntimeException e) {
            LOGGER.error("Failed to send the migration mail to user({})", user.getId(), e);
            return false;
        }
    }

    private static String buildHtml(String meteorUrl, String serverlessUrl, String mailModel, String migrationContent) {
        String content = migrationContent
                .replace("${METEOR_URL}", meteorUrl)
                .replace("${METEOR_HOST}", host(meteorUrl))
                .replace("${SERVERLESS_URL}", serverlessUrl)
                .replace("${SERVERLESS_HOST}", host(serverlessUrl));
        return mailModel
                .replace("${METEOR_BASE_URL}", serverlessUrl)
                .replace("${METEOR_TITLE}", "METEOR")
                .replace("${MAIL_CONTENT}", content);
    }

    private static DateTimeFormatter longDate(Locale locale) {
        return DateTimeFormatter.ofLocalizedDate(FormatStyle.LONG).withLocale(locale);
    }

    private static String withoutTrailingSlash(String url) {
        return StringUtils.removeEnd(url.trim(), "/");
    }

    private static String host(String url) {
        return url.replaceFirst("^https?://", "");
    }
}
