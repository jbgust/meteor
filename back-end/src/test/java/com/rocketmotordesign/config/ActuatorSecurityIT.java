package com.rocketmotordesign.config;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.security.test.context.support.WithUserDetails;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Actuator : info est public, l'état de santé (sans détail) réservé aux utilisateurs connectés ; les métriques Prometheus ne sont
 * lisibles que depuis le réseau Docker du serveur de supervision, pas au travers du proxy (local).
 */
@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(properties = {
        "management.endpoints.web.exposure.include=info,health,prometheus",
        "management.endpoint.prometheus.enabled=true",
        "management.prometheus.metrics.export.enabled=true",
        "management.endpoint.health.show-details=never"
})
class ActuatorSecurityIT {

    @Autowired
    private MockMvc mvc;

    @Test
    void shouldExposeInfoToEveryone() throws Exception {
        mvc.perform(get("/actuator/info")).andExpect(status().isOk());
    }

    @Test
    void shouldRefuseHealthToAnonymous() throws Exception {
        mvc.perform(get("/actuator/health")).andExpect(status().isUnauthorized());
    }

    @Test
    @WithUserDetails(value = "test@meteor.fr", userDetailsServiceBeanName = "userDetailsServiceImpl")
    void shouldShowHealthStatusWithoutDetailsToUsers() throws Exception {
        // UP or DOWN (503) depending on the test SMTP server: only the absence of details matters
        mvc.perform(get("/actuator/health"))
                .andExpect(jsonPath("$.status").exists())
                .andExpect(jsonPath("$.components").doesNotExist());
    }

    @Test
    void shouldRefusePrometheusThroughTheLocalProxy() throws Exception {
        mvc.perform(get("/actuator/prometheus").with(request -> {
                    request.setRemoteAddr("127.0.0.1");
                    return request;
                }))
                .andExpect(status().is4xxClientError());
    }

    @Test
    void shouldExposePrometheusToTheDockerNetwork() throws Exception {
        mvc.perform(get("/actuator/prometheus").with(request -> {
                    request.setRemoteAddr("172.17.0.5");
                    return request;
                }))
                .andExpect(status().isOk());
    }
}
