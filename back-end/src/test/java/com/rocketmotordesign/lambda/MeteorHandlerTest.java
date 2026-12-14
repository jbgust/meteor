package com.rocketmotordesign.lambda;

import com.amazonaws.services.lambda.runtime.events.APIGatewayV2HTTPEvent;
import com.amazonaws.services.lambda.runtime.events.APIGatewayV2HTTPResponse;
import com.rocketmotordesign.api.ApiRouter;
import com.rocketmotordesign.controler.request.HollowComputationRequest;
import com.rocketmotordesign.utils.MockApi;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

import java.nio.charset.StandardCharsets;
import java.util.Base64;

import static com.rocketmotordesign.utils.TestHelper.getDefaultRequest;
import static org.assertj.core.api.Assertions.assertThat;

class MeteorHandlerTest {

    private final MeteorHandler handler = new MeteorHandler(new ApiRouter(MockApi.TEST_CONFIG));

    @Test
    void shouldComputeMotorFromFunctionUrlEvent() {
        HollowComputationRequest request = getDefaultRequest();
        String body = JsonMapper.builder().build().writeValueAsString(request);

        APIGatewayV2HTTPResponse response = handler.handleRequest(event("POST", "/api/compute", body, false), null);

        assertThat(response.getStatusCode()).isEqualTo(200);
        assertThat(response.getBody()).contains("\"motorDescription\":\"L1672\"");
        assertThat(response.getHeaders())
                .containsEntry("Content-Type", "application/json")
                .containsEntry("Cache-Control", "no-store")
                .containsEntry("X-Content-Type-Options", "nosniff");
    }

    @Test
    void shouldDecodeBase64Body() {
        String body = Base64.getEncoder().encodeToString("{\"grainType\":\"UNKNOWN\"}".getBytes(StandardCharsets.UTF_8));

        APIGatewayV2HTTPResponse response = handler.handleRequest(event("POST", "/api/compute", body, true), null);

        assertThat(response.getStatusCode()).isEqualTo(400);
        assertThat(response.getBody()).contains("Invalid request");
    }

    @Test
    void shouldAnswerHealthCheck() {
        APIGatewayV2HTTPResponse response = handler.handleRequest(event("GET", "/api/health", null, false), null);

        assertThat(response.getStatusCode()).isEqualTo(200);
    }

    private static APIGatewayV2HTTPEvent event(String method, String path, String body, boolean base64) {
        return APIGatewayV2HTTPEvent.builder()
                .withRawPath(path)
                .withBody(body)
                .withIsBase64Encoded(base64)
                .withRequestContext(APIGatewayV2HTTPEvent.RequestContext.builder()
                        .withHttp(APIGatewayV2HTTPEvent.RequestContext.Http.builder().withMethod(method).build())
                        .build())
                .build();
    }
}
