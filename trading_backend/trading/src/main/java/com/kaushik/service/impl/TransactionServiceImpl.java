    package com.kaushik.service.impl;

    import com.kaushik.domain.WalletTransactionType;
    import com.kaushik.model.Wallet;
    import com.kaushik.model.WalletTransaction;
    import com.kaushik.repository.TransactionRepository;
    import com.kaushik.service.TransactionService;
    import org.springframework.beans.factory.annotation.Autowired;
    import org.springframework.stereotype.Service;

    import java.math.BigDecimal;
    import java.time.LocalDate;
    import java.util.List;

    @Service
    public class TransactionServiceImpl implements TransactionService {

        @Autowired
        private TransactionRepository transactionRepository;

        @Override
        public List<WalletTransaction> getTransactionByWallet(Wallet wallet) {

            return transactionRepository.findByWallet(wallet);

        }
        @Override
        public WalletTransaction createTransaction(
                Wallet wallet,
                WalletTransactionType type,
                String transferId,
                String purpose,
                BigDecimal amount) {

            WalletTransaction transaction = new WalletTransaction();

            transaction.setWallet(wallet);
            transaction.setType(type);
            transaction.setTransferId(transferId);
            transaction.setPurpose(purpose);
            transaction.setAmount(amount);
            transaction.setDate(LocalDate.now());

            return transactionRepository.save(transaction);
        }

        public static class PendingUserVerificationServiceImpl {
        }
    }