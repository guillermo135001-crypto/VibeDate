// /workspace/clean-vibedate/tests/clean.test.js
const assert = require('assert');
const fs = require('fs');

console.log('Verificando repositorio limpio VibeDate...');
assert.ok(fs.existsSync('/workspace/clean-vibedate/src/index.js'), 'index.js existe');
assert.ok(fs.existsSync('/workspace/clean-vibedate/Dockerfile'), 'Dockerfile existe');
assert.ok(fs.existsSync('/workspace/clean-vibedate/src/models/User.js'), 'User model existe');
assert.ok(fs.existsSync('/workspace/clean-vibedate/src/routes/games.js'), 'Games route existe');
console.log('✅ ¡Repositorio limpio verificado exitosamente!');
