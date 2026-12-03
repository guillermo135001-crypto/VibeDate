// src/models/Swipe.js
const mongoose = require('mongoose');

const swipeSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  targetUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  action: { type: String, enum: ['like', 'pass', 'superlike'], required: true },
  createdAt: { type: Date, default: Date.now }
});

swipeSchema.index({ userId: 1, targetUserId: 1 }, { unique: true });

module.exports = mongoose.model('Swipe', swipeSchema);
