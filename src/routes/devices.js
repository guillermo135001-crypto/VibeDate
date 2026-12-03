// src/routes/devices.js (Para registrar el token FCM del dispositivo del usuario)
const router = require('express').Router();
const User = require('../models/User');
const jwt = require('jsonwebtoken');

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

// Modelo User actualizado con campo fcmToken
// (Nota: agregaremos fcmToken al esquema si no existe)

router.post('/fcm-token', auth, async (req, res) => {
  try {
    const { fcmToken } = req.body;
    if (!fcmToken) return res.status(400).json({ error: 'FCM Token requerido' });

    await User.findByIdAndUpdate(req.user.userId, { fcmToken });
    res.json({ success: true, message: 'Token FCM registrado correctamente' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
