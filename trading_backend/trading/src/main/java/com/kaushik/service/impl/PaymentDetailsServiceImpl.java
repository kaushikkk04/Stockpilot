package com.kaushik.service.impl;

import com.kaushik.model.PaymentDetails;
import com.kaushik.model.User;
import com.kaushik.repository.PaymentDetailsRepository;
import com.kaushik.service.PaymentDetailsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class PaymentDetailsServiceImpl implements PaymentDetailsService {

    @Autowired
    private PaymentDetailsRepository paymentDetailsRepository;

    @Override
    public PaymentDetails addPaymentDetails(String accountNumber, String accountHolderName, String ifsc, String bankName, User user) {
        PaymentDetails existing = paymentDetailsRepository.findByUserId(user.getId());

        if (existing != null) {
            throw new RuntimeException("Payment details already exist.");
        }
        PaymentDetails paymentDetails = new PaymentDetails();
        paymentDetails.setAccountNumber(accountNumber);
        paymentDetails.setAccountHolderName(accountHolderName);
        paymentDetails.setIfsc(ifsc);
        paymentDetails.setBankName(bankName);
        paymentDetails.setUser(user);

        return paymentDetailsRepository.save(paymentDetails);
    }

    @Override
    public PaymentDetails getUsersPaymentDetails(User user) {
        return paymentDetailsRepository.findByUserId(user.getId());
    }

    @Override
    public PaymentDetails updatePaymentDetails(PaymentDetails paymentDetails, User user) {

        PaymentDetails existingPaymentDetails = paymentDetailsRepository.findByUserId(user.getId());

        existingPaymentDetails.setAccountHolderName(paymentDetails.getAccountHolderName());

        existingPaymentDetails.setAccountNumber(paymentDetails.getAccountNumber());

        existingPaymentDetails.setIfsc(paymentDetails.getIfsc());

        existingPaymentDetails.setBankName(paymentDetails.getBankName());

        return paymentDetailsRepository.save(existingPaymentDetails);
    }
}
