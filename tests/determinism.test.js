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

const EXPECTED_VERSION = '62';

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
  { id: 'base', opts: { ...BALANCED }, seed: 'CATAN-58-BASE', hash: '58506a73badee01b' },
  { id: 'extension56', opts: { ...BALANCED }, seed: 'CATAN-58-EXTENSIO', hash: '57d00f8d3818ad0f' },
  { id: 'rumboNuevasOrillas3', opts: { ...BALANCED }, seed: 'CATAN-58-RUMBONUE', hash: '9419896c3f5a2f79' },
  { id: 'rumboNuevasOrillas4', opts: { ...BALANCED }, seed: 'CATAN-58-RUMBONUE', hash: '97413704e7c4f492' },
  { id: 'rumboNuevasOrillas6', opts: { ...BALANCED }, seed: 'CATAN-58-RUMBONUE', hash: '3043defa09285616' },
  { id: 'tresIslas', opts: { ...BALANCED }, seed: 'CATAN-58-TRESISLA', hash: 'cf2e323168ea51f1' },
  { id: 'cuatroIslas', opts: { ...BALANCED }, seed: 'CATAN-58-CUATROIS', hash: '221b013a3d82a14b' },
  { id: 'seisIslas', opts: { ...BALANCED }, seed: 'CATAN-58-SEISISLA', hash: 'e8e733f6a6f1a217' },
  { id: 'oceania3', opts: { ...BALANCED }, seed: 'CATAN-58-OCEANIA3', hash: '225d8d23477702af' },
  { id: 'oceania4', opts: { ...BALANCED }, seed: 'CATAN-58-OCEANIA4', hash: '76158d449aa69aa9' },
  { id: 'oceania6', opts: { ...BALANCED }, seed: 'CATAN-58-OCEANIA6', hash: 'e135e8aa06b2dec7' },
  { id: 'desierto3', opts: { ...BALANCED }, seed: 'CATAN-58-DESIERTO', hash: '302bfc6c02afc209' },
  { id: 'desierto4', opts: { ...BALANCED }, seed: 'CATAN-58-DESIERTO', hash: 'e529a501ddbf8f62' },
  { id: 'desierto6', opts: { ...BALANCED }, seed: 'CATAN-58-DESIERTO', hash: '5ffa337a373e4c5f' },
  { id: 'puebloPerdido4', opts: { ...BALANCED }, seed: 'CATAN-58-PUEBLOPE', hash: '10cbca1f6e22794c' },
  { id: 'puebloPerdido6', opts: { ...BALANCED }, seed: 'CATAN-58-PUEBLOPE', hash: 'a5133aff221fba77' },
  { id: 'telasCatan4', opts: { ...BALANCED }, seed: 'CATAN-58-TELASCAT', hash: '1275e6b74f746071' },
  { id: 'telasCatan6', opts: { ...BALANCED }, seed: 'CATAN-58-TELASCAT', hash: 'f327e2f1f89b9a11' },
  { id: 'islasPiratas4', opts: { ...BALANCED }, seed: 'CATAN-58-ISLASPIR', hash: '80a009ed2cb25124' },
  { id: 'islasPiratas6', opts: { ...BALANCED }, seed: 'CATAN-58-ISLASPIR', hash: '881cc850b35d96ba' },
  { id: 'maravillas4', opts: { ...BALANCED }, seed: 'CATAN-58-MARAVILL', hash: '69c731e52d48a814' },
  { id: 'maravillas6', opts: { ...BALANCED }, seed: 'CATAN-58-MARAVILL', hash: '9885911ff376dd4d' },
  { id: 'unNuevoMundo4', opts: { ...BALANCED, portPlacementMode: 'random' }, seed: 'CATAN-58-UNNUEVOM', hash: 'cb3dc3d2b242d16d' },
  { id: 'unNuevoMundo6', opts: { ...BALANCED, portPlacementMode: 'random' }, seed: 'CATAN-58-UNNUEVOM', hash: '559ee74601e8bd0e' },
  { id: 'pescadores4', opts: { ...BALANCED, fishermenMode: 'full' }, seed: 'CATAN-58-PESCADOR', hash: '6cd2115b06265933' },
  { id: 'pescadores6', opts: { ...BALANCED, fishermenMode: 'full' }, seed: 'CATAN-58-PESCADOR', hash: '335f19574e439a0d' },
  { id: 'riosCatan4', opts: { ...BALANCED }, seed: 'CATAN-58-RIOSCATA', hash: 'b69445edb0a99c26' },
  { id: 'riosCatan6', opts: { ...BALANCED }, seed: 'CATAN-58-RIOSCATA', hash: '27f8f6bcab4ead56' },
  { id: 'caravanas4', opts: { ...BALANCED }, seed: 'CATAN-58-CARAVANA', hash: '17c914d9ff1019fd' },
  { id: 'caravanas6', opts: { ...BALANCED }, seed: 'CATAN-58-CARAVANA', hash: '5b0d5c0763ddefa7' },
  { id: 'ataqueBarbaros4', opts: { ...BALANCED }, seed: 'CATAN-58-ATAQUEBA', hash: '09f9008c39eb9b00' },
  { id: 'ataqueBarbaros6', opts: { ...BALANCED }, seed: 'CATAN-58-ATAQUEBA', hash: '7434f9e06280797a' },
  { id: 'mercaderesBarbaros4', opts: { ...BALANCED }, seed: 'CATAN-58-MERCADER', hash: '5af127a67ffa4737' },
  { id: 'mercaderesBarbaros6', opts: { ...BALANCED }, seed: 'CATAN-58-MERCADER', hash: '4e5c9cf483db352c' },
  { id: 'epLandHo4', opts: { ...BALANCED }, seed: 'CATAN-58-EPLANDHO', hash: '57c039d4bf14bbb7' },
  { id: 'epPirateLairs4', opts: { ...BALANCED }, seed: 'CATAN-58-EPPIRATE', hash: '002ba644b4f916e3' },
  { id: 'epPirateLairs6', opts: { ...BALANCED }, seed: 'CATAN-58-EPPIRATE', hash: 'df6ef97c5a79f869' },
  { id: 'epFish4', opts: { ...BALANCED }, seed: 'CATAN-58-EPFISH4', hash: '41cde8eaa1bdf390' },
  { id: 'epFish6', opts: { ...BALANCED }, seed: 'CATAN-58-EPFISH6', hash: '9c35ff029d822f35' },
  { id: 'epSpices4', opts: { ...BALANCED }, seed: 'CATAN-58-EPSPICES', hash: '21a95339cab4409f' },
  { id: 'epSpices6', opts: { ...BALANCED }, seed: 'CATAN-58-EPSPICES', hash: '5b71fb7ebe1a9f50' },
  { id: 'epFull4', opts: { ...BALANCED }, seed: 'CATAN-58-EPFULL4', hash: 'c74c7d3ec750f000' },
  { id: 'epFull6', opts: { ...BALANCED }, seed: 'CATAN-58-EPFULL6', hash: '8681eae1584fc959' },
  { id: 'base', opts: { ...BALANCED, portPlacementMode: 'random' }, seed: 'CATAN-58-BASE-SHUF', hash: '47668ec148d63f1e' },
  { id: 'rumboNuevasOrillas4', opts: { ...BALANCED, portPlacementMode: 'random' }, seed: 'CATAN-58-RUMB-RND', hash: '45d4d45839bcf443' },
  { id: 'desierto6', opts: { ...BALANCED, fishermenMode: 'full' }, seed: 'CATAN-58-DES6-FISH', hash: '9e1cfa37040ee270' },
  // 27 combinaciones oficiales Navegantes + Mercaderes y Bárbaros
  { id: 'riosRumbo3', opts: { ...BALANCED }, seed: 'CATAN-59-RIOSRUMB', hash: 'ad2d20e2acca090f' },
  { id: 'riosRumbo4', opts: { ...BALANCED }, seed: 'CATAN-59-RIOSRUMB', hash: 'e1666c75bd60f78a' },
  { id: 'riosOceania3', opts: { ...BALANCED }, seed: 'CATAN-59-RIOSOCEA', hash: '70666b4bf24ad6de' },
  { id: 'riosOceania4', opts: { ...BALANCED }, seed: 'CATAN-59-RIOSOCEA', hash: '326968db019ee002' },
  { id: 'riosDesierto3', opts: { ...BALANCED }, seed: 'CATAN-59-RIOSDESI', hash: '6aea9721e766f37d' },
  { id: 'riosDesierto4', opts: { ...BALANCED }, seed: 'CATAN-59-RIOSDESI', hash: '8c7233e4b77dcc8b' },
  { id: 'riosPueblo4', opts: { ...BALANCED }, seed: 'CATAN-59-RIOSPUEB', hash: 'b2f36fc19f94e425' },
  { id: 'riosNuevoMundo4', opts: { ...BALANCED }, seed: 'CATAN-59-RIOSNUEV', hash: '3aabdcb7ee556c74' },
  { id: 'caravanasRumbo3', opts: { ...BALANCED }, seed: 'CATAN-59-CARAVANA', hash: '94279e2ef9169609' },
  { id: 'caravanasRumbo4', opts: { ...BALANCED }, seed: 'CATAN-59-CARAVANA', hash: '08273fb33d318e27' },
  { id: 'caravanasIslas3', opts: { ...BALANCED }, seed: 'CATAN-59-CARAVANA', hash: 'd63d5610c2b0ab10' },
  { id: 'caravanasIslas4', opts: { ...BALANCED }, seed: 'CATAN-59-CARAVANA', hash: '9ef6b24d1dced631' },
  { id: 'caravanasDesierto3', opts: { ...BALANCED }, seed: 'CATAN-59-CARAVANA', hash: 'b2e04fabf72047f1' },
  { id: 'caravanasDesierto4', opts: { ...BALANCED }, seed: 'CATAN-59-CARAVANA', hash: 'e0a62d19319b6bc8' },
  { id: 'caravanasPueblo4', opts: { ...BALANCED }, seed: 'CATAN-59-CARAVANA', hash: '322e48bd2e44cc33' },
  { id: 'caravanasNuevoMundo4', opts: { ...BALANCED }, seed: 'CATAN-59-CARAVANA', hash: 'fe0d61fe76f8c959' },
  { id: 'barbarosRumbo3', opts: { ...BALANCED }, seed: 'CATAN-59-BARBAROS', hash: '05f6f87f0abe23bb' },
  { id: 'barbarosRumbo4', opts: { ...BALANCED }, seed: 'CATAN-59-BARBAROS', hash: '68d1f3fc8e2cd48c' },
  { id: 'barbarosDesierto3', opts: { ...BALANCED }, seed: 'CATAN-59-BARBAROS', hash: '372efb64e32c5d10' },
  { id: 'barbarosDesierto4', opts: { ...BALANCED }, seed: 'CATAN-59-BARBAROS', hash: 'ac7df20dc4dbabdc' },
  { id: 'barbarosPueblo4', opts: { ...BALANCED }, seed: 'CATAN-59-BARBAROS', hash: 'df6f3be386c392a6' },
  { id: 'barbarosPiratas4', opts: { ...BALANCED }, seed: 'CATAN-59-BARBAROS', hash: '8f8cb4bfc19e2007' },
  { id: 'barbarosMaravillas4', opts: { ...BALANCED }, seed: 'CATAN-59-BARBAROS', hash: '405f471f61e52238' },
  { id: 'mbRumbo3', opts: { ...BALANCED }, seed: 'CATAN-59-MBRUMBO3', hash: '05b30d39f19e24cb' },
  { id: 'mbRumbo4', opts: { ...BALANCED }, seed: 'CATAN-59-MBRUMBO4', hash: '7915e42d4adeeff5' },
  { id: 'mbDesierto3', opts: { ...BALANCED }, seed: 'CATAN-59-MBDESIER', hash: 'd660002061c91134' },
  { id: 'mbDesierto4', opts: { ...BALANCED }, seed: 'CATAN-59-MBDESIER', hash: '07bce3047317d56d' },
  // 6 combinaciones internas oficiales Mercaderes y Bárbaros (3–4j)
  { id: 'riosCaravanas4', opts: { ...BALANCED }, seed: 'CATAN-59-RIOSCARA', hash: 'dd495acf08f29a41' },
  { id: 'riosBarbaros4', opts: { ...BALANCED }, seed: 'CATAN-59-RIOSBARB', hash: 'ede34f852e25ee89' },
  { id: 'riosMercaderes4', opts: { ...BALANCED }, seed: 'CATAN-59-RIOSMERC', hash: 'be7f4e3d704a663c' },
  { id: 'caravanasBarbaros4', opts: { ...BALANCED }, seed: 'CATAN-59-CARAVANA', hash: 'f2745b7498fa66d9' },
  { id: 'caravanasMercaderes4', opts: { ...BALANCED }, seed: 'CATAN-59-CARAVANA', hash: 'f36d69b712177838' },
  { id: 'barbarosMercaderes4', opts: { ...BALANCED }, seed: 'CATAN-59-BARBAROS', hash: '8c83075592d19bda' }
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
  resourcePipBalance: true,
  centerDesert: true,
  capVertexPips: false,
  noMatchingPort: true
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
