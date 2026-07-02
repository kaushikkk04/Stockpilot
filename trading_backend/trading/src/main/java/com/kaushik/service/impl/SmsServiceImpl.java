package com.kaushik.service.impl;

import com.twilio.Twilio;
import com.twilio.rest.verify.v2.service.Verification;
import com.twilio.rest.verify.v2.service.VerificationCheck;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class SmsServiceImpl {

    @Value("${twilio.account.sid}")
    private String accountSid;

    @Value("${twilio.auth.token}")
    private String authToken;

    @Value("${twilio.verify.service.sid}")
    private String verifyServiceSid;

    public void sendOtp(String phoneNumber) {
        Twilio.init(accountSid, authToken);
        Verification.creator(verifyServiceSid, phoneNumber, "sms").create();
    }

    public boolean verifyOtp(String phoneNumber, String otp) {
        Twilio.init(accountSid, authToken);
        try {
            VerificationCheck check = VerificationCheck.creator(verifyServiceSid)
                    .setTo(phoneNumber)
                    .setCode(otp)
                    .create();
            return "approved".equals(check.getStatus());
        } catch (Exception e) {
            return false;
        }
    }
}