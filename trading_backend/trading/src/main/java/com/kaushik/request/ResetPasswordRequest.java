package com.kaushik.request;

import lombok.Data;

@Data
public class ResetPasswordRequest {

    private String otp;

    private String password;
}
