package com.kaushik.service.impl;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.MailException;
import org.springframework.mail.MailSendException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender javaMailSender;

    public void sendVerificationOtpEmail(String email, String otp) throws MessagingException {
        MimeMessage mimeMessage = javaMailSender.createMimeMessage();
        MimeMessageHelper mimeMessageHelper = new MimeMessageHelper(mimeMessage, "utf-8");

        String subject = "Verify OTP";
        String text = "Your verification code is "+otp;

        mimeMessageHelper.setSubject(subject);
        mimeMessageHelper.setText(text);
        mimeMessageHelper.setTo(email);

        try {
            javaMailSender.send(mimeMessage);
        }catch (MailException e){
            throw new MailSendException(e.getMessage());
        }
    }

    public void sendSignupOtpEmail(String email, String otp) throws MessagingException {
        MimeMessage mimeMessage = javaMailSender.createMimeMessage();
        MimeMessageHelper mimeMessageHelper = new MimeMessageHelper(mimeMessage, "utf-8");

        String subject = "Verify your email - Stock Pilot";
        String text = "Welcome to Stock Pilot!\n\nYour email verification code is " + otp +
                "\n\nThis code expires in 10 minutes. If you didn't request this, you can ignore this email.";

        mimeMessageHelper.setSubject(subject);
        mimeMessageHelper.setText(text);
        mimeMessageHelper.setTo(email);

        try {
            javaMailSender.send(mimeMessage);
        }catch (MailException e){
            throw new MailSendException(e.getMessage());
        }
    }

    public void sendContactUsEmail(String name, String email, String subject, String message) throws MessagingException {
        MimeMessage mimeMessage = javaMailSender.createMimeMessage();
        MimeMessageHelper mimeMessageHelper = new MimeMessageHelper(mimeMessage, "utf-8");

        String supportInboxEmail = "kaushikambaliya2004@gmail.com";

        String mailSubject = "[Support] " + subject + " — from " + name;
        String text = "From: " + name + " (" + email + ")\n\n" + message;

        mimeMessageHelper.setSubject(mailSubject);
        mimeMessageHelper.setText(text);
        mimeMessageHelper.setTo(supportInboxEmail);
        mimeMessageHelper.setReplyTo(email);

        try {
            javaMailSender.send(mimeMessage);
        } catch (MailException e) {
            throw new MailSendException(e.getMessage());
        }
    }
}