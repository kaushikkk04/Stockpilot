package com.kaushik.controller;

import com.kaushik.request.ContactRequest;
import com.kaushik.response.ApiResponse;
import com.kaushik.service.impl.EmailService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class ContactController {

    @Autowired
    private EmailService emailService;

    @PostMapping("/api/contact")
    public ResponseEntity<ApiResponse> submitContactForm(@RequestBody ContactRequest request) {
        try {
            emailService.sendContactUsEmail(
                    request.getName(), request.getEmail(), request.getSubject(), request.getMessage()
            );
            ApiResponse response = new ApiResponse();
            response.setMessage("Your message has been sent. Our team will get back to you shortly.");
            return new ResponseEntity<>(response, HttpStatus.OK);
        } catch (Exception e) {
            ApiResponse response = new ApiResponse();
            response.setMessage("Could not send your message. Please try again.");
            return new ResponseEntity<>(response, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
}