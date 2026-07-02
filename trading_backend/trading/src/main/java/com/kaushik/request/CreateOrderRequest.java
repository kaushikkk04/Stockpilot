package com.kaushik.request;

import com.kaushik.domain.OrderType;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class CreateOrderRequest {

    private String coinId;

    private BigDecimal quantity;

    private OrderType orderType;

    private double amount;
}