import React, { useState, useEffect, useRef } from 'react';
import { useSocket } from '../context/SocketContext';
import { useAuth } from '../context/AuthContext';

const Chat = ({ role }) => {
  const socket = useSocket();
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (!socket) return;

    socket.on('chatMessage', (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    return () => {
      socket.off('chatMessage');
    };
  }, [socket]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = (e) => {
    e.preventDefault();
    if (input.trim()) {
      const msg = {
        text: input,
        sender: user.name || 'Teacher',
        role: role,
        timestamp: new Date().toLocaleTimeString()
      };
      socket.emit('chatMessage', msg);
      setInput('');
    }
  };

  return (
    <div className="card" style={{ height: '400px', display: 'flex', flexDirection: 'column' }}>
      <h3>Chat</h3>
      <div style={{ flex: 1, overflowY: 'auto', marginBottom: '10px', border: '1px solid #eee', padding: '10px', borderRadius: '4px' }}>
        {messages.map((msg, idx) => (
          <div key={idx} style={{ marginBottom: '10px', textAlign: msg.sender === (user.name || 'Teacher') ? 'right' : 'left' }}>
            <div style={{ fontSize: '12px', color: '#888' }}>{msg.sender}</div>
            <div style={{ 
              display: 'inline-block', 
              padding: '8px 12px', 
              borderRadius: '15px', 
              background: msg.sender === (user.name || 'Teacher') ? 'var(--color-primary)' : '#eee',
              color: msg.sender === (user.name || 'Teacher') ? 'white' : 'black'
            }}>
              {msg.text}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      <form onSubmit={handleSend} style={{ display: 'flex', gap: '5px' }}>
        <input 
          type="text" 
          value={input} 
          onChange={(e) => setInput(e.target.value)} 
          placeholder="Type a message..." 
          style={{ marginBottom: 0 }}
        />
        <button type="submit" className="primary" style={{ padding: '10px' }}>Send</button>
      </form>
    </div>
  );
};

export default Chat;
