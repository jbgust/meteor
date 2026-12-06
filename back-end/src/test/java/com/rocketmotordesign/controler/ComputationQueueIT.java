package com.rocketmotordesign.controler;

import com.rocketmotordesign.controler.request.FinocylComputationRequest;
import com.rocketmotordesign.controler.request.HollowComputationRequest;
import com.rocketmotordesign.controler.request.StarGrainComputationRequest;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.junit.jupiter.SpringExtension;
import org.springframework.test.web.servlet.MockMvc;
import tools.jackson.databind.ObjectMapper;
import tools.jackson.databind.json.JsonMapper;

import static com.rocketmotordesign.utils.TestHelper.*;
import static org.hamcrest.Matchers.is;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * No slot for the heavy computations: they are rejected at once, the other grains are not queued.
 */
@ExtendWith(SpringExtension.class)
@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(properties = {"computation.heavy.max.concurrent=0", "computation.heavy.max.wait.millis=0"})
@WithMockUser("spring")
class ComputationQueueIT extends LegacySRMPropellant {

    @Autowired
    private MockMvc mvc;
    private final ObjectMapper jsonObjectMapper = JsonMapper.builder().build();

    @Test
    void shouldAnswerServiceUnavailableWhenTheServerIsBusy() throws Exception {
        StarGrainComputationRequest request = getDefaultStarGrainRequest();

        mvc.perform(post("/compute/star")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(jsonObjectMapper.writeValueAsString(request)))
                .andExpect(status().isServiceUnavailable())
                .andExpect(jsonPath("$.message", is("METEOR is busy, too many computations are running.")))
                .andExpect(jsonPath("$.detail", is("Please try again in a few moments.")));
    }

    @Test
    void shouldQueueTheFinocylComputation() throws Exception {
        FinocylComputationRequest request = getDefaultFinocylRequest();

        mvc.perform(post("/compute/finocyl")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(jsonObjectMapper.writeValueAsString(request)))
                .andExpect(status().isServiceUnavailable());
    }

    @Test
    void shouldNotQueueTheHollowCylinderComputation() throws Exception {
        HollowComputationRequest request = getDefaultRequest();

        mvc.perform(post("/compute")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(jsonObjectMapper.writeValueAsString(request)))
                .andExpect(status().isOk());
    }
}
