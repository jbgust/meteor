package com.rocketmotordesign.security.repository;

import com.rocketmotordesign.security.models.User;
import org.springframework.data.domain.Limit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.rest.core.annotation.RepositoryRestResource;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@RepositoryRestResource(exported = false)
@Repository
public interface UserRepository extends JpaRepository<User, Long> {
	Optional<User> findByEmail(String email);
	Optional<User> findByStripeCustomerId(String stripeCustomerId);

	@Modifying
	@Query("update User u set u.derniereConnexion=current_timestamp where u.email=:email")
	void logDateConnexion(@Param("email") String email);

	@Modifying
	@Query("update User u set u.dataExportedAt=:exportedAt where u.email=:email")
	void logDataExport(@Param("email") String email, @Param("exportedAt") LocalDateTime exportedAt);

	@Query(
			value = "select u.* FROM users u " +
					"LEFT JOIN user_validation_token t on t.user_id=u.id " +
					"WHERE t.id is null and compte_valide=false",
			nativeQuery = true)
	List<User> getUsersNonValideSansToken();

	List<User> findUserByReceiveNewsletterIsTrueAndCompteValideIsTrueOrderByIdAsc();

	/** Valid and not banned users who have not received the migration mail yet. */
	List<User> findByCompteValideIsTrueAndBanIsFalseAndMigrationMailSentAtIsNullOrderByIdAsc(Limit limit);

	long countByCompteValideIsTrueAndBanIsFalse();

	long countByCompteValideIsTrueAndBanIsFalseAndMigrationMailSentAtIsNull();
}
