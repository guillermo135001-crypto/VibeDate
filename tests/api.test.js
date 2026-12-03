// tests/api.test.js
const assert = require('assert');

console.log('Ejecutando pruebas estáticas de los modelos y rutas...');
assert.ok(require('../src/models/User'), 'Modelo User cargado correctamente');
assert.ok(require('../src/models/Swipe'), 'Modelo Swipe cargado correctamente');
assert.ok(require('../src/models/Match'), 'Modelo Match cargado correctamente');
assert.ok(require('../src/models/Message'), 'Modelo Message cargado correctamente');
assert.ok(require('../src/routes/auth'), 'Ruta Auth cargada correctamente');
assert.ok(require('../src/routes/users'), 'Ruta Users cargada correctamente');
assert.ok(require('../src/routes/swipes'), 'Ruta Swipes cargada correctamente');
assert.ok(require('../src/routes/matches'), 'Ruta Matches cargada correctamente');

console.log('✅ ¡Todas las pruebas de estructura del backend pasaron exitosamente!');
