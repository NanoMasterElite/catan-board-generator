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
const code = fs.readFileSync(path.join(ROOT, 'main_monolith_v6.js'), 'utf8');

const EXPECTED_VERSION = '60';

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
  { id: 'base', opts: { ...BALANCED }, seed: 'CATAN-58-BASE', hash: '09fc777ee5eeac52' },
  { id: 'extension56', opts: { ...BALANCED }, seed: 'CATAN-58-EXTENSIO', hash: '4955cd022b0dea13' },
  { id: 'rumboNuevasOrillas3', opts: { ...BALANCED }, seed: 'CATAN-58-RUMBONUE', hash: 'b39c071e6fca93fa' },
  { id: 'rumboNuevasOrillas4', opts: { ...BALANCED }, seed: 'CATAN-58-RUMBONUE', hash: '90e44bb90f655d4a' },
  { id: 'rumboNuevasOrillas6', opts: { ...BALANCED }, seed: 'CATAN-58-RUMBONUE', hash: '2b15f3e48e000399' },
  { id: 'tresIslas', opts: { ...BALANCED }, seed: 'CATAN-58-TRESISLA', hash: 'a8a9326293a79e4f' },
  { id: 'cuatroIslas', opts: { ...BALANCED }, seed: 'CATAN-58-CUATROIS', hash: 'dcbcc03210d39975' },
  { id: 'seisIslas', opts: { ...BALANCED }, seed: 'CATAN-58-SEISISLA', hash: '898d9f78778828e1' },
  { id: 'oceania3', opts: { ...BALANCED }, seed: 'CATAN-58-OCEANIA3', hash: '8c05dceb9d184f6e' },
  { id: 'oceania4', opts: { ...BALANCED }, seed: 'CATAN-58-OCEANIA4', hash: '2ea3449b113b9223' },
  { id: 'oceania6', opts: { ...BALANCED }, seed: 'CATAN-58-OCEANIA6', hash: '41ca74c2c0a28442' },
  { id: 'desierto3', opts: { ...BALANCED }, seed: 'CATAN-58-DESIERTO', hash: '6e198a03e895a8bd' },
  { id: 'desierto4', opts: { ...BALANCED }, seed: 'CATAN-58-DESIERTO', hash: '258bb394442ce601' },
  { id: 'desierto6', opts: { ...BALANCED }, seed: 'CATAN-58-DESIERTO', hash: '9a275c2bc7b1797a' },
  { id: 'puebloPerdido4', opts: { ...BALANCED }, seed: 'CATAN-58-PUEBLOPE', hash: 'b6b4b50a17673e92' },
  { id: 'puebloPerdido6', opts: { ...BALANCED }, seed: 'CATAN-58-PUEBLOPE', hash: '590bbf2cbbf9b212' },
  { id: 'telasCatan4', opts: { ...BALANCED }, seed: 'CATAN-58-TELASCAT', hash: '10898b9d772b8dc6' },
  { id: 'telasCatan6', opts: { ...BALANCED }, seed: 'CATAN-58-TELASCAT', hash: 'b2f81fe3a723cb65' },
  { id: 'islasPiratas4', opts: { ...BALANCED }, seed: 'CATAN-58-ISLASPIR', hash: 'd67979490aee9aed' },
  { id: 'islasPiratas6', opts: { ...BALANCED }, seed: 'CATAN-58-ISLASPIR', hash: 'b86c58c53670837b' },
  { id: 'maravillas4', opts: { ...BALANCED }, seed: 'CATAN-58-MARAVILL', hash: 'c98fea49bf46b1c3' },
  { id: 'maravillas6', opts: { ...BALANCED }, seed: 'CATAN-58-MARAVILL', hash: 'cd813ff5701dbc7f' },
  { id: 'unNuevoMundo4', opts: { ...BALANCED, portPlacementMode: 'random' }, seed: 'CATAN-58-UNNUEVOM', hash: '0e15d6ffe04de0df' },
  { id: 'unNuevoMundo6', opts: { ...BALANCED, portPlacementMode: 'random' }, seed: 'CATAN-58-UNNUEVOM', hash: 'd3ddb08887e46d73' },
  { id: 'pescadores4', opts: { ...BALANCED, fishermenMode: 'full' }, seed: 'CATAN-58-PESCADOR', hash: '1571ee89011735ef' },
  { id: 'pescadores6', opts: { ...BALANCED, fishermenMode: 'full' }, seed: 'CATAN-58-PESCADOR', hash: '612029a32170dcec' },
  { id: 'riosCatan4', opts: { ...BALANCED }, seed: 'CATAN-58-RIOSCATA', hash: 'fb561ed137683cd4' },
  { id: 'riosCatan6', opts: { ...BALANCED }, seed: 'CATAN-58-RIOSCATA', hash: '21a84a380e0e8f41' },
  { id: 'caravanas4', opts: { ...BALANCED }, seed: 'CATAN-58-CARAVANA', hash: '4346fac1f49363b3' },
  { id: 'caravanas6', opts: { ...BALANCED }, seed: 'CATAN-58-CARAVANA', hash: 'fd9808a74aff2c42' },
  { id: 'ataqueBarbaros4', opts: { ...BALANCED }, seed: 'CATAN-58-ATAQUEBA', hash: '77b236f5d5637440' },
  { id: 'ataqueBarbaros6', opts: { ...BALANCED }, seed: 'CATAN-58-ATAQUEBA', hash: 'db771ccf873b2348' },
  { id: 'mercaderesBarbaros4', opts: { ...BALANCED }, seed: 'CATAN-58-MERCADER', hash: '77e079f46983a2b5' },
  { id: 'mercaderesBarbaros6', opts: { ...BALANCED }, seed: 'CATAN-58-MERCADER', hash: '3a5b37eb9e285bfc' },
  { id: 'epLandHo4', opts: { ...BALANCED }, seed: 'CATAN-58-EPLANDHO', hash: 'cbd3178050732552' },
  { id: 'epPirateLairs4', opts: { ...BALANCED }, seed: 'CATAN-58-EPPIRATE', hash: '64c3c4954907d55f' },
  { id: 'epPirateLairs6', opts: { ...BALANCED }, seed: 'CATAN-58-EPPIRATE', hash: 'c9f0263060a8920e' },
  { id: 'epFish4', opts: { ...BALANCED }, seed: 'CATAN-58-EPFISH4', hash: '36e439009f5b0134' },
  { id: 'epFish6', opts: { ...BALANCED }, seed: 'CATAN-58-EPFISH6', hash: '097c3fe127593061' },
  { id: 'epSpices4', opts: { ...BALANCED }, seed: 'CATAN-58-EPSPICES', hash: 'e87fa29ad07d540e' },
  { id: 'epSpices6', opts: { ...BALANCED }, seed: 'CATAN-58-EPSPICES', hash: 'ea1af4f09e790251' },
  { id: 'epFull4', opts: { ...BALANCED }, seed: 'CATAN-58-EPFULL4', hash: '58693ea27a436089' },
  { id: 'epFull6', opts: { ...BALANCED }, seed: 'CATAN-58-EPFULL6', hash: '0b51844cc0d7fdd6' },
  { id: 'base', opts: { ...BALANCED, portPlacementMode: 'random' }, seed: 'CATAN-58-BASE-SHUF', hash: '527fe25882440670' },
  { id: 'rumboNuevasOrillas4', opts: { ...BALANCED, portPlacementMode: 'random' }, seed: 'CATAN-58-RUMB-RND', hash: '7ae6cc0f35a2974e' },
  { id: 'desierto6', opts: { ...BALANCED, fishermenMode: 'full' }, seed: 'CATAN-58-DES6-FISH', hash: '8eec47ecb76e33a7' },
  // 27 combinaciones oficiales Navegantes + Mercaderes y Bárbaros
  { id: 'riosRumbo3', opts: { ...BALANCED }, seed: 'CATAN-59-RIOSRUMB', hash: '37be34219687c5e3' },
  { id: 'riosRumbo4', opts: { ...BALANCED }, seed: 'CATAN-59-RIOSRUMB', hash: 'f17099ae20c77b12' },
  { id: 'riosOceania3', opts: { ...BALANCED }, seed: 'CATAN-59-RIOSOCEA', hash: '5e719ae2465a67d4' },
  { id: 'riosOceania4', opts: { ...BALANCED }, seed: 'CATAN-59-RIOSOCEA', hash: '303b1560757518f1' },
  { id: 'riosDesierto3', opts: { ...BALANCED }, seed: 'CATAN-59-RIOSDESI', hash: 'd88c7b6d0683ca46' },
  { id: 'riosDesierto4', opts: { ...BALANCED }, seed: 'CATAN-59-RIOSDESI', hash: '6aae2fe50506dd8e' },
  { id: 'riosPueblo4', opts: { ...BALANCED }, seed: 'CATAN-59-RIOSPUEB', hash: '3b790fe6ec2673fb' },
  { id: 'riosNuevoMundo4', opts: { ...BALANCED }, seed: 'CATAN-59-RIOSNUEV', hash: 'b97098acd00a7447' },
  { id: 'caravanasRumbo3', opts: { ...BALANCED }, seed: 'CATAN-59-CARAVANA', hash: '557ead2bada2e968' },
  { id: 'caravanasRumbo4', opts: { ...BALANCED }, seed: 'CATAN-59-CARAVANA', hash: '54cd4fea20219fa4' },
  { id: 'caravanasIslas3', opts: { ...BALANCED }, seed: 'CATAN-59-CARAVANA', hash: 'ef2eadaa38bdf535' },
  { id: 'caravanasIslas4', opts: { ...BALANCED }, seed: 'CATAN-59-CARAVANA', hash: '8bcf74d9d72db594' },
  { id: 'caravanasDesierto3', opts: { ...BALANCED }, seed: 'CATAN-59-CARAVANA', hash: '3e8d82affcdc6928' },
  { id: 'caravanasDesierto4', opts: { ...BALANCED }, seed: 'CATAN-59-CARAVANA', hash: '4196f52378c6e5af' },
  { id: 'caravanasPueblo4', opts: { ...BALANCED }, seed: 'CATAN-59-CARAVANA', hash: '07011b2e3c51cabf' },
  { id: 'caravanasNuevoMundo4', opts: { ...BALANCED }, seed: 'CATAN-59-CARAVANA', hash: '32138129f53116bb' },
  { id: 'barbarosRumbo3', opts: { ...BALANCED }, seed: 'CATAN-59-BARBAROS', hash: 'b2cca23b91ebed5b' },
  { id: 'barbarosRumbo4', opts: { ...BALANCED }, seed: 'CATAN-59-BARBAROS', hash: '8b72a94e04bbb362' },
  { id: 'barbarosDesierto3', opts: { ...BALANCED }, seed: 'CATAN-59-BARBAROS', hash: '3145ea24aec3c35e' },
  { id: 'barbarosDesierto4', opts: { ...BALANCED }, seed: 'CATAN-59-BARBAROS', hash: 'edb73db44bc16ced' },
  { id: 'barbarosPueblo4', opts: { ...BALANCED }, seed: 'CATAN-59-BARBAROS', hash: '8b17253bd18926e5' },
  { id: 'barbarosPiratas4', opts: { ...BALANCED }, seed: 'CATAN-59-BARBAROS', hash: '640523137fcdc515' },
  { id: 'barbarosMaravillas4', opts: { ...BALANCED }, seed: 'CATAN-59-BARBAROS', hash: '0478d5003f9d6b96' },
  { id: 'mbRumbo3', opts: { ...BALANCED }, seed: 'CATAN-59-MBRUMBO3', hash: 'dfbcecec1758868b' },
  { id: 'mbRumbo4', opts: { ...BALANCED }, seed: 'CATAN-59-MBRUMBO4', hash: '08c32aa93df61b06' },
  { id: 'mbDesierto3', opts: { ...BALANCED }, seed: 'CATAN-59-MBDESIER', hash: '02f48643864ae720' },
  { id: 'mbDesierto4', opts: { ...BALANCED }, seed: 'CATAN-59-MBDESIER', hash: 'd145cb361a60d06a' },
  // 6 combinaciones internas oficiales Mercaderes y Bárbaros (3–4j)
  { id: 'riosCaravanas4', opts: { ...BALANCED }, seed: 'CATAN-59-RIOSCARA', hash: 'aab3f55f9a575186' },
  { id: 'riosBarbaros4', opts: { ...BALANCED }, seed: 'CATAN-59-RIOSBARB', hash: '84ee55259847747c' },
  { id: 'riosMercaderes4', opts: { ...BALANCED }, seed: 'CATAN-59-RIOSMERC', hash: '480276e6e55ac4b3' },
  { id: 'caravanasBarbaros4', opts: { ...BALANCED }, seed: 'CATAN-59-CARAVANA', hash: 'fd358f7f5d3dd482' },
  { id: 'caravanasMercaderes4', opts: { ...BALANCED }, seed: 'CATAN-59-CARAVANA', hash: '81e71007a75557dc' },
  { id: 'barbarosMercaderes4', opts: { ...BALANCED }, seed: 'CATAN-59-BARBAROS', hash: '68122a0b670e2eca' }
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
if (initIdx === -1) throw new Error('No se encontró init() en main_monolith_v6.js');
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
console.log(`✅ Huellas deterministas v${EXPECTED_VERSION}: ${GOLDEN_CASES.length}/${GOLDEN_CASES.length} (${coveredIds.size}/76 plantillas) coinciden exactamente.`);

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
  fishermenMode: 'fisheries_only',
  resourcePipBalance: true
};
const encoded = sandbox.encodeShareSeed('CATAN-58-TEST', 'desierto6', sampleOpts);
assert.strictEqual(sandbox.encodeShareSeed(encoded, 'desierto6', sampleOpts), encoded, 'encodeShareSeed debe ser idempotente');
assert.strictEqual(sandbox.extractBaseSeed(encoded), 'CATAN-58-TEST');
assert.strictEqual(sandbox.parseSeedVersion(encoded), '58');

