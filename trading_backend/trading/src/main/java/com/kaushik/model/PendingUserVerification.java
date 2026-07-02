package com.kaushik.model;

import jakarta.persistence.*;
import lombok.Data;

import java.time.LocalDateTime;

@Entity
@Data
public class PendingUserVerification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true)
    private String email;

    private String fullName;

    private String password; // already bcrypt-hashed before saving here

    private String otp;

    private LocalDateTime createdAt = LocalDateTime.now();
}