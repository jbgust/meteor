package com.rocketmotordesign.rocket.entity;

import com.rocketmotordesign.security.models.User;
import jakarta.persistence.*;

import java.util.UUID;

/**
 * Rocket saved by a user: the JSON is the rocket computation request (structure, motor with its thrust curve, flight).
 */
@Entity
@Table(
        name = "rocket",
        uniqueConstraints = @UniqueConstraint(columnNames = {"name", "owner_id"})
)
public class RocketDesign {

    @Id
    @GeneratedValue
    private UUID id;

    @Column(nullable = false, length = 256)
    private String name;

    @Column(length = 1000)
    private String description;

    @ManyToOne(optional = false)
    @JoinColumn(name = "owner_id", nullable = false)
    private User owner;

    // text and not a JSON column: H2 (tests) would store the text as a JSON string value
    @Column(name = "json_rocket", columnDefinition = "longtext", nullable = false)
    private String json;

    public RocketDesign(String name, String description, String json, User owner) {
        this.name = name;
        this.description = description;
        this.json = json;
        this.owner = owner;
    }

    protected RocketDesign() {
    }

    public UUID getId() {
        return id;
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

    public User getOwner() {
        return owner;
    }
}
