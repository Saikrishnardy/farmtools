package com.farmtools.api.security;

import com.farmtools.api.config.CorsConfig;
import com.farmtools.api.config.SecurityConfig;
import com.farmtools.api.equipment.service.EquipmentService;
import com.farmtools.api.health.HealthController;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import tools.jackson.databind.ObjectMapper;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.ArgumentMatchers.isNull;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(
        controllers = {HealthController.class, com.farmtools.api.equipment.controller.EquipmentController.class},
        properties = "FARMTOOLS_FRONTEND_ORIGIN=https://farmtools.vercel.app"
)
@Import({SecurityConfig.class, CorsConfig.class, EquipmentSecurityTest.JsonTestConfiguration.class})
class EquipmentSecurityTest {

    @TestConfiguration
    static class JsonTestConfiguration {
        @Bean
        ObjectMapper objectMapper() {
            return new ObjectMapper();
        }
    }

    private static final String VALID_TOKEN = "test-valid-token";
    private static final String VERIFIED_UID = "verified-firebase-uid";
    private static final String REQUEST_BODY = """
            {
              "name": "Test Equipment",
              "category": "Tractors",
              "condition": "GOOD",
              "price": 1200,
              "pricingUnit": "DAY",
              "location": "Hyderabad",
              "availability": "AVAILABLE",
              "status": "ACTIVE",
              "quantity": 1,
              "ownerId": "attacker-supplied-uid"
            }
            """;

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private EquipmentService equipmentService;

    @MockitoBean
    private FirebaseTokenVerifier tokenVerifier;

    @BeforeEach
    void setUp() {
        when(tokenVerifier.verifyUid(VALID_TOKEN)).thenReturn(VERIFIED_UID);
    }

    @Test
    void healthAndPublicEquipmentReadsDoNotRequireAuthentication() throws Exception {
        mockMvc.perform(get("/api/health")).andExpect(status().isOk());
        mockMvc.perform(get("/api/equipment")).andExpect(status().isOk());
        mockMvc.perform(get("/api/equipment/12")).andExpect(status().isOk());
    }

    @Test
    void createUpdateDeleteAndMineRequireAuthentication() throws Exception {
        mockMvc.perform(post("/api/equipment")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(REQUEST_BODY))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/equipment/mine")).andExpect(status().isUnauthorized());
        mockMvc.perform(put("/api/equipment/12")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(REQUEST_BODY))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(delete("/api/equipment/12")).andExpect(status().isUnauthorized());
    }

    @Test
    void verifiedUidIsPassedToCreateUpdateAndOwnerListServices() throws Exception {
        mockMvc.perform(post("/api/equipment")
                        .header("Authorization", "Bearer " + VALID_TOKEN)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(REQUEST_BODY))
                .andExpect(status().isCreated());
        verify(equipmentService).createEquipment(any(), eq(VERIFIED_UID));

        mockMvc.perform(put("/api/equipment/12")
                        .header("Authorization", "Bearer " + VALID_TOKEN)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(REQUEST_BODY))
                .andExpect(status().isOk());
        verify(equipmentService).updateEquipment(eq(12L), any(), eq(VERIFIED_UID));

        mockMvc.perform(get("/api/equipment/mine")
                        .header("Authorization", "Bearer " + VALID_TOKEN))
                .andExpect(status().isOk());
        verify(equipmentService).getMyEquipment(
                eq(VERIFIED_UID), isNull(), isNull(), isNull(), isNull(), isNull(), isNull(), isNull(),
                eq(0), eq(20), eq("id"), eq("asc")
        );
    }

    @Test
    void deleteRequiresValidTokenAndUsesVerifiedUid() throws Exception {
        mockMvc.perform(delete("/api/equipment/12")
                        .header("Authorization", "Bearer " + VALID_TOKEN))
                .andExpect(status().isNoContent());
        verify(equipmentService).deleteEquipment(12L, VERIFIED_UID);
    }

    @Test
    void invalidBearerTokenIsRejected() throws Exception {
        when(tokenVerifier.verifyUid("bad-token"))
                .thenThrow(new FirebaseTokenVerificationException("Invalid token", null));

        mockMvc.perform(post("/api/equipment")
                        .header("Authorization", "Bearer bad-token")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(REQUEST_BODY))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void unavailableFirebaseConfigurationFailsClosed() throws Exception {
        when(tokenVerifier.verifyUid(VALID_TOKEN)).thenThrow(
                new FirebaseAdminUnavailableException("Firebase Admin unavailable", new IllegalStateException())
        );

        mockMvc.perform(post("/api/equipment")
                        .header("Authorization", "Bearer " + VALID_TOKEN)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(REQUEST_BODY))
                .andExpect(status().isServiceUnavailable());
    }

    @ParameterizedTest
    @ValueSource(strings = {
            "http://localhost:3000",
            "http://localhost:4173",
            "http://127.0.0.1:4173",
            "https://farmtools.vercel.app"
    })
    void corsAllowsConfiguredLocalFrontendOriginsAndAuthorizationHeader(String origin) throws Exception {
        mockMvc.perform(options("/api/equipment/mine")
                        .header("Origin", origin)
                        .header("Access-Control-Request-Method", "GET")
                        .header("Access-Control-Request-Headers", "authorization"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", origin))
                .andExpect(header().string("Access-Control-Allow-Headers", org.hamcrest.Matchers.containsString("authorization")));
    }

    @Test
    void corsRejectsUnconfiguredFrontendOrigin() throws Exception {
        mockMvc.perform(options("/api/equipment")
                        .header("Origin", "https://unapproved.example")
                        .header("Access-Control-Request-Method", "GET"))
                .andExpect(status().isForbidden())
                .andExpect(header().doesNotExist("Access-Control-Allow-Origin"));
    }

    @Test
    void corsRejectsMethodsOutsideTheConfiguredAllowList() throws Exception {
        mockMvc.perform(options("/api/equipment")
                        .header("Origin", "http://localhost:4173")
                        .header("Access-Control-Request-Method", "PATCH"))
                .andExpect(status().isForbidden())
                .andExpect(header().doesNotExist("Access-Control-Allow-Origin"));
    }
}
