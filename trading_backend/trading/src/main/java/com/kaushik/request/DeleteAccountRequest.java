package com.kaushik.request;

import lombok.Data;

@Data
public class DeleteAccountRequest {
    private String reason;

    private String reasonOther;

    private String password;

    private String otp;
}