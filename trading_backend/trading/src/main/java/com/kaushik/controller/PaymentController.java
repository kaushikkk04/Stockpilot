package com.kaushik.controller;

import com.kaushik.domain.PaymentMethod;
import com.kaushik.model.PaymentOrder;
import com.kaushik.model.User;
import com.kaushik.response.PaymentResponse;
import com.kaushik.service.PaymentService;
import com.kaushik.service.UserService;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;

@RestController
public class PaymentController {

    @Autowired
    private UserService userService;

    @Autowired
    private PaymentService paymentService;

    @PostMapping("/api/payment/{paymentMethod}/amount/{amount}")
    public ResponseEntity<PaymentResponse> paymentHandler(
            @PathVariable PaymentMethod paymentMethod,
            @PathVariable BigDecimal amount,
            @RequestHeader("Authorization") String jwt) throws Exception {

        User user = userService.findUserProfileByJwt(jwt);

        PaymentResponse paymentResponse;

        PaymentOrder order = paymentService.createOrder(user, amount, paymentMethod);

        if (paymentMethod.equals(PaymentMethod.RAZORPAY)){
            paymentResponse = paymentService.createRazorpayPaymentLink(user, amount, order.getId());
        }
        else {
            paymentResponse = paymentService.createPaypalPaymentLink(user, amount, order.getId());
        }

        return new ResponseEntity<>(paymentResponse, HttpStatus.CREATED);

    }

    @GetMapping("/api/payment/paypal/success")
    public void paypalSuccess(
            @RequestParam("token") String paypalOrderId,
            @RequestParam("order_id") Long orderId,
            HttpServletResponse response) throws Exception {

        paymentService.capturePaypalPayment(paypalOrderId, orderId);

        response.sendRedirect("http://localhost:5173/wallet");
    }
}
