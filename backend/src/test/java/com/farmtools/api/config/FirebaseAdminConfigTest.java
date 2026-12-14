package com.farmtools.api.config;

import com.farmtools.api.security.FirebaseAdminUnavailableException;
import com.google.auth.oauth2.GoogleCredentials;
import com.google.auth.oauth2.ServiceAccountCredentials;
import org.junit.jupiter.api.Test;
import org.springframework.mock.env.MockEnvironment;

import java.security.KeyPairGenerator;
import java.util.Base64;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertInstanceOf;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.mockStatic;

class FirebaseAdminConfigTest {

    private final FirebaseAdminConfig config = new FirebaseAdminConfig();

    @Test
    void productionFailsWhenServiceAccountVariableIsMissing() {
        MockEnvironment environment = new MockEnvironment();
        environment.setActiveProfiles("prod");

        FirebaseAdminUnavailableException exception = assertThrows(
                FirebaseAdminUnavailableException.class,
                () -> config.firebaseTokenVerifier(environment)
        );

        assertNull(exception.getCause());
        assertTrue(exception.getMessage().contains("FIREBASE_SERVICE_ACCOUNT_JSON"));
    }

    @Test
    void productionFailsSafelyWhenServiceAccountJsonIsInvalid() {
        MockEnvironment environment = new MockEnvironment();
        environment.setActiveProfiles("prod");
        environment.setProperty("FIREBASE_SERVICE_ACCOUNT_JSON", "not-json-private-key-material");

        FirebaseAdminUnavailableException exception = assertThrows(
                FirebaseAdminUnavailableException.class,
                () -> config.firebaseTokenVerifier(environment)
        );

        assertNull(exception.getCause());
        assertFalse(exception.getMessage().contains("private-key-material"));
    }

    @Test
    void productionParsesSyntheticServiceAccountCredentials() throws Exception {
        KeyPairGenerator keyPairGenerator = KeyPairGenerator.getInstance("RSA");
        keyPairGenerator.initialize(2048);
        byte[] encodedPrivateKey = keyPairGenerator.generateKeyPair().getPrivate().getEncoded();
        String base64Key = Base64.getMimeEncoder(64, new byte[]{'\n'}).encodeToString(encodedPrivateKey);
        String escapedPem = "-----BEGIN PRIVATE KEY-----\\n"
                + base64Key.replace("\n", "\\n")
                + "\\n-----END PRIVATE KEY-----\\n";
        String serviceAccountJson = """
                {
                  "type": "service_account",
                  "project_id": "farmtools-test-project",
                  "private_key_id": "synthetic-test-key-id",
                  "private_key": "%s",
                  "client_email": "synthetic-test@farmtools-test-project.iam.gserviceaccount.com",
                  "client_id": "123456789012345678901",
                  "auth_uri": "https://accounts.google.com/o/oauth2/auth",
                  "token_uri": "https://oauth2.googleapis.com/token",
                  "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
                  "client_x509_cert_url": "https://www.googleapis.com/robot/v1/metadata/x509/synthetic-test"
                }
                """.formatted(escapedPem);

        GoogleCredentials credentials = FirebaseAdminConfig.loadProductionCredentials(
                " \n" + serviceAccountJson + " \n"
        );

        assertInstanceOf(ServiceAccountCredentials.class, credentials);
    }

    @Test
    void developmentContinuesUsingApplicationDefaultCredentials() throws Exception {
        GoogleCredentials expectedCredentials = mock(GoogleCredentials.class);

        try (var credentialsMock = mockStatic(GoogleCredentials.class)) {
            credentialsMock.when(GoogleCredentials::getApplicationDefault).thenReturn(expectedCredentials);

            assertSame(expectedCredentials, FirebaseAdminConfig.loadDevelopmentCredentials());
        }
    }
}
