package com.petstore.controller;

import com.petstore.model.ChatMessage;
import com.petstore.model.User;
import com.petstore.repository.ChatMessageRepository;
import com.petstore.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/chat")
@CrossOrigin(origins = "http://localhost:3000")
public class ChatController {

    @Autowired
    private ChatMessageRepository chatMessageRepository;

    @Autowired
    private UserRepository userRepository;

    @GetMapping("/admin-id")
    public ResponseEntity<Map<String, Long>> getAdminId() {
        return userRepository.findAll().stream()
                .filter(u -> "admin".equalsIgnoreCase(u.getRole()))
                .findFirst()
                .map(u -> ResponseEntity.ok(Map.of("adminId", u.getId())))
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/send")
    public ResponseEntity<ChatMessage> sendMessage(@RequestBody ChatMessage message) {
        return ResponseEntity.ok(chatMessageRepository.save(message));
    }

    @GetMapping("/messages/{userId}/{adminId}")
    public ResponseEntity<List<ChatMessage>> getConversation(@PathVariable Long userId, @PathVariable Long adminId) {
        return ResponseEntity.ok(chatMessageRepository.findConversation(userId, adminId));
    }

    @GetMapping("/admin/conversations/{adminId}")
    public ResponseEntity<List<Map<String, Object>>> getConversations(@PathVariable Long adminId) {
        List<Long> userIds = chatMessageRepository.findUserIdsWithConversations(adminId);

        // Filter out the admin's own ID if it somehow got in
        userIds = userIds.stream().filter(id -> !id.equals(adminId)).collect(Collectors.toList());

        List<Map<String, Object>> conversations = userIds.stream().map(id -> {
            Map<String, Object> conv = new HashMap<>();
            User user = userRepository.findById(id).orElse(null);
            conv.put("userId", id);
            conv.put("userName", user != null ? user.getName() : "Unknown User");
            conv.put("userEmail", user != null ? user.getEmail() : "");

            // Get last message for preview
            List<ChatMessage> history = chatMessageRepository.findConversation(id, adminId);
            if (!history.isEmpty()) {
                conv.put("lastMessage", history.get(history.size() - 1).getMessage());
                conv.put("lastTimestamp", history.get(history.size() - 1).getTimestamp());
            }

            return conv;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(conversations);
    }

    @PutMapping("/read/{receiverId}")
    public ResponseEntity<Void> markAsRead(@PathVariable Long receiverId) {
        List<ChatMessage> unread = chatMessageRepository.findByReceiverIdAndIsReadFalse(receiverId);
        unread.forEach(m -> m.setIsRead(true));
        chatMessageRepository.saveAll(unread);
        return ResponseEntity.ok().build();
    }
}
