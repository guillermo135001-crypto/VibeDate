// src/routes/matches.js (agregando notificación de mensajes nuevos)
const router = require('express').Router();
const Match = require('../models/Match');
const Message = require('../models/Message');
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { sendPushNotification } = require('../services/notifications');

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretkey_tinder_free';

const auth = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'Acceso denegado' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch (err) {
    res.status(400).json({ error: 'Token inválido' });
  }
};

// Obtener todos los matches del usuario
router.get('/', auth, async (req, res) => {
  try {
    const matches = await Match.find({ users: req.user.userId })
      .populate('users', '-password')
      .sort({ updatedAt: -1 });

    const formattedMatches = matches.map(match => {
      const otherUser = match.users.find(u => u._id.toString() !== req.user.userId);
      return {
        matchId: match._id,
        user: otherUser,
        lastMessage: match.lastMessage,
        updatedAt: match.updatedAt
      };
    });

    res.json(formattedMatches);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Obtener mensajes de un match
router.get('/:matchId/messages', auth, async (req, res) => {
  try {
    const { matchId } = req.params;
    const messages = await Message.find({ matchId }).sort({ createdAt: 1 });
    res.json(messages);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Enviar mensaje en un match y disparar Push Notification
router.post('/:matchId/messages', auth, async (req, res) => {
  try {
    const { matchId } = req.params;
    const { text } = req.body;
    const senderId = req.user.userId;

    const message = new Message({ matchId, senderId, text });
    await message.save();

    await Match.findByIdAndUpdate(matchId, {
      lastMessage: text,
      updatedAt: Date.now()
    });

    // Encontrar el match para saber quién es el receptor
    const match = await Match.findById(matchId);
    if (match) {
      const receiverId = match.users.find(id => id.toString() !== senderId);
      const sender = await User.findById(senderId);
      const receiver = await User.findById(receiverId);

      if (receiver && receiver.fcmToken) {
        await sendPushNotification(
          receiver.fcmToken,
          `Nuevo mensaje de ${sender ? sender.name : 'Alguien'} 💬`,
          text,
          { type: 'CHAT_MESSAGE', matchId: matchId.toString() }
        );
      }
    }

    res.status(201).json(message);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
