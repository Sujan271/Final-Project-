package com.petstore.controller;

import com.petstore.model.User;
import com.petstore.service.OtpService;
import com.petstore.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "http://localhost:3000")
public class UserController {

    @Autowired
    private UserService userService;

    @Autowired
    private OtpService otpService;

    @GetMapping
    public ResponseEntity<List<User>> getAllUsers() {
        List<User> users = userService.getAllUsers();
        return ResponseEntity.ok(users);
    }

    @PostMapping("/signup/request-otp")
    public ResponseEntity<Map<String, String>> requestOtp(@RequestBody Map<String, String> request) {
        Map<String, String> response = new HashMap<>();
        
        String email = request.get("email");
        String name = request.get("name");

        if (email == null || email.isEmpty()) {
            response.put("error", "Email is required");
            return ResponseEntity.badRequest().body(response);
        }

        if (name == null || name.isEmpty()) {
            response.put("error", "Name is required");
            return ResponseEntity.badRequest().body(response);
        }

        // Check if email already exists
        if (userService.emailExists(email)) {
            response.put("error", "Email already registered");
            return ResponseEntity.badRequest().body(response);
        }

        try {
            // Generate OTP and save to database
            String otp = otpService.generateOtp(email);
            
            // Send OTP to user's email address
            try {
                otpService.sendOtpEmail(email, otp);
                response.put("message", "OTP sent to " + email + ". Please check your inbox.");
                response.put("email", email);
                return ResponseEntity.ok(response);
            } catch (RuntimeException emailException) {
                // Email sending failed - provide helpful error message
                String errorMsg = emailException.getMessage();
                if (errorMsg != null && errorMsg.contains("Email not configured")) {
                    response.put("error", "Email service not configured. Please contact administrator.");
                } else if (errorMsg != null && errorMsg.contains("authentication failed")) {
                    response.put("error", "Email authentication failed. Please check Gmail app password configuration.");
                } else {
                    response.put("error", "Failed to send email to " + email + ". Please verify your email address and try again.");
                }
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
            }
        } catch (Exception e) {
            response.put("error", "Failed to generate OTP. Please try again later.");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @PostMapping("/order/request-otp")
    public ResponseEntity<Map<String, String>> requestOrderOtp(@RequestBody Map<String, String> request) {
        Map<String, String> response = new HashMap<>();
        
        String email = request.get("email");
        String name = request.get("name");

        if (email == null || email.isEmpty()) {
            response.put("error", "Email is required");
            return ResponseEntity.badRequest().body(response);
        }

        if (name == null || name.isEmpty()) {
            response.put("error", "Name is required");
            return ResponseEntity.badRequest().body(response);
        }

        // For orders, we don't check if email exists - allow OTP for any email
        try {
            // Generate OTP and save to database
            String otp = otpService.generateOtp(email);
            
            // Send OTP to user's email address for order verification
            try {
                otpService.sendOrderOtpEmail(email, otp);
                response.put("message", "OTP sent to " + email + ". Please check your inbox.");
                response.put("email", email);
                return ResponseEntity.ok(response);
            } catch (RuntimeException emailException) {
                // Email sending failed - provide helpful error message
                String errorMsg = emailException.getMessage();
                if (errorMsg != null && errorMsg.contains("Email not configured")) {
                    response.put("error", "Email service not configured. Please contact administrator.");
                } else if (errorMsg != null && errorMsg.contains("authentication failed")) {
                    response.put("error", "Email authentication failed. Please check Gmail app password configuration.");
                } else {
                    response.put("error", "Failed to send email to " + email + ". Please verify your email address and try again.");
                }
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
            }
        } catch (Exception e) {
            response.put("error", "Failed to generate OTP. Please try again later.");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @PostMapping("/signup/verify-otp")
    public ResponseEntity<Map<String, String>> verifyOtp(@RequestBody Map<String, String> request) {
        Map<String, String> response = new HashMap<>();
        
        String email = request.get("email");
        String otp = request.get("otp");

        if (email == null || email.isEmpty() || otp == null || otp.isEmpty()) {
            response.put("error", "Email and OTP are required");
            return ResponseEntity.badRequest().body(response);
        }

        boolean isValid = otpService.verifyOtp(email, otp);
        
        if (isValid) {
            response.put("message", "OTP verified successfully");
            response.put("verified", "true");
            return ResponseEntity.ok(response);
        } else {
            response.put("error", "Invalid or expired OTP");
            return ResponseEntity.badRequest().body(response);
        }
    }

    @PostMapping("/signup/set-password")
    public ResponseEntity<Map<String, Object>> setPassword(@RequestBody Map<String, String> request) {
        Map<String, Object> response = new HashMap<>();
        
        String email = request.get("email");
        String name = request.get("name");
        String password = request.get("password");

        if (email == null || email.isEmpty() || 
            name == null || name.isEmpty() || 
            password == null || password.isEmpty()) {
            response.put("error", "Email, name, and password are required");
            return ResponseEntity.badRequest().body(response);
        }

        if (password.length() < 6) {
            response.put("error", "Password must be at least 6 characters");
            return ResponseEntity.badRequest().body(response);
        }

        // Check if OTP was verified
        var latestOtp = otpService.getLatestOtp(email);
        if (latestOtp.isEmpty() || !latestOtp.get().getVerified()) {
            response.put("error", "Please verify your email with OTP first");
            return ResponseEntity.badRequest().body(response);
        }

        // Check if user already exists
        if (userService.emailExists(email)) {
            response.put("error", "Email already registered");
            return ResponseEntity.badRequest().body(response);
        }

        try {
            // Create user
            User user = userService.createUser(name, email, password);
            response.put("message", "Account created successfully");
            response.put("user", Map.of(
                "id", user.getId(),
                "name", user.getName(),
                "email", user.getEmail()
            ));
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (Exception e) {
            response.put("error", "Failed to create account: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(@RequestBody Map<String, String> request) {
        Map<String, Object> response = new HashMap<>();
        
        String email = request.get("email");
        String password = request.get("password");

        if (email == null || email.isEmpty() || password == null || password.isEmpty()) {
            response.put("error", "Email and password are required");
            return ResponseEntity.badRequest().body(response);
        }

        var userOpt = userService.findByEmail(email);
        if (userOpt.isEmpty()) {
            response.put("error", "Invalid email or password");
            return ResponseEntity.badRequest().body(response);
        }

        User user = userOpt.get();
        
        // Verify password
        if (!userService.verifyPassword(password, user.getPassword())) {
            response.put("error", "Invalid email or password");
            return ResponseEntity.badRequest().body(response);
        }

        // Login successful
        response.put("message", "Login successful");
        response.put("user", Map.of(
            "id", user.getId(),
            "name", user.getName(),
            "email", user.getEmail(),
            "role", user.getRole()
        ));
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteUser(@PathVariable Long id) {
        Map<String, String> response = new HashMap<>();
        
        try {
            var userOpt = userService.findById(id);
            if (userOpt.isEmpty()) {
                response.put("error", "User not found");
                return ResponseEntity.notFound().build();
            }
            
            userService.deleteById(id);
            response.put("message", "User deleted successfully");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("error", "Failed to delete user: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
}

