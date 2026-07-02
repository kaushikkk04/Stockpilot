package com.kaushik.service;

import com.kaushik.model.PendingUserVerification;

public interface PendingUserVerificationService {

    PendingUserVerification createOrUpdatePendingUser(String fullName, String email, String hashedPassword, String otp);

    PendingUserVerification findByEmail(String email);

    boolean isOtpExpired(PendingUserVerification pending);

    void deleteByEmail(String email);
}