package com.rocketmotordesign.admin.service;

import com.rocketmotordesign.security.models.User;
import com.rocketmotordesign.security.repository.UserRepository;
import com.rocketmotordesign.security.services.IMailService;
import jakarta.mail.Address;
import jakarta.mail.MessagingException;
import jakarta.mail.SendFailedException;
import jakarta.mail.internet.AddressException;
import jakarta.mail.internet.InternetAddress;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.core.io.ClassPathResource;
import org.springframework.data.domain.Limit;
import org.springframework.mail.MailSendException;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.BDDMockito.given;
import static org.mockito.BDDMockito.willThrow;
import static org.mockito.Mockito.*;

class MigrationMailServiceTest {

    private static final String METEOR_URL = "https://meteor.test";
    private static final String SERVERLESS_URL = "https://rocketry.test";
    private static final LocalDate END_DATE = LocalDate.now().plusMonths(3).withDayOfMonth(15);

    private UserRepository userRepository;
    private IMailService mailService;
    private MigrationMailService migrationMailService;

    @BeforeEach
    void setUp() {
        userRepository = mock(UserRepository.class);
        mailService = mock(IMailService.class);
        migrationMailService = new MigrationMailService(userRepository, mailService, METEOR_URL, SERVERLESS_URL + "/",
                new ClassPathResource("mail/mailModel.html"), new ClassPathResource("mail/migrationContent.html"));
    }

    @Test
    void shouldBuildTheMailInEnglishThenFrenchSpanishAndItalian() {
        MigrationMail mail = migrationMailService.preview(END_DATE);

        assertThat(mail.subject()).startsWith("METEOR is moving");
        String html = mail.html();
        int english = html.indexOf("lang=\"en\"");
        int french = html.indexOf("lang=\"fr\"");
        int spanish = html.indexOf("lang=\"es\"");
        int italian = html.indexOf("lang=\"it\"");
        assertThat(english).isPositive();
        assertThat(english).isLessThan(french);
        assertThat(french).isLessThan(spanish);
        assertThat(spanish).isLessThan(italian);
    }

    @Test
    void shouldGiveTheTransferProcedureWithTheLabelsOfTheApplication() {
        String html = migrationMailService.preview(END_DATE).html();

        assertThat(html)
                .contains("href=\"" + METEOR_URL + "/signin\"")
                .contains("href=\"" + METEOR_URL + "/lost-password\"")
                .contains("href=\"" + SERVERLESS_URL + "/backup\"")
                .contains("Export my data", "Exporter mes données", "Exportar mis datos", "Esporta i miei dati")
                .contains("Backup", "Sauvegarde", "Copia de seguridad")
                .doesNotContain("${");
    }

    @Test
    void shouldGiveTheEndOfServiceDateInEachLanguage() {
        String html = migrationMailService.preview(LocalDate.of(2099, 3, 31)).html();

        assertThat(html)
                .contains("March 31, 2099")
                .contains("31 mars 2099")
                .contains("31 de marzo de 2099")
                .contains("31 marzo 2099");
    }

    @Test
    void shouldPresentTheNewFeaturesOfRocketryInEachLanguage() {
        String html = migrationMailService.preview(END_DATE).html();

        assertThat(html)
                .contains("What's new", "Les nouveautés", "Novedades", "Le novità")
                .contains("identical", "identiques", "idénticos", "identici")
                .contains("Rocket design", "Conception fusée", "Diseño de cohetes", "Progettazione del razzo")
                .contains("href=\"https://www.thrustcurve.org/\"")
                .contains("Aerotech, Cesaroni");
    }

