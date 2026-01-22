package com.petstore.repository;

import com.petstore.model.ChatMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {

    @Query("SELECT m FROM ChatMessage m WHERE (m.senderId = :id1 AND m.receiverId = :id2) OR (m.senderId = :id2 AND m.receiverId = :id1) ORDER BY m.timestamp ASC")
    List<ChatMessage> findConversation(@Param("id1") Long id1, @Param("id2") Long id2);

    @Query("SELECT DISTINCT m.senderId FROM ChatMessage m WHERE m.receiverId = :adminId UNION SELECT DISTINCT m.receiverId FROM ChatMessage m WHERE m.senderId = :adminId")
    List<Long> findUserIdsWithConversations(@Param("adminId") Long adminId);

    List<ChatMessage> findByReceiverIdAndIsReadFalse(Long receiverId);

    void deleteBySenderIdOrReceiverId(Long senderId, Long receiverId);
}
