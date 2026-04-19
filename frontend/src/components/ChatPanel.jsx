import { useState, useEffect, useRef } from 'react';
import { Send, Lock } from 'lucide-react';
import { useSocket } from '../context/SocketContext';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { format } from 'date-fns';

export default function ChatPanel({ roomId, isLocked }) {
  const { socket, joinRoom, leaveRoom } = useSocket();
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [typing, setTyping] = useState([]);
  const bottomRef = useRef(null);
  const typingTimeout = useRef(null);

  useEffect(() => {
    if (!roomId) return;
    joinRoom(roomId);
    const fetchMessages = async () => {
      try {
        const res = await api.get(`/messages?room=${roomId}`);
        setMessages(res.data.data || []);
      } catch {} finally { setLoading(false); }
    };
    fetchMessages();
    return () => leaveRoom(roomId);
  }, [roomId, joinRoom, leaveRoom]);

  useEffect(() => {
    if (!socket) return;
    const handleNewMessage = (msg) => {
      setMessages((prev) => [...prev, msg]);
    };
    const handleTypingStart = ({ userId, name }) => {
      if (userId !== user?._id) setTyping((prev) => [...prev.filter((t) => t.userId !== userId), { userId, name }]);
    };
    const handleTypingStop = ({ userId }) => {
      setTyping((prev) => prev.filter((t) => t.userId !== userId));
    };
    socket.on('new:message', handleNewMessage);
    socket.on('typing:start', handleTypingStart);
    socket.on('typing:stop', handleTypingStop);
    return () => {
      socket.off('new:message', handleNewMessage);
      socket.off('typing:start', handleTypingStart);
      socket.off('typing:stop', handleTypingStop);
    };
  }, [socket, user]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLocked) return;
    try {
      await api.post('/messages', { roomId, content: input });
      setInput('');
      socket?.emit('typing:stop', roomId);
    } catch {}
  };

  const handleInputChange = (e) => {
    setInput(e.target.value);
    socket?.emit('typing:start', roomId);
    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => {
      socket?.emit('typing:stop', roomId);
    }, 2000);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  return (
    <div className="chat-panel">
      <div className="chat-messages">
        {loading ? (
          <div className="chat-loading">Loading messages...</div>
        ) : messages.length === 0 ? (
          <div className="chat-empty">No messages yet. Start the conversation!</div>
        ) : (
          messages.map((msg) => (
            <div key={msg._id} className={`chat-msg ${msg.sender?._id === user?._id ? 'mine' : ''} ${msg.type === 'system' ? 'system' : ''}`}>
              {msg.type !== 'system' && msg.sender?._id !== user?._id && (
                <div className="chat-msg-avatar" style={{ background: msg.sender?.avatarColor || '#3b82f6' }}>
                  {msg.sender?.firstName?.[0]}
                </div>
              )}
              <div className="chat-msg-content">
                {msg.sender?._id !== user?._id && msg.type !== 'system' && (
                  <span className="chat-msg-name">{msg.sender?.firstName}</span>
                )}
                <div className="chat-msg-bubble">
                  {msg.content}
                </div>
                <span className="chat-msg-time">{format(new Date(msg.createdAt), 'h:mm a')}</span>
              </div>
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>

      {typing.length > 0 && (
        <div className="chat-typing">
          {typing.map((t) => t.name).join(', ')} {typing.length === 1 ? 'is' : 'are'} typing...
        </div>
      )}

      {isLocked ? (
        <div className="chat-locked"><Lock size={16} /> This chat has been locked by a moderator</div>
      ) : (
        <div className="chat-input-area">
          <input
            className="form-input chat-input"
            placeholder="Type a message..."
            value={input}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
          />
          <button className="btn btn-primary chat-send-btn" onClick={handleSend} disabled={!input.trim()}>
            <Send size={18} />
          </button>
        </div>
      )}
    </div>
  );
}
