package com.rocketmotordesign.security.repository;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithUserDetails;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.containsInAnyOrder;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Les repositories de sécurité (comptes, rôles, jetons de validation) ne doivent jamais être
 * exposés par Spring Data REST : ils permettraient à un simple utilisateur de lire les comptes,
 * de voler un jeton de réinitialisation ou de se donner le rôle administrateur.
 */
@SpringBootTest
@AutoConfigureMockMvc
@WithUserDetails(value = "test@meteor.fr", userDetailsServiceBeanName = "userDetailsServiceImpl")
class SecurityRepositoriesNotExportedIT {

    @Autowired
    private MockMvc mvc;

    @ParameterizedTest
    @ValueSource(strings = {"/users", "/users/1", "/roles", "/roles/2", "/userValidationTokens"})
    void shouldNotExposeSecurityRepositories(String path) throws Exception {
        mvc.perform(get(path)).andExpect(status().isNotFound());
    }

    @Test
    void shouldNotAllowToGrantAdminRole() throws Exception {
        mvc.perform(post("/users/1/roles")
                        .contentType("text/uri-list")
                        .content("/roles/2"))
                .andExpect(status().isNotFound());
    }

    @Test
    void shouldNotAllowToPatchAnotherUser() throws Exception {
        mvc.perform(patch("/users/2")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"ban\": true}"))
                .andExpect(status().isNotFound());
    }

    @ParameterizedTest
    @ValueSource(strings = {
            "/motors|{\"name\": \"motor\", \"description\": \"d\", \"json\": \"{}\"}",
            "/propellants|{\"name\": \"propellant\", \"description\": \"d\", \"json\": \"{}\", \"unit\": \"SI\"}"})
    void shouldNeitherSerializeNorEraseOwner(String pathAndBody) throws Exception {
        // L'utilisateur n'étant plus exporté, le propriétaire n'est plus un lien : il ne doit ni
        // apparaître dans le JSON (hash du mot de passe), ni être effacé par un PUT.
        String[] parts = pathAndBody.split("\\|");
        String location = mvc.perform(post(parts[0]).contentType(MediaType.APPLICATION_JSON).content(parts[1]))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.owner").doesNotExist())
                .andReturn().getResponse().getHeader("Location");

        mvc.perform(get(location))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.owner").doesNotExist());
        mvc.perform(put(location).contentType(MediaType.APPLICATION_JSON).content(parts[1]))
                .andExpect(status().is2xxSuccessful());
        mvc.perform(delete(location)).andExpect(status().isNoContent());
    }

    @Test
    void shouldOnlyExportExpectedRepositories() throws Exception {
        // Garde-fou : tout nouveau repository exporté par Spring Data REST doit être ajouté
        // ici volontairement, après vérification du contrôle d'accès.
        mvc.perform(get("/").accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$._links.keys()", containsInAnyOrder("motors", "meteorPropellants", "profile")));
    }
}
