package com.kaushik.service;

import com.kaushik.domain.VerificationType;
import com.kaushik.model.User;

public interface UserService {

    public User findUserProfileByJwt(String jwt) throws Exception;

    public User findUserByEmail(String email) throws Exception;

    public User findUserById(Long userId) throws Exception;

    public User enableTwoFactorAuthentication(VerificationType verificationType, String sendTo, User user);

    User updatePassword(User user, String newPassword);

    User changePassword(User user, String oldPassword, String newPassword) throws Exception;

    User requestAccountDeletion(User user, String password, String reason, String reasonOther, String otp) throws Exception;

    void permanentlyDeleteExpiredAccounts();

    void verifyPassword(User user, String password) throws Exception;
}
