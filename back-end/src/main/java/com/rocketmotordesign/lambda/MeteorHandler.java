package com.rocketmotordesign.lambda;

import com.amazonaws.services.lambda.runtime.Context;
import com.amazonaws.services.lambda.runtime.RequestHandler;
import com.amazonaws.services.lambda.runtime.events.APIGatewayV2HTTPEvent;
import com.amazonaws.services.lambda.runtime.events.APIGatewayV2HTTPResponse;
import com.rocketmotordesign.api.ApiResponse;
import com.rocketmotordesign.api.ApiRouter;
import com.rocketmotordesign.api.MeteorConfig;

import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.HashMap;
import java.util.Map;

/**
 * AWS Lambda entry point, called by CloudFront through the function URL (payload format 2.0).
 * The router is built once per execution environment, before the SnapStart snapshot.
 */
public class MeteorHandler implements RequestHandler<APIGatewayV2HTTPEvent, APIGatewayV2HTTPResponse> {

    private static final ApiRouter ROUTER = new ApiRouter(MeteorConfig.fromEnvironment(System.getenv()));

    private final ApiRouter router;

    public MeteorHandler() {
        this(ROUTER);
    }

    MeteorHandler(ApiRouter router) {
        this.router = router;
    }

    @Override
    public APIGatewayV2HTTPResponse handleRequest(APIGatewayV2HTTPEvent event, Context context) {
        String method = event.getRequestContext() != null && event.getRequestContext().getHttp() != null
                ? event.getRequestContext().getHttp().getMethod()
                : null;
        ApiResponse response = router.handle(method, event.getRawPath(), body(event));

        Map<String, String> headers = new HashMap<>(response.headers());
        headers.put("Content-Type", response.contentType());
        headers.put("Cache-Control", "no-store");
        headers.put("X-Content-Type-Options", "nosniff");
        return APIGatewayV2HTTPResponse.builder()
                .withStatusCode(response.status())
                .withHeaders(headers)
                .withBody(router.serialize(response))
                .withIsBase64Encoded(false)
                .build();
    }

    private static String body(APIGatewayV2HTTPEvent event) {
        if (event.getBody() == null) {
            return null;
        }
        return event.getIsBase64Encoded()
                ? new String(Base64.getDecoder().decode(event.getBody()), StandardCharsets.UTF_8)
                : event.getBody();
    }
}
