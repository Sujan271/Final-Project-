package com.petstore.repository;

import com.petstore.model.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findByUserId(Long userId);

    Optional<Order> findByOrderNumber(String orderNumber);

    List<Order> findByStatus(String status);

    List<Order> findByPaymentStatus(String paymentStatus);

    List<Order> findByAssignedTo(Long assignedTo);

    @org.springframework.data.jpa.repository.Query("SELECT o FROM Order o WHERE (o.status = 'ready' AND (o.assignedTo IS NULL OR o.assignedTo = :assignedTo)) OR (o.assignedTo = :assignedTo)")
    List<Order> findDeliveryOrders(@org.springframework.data.repository.query.Param("assignedTo") Long assignedTo);

    void deleteByUserId(Long userId);
}
