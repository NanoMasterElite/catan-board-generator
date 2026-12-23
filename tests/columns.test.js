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

function testColumns(isCyC, isNav, isOceania, useEA, useBV, usePC, isEP = false, noCampeador = false, noLongestRoad = false, noLargestArmy = false, opts = {}) {
  const {
    showExtraVp = false,
    extraVpMin = 0,
    hasEpMissions = isEP,
    maxEpMissionVp = 9,
    maxEpMissionBonuses = 3
  } = opts;
  const ctx = {
    isCyC, isNav, isOceania, useEA, useBV, usePC, isEP, noCampeador, noLongestRoad, noLargestArmy,
    showExtraVp, extraVpMin, extraVpLabel: extraVpMin < 0 ? 'colExtraVp' : 'colExtraVpPos', extraVpTitle: 'title',
    hasEpMissions, maxEpMissionVp, maxEpMissionBonuses,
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

  const settCol = activeCols.find(c => c.key === 'settlements');
  if (!settCol || settCol.max !== 5) throw new Error('settlements column must enforce max: 5');

  const cityCol = activeCols.find(c => c.key === 'cities');
  if (!cityCol || cityCol.max !== 4) throw new Error('cities column must enforce max: 4');

  const extraCol = activeCols.find(c => c.key === 'extraVp');
  if (showExtraVp !== !!extraCol) throw new Error(`extraVp visibility mismatch: expected ${showExtraVp}, got ${!!extraCol}`);
  if (extraCol && extraCol.min !== extraVpMin) throw new Error(`extraVp min mismatch: expected ${extraVpMin}, got ${extraCol.min}`);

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
    if (isEP && hasEpMissions) {
      const mvpCol = activeCols.find(c => c.key === 'missionVp');
      const mbCol = activeCols.find(c => c.key === 'missionBonuses');
      if (!mvpCol || mvpCol.max !== maxEpMissionVp) throw new Error('missionVp column/max mismatch in E&P');
      if (!mbCol || mbCol.max !== maxEpMissionBonuses) throw new Error('missionBonuses column/max mismatch in E&P');
    } else if (isEP && !hasEpMissions) {
      if (activeCols.find(c => c.key === 'missionVp')) throw new Error('missionVp must be omitted in epLandHo4');
      if (activeCols.find(c => c.key === 'missionBonuses')) throw new Error('missionBonuses must be omitted in epLandHo4');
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
console.log('Active columns (CyC + Ataque Bárbaros):', testColumns(true, false, false, false, false, false, false, true, false, true, { showExtraVp: true, extraVpMin: 0 }));
console.log('Active columns (CyC + Mercaderes):', testColumns(true, false, false, false, false, false, false, false, true, false, { showExtraVp: true, extraVpMin: 0 }));
console.log('Active columns (Ríos de Catán):', testColumns(false, false, false, false, false, false, false, false, false, false, { showExtraVp: true, extraVpMin: -2 }));
console.log('Active columns (M&B Ataque Bárbaro + Mercaderes):', testColumns(false, false, false, false, false, false, false, false, true, true, { showExtraVp: true, extraVpMin: 0 }));
console.log('Active columns (Exploradores y Piratas - Tierra a la Vista):', testColumns(false, false, false, false, false, false, true, false, true, true, { hasEpMissions: false }));
console.log('Active columns (Exploradores y Piratas - Completo):', testColumns(false, false, false, false, false, false, true, false, true, true, { hasEpMissions: true, maxEpMissionVp: 9, maxEpMissionBonuses: 3 }));

// Test 3: Verificar getScenarioScoringContext en escenarios críticos
const scCtx = vm.createContext({
  console, Set, Map, Math, JSON, Object, Array, URLSearchParams,
  setTimeout: () => 0, clearTimeout: () => {},
  window: { location: { protocol: 'file:', hostname: '', search: '', hash: '' }, addEventListener: () => {} },
  document: { getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], addEventListener: () => {}, documentElement: { style: {} }, body: { classList: { toggle: () => {} } } },
  navigator: {}, localStorage: { getItem: () => null, setItem: () => {} }
});
vm.runInContext(jsCode.replace(/\(async function init\(\)[\s\S]*$/, ''), scCtx);

const assert = require('assert');
// Catán Base: sin extraVp, inicio (2, 0)
let sc = scCtx.getScenarioScoringContext('base', 'Catán Estándar');
assert.strictEqual(sc.hasSpecialScenarioVp, false, 'Base no debe mostrar extraVp');
assert.strictEqual(sc.defaultSettlements, 2);
assert.strictEqual(sc.defaultCities, 0);

// Ríos de Catán: extraVp con negativos (-2)
sc = scCtx.getScenarioScoringContext('riosCatan4', 'Mercaderes y Bárbaros');
assert.strictEqual(sc.hasSpecialScenarioVp, true);
assert.strictEqual(sc.allowNegativeExtraVp, true);

// Ríos + Ataque Bárbaro: extraVp solo positivos (Pobre Colono no resta), inicio (1, 1), sin Gran Ejército
sc = scCtx.getScenarioScoringContext('riosBarbaros4', 'Mercaderes y Bárbaros');
assert.strictEqual(sc.hasSpecialScenarioVp, true);
assert.strictEqual(sc.allowNegativeExtraVp, false);
assert.strictEqual(sc.startsWithCity, true);
assert.strictEqual(sc.noLargestArmy, true);

// Telas para Catán: inicio (3, 0), sin Gran Ruta, extraVp solo positivos
sc = scCtx.getScenarioScoringContext('telasCatan4', 'Navegantes');
assert.strictEqual(sc.defaultSettlements, 3);
assert.strictEqual(sc.defaultCities, 0);
assert.strictEqual(sc.noLongestRoad, true);
assert.strictEqual(sc.hasSpecialScenarioVp, true);
assert.strictEqual(sc.allowNegativeExtraVp, false);

// Islas Piratas: sin Gran Ruta ni Gran Ejército, sin extraVp
sc = scCtx.getScenarioScoringContext('islasPiratas4', 'Navegantes');
assert.strictEqual(sc.noLongestRoad, true);
assert.strictEqual(sc.noLargestArmy, true);
assert.strictEqual(sc.hasSpecialScenarioVp, false);

// Maravillas: sin extraVp (+1 isla ya va en Islas Foráneas)
sc = scCtx.getScenarioScoringContext('maravillas4', 'Navegantes');
assert.strictEqual(sc.hasSpecialScenarioVp, false);

// Combos Navegantes + Ataque Bárbaro: sin Gran Ejército, inicio (1, 1)
sc = scCtx.getScenarioScoringContext('barbarosRumbo4', 'Navegantes + Mercaderes y Bárbaros');
assert.strictEqual(sc.noLargestArmy, true);
assert.strictEqual(sc.startsWithCity, true);

// E&P Tierra a la Vista: 0 misiones
sc = scCtx.getScenarioScoringContext('epLandHo4', 'Exploradores y Piratas');
assert.strictEqual(sc.epMissionCount, 0);
assert.strictEqual(sc.hasSpecialScenarioVp, false);

// E&P Guaridas Piratas: 1 misión (max 3 PV / 1 bono)
sc = scCtx.getScenarioScoringContext('epPirateLairs4', 'Exploradores y Piratas');
assert.strictEqual(sc.epMissionCount, 1);
assert.strictEqual(sc.maxEpMissionVp, 3);
assert.strictEqual(sc.maxEpMissionBonuses, 1);

console.log('✅ ALL TESTS PASSED! Columns, inputs, scenario contexts, and expansion rules are verified.');
