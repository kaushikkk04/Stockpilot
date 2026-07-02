package com.kaushik.service.impl;

import com.kaushik.domain.PaymentMethod;
import com.kaushik.domain.PaymentOrderStatus;
import com.kaushik.model.PaymentOrder;
import com.kaushik.model.User;
import com.kaushik.model.Wallet;
import com.kaushik.repository.PaymentOrderRepository;
import com.kaushik.response.PaymentResponse;
import com.kaushik.service.CurrencyService;
import com.kaushik.service.PaymentService;
import com.kaushik.service.WalletService;
import com.paypal.core.PayPalHttpClient;
import com.paypal.core.PayPalEnvironment;
import com.paypal.http.HttpResponse;
import com.paypal.orders.*;
import com.razorpay.Payment;
import com.razorpay.PaymentLink;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.List;

@Service
public class PaymentServiceImpl implements PaymentService {

    @Autowired
    private PaymentOrderRepository paymentOrderRepository;

    @Autowired
    private WalletService walletService;

    @Autowired
    private CurrencyService currencyService;

    @Value("${paypal.client.id}")
    private String paypalClientId;

    @Value("${paypal.client.secret}")
    private String paypalClientSecret;

    @Value("${razorpay.api.key}")
    private String apiKey;

    @Value("${razorpay.api.secret}")
    private String apiSecretKey;

    @Override
    public PaymentOrder createOrder(User user, BigDecimal amount, PaymentMethod paymentMethod) throws Exception {

        PaymentOrder paymentOrder = new PaymentOrder();

        paymentOrder.setUser(user);

        if (paymentMethod == PaymentMethod.RAZORPAY) {

            // Convert INR -> USD before saving
            BigDecimal usdAmount = currencyService.convertInrToUsd(amount);
            paymentOrder.setAmount(usdAmount);

        } else {

            // PayPal already uses USD
            paymentOrder.setAmount(amount);

        }

        paymentOrder.setPaymentMethod(paymentMethod);
        paymentOrder.setStatus(PaymentOrderStatus.PENDING);

        return paymentOrderRepository.save(paymentOrder);
    }

    @Override
    public PaymentOrder getPaymentOrderById(Long id) throws Exception {
        return paymentOrderRepository.findById(id)
                .orElseThrow(() -> new Exception("Payment order not found."));
    }

    @Override
    public Boolean proceedPaymentOrder(PaymentOrder paymentOrder, String paymentId) throws RazorpayException {
        if (paymentOrder.getStatus() == null) {
            paymentOrder.setStatus(PaymentOrderStatus.PENDING);
        }
        if (paymentOrder.getStatus().equals(PaymentOrderStatus.PENDING)) {
            if (paymentOrder.getPaymentMethod().equals(PaymentMethod.RAZORPAY)) {
                RazorpayClient razorpayClient = new RazorpayClient(apiKey, apiSecretKey);
                Payment payment = razorpayClient.payments.fetch(paymentId);
                Integer amount = payment.get("amount");
                String status = payment.get("status");
                if (status.equals("captured")) {

                    paymentOrder.setStatus(PaymentOrderStatus.SUCCESS);
                    paymentOrderRepository.save(paymentOrder);

                    Wallet wallet = walletService.getUserWallet(paymentOrder.getUser());

                    walletService.addBalance(wallet, paymentOrder.getAmount());

                    return true;
                }
                paymentOrder.setStatus(PaymentOrderStatus.FAILED);
                paymentOrderRepository.save(paymentOrder);
                return false;
            }
            // PayPal — mark as success (PayPal already verified on redirect)
            paymentOrder.setStatus(PaymentOrderStatus.SUCCESS);
            paymentOrderRepository.save(paymentOrder);
            return true;
        }
        return false;
    }

