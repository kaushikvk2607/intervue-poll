import React, { useState, useEffect } from 'react';
import { useSocket } from '../context/SocketContext';
import { useAuth } from '../context/AuthContext';
import Chat from '../components/Chat';
import { useNavigate } from 'react-router-dom';

const StudentDashboard = () => {
  const socket = useSocket();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [currentPoll, setCurrentPoll] = useState(null);
  const [hasAnswered, setHasAnswered] = useState(false);
  const [timeLeft, setTimeLeft] = useState(null);
  const [selectedOption, setSelectedOption] = useState(null);

  useEffect(() => {
    if (!socket) return;

    socket.on('pollActive', (poll) => {
      setCurrentPoll(poll);
      setHasAnswered(false);
      setSelectedOption(null);
      setTimeLeft(poll.timer);
    });

    socket.on('updateResults', (poll) => {
      if (currentPoll && currentPoll._id === poll._id) {
        setCurrentPoll(poll);
      }
    });

    socket.on('kicked', () => {
      alert('You have been kicked from the session.');
      navigate('/');
    });

    return () => {
      socket.off('pollActive');
      socket.off('updateResults');
      socket.off('kicked');
    };
  }, [socket, currentPoll, navigate]);

  useEffect(() => {
    if (timeLeft === null || timeLeft <= 0) return;
    const timerId = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);
    return () => clearInterval(timerId);
  }, [timeLeft]);

  const handleSubmit = () => {
    if (selectedOption !== null) {
      socket.emit('submitAnswer', { pollId: currentPoll._id, optionIndex: selectedOption });
      setHasAnswered(true);
    }
  };

  if (!user.name) {
      navigate('/');
      return null;
  }

  return (
    <div className="container">
      <div className="header">
        <div className="logo">Intervue Poll</div>
        <div>Student: {user.name}</div>
      </div>

      <div style={{ display: 'flex', gap: '20px' }}>
        <div style={{ flex: 2 }}>
          {!currentPoll ? (
            <div className="card" style={{ textAlign: 'center', padding: '50px' }}>
              <h2>Wait for the teacher to ask a new question.</h2>
            </div>
          ) : (
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
                <h3>Question</h3>
                {timeLeft > 0 && !hasAnswered && <span style={{ color: 'red', fontWeight: 'bold' }}>⏱ {timeLeft}s</span>}
              </div>
              
              <h2 style={{ background: '#555', color: 'white', padding: '15px', borderRadius: '5px' }}>{currentPoll.question}</h2>

              {!hasAnswered && timeLeft > 0 ? (
                <div style={{ marginTop: '20px' }}>
                  {currentPoll.options.map((opt, idx) => (
                    <div 
                      key={idx} 
                      onClick={() => setSelectedOption(idx)}
                      style={{ 
                        padding: '15px', 
                        border: `2px solid ${selectedOption === idx ? 'var(--color-primary)' : '#ddd'}`,
                        borderRadius: '5px',
                        marginBottom: '10px',
                        cursor: 'pointer',
                        background: selectedOption === idx ? '#f0f0ff' : 'white'
                      }}
                    >
                      <span style={{ fontWeight: 'bold', marginRight: '10px', background: 'var(--color-primary)', color: 'white', borderRadius: '50%', width: '25px', height: '25px', display: 'inline-flex', justifyContent: 'center', alignItems: 'center' }}>{idx + 1}</span>
                      {opt.text}
                    </div>
                  ))}
                  <button className="primary" style={{ width: '100%', marginTop: '20px' }} onClick={handleSubmit} disabled={selectedOption === null}>Submit Answer</button>
                </div>
              ) : (
                <div style={{ marginTop: '20px' }}>
                  <h3>Results</h3>
                  {currentPoll.results.map((opt, idx) => (
                    <div key={idx} style={{ marginBottom: '10px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span>{opt.text}</span>
                        <span>{opt.votes} votes ({currentPoll.totalVotes > 0 ? Math.round((opt.votes / currentPoll.totalVotes) * 100) : 0}%)</span>
                      </div>
                      <div style={{ background: '#eee', height: '10px', borderRadius: '5px', marginTop: '5px' }}>
                        <div style={{ 
                          background: 'var(--color-primary)', 
                          width: `${currentPoll.totalVotes > 0 ? (opt.votes / currentPoll.totalVotes) * 100 : 0}%`, 
                          height: '100%', 
                          borderRadius: '5px'
                        }}></div>
                      </div>
                    </div>
                  ))}
                  {timeLeft <= 0 && !hasAnswered && <p style={{ color: 'red', marginTop: '20px' }}>Time's up!</p>}
                </div>
              )}
            </div>
          )}
        </div>

        <div style={{ flex: 1 }}>
          <Chat role="student" />
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
