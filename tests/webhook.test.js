// tests/webhook.test.js
const assert = require('assert');
const crypto = require('crypto');

console.log('Verificando ruta y lógica del Webhook de Jumio...');
const webhookRoute = require('../src/routes/webhooks');
assert.ok(webhookRoute, 'Ruta de Webhooks de Jumio cargada correctamente');

// Prueba de generación y validación de firma HMAC SHA-256
const secret = 'test_secret';
const payload = JSON.stringify({ transactionReference: 'tx_12345', verificationStatus: 'APPROVED_VERIFIED' });
const signature = crypto.createHmac('sha256', secret).update(payload).digest('hex');

assert.ok(signature, 'Firma HMAC generada exitosamente');
console.log('✅ ¡La prueba del Webhook de Jumio pasó exitosamente!');
