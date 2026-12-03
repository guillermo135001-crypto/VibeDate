// src/services/notifications.js
const admin = require('firebase-admin');

// Inicializar Firebase Admin SDK (requiere archivo de credenciales de Firebase en producción)
// serviceAccount = require('../config/firebase-service-account.json');
// admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });

/**
 * Envía una notificación push mediante Firebase Cloud Messaging (FCM)
 * @param {string} fcmToken - Token FCM del dispositivo receptor
 * @param {string} title - Título de la notificación
 * @param {string} body - Cuerpo del mensaje
 * @param {Object} data - Datos adicionales (ej. matchId, senderId)
 */
const sendPushNotification = async (fcmToken, title, body, data = {}) => {
  if (!fcmToken) {
    console.log('No FCM token provided for user');
    return { success: false, error: 'Missing FCM token' };
  }

  const message = {
    token: fcmToken,
    notification: {
      title,
      body
    },
    data: {
      ...data,
      click_action: 'FLUTTER_NOTIFICATION_CLICK' // o equivalente en React Native
    },
    android: {
      priority: 'high',
      notification: {
        sound: 'default',
        channelId: 'tinder_matches_channel'
      }
    },
    apns: {
      payload: {
        aps: {
          sound: 'default',
          badge: 1
        }
      }
    }
  };

  try {
    // En producción con firebase-admin configurado:
    // const response = await admin.messaging().send(message);
    // console.log('Notificación push enviada con éxito:', response);
    // return { success: true, response };

    console.log(`[SIMULACIÓN FCM] Notificación enviada a token ${fcmToken.substring(0, 10)}... | Título: "${title}" | Cuerpo: "${body}"`);
    return { success: true, simulated: true };
  } catch (error) {
    console.error('Error enviando notificación push:', error);
    return { success: false, error: error.message };
  }
};

module.exports = { sendPushNotification };
