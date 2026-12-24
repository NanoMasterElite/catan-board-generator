#!/usr/bin/env node
/**
 * Ejecuta todas las verificaciones del proyecto en orden (8 suites):
 *   1. Sincronización del bundle y SW (scripts/build.js --check)
 *   2. Determinismo, semillas compartibles y snapshots (tests/determinism.test.js)
 *   3. Edición manual, validación en vivo y Deshacer/Rehacer (tests/edit.test.js)
 *   4. Persistencia, migraciones, fallos inyectados y presupuesto del solver (tests/persistence.test.js)
 *   5. Sincronización Local-First V7, 2 dispositivos y reglas Firestore (tests/sync.test.js)
 *   6. Validación de plantillas y selftest de los 76 escenarios (tests/selftest.js)
 *   7. Reglas de expansiones y columnas de estadísticas (tests/columns.test.js)
 *   8. E2E en navegador real en modo estricto (tests/browser.e2e.js --strict)
 */
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const allowSkipE2e = process.argv.includes('--allow-skip-e2e');

const STEPS = [
  { label: 'Bundle sincronizado (build --check)', script: path.join(ROOT, 'scripts', 'build.js'), args: ['--check'] },
  { label: 'Determinismo, semillas compartibles y snapshots', script: path.join(ROOT, 'tests', 'determinism.test.js'), args: [] },
  { label: 'Edición manual, validación en vivo y Deshacer/Rehacer', script: path.join(ROOT, 'tests', 'edit.test.js'), args: [] },
  { label: 'Persistencia, migraciones, fallos inyectados y presupuesto del solver', script: path.join(ROOT, 'tests', 'persistence.test.js'), args: [] },
  { label: 'Sincronización Local-First V7 (2 dispositivos, offline, merge y reglas)', script: path.join(ROOT, 'tests', 'sync.test.js'), args: [] },
  { label: 'Validación de plantillas y selftest (76 escenarios)', script: path.join(ROOT, 'tests', 'selftest.js'), args: [] },
  { label: 'Columnas y reglas de expansiones', script: path.join(ROOT, 'tests', 'columns.test.js'), args: [] },
  { label: 'E2E en navegador real (escritorio + móvil)', script: path.join(ROOT, 'tests', 'browser.e2e.js'), args: allowSkipE2e ? [] : ['--strict'] }
];

for (const step of STEPS) {
  console.log(`\n============================================================`);
  console.log(`▶ ${step.label}`);
  console.log(`============================================================`);
  execFileSync(process.execPath, [step.script, ...step.args], { cwd: ROOT, stdio: 'inherit' });
}

console.log('\n✅ TODAS LAS VERIFICACIONES PASARON CORRECTAMENTE.');
