package com.petstore.service;

import com.petstore.model.Order;
import com.petstore.model.OrderItem;
import com.petstore.model.Product;
import com.petstore.repository.OrderRepository;
import com.petstore.repository.OrderItemRepository;
import com.petstore.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class OrderService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private OrderItemRepository orderItemRepository;

    @Autowired
    private ProductRepository productRepository;

    @Transactional
    public Order createOrder(Order order) {
        // Calculate totals
        double subtotal = 0.0;
        List<OrderItem> items = order.getOrderItems();

        if (items != null && !items.isEmpty()) {
            for (OrderItem item : items) {
                // Verify product exists and has enough stock
                Optional<Product> productOpt = productRepository.findById(item.getProductId());
                if (productOpt.isEmpty()) {
                    throw new RuntimeException("Product not found: " + item.getProductId());
                }

                Product product = productOpt.get();
                if (product.getStock() < item.getQuantity()) {
                    throw new RuntimeException("Insufficient stock for product: " + product.getName());
                }

                // Set product name and calculate prices
                item.setProductName(product.getName());
                item.setUnitPrice(product.getPrice().doubleValue());
                item.setTotalPrice(product.getPrice().doubleValue() * item.getQuantity());
                item.setOrder(order);

                subtotal += item.getTotalPrice();

                // Update product stock
                product.setStock(product.getStock() - item.getQuantity());
                productRepository.save(product);
            }
        }

        // Set order totals
        order.setSubtotal(subtotal);
        if (order.getTaxAmount() == null) {
            order.setTaxAmount(0.0);
        }
        if (order.getShippingFee() == null) {
            order.setShippingFee(0.0);
        }
        order.setTotalAmount(subtotal + order.getTaxAmount() + order.getShippingFee());

        // Generate order number if not set
        if (order.getOrderNumber() == null || order.getOrderNumber().isEmpty()) {
            order.setOrderNumber("ORD-" + System.currentTimeMillis());
        }

        // Save order (this will cascade save order items)
        Order savedOrder = orderRepository.save(order);

        return savedOrder;
    }

    public List<Order> getAllOrders() {
        return orderRepository.findAll();
    }

    public List<Order> getOrdersByUserId(Long userId) {
        return orderRepository.findByUserId(userId);
    }

    public Optional<Order> getOrderById(Long id) {
        return orderRepository.findById(id);
    }

    public Optional<Order> getOrderByOrderNumber(String orderNumber) {
        return orderRepository.findByOrderNumber(orderNumber);
    }

    @Transactional
    public Order updateOrderStatus(Long id, String status) {
        Optional<Order> orderOpt = orderRepository.findById(id);
        if (orderOpt.isEmpty()) {
            throw new RuntimeException("Order not found");
        }

        Order order = orderOpt.get();
        order.setStatus(status);
        return orderRepository.save(order);
    }

    @Transactional
    public Order updatePaymentStatus(Long id, String paymentStatus) {
        Optional<Order> orderOpt = orderRepository.findById(id);
        if (orderOpt.isEmpty()) {
            throw new RuntimeException("Order not found");
        }

        Order order = orderOpt.get();
        order.setPaymentStatus(paymentStatus);
        if ("paid".equals(paymentStatus)) {
            order.setStatus("confirmed");
        }
        return orderRepository.save(order);
    }

    public List<Order> getOrdersByAssignedTo(Long assignedTo) {
        return orderRepository.findByAssignedTo(assignedTo);
    }

    public List<Order> getDeliveryOrders(Long deliveryPersonId) {
        // Returns orders that are READY (unassigned or assigned to me) OR assigned to
        // this person (history/active)
        return orderRepository.findDeliveryOrders(deliveryPersonId);
    }

    @Transactional
    public Order assignOrder(Long id, Long deliveryPersonId) {
        Optional<Order> orderOpt = orderRepository.findById(id);
        if (orderOpt.isEmpty()) {
            throw new RuntimeException("Order not found");
        }

        Order order = orderOpt.get();
        order.setAssignedTo(deliveryPersonId);
        // If it was just confirmed/preparing, and we assign it, we might want to keep
        // it as is
        // until admin marks as READY. But user said "when product is at ready status,
        // it should go to delivery dashboard".
        // So we just set assignedTo.
        return orderRepository.save(order);
    }

    @Transactional
    public Order cancelOrder(Long id) {
        Optional<Order> orderOpt = orderRepository.findById(id);
        if (orderOpt.isEmpty()) {
            throw new RuntimeException("Order not found");
        }

        Order order = orderOpt.get();
        // Allow cancellation only for certain statuses
        if (!"pending".equals(order.getStatus()) && !"confirmed".equals(order.getStatus())) {
            throw new RuntimeException("Cannot cancel order in status: " + order.getStatus());
        }

        order.setStatus("cancelled");
        return orderRepository.save(order);
    }
}
