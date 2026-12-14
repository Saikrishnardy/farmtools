package com.farmtools.api.security;

public class FirebaseTokenVerificationException extends RuntimeException {

    public FirebaseTokenVerificationException(String message, Throwable cause) {
        super(message, cause);
    }
}
