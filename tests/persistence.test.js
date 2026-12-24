#!/usr/bin/env node
/**
 * Pruebas de persistencia (sobres de revisión, fallos inyectados IDB/LS, aborto de transacción,
 * importación atómica), migraciones (botaVieja, sin color habitual, esquema futuro)
 * y presupuesto/rendimiento del solver.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');
const { performance } = require('perf_hooks');

const ROOT = path.resolve(__dirname, '..');
const code = fs.readFileSync(path.join(ROOT, 'main_monolith_v6.js'), 'utf8');

function createHarness() {
  const idbData = new Map();
  const lsData = new Map();
  const faults = {
    idbWriteFail: false,
    idbAbort: false,
    lsWriteFail: false
  };
  const toasts = [];

  const mockIndexedDB = {
    open() {
      const req = {};
      setImmediate(() => {
        const db = {
          objectStoreNames: { contains: () => true },
          createObjectStore() {},
          close() {},
          transaction(_store, mode) {
            const tx = { error: null, oncomplete: null, onerror: null, onabort: null };
            const pendingOps = [];
            tx.objectStore = () => ({
              get(k) {
                const gReq = {};
                setImmediate(() => {
                  gReq.result = idbData.has(k) ? JSON.parse(JSON.stringify(idbData.get(k))) : undefined;
                  if (gReq.onsuccess) gReq.onsuccess();
                });
                return gReq;
              },
              put(v, k) {
                pendingOps.push([k, JSON.parse(JSON.stringify(v))]);
              }
            });
            if (mode === 'readwrite') {
              setImmediate(() => {
                if (faults.idbAbort) {
                  tx.error = Object.assign(new Error('Transaction aborted'), { name: 'AbortError' });
                  if (tx.onabort) tx.onabort();
                  return;
                }
                if (faults.idbWriteFail) {
                  tx.error = Object.assign(new Error('QuotaExceeded'), { name: 'QuotaExceededError' });
                  if (tx.onerror) tx.onerror();
                  return;
                }
                for (const [k, v] of pendingOps) idbData.set(k, v);
                if (tx.oncomplete) tx.oncomplete();
              });
            }
            return tx;
          }
        };
        req.result = db;
        if (req.onsuccess) req.onsuccess();
      });
      return req;
    }
  };

  const mockLocalStorage = {
    getItem(k) { return lsData.has(k) ? lsData.get(k) : null; },
    setItem(k, v) {
      if (faults.lsWriteFail) throw Object.assign(new Error('LS QuotaExceeded'), { name: 'QuotaExceededError' });
      lsData.set(k, String(v));
    },
    removeItem(k) { lsData.delete(k); }
  };

  const sandbox = {
    console, Set, Map, Math, JSON, Object, Array, Number, String, Boolean, Date, RegExp, Error, Promise,
    Uint8Array, Int32Array, URLSearchParams, performance,
    setTimeout, clearTimeout,
    indexedDB: mockIndexedDB,
    localStorage: mockLocalStorage,
    confirm: () => true,
    window: { location: { protocol: 'https:', hostname: 'example.test', search: '', hash: '' }, addEventListener() {} },
    document: {
      getElementById(id) {
        if (id === 'toastHost') {
          return {
            appendChild(el) { toasts.push(el.textContent || ''); }
          };
        }
        return null;
      },
      createElement() {
        return { className: '', textContent: '', style: {}, setAttribute() {}, addEventListener() {}, classList: { add() {} }, remove() {} };
      },
      querySelector() { return null; },
      querySelectorAll() { return []; },
      addEventListener() {},
      documentElement: { style: {} },
      body: { classList: { toggle() {} } }
    },
    navigator: {}
  };

  const modified = code
    .replace('const appState =', 'globalThis.appState =')
    .replace('const SCHEMA_VERSION =', 'globalThis.SCHEMA_VERSION =')
    .replace('async function loadKey(', 'globalThis.loadKey = async function(')
    .replace('async function loadAllData(', 'globalThis.loadAllData = async function(')
    .replace('async function saveKey(', 'globalThis.saveKey = async function(')
    .replace('async function saveKeysAtomic(', 'globalThis.saveKeysAtomic = async function(')
    .replace('function migrateGame(', 'globalThis.migrateGame = function(')
    .replace('function migratePlayer(', 'globalThis.migratePlayer = function(')
    .replace('async function importBackup(', 'globalThis.importBackup = async function(')
    .replace('function generateBoard(', 'globalThis.generateBoard = function(')
    .replace('function evaluateBoardRules(', 'globalThis.evaluateBoardRules = function(')
    .replace('function computeRobberHexId(', 'globalThis.computeRobberHexId = function(')
    .replace('function assignPrintedFramePorts(', 'globalThis.assignPrintedFramePorts = function(');

  const initIdx = modified.indexOf('(async function init() {');
  vm.runInContext(modified.slice(0, initIdx), vm.createContext(sandbox));
  return { sandbox, idbData, lsData, faults, toasts };
}

(async function run() {
  const { sandbox, idbData, lsData, faults } = createHarness();

  // 1. Revisión más reciente gana cuando IDB falla y solo localStorage guarda (R2)
  assert.strictEqual(await sandbox.saveKey('catan_players', [{ id: 'p1', name: 'Ana', color: '#E03C31' }]), true);
  faults.idbWriteFail = true;
  assert.strictEqual(await sandbox.saveKey('catan_players', [{ id: 'p1', name: 'Ana', color: '#E03C31' }, { id: 'p2', name: 'Beto', color: '' }]), true);
  faults.idbWriteFail = false;
  const loaded = await sandbox.loadKey('catan_players', []);
  assert.strictEqual(loaded.length, 2, 'loadKey debe devolver la revisión más reciente (localStorage) y no la copia vieja en IDB');
  assert.strictEqual(loaded[1].name, 'Beto');

  // 2. Aborto de transacción IDB (tx.onabort) NO cuelga la promesa y ambos fallando devuelven false
  faults.idbAbort = true;
  faults.lsWriteFail = true;
  const bothFailed = await sandbox.saveKey('catan_players', [{ id: 'x', name: 'Fail', color: '' }], { silent: true });
  assert.strictEqual(bothFailed, false, 'saveKey debe devolver false cuando IDB aborta y localStorage falla');
  faults.idbAbort = false;
  faults.lsWriteFail = false;

  // 3. migrateGame pasa out.botaVieja a getEffectiveTargetVp (R9)
  const legacyMbFish = sandbox.migrateGame({
    id: 'g1',
    boardId: 'mercaderesBarbaros4',
    expansion: 'Mercaderes y Bárbaros',
    botaVieja: true,
    entries: []
  });
  assert.strictEqual(legacyMbFish.targetVp, 12, 'migrateGame debe calcular 12 PV para mercaderesBarbaros4 + Pescadores (botaVieja)');

  // 4. migratePlayer preserva "Sin color habitual" ('') en vez de sobrescribirlo con #94A3B8
  const noColorPlayer = sandbox.migratePlayer({ id: 'p2', name: 'Beto', color: '' });
  assert.strictEqual(noColorPlayer.color, '', 'migratePlayer debe preservar color vacío');
  const badColorPlayer = sandbox.migratePlayer({ id: 'p3', name: 'Cris', color: 'javascript:alert(1)' });
  assert.strictEqual(badColorPlayer.color, '#94A3B8', 'migratePlayer debe sanear colores inválidos');

  // 5. importBackup atómico: fallo de almacenamiento no muta appState y esquema futuro se rechaza (R3, R11)
  sandbox.appState.players = [{ id: 'p1', name: 'Original', color: '#E03C31' }];
  sandbox.appState.groups = [];
  sandbox.appState.games = [];
  const futureFile = {
    size: 120,
    text: async () => JSON.stringify({ schemaVersion: sandbox.SCHEMA_VERSION + 5, players: [], groups: [], games: [] })
  };
  assert.strictEqual(await sandbox.importBackup(futureFile, 'replace'), false, 'Debe rechazar respaldo con schemaVersion futuro');
  assert.strictEqual(sandbox.appState.players[0].name, 'Original', 'appState no debe mutarse al rechazar esquema futuro');

  faults.idbWriteFail = true;
  faults.lsWriteFail = true;
  const validFile = {
    size: 200,
    text: async () => JSON.stringify({
      schemaVersion: sandbox.SCHEMA_VERSION,
      players: [{ id: 'p9', name: 'Nuevo', color: '' }],
      groups: [],
      games: []
    })
  };
  assert.strictEqual(await sandbox.importBackup(validFile, 'replace'), false, 'importBackup debe devolver false si falla persistencia');
  assert.strictEqual(sandbox.appState.players[0].name, 'Original', 'importBackup fallido no debe mutar appState');
  faults.idbWriteFail = false;
  faults.lsWriteFail = false;

  // 5b. Si falla el respaldo premigración, se bloquean guardados destructivos hasta confirmar respaldo
  {
    const hMig = createHarness();
    const legacyPlayers = [{ id: 'p-old', name: 'Legacy', color: 'not-a-color' }];
    hMig.lsData.set('catan_players', JSON.stringify(legacyPlayers));
    hMig.faults.idbWriteFail = true;
    hMig.faults.lsWriteFail = true;
    await hMig.sandbox.loadAllData();
    const blockedSave = await hMig.sandbox.saveKey('catan_players', [{ id: 'p-new', name: 'Overwrite', color: '' }], { silent: true });
    assert.strictEqual(blockedSave, false, 'saveKey debe bloquearse cuando el respaldo premigración no pudo guardarse');
    assert.deepStrictEqual(JSON.parse(hMig.lsData.get('catan_players')), legacyPlayers, 'Los datos originales en disco no deben sobrescribirse sin respaldo');

    hMig.faults.idbWriteFail = false;
    hMig.faults.lsWriteFail = false;
    const recoveredSave = await hMig.sandbox.saveKey('catan_players', [{ id: 'p-new', name: 'Recovered', color: '' }], { silent: true });
    assert.strictEqual(recoveredSave, true, 'Al recuperarse el almacenamiento, debe confirmar respaldo premigración y permitir guardar');
    const savedBackup = await hMig.sandbox.loadKey(`catan_premigration_backup_v${hMig.sandbox.SCHEMA_VERSION}`, null);
    assert.ok(savedBackup && savedBackup.players && savedBackup.players[0].id === 'p-old', 'El respaldo premigración recuperado debe conservar los datos originales');
  }

  // 5c. saveKeysAtomic con window.storage hace rollback de la 1.ª clave si falla la 2.ª
  {
    const hWin = createHarness();
    const winStore = new Map([['catan_players', JSON.stringify({ _catanEnv: 1, rev: 1, data: [{ id: 'p1', name: 'Prev' }] })]]);
    let failOnKey = 'catan_groups';
    hWin.sandbox.window.storage = {
      async get(k) { return winStore.has(k) ? { value: winStore.get(k) } : null; },
      async set(k, v) {
        if (k === failOnKey) throw new Error('window.storage simulated failure');
        winStore.set(k, v);
      },
      async delete(k) { winStore.delete(k); }
    };
    const atomicOk = await hWin.sandbox.saveKeysAtomic([
      ['catan_players', [{ id: 'p1', name: 'Mutated' }]],
      ['catan_groups', [{ id: 'g1', name: 'Boom' }]]
    ], { silent: true });
    assert.strictEqual(atomicOk, false, 'saveKeysAtomic en window.storage debe devolver false al fallar la 2.ª clave');
    assert.strictEqual(JSON.parse(winStore.get('catan_players')).data[0].name, 'Prev', 'window.storage debe revertir la 1.ª clave al valor previo');
    assert.strictEqual(winStore.has('catan_groups'), false, 'window.storage no debe dejar la 2.ª clave escrita');
  }

  // 6. Rendimiento, presupuesto de tiempo y cero violaciones en escenarios pesados (R1, R7, R32, R34)
  const heavyOpts = {
    noSameAdjacent: true,
    noRedAdjacent: true,
    noSameNumberAdjacent: true,
    noSameResourceNumber: true,
    noTwoTwelveAdjacent: true,
    pipBalance: true,
    resourcePipBalance: true,
    pipAttempts: 30
  };
  for (const id of ['ataqueBarbaros6', 'unNuevoMundo6', 'cuatroIslas', 'riosRumbo3']) {
    const t0 = performance.now();
    const b = sandbox.generateBoard(id, heavyOpts, 'PERF-REGRESSION-0');
    const dt = performance.now() - t0;
    assert.ok(b, `${id} debe generar tablero válido`);
    assert.strictEqual(b.relaxed, false, `${id} debe resolver sin relajar reglas`);
    const evalRes = sandbox.evaluateBoardRules({ ...b, opts: heavyOpts });
    assert.strictEqual(evalRes.violations.length, 0, `${id} no debe tener violaciones de reglas`);
    assert.ok(dt < 2500, `${id} excedió el presupuesto de regresión (${dt.toFixed(1)} ms)`);
  }

  // Verificar que timeBudgetMs detiene intentos adicionales de forma controlada devolviendo tablero válido
  const tBudget0 = performance.now();
  const budgeted = sandbox.generateBoard('unNuevoMundo6', { ...heavyOpts, timeBudgetMs: 120 }, 'BUDGET-TEST');
  const budgetDt = performance.now() - tBudget0;
  assert.ok(budgeted && budgeted.hexes.length > 0, 'timeBudgetMs debe devolver tablero válido');
  assert.ok(budgetDt < 1500, `timeBudgetMs tardó demasiado (${budgetDt.toFixed(1)} ms)`);

  // 7. Regresiones de motor (Tanda 3): dual 2/12, ladrón en '2/12', allowRedOnGold en 1 región y guard en assignPrintedFramePorts
  {
    // 7a. Dos fichas 12 adyacentes bajo dualTwoTwelve deben detectarse como violación twoTwelve
    const dualBoard = {
      template: { id: 'mockDual', dualTwoTwelve: true },
      hexes: [{ id: 0, x: 0, y: 0 }, { id: 1, x: 100, y: 0 }],
      adjacency: [[1], [0]],
      resourceAssignment: ['wood', 'wheat'],
      numberAssignment: [12, 12],
      opts: { noTwoTwelveAdjacent: true }
    };
    const dualEval = sandbox.evaluateBoardRules(dualBoard);
    assert.ok(dualEval.violations.some(v => v.code === 'twoTwelve'), 'dualTwoTwelve debe marcar 12 adyacente a 12 como twoTwelve');

    // 7b. computeRobberHexId debe localizar la ficha string '2/12' si no hay desierto/pantano
    const robberId = sandbox.computeRobberHexId({
      template: { id: 'mockStrDual' },
      hexes: [{ id: 0 }, { id: 1 }],
      resourceAssignment: ['wood', 'wheat'],
      numberAssignment: [5, '2/12'],
      opts: {}
    });
    assert.strictEqual(robberId, 1, 'computeRobberHexId debe ubicar el ladrón en la ficha string 2/12');

    // 7c. evaluateBoardRules debe respetar template.allowRedOnGold en plantillas de una sola región
    const singleGoldEval = sandbox.evaluateBoardRules({
      template: { id: 'mockSingleGold', allowRedOnGold: true },
      hexes: [{ id: 0, x: 0, y: 0 }],
      adjacency: [[]],
      resourceAssignment: ['gold'],
      numberAssignment: [6],
      opts: {}
    });
    assert.strictEqual(singleGoldEval.violations.some(v => v.code === 'redOnGold'), false, 'template.allowRedOnGold no debe reportar redOnGold');

    // 7d. assignPrintedFramePorts con layout inconsistente debe devolver null sin lanzar TypeError
    const bBase = sandbox.generateBoard('base', { pipBalance: false }, 'PORT-GUARD');
    const badLayout = {
      ...bBase.template.framePortLayout,
      basePieces: bBase.template.framePortLayout.basePieces.slice(0, 2)
    };
    const guarded = sandbox.assignPrintedFramePorts(
      bBase.hexes, bBase.resourceAssignment, badLayout, Math.random, { portPlacementMode: 'random' }
    );
    assert.strictEqual(guarded, null, 'assignPrintedFramePorts debe devolver null si faltan piezas base/ext en el layout');
  }

  console.log('✅ Pruebas de persistencia, fallos inyectados, migraciones y rendimiento del solver superadas.');
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
