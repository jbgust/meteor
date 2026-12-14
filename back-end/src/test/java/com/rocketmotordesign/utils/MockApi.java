package com.rocketmotordesign.utils;

import com.jayway.jsonpath.JsonPath;
import com.rocketmotordesign.api.ApiResponse;
import com.rocketmotordesign.api.ApiRouter;
import com.rocketmotordesign.api.MeteorConfig;
import org.hamcrest.Matcher;

import java.util.Arrays;
import java.util.List;

import static org.hamcrest.MatcherAssert.assertThat;
import static org.hamcrest.Matchers.is;

/**
 * Calls the API router as the Lambda function does, with assertions written as the former MockMvc tests.
 */
public class MockApi {

    /**
     * Test settings: every computed point is sent back, finocyl grains computed on 200 lines.
     */
    public static final MeteorConfig TEST_CONFIG = new MeteorConfig(1, 200, 200, 512 * 1024);

    private final ApiRouter router;

    public MockApi() {
        this(TEST_CONFIG);
    }

    public MockApi(MeteorConfig config) {
        this.router = new ApiRouter(config);
    }

    public ResultActions perform(RequestBuilder request) {
        ApiResponse response = router.handle(request.method, request.path, request.content);
        return new ResultActions(response, router.serialize(response));
    }

    public static RequestBuilder post(String path) {
        return new RequestBuilder("POST", "/api" + path);
    }

    public static RequestBuilder get(String path) {
        return new RequestBuilder("GET", "/api" + path);
    }

    public static StatusMatchers status() {
        return new StatusMatchers();
    }

    public static ResultMatcher jsonPath(String path, Matcher<?> matcher) {
        return result -> {
            Object value = JsonPath.read(result.body(), path);
            assertThat(path, value, (Matcher<Object>) matcher);
        };
    }

    public static ContentMatchers content() {
        return new ContentMatchers();
    }

    public static HeaderMatchers header() {
        return new HeaderMatchers();
    }

    public static class RequestBuilder {
        private final String method;
        private final String path;
        private String content;

        RequestBuilder(String method, String path) {
            this.method = method;
            this.path = path;
        }

        public RequestBuilder contentType(String contentType) {
            return this;
        }

        public RequestBuilder content(String content) {
            this.content = content;
            return this;
        }
    }

    public record ResultActions(ApiResponse response, String body) {
        public ResultActions andExpect(ResultMatcher matcher) {
            matcher.match(this);
            return this;
        }
    }

    @FunctionalInterface
    public interface ResultMatcher {
        void match(ResultActions result);
    }

    public static class StatusMatchers {
        public ResultMatcher isOk() {
            return is(200);
        }

        public ResultMatcher isBadRequest() {
            return is(400);
        }

        public ResultMatcher is(int status) {
            return result -> assertThat("status, body: " + result.body(), result.response().status(), org.hamcrest.Matchers.is(status));
        }
    }

    public static class ContentMatchers {
        public ResultMatcher string(Matcher<? super String> matcher) {
            return result -> assertThat(result.body(), matcher);
        }
    }

    public static class HeaderMatchers {
        public ResultMatcher stringValues(String name, String... values) {
            return result -> {
                String value = result.response().headers().get(name);
                assertThat(name, value == null ? List.of() : List.of(value), is(Arrays.asList(values)));
            };
        }
    }

    public static final class MediaType {
        public static final String APPLICATION_JSON = "application/json";

        private MediaType() {
        }
    }

    public static final class HttpHeaders {
        public static final String CONTENT_DISPOSITION = "Content-Disposition";

        private HttpHeaders() {
        }
    }
}
