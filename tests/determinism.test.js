#!/usr/bin/env node
/**
 * Pruebas de determinismo (huellas de tablero), semillas autocontenidas y restauración de snapshots.
 *
 * Si alguna huella falla tras modificar plantillas o algoritmos del generador:
 *   1. Verifica si el cambio de salida es intencional.
 *   2. Sube GENERATOR_VERSION en src/config/constants.js.
 *   3. Actualiza EXPECTED_VERSION y los hashes en GOLDEN_CASES.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');
const assert = require('assert');
const { performance } = require('perf_hooks');

const ROOT = path.resolve(__dirname, '..');
const code = fs.readFileSync(path.join(ROOT, 'main_monolith_v5.1.js'), 'utf8');

const EXPECTED_VERSION = '57';

const BALANCED = {
  noSameAdjacent: true,
  noRedAdjacent: true,
  noTwoTwelveAdjacent: true,
  pipBalance: true,
  randomPorts: true,
  portPlacementMode: 'official',
  fishermenMode: 'none'
};

// Cobertura completa: las 43 plantillas oficiales + 3 variantes clave de modo (piezas barajadas, puertos aleatorios, pescadores)
const GOLDEN_CASES = [
  { id: 'base', opts: { ...BALANCED }, seed: 'CATAN-57-BASE', hash: '7c27ff5178b70153' },
  { id: 'extension56', opts: { ...BALANCED }, seed: 'CATAN-57-EXTENSIO', hash: 'c4a5b2674e67af59' },
  { id: 'rumboNuevasOrillas3', opts: { ...BALANCED }, seed: 'CATAN-57-RUMBONUE', hash: '068501a29730584e' },
  { id: 'rumboNuevasOrillas4', opts: { ...BALANCED }, seed: 'CATAN-57-RUMBONUE', hash: 'fc3b5a94b36ac338' },
  { id: 'rumboNuevasOrillas6', opts: { ...BALANCED }, seed: 'CATAN-57-RUMBONUE', hash: '421c8860e3efb2c5' },
  { id: 'tresIslas', opts: { ...BALANCED }, seed: 'CATAN-57-TRESISLA', hash: '376b53a32d48f333' },
  { id: 'cuatroIslas', opts: { ...BALANCED }, seed: 'CATAN-57-CUATROIS', hash: '6df8b43b17c265ca' },
  { id: 'seisIslas', opts: { ...BALANCED }, seed: 'CATAN-57-SEISISLA', hash: '3f1cd8955d1237a8' },
  { id: 'oceania3', opts: { ...BALANCED }, seed: 'CATAN-57-OCEANIA3', hash: '861d46ed82fa456c' },
  { id: 'oceania4', opts: { ...BALANCED }, seed: 'CATAN-57-OCEANIA4', hash: '6c06006ccb91968c' },
  { id: 'oceania6', opts: { ...BALANCED }, seed: 'CATAN-57-OCEANIA6', hash: 'b6346a2b658b2853' },
  { id: 'desierto3', opts: { ...BALANCED }, seed: 'CATAN-57-DESIERTO', hash: '11ade0011b160345' },
  { id: 'desierto4', opts: { ...BALANCED }, seed: 'CATAN-57-DESIERTO', hash: 'd3a8159acc99ff80' },
  { id: 'desierto6', opts: { ...BALANCED }, seed: 'CATAN-57-DESIERTO', hash: 'c308e96d6fa2b16c' },
  { id: 'puebloPerdido4', opts: { ...BALANCED }, seed: 'CATAN-57-PUEBLOPE', hash: '25167b0bf8886d95' },
  { id: 'puebloPerdido6', opts: { ...BALANCED }, seed: 'CATAN-57-PUEBLOPE', hash: 'aaea38bc5b655853' },
  { id: 'telasCatan4', opts: { ...BALANCED }, seed: 'CATAN-57-TELASCAT', hash: 'ada59833fdd69744' },
  { id: 'telasCatan6', opts: { ...BALANCED }, seed: 'CATAN-57-TELASCAT', hash: '35d008ce7e75b3c2' },
  { id: 'islasPiratas4', opts: { ...BALANCED }, seed: 'CATAN-57-ISLASPIR', hash: '38db93ba64e3c209' },
  { id: 'islasPiratas6', opts: { ...BALANCED }, seed: 'CATAN-57-ISLASPIR', hash: 'fe250e034a05d822' },
  { id: 'maravillas4', opts: { ...BALANCED }, seed: 'CATAN-57-MARAVILL', hash: '0f76cf1916ffa5f7' },
  { id: 'maravillas6', opts: { ...BALANCED }, seed: 'CATAN-57-MARAVILL', hash: '96e3d81fb26895ea' },
  { id: 'unNuevoMundo4', opts: { ...BALANCED, portPlacementMode: 'random' }, seed: 'CATAN-57-UNNUEVOM', hash: 'b98af2b2281aeafc' },
  { id: 'unNuevoMundo6', opts: { ...BALANCED, portPlacementMode: 'random' }, seed: 'CATAN-57-UNNUEVOM', hash: 'f23a6b74febb4f99' },
  { id: 'pescadores4', opts: { ...BALANCED, fishermenMode: 'full' }, seed: 'CATAN-57-PESCADOR', hash: '04222c3929effba3' },
  { id: 'pescadores6', opts: { ...BALANCED, fishermenMode: 'full' }, seed: 'CATAN-57-PESCADOR', hash: 'fe86464666d79d2d' },
  { id: 'riosCatan4', opts: { ...BALANCED }, seed: 'CATAN-57-RIOSCATA', hash: 'f9d94c98b812da46' },
  { id: 'riosCatan6', opts: { ...BALANCED }, seed: 'CATAN-57-RIOSCATA', hash: 'bc639e603a9e11e0' },
  { id: 'caravanas4', opts: { ...BALANCED }, seed: 'CATAN-57-CARAVANA', hash: '9ef8a283e91dc685' },
  { id: 'caravanas6', opts: { ...BALANCED }, seed: 'CATAN-57-CARAVANA', hash: '0fdca885bdc33bf2' },
  { id: 'ataqueBarbaros4', opts: { ...BALANCED }, seed: 'CATAN-57-ATAQUEBA', hash: '7eb8d6b03a4c755c' },
  { id: 'ataqueBarbaros6', opts: { ...BALANCED }, seed: 'CATAN-57-ATAQUEBA', hash: '8859c005a59716fb' },
  { id: 'mercaderesBarbaros4', opts: { ...BALANCED }, seed: 'CATAN-57-MERCADER', hash: '9fd900a35b8dd37c' },
  { id: 'mercaderesBarbaros6', opts: { ...BALANCED }, seed: 'CATAN-57-MERCADER', hash: '9605af83144c88a2' },
  { id: 'epLandHo4', opts: { ...BALANCED }, seed: 'CATAN-57-EPLANDHO', hash: '5954bb86d7df5345' },
  { id: 'epPirateLairs4', opts: { ...BALANCED }, seed: 'CATAN-57-EPPIRATE', hash: '2795e4df8d613b82' },
  { id: 'epPirateLairs6', opts: { ...BALANCED }, seed: 'CATAN-57-EPPIRATE', hash: 'f8481317a846a0d0' },
  { id: 'epFish4', opts: { ...BALANCED }, seed: 'CATAN-57-EPFISH4', hash: '566a22fac9b3b5fd' },
  { id: 'epFish6', opts: { ...BALANCED }, seed: 'CATAN-57-EPFISH6', hash: '25e62bc6b210120f' },
  { id: 'epSpices4', opts: { ...BALANCED }, seed: 'CATAN-57-EPSPICES', hash: 'b1010c61fc38a6f8' },
  { id: 'epSpices6', opts: { ...BALANCED }, seed: 'CATAN-57-EPSPICES', hash: '6c3956f1789c1c39' },
  { id: 'epFull4', opts: { ...BALANCED }, seed: 'CATAN-57-EPFULL4', hash: '9ee6e6c038b8855b' },
  { id: 'epFull6', opts: { ...BALANCED }, seed: 'CATAN-57-EPFULL6', hash: 'a7227e99d3d85b55' },
  { id: 'base', opts: { ...BALANCED, portPlacementMode: 'random' }, seed: 'CATAN-57-BASE-SHUF', hash: '975c28128b0ed47d' },
  { id: 'rumboNuevasOrillas4', opts: { ...BALANCED, portPlacementMode: 'random' }, seed: 'CATAN-57-RUMB-RND', hash: 'fdc788081243b23f' },
  { id: 'desierto6', opts: { ...BALANCED, fishermenMode: 'full' }, seed: 'CATAN-57-DES6-FISH', hash: 'bbf679323e1aa721' }
];

// Mock DOM ligero para probar también restoreBoardSnapshot sin dependencias externas
const elements = new Map();
const toastMessages = [];

function makeEl(id) {
  return {
    id,
    value: '',
    checked: false,
    innerHTML: '',
    textContent: '',
    style: {},
    dataset: {},
    classList: { toggle() {}, add() {}, remove() {} },
    addEventListener() {},
    querySelector() { return makeEl(id + ':child'); },
    querySelectorAll() { return []; },
    appendChild(child) {
      if (id === 'toastHost' && child && child.textContent) {
        toastMessages.push(child.textContent);
      }
    },
    setAttribute() {},
    remove() {}
  };
}

function getEl(id) {
  if (!elements.has(id)) elements.set(id, makeEl(id));
  return elements.get(id);
}

const sandbox = {
  console,
  Set,
  Map,
  Math,
  JSON,
  Object,
  Array,
  URLSearchParams,
  performance,
  setTimeout: () => 0,
  clearTimeout: () => {},
  document: {
    getElementById: getEl,
    querySelectorAll: () => [],
    createElement: () => makeEl('dyn')
  },
  window: {
    location: { search: '', hash: '' },
    addEventListener: () => {}
  }
};
sandbox.globalThis = sandbox;
vm.createContext(sandbox);

let modified = code
  .replace('const GENERATOR_VERSION =', 'globalThis.GENERATOR_VERSION =')
  .replace('const BOARD_TEMPLATES =', 'globalThis.BOARD_TEMPLATES =')
  .replace('const appState =', 'globalThis.appState =')
  .replace('function generateBoard(', 'globalThis.generateBoard = function(')
  .replace('function encodeShareSeed(', 'globalThis.encodeShareSeed = function(')
  .replace('function decodeShareSeed(', 'globalThis.decodeShareSeed = function(')
  .replace('function extractBaseSeed(', 'globalThis.extractBaseSeed = function(')
  .replace('function parseSeedVersion(', 'globalThis.parseSeedVersion = function(')
  .replace('function restoreBoardSnapshot(', 'globalThis.restoreBoardSnapshot = function(')
  .replace('function computeBoardFrame(', 'globalThis.computeBoardFrame = function(')
  .replace('function getFramePiratePos(', 'globalThis.getFramePiratePos = function(')
  .replace('function roundPt(', 'globalThis.roundPt = function(');

const initIdx = modified.indexOf('(async function init() {');
if (initIdx === -1) throw new Error('No se encontró init() en main_monolith_v5.1.js');
vm.runInContext(modified.slice(0, initIdx), sandbox);

function boardHash(board) {
  const canonical = JSON.stringify({
    hexes: board.hexes.map(h => [h.q, h.r]),
    res: board.resourceAssignment,
    num: board.numberAssignment,
    ports: board.ports.map(p => [p.type, Math.round(p.x), Math.round(p.y)]),
    fisheries: (board.fisheries || []).map(f => [f.num, Math.round(f.fx ?? f.x), Math.round(f.fy ?? f.y)])
  });
  return crypto.createHash('sha256').update(canonical).digest('hex').slice(0, 16);
}

// 1. Versión del generador y huellas deterministas
assert.strictEqual(
  sandbox.GENERATOR_VERSION,
  EXPECTED_VERSION,
  `GENERATOR_VERSION es '${sandbox.GENERATOR_VERSION}', pero las huellas corresponden a '${EXPECTED_VERSION}'. Actualiza GOLDEN_CASES si el bump fue intencional.`
);

// Verificar que TODAS las plantillas registradas tienen al menos una huella determinista
const coveredIds = new Set(GOLDEN_CASES.map(c => c.id));
const uncovered = Object.keys(sandbox.BOARD_TEMPLATES).filter(id => !coveredIds.has(id));
assert.deepStrictEqual(uncovered, [], `Faltan huellas deterministas para plantillas: ${uncovered.join(', ')}`);

let hashFailures = 0;
for (const c of GOLDEN_CASES) {
  const board = sandbox.generateBoard(c.id, c.opts, c.seed);
  const actual = boardHash(board);
  if (actual !== c.hash) {
    hashFailures++;
    console.error(`❌ Huella distinta para ${c.id} (${c.seed}): esperado=${c.hash}, actual=${actual}`);
  }
}
if (hashFailures > 0) {
  console.error(`❌ Fallaron ${hashFailures} huellas deterministas. Si el cambio en la generación es intencional, sube GENERATOR_VERSION y actualiza tests/determinism.test.js.`);
  process.exit(1);
}
console.log(`✅ Huellas deterministas v${EXPECTED_VERSION}: ${GOLDEN_CASES.length}/${GOLDEN_CASES.length} (${coveredIds.size}/43 plantillas) coinciden exactamente.`);

// 2. Códec de semillas autocontenidas + compatibilidad hacia atrás + enlaces #hash
const sampleOpts = {
  noSameAdjacent: true,
  noRedAdjacent: true,
  noSameNumberAdjacent: true,
  noSameResourceNumber: false,
  noTwoTwelveAdjacent: true,
  pipBalance: true,
  randomPorts: false,
  citiesAndKnights: true,
  entreAmigos: true,
  harbormaster: false,
  friendlyRobber: true,
  eventCards: false,
  catanForTwo: false,
  helpersOfCatan: true,
  portPlacementMode: 'random',
  fishermenMode: 'fisheries_only'
};
const encoded = sandbox.encodeShareSeed('CATAN-57-TEST', 'desierto6', sampleOpts);
assert.strictEqual(sandbox.encodeShareSeed(encoded, 'desierto6', sampleOpts), encoded, 'encodeShareSeed debe ser idempotente');
assert.strictEqual(sandbox.extractBaseSeed(encoded), 'CATAN-57-TEST');
assert.strictEqual(sandbox.parseSeedVersion(encoded), '57');

const decoded = sandbox.decodeShareSeed(encoded);
assert.strictEqual(decoded.isShareCode, true);
assert.strictEqual(decoded.baseSeed, 'CATAN-57-TEST');
assert.strictEqual(decoded.templateId, 'desierto6');
assert.deepStrictEqual({ ...decoded.opts }, sampleOpts);

// Enlaces #seed=... y #t=...&o=...&s=...
const fromUrlSeed = sandbox.decodeShareSeed(`https://ejemplo.local/catan.html#seed=${encodeURIComponent(encoded)}`);
assert.strictEqual(fromUrlSeed.templateId, 'desierto6');
assert.strictEqual(fromUrlSeed.baseSeed, 'CATAN-57-TEST');
assert.deepStrictEqual({ ...fromUrlSeed.opts }, sampleOpts);

const maskPart = encoded.split(':')[2];
const fromUrlParams = sandbox.decodeShareSeed(`#t=desierto6&o=${maskPart}&s=CATAN-57-TEST`);
assert.strictEqual(fromUrlParams.templateId, 'desierto6');
assert.deepStrictEqual({ ...fromUrlParams.opts }, sampleOpts);

// Compatibilidad con semillas antiguas / personalizadas
const legacy = sandbox.decodeShareSeed('CATAN-53-ABCD');
assert.strictEqual(legacy.isShareCode, false);
assert.strictEqual(legacy.baseSeed, 'CATAN-53-ABCD');
assert.strictEqual(legacy.templateId, null);
assert.strictEqual(sandbox.parseSeedVersion('CATAN-53-ABCD'), '53');

// Misma huella al regenerar desde shareSeed vs baseSeed
const hBase = boardHash(sandbox.generateBoard('desierto6', { ...BALANCED, fishermenMode: 'full' }, 'CATAN-57-DES6-FISH'));
const shareDes6 = sandbox.encodeShareSeed('CATAN-57-DES6-FISH', 'desierto6', { ...BALANCED, fishermenMode: 'full' });
const decDes6 = sandbox.decodeShareSeed(shareDes6);
const hShare = boardHash(sandbox.generateBoard(decDes6.templateId, decDes6.opts, decDes6.baseSeed));
assert.strictEqual(hShare, hBase, 'La semilla compartible debe reproducir exactamente el mismo tablero');
console.log('✅ Semillas autocontenidas, enlaces #hash y compatibilidad heredada verificados.');

// 3. Restauración de snapshots v53 en motor v57 (no debe descartar res/num ni perder portPlacementMode)
const baseBoard = sandbox.generateBoard('rumboNuevasOrillas4', { ...BALANCED, portPlacementMode: 'random' }, 'CATAN-53-OLD1');
const customRes = [...baseBoard.resourceAssignment];
const customNum = [...baseBoard.numberAssignment];
const firstLandIdx = customRes.findIndex(r => r === 'wood' || r === 'brick' || r === 'sheep' || r === 'wheat' || r === 'ore');
customRes[firstLandIdx] = customRes[firstLandIdx] === 'wood' ? 'ore' : 'wood';
customNum[firstLandIdx] = 6;

toastMessages.length = 0;
sandbox.restoreBoardSnapshot({
  v: '53',
  templateId: 'rumboNuevasOrillas4',
  seed: 'CATAN-53-OLD1',
  opts: { ...BALANCED, portPlacementMode: 'random', fishermenMode: 'none' },
  res: customRes,
  num: customNum,
  ports: baseBoard.ports.map(p => p.type),
  robberHexId: firstLandIdx
}, 'Partida histórica');

assert.strictEqual(sandbox.appState.currentPortPlacementMode, 'random', 'restoreBoardSnapshot debe restaurar portPlacementMode');
assert.deepStrictEqual([...sandbox.appState.currentBoard.resourceAssignment], customRes, 'restoreBoardSnapshot debe conservar res exacto de snapshots v53');
assert.deepStrictEqual([...sandbox.appState.currentBoard.numberAssignment], customNum, 'restoreBoardSnapshot debe conservar num exacto de snapshots v53');
assert.strictEqual(sandbox.appState.currentBoard.robberHexId, firstLandIdx, 'restoreBoardSnapshot debe conservar robberHexId');
assert.ok(toastMessages.some(m => m.includes('53') && m.includes('57')), 'Debe avisar sobre la diferencia de versión 53 → 57');
console.log('✅ Restauración de snapshots v53 → v57 (incluyendo portPlacementMode y terrenos/números exactos) verificada.');

// 4. Integridad del marco físico, puertos impresos Base/M&B y pirata en el marco en las 43 plantillas
let frameCount = 0;
let pirateFrameChecked = 0;
for (const [id, tpl] of Object.entries(sandbox.BOARD_TEMPLATES)) {
  const b = sandbox.generateBoard(id, { ...BALANCED, fishermenMode: tpl.autoFishermen || 'none' }, 'FRAME-CHECK');
  const frame = sandbox.computeBoardFrame(b.hexes, b.template);
  assert.ok(frame && frame.outerVertices.length >= 6, `Marco inválido en ${id}`);
  assert.ok(frame.innerPoints.length >= 18, `Contorno interior inválido en ${id}`);
  assert.ok(frame.seams.length >= 6, `Faltan uniones de marco en ${id}`);
  if (tpl.pirateOnFrame) {
    const pos = sandbox.getFramePiratePos(frame, tpl.pirateOnFrame);
    assert.ok(pos && Number.isFinite(pos.x) && Number.isFinite(pos.y), `Posición pirata en marco inválida en ${id}`);
    pirateFrameChecked++;
  }
  if (!tpl.seafarers && !tpl.explorersPirates) {
    assert.strictEqual(!!b.ports._isOfficialLayout, true, `${id} debe usar puertos oficiales impresos del marco`);
    if (tpl.autoFishermen) {
      const expectedFish = tpl.playerCount === '6' ? 8 : 6;
      assert.strictEqual((b.fisheries || []).length, expectedFish, `${id} debe colocar ${expectedFish} caladeros`);
    }
  }
  frameCount++;
}
console.log(`✅ Marcos físicos (${frameCount}/43 plantillas), puertos oficiales Base/M&B (12/12) y pirata en marco (${pirateFrameChecked} escenarios) verificados.`);

// 5. Integridad física al barajar piezas del marco en Base 3–4j, 5–6j y M&B (puertos impresos inseparables)
const EXPECTED_BY_PIECE = {
  B1: 'generic,sheep', B2: 'generic', B3: 'generic,brick',
  B4: 'wood', B5: 'generic,wheat', B6: 'ore',
  X_sheep: 'sheep', X_generic: 'generic'
};
for (const id of ['base', 'extension56', 'pescadores4', 'pescadores6', 'mercaderesBarbaros6']) {
  const tpl = sandbox.BOARD_TEMPLATES[id];
  const expectedFish = tpl.autoFishermen ? (tpl.playerCount === '6' ? 8 : 6) : 0;
  const orders = new Set();
  for (let i = 0; i < 6; i++) {
    const b = sandbox.generateBoard(id, { ...BALANCED, portPlacementMode: 'random', fishermenMode: tpl.autoFishermen || 'none' }, `PIECE-${i}`);
    assert.strictEqual(!!b.ports._isPrintedFrame, true, `${id} debe usar piezas físicas del marco`);
    if (expectedFish) {
      assert.strictEqual((b.fisheries || []).length, expectedFish, `${id} barajado debe mantener ${expectedFish} caladeros`);
    }
    const vSet = new Set();
    const byPiece = {};
    for (const p of b.ports) {
      const k1 = sandbox.roundPt(p.p1), k2 = sandbox.roundPt(p.p2);
      assert.ok(!vSet.has(k1) && !vSet.has(k2), `${id}: dos puertos comparten vértice al barajar piezas`);
      vSet.add(k1); vSet.add(k2);
      (byPiece[p.framePieceId] = byPiece[p.framePieceId] || []).push(p.type);
    }
    for (const [pid, types] of Object.entries(byPiece)) {
      assert.strictEqual(types.join(','), EXPECTED_BY_PIECE[pid], `${id}: la pieza física ${pid} alteró sus puertos impresos`);
    }
    orders.add((b.ports._framePieceOrder || []).join('-'));
  }
  assert.ok(orders.size >= 4, `${id}: el barajado de piezas del marco debe producir órdenes variados`);
}
console.log('✅ Integridad física al barajar piezas del marco (puertos impresos inseparables + 0 choques) verificada.');
