package com.kaushik.service;

import com.kaushik.domain.VerificationType;
import com.kaushik.model.ForgotPasswordToken;
import com.kaushik.model.User;

public interface ForgotPasswordService {

    ForgotPasswordToken createToken(User user, String id, String otp, VerificationType verificationType, String sendTo);

    ForgotPasswordToken findById(String Id);

    ForgotPasswordToken findByUser(Long UserId);

    void deleteToken(ForgotPasswordToken token);
}
