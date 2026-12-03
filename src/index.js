// src/index.js
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' }
});

app.use(cors());
app.use(express.json());

// Ruta de prueba
app.get('/', (req, res) => {
  res.json({ message: 'Tinder Free Premium API is running 🚀' });
});

// Importar Rutas
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/swipes', require('./routes/swipes'));
app.use('/api/matches', require('./routes/matches'));
app.use('/api/webhooks', require('./routes/webhooks')); // Webhook endpoint para Jumio
app.use('/api/devices', require('./routes/devices')); // Registro de tokens FCM para push notifications

// Socket.io para chat en tiempo real
io.on('connection', (socket) => {
  console.log('Usuario conectado:', socket.id);

  socket.on('join_chat', (matchId) => {
    socket.join(matchId);
    console.log(`Usuario se unió al chat: ${matchId}`);
  });

  socket.on('send_message', (data) => {
    // data: { matchId, senderId, text }
    io.to(data.matchId).emit('receive_message', data);
  });

  socket.on('disconnect', () => {
    console.log('Usuario desconectado:', socket.id);
  });
});

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/tinder-free';

mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('Conectado a MongoDB 📦');
    server.listen(PORT, () => {
      console.log(`Servidor corriendo en puerto ${PORT} 🎧`);
    });
  })
  .catch((err) => {
    console.error('Error conectando a MongoDB:', err);
  });
