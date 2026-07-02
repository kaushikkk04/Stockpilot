package com.kaushik.service;

import java.math.BigDecimal;

public interface CurrencyService {

    BigDecimal convertInrToUsd(BigDecimal inrAmount) throws Exception;
}
