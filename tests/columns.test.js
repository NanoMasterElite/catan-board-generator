const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const jsCode = fs.readFileSync(path.join(ROOT, 'main_monolith_v6.js'), 'utf8');

// Test 1: getAvailableExpansions
const getAvailableExpMatch = jsCode.match(/function getAvailableExpansions\(boardId\) \{([\s\S]*?)\n      \}/);
if (!getAvailableExpMatch) throw new Error('getAvailableExpansions definition not found!');
const funcBody = getAvailableExpMatch[1];

const sandbox = {
  BOARD_TEMPLATES: {
    seisIslas: { id: 'seisIslas', family: 'islas', seafarers: true },
    base: { id: 'base', family: 'clasico' },
    pescadores4: { id: 'pescadores4', family: 'pescadores' },
    epFull4: { id: 'epFull4', family: 'ep_full', explorersPirates: true }
  },
  FAMILIES: [
    { id: 'clasico', expansion: 'clasico' },
    { id: 'islas', expansion: 'navegantes' },
    { id: 'pescadores', expansion: 'barbaros' },
    { id: 'ep_full', expansion: 'exploradores' }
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

const epExp = sandbox.getAvailableExpansions('epFull4');
console.log('Explorers & Pirates expansions:', epExp);
if (JSON.stringify(epExp) !== JSON.stringify(['Exploradores y Piratas', 'Personalizado'])) {
  throw new Error('E&P expansions mismatch!');
}

// Test 2: Check COLUMNS definition and active columns th/td matching
const colMatch = jsCode.match(/const COLUMNS = \[([\s\S]*?)\n        \];/);
if (!colMatch) throw new Error('COLUMNS definition not found!');

function testColumns(isCyC, isNav, isOceania, useEA, useBV, usePC, isEP = false) {
  const ctx = {
    isCyC, isNav, isOceania, useEA, useBV, usePC, isEP,
    defaultSettlements: (isCyC || isEP) ? 1 : 2,
    defaultCities: (isCyC || isEP) ? 1 : 0,
    maxKnights: 14, maxMonopolies: 2, maxInventions: 2, maxRoads: 2, maxVpDev: 5, maxDevCards: 25,
    escapeHtml: s => s,
    t: k => k,
    tColor: c => (c && c.name) || ''
  };
  vm.createContext(ctx);
  const COLUMNS = vm.runInContext('(() => { return [' + colMatch[1] + ']; })()', ctx);

  const activeCols = COLUMNS.filter(c => !c.when || c.when());

  const colorCol = activeCols.find(c => c.key === 'pieceColor');
  if (!colorCol) throw new Error('pieceColor column should always be present');

  const knightsCol = activeCols.find(c => c.key === 'knights');
  if (!isCyC && !isEP) {
    if (!knightsCol) throw new Error('Knights column should be present when !isCyC && !isEP');
    if (knightsCol.type !== 'number') throw new Error('Knights column must be type number');
  } else {
    if (knightsCol) throw new Error('Knights column should be omitted when isCyC || isEP');
  }

  const lrCol = activeCols.find(c => c.key === 'longestRoad');
  if (!isEP) {
    if (!lrCol) throw new Error('Longest road column should be present');
    if (lrCol.type !== 'checkbox') throw new Error('Longest road column must be type checkbox');
  } else {
    if (lrCol) throw new Error('Longest road column should be omitted in E&P');
    if (!activeCols.find(c => c.key === 'missionVp')) throw new Error('missionVp column missing in E&P');
    if (!activeCols.find(c => c.key === 'missionBonuses')) throw new Error('missionBonuses column missing in E&P');
  }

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
console.log('Active columns (Exploradores y Piratas):', testColumns(false, false, false, false, false, false, true));

console.log('✅ ALL TESTS PASSED! Columns, inputs, and expansion rules are verified.');
