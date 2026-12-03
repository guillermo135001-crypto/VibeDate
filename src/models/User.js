// /workspace/clean-vibedate/src/models/User.js
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  bio: { type: String, default: '' },
  age: { type: Number, required: true },
  gender: { type: String, enum: ['male', 'female', 'other'], required: true },
  interestedIn: { type: [String], default: ['male', 'female', 'other'] },
  
  educationOrCareer: { type: String, default: '' },
  favoriteMusic: { type: [String], default: [] },
  instagramFeed: [{
    imageUrl: { type: String },
    caption: { type: String },
    createdAt: { type: Date, default: Date.now }
  }],
  photos: { type: [String], default: [] },
  
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], default: [0, 0] }
  },
  
  isPremium: { type: Boolean, default: true },
  passportLocation: {
    city: { type: String, default: '' },
    coordinates: { type: [Number], default: [] }
  },

  jumioStatus: { type: String, enum: ['PENDING', 'APPROVED', 'DENIED', 'NOT_STARTED'], default: 'NOT_STARTED' },
  jumioTransactionId: { type: String, default: null },
  isVerified: { type: Boolean, default: false },
  fcmToken: { type: String, default: null },
  
  createdAt: { type: Date, default: Date.now }
});

userSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('User', userSchema);
