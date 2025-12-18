import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { Sparkles, GraduationCap, User } from 'lucide-react';

const Home = () => {
    const navigate = useNavigate();
    const { login } = useAuth();
    const socket = useSocket();

    const handleTeacher = () => {
        login('Teacher', 'teacher');
        socket.emit('join', { name: 'Teacher', role: 'teacher' });
        navigate('/teacher');
    };

    const handleStudent = () => {
        navigate('/student-login');
    };

    return (
        <div className="container" style={{ textAlign: 'center', marginTop: '50px' }}>
            <div className="logo" style={{
                
            }}>
                <Sparkles size={16} style={{ color: '#ffffffff', fill: '#ffff' }} />
                <span>Intervue Poll</span>
            </div>

            <h1 style={{
                marginBottom: '15px',
                color: 'var(--color-text-dark)',
                fontWeight:'initial'
            }}>
                Welcome to the <span style={{
                    background: 'var(--heading-gradient)',
                    fontWeight: '700',
                    WebkitBackgroundClip: 'text',
                    backgroundClip: 'text'
                }}>Live Polling System</span>
            </h1>

            <p style={{
                fontSize: '18px',
                color: 'var(--color-text-light)',
                marginBottom: '50px',
                maxWidth: '600px',
                margin: '0 auto 50px'
            }}>
                Please select the role that best describes you to begin using the live polling system
            </p>

            <div style={{
                display: 'flex',
                justifyContent: 'center',
                gap: '30px',
                marginTop: '50px',
                flexWrap: 'wrap'
            }}>
                <div
                    className="card"
                    style={{
                        width: '320px',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                        border: '2px solid transparent',
                        position: 'relative'
                    }}
                    onClick={handleStudent}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'translateY(-5px)';
                        e.currentTarget.style.boxShadow = '0 8px 16px rgba(0,0,0,0.15)';
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
                    }}
                >
                    <div style={{
                        width: '60px',
                        height: '60px',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 20px'
                    }}>
                        <GraduationCap size={32} color="black" />
                    </div>
                    <h2 style={{ color: 'var(--color-text-dark)', marginBottom: '12px' }}>I'm a Student</h2>
                    <p style={{ color: 'var(--color-text-light)', lineHeight: '1.6' }}>
                        Submit answers and view live poll results in real-time
                    </p>
                </div>

                <div
                    className="card"
                    style={{
                        width: '320px',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                        border: '2px solid transparent'
                    }}
                    onClick={handleTeacher}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'translateY(-5px)';
                        e.currentTarget.style.boxShadow = '0 8px 16px rgba(0,0,0,0.15)';
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
                    }}
                >
                    <div style={{
                        width: '60px',
                        height: '60px',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 20px'
                    }}>
                        <User size={32} color="black" />
                    </div>
                    <h2 style={{ color: 'var(--color-text-dark)', marginBottom: '12px' }}>I'm a Teacher</h2>
                    <p style={{ color: 'var(--color-text-light)', lineHeight: '1.6' }}>
                        Create and manage polls, ask questions, and monitor responses
                    </p>
                </div>
            </div>

            <button
                className="primary"
                style={{
                    marginTop: '60px',
                    padding: '8px 20px',
                    fontSize: '18px',
                    fontWeight: '600',
                    borderRadius: '80px'
                }}
                onClick={() => navigate('/student-login')}
            >
                Continue
            </button>
        </div>
    );
};

export default Home;