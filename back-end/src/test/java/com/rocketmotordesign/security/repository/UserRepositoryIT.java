package com.rocketmotordesign.security.repository;

import com.rocketmotordesign.security.models.Role;
import com.rocketmotordesign.security.models.User;
import com.rocketmotordesign.security.models.UserValidationToken;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.jpa.test.autoconfigure.TestEntityManager;
import org.springframework.test.context.junit.jupiter.SpringExtension;

import org.springframework.data.domain.Limit;

import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;
import java.util.UUID;

import static com.rocketmotordesign.security.models.UserValidationTokenType.CREATION_COMPTE;
import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest
@ExtendWith(SpringExtension.class)
class UserRepositoryIT {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private TestEntityManager testEntityManager;

    @Test
    void doitSupprimerLesUtilisateursNonValide() {
        //GIVEN

        //utilisateur a conserver
        avecToken(avecUtilisateurInvalide("user1@test.it"));
        avecUtilisateurValide("user2@test.it");

        //utilisateur a supprimer
        User userASupprimer = avecUtilisateurInvalide("userASupprimer1@test.it");

        //WHEN
        List<User> usersInvalideSansToken = userRepository.getUsersNonValideSansToken();

        //THEN
        assertThat(usersInvalideSansToken)
                .extracting(User::getEmail)
                .containsExactly(userASupprimer.getEmail());
    }

    @Test
    void shouldListUserForNewsletter() {
        avecUtilisateur("newsletter11@test.it", true, true);
        avecUtilisateur("newsletter1@test.it", true, true);
        avecUtilisateur("newsletter111@test.it", true, true);

        avecUtilisateur("newsletter2@test.it", true, false);
        avecUtilisateur("newsletter3@test.it", false, true);
        avecUtilisateur("newsletter4@test.it", false, true);

        List<User> users = userRepository.findUserByReceiveNewsletterIsTrueAndCompteValideIsTrueOrderByIdAsc();

        assertThat(users)
                .extracting(User::getEmail)
                .containsSequence(
                        "newsletter11@test.it", "newsletter1@test.it", "newsletter111@test.it")
                .doesNotContain(
                        "newsletter2@test.it",
                        "newsletter3@test.it",
                        "newsletter4@test.it");
    }

    @Test
    void shouldListTheValidUsersStillToNotifyOfTheMigration() {
        avecUtilisateur("migration1@test.it", true, false);
        avecUtilisateurValide("migration2@test.it");
        avecUtilisateurValide("migration3@test.it");
        User alreadyNotified = avecUtilisateurValide("migrationDeja@test.it");
        alreadyNotified.setMigrationMailSentAt(LocalDateTime.now());
        testEntityManager.persistAndFlush(alreadyNotified);
        avecUtilisateurInvalide("migrationInvalide@test.it");
        User banned = avecUtilisateurValide("migrationBanni@test.it");
        banned.setBan(true);
        testEntityManager.persistAndFlush(banned);
        long total = userRepository.countByCompteValideIsTrueAndBanIsFalse();
        long remaining = userRepository.countByCompteValideIsTrueAndBanIsFalseAndMigrationMailSentAtIsNull();

        List<User> all = userRepository.findByCompteValideIsTrueAndBanIsFalseAndMigrationMailSentAtIsNullOrderByIdAsc(Limit.of(1000));
        List<User> firstTwo = userRepository.findByCompteValideIsTrueAndBanIsFalseAndMigrationMailSentAtIsNullOrderByIdAsc(Limit.of(2));

        assertThat(all)
                .extracting(User::getEmail)
                .containsSequence("migration1@test.it", "migration2@test.it", "migration3@test.it")
                .doesNotContain("migrationDeja@test.it", "migrationInvalide@test.it", "migrationBanni@test.it");
        assertThat(firstTwo).containsExactlyElementsOf(all.subList(0, 2));
        assertThat(remaining).isEqualTo(all.size());
        assertThat(total).isEqualTo(remaining + 1);
    }

    private User avecUtilisateur(String email, boolean valid, boolean newsletter) {
        Role role = testEntityManager.find(Role.class, 1);

        User user = new User(email, "passwd");
        user.setCompteValide(valid);
        user.setReceiveNewsletter(newsletter);
        user.setRoles(Collections.singleton(role));
        testEntityManager.persistAndFlush(user);
        return user;
    }

    private User avecUtilisateurInvalide(String email) {
        return avecUtilisateur(email, false, true);
    }

    private User avecUtilisateurValide(String email) {
        return avecUtilisateur(email, true, true);
    }

    private void avecToken(User user) {
            testEntityManager.persist(new UserValidationToken(UUID.randomUUID().toString(), user, CREATION_COMPTE, 10));
    }
}
