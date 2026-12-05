const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { performance } = require('perf_hooks');

const ROOT = path.resolve(__dirname, '..');
const code = fs.readFileSync(path.join(ROOT, 'main_monolith_v5.1.js'), 'utf8');

const sandbox = {
  console,
  Set,
  Map,
  Math,
  JSON,
  Object,
  Array,
  performance,
  document: {
    getElementById: () => ({ addEventListener: () => {} }),
    querySelectorAll: () => []
  },
  window: {
    location: { search: '' }
  }
};
sandbox.globalThis = sandbox;
vm.createContext(sandbox);

let modified = code.replace('const BOARD_TEMPLATES =', 'globalThis.BOARD_TEMPLATES =');
modified = modified.replace('function generateBoard(', 'globalThis.generateBoard = function(');
modified = modified.replace('function validateTemplates(', 'globalThis.validateTemplates = function(');

const initIdx = modified.indexOf('(async function init() {');
if (initIdx === -1) {
  throw new Error('No se encontró el bloque init() en main_monolith_v5.1.js');
}
vm.runInContext(modified.slice(0, initIdx), sandbox);

// 1. Validación estática de plantillas
const templates = Object.keys(sandbox.BOARD_TEMPLATES);
const problems = sandbox.validateTemplates();
const approxCount = templates.filter(k => sandbox.BOARD_TEMPLATES[k].approximate).length;
const warnCount = templates.filter(k => sandbox.BOARD_TEMPLATES[k].dataWarning).length;

console.log(`--- VALIDACIÓN DE PLANTILLAS (${templates.length} plantillas) ---`);
console.log(`Problemas: ${problems.length} | approximate: ${approxCount} | dataWarning: ${warnCount}`);
if (problems.length > 0) {
  console.error('❌ Errores detectados por validateTemplates():');
  problems.forEach(p => console.error('  -', JSON.stringify(p)));
  process.exit(1);
}

// 2. Selftest de generación (5 iteraciones por plantilla)
console.log(`--- SELFTEST DE GENERACIÓN (${templates.length} plantillas × 5 semillas) ---`);
const results = [];
let totalFails = 0;
let totalPortDeficits = 0;

for (const id of templates) {
  let successes = 0;
  let fails = 0;
  let portDeficit = 0;
  let totalTime = 0;
  for (let i = 0; i < 5; i++) {
    const t0 = performance.now();
    try {
      const b = sandbox.generateBoard(id, { pipBalance: true }, 'TEST-' + i);
      if (b) {
        successes++;
        const expected = Object.values(b.template.ports).reduce((a, c) => a + c, 0);
        if (b.ports.length < expected) portDeficit++;
      } else {
        fails++;
      }
    } catch (e) {
      fails++;
    }
    totalTime += (performance.now() - t0);
  }
  totalFails += fails;
  totalPortDeficits += portDeficit;
  results.push({ id, successes, fails, port_deficit: portDeficit, avg_ms: (totalTime / 5).toFixed(1) });
}

console.table(results);

if (totalFails > 0 || totalPortDeficits > 0) {
  console.error(`❌ Selftest falló: ${totalFails} fallos de generación, ${totalPortDeficits} déficits de puertos.`);
  process.exit(1);
}

console.log(`✅ Selftest OK: ${templates.length} plantillas verificadas, 0 fallos, 0 déficits de puertos.`);
