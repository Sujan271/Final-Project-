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

        if (email == null || email.isEmpty()) {
            response.put("error", "Email is required");
            return ResponseEntity.badRequest().body(response);
        }

        try {
            String otp = otpService.generateOtp(email);
            otpService.sendOtpEmail(email, otp);
            response.put("message", "OTP sent to " + email);
            response.put("email", email);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("error", "Failed to send OTP: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @PostMapping("/signup/register")
    public ResponseEntity<Map<String, Object>> register(@RequestBody Map<String, String> request) {
        Map<String, Object> response = new HashMap<>();

        String email = request.get("email");
        String name = request.get("name");
        String password = request.get("password");
        String role = request.get("role");
        String phone = request.get("phone");
        String address = request.get("address");
        String idImageUrl = request.get("idImageUrl");

        if (email == null || email.isEmpty() || name == null || name.isEmpty() || password == null
                || password.isEmpty()) {
            response.put("error", "Name, email, and password are required");
            return ResponseEntity.badRequest().body(response);
        }

        if (userService.emailExists(email)) {
            // Check if user is already verified
            var userOpt = userService.findByEmail(email);
            if (userOpt.isPresent() && userOpt.get().getEmailVerified()) {
                response.put("error", "Email already registered and verified");
                return ResponseEntity.badRequest().body(response);
            }
            // If exists but not verified, we can either update details or just resend OTP
            // For now, let's just delete the unverified user and re-create to keep it
            // simple,
            // or we could update the existing one.
            userService.deleteById(userOpt.get().getId());
        }

        try {
            User user = userService.createUser(name, email, password, role, phone, address, idImageUrl);
            String otp = otpService.generateOtp(email);
            otpService.sendOtpEmail(email, otp);

            response.put("message", "Registration successful. Please verify your email with the OTP sent to " + email);
            response.put("user", Map.of("id", user.getId(), "email", user.getEmail()));
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (Exception e) {
            response.put("error", "Registration failed: " + e.getMessage());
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
                    response.put("error",
                            "Email authentication failed. Please check Gmail app password configuration.");
                } else {
                    response.put("error",
                            "Failed to send email to " + email + ". Please verify your email address and try again.");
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
            // Mark user as verified
            var userOpt = userService.findByEmail(email);
            if (userOpt.isPresent()) {
                User user = userOpt.get();
                user.setEmailVerified(true);
                userService.save(user);
            }
            response.put("message", "Email verified successfully");
            response.put("verified", "true");
            return ResponseEntity.ok(response);
        } else {
            response.put("error", "Invalid or expired OTP");
            return ResponseEntity.badRequest().body(response);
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

        // Check if email is verified
        if (!user.getEmailVerified()) {
            response.put("error", "Please verify your email address before logging in");
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(response);
        }

        // Check if account is approved (for delivery personnel)
        if ("delivery".equalsIgnoreCase(user.getRole())) {
            if ("PENDING".equals(user.getAccountStatus())) {
                response.put("error",
                        "Your account is pending admin approval. Please wait for the administrator to review your details.");
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(response);
            } else if ("REJECTED".equals(user.getAccountStatus())) {
                response.put("error",
                        "Your delivery account application was rejected. Please contact the administrator for details.");
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(response);
            }
        }

        // Login successful
        response.put("message", "Login successful");
        response.put("user", Map.of(
                "id", user.getId(),
                "name", user.getName(),
                "email", user.getEmail(),
                "role", user.getRole()));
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

    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> updateUser(@PathVariable Long id, @RequestBody User userDetails) {
        Map<String, Object> response = new HashMap<>();
        try {
            User updatedUser = userService.updateUser(id, userDetails);
            response.put("message", "User updated successfully");
            response.put("user", updatedUser);
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            response.put("error", e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
        } catch (Exception e) {
            response.put("error", "Failed to update user: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<Map<String, String>> updateUserStatus(@PathVariable Long id,
            @RequestBody Map<String, String> request) {
        Map<String, String> response = new HashMap<>();
        String status = request.get("status");

        try {
            var userOpt = userService.findById(id);
            if (userOpt.isEmpty()) {
                response.put("error", "User not found");
                return ResponseEntity.notFound().build();
            }

            User user = userOpt.get();
            user.setAccountStatus(status);
            userService.save(user);

            response.put("message", "User account status updated to " + status);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("error", "Failed to update user status: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @GetMapping("/{id}/id-image")
    public ResponseEntity<byte[]> getIdImage(@PathVariable Long id) {
        return userService.findById(id)
                .map(user -> {
                    if (user.getIdImage() == null) {
                        return ResponseEntity.notFound().<byte[]>build();
                    }
                    return ResponseEntity.ok()
                            .header("Content-Type", "image/jpeg")
                            .body(user.getIdImage());
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/forgot-password/request")
    public ResponseEntity<Map<String, String>> requestPasswordReset(@RequestBody Map<String, String> request) {
        Map<String, String> response = new HashMap<>();
        String email = request.get("email");

        if (email == null || email.isEmpty()) {
            response.put("error", "Email is required");
            return ResponseEntity.badRequest().body(response);
        }

        if (!userService.emailExists(email)) {
            response.put("error", "User with this email does not exist");
            return ResponseEntity.badRequest().body(response);
        }

        try {
            String otp = otpService.generateOtp(email);
            otpService.sendOtpEmail(email, otp); // Using existing OTP email for now, ideally a specific one
            response.put("message", "Password reset OTP sent to " + email);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("error", "Failed to send reset OTP: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @PostMapping("/forgot-password/verify")
    public ResponseEntity<Map<String, String>> verifyResetOtp(@RequestBody Map<String, String> request) {
        Map<String, String> response = new HashMap<>();
        String email = request.get("email");
        String otp = request.get("otp");

        if (email == null || otp == null) {
            response.put("error", "Email and OTP are required");
            return ResponseEntity.badRequest().body(response);
        }

        if (otpService.verifyOtp(email, otp)) {
            response.put("message", "OTP verified successfully");
            return ResponseEntity.ok(response);
        } else {
            response.put("error", "Invalid or expired OTP");
            return ResponseEntity.badRequest().body(response);
        }
    }

    @PostMapping("/forgot-password/reset")
    public ResponseEntity<Map<String, String>> resetPassword(@RequestBody Map<String, String> request) {
        Map<String, String> response = new HashMap<>();
        String email = request.get("email");
        String otp = request.get("otp");
        String newPassword = request.get("newPassword");

        if (email == null || otp == null || newPassword == null) {
            response.put("error", "All fields are required");
            return ResponseEntity.badRequest().body(response);
        }

        // Verify OTP again for security before resetting
        if (!otpService.hasBeenVerifiedRecently(email, otp)) {
            response.put("error", "Invalid or expired session. Please try again.");
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(response);
        }

        try {
            var userOpt = userService.findByEmail(email);
            if (userOpt.isPresent()) {
                User user = userOpt.get();
                user.setPassword(userService.encodePassword(newPassword));
                userService.save(user);

                // Cleanup OTP record
                otpService.deleteOtp(email, otp);

                response.put("message", "Password reset successful");
                return ResponseEntity.ok(response);
            } else {
                response.put("error", "User not found");
                return ResponseEntity.notFound().build();
            }
        } catch (Exception e) {
            response.put("error", "Failed to reset password: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<User> getUserById(@PathVariable Long id) {
        return userService.findById(id)
                .map(user -> {
                    user.setPassword(null); // Security
                    return ResponseEntity.ok(user);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}/location")
    public ResponseEntity<Map<String, String>> updateLocation(
            @PathVariable Long id,
            @RequestBody Map<String, Double> location) {
        Map<String, String> response = new HashMap<>();
        try {
            var userOpt = userService.findById(id);
            if (userOpt.isPresent()) {
                User user = userOpt.get();
                user.setLatitude(location.get("latitude"));
                user.setLongitude(location.get("longitude"));
                userService.save(user);
                response.put("message", "Location updated");
                return ResponseEntity.ok(response);
            }
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            response.put("error", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @PutMapping("/{id}/password")
    public ResponseEntity<Map<String, String>> changePassword(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {
        Map<String, String> response = new HashMap<>();
        String currentPassword = request.get("currentPassword");
        String newPassword = request.get("newPassword");

        if (currentPassword == null || newPassword == null) {
            response.put("error", "Current and new passwords are required");
            return ResponseEntity.badRequest().body(response);
        }

        try {
            userService.changePassword(id, currentPassword, newPassword);
            response.put("message", "Password changed successfully");
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            response.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        } catch (Exception e) {
            response.put("error", "Failed to change password: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
}
