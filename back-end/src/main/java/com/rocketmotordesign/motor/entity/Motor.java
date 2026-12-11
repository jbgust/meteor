package com.rocketmotordesign.motor.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.rocketmotordesign.security.models.User;
import org.springframework.data.annotation.CreatedBy;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.UUID;

@Entity
@Table(
        name = "motor",
        uniqueConstraints = @UniqueConstraint(columnNames = {"name", "owner_id"})
)
@EntityListeners(AuditingEntityListener.class)
public class Motor {

    @Id
    @GeneratedValue
    private UUID id;

    @NotNull
    @Size(max = 256)
    @Column(nullable = false)
    private String name;

    @Size(max = 1000)
    private String description;

    // never serialized (password hash) nor overwritten by a request: set by @CreatedBy only
    @JsonIgnore
    @ManyToOne
    @CreatedBy
    @JoinColumn(name = "owner_id", nullable = false)
    private User owner;

    @Column(name = "json_motor", columnDefinition = "JSON", nullable = false)
    private String json;

    public Motor(String name, String description, String json) {
        this.name = name;
        this.description = description;
        this.json = json;
    }

    protected Motor() {
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getJson() {
        return json;
    }

    public void setJson(String json) {
        this.json = json;
    }

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public User getOwner() {
        return owner;
    }

    public void setOwner(User owner) {
        this.owner = owner;
    }
}
