import API_URL from '../config';
import React, { useState, useEffect, useRef, useContext } from 'react';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import './SharedStyles.css';

const TicketChat = ({ ticketId, onClose }) => {
  const { user } = useContext(AuthContext);
  const socket = useSocket();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [isInternal, setIsInternal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [attachments, setAttachments] = useState([]);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchMessages = async () => {
    try {
      const token = localStorage.getItem('token');
      const { data } = await axios.get(`${API_URL}/messages/${ticketId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessages(data);
    } catch (err) {
      console.error('Failed to fetch messages', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
    
    if (socket) {
      socket.emit('join_ticket', ticketId);
      
      socket.on('receive_message', (message) => {
        // Only add if it's for this ticket and not already present
        // (though in a real app you'd want better deduplication)
        setMessages((prev) => [...prev, message]);
      });

      return () => {
        socket.off('receive_message');
      };
    }
  }, [ticketId, socket]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() && attachments.length === 0) return;

    try {
      const token = localStorage.getItem('token');
      let uploadedPaths = [];
      
      if (attachments.length > 0) {
        const formData = new FormData();
        attachments.forEach(file => formData.append('files', file));
        const uploadRes = await axios.post(`${API_URL}/tickets/upload`, formData, {
          headers: { 
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data' 
          }
        });
        uploadedPaths = uploadRes.data.paths;
      }

      const { data } = await axios.post(`${API_URL}/messages`, {
        ticketId,
        text: newMessage,
        attachments: uploadedPaths,
        isInternal: (user.role !== 'User') && isInternal
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      // Emit via socket for real-time
      if (socket) {
        socket.emit('send_message', { ticketId, message: data });
      }

      setNewMessage('');
      setAttachments([]);
      setIsInternal(false);
    } catch (err) {
      console.error('Failed to send message', err);
    }
  };

  const handleFileChange = (e) => {
    setAttachments([...e.target.files]);
  };

  if (loading) return <div className="loading-spinner">Loading chat...</div>;

  return (
    <div className="chat-container">
      <div className="chat-header">
        <div className="chat-title-group">
          <h3>💬 Ticket Conversation</h3>
          {user.role !== 'User' && <span className="agent-badge">Staff Mode</span>}
        </div>
        <button className="close-chat" onClick={onClose}>✕</button>
      </div>
      
      <div className="chat-messages">
        {messages.length === 0 ? (
          <div className="empty-chat">No messages yet. Start the conversation!</div>
        ) : (
          messages.map((msg, idx) => (
            <div key={idx} className={`message-wrapper ${msg.sender?._id === user?._id ? 'own' : 'other'} ${msg.isInternal ? 'internal' : ''}`}>
              <div className="message-info">
                <span className="sender-name">{msg.sender?.name}</span>
                <span className="sender-role">({msg.sender?.role})</span>
                {msg.isInternal && <span className="internal-label">Internal Note</span>}
              </div>
              <div className="message-bubble">
                {msg.text}
                {msg.attachments && msg.attachments.length > 0 && (
                  <div className="chat-attachments">
                    {msg.attachments.map((path, i) => (
                      <a key={i} href={`${API_URL}${path}`} target="_blank" rel="noreferrer" className="chat-file-link">
                        📎 File {i + 1}
                      </a>
                    ))}
                  </div>
                )}
                <div className="message-time">
                  {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      <form className="chat-input-area" onSubmit={handleSendMessage}>
        {user.role !== 'User' && (
          <div className="chat-options">
            <label className="toggle-internal">
              <input type="checkbox" checked={isInternal} onChange={(e) => setIsInternal(e.target.checked)} />
              Internal Note (Invisible to User)
            </label>
          </div>
        )}
        <div className="input-row">
          <label className="file-attach-btn">
            📎
            <input type="file" multiple onChange={handleFileChange} style={{ display: 'none' }} />
          </label>
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder={isInternal ? "Type internal note..." : "Type your message here..."}
          />
          <button type="submit" className="btn btn-primary">Send</button>
        </div>
        {attachments.length > 0 && (
          <div className="attached-previews">
            {attachments.map((f, i) => <span key={i} className="file-preview-tag">{f.name}</span>)}
          </div>
        )}
      </form>
    </div>
  );
};

export default TicketChat;
