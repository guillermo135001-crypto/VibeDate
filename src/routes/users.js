// src/routes/users.js (añadir endpoint para registrar FCM Token)
const router = require('express').Router();
const User = require('../models/User');
const Swipe = require('../models/Swipe');
const Match = require('../models/Match');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretkey_tinder_free';

const auth = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'Acceso denegado, token requerido' });
  try {
    const verified = jwt.verify(token, JWT_SECRET);
    req.user = verified;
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

// Registrar o actualizar FCM Token para Push Notifications
router.post('/fcm-token', auth, async (req, res) => {
  try {
    const { fcmToken } = req.body;
    if (!fcmToken) return res.status(400).json({ error: 'FCM token es requerido' });

    await User.findByIdAndUpdate(req.user.userId, { fcmToken });
    res.json({ success: true, message: 'FCM Token registrado correctamente' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/passport', auth, async (req, res) => {
  try {
    const { cityName, coordinates } = req.body;
    const user = await User.findById(req.user.userId);
    
    user.passportLocation = { city: cityName, coordinates };
    user.location = { type: 'Point', coordinates };
    await user.save();

    res.json({ message: 'Ubicación de Pasaporte actualizada con éxito', passportLocation: user.passportLocation });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/discover', auth, async (req, res) => {
  try {
    const currentUser = await User.findById(req.user.userId);
    const previousSwipes = await Swipe.find({ userId: currentUser._id });
    const swipedIds = previousSwipes.map(s => s.targetUserId);
    swipedIds.push(currentUser._id);

    const [lng, lat] = currentUser.location.coordinates;

    const users = await User.find({
      _id: { $nin: swipedIds },
      gender: { $in: currentUser.interestedIn },
      location: {
        $near: {
          $geometry: { type: 'Point', coordinates: [lng, lat] },
          $maxDistance: 100000
        }
      }
    }).select('-password').limit(20);

    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/likes-received', auth, async (req, res) => {
  try {
    const currentUserId = req.user.userId;
    const incomingSwipes = await Swipe.find({
      targetUserId: currentUserId,
      action: { $in: ['like', 'superlike'] }
    }).populate('userId', '-password');

    const mySwipes = await Swipe.find({ userId: currentUserId });
    const mySwipedIds = mySwipes.map(s => s.targetUserId.toString());
    const pendingLikes = incomingSwipes.filter(swipe => !mySwipedIds.includes(swipe.userId._id.toString()));

    res.json(pendingLikes.map(s => ({
      user: s.userId,
      action: s.action,
      createdAt: s.createdAt
    })));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
