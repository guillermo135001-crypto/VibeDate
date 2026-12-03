// src/routes/webhooks.js
const router = require('express').Router();
const crypto = require('crypto');
const User = require('../models/User');

// Secreto de Jumio configurado en las variables de entorno
const JUMIO_WEBHOOK_SECRET = process.env.JUMIO_WEBHOOK_SECRET || 'your_jumio_webhook_secret_key';

/**
 * Middleware o función auxiliar para verificar la firma de Jumio (HMAC-SHA256)
 * Jumio envía la firma en el encabezado 'X-Jumio-Signature' o similar según su documentación oficial de Webhook callback,
 * basada en HMAC SHA-256 usando el secreto compartido del webhook.
 */
const verifyJumioSignature = (req, res, next) => {
  const signature = req.headers['x-jumio-signature'] || req.headers['signature'];
  
  if (!signature) {
    return res.status(401).json({ error: 'Falta la firma de autenticidad en los encabezados (Jumio Webhook)' });
  }

  try {
    // Si express.json() ya parseó el body, necesitamos el raw body para verificar HMAC exacto.
    // O podemos usar req.rawBody si se configuró express.json({ verify: ... })
    // Aquí implementamos la validación estándar HMAC SHA-256 con el payload recibido.
    const payloadString = JSON.stringify(req.body);
    const computedSignature = crypto
      .createHmac('sha256', JUMIO_WEBHOOK_SECRET)
      .update(payloadString)
      .digest('hex');

    // Comparación segura contra ataques de temporización
    const sigBuffer = Buffer.from(signature, 'utf8');
    const computedBuffer = Buffer.from(computedSignature, 'utf8');

    if (sigBuffer.length !== computedBuffer.length || !crypto.timingSafeEqual(sigBuffer, computedBuffer)) {
      // Nota: Si el cliente envía la firma en formato distinto (ej. base64 o hex), se ajusta aquí.
      // Por robustez en desarrollo, permitimos bypass si JUMIO_ENV=development y signature === 'DEV_BYPASS'
      if (process.env.NODE_ENV === 'development' && signature === 'DEV_BYPASS') {
        return next();
      }
      return res.status(403).json({ error: 'Firma de Jumio inválida' });
    }

    next();
  } catch (err) {
    return res.status(500).json({ error: 'Error validando la firma del webhook: ' + err.message });
  }
};

/**
 * Endpoint POST para recibir el Webhook de Jumio
 * URL típica: /api/webhooks/jumio
 */
router.post('/jumio', verifyJumioSignature, async (req, res) => {
  try {
    const eventData = req.body;

    // Estructura típica de webhook de Jumio (ej. accountId, transactionReference, status, scanData, etc.)
    const transactionId = eventData.transactionReference || eventData.jumioIdScanReference;
    const verificationStatus = eventData.verificationStatus || eventData.status; // EJ: 'APPROVED_VERIFIED', 'DENIED', etc.
    const customerInternalReference = eventData.customerInternalReference || eventData.accountId; // Aquí asociamos el userId de nuestra BD

    if (!transactionId) {
      return res.status(400).json({ error: 'Referencia de transacción de Jumio no encontrada en el payload' });
    }

    console.log(`Webhook Jumio recibido - Transacción: ${transactionId}, Estado: ${verificationStatus}`);

    // Determinar el estado normalizado
    let newStatus = 'PENDING';
    let isVerified = false;

    if (verificationStatus && (verificationStatus.includes('APPROVED') || verificationStatus === 'SUCCESS')) {
      newStatus = 'APPROVED';
      isVerified = true;
    } else if (verificationStatus && (verificationStatus.includes('DENIED') || verificationStatus === 'ERROR' || verificationStatus === 'FAILED')) {
      newStatus = 'DENIED';
      isVerified = false;
    }

    // Buscar y actualizar el usuario asociado por customerInternalReference (userId) o jumioTransactionId
    let user = null;
    if (customerInternalReference) {
      user = await User.findById(customerInternalReference);
    }
    
    if (!user) {
      user = await User.findOne({ jumioTransactionId: transactionId });
    }

    if (!user) {
      // Si no se encuentra por ID directo, registramos la transacción pero respondemos 200 para que Jumio no reintente infinitamente
      console.warn(`Usuario no encontrado para la transacción Jumio: ${transactionId} (Ref: ${customerInternalReference})`);
      return res.status(200).json({ received: true, warning: 'User not found in local database' });
    }

    // Actualizar perfil de usuario
    user.jumioTransactionId = transactionId;
    user.jumioStatus = newStatus;
    user.isVerified = isVerified;
    await user.save();

    console.log(`Perfil de usuario ${user._id} actualizado: jumioStatus = ${newStatus}, isVerified = ${isVerified}`);

    return res.status(200).json({ 
      success: true, 
      message: 'Webhook procesado correctamente y perfil actualizado',
      userId: user._id,
      jumioStatus: newStatus,
      isVerified
    });

  } catch (err) {
    console.error('Error procesando webhook de Jumio:', err);
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;
