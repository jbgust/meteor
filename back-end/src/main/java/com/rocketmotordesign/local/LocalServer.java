package com.rocketmotordesign.local;

import com.rocketmotordesign.api.ApiResponse;
import com.rocketmotordesign.api.ApiRouter;
import com.rocketmotordesign.api.MeteorConfig;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.Executors;

/**
 * Local development server (not deployed): the same API as the Lambda function, on http://localhost:8090/api.
 * The Vite development server forwards /api to it.
 */
public final class LocalServer {

    private LocalServer() {
    }

    public static void main(String[] args) throws IOException {
        int port = args.length > 0 ? Integer.parseInt(args[0]) : 8090;
        MeteorConfig config = MeteorConfig.fromEnvironment(System.getenv());
        ApiRouter router = new ApiRouter(config);

        HttpServer server = HttpServer.create(new InetSocketAddress(InetAddress.getLoopbackAddress(), port), 0);
        server.createContext("/", exchange -> handle(router, config, exchange));
        server.setExecutor(Executors.newVirtualThreadPerTaskExecutor());
        server.start();
        System.out.println("METEOR API: http://localhost:" + port + "/api");
    }

    private static void handle(ApiRouter router, MeteorConfig config, HttpExchange exchange) throws IOException {
        try (exchange; InputStream input = exchange.getRequestBody()) {
            byte[] requestBody = input.readNBytes(config.maxRequestBodyBytes() + 1);
            ApiResponse response = router.handle(exchange.getRequestMethod(), exchange.getRequestURI().getPath(),
                    new String(requestBody, StandardCharsets.UTF_8));
            byte[] body = router.serialize(response).getBytes(StandardCharsets.UTF_8);
            response.headers().forEach((name, value) -> exchange.getResponseHeaders().add(name, value));
            exchange.getResponseHeaders().add("Content-Type", response.contentType());
            exchange.sendResponseHeaders(response.status(), body.length == 0 ? -1 : body.length);
            try (OutputStream output = exchange.getResponseBody()) {
                output.write(body);
            }
        }
    }
}
