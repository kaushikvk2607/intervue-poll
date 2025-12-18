const Poll = require('../models/Poll');

let currentPoll = null;
let students = {}; // socketId -> { name, hasAnswered }
let teacherSocketId = null;

module.exports = (io) => {
  io.on('connection', (socket) => {
    console.log('New client connected:', socket.id);

    socket.on('join', ({ name, role }) => {
      if (role === 'teacher') {
        teacherSocketId = socket.id;
        socket.emit('teacherJoined');
        // Send current state to teacher
        socket.emit('updateStudentList', Object.values(students));
        if (currentPoll) {
            socket.emit('pollActive', currentPoll);
            socket.emit('updateResults', currentPoll);
        }
      } else {
        students[socket.id] = { id: socket.id, name, hasAnswered: false };
        socket.emit('studentJoined');
        // Notify teacher
        if (teacherSocketId) {
          io.to(teacherSocketId).emit('updateStudentList', Object.values(students));
        }
        // If poll is active, send it to student
        if (currentPoll) {
          socket.emit('pollActive', currentPoll);
        }
      }
    });

    socket.on('createPoll', async (pollData) => {
      // Only teacher can create poll
      // if (socket.id !== teacherSocketId) return; // Optional security check

      // Reset student answer status
      for (let id in students) {
        students[id].hasAnswered = false;
      }
      if (teacherSocketId) {
          io.to(teacherSocketId).emit('updateStudentList', Object.values(students));
      }

      const newPoll = new Poll(pollData);
      await newPoll.save();
      
      currentPoll = {
        ...pollData,
        _id: newPoll._id,
        totalVotes: 0,
        results: pollData.options.map(o => ({ ...o, votes: 0 })),
        isEnded: false
      };

      io.emit('pollActive', currentPoll);

      // Start timer (optional backend timer to enforce end)
      setTimeout(() => {
        if (currentPoll && currentPoll._id.toString() === newPoll._id.toString() && !currentPoll.isEnded) {
             currentPoll.isEnded = true;
             io.emit('pollEnded', currentPoll);
        }
      }, (pollData.timer || 60) * 1000);
    });

    socket.on('endPoll', () => {
      if (currentPoll && socket.id === teacherSocketId) {
        currentPoll.isEnded = true;
        io.emit('pollEnded', currentPoll);
      }
    });

    socket.on('submitAnswer', async ({ pollId, optionIndex }) => {
      if (!currentPoll || currentPoll._id.toString() !== pollId) return;
      if (currentPoll.isEnded) return;
      if (students[socket.id] && students[socket.id].hasAnswered) return;

      // Update in-memory results
      currentPoll.results[optionIndex].votes++;
      currentPoll.totalVotes++;
      
      if (students[socket.id]) {
        students[socket.id].hasAnswered = true;
      }

      // Update DB (async, don't block)
      Poll.findById(pollId).then(poll => {
        if (poll) {
            poll.options[optionIndex].votes++;
            poll.save();
        }
      });

      // Notify everyone of update
      io.emit('updateResults', currentPoll);
      
      // Notify teacher of student status update
      if (teacherSocketId) {
        io.to(teacherSocketId).emit('updateStudentList', Object.values(students));
      }

      // Check if all students answered
      const allAnswered = Object.values(students).every(s => s.hasAnswered);
      if (allAnswered && teacherSocketId) {
        io.to(teacherSocketId).emit('allAnswered');
      }
    });

    socket.on('kickStudent', (studentSocketId) => {
      if (students[studentSocketId]) {
        io.to(studentSocketId).emit('kicked');
        delete students[studentSocketId];
        if (teacherSocketId) {
          io.to(teacherSocketId).emit('updateStudentList', Object.values(students));
        }
      }
    });

    socket.on('chatMessage', (message) => {
      io.emit('chatMessage', message);
    });

    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
      if (socket.id === teacherSocketId) {
        teacherSocketId = null;
      } else if (students[socket.id]) {
        delete students[socket.id];
        if (teacherSocketId) {
          io.to(teacherSocketId).emit('updateStudentList', Object.values(students));
        }
      }
    });
  });
};
