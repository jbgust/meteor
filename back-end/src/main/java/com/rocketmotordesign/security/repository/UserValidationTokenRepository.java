package com.rocketmotordesign.security.repository;

import com.rocketmotordesign.security.models.UserValidationToken;
import com.rocketmotordesign.security.models.UserValidationTokenType;
import org.springframework.data.rest.core.annotation.RepositoryRestResource;
import org.springframework.data.repository.CrudRepository;

import java.time.LocalDateTime;
import java.util.Optional;

@RepositoryRestResource(exported = false)
public interface UserValidationTokenRepository extends CrudRepository<UserValidationToken, String> {

    Optional<UserValidationToken> findByIdAndTokenType(String id, UserValidationTokenType tokenType);

    int deleteAllByExpiryDateBefore(LocalDateTime dateExpiration);
}
