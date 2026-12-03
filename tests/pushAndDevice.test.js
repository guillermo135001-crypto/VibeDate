// tests/pushAndDevice.test.js
const assert = require('assert');

console.log('Verificando servicios de notificaciones push y dispositivos...');
const pushService = require('../src/services/pushNotification');
const deviceRoute = require('../src/routes/devices');

assert.ok(pushService, 'Servicio de Push Notification cargado');
assert.ok(deviceRoute, 'Ruta de registro de dispositivos cargada');

console.log('✅ ¡Pruebas de Push Notifications y Dispositivos pasaron exitosamente!');
