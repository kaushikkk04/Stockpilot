package com.kaushik.service;

import com.kaushik.model.Order;
import com.kaushik.model.User;
import com.kaushik.model.Wallet;

import java.math.BigDecimal;

public interface WalletService {

    Wallet getUserWallet(User user);

    Wallet addBalance(Wallet wallet, BigDecimal money);

    Wallet findWalletByWalletId(String walletId) throws Exception;

    Wallet walletToWalletTransfer(User sender, Wallet receiverWallet, BigDecimal amount) throws Exception;

    Wallet payOrderPayment(Order order, User user) throws Exception;
}
