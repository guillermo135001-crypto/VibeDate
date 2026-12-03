// src/routes/swipes.js
const router = require('express').Router();
const Swipe = require('../models/Swipe');
const Match = require('../models/Match');
const User = require('../models/User'); // Importado para buscar token FCM
const jwt = require('jsonwebtoken');
const { sendPushNotification } = require('../services/notifications'); // Servicio de notificaciones push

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

// Dar Swipe (Like, Pass, Superlike) con Likes Ilimitados
router.post('/', auth, async (req, res) => {
  try {
    const { targetUserId, action } = req.body; // action: 'like', 'pass', 'superlike'
    const userId = req.user.userId;

    if (userId === targetUserId) {
      return res.status(400).json({ error: 'No puedes hacer swipe a ti mismo' });
    }

    // Registrar o actualizar swipe
    let swipe = await Swipe.findOne({ userId, targetUserId });
    if (swipe) {
      swipe.action = action;
      await swipe.save();
    } else {
      swipe = new Swipe({ userId, targetUserId, action });
      await swipe.save();
    }

    let isMatch = false;

    // Si es Like o Superlike, comprobar si el otro usuario también te dio like
    if (action === 'like' || action === 'superlike') {
      const reciprocalSwipe = await Swipe.findOne({
        userId: targetUserId,
        targetUserId: userId,
        action: { $in: ['like', 'superlike'] }
      });

      if (reciprocalSwipe) {
        // ¡Tenemos un Match!
        isMatch = true;
        const existingMatch = await Match.findOne({
          users: { $all: [userId, targetUserId] }
        });

        if (!existingMatch) {
          const newMatch = new Match({
            users: [userId, targetUserId]
          });
          await newMatch.save();

          // Enviar notificación push de Match a ambos usuarios (o al targetUserId)
          const targetUser = await User.findById(targetUserId);
          const currentUser = await User.findById(userId);

          if (targetUser && targetUser.fcmToken) {
            await sendPushNotification(
              targetUser.fcmToken,
              '¡Nuevo Match! 💖',
              `¡Hiciste match con ${currentUser.name}! Envía un mensaje ahora.`,
              { type: 'MATCH', matchId: newMatch._id.toString() }
            );
          }
        }
      }
    }

    res.json({ success: true, action, isMatch });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Deshacer Swipe (Rewind gratuito ilimitado)
router.post('/rewind', auth, async (req, res) => {
  try {
    const userId = req.user.userId;
    // Encontrar el último swipe del usuario
    const lastSwipe = await Swipe.findOne({ userId }).sort({ createdAt: -1 });
    
    if (!lastSwipe) {
      return res.status(404).json({ error: 'No hay swipes recientes para deshacer' });
    }

    const targetUserId = lastSwipe.targetUserId;
    await Swipe.deleteOne({ _id: lastSwipe._id });

    // Si había un match creado por este swipe, eliminarlo también
    await Match.deleteOne({
      users: { $all: [userId, targetUserId] }
    });

    res.json({ success: true, message: 'Swipe rehecho con éxito (Rewind gratuito)', targetUserId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
