package com.kaushik.service;

import com.kaushik.model.PaymentDetails;
import com.kaushik.model.User;

public interface PaymentDetailsService {

    public PaymentDetails addPaymentDetails(String accountNumber, String accountHolderName, String ifsc, String bankName, User user);

    public PaymentDetails getUsersPaymentDetails(User user);

    PaymentDetails updatePaymentDetails(PaymentDetails paymentDetails, User user);
}
