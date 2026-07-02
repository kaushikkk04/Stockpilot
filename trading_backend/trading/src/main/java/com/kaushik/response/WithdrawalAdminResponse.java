package com.kaushik.response;

import com.kaushik.domain.WithdrawalStatus;
import com.kaushik.model.PaymentDetails;
import com.kaushik.model.User;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class WithdrawalAdminResponse {
    private Long id;
    private BigDecimal amount;
    private WithdrawalStatus status;
    private LocalDateTime date;
    private User user;
    private PaymentDetails paymentDetails;
}