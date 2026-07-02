package com.kaushik.service.impl;

import com.kaushik.config.JwtProvider;
import com.kaushik.domain.AccountStatus;
import com.kaushik.domain.VerificationType;
import com.kaushik.model.*;
import com.kaushik.repository.AssetRepository;
import com.kaushik.repository.DeletedAccountLogRepository;
import com.kaushik.repository.UserRepository;
import com.kaushik.repository.WalletRepository;
import com.kaushik.service.UserService;
import com.kaushik.service.VerificationCodeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class UserServiceImpl implements UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private VerificationCodeService verificationCodeService;

    @Autowired
    private WalletRepository walletRepository;

    @Autowired
    private DeletedAccountLogRepository deletedAccountLogRepository;

    @Autowired
    private AssetRepository assetRepository;

    @Override
    public User findUserProfileByJwt(String jwt) throws Exception {
        String email = JwtProvider.getEmailFromToken(jwt);
        User user = userRepository.findByEmail(email);

        if (user == null){
            throw new Exception("User not found.");
        }
        return user;
    }

    @Override
    public User findUserByEmail(String email) throws Exception {

        User user = userRepository.findByEmail(email);

        if (user == null){
            throw new Exception("User not found.");
        }
        return user;
    }

    @Override
    public User findUserById(Long userId) throws Exception {
        Optional<User> user = userRepository.findById(userId);
        if (user.isEmpty()){
            throw new Exception("User not found.");
        }
        return user.get();
    }

    @Override
    public User enableTwoFactorAuthentication(VerificationType verificationType, String sendTo, User user) {
        TwoFactorAuth twoFactorAuth = new TwoFactorAuth();
        twoFactorAuth.setEnabled(true);
        twoFactorAuth.setSendTo(verificationType);

        user.setTwoFactorAuth(twoFactorAuth);

        return userRepository.save(user);
    }


    @Override
    public User updatePassword(User user, String newPassword) {
        if (passwordEncoder.matches(newPassword, user.getPassword())) {
            throw new RuntimeException("New password cannot be same as old password.");
        }
        user.setPassword(passwordEncoder.encode(newPassword));
        return userRepository.save(user);
    }

    @Override
    public User changePassword(User user, String oldPassword, String newPassword) throws Exception {
        if (!passwordEncoder.matches(oldPassword, user.getPassword())) {
            throw new Exception("Current password is incorrect.");
        }
        return updatePassword(user, newPassword);
    }



    @Override
    public void permanentlyDeleteExpiredAccounts() {
        List<User> expiredUsers = userRepository
                .findByAccountStatusAndDeletionScheduledAtBefore(AccountStatus.PENDING_DELETION, LocalDateTime.now());

        for (User user : expiredUsers) {
            DeletedAccountLog log = new DeletedAccountLog();
            log.setEmail(user.getEmail());
            log.setFullName(user.getFullName());
            log.setReason(user.getDeletionReason());
            log.setReasonOther(user.getDeletionReasonOther());
            log.setDeletedAt(LocalDateTime.now());
            deletedAccountLogRepository.save(log);

            Wallet wallet = walletRepository.findByUserId(user.getId());
            if (wallet != null) {
                walletRepository.delete(wallet);
            }
            userRepository.delete(user);
        }
    }

    @Override
    public void verifyPassword(User user, String password) throws Exception {
        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new Exception("Incorrect password.");
        }
    }

    @Override
    public User requestAccountDeletion(User user, String password, String reason, String reasonOther, String otp) throws Exception {
        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new Exception("Incorrect password.");
        }

        Wallet wallet = walletRepository.findByUserId(user.getId());
        if (wallet != null && wallet.getBalance().compareTo(BigDecimal.ZERO) != 0) {
            throw new Exception("Please withdraw your full wallet balance before deleting your account.");
        }

        List<Asset> assets = assetRepository.findByUserId(user.getId());
        if (!assets.isEmpty()) {
            throw new Exception("Please sell all your coin holdings before deleting your account.");
        }

        VerificationCode verificationCode = verificationCodeService.getVerificationCodeByUser(user.getId());
        if (verificationCode == null || !verificationCode.getOtp().equals(otp)) {
            throw new Exception("Invalid or expired OTP.");
        }

        user.setAccountStatus(AccountStatus.PENDING_DELETION);
        user.setDeletionScheduledAt(LocalDateTime.now().plusDays(10));
        user.setDeletionReason(reason);
        user.setDeletionReasonOther(reasonOther);

        verificationCodeService.deleteVerificationCodeById(verificationCode);

        return userRepository.save(user);
    }
}
