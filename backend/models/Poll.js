const mongoose = require('mongoose');

const pollSchema = new mongoose.Schema({
  question: {
    type: String,
    required: true,
  },
  options: [{
    text: String,
    votes: {
      type: Number,
      default: 0
    }
  }],
  correctOptionIndex: {
    type: Number,
    default: -1 // -1 if no correct answer specified
  },
  timer: {
    type: Number,
    default: 60
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  isActive: {
    type: Boolean,
    default: true
  }
});

module.exports = mongoose.model('Poll', pollSchema);
