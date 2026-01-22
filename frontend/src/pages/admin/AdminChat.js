import React, { useState, useEffect, useRef } from 'react';
import api from '../../services/api';
import './AdminChat.css';
import { toast } from 'react-toastify';

const AdminChat = () => {
    const [conversations, setConversations] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [admin, setAdmin] = useState(null);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const messagesEndRef = useRef(null);
    const pollInterval = useRef(null);

    useEffect(() => {
        let currentAdmin = null;
        try {
            currentAdmin = JSON.parse(localStorage.getItem('adminUser') || localStorage.getItem('currentUser') || localStorage.getItem('user'));
        } catch (e) {
            console.error("Failed to parse user session", e);
        }

        if (currentAdmin && currentAdmin.role === 'admin' && currentAdmin.id) {
            setAdmin(currentAdmin);
            loadConversations(currentAdmin.id);
        } else {
            // If we have a partial admin object but no ID, or not an admin, force login
            console.warn("Invalid or missing admin session. Redirecting to login.");
            localStorage.removeItem('adminUser'); // Clear potentially corrupt data
            window.location.href = '/admin/login';
        }
    }, []);

    useEffect(() => {
        if (selectedUser && admin) {
            loadMessages();
            // Poll for new messages every 5 seconds
            clearInterval(pollInterval.current);
            pollInterval.current = setInterval(loadMessages, 5000);
        }
        return () => clearInterval(pollInterval.current);
    }, [selectedUser, admin]);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    useEffect(() => {
        const interval = setInterval(() => {
            if (admin) {
                loadConversations(admin.id, false); // false = silent background load
            }
        }, 5000);
        return () => clearInterval(interval);
    }, [admin]);

    // Store previous conversations for diffing
    const prevConversationsRef = useRef([]);

    const loadConversations = async (adminId, showLoading = true) => {
        try {
            if (showLoading) setLoading(true);
            const res = await api.getAdminConversations(adminId);
            const newConvs = res.data;

            // Check for new messages to notify
            newConvs.forEach(newConv => {
                const oldConv = prevConversationsRef.current.find(c => c.userId === newConv.userId);

                // If we have a new last message timestamp that differs from the old one,
                // AND it's physically a newer timestamp (basic check),
                // AND the message wasn't sent by us (admin) - tricky to know sender from ConversationDTO?
                // Usually hasUnread is the best indicator.
                // Assuming hasUnread=true means user sent it and we haven't read it.

                if (newConv.hasUnread && (!oldConv || newConv.lastTimestamp !== oldConv.lastTimestamp)) {
                    // Avoid notifying if we are currently looking at this user
                    if (selectedUser?.userId !== newConv.userId) {
                        toast.info(`New message from ${newConv.userName}`, {
                            autoClose: 3000
                        });
                        // Create sound effect if possible, but toast is enough for now
                    }
                }
            });

            prevConversationsRef.current = newConvs;
            setConversations(newConvs);
        } catch (err) {
            console.error("Failed to load conversations");
        } finally {
            if (showLoading) setLoading(false);
        }
    };

    const loadMessages = async () => {
        if (!selectedUser || !admin) return;
        try {
            const res = await api.getConversation(selectedUser.userId, admin.id);
            setMessages(res.data);
            api.markMessagesRead(admin.id).catch(() => { });
        } catch (err) {
            console.error("Failed to load messages:", err);
        }
    };

    const handleSend = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !selectedUser || !admin) return;

        const messageData = {
            senderId: admin.id,
            receiverId: selectedUser.userId,
            message: newMessage.trim()
        };

        try {
            const res = await api.sendMessage(messageData);
            setMessages([...messages, res.data]);
            setNewMessage('');
            // Update last message in sidebar
            setConversations(conversations.map(c =>
                c.userId === selectedUser.userId
                    ? { ...c, lastMessage: res.data.message, lastTimestamp: res.data.timestamp }
                    : c
            ));
        } catch (err) {
            toast.error("Failed to send message");
        }
    };

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    const selectUser = (user) => {
        setSelectedUser(user);
        setMessages([]); // Clear while loading
    };

    if (loading) return <div className="admin-page"><div className="loading">Initializing Secure Chat...</div></div>;

    return (
        <div className="admin-page chat-admin-page">
            <div className="admin-page-header">
                <h1>Customer Support Center</h1>
                <div className="chat-status">
                    <span className="status-dot"></span>
                    Live Support Online
                </div>
            </div>

            <div className="admin-chat-layout">
                {/* Conversations Sidebar */}
                <div className="conversations-sidebar">
                    <div className="sidebar-search">
                        <input
                            type="text"
                            placeholder="Search conversations..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div className="conversation-list">
                        {conversations.filter(c =>
                            c.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            (c.lastMessage && c.lastMessage.toLowerCase().includes(searchTerm.toLowerCase()))
                        ).length === 0 ? (
                            <div className="no-conv">No conversations found</div>
                        ) : (
                            conversations
                                .filter(c =>
                                    c.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                    (c.lastMessage && c.lastMessage.toLowerCase().includes(searchTerm.toLowerCase()))
                                )
                                .map(conv => (
                                    <div
                                        key={conv.userId}
                                        className={`conv-item ${selectedUser?.userId === conv.userId ? 'active' : ''} ${conv.hasUnread ? 'unread' : ''}`}
                                        onClick={() => selectUser(conv)}
                                    >
                                        <div className="avatar">{conv.userName[0].toUpperCase()}</div>
                                        <div className="conv-content">
                                            <div className="conv-header">
                                                <div className="conv-name">{conv.userName}</div>
                                                <div className="conv-meta">
                                                    {conv.lastTimestamp && new Date(conv.lastTimestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </div>
                                            </div>
                                            <div className="conv-last">{conv.lastMessage || 'Start a conversation'}</div>
                                        </div>
                                    </div>
                                ))
                        )}
                    </div>
                </div>

                {/* Chat Main Area */}
                <div className="chat-main">
                    {selectedUser ? (
                        <>
                            <div className="chat-main-header">
                                <div className="avatar">{selectedUser.userName[0].toUpperCase()}</div>
                                <div className="user-details">
                                    <h3>{selectedUser.userName}</h3>
                                    <p>{selectedUser.userEmail}</p>
                                </div>
                            </div>

                            <div className="chat-main-messages">
                                {messages.map((msg, index) => (
                                    <div key={index} className={`admin-msg-wrapper ${msg.senderId === admin.id ? 'sent' : 'received'}`}>
                                        <div className="msg-bubble">{msg.message}</div>
                                        <span className="msg-time">
                                            {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                    </div>
                                ))}
                                <div ref={messagesEndRef} />
                            </div>

                            <form className="admin-chat-input" onSubmit={handleSend}>
                                <input
                                    type="text"
                                    placeholder="Type your reply..."
                                    value={newMessage}
                                    onChange={(e) => setNewMessage(e.target.value)}
                                />
                                <button type="submit" disabled={!newMessage.trim()}>Send Reply</button>
                            </form>
                        </>
                    ) : (
                        <div className="chat-placeholder">
                            <div className="placeholder-content">
                                💬
                                <h2>Select a conversation</h2>
                                <p>Select a customer from the sidebar to start chatting</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminChat;
