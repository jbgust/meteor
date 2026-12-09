package com.rocketmotordesign.config;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.MethodSource;

import java.io.IOException;
import java.io.Reader;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.Properties;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;
import java.util.stream.Stream;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assumptions.assumeTrue;

/**
 * Each deployed environment has its own Jasypt password: its secrets live in its own profile file, encrypted with
 * that password, and nothing encrypted is shared through application.properties.
 */
class SecretsConfigurationTest {

    private static final Path RESOURCES = Path.of("src/main/resources");
    private static final List<String> SECRET_KEYS = List.of(
            "app.jwtSecret",
            "spring.datasource.password",
            "spring.mail.password",
            "stripe.webhook.signing.secret",
            "donately.api.key",
            "donately.account.id");
    private static final Pattern SPRING_PROFILE = Pattern.compile("<springProfile name=\"([^\"]+)\">");

    @Test
    void shouldNotShareEncryptedValuesOrJasyptSettingsBetweenEnvironments() throws IOException {
        Properties common = load("application.properties");

        assertThat(common.stringPropertyNames())
                .noneMatch(key -> key.startsWith("jasypt.encryptor."))
                .noneMatch(key -> isEncrypted(common.getProperty(key)));
    }

    @Test
    void shouldRunDevWithoutJasyptPassword() throws IOException {
        Properties dev = load("application-dev.properties");

        assertThat(dev.stringPropertyNames()).noneMatch(key -> isEncrypted(dev.getProperty(key)));
        assertThat(dev.getProperty("donately.api.key")).isNotBlank();
        assertThat(dev.getProperty("donately.account.id")).isNotBlank();
    }

    @ParameterizedTest
    @MethodSource("deployedProfiles")
    void shouldEncryptEverySecretInTheEnvironmentProfile(String profile) throws IOException {
        Properties properties = load("application-" + profile + ".properties");

        assertThat(SECRET_KEYS).allSatisfy(key ->
                assertThat(properties.getProperty(key)).as(key).matches("ENC\\(.+\\)"));
    }

    @ParameterizedTest
    @MethodSource("deployedProfiles")
    void shouldLogEveryDeployedEnvironment(String profile) throws IOException {
        assertThat(loggedProfiles()).contains(profile);
    }

    @Test
    void shouldLogTheProductionProfileLikeTheLegacyProdProfile() throws IOException {
        assertThat(springProfileNames()).contains("prod | production");
    }

    @Test
    void shouldConfigureTheProductionProfileLikeTheLegacyProdProfileExceptForSecrets() throws IOException {
        assumeTrue(Files.exists(RESOURCES.resolve("application-production.properties")),
                "the production profile is created by rotate-secrets.sh production");

        assertThat(withoutSecrets(load("application-production.properties")))
                .isEqualTo(withoutSecrets(load("application-prod.properties")));
        assertThat(load("application-production.properties").stringPropertyNames())
                .containsExactlyInAnyOrderElementsOf(withoutJasyptSettings(load("application-prod.properties")));
    }

    static Stream<String> deployedProfiles() throws IOException {
        try (Stream<Path> files = Files.list(RESOURCES)) {
            return files.map(file -> file.getFileName().toString())
                    .filter(name -> name.matches("application-.+\\.properties"))
                    .map(name -> name.substring("application-".length(), name.length() - ".properties".length()))
                    .filter(profile -> !profile.equals("dev"))
                    .sorted()
                    .toList()
                    .stream();
        }
    }

    private static Properties load(String fileName) throws IOException {
        Properties properties = new Properties();
        try (Reader reader = Files.newBufferedReader(RESOURCES.resolve(fileName))) {
            properties.load(reader);
        }
        return properties;
    }

    private static Map<String, String> withoutSecrets(Properties properties) {
        return properties.stringPropertyNames().stream()
                .filter(key -> !key.startsWith("jasypt.encryptor."))
                .filter(key -> !isEncrypted(properties.getProperty(key)))
                .collect(Collectors.toMap(key -> key, properties::getProperty));
    }

    private static List<String> withoutJasyptSettings(Properties properties) {
        return properties.stringPropertyNames().stream()
                .filter(key -> !key.startsWith("jasypt.encryptor."))
                .toList();
    }

    private static boolean isEncrypted(String value) {
        return value.trim().startsWith("ENC(");
    }

    private static List<String> springProfileNames() throws IOException {
        Matcher matcher = SPRING_PROFILE.matcher(Files.readString(RESOURCES.resolve("logback-spring.xml")));
        return matcher.results().map(result -> result.group(1)).toList();
    }

    private static List<String> loggedProfiles() throws IOException {
        return springProfileNames().stream()
                .flatMap(name -> Arrays.stream(name.split("\\|")))
                .map(String::trim)
                .toList();
    }
}
