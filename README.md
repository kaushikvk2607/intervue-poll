# Intervue Poll Assignment (by Vikas Kaushik)

This project is a **Live Polling System** built for the Intervue.io SDE Intern assignment. It features real-time polling, role-based flows for Teacher and Student, and a modern UI matching the provided Figma design and color theme.

## Backend (backend)
- **server.js**: Entry point. Configures Express, Socket.io, and connects to MongoDB.
- **config/db.js**: Handles MongoDB connection.
- **models/Poll.js**: Mongoose schema for storing poll data.
- **socket/socketHandler.js**: Contains all real-time logic (joining, creating polls, answering, chat, kicking users).

## Frontend (frontend)
- **src/context/**
  - `SocketContext.jsx`: Manages the single Socket.io connection.
  - `AuthContext.jsx`: Manages user state (name, role).
- **src/pages/**
  - `Home.jsx`: Landing page to select "Teacher" or "Student".
  - `StudentLogin.jsx`: Form for students to enter their name.
  - `TeacherDashboard.jsx`: Interface for creating polls, viewing live results, and managing students.
  - `StudentDashboard.jsx`: Interface for waiting for questions, submitting answers, and viewing results.
- **src/components/**
  - `Chat.jsx`: Reusable real-time chat component.
- **index.css**: Global styles implementing the requested color theme.

## Features Implemented

### Teacher Persona
- **Create Poll:** Can create questions with multiple options and a configurable timer (30s, 60s, 90s).
- **Live Results:** Views real-time updates as students vote.
- **Flow Control:** Can only ask a new question if the previous one is finished or all students have answered.
- **Student Management:** Can view the list of connected students and "Kick" them if needed.
- **Chat:** Can chat with all students.

### Student Persona
- **Onboarding:** Enters a unique name upon joining.
- **Live Polling:** Automatically receives the question when the teacher creates a poll.
- **Answering:** Can select an option and submit.
- **Results:** Sees the live results immediately after submitting or when the timer runs out.
- **Chat:** Can chat with the teacher and other students.

### Technical Stack
- **Frontend:** React (Vite), React Router, Socket.io Client.
- **Backend:** Node.js, Express, Socket.io, Mongoose (MongoDB).
- **Theme:** Custom CSS variables matching the provided hex codes (Medium Slate Blue, etc.).

## How to Run

1. **Start MongoDB:**
   Ensure your local MongoDB instance is running (default: `mongodb://localhost:27017`).

2. **Start Backend:**
   Open a terminal in the backend folder:
   ```bash
   cd backend
   npm start
   ```
   (Server runs on port 3000)

3. **Start Frontend:**
   Open a new terminal in the frontend folder:
   ```bash
   cd frontend
   npm run dev
   ```
   (Open the provided local URL, usually `http://localhost:5173`)

4. **Testing:**
   - Open one tab as a **Teacher**.
   - Open another tab (or incognito window) as a **Student**.
   - Create a poll as the teacher and see it appear instantly for the student.

---
