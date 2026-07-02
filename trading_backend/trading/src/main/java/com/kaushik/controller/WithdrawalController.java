package com.kaushik.controller;

import com.kaushik.domain.WalletTransactionType;
import com.kaushik.model.User;
import com.kaushik.model.Wallet;
import com.kaushik.model.WalletTransaction;
import com.kaushik.model.Withdrawal;
import com.kaushik.service.TransactionService;
import com.kaushik.service.UserService;
import com.kaushik.service.WalletService;
import com.kaushik.service.WithdrawalService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.kaushik.model.PaymentDetails;
import com.kaushik.repository.PaymentDetailsRepository;
import com.kaushik.response.WithdrawalAdminResponse;

import java.math.BigDecimal;
import java.util.stream.Collectors;

import java.util.List;

@RestController
public class WithdrawalController {

    @Autowired
    private WithdrawalService withdrawalService;

    @Autowired
    private WalletService walletService;

    @Autowired
    private UserService userService;

    @Autowired
    private TransactionService transactionService;

    @Autowired
    private PaymentDetailsRepository paymentDetailsRepository;

    @PostMapping("/api/withdrawal/{amount}")
    public ResponseEntity<?> withdrawalRequest(
            @PathVariable BigDecimal amount,
            @RequestHeader("Authorization") String jwt) throws Exception {

        User user = userService.findUserProfileByJwt(jwt);
        Wallet userWallet = walletService.getUserWallet(user);

        Withdrawal withdrawal = withdrawalService.requestWithdrawal(amount, user);
        walletService.addBalance(userWallet, withdrawal.getAmount().negate());

        WalletTransaction walletTransaction = transactionService.createTransaction(userWallet, WalletTransactionType.WITHDRAWAL, null,
                "bank account withdrawal.", withdrawal.getAmount());

        return new ResponseEntity<>(withdrawal, HttpStatus.OK);
    }

    @PatchMapping("/api/admin/withdrawal/{id}/proceed/{accept}")
    public ResponseEntity<?> proceedWithdrawal(
            @PathVariable Long id,
            @PathVariable boolean accept,
            @RequestHeader("Authorization") String jwt) throws Exception {

                User user = userService.findUserProfileByJwt(jwt);

                Withdrawal withdrawal = withdrawalService.proceedWithdrawal(id, accept);
                Wallet userWallet = walletService.getUserWallet(user);

                if (!accept){
                    walletService.addBalance(userWallet, withdrawal.getAmount());
                }

                return new ResponseEntity<>(withdrawal, HttpStatus.OK);

    }

    @GetMapping("/api/withdrawal")
    public ResponseEntity<List<Withdrawal>> getWithdrawalHistory(
            @RequestHeader("Authorization") String jwt) throws Exception {
        User user = userService.findUserProfileByJwt(jwt);

        List<Withdrawal> withdrawal = withdrawalService.getUsersWithdrawalHistory(user);
        return new ResponseEntity<>(withdrawal, HttpStatus.OK);
    }

    @GetMapping("/api/admin/withdrawal")
    public ResponseEntity<List<WithdrawalAdminResponse>> getAllWithdrawalRequest(
            @RequestHeader("Authorization") String jwt) throws Exception {
        User user = userService.findUserProfileByJwt(jwt);

        List<Withdrawal> withdrawals = withdrawalService.getAllWithdrawalRequest();

        List<WithdrawalAdminResponse> response = withdrawals.stream().map(w -> {
            WithdrawalAdminResponse res = new WithdrawalAdminResponse();
            res.setId(w.getId());
            res.setAmount(w.getAmount());
            res.setStatus(w.getStatus());
            res.setDate(w.getDate());
            res.setUser(w.getUser());

            PaymentDetails pd = paymentDetailsRepository.findByUserId(w.getUser().getId());
            res.setPaymentDetails(pd);

            return res;
        }).collect(Collectors.toList());

        return new ResponseEntity<>(response, HttpStatus.OK);
    }


}
