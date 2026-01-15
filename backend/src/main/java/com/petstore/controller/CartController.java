package com.petstore.controller;

import com.petstore.model.CartItem;
import com.petstore.model.User;
import com.petstore.service.CartService;
import com.petstore.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/cart")
@CrossOrigin(origins = "http://localhost:3000")
public class CartController {

    @Autowired
    private CartService cartService;

    @Autowired
    private UserService userService;

    private User getUserFromRequest(Long userId) {
        return userService.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    @GetMapping("/{userId}")
    public ResponseEntity<List<CartItem>> getCart(@PathVariable Long userId) {
        User user = getUserFromRequest(userId);
        return ResponseEntity.ok(cartService.getCartItems(user));
    }

    @PostMapping("/{userId}/add")
    public ResponseEntity<CartItem> addToCart(@PathVariable Long userId, @RequestBody Map<String, Object> payload) {
        User user = getUserFromRequest(userId);
        Long productId = Long.valueOf(payload.get("productId").toString());
        Integer quantity = Integer.valueOf(payload.get("quantity").toString());
        return ResponseEntity.ok(cartService.addToCart(user, productId, quantity));
    }

    @PutMapping("/{userId}/update")
    public ResponseEntity<CartItem> updateQuantity(@PathVariable Long userId,
            @RequestBody Map<String, Object> payload) {
        User user = getUserFromRequest(userId);
        Long productId = Long.valueOf(payload.get("productId").toString());
        Integer quantity = Integer.valueOf(payload.get("quantity").toString());
        return ResponseEntity.ok(cartService.updateQuantity(user, productId, quantity));
    }

    @DeleteMapping("/{userId}/remove/{productId}")
    public ResponseEntity<Void> removeFromCart(@PathVariable Long userId, @PathVariable Long productId) {
        User user = getUserFromRequest(userId);
        cartService.removeFromCart(user, productId);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{userId}/clear")
    public ResponseEntity<Void> clearCart(@PathVariable Long userId) {
        User user = getUserFromRequest(userId);
        cartService.clearCart(user);
        return ResponseEntity.ok().build();
    }
}
