const fs = require('fs');
const { performance } = require('perf_hooks');

const code = fs.readFileSync('main_monolith_v5.1.js', 'utf8');

// Prepare sandbox
const vm = require('vm');
const sandbox = {
  console: console,
  Set: Set,
  Map: Map,
  Math: Math,
  JSON: JSON,
  Object: Object,
  Array: Array,
  performance: performance,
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

// Execute up to before initialization
const subCode = modified.slice(0, modified.indexOf('(async function init() {'));
vm.runInContext(subCode, sandbox);

console.log('--- RUNNING NODE SELFTEST (5 iterations per template) ---');
const results = [];
const templates = Object.keys(sandbox.BOARD_TEMPLATES);
for (const id of templates) {
  let successes = 0, fails = 0, portDeficit = 0, totalTime = 0;
  for (let i = 0; i < 5; i++) {
    const t0 = performance.now();
    try {
      const b = sandbox.generateBoard(id, { pipBalance: true }, 'TEST-' + i);
      if (b) {
        successes++;
        const expected = Object.values(b.template.ports).reduce((a, c) => a + c, 0);
        if (b.ports.length < expected) portDeficit++;
      } else fails++;
    } catch (e) {
      fails++;
    }
    totalTime += (performance.now() - t0);
  }
  results.push({ id, successes, fails, port_deficit: portDeficit, avg_ms: (totalTime / 5).toFixed(1) });
}
console.table(results);