const decoded = sandbox.decodeShareSeed(encoded);
assert.strictEqual(decoded.isShareCode, true);
assert.strictEqual(decoded.baseSeed, 'CATAN-58-TEST');
assert.strictEqual(decoded.templateId, 'desierto6');
assert.deepStrictEqual({ ...decoded.opts }, sampleOpts);

// Enlaces #seed=... y #t=...&o=...&s=...
const fromUrlSeed = sandbox.decodeShareSeed(`https://ejemplo.local/catan.html#seed=${encodeURIComponent(encoded)}`);
assert.strictEqual(fromUrlSeed.templateId, 'desierto6');
assert.strictEqual(fromUrlSeed.baseSeed, 'CATAN-58-TEST');
assert.deepStrictEqual({ ...fromUrlSeed.opts }, sampleOpts);

const maskPart = encoded.split(':')[2];
const fromUrlParams = sandbox.decodeShareSeed(`#t=desierto6&o=${maskPart}&s=CATAN-58-TEST`);
assert.strictEqual(fromUrlParams.templateId, 'desierto6');
assert.deepStrictEqual({ ...fromUrlParams.opts }, sampleOpts);

// Compatibilidad con semillas antiguas / personalizadas (v58 sin bit 17)
const legacy = sandbox.decodeShareSeed('CATAN-53-ABCD');
assert.strictEqual(legacy.isShareCode, false);
assert.strictEqual(legacy.baseSeed, 'CATAN-53-ABCD');
assert.strictEqual(legacy.templateId, null);
assert.strictEqual(sandbox.parseSeedVersion('CATAN-53-ABCD'), '53');

