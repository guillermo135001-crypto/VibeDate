// /workspace/clean-vibedate/src/models/Match.js
const mongoose = require('mongoose');

const matchSchema = new mongoose.Schema({
  users: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  lastMessage: { type: String, default: '' },
  
  activeGame: {
    gameType: { type: String, enum: ['TRIVIA', 'WOULD_YOU_RATHER', 'NONE'], default: 'NONE' },
    questionIndex: { type: Number, default: 0 },
    scores: {
      user1: { type: Number, default: 0 },
      user2: { type: Number, default: 0 }
    }
  },

  updatedAt: { type: Date, default: Date.now },
  createdAt: { type: Date, default: Date.now }
});

matchSchema.index({ users: 1 });

module.exports = mongoose.model('Match', matchSchema);
