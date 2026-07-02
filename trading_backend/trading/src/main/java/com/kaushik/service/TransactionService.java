package com.kaushik.service;

import com.kaushik.domain.WalletTransactionType;
import com.kaushik.model.Wallet;
import com.kaushik.model.WalletTransaction;

import java.math.BigDecimal;
import java.util.List;

public interface TransactionService {

    List<WalletTransaction> getTransactionByWallet(Wallet wallet);

    WalletTransaction createTransaction(Wallet wallet, WalletTransactionType type, String transferId, String purpose, BigDecimal amount);

}