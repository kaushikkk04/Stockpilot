package com.kaushik.repository;

import com.kaushik.model.PendingUserVerification;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PendingUserVerificationRepository extends JpaRepository<PendingUserVerification, Long> {

    PendingUserVerification findByEmail(String email);


}