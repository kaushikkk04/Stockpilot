package com.kaushik.service;

import com.kaushik.model.Coin;

import java.util.List;

public interface CoinService {

    List<Coin> getCoinList(int page) throws Exception;

    String getMarketChart(String coinId, int days) throws Exception;

    String getCoinDetails(String coinId) throws Exception;

    Coin findById(String coinId) throws Exception;

    List<Coin> searchCoin(String keyword) throws Exception;

    String getTop50CoinsByMarketCapRank() throws Exception;

    String getTrendingCoins() throws Exception;

    String findCoinId(String keyword) throws Exception;

    List<Coin> getTopGainers() throws Exception;

    List<Coin> getTopLosers() throws Exception;
}
