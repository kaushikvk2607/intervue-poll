import React, { useState, useEffect } from 'react';
import { useSocket } from '../context/SocketContext';
import Chat from '../components/Chat';

const TeacherDashboard = () => {
  const socket = useSocket();
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState(['', '']);
  const [timer, setTimer] = useState(60);
  const [currentPoll, setCurrentPoll] = useState(null);
  const [students, setStudents] = useState([]);
  const [allAnswered, setAllAnswered] = useState(false);

  useEffect(() => {
    if (!socket) return;

    socket.on('updateStudentList', (list) => {
      setStudents(list);
    });

    socket.on('pollActive', (poll) => {
      setCurrentPoll(poll);
      setAllAnswered(false);
    });

    socket.on('updateResults', (poll) => {
      setCurrentPoll(poll);
    });

    socket.on('allAnswered', () => {
      setAllAnswered(true);
    });

    return () => {
      socket.off('updateStudentList');
      socket.off('pollActive');
      socket.off('updateResults');
      socket.off('allAnswered');
    };
  }, [socket]);

  const handleAddOption = () => {
    setOptions([...options, '']);
  };

  const handleOptionChange = (index, value) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  const handleCreatePoll = (e) => {
    e.preventDefault();
    const pollData = {
      question,
      options: options.filter(o => o.trim() !== '').map(text => ({ text })),
      timer
    };
    socket.emit('createPoll', pollData);
    setQuestion('');
    setOptions(['', '']);
  };

  const handleKick = (studentId) => {
    socket.emit('kickStudent', studentId);
  };

  const canAskNew = !currentPoll || allAnswered; // Simplified logic

  return (
    <div className="container">
      <div className="header">
        <div className="logo">Intervue Poll</div>
        <div>Teacher Dashboard</div>
      </div>

      <div style={{ display: 'flex', gap: '20px' }}>
        <div style={{ flex: 2 }}>
          <div className="card">
            <h3>Create a Poll</h3>
            <form onSubmit={handleCreatePoll}>
              <input 
                type="text" 
                placeholder="Enter your question" 
                value={question} 
                onChange={(e) => setQuestion(e.target.value)} 
                required 
              />
              {options.map((opt, idx) => (
                <input 
                  key={idx} 
                  type="text" 
                  placeholder={`Option ${idx + 1}`} 
                  value={opt} 
                  onChange={(e) => handleOptionChange(idx, e.target.value)} 
                  required 
                />
              ))}
              <button type="button" onClick={handleAddOption} style={{ marginBottom: '10px', marginRight: '10px' }}>+ Add Option</button>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                <label>Timer (seconds):</label>
                <select value={timer} onChange={(e) => setTimer(Number(e.target.value))} style={{ width: 'auto' }}>
                  <option value={30}>30</option>
                  <option value={60}>60</option>
                  <option value={90}>90</option>
                </select>
              </div>

              <button type="submit" className="primary" disabled={!canAskNew}>Ask Question</button>
              {!canAskNew && <p style={{ color: 'red', fontSize: '12px' }}>Wait for all students to answer or previous poll to finish.</p>}
            </form>
          </div>

          {currentPoll && (
            <div className="card">
              <h3>Live Results: {currentPoll.question}</h3>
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
                      borderRadius: '5px',
                      transition: 'width 0.5s'
                    }}></div>
                  </div>
                </div>
              ))}
              <p>Total Votes: {currentPoll.totalVotes}</p>
            </div>
          )}
        </div>

        <div style={{ flex: 1 }}>
          <div className="card">
            <h3>Participants ({students.length})</h3>
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {students.map(s => (
                <li key={s.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <span>{s.name} {s.hasAnswered ? '✅' : '⏳'}</span>
                  <button onClick={() => handleKick(s.id)} style={{ padding: '5px 10px', fontSize: '12px', background: '#ff4444', color: 'white' }}>Kick</button>
                </li>
              ))}
            </ul>
          </div>
          <Chat role="teacher" />
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;
