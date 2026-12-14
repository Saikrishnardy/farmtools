package com.farmtools.api.config;

import org.junit.jupiter.api.Test;
import org.springframework.boot.env.YamlPropertySourceLoader;
import org.springframework.core.env.ConfigurableEnvironment;
import org.springframework.core.env.MapPropertySource;
import org.springframework.core.env.StandardEnvironment;
import org.springframework.core.io.ClassPathResource;

import java.io.IOException;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class ApplicationConfigurationTest {

    @Test
    void defaultsToDevelopmentProfileAndLocalPortAndDatabaseUrl() throws IOException {
        ConfigurableEnvironment environment = loadConfiguration("application.yml", "application-dev.yml");
        addProperties(environment, Map.of(
                "DB_USERNAME", "test-user",
                "DB_PASSWORD", "test-password"
        ));

        assertEquals("dev", environment.getProperty("spring.profiles.default"));
        assertEquals("8080", environment.getProperty("server.port"));
        assertEquals("jdbc:mysql://localhost:3306/farmtools_db", environment.getProperty("spring.datasource.url"));
        assertEquals("none", environment.getProperty("spring.jpa.hibernate.ddl-auto"));
        assertEquals("false", environment.getProperty("spring.flyway.enabled"));
    }

    @Test
    void suppliedPortOverridesLocalDefault() throws IOException {
        ConfigurableEnvironment environment = loadConfiguration("application.yml", "application-dev.yml");
        addProperties(environment, Map.of(
                "PORT", "9123",
                "DB_USERNAME", "test-user",
                "DB_PASSWORD", "test-password"
        ));

        assertEquals("9123", environment.getProperty("server.port"));
    }

    @Test
    void productionRequiresDatabaseUrlUsernameAndPassword() throws IOException {
        ConfigurableEnvironment environment = loadConfiguration("application.yml", "application-prod.yml");

        assertThrows(IllegalArgumentException.class, () -> environment.getProperty("spring.datasource.url"));
        assertThrows(IllegalArgumentException.class, () -> environment.getProperty("spring.datasource.username"));
        assertThrows(IllegalArgumentException.class, () -> environment.getProperty("spring.datasource.password"));
    }

    @Test
    void productionUsesSuppliedDatabaseConfigurationWithoutLocalhostFallback() throws IOException {
        ConfigurableEnvironment environment = loadConfiguration("application.yml", "application-prod.yml");
        addProperties(environment, Map.of(
                "DB_URL", "jdbc:mysql://production-db.example:3306/farmtools_db",
                "DB_USERNAME", "test-user",
                "DB_PASSWORD", "test-password"
        ));

        assertEquals("jdbc:mysql://production-db.example:3306/farmtools_db", environment.getProperty("spring.datasource.url"));
        assertEquals("test-user", environment.getProperty("spring.datasource.username"));
        assertEquals("test-password", environment.getProperty("spring.datasource.password"));
        assertEquals("none", environment.getProperty("spring.jpa.hibernate.ddl-auto"));
        assertEquals("true", environment.getProperty("spring.flyway.enabled"));
        assertEquals("false", environment.getProperty("spring.flyway.baseline-on-migrate"));
    }

    private static ConfigurableEnvironment loadConfiguration(String... files) throws IOException {
        ConfigurableEnvironment environment = new StandardEnvironment();
        environment.getPropertySources().remove(StandardEnvironment.SYSTEM_ENVIRONMENT_PROPERTY_SOURCE_NAME);
        environment.getPropertySources().remove(StandardEnvironment.SYSTEM_PROPERTIES_PROPERTY_SOURCE_NAME);

        YamlPropertySourceLoader loader = new YamlPropertySourceLoader();
        for (String file : files) {
            loader.load(file, new ClassPathResource(file))
                    .forEach(environment.getPropertySources()::addLast);
        }
        return environment;
    }

    private static void addProperties(ConfigurableEnvironment environment, Map<String, Object> properties) {
        environment.getPropertySources().addFirst(new MapPropertySource("testOverrides", properties));
    }
}
