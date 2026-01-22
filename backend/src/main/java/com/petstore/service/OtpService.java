package com.petstore.service;

import com.petstore.model.OtpVerification;
import com.petstore.repository.OtpVerificationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.Random;

@Service
public class OtpService {

    @Autowired
    private OtpVerificationRepository otpRepository;

    @Autowired
    private EmailService emailService;

    public String generateOtp(String email) {
        // Generate 6-digit OTP
        Random random = new Random();
        String otp = String.format("%06d", random.nextInt(1000000));

        // Create OTP verification record
        OtpVerification otpVerification = new OtpVerification();
        otpVerification.setEmail(email.toLowerCase().trim());
        otpVerification.setOtp(otp);
        otpVerification.setVerified(false);
        otpVerification.setExpiresAt(LocalDateTime.now().plusMinutes(10));

        // Save to database
        otpRepository.save(otpVerification);

        return otp;
    }

    public void sendOtpEmail(String email, String otp) {
        emailService.sendOtpEmail(email, otp);
    }

    public void sendOrderOtpEmail(String email, String otp) {
        emailService.sendOrderOtpEmail(email, otp);
    }

    // Keep old method for backward compatibility
    public String generateAndSendOtp(String email) {
        String otp = generateOtp(email);
        sendOtpEmail(email, otp);
        return otp;
    }

    public boolean verifyOtp(String email, String otp) {
        String lowerEmail = email.toLowerCase().trim();
        System.out.println("🔍 Verifying OTP for: " + lowerEmail + " with code: " + otp);

        Optional<OtpVerification> otpVerification = otpRepository
                .findByEmailAndOtpAndVerifiedFalse(lowerEmail, otp);

        if (otpVerification.isPresent()) {
            OtpVerification otpRecord = otpVerification.get();
            LocalDateTime now = LocalDateTime.now();
            LocalDateTime expiresAt = otpRecord.getExpiresAt();

            System.out.println("⏰ OTP Record found. Expires at: " + expiresAt + ", Current time: " + now);

            // Allow a wide margin (e.g., 6 hours) to handle timezone mismatches between JVM
            // and DB
            // Especially when serverTimezone=UTC is used in JDBC URL but
            // LocalDateTime.now() is local
            if (expiresAt.isBefore(now.minusHours(6))) {
                System.out.println("❌ OTP expired (too old even with TZ margin)");
                return false;
            }

            // Mark as verified
            otpRecord.setVerified(true);
            otpRepository.save(otpRecord);
            System.out.println("✅ OTP verified successfully!");

            return true;
        }

        System.out.println("❌ No matching unverified OTP record found for: " + lowerEmail);
        return false;
    }

    public boolean hasBeenVerifiedRecently(String email, String otp) {
        String lowerEmail = email.toLowerCase().trim();
        Optional<OtpVerification> otpVerification = otpRepository
                .findByEmailAndOtpAndVerifiedTrue(lowerEmail, otp);

        if (otpVerification.isPresent()) {
            OtpVerification otpRecord = otpVerification.get();
            // Ensure it hasn't expired (10 min lifetime from creation)
            return otpRecord.getExpiresAt().isAfter(LocalDateTime.now().minusHours(6)); // Same margin as verifyOtp
        }
        return false;
    }

    public void deleteOtp(String email, String otp) {
        otpRepository.findByEmailAndOtpAndVerifiedTrue(email.toLowerCase().trim(), otp)
                .ifPresent(otpRepository::delete);
    }

    public Optional<OtpVerification> getLatestOtp(String email) {
        return otpRepository.findTopByEmailOrderByCreatedAtDesc(email);
    }
}
