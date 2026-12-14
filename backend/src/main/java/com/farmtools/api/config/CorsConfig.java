package com.farmtools.api.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.util.List;
import java.util.stream.Stream;

@Configuration
public class CorsConfig implements WebMvcConfigurer {

    private static final List<String> LOCAL_FRONTEND_ORIGINS = List.of(
            "http://localhost:3000",
            "http://localhost:4173",
            "http://127.0.0.1:4173"
    );

    private final List<String> allowedFrontendOrigins;

    public CorsConfig(
            @Value("${FARMTOOLS_FRONTEND_ORIGIN:http://localhost:3000}") String frontendOrigin
    ) {
        if (frontendOrigin != null && frontendOrigin.trim().equals("*")) {
            throw new IllegalArgumentException("FARMTOOLS_FRONTEND_ORIGIN must be a specific origin, not '*'");
        }
        this.allowedFrontendOrigins = Stream.concat(
                        LOCAL_FRONTEND_ORIGINS.stream(),
                        Stream.of(frontendOrigin == null ? "" : frontendOrigin.trim())
                )
                .filter(origin -> !origin.isBlank())
                .distinct()
                .toList();
    }

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
                .allowedOrigins(allowedFrontendOrigins.toArray(String[]::new))
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                .allowedHeaders("Accept", "Authorization", "Content-Type")
                .allowCredentials(false)
                .maxAge(3600);
    }
}
