package com.farmtools.api.config;

import com.farmtools.api.security.FirebaseAdminUnavailableException;
import com.farmtools.api.security.FirebaseTokenVerificationException;
import com.farmtools.api.security.FirebaseTokenVerifier;
import com.google.auth.oauth2.GoogleCredentials;
import com.google.auth.oauth2.ServiceAccountCredentials;
import com.google.firebase.FirebaseApp;
import com.google.firebase.FirebaseOptions;
import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.auth.FirebaseAuthException;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.env.Environment;
import org.springframework.core.env.Profiles;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.function.Supplier;

@Configuration
public class FirebaseAdminConfig {

    private static final String APP_NAME = "farmtools-admin";
    private static volatile FirebaseAuth cachedFirebaseAuth;
    private static volatile CredentialSource cachedCredentialSource;

    private enum CredentialSource {
        PRODUCTION_SERVICE_ACCOUNT,
        DEVELOPMENT_APPLICATION_DEFAULT
    }

    @Bean
    public FirebaseTokenVerifier firebaseTokenVerifier(Environment environment) {
        if (environment.acceptsProfiles(Profiles.of("prod"))) {
            GoogleCredentials credentials = loadProductionCredentials(
                    environment.getProperty("FIREBASE_SERVICE_ACCOUNT_JSON")
            );
            FirebaseAuth firebaseAuth = getFirebaseAuth(
                    CredentialSource.PRODUCTION_SERVICE_ACCOUNT,
                    () -> initializeFirebaseApp(credentials)
            );
            return idToken -> verifyUid(firebaseAuth, idToken);
        }

        return idToken -> verifyUid(
                getFirebaseAuth(
                        CredentialSource.DEVELOPMENT_APPLICATION_DEFAULT,
                        FirebaseAdminConfig::initializeFirebaseAppFromApplicationDefault
                ),
                idToken
        );
    }

    static GoogleCredentials loadProductionCredentials(String serviceAccountJson) {
        if (serviceAccountJson == null || serviceAccountJson.isBlank()) {
            throw new FirebaseAdminUnavailableException(
                    "FIREBASE_SERVICE_ACCOUNT_JSON is required when the prod profile is active.",
                    null
            );
        }

        try (ByteArrayInputStream input = new ByteArrayInputStream(
                serviceAccountJson.trim().getBytes(StandardCharsets.UTF_8)
        )) {
            GoogleCredentials credentials = GoogleCredentials.fromStream(input);
            if (!(credentials instanceof ServiceAccountCredentials)) {
                throw new FirebaseAdminUnavailableException(
                        "FIREBASE_SERVICE_ACCOUNT_JSON must contain a valid service-account credential.",
                        null
                );
            }
            return credentials;
        } catch (FirebaseAdminUnavailableException exception) {
            throw exception;
        } catch (IOException | RuntimeException exception) {
            // Do not retain parser details: they may include fragments of supplied credential JSON.
            throw new FirebaseAdminUnavailableException(
                    "FIREBASE_SERVICE_ACCOUNT_JSON is invalid or could not be parsed.",
                    null
            );
        }
    }

    static GoogleCredentials loadDevelopmentCredentials() {
        try {
            return GoogleCredentials.getApplicationDefault();
        } catch (IOException | RuntimeException exception) {
            throw new FirebaseAdminUnavailableException(
                    "Firebase Admin SDK credentials are unavailable or invalid. Check GOOGLE_APPLICATION_CREDENTIALS or Application Default Credentials.",
                    exception
            );
        }
    }

    private static FirebaseAuth getFirebaseAuth(
            CredentialSource credentialSource,
            Supplier<FirebaseApp> appInitializer
    ) {
        FirebaseAuth firebaseAuth = cachedFirebaseAuth;
        if (firebaseAuth != null) {
            return requireCredentialSource(credentialSource, firebaseAuth);
        }

        synchronized (FirebaseAdminConfig.class) {
            if (cachedFirebaseAuth != null) {
                return requireCredentialSource(credentialSource, cachedFirebaseAuth);
            }

            try {
                FirebaseApp existingApp = FirebaseApp.getApps().stream()
                        .filter(candidate -> APP_NAME.equals(candidate.getName()))
                        .findFirst()
                        .orElse(null);
                if (existingApp != null) {
                    throw new FirebaseAdminUnavailableException(
                            "A Firebase Admin app with the configured name already exists and its credential source cannot be verified.",
                            null
                    );
                }

                FirebaseApp app = appInitializer.get();
                cachedFirebaseAuth = FirebaseAuth.getInstance(app);
                cachedCredentialSource = credentialSource;
                return cachedFirebaseAuth;
            } catch (FirebaseAdminUnavailableException exception) {
                throw exception;
            } catch (RuntimeException exception) {
                throw new FirebaseAdminUnavailableException(
                        "Firebase Admin SDK could not be initialized using the configured credential source.",
                        null
                );
            }
        }
    }

    private static FirebaseAuth requireCredentialSource(CredentialSource requestedSource, FirebaseAuth firebaseAuth) {
        if (cachedCredentialSource != requestedSource) {
            throw new FirebaseAdminUnavailableException(
                    "Firebase Admin SDK is already initialized using a different credential source.",
                    null
            );
        }
        return firebaseAuth;
    }

    private static FirebaseApp initializeFirebaseApp(GoogleCredentials credentials) {
        try {
            FirebaseOptions options = FirebaseOptions.builder()
                    .setCredentials(credentials)
                    .build();
            return FirebaseApp.initializeApp(options, APP_NAME);
        } catch (RuntimeException exception) {
            throw new FirebaseAdminUnavailableException(
                    "Firebase Admin SDK could not be initialized from FIREBASE_SERVICE_ACCOUNT_JSON.",
                    null
            );
        }
    }

    private static FirebaseApp initializeFirebaseAppFromApplicationDefault() {
        try {
            FirebaseOptions options = FirebaseOptions.builder()
                    .setCredentials(loadDevelopmentCredentials())
                    .build();
            return FirebaseApp.initializeApp(options, APP_NAME);
        } catch (FirebaseAdminUnavailableException exception) {
            throw exception;
        } catch (RuntimeException exception) {
            throw new FirebaseAdminUnavailableException(
                    "Firebase Admin SDK could not be initialized using Application Default Credentials.",
                    exception
            );
        }
    }

    private static String verifyUid(FirebaseAuth firebaseAuth, String idToken) {
        try {
            return firebaseAuth.verifyIdToken(idToken, true).getUid();
        } catch (FirebaseAuthException exception) {
            throw new FirebaseTokenVerificationException(
                    "Firebase ID token is invalid, expired, or revoked",
                    exception
            );
        }
    }
}
