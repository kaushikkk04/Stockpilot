package com.kaushik.request;

import lombok.Data;

@Data
public class VerifySignupOtpRequest {
    private String email;
    private String otp;
}