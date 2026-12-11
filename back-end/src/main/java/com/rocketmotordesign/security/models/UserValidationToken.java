package com.rocketmotordesign.security.models;

import jakarta.persistence.*;
import java.time.LocalDateTime;

import static java.time.temporal.ChronoUnit.SECONDS;

@Entity
@Table(name = "user_validation_token")
public class UserValidationToken {

    @Id
    private String id;

    // several tokens per user, as in the database (activation and reset links)
    @ManyToOne(targetEntity = User.class, fetch = FetchType.EAGER)
    @JoinColumn(nullable = false, name = "user_id")
    private User utilisateur;

    private LocalDateTime expiryDate;

    @Enumerated(EnumType.STRING)
    private UserValidationTokenType tokenType;

    private UserValidationToken() {
    }

    public UserValidationToken(String id, User utilisateur, UserValidationTokenType tokenType, long expirationInSeconde) {
        this.id = id;
        this.utilisateur = utilisateur;
        this.tokenType = tokenType;
        this.expiryDate = LocalDateTime.now().plus(expirationInSeconde, SECONDS);
    }

    public String getId() {
        return id;
    }

    public User getUtilisateur() {
        return utilisateur;
    }

    public LocalDateTime getExpiryDate() {
        return expiryDate;
    }

    public UserValidationTokenType getTokenType() {
        return tokenType;
    }

    public void setTokenType(UserValidationTokenType tokenType) {
        this.tokenType = tokenType;
    }
}
