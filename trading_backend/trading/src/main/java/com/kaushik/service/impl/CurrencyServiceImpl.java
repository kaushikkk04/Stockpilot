package com.kaushik.service.impl;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.kaushik.service.CurrencyService;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.math.RoundingMode;

@Service
public class CurrencyServiceImpl implements CurrencyService {

    private static final String API =
            "https://open.er-api.com/v6/latest/INR";

    private final RestTemplate restTemplate = new RestTemplate();

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Override
    public BigDecimal convertInrToUsd(BigDecimal inrAmount) throws Exception {

        String response = restTemplate.getForObject(API, String.class);

        JsonNode root = objectMapper.readTree(response);

        double usdRate = root
                .get("rates")
                .get("USD")
                .asDouble();

        return inrAmount
                .multiply(BigDecimal.valueOf(usdRate))
                .setScale(2, RoundingMode.HALF_UP);
    }
}