const legacyV58Share = sandbox.decodeShareSeed('CATAN-58-BASE:base:3r');
assert.strictEqual(legacyV58Share.isShareCode, true);
assert.strictEqual(legacyV58Share.opts.resourcePipBalance, false, 'Semillas v58 previas deben decodificar resourcePipBalance=false');

// Misma huella al regenerar desde shareSeed vs baseSeed
const hBase = boardHash(sandbox.generateBoard('desierto6', { ...BALANCED, fishermenMode: 'full' }, 'CATAN-58-DES6-FISH'));
const shareDes6 = sandbox.encodeShareSeed('CATAN-58-DES6-FISH', 'desierto6', { ...BALANCED, fishermenMode: 'full' });
const decDes6 = sandbox.decodeShareSeed(shareDes6);
const hShare = boardHash(sandbox.generateBoard(decDes6.templateId, decDes6.opts, decDes6.baseSeed));
assert.strictEqual(hShare, hBase, 'La semilla compartible debe reproducir exactamente el mismo tablero');
console.log('✅ Semillas autocontenidas, enlaces #hash y compatibilidad heredada verificados.');

// 3. Restauración de snapshots v53 en motor v58 (no debe descartar res/num ni perder portPlacementMode)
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
assert.ok(toastMessages.some(m => m.includes('53') && m.includes(EXPECTED_VERSION)), `Debe avisar sobre la diferencia de versión 53 → ${EXPECTED_VERSION}`);
console.log(`✅ Restauración de snapshots v53 → v${EXPECTED_VERSION} (incluyendo portPlacementMode y terrenos/números exactos) verificada.`);