    @Test
    void shouldRefuseAMissingOrPastEndOfServiceDate() {
        assertThatThrownBy(() -> migrationMailService.preview(null)).isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> migrationMailService.preview(LocalDate.now().minusDays(1)))
                .isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> migrationMailService.sendNextBatch(10, null)).isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> migrationMailService.sendTest("admin@meteor.test", null))
                .isInstanceOf(IllegalArgumentException.class);
        verifyNoInteractions(mailService, userRepository);
    }

    @Test
    void shouldSendTheMailToTheNextUsersAndRememberThem() throws MessagingException {
        User first = user(1L, "first@meteor.test");
        User second = user(2L, "second@meteor.test");
        given(userRepository.findByCompteValideIsTrueAndBanIsFalseAndMigrationMailSentAtIsNullOrderByIdAsc(Limit.of(2)))
                .willReturn(List.of(first, second));
        given(userRepository.countByCompteValideIsTrueAndBanIsFalseAndMigrationMailSentAtIsNull()).willReturn(5L);

        MigrationMailBatchResult result = migrationMailService.sendNextBatch(2, END_DATE);

        MigrationMail mail = migrationMailService.preview(END_DATE);
        verify(mailService).sendHtmlMessage(mail.subject(), mail.html(), "first@meteor.test");
        verify(mailService).sendHtmlMessage(mail.subject(), mail.html(), "second@meteor.test");
        assertThat(first.getMigrationMailSentAt()).isNotNull();
        assertThat(second.getMigrationMailSentAt()).isNotNull();
        verify(userRepository).save(first);
        verify(userRepository).save(second);
        assertThat(result).isEqualTo(new MigrationMailBatchResult(2, 0, 0, 5L));
    }

    @Test
    void shouldKeepAUserToNotifyWhenTheMailFails() throws MessagingException {
        User failing = user(1L, "failing@meteor.test");
        User other = user(2L, "other@meteor.test");
        given(userRepository.findByCompteValideIsTrueAndBanIsFalseAndMigrationMailSentAtIsNullOrderByIdAsc(any()))
                .willReturn(List.of(failing, other));
        willThrow(new MessagingException("SMTP down"))
                .given(mailService).sendHtmlMessage(anyString(), anyString(), eq("failing@meteor.test"));

        MigrationMailBatchResult result = migrationMailService.sendNextBatch(10, END_DATE);

        assertThat(failing.getMigrationMailSentAt()).isNull();
        verify(userRepository, never()).save(failing);
        assertThat(other.getMigrationMailSentAt()).isNotNull();
        assertThat(result.sent()).isEqualTo(1);
        assertThat(result.failed()).isEqualTo(1);
    }

    @Test
    void shouldMarkAUserWithAnInvalidAddressAsNotifiedSoTheNextBatchesSkipIt() throws Exception {
        User invalid = user(1L, "invalid@meteor.test");
        User other = user(2L, "other@meteor.test");
        given(userRepository.findByCompteValideIsTrueAndBanIsFalseAndMigrationMailSentAtIsNullOrderByIdAsc(any()))
                .willReturn(List.of(invalid, other));
        willThrow(rejectedBySmtpServer("invalid@meteor.test"))
                .given(mailService).sendHtmlMessage(anyString(), anyString(), eq("invalid@meteor.test"));

        MigrationMailBatchResult result = migrationMailService.sendNextBatch(10, END_DATE);

        assertThat(invalid.getMigrationMailSentAt()).isNotNull();
        verify(userRepository).save(invalid);
        assertThat(other.getMigrationMailSentAt()).isNotNull();
        assertThat(result.sent()).isEqualTo(1);
        assertThat(result.failed()).isZero();
        assertThat(result.invalidAddress()).isEqualTo(1);
    }

    @Test
    void shouldRecognizeAnInvalidAddress() throws Exception {
        SendFailedException invalidAddresses = invalidAddresses("invalid@meteor.test");

        assertThat(MigrationMailService.isInvalidAddress(invalidAddresses)).isTrue();
        assertThat(MigrationMailService.isInvalidAddress(rejectedBySmtpServer("invalid@meteor.test"))).isTrue();
        assertThat(MigrationMailService.isInvalidAddress(new MessagingException("wrapped", invalidAddresses))).isTrue();
        assertThat(MigrationMailService.isInvalidAddress(new AddressException("Illegal address", "not an address"))).isTrue();
    }

    @Test
    void shouldNotTakeAnotherFailureForAnInvalidAddress() {
        assertThat(MigrationMailService.isInvalidAddress(new MessagingException("SMTP down"))).isFalse();
        assertThat(MigrationMailService.isInvalidAddress(new SendFailedException("Sending failed"))).isFalse();
        assertThat(MigrationMailService.isInvalidAddress(new MailSendException(
                Map.of(new Object(), new MessagingException("Could not connect to SMTP host"))))).isFalse();
    }

    /** What Spring throws when the SMTP server rejects the receiver: "Failed messages: SendFailedException: Invalid Addresses". */
    private static MailSendException rejectedBySmtpServer(String address) throws AddressException {
        return new MailSendException(Map.of(new Object(), invalidAddresses(address)));
    }

    private static SendFailedException invalidAddresses(String address) throws AddressException {
        Address[] invalid = {new InternetAddress(address)};
        return new SendFailedException("Invalid Addresses", null, new Address[0], new Address[0], invalid);
    }

    @ParameterizedTest
    @ValueSource(ints = {0, -1, MigrationMailService.MAX_BATCH_SIZE + 1})
    void shouldRefuseABatchSizeOutOfBounds(int batchSize) {
        assertThatThrownBy(() -> migrationMailService.sendNextBatch(batchSize, END_DATE))
                .isInstanceOf(IllegalArgumentException.class);
        verifyNoInteractions(mailService);
    }

    @Test
    void shouldSendATestMailWithoutMarkingAnyUser() throws MessagingException {
        migrationMailService.sendTest("admin@meteor.test", END_DATE);

        MigrationMail mail = migrationMailService.preview(END_DATE);
        verify(mailService).sendHtmlMessage(mail.subject(), mail.html(), "admin@meteor.test");
        verifyNoInteractions(userRepository);
    }

    @Test
    void shouldRefuseATestMailWithoutReceiver() {
        assertThatThrownBy(() -> migrationMailService.sendTest(" ", END_DATE))
                .isInstanceOf(IllegalArgumentException.class);
        verifyNoInteractions(mailService);
    }

    @Test
    void shouldGiveTheNumberOfUsersToNotify() {
        given(userRepository.countByCompteValideIsTrueAndBanIsFalse()).willReturn(120L);
        given(userRepository.countByCompteValideIsTrueAndBanIsFalseAndMigrationMailSentAtIsNull()).willReturn(80L);

        assertThat(migrationMailService.status()).isEqualTo(new MigrationMailStatus(120L, 80L));
    }

    private static User user(long id, String email) {
        User user = new User(email, "pwd");
        user.setId(id);
        user.setCompteValide(true);
        return user;
    }
}
