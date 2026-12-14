package com.farmtools.api.security;

@FunctionalInterface
public interface FirebaseTokenVerifier {

    String verifyUid(String idToken);
}
