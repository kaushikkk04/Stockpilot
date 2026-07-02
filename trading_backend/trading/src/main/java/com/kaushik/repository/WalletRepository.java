package com.kaushik.repository;

import com.kaushik.model.Wallet;
import org.springframework.data.jpa.repository.JpaRepository;

public interface WalletRepository extends JpaRepository<Wallet, Long> {

    Wallet findByUserId(Long userId);

    Wallet findByWalletId(String walletId);
}
