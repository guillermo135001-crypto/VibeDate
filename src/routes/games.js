// /workspace/clean-vibedate/src/routes/games.js
const router = require('express').Router();
const Match = require('../models/Match');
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

const TRIVIA_QUESTIONS = [
  { question: "¿Cuál es tu género musical favorito?", options: ["Rock", "Pop", "Electronica", "Hip Hop"] },
  { question: "¿Cita ideal?", options: ["Café", "Aventura", "Cine", "Cena romántica"] }
];

router.post('/:matchId/start-game', auth, async (req, res) => {
  try {
    const match = await Match.findById(req.params.matchId);
    if (!match) return res.status(404).json({ error: 'Match no encontrado' });

    match.activeGame = { gameType: 'TRIVIA', questionIndex: 0, scores: { user1: 0, user2: 0 } };
    await match.save();
    res.json({ success: true, activeGame: match.activeGame, currentQuestion: TRIVIA_QUESTIONS[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
