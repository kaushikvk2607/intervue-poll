import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';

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
    <div className="container" style={{ maxWidth: '400px', marginTop: '100px' }}>
      <div className="card">
        <h2 style={{ textAlign: 'center', color: 'var(--color-primary)' }}>Join Poll</h2>
        <form onSubmit={handleSubmit}>
          <label>Enter your name</label>
          <input 
            type="text" 
            value={name} 
            onChange={(e) => setName(e.target.value)} 
            placeholder="John Doe" 
            required 
          />
          <button type="submit" className="primary" style={{ width: '100%' }}>Join</button>
        </form>
      </div>
    </div>
  );
};

export default StudentLogin;
