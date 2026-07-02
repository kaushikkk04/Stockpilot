package com.kaushik.service.impl;

import com.kaushik.domain.OrderType;
import com.kaushik.domain.WalletTransactionType;
import com.kaushik.model.Order;
import com.kaushik.model.PendingUserVerification;
import com.kaushik.model.User;
import com.kaushik.model.Wallet;
import com.kaushik.repository.PendingUserVerificationRepository;
import com.kaushik.repository.WalletRepository;
import com.kaushik.service.PendingUserVerificationService;
import com.kaushik.service.TransactionService;
import com.kaushik.service.WalletService;
import com.kaushik.utils.WalletIdGenerator;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;

@Service
public class WalletServiceImpl implements WalletService {

    @Autowired
    private WalletRepository walletRepository;

    @Autowired
    private TransactionService transactionService;

    @Override
    public Wallet getUserWallet(User user) {
        Wallet wallet = walletRepository.findByUserId(user.getId());

        if (wallet == null) {
            wallet = new Wallet();
            wallet.setUser(user);
            wallet.setWalletId(WalletIdGenerator.generateWalletId());
            walletRepository.save(wallet);
        }
        return wallet;
    }

    @Override
    public Wallet addBalance(Wallet wallet, BigDecimal money) {
        BigDecimal balance = wallet.getBalance();
        BigDecimal newBalance = balance.add(money);

        wallet.setBalance(newBalance);
        transactionService.createTransaction(
                wallet,
                WalletTransactionType.ADD_MONEY,
                null,
                "Wallet Top Up",
                money
        );
        return walletRepository.save(wallet);
    }

    @Override
    public Wallet findWalletByWalletId(String walletId) throws Exception {

        Wallet wallet = walletRepository.findByWalletId(walletId);

        if (wallet == null) {
            throw new Exception("Recipient wallet not found.");
        }

        return wallet;
    }

    @Override
    public Wallet walletToWalletTransfer(User sender, Wallet receiverWallet, BigDecimal amount) throws Exception {
        Wallet senderWallet = getUserWallet(sender);

        if (senderWallet.getId().equals(receiverWallet.getId())) {
            throw new Exception("You cannot transfer money to your own wallet.");
        }

        if (senderWallet.getBalance().compareTo(amount) < 0) {
            throw new Exception("Insufficient balance.");
        }

        BigDecimal senderBalance = senderWallet.getBalance().subtract(amount);
        senderWallet.setBalance(senderBalance);
        walletRepository.save(senderWallet);

        transactionService.createTransaction(
                senderWallet,
                WalletTransactionType.WALLET_TRANSFER,
                null,
                "Transfer",
                amount
        );

        BigDecimal receiverBalance = receiverWallet.getBalance().add(amount);
        receiverWallet.setBalance(receiverBalance);
        walletRepository.save(receiverWallet);

        return senderWallet;
    }

    @Override
    public Wallet payOrderPayment(Order order, User user) throws Exception {
        Wallet wallet = getUserWallet(user);

        if (order.getOrderType().equals(OrderType.BUY)) {
            if (wallet.getBalance().compareTo(order.getPrice()) < 0) {
                throw new Exception("Insufficient funds for this transaction.");
            }
            BigDecimal newBalance = wallet.getBalance().subtract(order.getPrice());
            wallet.setBalance(newBalance);
            transactionService.createTransaction(
                    wallet,
                    WalletTransactionType.BUY_ASSET,
                    null,
                    "Buy Asset",
                    order.getPrice()
            );
        } else {
            BigDecimal newBalance = wallet.getBalance().add(order.getPrice());
            wallet.setBalance(newBalance);
            transactionService.createTransaction(
                    wallet,
                    WalletTransactionType.SELL_ASSET,
                    null,
                    "Sell Asset",
                    order.getPrice()
            );
        }

        walletRepository.save(wallet);
        return wallet;
    }

    }