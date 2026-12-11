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
    ataqueBarbaros4: { id: 'ataqueBarbaros4', family: 'ataquebarbaros' },
    mercaderesBarbaros4: { id: 'mercaderesBarbaros4', family: 'mercaderes', noLongestRoad: true },
    barbarosMercaderes4: { id: 'barbarosMercaderes4', family: 'tb_barbaros_mercaderes', tbCombo: true, noLongestRoad: true, noLargestArmy: true },
    riosRumbo4: { id: 'riosRumbo4', family: 'nav_rios_rumbo', seafarers: true, seafarersTb: true },
    mbRumbo4: { id: 'mbRumbo4', family: 'nav_mb_rumbo', seafarers: true, seafarersTb: true, noLongestRoad: true },
    epFull4: { id: 'epFull4', family: 'ep_full', explorersPirates: true }
  },
  FAMILIES: [
    { id: 'clasico', expansion: 'clasico' },
    { id: 'islas', expansion: 'navegantes' },
    { id: 'pescadores', expansion: 'barbaros' },
    { id: 'ataquebarbaros', expansion: 'barbaros' },
    { id: 'mercaderes', expansion: 'barbaros' },
    { id: 'tb_barbaros_mercaderes', expansion: 'barbaros' },
    { id: 'nav_rios_rumbo', expansion: 'navegantes', tbGroup: 'rios' },
    { id: 'nav_mb_rumbo', expansion: 'navegantes', tbGroup: 'mercaderes' },
    { id: 'ep_full', expansion: 'exploradores' }
  ]
};
vm.createContext(sandbox);
vm.runInContext('function getAvailableExpansions(boardId) {' + funcBody + '}', sandbox);

const seisIslasExp = sandbox.getAvailableExpansions('seisIslas');
console.log('Seis Islas expansions:', seisIslasExp);
if (JSON.stringify(seisIslasExp) !== JSON.stringify(['Navegantes', 'Ciudades y Caballeros + Navegantes', 'Navegantes + Mercaderes y Bárbaros', 'Personalizado'])) {
  throw new Error('Seis Islas expansions mismatch!');
}

for (const navTbId of ['riosRumbo4', 'mbRumbo4']) {
  const navTbExp = sandbox.getAvailableExpansions(navTbId);
  console.log(`${navTbId} expansions:`, navTbExp);
  if (JSON.stringify(navTbExp) !== JSON.stringify(['Navegantes + Mercaderes y Bárbaros', 'Personalizado'])) {
    throw new Error(`${navTbId} expansions mismatch!`);
  }
}

const baseExp = sandbox.getAvailableExpansions('base');
console.log('Base expansions:', baseExp);
if (JSON.stringify(baseExp) !== JSON.stringify(['Catán Estándar', 'Ciudades y Caballeros', 'Mercaderes y Bárbaros', 'Ciudades y Caballeros + Mercaderes y Bárbaros', 'Personalizado'])) {
  throw new Error('Base expansions mismatch!');
}

for (const tbId of ['pescadores4', 'ataqueBarbaros4', 'mercaderesBarbaros4']) {
  const tbExp = sandbox.getAvailableExpansions(tbId);
  console.log(`${tbId} expansions:`, tbExp);
  if (JSON.stringify(tbExp) !== JSON.stringify(['Mercaderes y Bárbaros', 'Ciudades y Caballeros + Mercaderes y Bárbaros', 'Catán Estándar', 'Personalizado'])) {
    throw new Error(`${tbId} expansions mismatch!`);
  }
}

const bmExp = sandbox.getAvailableExpansions('barbarosMercaderes4');
console.log('barbarosMercaderes4 expansions:', bmExp);
if (JSON.stringify(bmExp) !== JSON.stringify(['Mercaderes y Bárbaros', 'Personalizado'])) {
  throw new Error('barbarosMercaderes4 expansions mismatch!');
}

const epExp = sandbox.getAvailableExpansions('epFull4');
console.log('Explorers & Pirates expansions:', epExp);
if (JSON.stringify(epExp) !== JSON.stringify(['Exploradores y Piratas', 'Personalizado'])) {
  throw new Error('E&P expansions mismatch!');
}

// Test 2: Check COLUMNS definition and active columns th/td matching
const colMatch = jsCode.match(/const COLUMNS = \[([\s\S]*?)\n        \];/);
if (!colMatch) throw new Error('COLUMNS definition not found!');

function testColumns(isCyC, isNav, isOceania, useEA, useBV, usePC, isEP = false, noCampeador = false, noLongestRoad = false, noLargestArmy = false) {
  const ctx = {
    isCyC, isNav, isOceania, useEA, useBV, usePC, isEP, noCampeador, noLongestRoad, noLargestArmy,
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
  if (!isEP && !noLongestRoad) {
    if (!lrCol) throw new Error('Longest road column should be present');
    if (lrCol.type !== 'checkbox') throw new Error('Longest road column must be type checkbox');
  } else {
    if (lrCol) throw new Error('Longest road column should be omitted in E&P or noLongestRoad');
    if (isEP) {
      if (!activeCols.find(c => c.key === 'missionVp')) throw new Error('missionVp column missing in E&P');
      if (!activeCols.find(c => c.key === 'missionBonuses')) throw new Error('missionBonuses column missing in E&P');
    }
  }

  const campCol = activeCols.find(c => c.key === 'campeador');
  if (isCyC && !noCampeador) {
    if (!campCol) throw new Error('Campeador column should be present in C&K');
  } else if (campCol) {
    throw new Error('Campeador column should be omitted when !isCyC or noCampeador');
  }

  const laCol = activeCols.find(c => c.key === 'largestArmy');
  if (!isCyC && !isEP && !noLargestArmy) {
    if (!laCol) throw new Error('Largest army column should be present');
  } else if (laCol) {
    throw new Error('Largest army column should be omitted when isCyC || isEP || noLargestArmy');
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
console.log('Active columns (CyC + Ataque Bárbaros):', testColumns(true, false, false, false, false, false, false, true, false));
console.log('Active columns (CyC + Mercaderes):', testColumns(true, false, false, false, false, false, false, false, true));
console.log('Active columns (M&B Ataque Bárbaro + Mercaderes):', testColumns(false, false, false, false, false, false, false, false, true, true));
console.log('Active columns (Exploradores y Piratas):', testColumns(false, false, false, false, false, false, true));

console.log('✅ ALL TESTS PASSED! Columns, inputs, and expansion rules are verified.');
