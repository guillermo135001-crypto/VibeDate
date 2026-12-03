// /workspace/clean-vibedate/src/index.js
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'VibeDate API is running 🎵🎮🚀' });
});

app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/games', require('./routes/games'));
app.use('/api/webhooks', require('./routes/webhooks'));

io.on('connection', (socket) => {
  console.log('Usuario conectado en tiempo real:', socket.id);
  socket.on('join_match', (matchId) => socket.join(matchId));
  socket.on('send_message', (data) => io.to(data.matchId).emit('receive_message', data));
  socket.on('disconnect', () => console.log('Usuario desconectado:', socket.id));
});

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/vibedate';

mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('Conectado a MongoDB (VibeDate) 📦');
    server.listen(PORT, () => console.log(`Servidor VibeDate en puerto ${PORT} 🎧`));
  })
  .catch(err => console.error('Error conectando a MongoDB:', err));
