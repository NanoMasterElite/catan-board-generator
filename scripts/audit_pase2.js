const fs = require('fs');

const code = fs.readFileSync('main_monolith_v5.1.js', 'utf8');

// Replace 'const BOARD_TEMPLATES =' with 'globalThis.BOARD_TEMPLATES ='
let modified = code.replace('const BOARD_TEMPLATES =', 'globalThis.BOARD_TEMPLATES =');
modified = modified.replace('function validateTemplates() {', 'globalThis.validateTemplates = function() {');
modified = modified.replace('function normalizeTemplate(t) {', 'globalThis.normalizeTemplate = function(t) {');

const vm = require('vm');
const sandbox = {
  console: console,
  Set: Set,
  Map: Map,
  Math: Math,
  JSON: JSON,
  Object: Object,
  Array: Array
};
sandbox.globalThis = sandbox;
vm.createContext(sandbox);

const subCode = modified.slice(0, modified.indexOf('const EXPANSIONS = ['));
vm.runInContext(subCode, sandbox);

const bt = sandbox.BOARD_TEMPLATES;
const keys = Object.keys(bt);
console.log('=== 1. TOTAL TEMPLATES ===');
console.log('Total templates:', keys.length);

console.log('\n=== 2. APPROXIMATE TEMPLATES ===');
const approx = keys.filter(k => bt[k].approximate);
console.log('Con approximate (' + approx.length + '):', approx);
approx.forEach(k => console.log('  -', k, ':', bt[k].approximate));

console.log('\n=== 3. DATAWARNING TEMPLATES ===');
const dataWarn = keys.filter(k => bt[k].dataWarning);
console.log('Con dataWarning (' + dataWarn.length + '):', dataWarn);
dataWarn.forEach(k => console.log('  -', k, ':', bt[k].dataWarning));

console.log('\n=== 4. VALIDATETEMPLATES EXECUTION ===');
const problems = sandbox.validateTemplates();
console.log('Problems detected by validateTemplates() (' + problems.length + '):');
problems.forEach(p => console.log('  -', JSON.stringify(p)));
