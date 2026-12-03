// src/services/pushNotification.js
const admin = require('firebase-admin');

// Inicialización de Firebase Admin (opcional si se configura FCM)
let isFirebaseInitialized = false;

try {
  // Puedes proporcionar las credenciales mediante archivo JSON o variable de entorno
  // admin.initializeApp({ credential: admin.credential.cert(...) });
  isFirebaseInitialized = true;
} catch (e) {
  console.log('Firebase Admin no inicializado (modo simulación / desarrollo activo)');
}

/**
 * Envía una notificación push mediante Firebase Cloud Messaging (FCM)
 * @param {string} fcmToken - Token del dispositivo receptor
 * @param {string} title - Título de la notificación
 * @param {string} body - Cuerpo del mensaje
 * @param {object} data - Datos adicionales (ej. matchId, senderId)
 */
async function sendPushNotification(fcmToken, title, body, data = {}) {
  if (!fcmToken) return { success: false, error: 'FCM Token no proporcionado' };

  if (!isFirebaseInitialized) {
    console.log(`[SIMULACIÓN PUSH] A: ${fcmToken} | Título: "${title}" | Cuerpo: "${body}" | Data:`, data);
    return { success: true, simulated: true };
  }

  try {
    const message = {
      notification: { title, body },
      data: Object.fromEntries(Object.entries(data).map(([k, v]) => [k, String(v)])),
      token: fcmToken
    };

    const response = await admin.messaging().send(message);
    return { success: true, response };
  } catch (error) {
    console.error('Error enviando notificación push FCM:', error);
    return { success: false, error: error.message };
  }
}

module.exports = { sendPushNotification };
