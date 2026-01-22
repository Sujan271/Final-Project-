import React, { useState, useEffect, useRef } from 'react';
import api from '../../services/api';
import { toast } from 'react-toastify';
import './ChatWidget.css';

const ChatWidget = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [user, setUser] = useState(null);
    const [adminId, setAdminId] = useState(null);
    const messagesEndRef = useRef(null);
    const pollInterval = useRef(null);
    const lastMsgCount = useRef(0);

    const checkUser = () => {
        const currentUser = JSON.parse(localStorage.getItem('currentUser') || localStorage.getItem('user'));
        if (currentUser) {
            setUser(currentUser);
            if (!adminId) fetchAdminId();
        } else {
            setUser(null);
        }
    };

    useEffect(() => {
        checkUser();
    }, [isOpen]);

    useEffect(() => {
        // Initial check
        checkUser();
    }, []);

    const fetchAdminId = async () => {
        try {
            const res = await api.getAdminId();
            setAdminId(res.data.adminId);
        } catch (err) {
            console.error("Could not find admin:", err);
            setAdminId(1);
        }
    };

    useEffect(() => {
        const handleOpenChat = () => setIsOpen(true);
        window.addEventListener('open-chat', handleOpenChat);

        // Always poll if we have a user and adminId
        if (user && adminId) {
            loadMessages();
            pollInterval.current = setInterval(loadMessages, 4000);
        }

        return () => {
            clearInterval(pollInterval.current);
            window.removeEventListener('open-chat', handleOpenChat);
        };
    }, [user, adminId]); // Removed isOpen dependency to keep polling

    useEffect(() => {
        if (isOpen) {
            scrollToBottom();
        }
    }, [messages, isOpen]);

    const loadMessages = async () => {
        if (!user || !adminId) return;
        try {
            const res = await api.getConversation(user.id, adminId);
            const msgs = res.data;

            // Notification logic
            if (msgs.length > lastMsgCount.current) {
                const lastMsg = msgs[msgs.length - 1];
                // Notify if new message from admin and chat is closed
                if (lastMsgCount.current > 0 && lastMsg.senderId !== user.id && !isOpen) {
                    toast.info(`New message from Support: ${lastMsg.message.substring(0, 30)}...`, {
                        onClick: () => setIsOpen(true),
                        autoClose: 5000
                    });
                }
                lastMsgCount.current = msgs.length;
            }

            setMessages(msgs);
            if (isOpen) {
                api.markMessagesRead(user.id).catch(() => { });
            }
        } catch (err) {
            console.error("Failed to load chat:", err);
        }
    };

    const handleSend = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !user || !adminId) return;

        const messageData = {
            senderId: user.id,
            receiverId: adminId,
            message: newMessage.trim()
        };

        try {
            const res = await api.sendMessage(messageData);
            setMessages([...messages, res.data]);
            setNewMessage('');
        } catch (err) {
            console.error("Failed to send message:", err);
        }
    };

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    // If user is admin, don't show the widget at all
    if (user && user.role === 'admin') return null;

    return (
        <div className={`fb-chat-container ${isOpen ? 'open' : ''}`}>
            {!isOpen && (
                <div className="fb-chat-launcher" onClick={() => setIsOpen(true)}>
                    <div className="launcher-icon">
                        <svg viewBox="0 0 28 28" fill="white"><path d="M14 2.042c6.76 0 12 4.952 12 11.647 0 6.695-5.24 11.647-12 11.647-1.38 0-2.682-.207-3.9-.578a.837.837 0 00-.655.063l-2.956 1.738a.56.56 0 01-.823-.55l.115-3.352a.81.81 0 00-.23-.551c-2.311-2.222-3.551-5.011-3.551-7.992 0-6.695 5.24-11.647 12-11.647z"></path></svg>
                    </div>
                    {/* Notification badge if any unread */}
                    {user && messages.some(m => !m.isRead && m.senderId === adminId) && <div className="badge-dot"></div>}
                </div>
            )}

            {isOpen && (
                <div className="fb-chat-window">
                    <div className="fb-chat-header">
                        <div className="header-left">
                            <div className="avatar-wrapper">
                                <span className="avatar-circle">🐾</span>
                                <span className="online-indicator"></span>
                            </div>
                            <div className="name-status">
                                <h4>PetStore Support</h4>
                                <span>Active now</span>
                            </div>
                        </div>
                        <div className="header-actions">
                            <button className="icon-btn fb-blue" onClick={() => setIsOpen(false)}><span className="icon">➖</span></button>
                            <button className="icon-btn fb-blue" onClick={() => setIsOpen(false)}><span className="icon">✕</span></button>
                        </div>
                    </div>

                    {!user ? (
                        <div className="fb-login-prompt">
                            <div className="avatar-large">🐾</div>
                            <h3>Welcome to PetStore!</h3>
                            <p>Please log in to start a conversation with our support team.</p>
                            <button className="fb-login-btn" onClick={() => window.location.href = '/login'}>
                                Log In to Chat
                            </button>
                        </div>
                    ) : (
                        <>
                            <div className="fb-chat-messages">
                                <div className="chat-date-divider">Today</div>

                                {messages.length === 0 && (
                                    <div className="chat-intro">
                                        <div className="avatar-large">🐾</div>
                                        <h3>PetStore Support</h3>
                                        <p>Typically replies within a few hours</p>
                                    </div>
                                )}

                                {messages.map((msg, index) => (
                                    <div key={index} className={`fb-msg-row ${msg.senderId === user.id ? 'sent' : 'received'}`}>
                                        {msg.senderId !== user.id && (
                                            <div className="avatar-xs">🐾</div>
                                        )}
                                        <div className="fb-msg-bubble">
                                            {msg.message}
                                        </div>
                                        {index === messages.length - 1 && msg.senderId === user.id && msg.isRead && (
                                            <div className="seen-receipt">Seen</div>
                                        )}
                                    </div>
                                ))}

                                {adminId && messages.length > 0 && messages[messages.length - 1].senderId === user.id && (
                                    <div className="fb-msg-row received">
                                        <div className="avatar-xs">🐾</div>
                                        <div className="fb-msg-bubble typing">
                                            <span className="typing-dot"></span>
                                            <span className="typing-dot"></span>
                                            <span className="typing-dot"></span>
                                        </div>
                                    </div>
                                )}
                                <div ref={messagesEndRef} />
                            </div>

                            <div className="fb-chat-footer">
                                <div className="input-toolbar">
                                    <button title="Add files" className="toolbar-btn">🔵</button>
                                    <button title="Stickers" className="toolbar-btn">😊</button>
                                    <button title="GIF" className="toolbar-btn">🖼️</button>
                                </div>
                                <form className="fb-chat-input" onSubmit={handleSend}>
                                    <div className="input-wrapper">
                                        <input
                                            type="text"
                                            placeholder="Message..."
                                            value={newMessage}
                                            onChange={(e) => setNewMessage(e.target.value)}
                                        />
                                        <button type="button" className="emoji-button-inside">😀</button>
                                    </div>
                                    <button type="submit" className="send-btn">
                                        {newMessage.trim() ? "▶️" : "👍"}
                                    </button>
                                </form>
                            </div>
                        </>
                    )}
                </div>
            )}
        </div>
    );
};

export default ChatWidget;
