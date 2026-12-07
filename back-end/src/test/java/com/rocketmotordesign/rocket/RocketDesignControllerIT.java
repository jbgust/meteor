package com.rocketmotordesign.rocket;

import com.rocketmotordesign.rocket.entity.RocketDesign;
import com.rocketmotordesign.rocket.repository.RocketDesignRepository;
import com.rocketmotordesign.security.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithAnonymousUser;
import org.springframework.security.test.context.support.WithUserDetails;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import tools.jackson.databind.ObjectMapper;

import java.util.Map;
import java.util.UUID;

import static com.rocketmotordesign.rocket.RocketTestHelper.getDefaultRocket;
import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@WithUserDetails(value = "test@meteor.fr", userDetailsServiceBeanName = "userDetailsServiceImpl")
class RocketDesignControllerIT {

    @Autowired
    private MockMvc mvc;

    @Autowired
    private RocketDesignRepository repository;

    @Autowired
    private UserRepository userRepository;

    private final ObjectMapper objectMapper = new ObjectMapper();

    @BeforeEach
    void setUp() {
        repository.deleteAll();
    }

    @Test
    void shouldSaveAndListRockets() throws Exception {
        // GIVEN
        save("Rocket B", "second").andExpect(status().isCreated());
        save("Rocket A", "first")
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id", notNullValue()))
                .andExpect(jsonPath("$.name", is("Rocket A")));
        saveForAnotherUser("Rocket of another user");

        // WHEN
        ResultActions resultActions = mvc.perform(get("/rockets"));

        // THEN: only the rockets of the user, sorted by name, the rocket as a JSON object
        resultActions
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].name", contains("Rocket A", "Rocket B")))
                .andExpect(jsonPath("$[0].description", is("first")))
                .andExpect(jsonPath("$[0].rocket.bodyTube.diameter", is(54.0)))
                .andExpect(jsonPath("$[0].rocket.noseCone.shape", is("OGIVE")))
                .andExpect(jsonPath("$[0].rocket.motor.thrustCurve", hasSize(4)));
    }

    @Test
    void shouldUpdateRocket() throws Exception {
        // GIVEN
        String id = objectMapper.readTree(save("Rocket", null).andReturn().getResponse().getContentAsString()).get("id").asString();

        // WHEN
        ResultActions resultActions = mvc.perform(put("/rockets/" + id)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of("name", "Renamed rocket", "description", "updated", "rocket", Map.of("noseCone", Map.of("length", 200))))));

        // THEN
        resultActions
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name", is("Renamed rocket")))
                .andExpect(jsonPath("$.rocket.noseCone.length", is(200)));
        assertThat(repository.findAll()).extracting(RocketDesign::getName).containsExactly("Renamed rocket");
    }

    @Test
    void shouldDeleteRocket() throws Exception {
        // GIVEN
        String id = objectMapper.readTree(save("Rocket", null).andReturn().getResponse().getContentAsString()).get("id").asString();

        // WHEN
        mvc.perform(delete("/rockets/" + id)).andExpect(status().isNoContent());

        // THEN
        assertThat(repository.findAll()).isEmpty();
    }

    @Test
    void shouldNotChangeRocketOfAnotherUser() throws Exception {
        // GIVEN
        UUID id = saveForAnotherUser("Rocket of another user");

        // WHEN / THEN
        mvc.perform(put("/rockets/" + id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("name", "Stolen", "rocket", Map.of()))))
                .andExpect(status().isNotFound());
        mvc.perform(delete("/rockets/" + id)).andExpect(status().isNotFound());

        assertThat(repository.findById(id)).get().extracting(RocketDesign::getName).isEqualTo("Rocket of another user");
    }

    @Test
    void shouldRejectDuplicateName() throws Exception {
        save("Rocket", null).andExpect(status().isCreated());

        save("Rocket", null)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.detail", is("A rocket with this name already exists")));
    }

    @Test
    void shouldAllowSameNameForAnotherUser() throws Exception {
        saveForAnotherUser("Rocket");

        save("Rocket", null).andExpect(status().isCreated());
    }

    @Test
    void shouldRejectRocketWithoutName() throws Exception {
        save(" ", null)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.detail", is("Rocket name is required")));
    }

    @Test
    @WithAnonymousUser
    void shouldRequireAuthentication() throws Exception {
        mvc.perform(get("/rockets")).andExpect(status().isUnauthorized());
    }

    @Test
    @WithUserDetails(value = "another-user@meteor.fr", userDetailsServiceBeanName = "userDetailsServiceImpl")
    void shouldBeReservedToBetaTesters() throws Exception {
        mvc.perform(get("/rockets")).andExpect(status().isForbidden());
        save("Rocket A", "first").andExpect(status().isForbidden());
        mvc.perform(put("/rockets/" + UUID.randomUUID())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isForbidden());
        mvc.perform(delete("/rockets/" + UUID.randomUUID())).andExpect(status().isForbidden());
    }

    private ResultActions save(String name, String description) throws Exception {
        Map<String, Object> request = new java.util.HashMap<>();
        request.put("name", name);
        request.put("description", description);
        request.put("rocket", getDefaultRocket());
        return mvc.perform(post("/rockets")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)));
    }

    private UUID saveForAnotherUser(String name) {
        return repository.save(new RocketDesign(name, null, "{}", userRepository.findByEmail("another-user@meteor.fr").orElseThrow())).getId();
    }
}
