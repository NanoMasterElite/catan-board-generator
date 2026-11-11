const fs = require('fs');
const path = require('path');
const vm = require('vm');

const jsCode = fs.readFileSync(path.join(__dirname, '../main_monolith_v5.1.js'), 'utf-8');

// Test 1: getAvailableExpansions
const getAvailableExpMatch = jsCode.match(/function getAvailableExpansions\(boardId\) \{([\s\S]*?)\n      \}/);
const funcBody = getAvailableExpMatch[1];

const sandbox = {
  BOARD_TEMPLATES: {
    seisIslas: { id: 'seisIslas', family: 'islas', seafarers: true },
    base: { id: 'base', family: 'clasico' },
    pescadores4: { id: 'pescadores4', family: 'pescadores' }
  },
  FAMILIES: [
    { id: 'clasico', expansion: 'clasico' },
    { id: 'islas', expansion: 'navegantes' },
    { id: 'pescadores', expansion: 'barbaros' }
  ]
};
vm.createContext(sandbox);
vm.runInContext('function getAvailableExpansions(boardId) {' + funcBody + '}', sandbox);

const seisIslasExp = sandbox.getAvailableExpansions('seisIslas');
console.log('Seis Islas expansions:', seisIslasExp);
if (JSON.stringify(seisIslasExp) !== JSON.stringify(['Navegantes', 'Ciudades y Caballeros + Navegantes', 'Personalizado'])) {
  throw new Error('Seis Islas expansions mismatch!');
}

const baseExp = sandbox.getAvailableExpansions('base');
console.log('Base expansions:', baseExp);
if (JSON.stringify(baseExp) !== JSON.stringify(['Catán Estándar', 'Ciudades y Caballeros', 'Mercaderes y Bárbaros', 'Personalizado'])) {
  throw new Error('Base expansions mismatch!');
}

// Test 2: Check COLUMNS definition and active columns th/td matching
const colMatch = jsCode.match(/const COLUMNS = \[([\s\S]*?)\n        \];/);
if (!colMatch) throw new Error('COLUMNS definition not found!');

function testColumns(isCyC, isNav, isOceania, useEA, useBV, usePC) {
  const ctx = {
    isCyC, isNav, isOceania, useEA, useBV, usePC,
    defaultSettlements: isCyC ? 1 : 2,
    defaultCities: isCyC ? 1 : 0,
    maxKnights: 14, maxMonopolies: 2, maxInventions: 2, maxRoads: 2, maxVpDev: 5, maxDevCards: 25,
    escapeHtml: s => s
  };
  vm.createContext(ctx);
  const COLUMNS = vm.runInContext('(() => { return [' + colMatch[1] + ']; })()', ctx);

  const activeCols = COLUMNS.filter(c => !c.when || c.when());

  // Check knights column
  const knightsCol = activeCols.find(c => c.key === 'knights');
  if (!isCyC) {
    if (!knightsCol) throw new Error('Knights column should be present when !isCyC');
    if (knightsCol.type !== 'number') throw new Error('Knights column must be type number');
  } else {
    if (knightsCol) throw new Error('Knights column should be omitted when isCyC');
  }

  // Check longest road column
  const lrCol = activeCols.find(c => c.key === 'longestRoad');
  if (!lrCol) throw new Error('Longest road column should be present');
  if (lrCol.type !== 'checkbox') throw new Error('Longest road column must be type checkbox');

  // Verify that optional columns only appear when their flags are true
  const eaCol = activeCols.find(c => c.key === 'entreAmigos');
  if (useEA !== !!eaCol) throw new Error(`entreAmigos mismatch: expected ${useEA}, got ${!!eaCol}`);

  const bvCol = activeCols.find(c => c.key === 'botaVieja');
  if (useBV !== !!bvCol) throw new Error(`botaVieja mismatch: expected ${useBV}, got ${!!bvCol}`);

  const pcCol = activeCols.find(c => c.key === 'portCaptain');
  if (usePC !== !!pcCol) throw new Error(`portCaptain mismatch: expected ${usePC}, got ${!!pcCol}`);

  return activeCols.length;
}

console.log('Active columns (Standard, all options OFF):', testColumns(false, false, false, false, false, false));
console.log('Active columns (Standard, all options ON):', testColumns(false, false, false, true, true, true));
console.log('Active columns (Navegantes, all options OFF):', testColumns(false, true, false, false, false, false));
console.log('Active columns (Navegantes, all options ON):', testColumns(false, true, false, true, true, true));
console.log('Active columns (Ciudades y Caballeros):', testColumns(true, false, false, false, false, false));
console.log('Active columns (CyC + Navegantes):', testColumns(true, true, false, false, false, false));

console.log('ALL TESTS PASSED! Columns, inputs, and expansion rules are verified.');
