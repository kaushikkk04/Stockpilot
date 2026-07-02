package com.kaushik.service;

import com.kaushik.domain.PaymentMethod;
import com.kaushik.model.PaymentOrder;
import com.kaushik.model.User;
import com.kaushik.response.PaymentResponse;
import com.razorpay.RazorpayException;
import java.io.IOException;
import java.math.BigDecimal;

public interface PaymentService {

    PaymentOrder createOrder(User user, BigDecimal amount, PaymentMethod paymentMethod) throws Exception;

    PaymentOrder getPaymentOrderById(Long id) throws Exception;

    Boolean proceedPaymentOrder(PaymentOrder paymentOrder, String paymentId) throws RazorpayException;

    PaymentResponse createRazorpayPaymentLink(User user, BigDecimal amount, Long orderId) throws RazorpayException;

    PaymentResponse createPaypalPaymentLink(User user, BigDecimal amount, Long orderId) throws IOException;

    void capturePaypalPayment(String paypalOrderId, Long orderId) throws Exception;
}