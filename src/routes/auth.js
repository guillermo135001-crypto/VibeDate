// /workspace/clean-vibedate/src/routes/auth.js
const router = require('express').Router();
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'vibedate_secret_key';

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, age, gender, interestedIn, bio, educationOrCareer, favoriteMusic, photos, location } = req.body;
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ error: 'El correo ya está registrado' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({
      name, email, password: hashedPassword, age, gender,
      interestedIn: interestedIn || ['male', 'female', 'other'],
      bio: bio || '',
      educationOrCareer: educationOrCareer || '',
      favoriteMusic: favoriteMusic || [],
      photos: photos || [],
      location: location ? { type: 'Point', coordinates: location.coordinates } : { type: 'Point', coordinates: [0, 0] },
      isPremium: true
    });

    await user.save();
    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({ token, user: { id: user._id, name: user.name, email: user.email } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: 'Credenciales inválidas' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ error: 'Credenciales inválidas' });

    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: user._id, name: user.name, email: user.email } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