    @Override
    public PaymentResponse createRazorpayPaymentLink(User user, BigDecimal amount, Long orderId) throws RazorpayException {
        BigDecimal razorpayAmount = amount.multiply(BigDecimal.valueOf(100));
        try {
            RazorpayClient razorpay = new RazorpayClient(apiKey, apiSecretKey);
            JSONObject paymentLinkRequest = new JSONObject();
            paymentLinkRequest.put("amount", razorpayAmount.longValue());
            paymentLinkRequest.put("currency", "INR");
            JSONObject customer = new JSONObject();
            customer.put("name", user.getFullName());
            customer.put("email", user.getEmail());
            paymentLinkRequest.put("customer", customer);
            JSONObject notify = new JSONObject();
            notify.put("email", true);
            paymentLinkRequest.put("notify", notify);
            paymentLinkRequest.put("reminder_enable", true);
            paymentLinkRequest.put("callback_url", "http://localhost:5173/wallet?order_id=" + orderId);
            paymentLinkRequest.put("callback_method", "get");
            PaymentLink paymentLink = razorpay.paymentLink.create(paymentLinkRequest);
            String paymentLinkUrl = paymentLink.get("short_url");
            PaymentResponse response = new PaymentResponse();
            response.setPayment_url(paymentLinkUrl);
            return response;
        } catch (RazorpayException e) {
            throw new RazorpayException(e.getMessage());
        }
    }

    @Override
    public PaymentResponse createPaypalPaymentLink(User user, BigDecimal amount, Long orderId) throws IOException {

        // Create PayPal client
        PayPalEnvironment environment = new PayPalEnvironment.Sandbox(paypalClientId, paypalClientSecret);
        PayPalHttpClient client = new PayPalHttpClient(environment);

        // Build order request
        OrderRequest orderRequest = new OrderRequest();
        orderRequest.checkoutPaymentIntent("CAPTURE");

        // Set amount
        AmountWithBreakdown amountWithBreakdown = new AmountWithBreakdown()
                .currencyCode("USD")
                .value(String.valueOf(amount));

        PurchaseUnitRequest purchaseUnit = new PurchaseUnitRequest()
                .amountWithBreakdown(amountWithBreakdown);

        orderRequest.purchaseUnits(Arrays.asList(purchaseUnit));

        // Set redirect URLs
        ApplicationContext applicationContext = new ApplicationContext()
                .returnUrl("http://localhost:5454/api/payment/paypal/success?order_id=" + orderId)
                .cancelUrl("http://localhost:5173/wallet");

        orderRequest.applicationContext(applicationContext);

        // Create order
        OrdersCreateRequest request = new OrdersCreateRequest().requestBody(orderRequest);
        HttpResponse<Order> response = client.execute(request);
        Order order = response.result();

        // Get approval URL from links
        String approvalUrl = order.links().stream()
                .filter(link -> link.rel().equals("approve"))
                .findFirst()
                .map(LinkDescription::href)
                .orElseThrow(() -> new IOException("No approval URL found"));

        PaymentResponse paymentResponse = new PaymentResponse();
        paymentResponse.setPayment_url(approvalUrl);
        return paymentResponse;
    }

    @Override
    public void capturePaypalPayment(String paypalOrderId, Long orderId) throws Exception {

        PayPalEnvironment environment =
                new PayPalEnvironment.Sandbox(paypalClientId, paypalClientSecret);

        PayPalHttpClient client = new PayPalHttpClient(environment);

        OrdersCaptureRequest request = new OrdersCaptureRequest(paypalOrderId);

        HttpResponse<Order> response = client.execute(request);

        Order order = response.result();

        if (!"COMPLETED".equals(order.status())) {
            throw new Exception("Payment not completed");
        }

        PaymentOrder paymentOrder = getPaymentOrderById(orderId);

        paymentOrder.setStatus(PaymentOrderStatus.SUCCESS);

        paymentOrderRepository.save(paymentOrder);

        // Add money to wallet
        User user = paymentOrder.getUser();

        Wallet wallet = walletService.getUserWallet(paymentOrder.getUser());

        walletService.addBalance(wallet, paymentOrder.getAmount());

        wallet = walletService.getUserWallet(paymentOrder.getUser());
    }
}