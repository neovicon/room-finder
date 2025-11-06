import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import './Messenger.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const Messenger = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, getAuthHeaders } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);
  const roomId = searchParams.get('room');
  const userId = searchParams.get('user');

  useEffect(() => {
    if (!user) {
      navigate('/signin');
      return;
    }
    fetchConversations();
    if (roomId && userId) {
      setTimeout(() => {
        const conversation = conversations.find(c => 
          (c.partner._id === userId || c.partner.id === userId) && c.lastMessage.room === roomId
        );
        if (conversation) {
          selectConversation(conversation.partner, roomId);
        }
      }, 1000);
    }
  }, [user, roomId, userId]);

  useEffect(() => {
    if (selectedConversation) {
      fetchMessages();
      const interval = setInterval(fetchMessages, 2000); // Poll every 2 seconds
      return () => clearInterval(interval);
    }
  }, [selectedConversation]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchConversations = async () => {
    try {
      const response = await axios.get(`${API_URL}/messages/conversations`, {
        headers: getAuthHeaders()
      });
      setConversations(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching conversations:', error);
      setLoading(false);
    }
  };

  const fetchMessages = async () => {
    if (!selectedConversation) return;
    
    try {
      const response = await axios.get(
        `${API_URL}/messages/room/${selectedConversation.roomId}/user/${selectedConversation.partnerId}`,
        { headers: getAuthHeaders() }
      );
      setMessages(response.data);
      
      // Mark as read
      if (response.data.length > 0) {
        const unreadMessages = response.data.filter(
          msg => !msg.read && msg.sender._id !== user.id
        );
        if (unreadMessages.length > 0) {
          await axios.put(
            `${API_URL}/messages/read`,
            {
              roomId: selectedConversation.roomId,
              senderId: selectedConversation.partnerId
            },
            { headers: getAuthHeaders() }
          );
          fetchConversations(); // Refresh to update unread counts
        }
      }
    } catch (error) {
      console.error('Error fetching messages:', error);
    }
  };

  const selectConversation = (partner, roomId) => {
    setSelectedConversation({
      partner,
      partnerId: partner._id || partner.id,
      roomId
    });
    setMessages([]);
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedConversation) return;

    try {
      await axios.post(
        `${API_URL}/messages`,
        {
          recipient: selectedConversation.partnerId,
          room: selectedConversation.roomId,
          content: newMessage
        },
        { headers: getAuthHeaders() }
      );
      setNewMessage('');
      fetchMessages();
      fetchConversations();
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Failed to send message');
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  if (!user) {
    return null;
  }

  if (loading) {
    return <div className="loading">Loading messages...</div>;
  }

  return (
    <div className="messenger-page">
      <div className="messenger-container">
        <div className="conversations-sidebar">
          <h2>Conversations</h2>
          {conversations.length === 0 ? (
            <p className="no-conversations">No conversations yet</p>
          ) : (
            <div className="conversations-list">
              {conversations.map((conv, idx) => (
                <div
                  key={idx}
                  className={`conversation-item ${
                    selectedConversation?.partnerId === (conv.partner._id || conv.partner.id) ? 'active' : ''
                  }`}
                  onClick={() => selectConversation(conv.partner, conv.lastMessage.room._id || conv.lastMessage.room)}
                >
                  <div className="conversation-info">
                    <div className="conversation-name">{conv.partner.name}</div>
                    <div className="conversation-preview">{conv.lastMessage.content}</div>
                  </div>
                  {conv.unreadCount > 0 && (
                    <span className="unread-badge">{conv.unreadCount}</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="messages-area">
          {selectedConversation ? (
            <>
              <div className="messages-header">
                <h3>{selectedConversation.partner.name}</h3>
              </div>
              <div className="messages-list">
                {messages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`message ${
                      (msg.sender._id || msg.sender.id) === user.id ? 'sent' : 'received'
                    }`}
                  >
                    <div className="message-content">{msg.content}</div>
                    <div className="message-time">
                      {new Date(msg.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>
              <form onSubmit={sendMessage} className="message-input-form">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type a message..."
                  className="message-input"
                />
                <button type="submit" className="send-button">Send</button>
              </form>
            </>
          ) : (
            <div className="no-conversation-selected">
              <p>Select a conversation to start messaging</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Messenger;

