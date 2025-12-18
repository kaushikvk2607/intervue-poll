import React, { useState, useEffect, useRef } from 'react';
import { useSocket } from '../context/SocketContext';
import { useAuth } from '../context/AuthContext';
import { MessageCircle, X, Users } from 'lucide-react';

const Chat = ({ role, students = [] }) => {
  const socket = useSocket();
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('chat');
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

  const handleKick = (studentId) => {
    socket.emit('kickStudent', studentId);
  };

  return (
    <>
      {/* Floating Button */}
      <div className="chat-float-button" onClick={() => setIsOpen(!isOpen)}>
        {isOpen ? <X size={24} /> : <MessageCircle size={24} />}
      </div>

      {/* Chat Popup */}
      {isOpen && (
        <div className="chat-popup">
          <div className="tabs">
            <div 
              className={`tab ${activeTab === 'chat' ? 'active' : ''}`}
              onClick={() => setActiveTab('chat')}
            >
              Chat
            </div>
            <div 
              className={`tab ${activeTab === 'participants' ? 'active' : ''}`}
              onClick={() => setActiveTab('participants')}
            >
              Participants ({students.length})
            </div>
          </div>

          {activeTab === 'chat' ? (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '15px' }}>
              <div style={{ flex: 1, overflowY: 'auto', marginBottom: '10px', border: '1px solid #eee', padding: '10px', borderRadius: '4px' }}>
                {messages.map((msg, idx) => (
                  <div key={idx} style={{ marginBottom: '10px', textAlign: msg.sender === (user.name || 'Teacher') ? 'right' : 'left' }}>
                    <div style={{ fontSize: '12px', color: '#888' }}>{msg.sender}</div>
                    <div style={{ 
                      display: 'inline-block', 
                      padding: '8px 12px', 
                      borderRadius: '15px', 
                      background: msg.sender === (user.name || 'Teacher') ? 'var(--color-primary)' : '#eee',
                      color: msg.sender === (user.name || 'Teacher') ? 'white' : 'black',
                      maxWidth: '70%',
                      wordWrap: 'break-word'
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
                <button type="submit" className="primary" style={{ padding: '10px 15px' }}>Send</button>
              </form>
            </div>
          ) : (
            <div style={{ flex: 1, padding: '15px', overflowY: 'auto' }}>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                {students.map(s => (
                  <li key={s.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', padding: '10px', background: '#f9f9f9', borderRadius: '6px' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Users size={16} />
                      {s.name} {s.hasAnswered ? '✅' : '⏳'}
                    </span>
                    {role === 'teacher' && (
                      <button onClick={() => handleKick(s.id)} className="danger" style={{ padding: '5px 10px', fontSize: '12px' }}>Kick</button>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </>
  );
};

export default Chat;
