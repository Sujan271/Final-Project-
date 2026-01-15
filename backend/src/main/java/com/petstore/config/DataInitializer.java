package com.petstore.config;

import com.petstore.model.Product;
import com.petstore.model.User;
import com.petstore.repository.ProductRepository;
import com.petstore.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private UserRepository userRepository;

    private final PasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    @Override
    public void run(String... args) throws Exception {
        // Check if products already exist
        if (productRepository.count() == 0) {
            List<Product> dummyProducts = Arrays.asList(
                    // Dog Products
                    new Product(null,
                            "Premium Dog Food - Chicken & Rice",
                            "High-quality dry dog food made with real chicken and brown rice. Rich in protein and essential nutrients for your dog's health. Suitable for all adult dog breeds.",
                            new BigDecimal("45.99"),
                            50,
                            "Dog",
                            "https://via.placeholder.com/400x400/667eea/ffffff?text=Dog+Food",
                            true),

                    new Product(null,
                            "Dog Chew Toys - Durable Rubber Set",
                            "Set of 3 durable rubber chew toys designed to keep your dog entertained and promote healthy teeth. Non-toxic and long-lasting.",
                            new BigDecimal("24.99"),
                            30,
                            "Dog",
                            "https://via.placeholder.com/400x400/667eea/ffffff?text=Dog+Food",
                            true),

                    new Product(null,
                            "Dog Leash & Collar Set - Premium Leather",
                            "Stylish and durable leather leash and collar set. Adjustable collar with secure buckle. Perfect for daily walks and training.",
                            new BigDecimal("34.99"),
                            25,
                            "Dog",
                            "https://via.placeholder.com/400x400/667eea/ffffff?text=Dog+Food",
                            true),

                    new Product(null,
                            "Dog Bed - Orthopedic Memory Foam",
                            "Comfortable orthopedic dog bed with memory foam support. Perfect for senior dogs or those with joint issues. Machine washable cover included.",
                            new BigDecimal("89.99"),
                            15,
                            "Dog",
                            "https://via.placeholder.com/400x400/667eea/ffffff?text=Dog+Food",
                            true),

                    new Product(null,
                            "Dog Shampoo - Oatmeal & Aloe",
                            "Gentle dog shampoo with oatmeal and aloe vera. Soothes sensitive skin and leaves coat soft and shiny. 16oz bottle.",
                            new BigDecimal("12.99"),
                            40,
                            "Dog",
                            "https://via.placeholder.com/400x400/667eea/ffffff?text=Dog+Food",
                            true),

                    // Cat Products
                    new Product(null,
                            "Premium Cat Food - Salmon & Tuna",
                            "Grain-free wet cat food with real salmon and tuna. Rich in omega-3 fatty acids for healthy skin and coat. 24 cans per pack.",
                            new BigDecimal("38.99"),
                            45,
                            "Cat",
                            "https://via.placeholder.com/400x400/f5576c/ffffff?text=Cat+Product",
                            true),

                    new Product(null,
                            "Cat Scratching Post - Multi-Level",
                            "Tall multi-level cat scratching post with platforms and hanging toys. Encourages natural scratching behavior and provides exercise.",
                            new BigDecimal("79.99"),
                            20,
                            "Cat",
                            "https://via.placeholder.com/400x400/f5576c/ffffff?text=Cat+Product",
                            true),

                    new Product(null,
                            "Cat Litter - Clumping Premium",
                            "Premium clumping cat litter with odor control. 99% dust-free formula. 20lb bag lasts for weeks.",
                            new BigDecimal("18.99"),
                            35,
                            "Cat",
                            "https://via.placeholder.com/400x400/f5576c/ffffff?text=Cat+Product",
                            true),

                    new Product(null,
                            "Cat Toys - Interactive Feather Wand",
                            "Interactive feather wand toy for cats. Encourages exercise and bonding. Includes multiple feather attachments.",
                            new BigDecimal("9.99"),
                            50,
                            "Cat",
                            "https://via.placeholder.com/400x400/f5576c/ffffff?text=Cat+Product",
                            true),

                    new Product(null,
                            "Cat Carrier - Soft-Sided Travel",
                            "Comfortable soft-sided cat carrier with mesh windows for ventilation. Perfect for vet visits and travel. Multiple size options.",
                            new BigDecimal("42.99"),
                            18,
                            "Cat",
                            "https://via.placeholder.com/400x400/f5576c/ffffff?text=Cat+Product",
                            true),

                    // Bird Products
                    new Product(null,
                            "Bird Seed Mix - Premium Blend",
                            "Premium seed mix for all types of birds. Contains sunflower seeds, millet, and other nutritious grains. 5lb bag.",
                            new BigDecimal("14.99"),
                            30,
                            "Bird",
                            "https://via.placeholder.com/400x400/4facfe/ffffff?text=Bird+Product",
                            true),

                    new Product(null,
                            "Bird Cage - Large Spacious",
                            "Large spacious bird cage with multiple perches and feeding stations. Easy to clean with removable tray. Perfect for medium to large birds.",
                            new BigDecimal("129.99"),
                            12,
                            "Bird",
                            "https://via.placeholder.com/400x400/4facfe/ffffff?text=Bird+Product",
                            true),

                    new Product(null,
                            "Bird Toys - Colorful Swing Set",
                            "Colorful bird toy set with swings, bells, and mirrors. Keeps your bird entertained and mentally stimulated. Safe and durable materials.",
                            new BigDecimal("16.99"),
                            25,
                            "Bird",
                            "https://via.placeholder.com/400x400/4facfe/ffffff?text=Bird+Product",
                            true),

                    new Product(null,
                            "Bird Perch - Natural Wood",
                            "Natural wood bird perch with varying diameters. Promotes healthy feet and provides comfortable resting spots. Multiple sizes available.",
                            new BigDecimal("11.99"),
                            40,
                            "Bird",
                            "https://via.placeholder.com/400x400/4facfe/ffffff?text=Bird+Product",
                            true),

                    // Fish Products
                    new Product(null,
                            "Aquarium Tank - 20 Gallon Starter Kit",
                            "Complete 20-gallon aquarium starter kit. Includes filter, heater, LED lights, and all necessary accessories. Perfect for beginners.",
                            new BigDecimal("149.99"),
                            10,
                            "Fish",
                            "https://via.placeholder.com/400x400/43e97b/ffffff?text=Fish+Product",
                            true),

                    new Product(null,
                            "Fish Food - Tropical Flakes",
                            "Premium tropical fish food flakes. Balanced nutrition for all tropical fish. Promotes vibrant colors and healthy growth. 8oz container.",
                            new BigDecimal("8.99"),
                            60,
                            "Fish",
                            "https://via.placeholder.com/400x400/43e97b/ffffff?text=Fish+Product",
                            true),

                    new Product(null,
                            "Aquarium Filter - Power Filter 200GPH",
                            "Powerful aquarium filter with 200 gallons per hour flow rate. 3-stage filtration system. Suitable for tanks up to 50 gallons.",
                            new BigDecimal("39.99"),
                            22,
                            "Fish",
                            "https://via.placeholder.com/400x400/43e97b/ffffff?text=Fish+Product",
                            true),

                    new Product(null,
                            "Aquarium Decor - Castle & Plants Set",
                            "Decorative aquarium set with castle, plants, and rocks. Creates a natural underwater environment. Safe for all fish.",
                            new BigDecimal("24.99"),
                            28,
                            "Fish",
                            "https://via.placeholder.com/400x400/43e97b/ffffff?text=Fish+Product",
                            true),

                    new Product(null,
                            "Aquarium Heater - Submersible 100W",
                            "Reliable submersible aquarium heater with automatic temperature control. Keeps water at optimal temperature. Suitable for 10-30 gallon tanks.",
                            new BigDecimal("29.99"),
                            20,
                            "Fish",
                            "https://via.placeholder.com/400x400/43e97b/ffffff?text=Fish+Product",
                            true),

                    // Accessories
                    new Product(null,
                            "Pet Grooming Brush - Universal",
                            "Universal pet grooming brush suitable for dogs and cats. Removes loose fur and prevents matting. Ergonomic handle for comfort.",
                            new BigDecimal("15.99"),
                            35,
                            "Accessories",
                            "https://via.placeholder.com/400x400/764ba2/ffffff?text=Pet+Accessory",
                            true),

                    new Product(null,
                            "Pet Water Fountain - Automatic",
                            "Automatic pet water fountain with filtration system. Encourages pets to drink more water. Quiet operation and easy to clean.",
                            new BigDecimal("49.99"),
                            15,
                            "Accessories",
                            "https://via.placeholder.com/400x400/764ba2/ffffff?text=Pet+Accessory",
                            true),

                    new Product(null,
                            "Pet ID Tag - Engraved Custom",
                            "Custom engraved pet ID tag with your pet's name and your contact information. Durable metal construction. Multiple colors available.",
                            new BigDecimal("7.99"),
                            100,
                            "Accessories",
                            "https://via.placeholder.com/400x400/764ba2/ffffff?text=Pet+Accessory",
                            true),

                    new Product(null,
                            "Pet First Aid Kit - Complete",
                            "Complete pet first aid kit with essential supplies for emergencies. Includes bandages, antiseptic, tweezers, and instruction manual.",
                            new BigDecimal("34.99"),
                            18,
                            "Accessories",
                            "https://via.placeholder.com/400x400/764ba2/ffffff?text=Pet+Accessory",
                            true),

                    new Product(null,
                            "Pet Travel Bowl Set - Collapsible",
                            "Portable collapsible pet bowl set for food and water. Perfect for travel, hiking, or outdoor adventures. Lightweight and easy to clean.",
                            new BigDecimal("12.99"),
                            42,
                            "Accessories",
                            "https://via.placeholder.com/400x400/764ba2/ffffff?text=Pet+Accessory",
                            true));

            productRepository.saveAll(dummyProducts);
            System.out.println("✅ Dummy products initialized successfully! Total products: " + dummyProducts.size());
        }

        // Check if admin exists
        String adminEmail = "admin@petstore.com";
        if (!userRepository.existsByEmail(adminEmail)) {
            User admin = new User();
            admin.setName("Admin User");
            admin.setEmail(adminEmail);
            admin.setPassword(passwordEncoder.encode("adminpassword123"));
            admin.setRole("admin");
            admin.setEmailVerified(true);

            userRepository.save(admin);
            System.out.println("✅ Default admin user created: " + adminEmail);
        }
    }
}
