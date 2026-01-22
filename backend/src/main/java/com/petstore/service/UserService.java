package com.petstore.service;

import com.petstore.model.User;
import com.petstore.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;
import java.util.Optional;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;
    @Autowired
    private com.petstore.repository.ReviewRepository reviewRepository;
    @Autowired
    private com.petstore.repository.OrderRepository orderRepository;
    @Autowired
    private com.petstore.repository.ChatMessageRepository chatMessageRepository;
    @Autowired
    private com.petstore.repository.CartItemRepository cartItemRepository;

    private final PasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public Optional<User> findById(Long id) {
        return userRepository.findById(id);
    }

    @org.springframework.transaction.annotation.Transactional
    public void deleteById(Long id) {
        User user = userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found"));

        // Delete related data first
        cartItemRepository.deleteByUser(user);
        reviewRepository.deleteByUser(user);
        chatMessageRepository.deleteBySenderIdOrReceiverId(id, id);
        orderRepository.deleteByUserId(id);

        // Finally delete user
        userRepository.deleteById(id);
    }

    public boolean emailExists(String email) {
        return userRepository.existsByEmail(email);
    }

    public User createUser(String name, String email, String password, String role, String phone, String address,
            String idImageUrl) {
        User user = new User();
        user.setName(name);
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(password));
        user.setPhone(phone);
        user.setAddress(address);
        user.setIdImageUrl(idImageUrl);
        user.setEmailVerified(false); // Verification happens via OTP later
        user.setRole(role != null ? role : "customer");

        // Set account status: Delivery personnel start as PENDING, others as APPROVED
        if ("delivery".equalsIgnoreCase(user.getRole())) {
            user.setAccountStatus("PENDING");

            // If an image URL was provided (upload path), try to read it into the BLOB
            if (idImageUrl != null && !idImageUrl.isEmpty()) {
                try {
                    // Extract filename from /api/images/uuid.ext
                    String filename = idImageUrl.substring(idImageUrl.lastIndexOf("/") + 1);
                    Path imagePath = Paths.get("uploads", filename);
                    if (Files.exists(imagePath)) {
                        user.setIdImage(Files.readAllBytes(imagePath));
                    }
                } catch (IOException e) {
                    System.err.println("Failed to read ID image into database: " + e.getMessage());
                }
            }
        } else {
            user.setAccountStatus("APPROVED");
        }

        return userRepository.save(user);
    }

    public Optional<User> findByEmail(String email) {
        return userRepository.findByEmail(email);
    }

    public User save(User user) {
        return userRepository.save(user);
    }

    public String encodePassword(String password) {
        return passwordEncoder.encode(password);
    }

    public boolean verifyPassword(String rawPassword, String encodedPassword) {
        return passwordEncoder.matches(rawPassword, encodedPassword);
    }

    public User updateUser(Long id, User userDetails) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (userDetails.getName() != null)
            user.setName(userDetails.getName());
        if (userDetails.getEmail() != null)
            user.setEmail(userDetails.getEmail());
        if (userDetails.getPhone() != null)
            user.setPhone(userDetails.getPhone());
        if (userDetails.getAddress() != null)
            user.setAddress(userDetails.getAddress());
        if (userDetails.getRole() != null)
            user.setRole(userDetails.getRole());
        // For security, password update should be separate or handled carefully.
        // If password is included and not empty, update it.
        // if (userDetails.getPassword() != null &&
        // !userDetails.getPassword().isEmpty()) {
        // user.setPassword(passwordEncoder.encode(userDetails.getPassword()));
        // }

        return userRepository.save(user);
    }

    public void changePassword(Long userId, String currentPassword, String newPassword) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!passwordEncoder.matches(currentPassword, user.getPassword())) {
            throw new RuntimeException("Invalid current password");
        }

        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);
    }
}
