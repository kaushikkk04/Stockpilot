package com.kaushik.service.impl;

import com.kaushik.model.PendingUserVerification;
import com.kaushik.repository.PendingUserVerificationRepository;
import com.kaushik.service.PendingUserVerificationService;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;

@Service
public class PendingUserVerificationServiceImpl implements PendingUserVerificationService {

    @Autowired
    private PendingUserVerificationRepository pendingUserVerificationRepository;

    private static final long OTP_VALID_MINUTES = 10;

    @Override
    public PendingUserVerification createOrUpdatePendingUser(
            String fullName,
            String email,
            String hashedPassword,
            String otp) {

        PendingUserVerification pending =
                pendingUserVerificationRepository.findByEmail(email);

        if (pending == null) {
            pending = new PendingUserVerification();
            pending.setEmail(email);
        }

        pending.setFullName(fullName);
        pending.setPassword(hashedPassword);
        pending.setOtp(otp);
        pending.setCreatedAt(LocalDateTime.now());

        return pendingUserVerificationRepository.save(pending);
    }

    @Override
    public PendingUserVerification findByEmail(String email) {
        return pendingUserVerificationRepository.findByEmail(email);
    }

    @Override
    public boolean isOtpExpired(PendingUserVerification pending) {
        return ChronoUnit.MINUTES.between(
                pending.getCreatedAt(),
                LocalDateTime.now()
        ) >= OTP_VALID_MINUTES;
    }

    @Transactional
    @Override
    public void deleteByEmail(String email) {

        PendingUserVerification pending =
                pendingUserVerificationRepository.findByEmail(email);

        if (pending != null) {
            pendingUserVerificationRepository.delete(pending);
        }
    }
}