package com.kaushik.model;

import com.kaushik.domain.VerificationType;
import jakarta.persistence.Embeddable;
import lombok.Data;

@Data
@Embeddable
public class TwoFactorAuth {

    private boolean isEnabled = false;
    private VerificationType sendTo;
}
