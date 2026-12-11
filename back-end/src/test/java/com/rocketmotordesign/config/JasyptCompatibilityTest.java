package com.rocketmotordesign.config;

import com.ulisesbocchio.jasyptspringboot.encryptor.DefaultLazyEncryptor;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.mock.env.MockEnvironment;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Properties;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Les secrets ENC(...) des fichiers application-*.properties ont été chiffrés avec les réglages par
 * défaut de jasypt-spring-boot 4.0.4. Une montée de version de jasypt doit toujours savoir les
 * déchiffrer avec les réglages de chaque environnement, sans quoi l'application ne démarre plus.
 */
class JasyptCompatibilityTest {

    // encrypted with jasypt-spring-boot 4.0.4 and its default settings
    private static final String ENCRYPTED_WITH_JASYPT_4 =
            "cwocku0QdadbOTuVc3/ty8dAxIJmF0WJjTlS7rj4NWOpMXGCS7Mb6hXBVkInlNJLyLq8bP4QaBrRBXd5Ipn3Bg==";

    @ParameterizedTest
    @ValueSource(strings = {"ci", "beta", "production"})
    void shouldDecryptSecretsEncryptedWithJasypt4DefaultSettings(String profile) throws IOException {
        // the jasypt settings of the deployed environment, not those of src/test/resources
        Properties applicationProperties = new Properties();
        try (InputStream input = Files.newInputStream(Path.of("src/main/resources/application-" + profile + ".properties"))) {
            applicationProperties.load(input);
        }
        MockEnvironment environment = new MockEnvironment()
                .withProperty("jasypt.encryptor.password", "compatibility-test-password");
        applicationProperties.stringPropertyNames().stream()
                .filter(name -> name.startsWith("jasypt."))
                .forEach(name -> environment.setProperty(name, applicationProperties.getProperty(name)));

        assertThat(new DefaultLazyEncryptor(environment).decrypt(ENCRYPTED_WITH_JASYPT_4))
                .isEqualTo("jasypt-compatibility");
    }
}
