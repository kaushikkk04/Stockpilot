package com.kaushik.model;

import com.kaushik.domain.WithdrawalStatus;
import jakarta.persistence.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Data
public class Withdrawal {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;


    @Enumerated(EnumType.STRING)
    private WithdrawalStatus status;

    private BigDecimal amount;

    @ManyToOne
    private User user;

    private LocalDateTime date = LocalDateTime.now();
}
