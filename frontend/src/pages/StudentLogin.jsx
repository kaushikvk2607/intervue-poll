import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { Sparkles } from 'lucide-react';

const StudentLogin = () => {
  const [name, setName] = useState('');
  const navigate = useNavigate();
  const { login } = useAuth();
  const socket = useSocket();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (name.trim()) {
      login(name, 'student');
      socket.emit('join', { name, role: 'student' });
      navigate('/student');
    }
  };

  return (
    <div className="container" style={{ maxWidth: '500px', marginTop: '100px' }}>
      <div className="logo" style={{ 
        marginBottom: '30px', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        gap: '12px',
      }}>
        <Sparkles size={16} style={{ color: '#ffffffff', fill: '#ffff' }} />
        <span>Intervue Poll</span>
      </div>
      
      <div className="card" style={{ padding: '40px' }}>
        <h2 style={{ 
          textAlign: 'center', 
          background: 'var(--heading-gradient)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
          marginBottom: '10px'
        }}>
          Join Poll
        </h2>
        <p style={{ textAlign: 'center', color: 'var(--color-text-light)', marginBottom: '30px' }}>
          Enter your name to participate in the live polling session
        </p>
        <form onSubmit={handleSubmit}>
          <label style={{ fontWeight: '600', display: 'block', marginBottom: '8px' }}>Your Name</label>
          <input 
            type="text" 
            value={name} 
            onChange={(e) => setName(e.target.value)} 
            placeholder="John Doe" 
            required 
            style={{ fontSize: '16px', padding: '12px' }}
          />
          <button type="submit" className="primary" style={{ width: '100%', padding: '14px', fontSize: '16px', fontWeight: '600' }}>
            Join Session
          </button>
        </form>
      </div>
    </div>
  );
};

export default StudentLogin;
