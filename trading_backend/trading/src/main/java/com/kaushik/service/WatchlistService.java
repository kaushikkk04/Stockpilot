package com.kaushik.service;

import com.kaushik.model.Coin;
import com.kaushik.model.User;
import com.kaushik.model.Watchlist;

public interface WatchlistService {

    Watchlist findUserWatchlist(Long userId) throws Exception;

    Watchlist createWatchlist(User user);

    Watchlist findById(Long Id) throws Exception;

    Coin addItemsToWatchlist(Coin coin, User user) throws Exception;
}