// 4. Integridad del marco físico (conteo exacto de piezas), puertos impresos Base/M&B y pirata en el marco en las 43 plantillas
const EXPECTED_FRAME_PIECES = {
  'island:19': 6, 'island:30': 10, 'island:37': 12,
  'seafarers:35': 10, 'seafarers:42': 10, 'seafarers:49': 12, 'seafarers:56': 12, 'seafarers:63': 14,
  'ep:51': 10, 'ep:58': 12, 'ep:65': 12, 'ep:72': 13, 'ep:79': 16, 'ep:88': 16, 'ep:97': 16
};
let frameCount = 0;
let pirateFrameChecked = 0;
for (const [id, tpl] of Object.entries(sandbox.BOARD_TEMPLATES)) {
  const b = sandbox.generateBoard(id, { ...BALANCED, fishermenMode: tpl.autoFishermen || 'none' }, 'FRAME-CHECK');
  const frame = sandbox.computeBoardFrame(b.hexes, b.template);
  assert.ok(frame && frame.outerVertices.length >= 6, `Marco inválido en ${id}`);
  assert.ok(frame.innerPoints.length >= 18, `Contorno interior inválido en ${id}`);
  const expectedPieces = EXPECTED_FRAME_PIECES[`${frame.kind}:${b.hexes.length}`];
  assert.strictEqual(frame.seams.length, expectedPieces, `Conteo de piezas de marco incorrecto en ${id}: esperado=${expectedPieces}, actual=${frame.seams.length}`);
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
assert.strictEqual(pirateFrameChecked, 26, `Deben verificarse 26 escenarios con pirata en marco (14 Navegantes + 12 Nav.+M&B), obtuvo: ${pirateFrameChecked}`);
const d6 = sandbox.generateBoard('desierto6', { ...BALANCED }, 'CATAN-59-DES6-CHK');
assert.strictEqual(d6.template.pirateOnFrame, 'S_RIGHT', 'desierto6 debe colocar el pirata en el marco sur (S_RIGHT)');
assert.strictEqual((d6.regionHexIds.islote || []).length, 22, 'desierto6 debe incluir los 22 hexágonos remotos en islote (incl. antigua casilla .P)');
const d6TotalWater = d6.hexes.filter(h => d6.resourceAssignment[h.id] === 'water').length;
assert.strictEqual(d6TotalWater, 20, `desierto6 debe conservar exactamente 20 hexágonos de mar, obtuvo: ${d6TotalWater}`);
console.log(`✅ Marcos físicos (${frameCount}/76 plantillas), puertos oficiales Base/M&B (12/12) y pirata en marco (${pirateFrameChecked} escenarios) verificados.`);

// 4b. Regresión Oceanía 3j: alineación de filas 5–6 y 8 puertos oficiales sin choques ni aprietes
const oc3 = sandbox.generateBoard('oceania3', { ...BALANCED, randomPorts: false }, 'CATAN-58-OCEANIA3');
const oc3ResAt = (r, c) => {
  const hx = oc3.hexes.find(h => h._rc && h._rc[0] === r && h._rc[1] === c);
  assert.ok(hx, `oceania3 debe incluir hex (${r},${c})`);
  return oc3.resourceAssignment[hx.id];
};
assert.strictEqual(oc3ResAt(5, 0), 'water', 'oceania3 (5,0) debe ser mar');
assert.strictEqual(oc3ResAt(6, 0), 'water', 'oceania3 (6,0) debe ser mar');
assert.ok(!['water', 'fog'].includes(oc3ResAt(6, 1)), 'oceania3 (6,1) debe ser tierra (isla principal)');
assert.strictEqual(oc3ResAt(5, 4), 'fog', 'oceania3 (5,4) debe ser niebla');
assert.strictEqual(oc3ResAt(6, 4), 'fog', 'oceania3 (6,4) debe ser niebla');
assert.strictEqual(oc3.ports.length, 8, 'oceania3 debe tener 8 puertos oficiales');
assert.strictEqual(!!oc3.ports._isOfficialLayout, true, 'oceania3 debe usar colocación oficial de puertos');
assert.ok(oc3.ports.every(p => p.badgeDist === 34), 'oceania3: todos los puertos oficiales deben tener separación completa (34px)');
console.log('✅ Regresión Oceanía 3j (filas 5–6 y 8 puertos oficiales sin solapamiento) verificada.');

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

// 6. Regresiones Navegantes + Mercaderes y Bárbaros (27 plantillas, ríos, fichas dobles y Pescadores + Navegantes 3–4j)
const navTbIds = Object.keys(sandbox.BOARD_TEMPLATES).filter(id => sandbox.BOARD_TEMPLATES[id].seafarersTb);
assert.strictEqual(navTbIds.length, 27, `Deben existir exactamente 27 plantillas seafarersTb, obtuvo: ${navTbIds.length}`);
for (const id of navTbIds) {
  const b = sandbox.generateBoard(id, { ...BALANCED }, `NAVTB-${id}`);
  assert.strictEqual(b.portDeficit, 0, `${id} no debe tener déficit de puertos`);
  const svg = sandbox.renderBoardSVG(b);
  assert.ok(svg && svg.includes('<svg'), `${id} debe renderizar SVG válido`);
  if (b.template.tbScenario === 'rios') {
    assert.ok(Array.isArray(b.rivers) && b.rivers.length === 2, `${id} debe resolver exactamente 2 ríos`);
    assert.strictEqual(b.rivers.map(r => r.length).sort((a, b) => a - b).join(','), '3,4', `${id} debe tener ríos de 3 y 4 hex`);
  }
}

// Reglas oficiales 3–4j de Pescadores + Navegantes
const fishPir = sandbox.generateBoard('islasPiratas4', { ...BALANCED, fishermenMode: 'full' }, 'FISH-PIR');
assert.strictEqual((fishPir.fisheries || []).length, 0, 'islasPiratas4 bloquea caladeros de Pescadores');
assert.strictEqual(fishPir.resourceAssignment.filter(r => r === 'lake').length, 0, 'islasPiratas4 bloquea lago de Pescadores');

for (const id of ['cuatroIslas', 'oceania4', 'telasCatan4', 'maravillas4', 'unNuevoMundo4']) {
  const fb = sandbox.generateBoard(id, { ...BALANCED, fishermenMode: 'full' }, `FISH-${id}`);
  assert.strictEqual(fb.resourceAssignment.filter(r => r === 'lake').length, 0, `${id} (3–4j) no debe generar Lago`);
  assert.strictEqual((fb.fisheries || []).length, 6, `${id} (3–4j) debe colocar 6 caladeros`);
}

for (const id of ['desierto3', 'desierto4', 'puebloPerdido4']) {
  const fb = sandbox.generateBoard(id, { ...BALANCED, fishermenMode: 'full' }, `FISH-${id}`);
  assert.strictEqual(fb.resourceAssignment.filter(r => r === 'lake').length, 1, `${id} (3–4j) debe colocar 1 Lago en la isla principal`);
  assert.ok(fb.numberAssignment.some(n => typeof n === 'string' && n.includes('/')), `${id} (3–4j) debe apilar ficha doble al colocar Lago`);
  assert.strictEqual((fb.fisheries || []).length, 6, `${id} (3–4j) debe colocar 6 caladeros`);
}
console.log('✅ 27 combinaciones Navegantes + M&B, fichas dobles genéricas y reglas Pescadores + Navegantes verificadas.');

// 7. Regresiones combinaciones internas M&B (6 plantillas nuevas + reglas Pescadores + M&B 3–4j)
const tbComboIds = Object.keys(sandbox.BOARD_TEMPLATES).filter(id => sandbox.BOARD_TEMPLATES[id].tbCombo);
assert.strictEqual(tbComboIds.length, 6, `Deben existir exactamente 6 plantillas tbCombo, obtuvo: ${tbComboIds.length}`);
for (const id of tbComboIds) {
  const b = sandbox.generateBoard(id, { ...BALANCED }, `TBCOMBO-${id}`);
  assert.strictEqual(b.portDeficit, 0, `${id} no debe tener déficit de puertos`);
  const svg = sandbox.renderBoardSVG(b);
  assert.ok(svg && svg.includes('<svg'), `${id} debe renderizar SVG válido`);
  if (Array.isArray(b.rivers)) {
    assert.strictEqual(b.rivers.map(r => r.length).sort((a, b) => a - b).join(','), '3,4', `${id} debe tener ríos de 3 y 4 hex`);
  }
}

const bRc = sandbox.generateBoard('riosCaravanas4', { ...BALANCED }, 'CHK-RC');
assert.ok(bRc.numberAssignment.includes('2/3') && bRc.numberAssignment.includes('3/12'), 'riosCaravanas4 debe apilar 2/3 y 3/12');
const bRm = sandbox.generateBoard('riosMercaderes4', { ...BALANCED }, 'CHK-RM');
assert.strictEqual(bRm.numberAssignment.filter(n => n !== null && n !== undefined).length, 17, 'riosMercaderes4 debe tener 17 hexágonos numerados (incl. 3 destinos + 2/12)');
assert.ok(bRm.numberAssignment.includes('2/12'), 'riosMercaderes4 debe incluir ficha doble 2/12');
const bCm = sandbox.generateBoard('caravanasMercaderes4', { ...BALANCED }, 'CHK-CM');
assert.strictEqual(bCm.numberAssignment.filter(n => n !== null && n !== undefined).length, 18, 'caravanasMercaderes4 debe tener 18 hexágonos numerados (todos excepto Oasis)');
const bBm = sandbox.generateBoard('barbarosMercaderes4', { ...BALANCED }, 'CHK-BM');
assert.strictEqual(bBm.numberAssignment[7], 12, 'barbarosMercaderes4: Castillo destino (hex 7) debe llevar 12 fijo');
assert.strictEqual(bBm.numberAssignment[18], 2, 'barbarosMercaderes4: Fábrica Vidrio (hex 18) debe llevar 2 fijo');
assert.strictEqual(bBm.numberAssignment[2], null, 'barbarosMercaderes4: Cantera (hex 2) no debe llevar ficha numérica');
assert.strictEqual(bBm.numberAssignment[16], null, 'barbarosMercaderes4: Castillo defensa (hex 16) no debe llevar ficha numérica');

// Pescadores + M&B (3–4j)
const fishCar = sandbox.generateBoard('caravanas4', { ...BALANCED, fishermenMode: 'full' }, 'FISH-CAR');
const carLakeIdx = fishCar.resourceAssignment.indexOf('lake');
assert.ok(carLakeIdx !== -1 && fishCar.adjacency[9].includes(carLakeIdx), 'caravanas4 + Pescadores debe colocar el Lago adyacente al Oasis (hex 9)');
assert.ok(fishCar.numberAssignment.includes('2/12'), 'caravanas4 + Pescadores debe apilar 2/12');
assert.strictEqual((fishCar.fisheries || []).length, 6, 'caravanas4 + Pescadores debe colocar 6 caladeros');

for (const id of ['ataqueBarbaros4', 'mercaderesBarbaros4']) {
  const fb = sandbox.generateBoard(id, { ...BALANCED, fishermenMode: 'full' }, `FISH-${id}`);
  assert.strictEqual(fb.resourceAssignment.filter(r => r === 'lake').length, 0, `${id} + Pescadores no debe usar Lago`);
  assert.strictEqual((fb.fisheries || []).length, 6, `${id} + Pescadores debe colocar 6 caladeros`);
}
assert.strictEqual(sandbox.getEffectiveTargetVp('mercaderesBarbaros4', 'Mercaderes y Bárbaros', false, false, true), 12, 'Pescadores + M&B debe fijar meta de 12 PV');
console.log('✅ 6 combinaciones internas M&B, destinos numerables y reglas Pescadores + M&B verificados.');
