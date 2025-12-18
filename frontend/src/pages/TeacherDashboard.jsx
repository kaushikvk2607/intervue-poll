import React, { useState, useEffect } from 'react';
import { useSocket } from '../context/SocketContext';
import Chat from '../components/Chat';
import { Sparkles, Loader } from 'lucide-react';

const TeacherDashboard = () => {
    const socket = useSocket();
    const [question, setQuestion] = useState('');
    const [options, setOptions] = useState(['', '']);
    const [timer, setTimer] = useState(60);
    const [currentPoll, setCurrentPoll] = useState(null);
    const [students, setStudents] = useState([]);
    const [allAnswered, setAllAnswered] = useState(false);
    const [loading, setLoading] = useState(false);
    const [pollEnded, setPollEnded] = useState(false);

    useEffect(() => {
        if (!socket) return;

        socket.on('updateStudentList', (list) => {
            setStudents(list);
        });

        socket.on('pollActive', (poll) => {
            setCurrentPoll(poll);
            setAllAnswered(false);
            setPollEnded(false);
            setLoading(false);
        });

        socket.on('updateResults', (poll) => {
            setCurrentPoll(poll);
        });

        socket.on('allAnswered', () => {
            setAllAnswered(true);
        });

        socket.on('pollEnded', (poll) => {
            setCurrentPoll(poll);
            setPollEnded(true);
        });

        return () => {
            socket.off('updateStudentList');
            socket.off('pollActive');
            socket.off('updateResults');
            socket.off('allAnswered');
            socket.off('pollEnded');
        };
    }, [socket]);

    const handleAddOption = () => {
        setOptions([...options, '']);
    };

    const handleRemoveOption = (index) => {
        if (options.length > 2) {
            setOptions(options.filter((_, i) => i !== index));
        }
    };

    const handleOptionChange = (index, value) => {
        const newOptions = [...options];
        newOptions[index] = value;
        setOptions(newOptions);
    };

    const handleCreatePoll = (e) => {
        e.preventDefault();
        setLoading(true);
        const pollData = {
            question,
            options: options.filter(o => o.trim() !== '').map(text => ({ text })),
            timer
        };
        socket.emit('createPoll', pollData);
        setQuestion('');
        setOptions(['', '']);
    };

    const handleEndPoll = () => {
        socket.emit('endPoll');
        setPollEnded(true);
    };

    const canAskNew = !currentPoll || pollEnded;

    return (
        <div className="container">
            {loading && (
                <div className="loader-overlay">
                    <div className="loader"></div>
                </div>
            )}

            <div className="header" >
                <div className="logo" style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: '0' }}>
                    <Sparkles size={16} style={{ color: '#ffffffff', fill: '#ffff' }} />
                    <span>Intervue Poll</span>
                </div>
                <div style={{ fontWeight: '600', color: 'var(--color-text-dark)' }}>Teacher Dashboard</div>
            </div>

            <div style={{ display: 'flex', gap: '20px' }}>
                <div style={{ flex: 1 }}>
                    <div className="card">
                        <h3 style={{ marginTop: 0 }}>Let's Get Started</h3>
                        <p style={{ color: 'var(--color-text-light)', fontSize: '14px', marginBottom: '20px' }}>
                            You'll have the ability to create and manage polls, ask questions, and monitor your students' responses in real-time.
                        </p>
                        <form onSubmit={handleCreatePoll}>
                            <label style={{ fontWeight: '600', marginBottom: '5px', display: 'block' }}>Enter your question</label>
                            <textarea
                                placeholder="What is your question?"
                                value={question}
                                onChange={(e) => setQuestion(e.target.value)}
                                required
                                rows={3}
                                style={{ resize: 'vertical', fontFamily: 'inherit' }}
                            />

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                                <label style={{ fontWeight: '600' }}>Edit Options</label>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <select value={timer} onChange={(e) => setTimer(Number(e.target.value))} style={{ width: 'auto', marginBottom: 0, padding: '8px' }}>
                                        <option value={30}>30 seconds</option>
                                        <option value={60}>60 seconds</option>
                                        <option value={90}>90 seconds</option>
                                    </select>
                                </div>
                            </div>

                            {options.map((opt, idx) => (
                                <div key={idx} style={{ display: 'flex', gap: '10px', marginBottom: '10px', alignItems: 'center' }}>
                                    <span style={{
                                        background: 'var(--color-primary)',
                                        color: 'white',
                                        width: '30px',
                                        height: '30px',
                                        borderRadius: '50%',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontWeight: 'bold',
                                        flexShrink: 0
                                    }}>{idx + 1}</span>
                                    <input
                                        type="text"
                                        placeholder={`Option ${idx + 1}`}
                                        value={opt}
                                        onChange={(e) => handleOptionChange(idx, e.target.value)}
                                        required
                                        style={{ marginBottom: 0, flex: 1 }}
                                    />
                                    {options.length > 2 && (
                                        <button type="button" onClick={() => handleRemoveOption(idx)} className="danger" style={{ padding: '8px 12px' }}>×</button>
                                    )}
                                </div>
                            ))}

                            <button type="button" onClick={handleAddOption} className="secondary" style={{ marginBottom: '15px', width: '100%' }}>+ Add More option</button>

                            <button type="submit" className="primary" disabled={!canAskNew} style={{ width: '100%', padding: '12px' }}>
                                Ask Question
                            </button>
                            {!canAskNew && !pollEnded && (
                                <p style={{ color: 'var(--color-text-light)', fontSize: '12px', marginTop: '10px', textAlign: 'center' }}>
                                    Active poll in progress. End current poll to ask a new question.
                                </p>
                            )}
                        </form>
                    </div>

                    {currentPoll && (
                        <div className="card">
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                                <h3 style={{ margin: 0 }}>Live Results</h3>
                                {!pollEnded && (
                                    <button onClick={handleEndPoll} className="danger" style={{ padding: '8px 16px' }}>
                                        End Poll
                                    </button>
                                )}
                            </div>
                            <h4 style={{ background: '#555', color: 'white', padding: '12px', borderRadius: '5px', marginBottom: '20px' }}>
                                {currentPoll.question}
                            </h4>
                            {currentPoll.results.map((opt, idx) => (
                                <div key={idx} style={{ marginBottom: '15px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                                        <span style={{ fontWeight: '500' }}>
                                            <span style={{
                                                background: 'var(--color-primary)',
                                                color: 'white',
                                                width: '22px',
                                                height: '22px',
                                                borderRadius: '50%',
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                fontSize: '12px',
                                                marginRight: '8px'
                                            }}>{idx + 1}</span>
                                            {opt.text}
                                        </span>
                                        <span style={{ fontWeight: '600', color: 'var(--color-primary)' }}>
                                            {opt.votes} ({currentPoll.totalVotes > 0 ? Math.round((opt.votes / currentPoll.totalVotes) * 100) : 0}%)
                                        </span>
                                    </div>
                                    <div style={{ background: '#eee', height: '12px', borderRadius: '6px' }}>
                                        <div style={{
                                            background: 'var(--button-gradient)',
                                            width: `${currentPoll.totalVotes > 0 ? (opt.votes / currentPoll.totalVotes) * 100 : 0}%`,
                                            height: '100%',
                                            borderRadius: '6px',
                                            transition: 'width 0.5s ease'
                                        }}></div>
                                    </div>
                                </div>
                            ))}
                            <p style={{ marginTop: '15px', fontWeight: '600' }}>Total Votes: {currentPoll.totalVotes}</p>
                            {pollEnded && <p style={{ color: 'green', fontWeight: '600', marginTop: '10px' }}>✓ Poll Ended</p>}
                        </div>
                    )}
                </div>
            </div>

            <Chat role="teacher" students={students} />
        </div>
    );
};

export default TeacherDashboard;
