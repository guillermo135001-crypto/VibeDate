// /workspace/clean-vibedate/src/routes/users.js
const router = require('express').Router();
const User = require('../models/User');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'vibedate_secret_key';

const auth = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'Token requerido' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch (err) {
    res.status(400).json({ error: 'Token inválido' });
  }
};

router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password');
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/discover', auth, async (req, res) => {
  try {
    const currentUser = await User.findById(req.user.userId);
    const [lng, lat] = currentUser.location.coordinates;

    const users = await User.find({
      _id: { $ne: currentUser._id },
      gender: { $in: currentUser.interestedIn },
      location: {
        $near: {
          $geometry: { type: 'Point', coordinates: [lng, lat] },
          $maxDistance: 100000
        }
      }
    }).select('-password').limit(20);

    const scored = users.map(u => {
      const commonMusic = u.favoriteMusic.filter(m => currentUser.favoriteMusic.includes(m));
      return { ...u.toObject(), musicAffinityScore: commonMusic.length, commonMusic };
    });

    scored.sort((a, b) => b.musicAffinityScore - a.musicAffinityScore);
    res.json(scored);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
