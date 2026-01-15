-- Sample Data Insertion Script
-- Run this after schema.sql to populate the database with sample data

USE petstore_db;

-- Insert Sample Products
INSERT INTO products (name, description, price, stock, category, image_url, active) VALUES
-- Dog Products
('Premium Dog Food - Chicken & Rice', 'High-quality dry dog food made with real chicken and brown rice. Rich in protein and essential nutrients for your dog''s health.', 45.99, 50, 'Dog', 'https://via.placeholder.com/400x400/667eea/ffffff?text=Dog+Food', TRUE),
('Dog Chew Toys - Durable Rubber Set', 'Set of 3 durable rubber chew toys designed to keep your dog entertained and promote healthy teeth.', 24.99, 30, 'Dog', 'https://via.placeholder.com/400x400/667eea/ffffff?text=Dog+Toys', TRUE),
('Dog Leash & Collar Set - Premium Leather', 'Stylish and durable leather leash and collar set. Adjustable collar with secure buckle.', 34.99, 25, 'Dog', 'https://via.placeholder.com/400x400/667eea/ffffff?text=Dog+Leash', TRUE),
('Dog Bed - Orthopedic Memory Foam', 'Comfortable orthopedic dog bed with memory foam support. Perfect for senior dogs.', 89.99, 15, 'Dog', 'https://via.placeholder.com/400x400/667eea/ffffff?text=Dog+Bed', TRUE),
('Dog Shampoo - Oatmeal & Aloe', 'Gentle dog shampoo with oatmeal and aloe vera. Soothes sensitive skin.', 12.99, 40, 'Dog', 'https://via.placeholder.com/400x400/667eea/ffffff?text=Dog+Shampoo', TRUE),

-- Cat Products
('Premium Cat Food - Salmon & Tuna', 'Grain-free wet cat food with real salmon and tuna. Rich in omega-3 fatty acids.', 38.99, 45, 'Cat', 'https://via.placeholder.com/400x400/f5576c/ffffff?text=Cat+Food', TRUE),
('Cat Scratching Post - Multi-Level', 'Tall multi-level cat scratching post with platforms and hanging toys.', 79.99, 20, 'Cat', 'https://via.placeholder.com/400x400/f5576c/ffffff?text=Cat+Post', TRUE),
('Cat Litter - Clumping Premium', 'Premium clumping cat litter with odor control. 99% dust-free formula.', 18.99, 35, 'Cat', 'https://via.placeholder.com/400x400/f5576c/ffffff?text=Cat+Litter', TRUE),
('Cat Toys - Interactive Feather Wand', 'Interactive feather wand toy for cats. Encourages exercise and bonding.', 9.99, 50, 'Cat', 'https://via.placeholder.com/400x400/f5576c/ffffff?text=Cat+Toys', TRUE),
('Cat Carrier - Soft-Sided Travel', 'Comfortable soft-sided cat carrier with mesh windows for ventilation.', 42.99, 18, 'Cat', 'https://via.placeholder.com/400x400/f5576c/ffffff?text=Cat+Carrier', TRUE),

-- Bird Products
('Bird Seed Mix - Premium Blend', 'Premium seed mix for all types of birds. Contains sunflower seeds, millet, and other nutritious grains.', 14.99, 30, 'Bird', 'https://via.placeholder.com/400x400/4facfe/ffffff?text=Bird+Food', TRUE),
('Bird Cage - Large Spacious', 'Large spacious bird cage with multiple perches and feeding stations.', 129.99, 12, 'Bird', 'https://via.placeholder.com/400x400/4facfe/ffffff?text=Bird+Cage', TRUE),
('Bird Toys - Colorful Swing Set', 'Colorful bird toy set with swings, bells, and mirrors.', 16.99, 25, 'Bird', 'https://via.placeholder.com/400x400/4facfe/ffffff?text=Bird+Toys', TRUE),
('Bird Perch - Natural Wood', 'Natural wood bird perch with varying diameters. Promotes healthy feet.', 11.99, 40, 'Bird', 'https://via.placeholder.com/400x400/4facfe/ffffff?text=Bird+Perch', TRUE),

-- Fish Products
('Aquarium Tank - 20 Gallon Starter Kit', 'Complete 20-gallon aquarium starter kit. Includes filter, heater, LED lights.', 149.99, 10, 'Fish', 'https://via.placeholder.com/400x400/43e97b/ffffff?text=Aquarium', TRUE),
('Fish Food - Tropical Flakes', 'Premium tropical fish food flakes. Balanced nutrition for all tropical fish.', 8.99, 60, 'Fish', 'https://via.placeholder.com/400x400/43e97b/ffffff?text=Fish+Food', TRUE),
('Aquarium Filter - Power Filter 200GPH', 'Powerful aquarium filter with 200 gallons per hour flow rate.', 39.99, 22, 'Fish', 'https://via.placeholder.com/400x400/43e97b/ffffff?text=Filter', TRUE),
('Aquarium Decor - Castle & Plants Set', 'Decorative aquarium set with castle, plants, and rocks.', 24.99, 28, 'Fish', 'https://via.placeholder.com/400x400/43e97b/ffffff?text=Decor', TRUE),
('Aquarium Heater - Submersible 100W', 'Reliable submersible aquarium heater with automatic temperature control.', 29.99, 20, 'Fish', 'https://via.placeholder.com/400x400/43e97b/ffffff?text=Heater', TRUE),

