import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { Sparkles } from 'lucide-react';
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
            <div className="logo" style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}><Sparkles fill='true'/><p>Intervue Poll</p></div>
            <h1>Welcome to the Live Polling System</h1>
            <p>Please select the role that best describes you to begin using the live polling system</p>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginTop: '40px' }}>
                <div className="card" style={{ width: '300px', cursor: 'pointer' }} onClick={handleStudent}>
                    <h2>I'm a Student</h2>
                    <p>Lorem Ipsum is simply dummy text of the printing and typesetting industry</p>
                </div>

                <div className="card" style={{ width: '300px', cursor: 'pointer' }} onClick={handleTeacher}>
                    <h2>I'm a Teacher</h2>
                    <p>Submit answers and view live poll results in real-time.</p>
                </div>
            </div>

            <button className="primary" style={{ marginTop: '40px' }} onClick={() => { }}>Continue</button>
        </div>
    );
};

export default Home;