package com.petstore.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    public void sendOtpEmail(String toEmail, String otp) {
        // Validate recipient email
        if (toEmail == null || toEmail.isEmpty()) {
            throw new RuntimeException("Recipient email address is required");
        }
        
        // Check if sender email is configured
        if (fromEmail == null || fromEmail.equals("your-email@gmail.com") || 
            fromEmail.isEmpty()) {
            throw new RuntimeException("Email not configured. Please set spring.mail.username and spring.mail.password in application.properties");
        }

        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(toEmail); // Send to the user's email address
            message.setSubject("Pet Store - Email Verification OTP");
            message.setText("Dear User,\n\n" +
                    "Thank you for signing up with Pet Store!\n\n" +
                    "Your OTP (One-Time Password) for email verification is:\n\n" +
                    "    " + otp + "\n\n" +
                    "This OTP will expire in 10 minutes.\n\n" +
                    "If you didn't request this, please ignore this email.\n\n" +
                    "Best regards,\n" +
                    "Pet Store Team");
            
            mailSender.send(message);
            System.out.println("✓ OTP email sent successfully to: " + toEmail);
        } catch (org.springframework.mail.MailAuthenticationException e) {
            System.err.println("✗ Email authentication failed for: " + toEmail);
            throw new RuntimeException("Email authentication failed. Please check your Gmail app password in application.properties", e);
        } catch (org.springframework.mail.MailSendException e) {
            System.err.println("✗ Failed to send email to: " + toEmail);
            System.err.println("Error: " + e.getMessage());
            throw new RuntimeException("Failed to send email to " + toEmail + ". Please check your email configuration and network connection.", e);
        } catch (Exception e) {
            System.err.println("✗ Unexpected error sending email to: " + toEmail);
            System.err.println("Error: " + e.getMessage());
            throw new RuntimeException("Failed to send email: " + e.getMessage(), e);
        }
    }

    public void sendOrderOtpEmail(String toEmail, String otp) {
        // Validate recipient email
        if (toEmail == null || toEmail.isEmpty()) {
            throw new RuntimeException("Recipient email address is required");
        }
        
        // Check if sender email is configured
        if (fromEmail == null || fromEmail.equals("your-email@gmail.com") || 
            fromEmail.isEmpty()) {
            throw new RuntimeException("Email not configured. Please set spring.mail.username and spring.mail.password in application.properties");
        }

        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(toEmail); // Send to the user's email address
            message.setSubject("Pet Store - Order Confirmation OTP");
            message.setText("Dear Customer,\n\n" +
                    "Thank you for your order with Pet Store!\n\n" +
                    "To confirm your order, please enter the following OTP (One-Time Password):\n\n" +
                    "    " + otp + "\n\n" +
                    "This OTP will expire in 10 minutes.\n\n" +
                    "If you didn't place this order, please ignore this email.\n\n" +
                    "Best regards,\n" +
                    "Pet Store Team");
            
            mailSender.send(message);
            System.out.println("✓ Order OTP email sent successfully to: " + toEmail);
        } catch (org.springframework.mail.MailAuthenticationException e) {
            System.err.println("✗ Email authentication failed for: " + toEmail);
            throw new RuntimeException("Email authentication failed. Please check your Gmail app password in application.properties", e);
        } catch (org.springframework.mail.MailSendException e) {
            System.err.println("✗ Failed to send email to: " + toEmail);
            System.err.println("Error: " + e.getMessage());
            throw new RuntimeException("Failed to send email to " + toEmail + ". Please check your email configuration and network connection.", e);
        } catch (Exception e) {
            System.err.println("✗ Unexpected error sending email to: " + toEmail);
            System.err.println("Error: " + e.getMessage());
            throw new RuntimeException("Failed to send email: " + e.getMessage(), e);
        }
    }
}

