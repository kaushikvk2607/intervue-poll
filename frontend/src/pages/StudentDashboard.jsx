import React, { useState, useEffect } from 'react';
import { useSocket } from '../context/SocketContext';
import { useAuth } from '../context/AuthContext';
import Chat from '../components/Chat';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Clock } from 'lucide-react';

const StudentDashboard = () => {
    const socket = useSocket();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [currentPoll, setCurrentPoll] = useState(null);
    const [hasAnswered, setHasAnswered] = useState(false);
    const [timeLeft, setTimeLeft] = useState(null);
    const [selectedOption, setSelectedOption] = useState(null);
    const [showResults, setShowResults] = useState(false);
    const [loading, setLoading] = useState(false);
    const [isKicked, setIsKicked] = useState(false);

    useEffect(() => {
        if (!socket) return;

        socket.on('pollActive', (poll) => {
            setCurrentPoll(poll);
            setHasAnswered(false);
            setSelectedOption(null);
            setTimeLeft(poll.timer);
            setShowResults(false);
            setLoading(false);
        });

        socket.on('updateResults', (poll) => {
            if (currentPoll && currentPoll._id === poll._id) {
                setCurrentPoll(poll);
            }
        });

        socket.on('pollEnded', (poll) => {
            setCurrentPoll(poll);
            setShowResults(true);
            setTimeLeft(0);
        });

        socket.on('kicked', () => {
            setIsKicked(true);
        });

        return () => {
            socket.off('pollActive');
            socket.off('updateResults');
            socket.off('pollEnded');
            socket.off('kicked');
        };
    }, [socket, currentPoll, navigate]);

    useEffect(() => {
        if (timeLeft === null || timeLeft <= 0) {
            if (timeLeft === 0 && !showResults && currentPoll) {
                setShowResults(true);
            }
            return;
        }
        const timerId = setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 1) {
                    setShowResults(true);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(timerId);
    }, [timeLeft, showResults, currentPoll]);

    const handleSubmit = () => {
        if (selectedOption !== null) {
            setLoading(true);
            socket.emit('submitAnswer', { pollId: currentPoll._id, optionIndex: selectedOption });
            setHasAnswered(true);
            setShowResults(true);
            setLoading(false);
        }
    };

    if (!user.name) {
        navigate('/');
        return null;
    }

    if (isKicked) {
        return (
            <div className="container" style={{ textAlign: 'center', marginTop: '100px' }}>
                <div style={{
                    display: 'inline-block',
                    background: 'var(--button-gradient)',
                    color: 'white',
                    padding: '8px 20px',
                    borderRadius: '20px',
                    marginBottom: '30px',
                    fontSize: '14px',
                    fontWeight: '600'
                }}>
                    ⭐ Intervue Poll
                </div>
                <h1 style={{
                    fontSize: '48px',
                    marginBottom: '20px',
                    color: 'var(--color-text-dark)',
                    fontWeight: '700'
                }}>
                    You've been Kicked out !
                </h1>
                <p style={{
                    fontSize: '18px',
                    color: 'var(--color-text-light)',
                    maxWidth: '500px',
                    margin: '0 auto',
                    lineHeight: '1.6'
                }}>
                    Looks like the teacher had removed you from the poll system. Please Try again sometime.
                </p>
            </div>
        );
    }

    return (
        <div className="container">
            {loading && (
                <div className="loader-overlay">
                    <div className="loader"></div>
                </div>
            )}

            <div className="header" >
                <div className="logo" style={{ display: 'flex', alignItems: 'center', gap: '10px', margin:'0'}}>
                    <Sparkles size={16} style={{ color: '#ffffffff', fill: '#ffff' }} />
                    <span>Intervue Poll</span>
                </div>
                <div style={{ fontWeight: '600', color: 'var(--color-text-dark)' }}>Student: {user.name}</div>
            </div>

            <div style={{ maxWidth: '800px', margin: '0 auto' }}>
                {!currentPoll || (hasAnswered && !showResults) ? (
                    <div className="card" style={{ textAlign: 'center', padding: '60px 20px' }}>
                        <h2 style={{ color: 'var(--color-text-dark)', marginBottom: '10px' }}>Wait for the teacher to ask a new question</h2>
                        <p style={{ color: 'var(--color-text-light)' }}>The poll will appear here once the teacher starts it.</p>
                    </div>
                ) : (
                    <div className="card">
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', alignItems: 'center' }}>
                            <h3 style={{ margin: 0, color: 'var(--color-text-dark)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                Question
                                <span style={{
                                    color: timeLeft <= 10 ? '#ff4444' : 'var(--color-primary)',
                                    fontWeight: 'bold',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '5px',
                                    fontSize: '18px'
                                }}>
                                    <Clock size={20} /> {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
                                </span>
                            </h3>
                        </div>

                        <h2 style={{
                            background: '#555',
                            color: 'white',
                            padding: '20px',
                            borderRadius: '8px',
                            marginBottom: '25px',
                            fontSize: '20px',
                            fontWeight: '500'
                        }}>
                            {currentPoll.question}
                        </h2>

                        {!showResults ? (
                            <div style={{ marginTop: '20px' }}>
                                {currentPoll.options.map((opt, idx) => (
                                    <div
                                        key={idx}
                                        onClick={() => !hasAnswered && setSelectedOption(idx)}
                                        className={selectedOption === idx ? 'selected-option' : ''}
                                        style={{
                                            padding: '18px 20px',
                                            border: selectedOption === idx ? '3px solid transparent' : '2px solid #ddd',
                                            borderRadius: '8px',
                                            marginBottom: '12px',
                                            cursor: hasAnswered ? 'not-allowed' : 'pointer',
                                            background: selectedOption === idx ? '#f5f3ff' : 'white',
                                            transition: 'all 0.3s ease',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '15px'
                                        }}
                                    >
                                        <span style={{
                                            fontWeight: 'bold',
                                            background: selectedOption === idx ? 'var(--button-gradient)' : 'var(--color-primary)',
                                            color: 'white',
                                            borderRadius: '50%',
                                            width: '32px',
                                            height: '32px',
                                            display: 'flex',
                                            justifyContent: 'center',
                                            alignItems: 'center',
                                            fontSize: '16px',
                                            flexShrink: 0
                                        }}>{idx + 1}</span>
                                        <span style={{ fontSize: '16px', fontWeight: selectedOption === idx ? '600' : '400' }}>{opt.text}</span>
                                    </div>
                                ))}
                                <button
                                    className="primary"
                                    style={{ width: '100%', marginTop: '25px', padding: '14px', fontSize: '16px', fontWeight: '600' }}
                                    onClick={handleSubmit}
                                    disabled={selectedOption === null || hasAnswered}
                                >
                                    Submit Answer
                                </button>
                            </div>
                        ) : (
                            <div style={{ marginTop: '20px' }}>
                                <h3 style={{ marginBottom: '20px', color: 'var(--color-text-dark)' }}>Results</h3>
                                {currentPoll.results.map((opt, idx) => (
                                    <div key={idx} style={{ marginBottom: '18px' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', alignItems: 'center' }}>
                                            <span style={{ fontWeight: '500', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                <span style={{
                                                    background: 'var(--color-primary)',
                                                    color: 'white',
                                                    width: '26px',
                                                    height: '26px',
                                                    borderRadius: '50%',
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    fontSize: '14px',
                                                    fontWeight: 'bold'
                                                }}>{idx + 1}</span>
                                                {opt.text}
                                            </span>
                                            <span style={{ fontWeight: '700', color: 'var(--color-primary)', fontSize: '16px' }}>
                                                {opt.votes} ({currentPoll.totalVotes > 0 ? Math.round((opt.votes / currentPoll.totalVotes) * 100) : 0}%)
                                            </span>
                                        </div>
                                        <div style={{ background: '#e8e8e8', height: '14px', borderRadius: '7px', overflow: 'hidden' }}>
                                            <div style={{
                                                background: 'var(--button-gradient)',
                                                width: `${currentPoll.totalVotes > 0 ? (opt.votes / currentPoll.totalVotes) * 100 : 0}%`,
                                                height: '100%',
                                                transition: 'width 0.6s ease',
                                                borderRadius: '7px'
                                            }}></div>
                                        </div>
                                    </div>
                                ))}
                                <div style={{
                                    marginTop: '25px',
                                    padding: '15px',
                                    background: '#f0fdf4',
                                    border: '2px solid #86efac',
                                    borderRadius: '8px',
                                    textAlign: 'center'
                                }}>
                                    <p style={{ margin: 0, fontWeight: '600', color: '#16a34a', fontSize: '16px' }}>
                                        ✓ Total Votes: {currentPoll.totalVotes}
                                    </p>
                                </div>
                                {timeLeft <= 0 && !hasAnswered && (
                                    <p style={{ color: '#ff4444', marginTop: '15px', textAlign: 'center', fontWeight: '600' }}>
                                        Time's up! Poll has ended.
                                    </p>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </div>

            <Chat role="student" students={[]} />
        </div >
    );
};

export default StudentDashboard;
