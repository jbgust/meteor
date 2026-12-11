package com.rocketmotordesign.security;

import com.rocketmotordesign.motor.entity.Motor;
import com.rocketmotordesign.motor.repository.MotorRepository;
import com.rocketmotordesign.propellant.entity.MeteorPropellant;
import com.rocketmotordesign.propellant.repository.MeteorPropellantRepository;
import com.rocketmotordesign.security.models.User;
import com.rocketmotordesign.security.repository.UserRepository;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithUserDetails;
import org.springframework.test.web.servlet.MockMvc;

import java.util.UUID;

import static com.rocketmotordesign.service.MeasureUnit.SI;
import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.is;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Un utilisateur ne peut ni lire, ni modifier, ni supprimer les moteurs et propergols
 * d'un autre utilisateur, même s'il connaît leur identifiant (IDOR).
 */
@SpringBootTest
@AutoConfigureMockMvc
@WithUserDetails(value = "test@meteor.fr", userDetailsServiceBeanName = "userDetailsServiceImpl")
class OwnedResourcesAccessIT {

    private static final String MOTOR_BODY = "{\"name\": \"hacked\", \"description\": \"hacked\", \"json\": \"{}\"}";
    private static final String PROPELLANT_BODY = "{\"name\": \"hacked\", \"description\": \"hacked\", \"json\": \"{}\", \"unit\": \"SI\"}";

    @Autowired
    private MockMvc mvc;

    @Autowired
    private MotorRepository motorRepository;

    @Autowired
    private MeteorPropellantRepository propellantRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private EntityManager entityManager;

    private UUID motorOfAnotherUser;
    private UUID propellantOfAnotherUser;

    @BeforeEach
    void setUp() {
        motorRepository.deleteAll();
        propellantRepository.deleteAll();
        User anotherUser = userRepository.findByEmail("another-user@meteor.fr").orElseThrow();

        Motor motor = motorRepository.save(new Motor("motor of another user", "private", "{}"));
        motor.setOwner(anotherUser);
        motorOfAnotherUser = motorRepository.save(motor).getId();

        MeteorPropellant propellant = propellantRepository.save(new MeteorPropellant("propellant of another user", "private", "{}", SI));
        propellant.setOwner(anotherUser);
        propellantOfAnotherUser = propellantRepository.save(propellant).getId();
    }

    @Test
    void shouldNotReadMotorOfAnotherUser() throws Exception {
        mvc.perform(get("/motors/" + motorOfAnotherUser)).andExpect(status().isNotFound());
    }

    @Test
    void shouldNotUpdateMotorOfAnotherUser() throws Exception {
        mvc.perform(put("/motors/" + motorOfAnotherUser).contentType(MediaType.APPLICATION_JSON).content(MOTOR_BODY));
        mvc.perform(patch("/motors/" + motorOfAnotherUser).contentType(MediaType.APPLICATION_JSON).content(MOTOR_BODY))
                .andExpect(status().isNotFound());
        mvc.perform(post("/motors").contentType(MediaType.APPLICATION_JSON)
                .content("{\"id\": \"" + motorOfAnotherUser + "\", \"name\": \"hacked\", \"description\": \"hacked\", \"json\": \"{}\"}"));

        assertMotorOfAnotherUserIsUntouched();
    }

    @Test
    void shouldNotDeleteMotorOfAnotherUser() throws Exception {
        mvc.perform(delete("/motors/" + motorOfAnotherUser)).andExpect(status().isNotFound());

        assertMotorOfAnotherUserIsUntouched();
    }

    @Test
    void shouldNotReadPropellantOfAnotherUser() throws Exception {
        mvc.perform(get("/propellants/" + propellantOfAnotherUser)).andExpect(status().isNotFound());
    }

    @Test
    void shouldNotUpdatePropellantOfAnotherUser() throws Exception {
        mvc.perform(put("/propellants/" + propellantOfAnotherUser).contentType(MediaType.APPLICATION_JSON).content(PROPELLANT_BODY));
        mvc.perform(patch("/propellants/" + propellantOfAnotherUser).contentType(MediaType.APPLICATION_JSON).content(PROPELLANT_BODY))
                .andExpect(status().isNotFound());
        mvc.perform(post("/propellants").contentType(MediaType.APPLICATION_JSON)
                .content("{\"id\": \"" + propellantOfAnotherUser + "\", \"name\": \"hacked\", \"description\": \"hacked\", \"json\": \"{}\", \"unit\": \"SI\"}"));

        assertPropellantOfAnotherUserIsUntouched();
    }

    @Test
    void shouldNotDeletePropellantOfAnotherUser() throws Exception {
        mvc.perform(delete("/propellants/" + propellantOfAnotherUser)).andExpect(status().isNotFound());

        assertPropellantOfAnotherUserIsUntouched();
    }

    @Test
    void shouldStillManageOwnMotor() throws Exception {
        String location = mvc.perform(post("/motors").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\": \"mine\", \"description\": \"d\", \"json\": \"{}\"}"))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getHeader("Location");

        mvc.perform(get(location)).andExpect(status().isOk()).andExpect(jsonPath("$.name", is("mine")));
        mvc.perform(put(location).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\": \"renamed\", \"description\": \"d\", \"json\": \"{}\"}"))
                .andExpect(status().is2xxSuccessful());
        mvc.perform(get(location)).andExpect(jsonPath("$.name", is("renamed")));
        mvc.perform(delete(location)).andExpect(status().isNoContent());
        mvc.perform(get(location)).andExpect(status().isNotFound());
    }

    @Test
    void shouldStillManageOwnPropellant() throws Exception {
        String location = mvc.perform(post("/propellants").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\": \"mine\", \"description\": \"d\", \"json\": \"{}\", \"unit\": \"SI\"}"))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getHeader("Location");

        mvc.perform(get(location)).andExpect(status().isOk()).andExpect(jsonPath("$.name", is("mine")));
        mvc.perform(put(location).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\": \"renamed\", \"description\": \"d\", \"json\": \"{}\", \"unit\": \"SI\"}"))
                .andExpect(status().is2xxSuccessful());
        mvc.perform(get(location)).andExpect(jsonPath("$.name", is("renamed")));
        mvc.perform(delete(location)).andExpect(status().isNoContent());
        mvc.perform(get(location)).andExpect(status().isNotFound());
    }

    private void assertMotorOfAnotherUserIsUntouched() {
        entityManager.clear();
        Motor motor = entityManager.find(Motor.class, motorOfAnotherUser);
        assertThat(motor).isNotNull();
        assertThat(motor.getName()).isEqualTo("motor of another user");
        assertThat(motor.getOwner().getEmail()).isEqualTo("another-user@meteor.fr");
    }

    private void assertPropellantOfAnotherUserIsUntouched() {
        entityManager.clear();
        MeteorPropellant propellant = entityManager.find(MeteorPropellant.class, propellantOfAnotherUser);
        assertThat(propellant).isNotNull();
        assertThat(propellant.getName()).isEqualTo("propellant of another user");
        assertThat(propellant.getOwner().getEmail()).isEqualTo("another-user@meteor.fr");
    }
}