-- Accessories
('Pet Grooming Brush - Universal', 'Universal pet grooming brush suitable for dogs and cats.', 15.99, 35, 'Accessories', 'https://via.placeholder.com/400x400/764ba2/ffffff?text=Grooming', TRUE),
('Pet Water Fountain - Automatic', 'Automatic pet water fountain with filtration system.', 49.99, 15, 'Accessories', 'https://via.placeholder.com/400x400/764ba2/ffffff?text=Fountain', TRUE),
('Pet ID Tag - Engraved Custom', 'Custom engraved pet ID tag with your pet''s name and contact information.', 7.99, 100, 'Accessories', 'https://via.placeholder.com/400x400/764ba2/ffffff?text=ID+Tag', TRUE),
('Pet First Aid Kit - Complete', 'Complete pet first aid kit with essential supplies for emergencies.', 34.99, 18, 'Accessories', 'https://via.placeholder.com/400x400/764ba2/ffffff?text=First+Aid', TRUE),
('Pet Travel Bowl Set - Collapsible', 'Portable collapsible pet bowl set for food and water.', 12.99, 42, 'Accessories', 'https://via.placeholder.com/400x400/764ba2/ffffff?text=Travel+Bowl', TRUE);

-- Insert Sample Users (passwords are plain text for demo - should be hashed in production)
INSERT INTO users (name, email, password, phone, address, city, state, zip_code, country, role) VALUES
('John Doe', 'john@example.com', 'password123', '555-0101', '123 Main St', 'New York', 'NY', '10001', 'USA', 'customer'),
('Jane Smith', 'jane@example.com', 'password123', '555-0102', '456 Oak Ave', 'Los Angeles', 'CA', '90001', 'USA', 'customer'),
('Bob Johnson', 'bob@example.com', 'password123', '555-0103', '789 Pine Rd', 'Chicago', 'IL', '60601', 'USA', 'customer')
ON DUPLICATE KEY UPDATE email=email;

-- Insert Sample Orders
INSERT INTO orders (user_id, order_number, total_amount, subtotal, tax_amount, shipping_fee, status, payment_status, payment_method, shipping_address) VALUES
(1, 'ORD-001', 91.98, 91.98, 7.82, 5.99, 'completed', 'paid', 'credit_card', '123 Main St, New York, NY 10001'),
(2, 'ORD-002', 68.96, 68.96, 5.86, 5.99, 'pending', 'pending', 'paypal', '456 Oak Ave, Los Angeles, CA 90001'),
(1, 'ORD-003', 45.99, 45.99, 3.91, 5.99, 'processing', 'paid', 'credit_card', '123 Main St, New York, NY 10001')
ON DUPLICATE KEY UPDATE order_number=order_number;

-- Insert Sample Order Items
INSERT INTO order_items (order_id, product_id, product_name, quantity, unit_price, total_price) VALUES
(1, 1, 'Premium Dog Food - Chicken & Rice', 2, 45.99, 91.98),
(2, 6, 'Premium Cat Food - Salmon & Tuna', 1, 38.99, 38.99),
(2, 9, 'Cat Toys - Interactive Feather Wand', 3, 9.99, 29.97),
(3, 1, 'Premium Dog Food - Chicken & Rice', 1, 45.99, 45.99)
ON DUPLICATE KEY UPDATE order_id=order_id;

-- Insert Sample Feedback
INSERT INTO feedback (user_id, name, email, subject, message, status) VALUES
(1, 'John Doe', 'john@example.com', 'Great Service', 'I love the quality of products and fast shipping!', 'read'),
(2, 'Jane Smith', 'jane@example.com', 'Product Quality', 'The cat food I ordered is excellent quality. My cat loves it!', 'new'),
(NULL, 'Anonymous Customer', 'customer@example.com', 'Website Feedback', 'The website is easy to use and navigate. Great job!', 'new')
ON DUPLICATE KEY UPDATE id=id;

SELECT 'Sample data inserted successfully!' AS message;
SELECT COUNT(*) AS total_products FROM products;
SELECT COUNT(*) AS total_users FROM users;
SELECT COUNT(*) AS total_orders FROM orders;

