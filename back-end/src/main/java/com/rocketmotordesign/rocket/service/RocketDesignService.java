package com.rocketmotordesign.rocket.service;

import com.rocketmotordesign.rocket.entity.RocketDesign;
import com.rocketmotordesign.rocket.repository.RocketDesignRepository;
import com.rocketmotordesign.rocket.request.SaveRocketRequest;
import com.rocketmotordesign.rocket.response.SavedRocket;
import com.rocketmotordesign.security.models.User;
import com.rocketmotordesign.security.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

import java.util.List;
import java.util.UUID;

/**
 * Rockets saved by the users: each user only sees and changes his own rockets.
 */
@Service
public class RocketDesignService {

    static final int MAX_NAME_LENGTH = 256;
    static final int MAX_DESCRIPTION_LENGTH = 1000;
    // a thrust curve of 5000 points is about 250 KB
    static final int MAX_JSON_LENGTH = 1_000_000;

    private final RocketDesignRepository repository;
    private final UserRepository userRepository;
    private final JsonMapper jsonMapper = JsonMapper.builder().build();

    public RocketDesignService(RocketDesignRepository repository, UserRepository userRepository) {
        this.repository = repository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<SavedRocket> findAll(String email) {
        return repository.findByOwnerEmailOrderByNameAsc(email).stream()
                .map(this::toSavedRocket)
                .toList();
    }

    @Transactional
    public SavedRocket create(SaveRocketRequest request, String email) {
        String json = validate(request);
        if (repository.existsByNameAndOwnerEmail(request.name().trim(), email)) {
            throw new InvalidRocketDesignException("A rocket with this name already exists");
        }
        User owner = userRepository.findByEmail(email).orElseThrow(RocketDesignNotFoundException::new);
        return toSavedRocket(repository.save(new RocketDesign(request.name().trim(), request.description(), json, owner)));
    }

    @Transactional
    public SavedRocket update(UUID id, SaveRocketRequest request, String email) {
        String json = validate(request);
        RocketDesign rocket = repository.findByIdAndOwnerEmail(id, email).orElseThrow(RocketDesignNotFoundException::new);
        if (repository.existsByNameAndOwnerEmailAndIdNot(request.name().trim(), email, id)) {
            throw new InvalidRocketDesignException("A rocket with this name already exists");
        }
        rocket.setName(request.name().trim());
        rocket.setDescription(request.description());
        rocket.setJson(json);
        return toSavedRocket(repository.save(rocket));
    }

    @Transactional
    public void delete(UUID id, String email) {
        repository.delete(repository.findByIdAndOwnerEmail(id, email).orElseThrow(RocketDesignNotFoundException::new));
    }

    private String validate(SaveRocketRequest request) {
        if (request.name() == null || request.name().isBlank()) {
            throw new InvalidRocketDesignException("Rocket name is required");
        }
        if (request.name().trim().length() > MAX_NAME_LENGTH) {
            throw new InvalidRocketDesignException("Rocket name should have at most " + MAX_NAME_LENGTH + " characters");
        }
        if (request.description() != null && request.description().length() > MAX_DESCRIPTION_LENGTH) {
            throw new InvalidRocketDesignException("Rocket description should have at most " + MAX_DESCRIPTION_LENGTH + " characters");
        }
        if (request.rocket() == null || !request.rocket().isObject()) {
            throw new InvalidRocketDesignException("Rocket configuration is required");
        }
        String json = jsonMapper.writeValueAsString(request.rocket());
        if (json.length() > MAX_JSON_LENGTH) {
            throw new InvalidRocketDesignException("Rocket configuration is too big");
        }
        return json;
    }

    private SavedRocket toSavedRocket(RocketDesign rocket) {
        JsonNode json = jsonMapper.readTree(rocket.getJson());
        return new SavedRocket(rocket.getId(), rocket.getName(), rocket.getDescription(), json);
    }
}
