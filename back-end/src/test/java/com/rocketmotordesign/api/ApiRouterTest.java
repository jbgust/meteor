package com.rocketmotordesign.api;

import com.rocketmotordesign.utils.MockApi;
import org.junit.jupiter.api.Test;

import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

class ApiRouterTest {

    private final ApiRouter router = new ApiRouter(MockApi.TEST_CONFIG);

    @Test
    void shouldAnswerHealthCheck() {
        ApiResponse response = router.handle("GET", "/api/health", null);

        assertThat(response.status()).isEqualTo(200);
        assertThat(router.serialize(response)).isEqualTo("{\"status\":\"UP\"}");
    }

    @Test
    void shouldRejectPathsOutsideTheApi() {
        assertThat(router.handle("POST", "/compute", "{}").status()).isEqualTo(404);
        assertThat(router.handle("POST", "/api/unknown", "{}").status()).isEqualTo(404);
        assertThat(router.handle("POST", null, "{}").status()).isEqualTo(404);
    }

    @Test
    void shouldOnlyAcceptPost() {
        assertThat(router.handle("GET", "/api/compute", null).status()).isEqualTo(405);
        assertThat(router.handle("DELETE", "/api/rocket/compute", null).status()).isEqualTo(405);
    }

    @Test
    void shouldRejectMissingBody() {
        assertThat(router.handle("POST", "/api/compute", "  ").status()).isEqualTo(400);
    }

    @Test
    void shouldRejectTooLargeBody() {
        ApiRouter smallRouter = new ApiRouter(new MeteorConfig(1, 200, 200, 10));

        assertThat(smallRouter.handle("POST", "/api/compute", "{\"grainType\":\"HOLLOW\"}").status()).isEqualTo(413);
    }

    @Test
    void shouldRejectInvalidJsonWithoutDetails() {
        ApiResponse response = router.handle("POST", "/api/compute", "{\"grainType\":\"UNKNOWN\"}");

        assertThat(response.status()).isEqualTo(400);
        assertThat(router.serialize(response)).isEqualTo("{\"detail\":null,\"message\":\"Invalid request\"}");
    }

    @Test
    void shouldSendTextAsIs() {
        ApiResponse response = ApiResponse.text("line 1\nline 2", Map.of());

        assertThat(router.serialize(response)).isEqualTo("line 1\nline 2");
    }

    @Test
    void shouldReadConfigFromEnvironment() {
        MeteorConfig config = MeteorConfig.fromEnvironment(Map.of("COMPUTATION_RESPONSE_LIMIT_SIZE", "4"));

        assertThat(config).isEqualTo(new MeteorConfig(4, 400, 200, 512 * 1024));
        assertThat(MeteorConfig.fromEnvironment(Map.of())).isEqualTo(MeteorConfig.DEFAULT);
    }
}
