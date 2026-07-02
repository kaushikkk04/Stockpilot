package com.kaushik.response;

import lombok.Data;
import java.math.BigDecimal;

@Data
public class DeleteEligibilityResponse {
    private boolean eligible;
    private BigDecimal walletBalance;
    private int assetCount;
}