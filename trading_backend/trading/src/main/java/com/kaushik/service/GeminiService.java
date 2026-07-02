package com.kaushik.service;

import com.kaushik.model.Coin;

public interface GeminiService {

    String getResponse(String prompt) throws Exception;

    String extractCoin(String message) throws Exception;

}