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
    .replace('function migrateGroup(', 'globalThis.migrateGroup = function(')
    .replace('function migrateCollection(', 'globalThis.migrateCollection = function(')
    .replace('function getDeviceId(', 'globalThis.getDeviceId = function(')
    .replace('function getSyncOutbox(', 'globalThis.getSyncOutbox = function(')
    .replace('async function clearOutboxEntries(', 'globalThis.clearOutboxEntries = async function(')
    .replace('function getTombstones(', 'globalThis.getTombstones = function(')
    .replace('function purgeExpiredTombstones(', 'globalThis.purgeExpiredTombstones = function(')
    .replace('function resolveLwwRecord(', 'globalThis.resolveLwwRecord = function(')
    .replace('function mergeCollectionsForCloud(', 'globalThis.mergeCollectionsForCloud = function(')
    .replace('async function applyRemoteSyncSnapshot(', 'globalThis.applyRemoteSyncSnapshot = async function(')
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

  // 8. V7 Fase 7.0: Schema v4 (updatedAt/deletedAt/deviceId), tombstones, outbox persistente y reconciliación LWW
  {
    const hSync = createHarness();
    const s = hSync.sandbox;
    assert.strictEqual(s.SCHEMA_VERSION, 4, 'SCHEMA_VERSION debe ser 4 en V7 Fase 7.0');

    // 8a. Migración v3 -> v4 idempotente y determinista
    const m1 = s.migrateCollection([{ id: 'p1', name: 'Ana', color: '#E03C31' }], s.migratePlayer);
    assert.strictEqual(m1.changed, true, 'Jugador legado v3 debe migrar a v4');
    assert.strictEqual(m1.out[0].schemaVersion, 4);
    assert.strictEqual(m1.out[0].deletedAt, null);
    assert.ok(m1.out[0].updatedAt, 'Debe asignar updatedAt determinista');
    const m2 = s.migrateCollection(m1.out, s.migratePlayer);
    assert.strictEqual(m2.changed, false, 'Re-migrar un registro v4 no debe marcar changed');

    // 8b. Outbox automático + tombstones al crear/editar/borrar + clearOutboxEntries
    await s.loadAllData();
    assert.strictEqual(s.getSyncOutbox().length, 0, 'Outbox inicial debe estar vacío');
    const pA = { id: 'pA', name: 'Ana', color: '#E03C31' };
    const pB = { id: 'pB', name: 'Luis', color: '#2E75B6' };
    assert.strictEqual(await s.saveKey('catan_players', [pA, pB], { silent: true }), true);
    assert.ok(pA.updatedAt && pA.deviceId === s.getDeviceId(), 'saveKey debe sellar updatedAt y deviceId en los registros');
    assert.strictEqual(s.getSyncOutbox().filter(o => o.op === 'upsert').length, 2, 'Crear 2 jugadores debe encolar 2 upserts');

    // Borrar pB debe crear tombstone y reemplazar operación en outbox por delete
    assert.strictEqual(await s.saveKey('catan_players', [pA], { silent: true }), true);
    const tombs = s.getTombstones();
    assert.ok(tombs.players.pB && tombs.players.pB.deletedAt, 'Borrar pB debe registrar tombstone en catan_tombstones');
    const opB = s.getSyncOutbox().find(o => o.key === 'players:pB');
    assert.strictEqual(opB && opB.op, 'delete', 'Outbox debe reflejar op=delete para pB');

    await s.clearOutboxEntries(['players:pA', 'players:pB']);
    assert.strictEqual(s.getSyncOutbox().length, 0, 'clearOutboxEntries debe limpiar entradas confirmadas');

    // 8c. Purga de tombstones > 90 días
    const nowMs = Date.parse('2026-12-23T12:00:00.000Z');
    const { tombstones: purgedTombs, purged } = s.purgeExpiredTombstones({
      players: {
        oldP: { id: 'oldP', deletedAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z' },
        freshP: { id: 'freshP', deletedAt: '2026-12-01T00:00:00.000Z', updatedAt: '2026-12-01T00:00:00.000Z' }
      },
      groups: {},
      games: {}
    }, nowMs);
    assert.strictEqual(purged, 1, 'Debe purgar exactamente 1 tombstone con > 90 días');
    assert.ok(!purgedTombs.players.oldP && purgedTombs.players.freshP, 'Debe conservar el tombstone reciente');

    // 8d. LWW determinista + desempate por deviceId
    assert.strictEqual(s.resolveLwwRecord(
      { updatedAt: '2026-12-23T10:00:00.000Z', deviceId: 'dev-a' },
      { updatedAt: '2026-12-23T11:00:00.000Z', deviceId: 'dev-a' }
    ), 'remote');
    assert.strictEqual(s.resolveLwwRecord(
      { updatedAt: '2026-12-23T10:00:00.000Z', deviceId: 'dev-a' },
      { updatedAt: '2026-12-23T10:00:00.000Z', deviceId: 'dev-b' }
    ), 'remote', 'En empate exacto de updatedAt, deviceId mayor debe ganar de forma determinista');

    // 8e. First-Login Merge: fusión por nombre con remapeo + tombstone remoto gana + edición local más nueva revive + conflicto
    const merged = s.mergeCollectionsForCloud(
      {
        players: [
          { id: 'loc-ana', name: 'Ana', color: '#E03C31', updatedAt: '2026-12-20T10:00:00.000Z', deviceId: 'dev-1' },
          { id: 'p-del', name: 'BorradoRemoto', color: '', updatedAt: '2026-12-20T10:00:00.000Z', deviceId: 'dev-1' },
          { id: 'p-rev', name: 'RevividoLocal', color: '', updatedAt: '2026-12-22T10:00:00.000Z', deviceId: 'dev-1' }
        ],
        groups: [{ id: 'gr1', name: 'Mesa', playerIds: ['loc-ana'], updatedAt: '2026-12-20T10:00:00.000Z', deviceId: 'dev-1' }],
        games: [
          { id: 'gm-loc', date: '2026-12-20', entries: [{ playerId: 'loc-ana', name: 'Ana', points: 10, winner: true }], updatedAt: '2026-12-20T10:00:00.000Z', deviceId: 'dev-1' },
          { id: 'gm-conf', date: '2026-12-21', entries: [{ playerId: 'loc-ana', name: 'Ana', points: 9, winner: false }], updatedAt: '2026-12-21T10:00:00.000Z', deviceId: 'dev-1' }
        ],
        tombstones: { players: {}, groups: {}, games: {} }
      },
      {
        players: [
          { id: 'rem-ana', name: 'ana', color: '#2E75B6', updatedAt: '2026-12-21T10:00:00.000Z', deletedAt: null, deviceId: 'dev-2' },
          { id: 'p-del', deletedAt: '2026-12-21T12:00:00.000Z', updatedAt: '2026-12-21T12:00:00.000Z', deviceId: 'dev-2' },
          { id: 'p-rev', deletedAt: '2026-12-21T12:00:00.000Z', updatedAt: '2026-12-21T12:00:00.000Z', deviceId: 'dev-2' }
        ],
        groups: [],
        games: [
          { id: 'gm-conf', date: '2026-12-21', entries: [{ playerId: 'rem-ana', name: 'Ana', points: 10, winner: true }], updatedAt: '2026-12-22T12:00:00.000Z', deletedAt: null, deviceId: 'dev-2' }
        ]
      },
      { mergePlayersByName: true }
    );
    assert.strictEqual(merged.nameCollisions.length, 1, 'Debe detectar colisión de nombre Ana');
    assert.ok(merged.players.some(p => p.id === 'rem-ana') && !merged.players.some(p => p.id === 'loc-ana'), 'Debe unificar loc-ana en rem-ana');
    assert.strictEqual(merged.groups[0].playerIds[0], 'rem-ana', 'Debe remapear playerId en grupos');
    assert.strictEqual(merged.games.find(g => g.id === 'gm-loc').entries[0].playerId, 'rem-ana', 'Debe remapear playerId en partidas');
    assert.ok(!merged.players.some(p => p.id === 'p-del') && merged.tombstones.players['p-del'], 'Tombstone remoto más nuevo debe eliminar p-del');
    assert.ok(merged.players.some(p => p.id === 'p-rev') && merged.toUpload.players.some(p => p.id === 'p-rev'), 'Edición local más nueva debe prevalecer sobre tombstone remoto y subirse');
    assert.strictEqual(merged.conflicts.length, 1, 'Debe registrar conflicto en gm-conf cuando gana la versión remota');

    // 8f. applyRemoteSyncSnapshot NO debe volver a encolar cambios en outbox
    assert.strictEqual(await s.applyRemoteSyncSnapshot(merged), true);
    assert.strictEqual(s.getSyncOutbox().length, 0, 'applyRemoteSyncSnapshot no debe generar bucle en outbox');
    assert.strictEqual(s.appState.players.some(p => p.id === 'rem-ana'), true);

    // 8g. Avatares locales privados (solo IndexedDB, saneamiento estricto, sin localStorage ni outbox)
    const samplePng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
    assert.strictEqual(s.sanitizeAvatarDataUrl('data:image/svg+xml;base64,PHN2Zz48L3N2Zz4='), '', 'Debe rechazar SVG data URLs');
    assert.strictEqual(s.sanitizeAvatarDataUrl('https://evil.example/a.png'), '', 'Debe rechazar URLs remotas');
    assert.strictEqual(s.sanitizeAvatarDataUrl(samplePng), samplePng, 'Debe aceptar PNG base64 válido');
    assert.strictEqual(await s.savePlayerAvatar('loc-ana', samplePng), true, 'savePlayerAvatar debe persistir en IDB');
    assert.strictEqual(s.getPlayerAvatar('loc-ana'), samplePng, 'getPlayerAvatar debe devolver el avatar guardado');
    assert.strictEqual(s.localStorage.getItem('catan_player_avatars_local'), null, 'Los avatares NO deben escribirse en localStorage');
    assert.strictEqual(s.getSyncOutbox().length, 0, 'Guardar un avatar local NO debe encolar nada en catan_sync_outbox');
    assert.strictEqual(await s.remapLocalAvatars({ 'loc-ana': 'rem-ana' }), true, 'remapLocalAvatars debe migrar avatar al nuevo ID');
    assert.strictEqual(s.getPlayerAvatar('loc-ana'), '', 'ID anterior no debe conservar avatar tras remap');
    assert.strictEqual(s.getPlayerAvatar('rem-ana'), samplePng, 'Nuevo ID debe conservar el avatar local');
    assert.strictEqual(await s.deletePlayerAvatar('rem-ana'), true, 'deletePlayerAvatar debe borrar el avatar');
    assert.strictEqual(s.getPlayerAvatar('rem-ana'), '', 'El avatar borrado no debe quedar huérfano');

    // 8h. Purga de avatares huérfanos (pruneLocalAvatars) y rollback ante fallo de IndexedDB (F3 / F6)
    assert.strictEqual(await s.savePlayerAvatar('rem-ana', samplePng), true);
    assert.strictEqual(await s.savePlayerAvatar('orphan-p', samplePng), true);
    assert.strictEqual(await s.pruneLocalAvatars(['rem-ana']), true, 'pruneLocalAvatars debe purgar IDs ausentes');
    assert.strictEqual(s.getPlayerAvatar('rem-ana'), samplePng, 'pruneLocalAvatars debe conservar avatares de jugadores activos');
    assert.strictEqual(s.getPlayerAvatar('orphan-p'), '', 'pruneLocalAvatars debe eliminar avatares huérfanos');
    // Fallo inyectado en IDB al guardar avatar: devuelve false y revierte appState.playerAvatars
    const hFailAv = createHarness();
    hFailAv.faults.idbWriteFail = true;
    const failSaveAv = await hFailAv.sandbox.savePlayerAvatar('p-quota', samplePng);
    assert.strictEqual(failSaveAv, false, 'savePlayerAvatar debe devolver false si falla IndexedDB');
    assert.strictEqual(hFailAv.sandbox.getPlayerAvatar('p-quota'), '', 'Tras fallo IDB debe revertirse appState.playerAvatars');

    // 8i. Parámetros de encuadre/rotación de avatar (V7.5.2+) y validación de loadImageFromDataUrl
    assert.deepStrictEqual(
      { ...s.normalizeAvatarCropParams({ zoom: 5, panX: -2, panY: 3, rotation: -90 }) },
      { zoom: 4, panX: -1, panY: 1, rotation: 270 },
      'normalizeAvatarCropParams debe acotar zoom 0.6..4, pan -1..1 y normalizar rotación negativa'
    );
    assert.deepStrictEqual(
      { ...s.normalizeAvatarCropParams({ zoom: 0.2, panX: NaN, panY: 0.25, rotation: 450 }) },
      { zoom: 0.6, panX: 0, panY: 0.25, rotation: 90 },
      'normalizeAvatarCropParams debe ajustar zoom mínimo (0.6), NaN y rotaciones > 360°'
    );
    const mPortraitTop = s.computeAvatarCropMetrics({ naturalWidth: 1000, naturalHeight: 2000 }, { zoom: 1, panX: 0, panY: -1, rotation: 0 });
    assert.strictEqual(mPortraitTop.maxOffX, 0, 'Foto vertical en zoom 1× tiene maxOffX = 0');
    assert.strictEqual(mPortraitTop.maxOffY, 500, 'Foto vertical 1000×2000 en zoom 1× tiene maxOffY = 500');
    assert.strictEqual(mPortraitTop.centerY, 500, 'panY = -1 debe alinear exactamente con el borde superior');
    const mPortraitBot = s.computeAvatarCropMetrics({ naturalWidth: 1000, naturalHeight: 2000 }, { zoom: 1, panX: 0, panY: 1, rotation: 0 });
    assert.strictEqual(mPortraitBot.centerY, 1500, 'panY = 1 debe alinear exactamente con el borde inferior');
    const mZoomOut = s.computeAvatarCropMetrics({ naturalWidth: 737, naturalHeight: 1600 }, { zoom: 0.8, panX: 0, panY: -1, rotation: 0 });
    assert.ok(mZoomOut.cropSide > 920 && mZoomOut.cropSide < 922, 'Zoom 0.8× debe ampliar el encuadre vertical a ~921 px');
    assert.ok(mZoomOut.maxOffX > 90, 'Zoom < 1× debe habilitar ajuste horizontal suave');
    const mRotZoom = s.computeAvatarCropMetrics({ naturalWidth: 2000, naturalHeight: 1000 }, { zoom: 2, panX: 0, panY: -1, rotation: 90 });
    assert.strictEqual(mRotZoom.effW, 1000);
    assert.strictEqual(mRotZoom.effH, 2000);
    assert.strictEqual(mRotZoom.cropSide, 500);
    assert.strictEqual(mRotZoom.centerY, 250, 'Con rotación 90° y zoom 2×, panY = -1 debe alcanzar el tope superior');
    let svgRejected = false;
    try { await s.loadImageFromDataUrl('data:image/svg+xml;base64,PHN2Zz48L3N2Zz4='); } catch (_) { svgRejected = true; }
    assert.strictEqual(svgRejected, true, 'loadImageFromDataUrl debe rechazar SVG data URLs');
  }

  console.log('✅ Pruebas de persistencia, fallos inyectados, migraciones y rendimiento del solver superadas.');
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
