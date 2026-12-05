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

const EXPECTED_VERSION = '56';

const BALANCED = {
  noSameAdjacent: true,
  noRedAdjacent: true,
  noTwoTwelveAdjacent: true,
  pipBalance: true,
  randomPorts: true,
  portPlacementMode: 'official',
  fishermenMode: 'none'
};

const GOLDEN_CASES = [
  { id: 'base', opts: { ...BALANCED }, seed: 'CATAN-56-BASE', hash: '0bbf5f727f885ec6' },
  { id: 'extension56', opts: { ...BALANCED }, seed: 'CATAN-56-EXT6', hash: 'e2de4e6f2c4834ae' },
  { id: 'rumboNuevasOrillas4', opts: { ...BALANCED }, seed: 'CATAN-56-RUMB', hash: '5faafdbd4506bffe' },
  { id: 'rumboNuevasOrillas4', opts: { ...BALANCED, portPlacementMode: 'random' }, seed: 'CATAN-56-RMBR', hash: '88e84df540c2d3e7' },
  { id: 'desierto6', opts: { ...BALANCED, fishermenMode: 'full' }, seed: 'CATAN-56-DES6', hash: 'ae55d0d4e7f0ab0a' },
  { id: 'cuatroIslas', opts: { ...BALANCED }, seed: 'CATAN-56-ISL4', hash: 'c74f1f1564672dcd' },
  { id: 'oceania4', opts: { ...BALANCED }, seed: 'CATAN-56-OCE4', hash: '6489d6e1256869fb' },
  { id: 'riosCatan4', opts: { ...BALANCED }, seed: 'CATAN-56-RIOS', hash: 'cf474df89d56cff0' },
  { id: 'mercaderesBarbaros6', opts: { ...BALANCED }, seed: 'CATAN-56-MYB6', hash: '247d8632a7d980a0' },
  { id: 'epFull4', opts: { ...BALANCED }, seed: 'CATAN-56-EP4F', hash: '688eef2fabc7e779' },
  { id: 'unNuevoMundo4', opts: { ...BALANCED, portPlacementMode: 'random' }, seed: 'CATAN-56-UNM4', hash: 'f6c0ec0f20e34869' }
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
console.log(`✅ Huellas deterministas v${EXPECTED_VERSION}: ${GOLDEN_CASES.length}/${GOLDEN_CASES.length} coinciden exactamente.`);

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
const encoded = sandbox.encodeShareSeed('CATAN-56-TEST', 'desierto6', sampleOpts);
assert.strictEqual(sandbox.encodeShareSeed(encoded, 'desierto6', sampleOpts), encoded, 'encodeShareSeed debe ser idempotente');
assert.strictEqual(sandbox.extractBaseSeed(encoded), 'CATAN-56-TEST');
assert.strictEqual(sandbox.parseSeedVersion(encoded), '56');

const decoded = sandbox.decodeShareSeed(encoded);
assert.strictEqual(decoded.isShareCode, true);
assert.strictEqual(decoded.baseSeed, 'CATAN-56-TEST');
assert.strictEqual(decoded.templateId, 'desierto6');
assert.deepStrictEqual({ ...decoded.opts }, sampleOpts);

// Enlaces #seed=... y #t=...&o=...&s=...
const fromUrlSeed = sandbox.decodeShareSeed(`https://ejemplo.local/catan.html#seed=${encodeURIComponent(encoded)}`);
assert.strictEqual(fromUrlSeed.templateId, 'desierto6');
assert.strictEqual(fromUrlSeed.baseSeed, 'CATAN-56-TEST');
assert.deepStrictEqual({ ...fromUrlSeed.opts }, sampleOpts);

const maskPart = encoded.split(':')[2];
const fromUrlParams = sandbox.decodeShareSeed(`#t=desierto6&o=${maskPart}&s=CATAN-56-TEST`);
assert.strictEqual(fromUrlParams.templateId, 'desierto6');
assert.deepStrictEqual({ ...fromUrlParams.opts }, sampleOpts);

// Compatibilidad con semillas antiguas / personalizadas
const legacy = sandbox.decodeShareSeed('CATAN-53-ABCD');
assert.strictEqual(legacy.isShareCode, false);
assert.strictEqual(legacy.baseSeed, 'CATAN-53-ABCD');
assert.strictEqual(legacy.templateId, null);
assert.strictEqual(sandbox.parseSeedVersion('CATAN-53-ABCD'), '53');

// Misma huella al regenerar desde shareSeed vs baseSeed
const hBase = boardHash(sandbox.generateBoard('desierto6', { ...BALANCED, fishermenMode: 'full' }, 'CATAN-56-DES6'));
const shareDes6 = sandbox.encodeShareSeed('CATAN-56-DES6', 'desierto6', { ...BALANCED, fishermenMode: 'full' });
const decDes6 = sandbox.decodeShareSeed(shareDes6);
const hShare = boardHash(sandbox.generateBoard(decDes6.templateId, decDes6.opts, decDes6.baseSeed));
assert.strictEqual(hShare, hBase, 'La semilla compartible debe reproducir exactamente el mismo tablero');
console.log('✅ Semillas autocontenidas, enlaces #hash y compatibilidad heredada verificados.');

// 3. Restauración de snapshots v53 en motor v56 (no debe descartar res/num ni perder portPlacementMode)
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
assert.ok(toastMessages.some(m => m.includes('53') && m.includes('56')), 'Debe avisar sobre la diferencia de versión 53 → 56');
console.log('✅ Restauración de snapshots v53 → v56 (incluyendo portPlacementMode y terrenos/números exactos) verificada.');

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
