#!/usr/bin/env node
/**
 * Pruebas de sincronización Local-First V7 (2 dispositivos, First-Login Merge,
 * cola offline + tombstones, delta pull, fallos transitorios, cierre de sesión,
 * borrado de cuenta en nube y verificación estática de firestore.rules).
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const ROOT = path.resolve(__dirname, '..');
const code = fs.readFileSync(path.join(ROOT, 'main_monolith_v6.js'), 'utf8');

function createCloudBackend() {
  const users = new Map(); // uid -> { profile, players: Map, groups: Map, games: Map }
  let failNextBatch = false;
  let accountDeleted = false;
  let fetchCalls = 0;

  function ensureUser(uid) {
    if (!users.has(uid)) {
      users.set(uid, { profile: null, players: new Map(), groups: new Map(), games: new Map() });
    }
    return users.get(uid);
  }

  function createAdapterForDevice(initialUser = null) {
    let currentUser = initialUser;
    const listeners = new Set();
    const notify = () => listeners.forEach(fn => fn(currentUser));
    return {
      onAuthStateChanged(cb) {
        listeners.add(cb);
        cb(currentUser);
        return () => listeners.delete(cb);
      },
      async checkRedirectResult() { return null; },
      async signInWithGoogle() {
        currentUser = { uid: 'uid-test-1', email: 'catan@example.test', displayName: 'Jugador Nube', photoURL: '' };
        notify();
        return currentUser;
      },
      async signInWithEmail(email) {
        currentUser = { uid: 'uid-test-1', email, displayName: '', photoURL: '' };
        notify();
        return currentUser;
      },
      async signUpWithEmail(email) {
        currentUser = { uid: 'uid-test-1', email, displayName: '', photoURL: '' };
        notify();
        return currentUser;
      },
      async sendPasswordReset() {},
      async signOut() {
        currentUser = null;
        notify();
      },
      async fetchProfileDoc(uid) {
        fetchCalls++;
        const u = ensureUser(uid);
        return u.profile ? JSON.parse(JSON.stringify(u.profile)) : null;
      },
      async saveProfileDoc(uid, data) {
        ensureUser(uid).profile = JSON.parse(JSON.stringify(data));
      },
      async fetchCollection(uid, col, sinceIso = null) {
        fetchCalls++;
        const store = ensureUser(uid)[col];
        const out = [];
        for (const doc of store.values()) {
          if (!sinceIso || (doc.updatedAt && doc.updatedAt > sinceIso)) {
            out.push(JSON.parse(JSON.stringify(doc)));
          }
        }
        out.sort((a, b) => String(a.updatedAt || '').localeCompare(String(b.updatedAt || '')));
        return out;
      },
      async batchWriteOps(uid, ops) {
        if (failNextBatch) {
          failNextBatch = false;
          throw new Error('Simulated Firestore transient outage');
        }
        const u = ensureUser(uid);
        for (const op of ops) {
          if (op.col === '__profile') {
            u.profile = op.hardDelete ? null : JSON.parse(JSON.stringify(op.data));
          } else if (op.hardDelete) {
            u[op.col].delete(op.docId);
          } else {
            u[op.col].set(op.docId, JSON.parse(JSON.stringify(op.data)));
          }
        }
      },
      async deleteAllUserDocs(uid) {
        const u = ensureUser(uid);
        u.profile = null;
        u.players.clear();
        u.groups.clear();
        u.games.clear();
      },
      async deleteAccount() {
        accountDeleted = true;
        currentUser = null;
      }
    };
  }

  return {
    users,
    ensureUser,
    createAdapterForDevice,
    setFailNextBatch(v) { failNextBatch = v; },
    isAccountDeleted() { return accountDeleted; },
    getFetchCalls() { return fetchCalls; }
  };
}

function createDeviceSandbox({ protocol = 'https:', hostname = 'nanomasterelite.github.io', online = true } = {}) {
  const ls = new Map();
  const idbData = new Map();
  const nav = { onLine: online };
  const winListeners = new Map();

  const mockIndexedDB = {
    open() {
      const req = {};
      setImmediate(() => {
        const db = {
          objectStoreNames: { contains: () => true },
          createObjectStore() {},
          transaction() {
            const tx = {
              objectStore() {
                return {
                  get(k) {
                    const r = {};
                    setImmediate(() => { r.result = idbData.get(k); r.onsuccess && r.onsuccess(); });
                    return r;
                  },
                  put(v, k) { idbData.set(k, v); }
                };
              }
            };
            setImmediate(() => { tx.oncomplete && tx.oncomplete(); });
            return tx;
          }
        };
        req.result = db;
        req.onsuccess && req.onsuccess();
      });
      return req;
    }
  };

  const sandbox = {
    console, Set, Map, Math, JSON, Object, Array, Number, String, Boolean, Date, RegExp, Error, Promise,
    setTimeout, clearTimeout,
    indexedDB: mockIndexedDB,
    localStorage: {
      getItem(k) { return ls.has(k) ? ls.get(k) : null; },
      setItem(k, v) { ls.set(k, String(v)); },
      removeItem(k) { ls.delete(k); }
    },
    sessionStorage: {
      _m: new Map(),
      getItem(k) { return this._m.get(k) ?? null; },
      setItem(k, v) { this._m.set(k, String(v)); },
      removeItem(k) { this._m.delete(k); }
    },
    navigator: nav,
    window: {
      location: { protocol, hostname, search: '', hash: '' },
      addEventListener(ev, fn) {
        if (!winListeners.has(ev)) winListeners.set(ev, []);
        winListeners.get(ev).push(fn);
      }
    },
    document: {
      visibilityState: 'visible',
      getElementById() { return null; },
      querySelector() { return null; },
      querySelectorAll() { return []; },
      addEventListener() {},
      documentElement: { style: {} },
      body: { classList: { toggle() {} } }
    }
  };
  sandbox.globalThis = sandbox;

  const modified = code
    .replace('const appState =', 'globalThis.appState =')
    .replace('const cloudSyncState =', 'globalThis.cloudSyncState =');
  const initIdx = modified.indexOf('(async function init() {');
  vm.runInContext(modified.slice(0, initIdx), vm.createContext(sandbox));
  return { sandbox, ls, nav };
}

(async function run() {
  // 1. En file:// el origen no soporta nube y no hace llamadas de red
  {
    const devFile = createDeviceSandbox({ protocol: 'file:', hostname: '' });
    assert.strictEqual(devFile.sandbox.isCloudOriginSupported(), false, 'file:// no debe habilitar sincronización en la nube');
    assert.strictEqual(devFile.sandbox.isCloudConfigured(), false, 'file:// no debe considerarse configurado');
    await devFile.sandbox.loadAllData();
    await devFile.sandbox.initCloudSync();
    assert.strictEqual(devFile.sandbox.getCloudSyncState().status, 'local');
  }

  // 2. Sin iniciar sesión (catan_cloud_enabled=false), initCloudSync hace 0 llamadas de red
  const cloud = createCloudBackend();
  {
    const devIdle = createDeviceSandbox();
    devIdle.sandbox.setFirebaseAdapterOverride(cloud.createAdapterForDevice(null));
    await devIdle.sandbox.loadAllData();
    await devIdle.sandbox.initCloudSync();
    assert.strictEqual(cloud.getFetchCalls(), 0, 'Sin sesión activa no debe consultar Firestore');
    assert.strictEqual(devIdle.sandbox.getCloudSyncState().status, 'local');
  }

  // 3. First-Login Merge (PC) + sincronización offline/online + Delta Pull (Móvil)
  const cloudUser = cloud.ensureUser('uid-test-1');
  cloudUser.players.set('rem-ana', {
    id: 'rem-ana', name: 'Ana', color: '#E03C31',
    updatedAt: '2026-12-20T10:00:00.000Z', deletedAt: null, deviceId: 'dev-cloud', schemaVersion: 4
  });
  cloudUser.games.set('gm-rem', {
    id: 'gm-rem', date: '2026-12-20', expansion: 'Catán Estándar', targetVp: 10,
    entries: [{ playerId: 'rem-ana', name: 'Ana', points: 10, winner: true }],
    updatedAt: '2026-12-20T10:05:00.000Z', deletedAt: null, deviceId: 'dev-cloud', schemaVersion: 4
  });

  const devA = createDeviceSandbox();
  devA.sandbox.setFirebaseAdapterOverride(cloud.createAdapterForDevice(null));
  await devA.sandbox.loadAllData();
  await devA.sandbox.saveKeysAtomic([
    ['catan_players', [
      { id: 'loc-ana', name: 'ana', color: '#2E75B6' },
      { id: 'loc-luis', name: 'Luis', color: '#2E75B6' }
    ]],
    ['catan_groups', [{ id: 'gr-1', name: 'Grupo PC', playerIds: ['loc-ana', 'loc-luis'] }]],
    ['catan_games', [{ id: 'gm-loc', date: '2026-12-21', expansion: 'Catán Estándar', targetVp: 10, entries: [{ playerId: 'loc-ana', name: 'Ana', points: 10, winner: true }] }]]
  ], { silent: true });
  devA.sandbox.appState.players = await devA.sandbox.loadKey('catan_players', []);
  devA.sandbox.appState.groups = await devA.sandbox.loadKey('catan_groups', []);
  devA.sandbox.appState.games = await devA.sandbox.loadKey('catan_games', []);

  await devA.sandbox.initCloudSync();
  const localSampleAvatar = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
  await devA.sandbox.savePlayerAvatar('loc-ana', localSampleAvatar);
  await devA.sandbox.signInCloudWithGoogle();

  // Verificar fusión inicial en PC y subida a la nube (garantizando que el avatar local NUNCA sube a Firestore y se remapea localmente)
  assert.strictEqual(devA.sandbox.getPlayerAvatar('rem-ana'), localSampleAvatar, 'El avatar local de loc-ana debe remapearse a rem-ana tras el merge');
  assert.strictEqual(devA.sandbox.getPlayerAvatar('loc-ana'), '', 'loc-ana no debe dejar avatar huérfano');
  for (const [, pDoc] of cloudUser.players.entries()) {
    assert.strictEqual('avatar' in pDoc || 'photo' in pDoc || 'photoURL' in pDoc || 'localAvatars' in pDoc, false, 'Firestore NUNCA debe recibir campos de avatar/foto de jugador');
  }
  assert.strictEqual(devA.sandbox.appState.players.length, 2, 'PC debe quedar con Ana unificada + Luis');
  assert.ok(devA.sandbox.appState.players.some(p => p.id === 'rem-ana'), 'loc-ana debe unificarse con rem-ana');
  assert.strictEqual(devA.sandbox.appState.games.length, 2, 'PC debe tener gm-rem y gm-loc');
  assert.strictEqual(devA.sandbox.appState.groups[0].playerIds.includes('rem-ana'), true, 'Grupo debe remapear loc-ana -> rem-ana');
  assert.ok(cloudUser.games.has('gm-loc'), 'gm-loc debe haberse subido a Firestore');
  assert.ok(cloudUser.players.has('loc-luis'), 'loc-luis debe haberse subido a Firestore');
  assert.ok(await devA.sandbox.loadKey('catan_autobackup_before_cloud_merge', null), 'Debe existir respaldo local previo al merge');

  // 4. Dispositivo B (Móvil) inicia sesión y recibe todo
  const devB = createDeviceSandbox();
  devB.sandbox.setFirebaseAdapterOverride(cloud.createAdapterForDevice(null));
  await devB.sandbox.loadAllData();
  await devB.sandbox.initCloudSync();
  await devB.sandbox.signInCloudWithGoogle();
  assert.strictEqual(devB.sandbox.appState.players.length, 2, 'Móvil debe recibir los 2 jugadores');
  assert.strictEqual(devB.sandbox.appState.games.length, 2, 'Móvil debe recibir las 2 partidas');

  // 5. PC se desconecta (offline), crea una partida nueva y borra a Luis (tombstone)
  devA.nav.onLine = false;
  const nextPlayersA = devA.sandbox.appState.players.filter(p => p.id !== 'loc-luis');
  const nextGamesA = [...devA.sandbox.appState.games, {
    id: 'gm-offline', date: '2026-12-23', expansion: 'Navegantes', targetVp: 12,
    tags: ['close_finish', 'comeback'],
    note: 'Victoria en el último turno',
    entries: [{ playerId: 'rem-ana', name: 'Ana', points: 12, winner: true }]
  }];
  assert.strictEqual(await devA.sandbox.saveKeysAtomic([
    ['catan_players', nextPlayersA],
    ['catan_games', nextGamesA]
  ], { silent: true }), true);
  devA.sandbox.appState.players = nextPlayersA;
  devA.sandbox.appState.games = nextGamesA;
  assert.ok(devA.sandbox.getSyncOutbox().length >= 2, 'Cambios offline deben quedar en outbox');

  // Fallo transitorio al reconectar -> error pero conserva outbox
  devA.nav.onLine = true;
  cloud.setFailNextBatch(true);
  const failedPush = await devA.sandbox.pushOutboxNow();
  assert.strictEqual(failedPush.ok, false);
  assert.strictEqual(devA.sandbox.getCloudSyncState().status, 'error');
  assert.ok(devA.sandbox.getSyncOutbox().length >= 2, 'El outbox no debe perderse tras error transitorio');

  // Reintento exitoso -> sube a Firestore y vacía outbox
  const okPush = await devA.sandbox.pushOutboxNow();
  assert.strictEqual(okPush.ok, true);
  assert.strictEqual(devA.sandbox.getSyncOutbox().length, 0);
  assert.strictEqual(cloudUser.players.get('loc-luis')?.deletedAt != null, true, 'El tombstone de Luis debe subirse a Firestore');
  assert.ok(cloudUser.games.has('gm-offline'), 'La partida offline debe subirse a Firestore');

  // 6. Móvil hace Delta Pull -> recibe gm-offline, propaga borrado de Luis y purga su avatar local huérfano (F3)
  await devB.sandbox.savePlayerAvatar('loc-luis', localSampleAvatar);
  assert.strictEqual(devB.sandbox.getPlayerAvatar('loc-luis'), localSampleAvatar);
  const pullRes = await devB.sandbox.pullDeltaNow({ force: true });
  assert.strictEqual(pullRes.ok, true);
  assert.ok(devB.sandbox.appState.games.some(g => g.id === 'gm-offline'), 'Móvil debe recibir gm-offline vía delta pull');
  const syncedOfflineGame = devB.sandbox.appState.games.find(g => g.id === 'gm-offline');
  assert.strictEqual(syncedOfflineGame?.note, 'Victoria en el último turno', 'Móvil debe recibir la nota breve de la partida');
  assert.deepStrictEqual(Array.from(syncedOfflineGame?.tags || []), ['close_finish', 'comeback'], 'Móvil debe recibir las etiquetas rápidas de la partida');
  assert.strictEqual(devB.sandbox.appState.players.some(p => p.id === 'loc-luis'), false, 'Móvil debe eliminar a Luis por tombstone');
  assert.strictEqual(devB.sandbox.getPlayerAvatar('loc-luis'), '', 'Móvil debe purgar automáticamente el avatar local del jugador eliminado remotamente');
  assert.strictEqual(devB.sandbox.getSyncOutbox().length, 0, 'Delta pull no debe encolar cambios en outbox');

  // 7. Auto-sync de preferencias (incl. temporizador) hacia users/{uid}
  devA.sandbox.localStorage.setItem('catan_timer_prefs', JSON.stringify({ durationSec: 120, sound: false }));
  assert.strictEqual(await devA.sandbox.syncPreferencesToCloud(), true, 'syncPreferencesToCloud debe guardar prefs en users/{uid}');
  assert.strictEqual(cloudUser.profile?.prefs?.timerDurationSec, 120, 'users/{uid}.prefs debe incluir timerDurationSec');
  assert.strictEqual(cloudUser.profile?.prefs?.timerSound, false, 'users/{uid}.prefs debe incluir timerSound');

  // 7.5. Visor y restauración de conflictos de sincronización (V7.2)
  const conflictGameId = 'gm-conflict-v72';
  const nowBase = Date.now();
  const localConflictGame = {
    id: conflictGameId, date: '2026-12-24', expansion: 'Catán Estándar', targetVp: 10,
    updatedAt: new Date(nowBase + 10000).toISOString(),
    entries: [{ playerId: 'rem-ana', playerName: 'Ana', points: 10, winner: true }]
  };
  const remoteConflictGame = {
    id: conflictGameId, date: '2026-12-24', expansion: 'Catán Estándar', targetVp: 10,
    updatedAt: new Date(nowBase + 30000).toISOString(),
    entries: [{ playerId: 'rem-ana', playerName: 'Ana', points: 8, winner: false }]
  };
  devA.sandbox.appState.games = [...devA.sandbox.appState.games, localConflictGame];
  cloudUser.games.set(conflictGameId, remoteConflictGame);
  const conflictPull = await devA.sandbox.pullDeltaNow({ force: true });
  assert.strictEqual(conflictPull.ok, true);
  assert.ok(devA.sandbox.getCloudSyncState().conflicts.length >= 1, 'Conflicto remote-wins debe registrarse en cloudSyncState.conflicts');
  assert.strictEqual(devA.sandbox.appState.games.find(g => g.id === conflictGameId)?.entries[0]?.points, 8, 'Inicialmente gana la versión remota más nueva');
  const restoreRes = await devA.sandbox.restoreSyncConflictLocal(0);
  assert.strictEqual(restoreRes.ok, true, 'restoreSyncConflictLocal debe restaurar la versión local del conflicto');
  assert.strictEqual(devA.sandbox.appState.games.find(g => g.id === conflictGameId)?.entries[0]?.points, 10, 'La partida restaurada debe recuperar los 10 puntos locales');
  assert.strictEqual(devA.sandbox.getCloudSyncState().conflicts.length, 0, 'Al restaurar el conflicto debe retirarse de la lista');
  // Probar dismissSyncConflict
  cloudUser.games.set(conflictGameId, { ...remoteConflictGame, updatedAt: new Date(nowBase + 90000).toISOString() });
  await devA.sandbox.pullDeltaNow({ force: true });
  assert.strictEqual(devA.sandbox.getCloudSyncState().conflicts.length, 1);
  assert.strictEqual(await devA.sandbox.dismissSyncConflict(0), true, 'dismissSyncConflict debe descartar el aviso');
  assert.strictEqual(devA.sandbox.getCloudSyncState().conflicts.length, 0);

  // 7.6. Regresión V7.2.1: partidas con updatedAt antiguo + fullReconcile + fetchCloudSummary + pushAllLocalToCloud + replaceLocalWithCloud
  const oldHistoricalGame = {
    id: 'gm-old-hist', date: '2026-08-20', expansion: 'Catán Estándar', targetVp: 10,
    updatedAt: '2026-08-20T00:00:00.000Z',
    entries: [{ playerId: 'rem-ana', playerName: 'Ana', points: 10, winner: true }]
  };
  cloudUser.games.set('gm-old-hist', oldHistoricalGame);
  const fullRecRes = await devB.sandbox.syncNow({ fullReconcile: true });
  assert.strictEqual(fullRecRes.ok, true, 'syncNow({ fullReconcile: true }) debe completarse');
  assert.ok(devB.sandbox.appState.games.some(g => g.id === 'gm-old-hist'), 'Reconciliación completa debe recuperar partidas con updatedAt histórico anterior al cursor');
  const sumCounts = await devB.sandbox.fetchCloudSummary();
  assert.ok(sumCounts && sumCounts.games >= 4, 'fetchCloudSummary debe devolver conteo real de partidas activas en la nube');

  // forceTouchTimestamp (usado al importar respaldos) debe actualizar updatedAt histórico a la hora actual
  const importedOldGame = { ...oldHistoricalGame, id: 'gm-imported-old', updatedAt: '2026-08-20T00:00:00.000Z' };
  await devA.sandbox.saveKeysAtomic([['catan_games', [...devA.sandbox.appState.games, importedOldGame]]], { silent: true, forceTouchTimestamp: true });
  devA.sandbox.appState.games = await devA.sandbox.loadKey('catan_games', []);
  const touched = devA.sandbox.appState.games.find(g => g.id === 'gm-imported-old');
  assert.ok(touched && touched.updatedAt > '2026-12-01T00:00:00.000Z', 'forceTouchTimestamp debe estampar updatedAt actual en partidas importadas con fecha histórica');

  // pushAllLocalToCloud y replaceLocalWithCloud
  const pushAllRes = await devA.sandbox.pushAllLocalToCloud();
  assert.strictEqual(pushAllRes.ok, true, 'pushAllLocalToCloud debe subir toda la copia local');
  assert.ok(cloudUser.games.has('gm-imported-old'), 'gm-imported-old debe quedar en la nube tras pushAllLocalToCloud');
  const replaceRes = await devB.sandbox.replaceLocalWithCloud();
  assert.strictEqual(replaceRes.ok, true, 'replaceLocalWithCloud debe reemplazar la copia local desde la nube');
  assert.ok(devB.sandbox.appState.games.some(g => g.id === 'gm-imported-old'), 'Móvil debe recibir gm-imported-old tras replaceLocalWithCloud');

  // Reconciliación adaptativa automática (24h cuando <= 100 docs, 7d cuando > 100 docs)
  const nowCheck = Date.now();
  assert.strictEqual(devA.sandbox.shouldRunAdaptiveFullReconcile(nowCheck), false, 'Recién reconciliado no debe repetir fullReconcile inmediato');
  assert.strictEqual(devA.sandbox.shouldRunAdaptiveFullReconcile(nowCheck + 25 * 3600 * 1000), true, 'Con <=100 docs debe habilitar fullReconcile pasadas 24h');
  const savedGamesA = devA.sandbox.appState.games;
  devA.sandbox.appState.games = Array.from({ length: 105 }, (_, i) => ({ id: `dummy-${i}` }));
  assert.strictEqual(devA.sandbox.shouldRunAdaptiveFullReconcile(nowCheck + 25 * 3600 * 1000), false, 'Con >100 docs no debe hacer fullReconcile a las 25h (modo ahorro 7 días)');
  assert.strictEqual(devA.sandbox.shouldRunAdaptiveFullReconcile(nowCheck + 8 * 24 * 3600 * 1000), true, 'Con >100 docs debe hacer fullReconcile pasados 7 días');
  devA.sandbox.appState.games = savedGamesA;

  // 8. Cierre de sesión conservando vs. limpiando datos locales
  await devB.sandbox.savePlayerAvatar('rem-ana', localSampleAvatar);
  await devB.sandbox.signOutCloud({ clearLocalData: false });
  assert.strictEqual(devB.sandbox.appState.games.length, replaceRes.games, 'Sign out sin limpiar debe conservar copia local');
  assert.strictEqual(devB.sandbox.getPlayerAvatar('rem-ana'), localSampleAvatar, 'Sign out sin limpiar debe conservar avatares locales');
  await devB.sandbox.signOutCloud({ clearLocalData: true });
  assert.strictEqual(devB.sandbox.appState.games.length, 0, 'Sign out con limpieza debe vaciar copia local');
  assert.strictEqual(devB.sandbox.getPlayerAvatar('rem-ana'), '', 'Sign out con limpieza debe borrar también los avatares locales');

  // 8. Eliminación completa de cuenta y documentos en nube conservando copia local en PC
  const delResA = await devA.sandbox.deleteCloudAccountAndData();
  assert.strictEqual(delResA.ok, true, 'deleteCloudAccountAndData debe devolver ok: true');
  assert.strictEqual(cloud.isAccountDeleted(), true, 'Debe invocar deleteAccount');
  assert.strictEqual(cloudUser.players.size, 0, 'Debe borrar jugadores en nube');
  assert.strictEqual(cloudUser.games.size, 0, 'Debe borrar partidas en nube');
  assert.strictEqual(devA.sandbox.appState.games.length, 5, 'La copia local de PC debe permanecer intacta tras borrar cuenta en nube');

  // 8.2. V7.4.1: Re-autenticación previa obligatoria antes de borrar Firestore (evita cuentas huérfanas)
  const devReauth = createDeviceSandbox();
  const reauthLog = [];
  let reauthUser = { uid: 'uid-reauth', email: 'player@settlerlab.test', displayName: '', photoURL: '', providerIds: ['password'] };
  let reauthDocs = new Map([['g1', { id: 'g1', date: '2026-12-27', expansion: 'Catán Estándar', targetVp: 10, entries: [] }]]);
  let reauthDeleted = false;
  let staleLogin = true;
  devReauth.sandbox.setFirebaseAdapterOverride({
    onAuthStateChanged(cb) { cb(reauthUser); return () => {}; },
    async checkRedirectResult() { return null; },
    async signInWithEmail() { return reauthUser; },
    async signOut() { reauthUser = null; },
    async fetchProfileDoc() { return null; },
    async saveProfileDoc() {},
    async fetchCollection() { return []; },
    async batchWriteOps() {},
    needsRecentLogin() { return staleLogin; },
    async reauthenticate({ password }) {
      reauthLog.push(`reauth:${password}`);
      if (password !== 'secret123') throw new Error('auth/wrong-password');
      staleLogin = false;
      return true;
    },
    async deleteAllUserDocs() {
      reauthLog.push('deleteDocs');
      reauthDocs.clear();
    },
    async deleteAccount() {
      reauthLog.push('deleteAccount');
      reauthDeleted = true;
      reauthUser = null;
    }
  });
  await devReauth.sandbox.initCloudSync();
  await devReauth.sandbox.signInCloudWithEmail('player@settlerlab.test', 'secret123');
  await devReauth.sandbox.savePlayerAvatar('p-local', localSampleAvatar);
  devReauth.sandbox.appState.games = [{ id: 'g1', date: '2026-12-27', expansion: 'Catán Estándar', targetVp: 10, entries: [] }];
  // Si el usuario cancela el prompt de contraseña, NO debe borrar nada en Firestore ni Auth
  const cancelledDel = await devReauth.sandbox.deleteCloudAccountAndData({ clearLocalData: true, onRequestPassword: () => null });
  assert.strictEqual(cancelledDel.ok, false);
  assert.strictEqual(cancelledDel.cancelled, true, 'Debe devolver cancelled: true cuando el usuario cancela contraseña');
  assert.strictEqual(reauthDocs.size, 1, 'Si se cancela la re-autenticación no debe borrarse ningún documento de Firestore');
  assert.strictEqual(reauthDeleted, false, 'No debe eliminarse la cuenta al cancelar');
  // Al confirmar contraseña válida: reauthenticate -> deleteAllUserDocs -> deleteAccount + limpieza local y de avatares
  const confirmedDel = await devReauth.sandbox.deleteCloudAccountAndData({ clearLocalData: true, onRequestPassword: () => 'secret123' });
  assert.strictEqual(confirmedDel.ok, true);
  assert.deepStrictEqual(reauthLog, ['reauth:secret123', 'deleteDocs', 'deleteAccount'], 'Re-autenticación debe ocurrir estrictamente antes de borrar Firestore y cuenta');
  assert.strictEqual(reauthDocs.size, 0, 'Documentos de Firestore deben eliminarse');
  assert.strictEqual(reauthDeleted, true, 'Cuenta Auth debe eliminarse');
  assert.strictEqual(devReauth.sandbox.appState.games.length, 0, 'clearLocalData: true debe limpiar partidas locales');
  assert.strictEqual(devReauth.sandbox.getPlayerAvatar('p-local'), '', 'clearLocalData: true debe limpiar avatares locales');
  devReauth.sandbox.resetCloudSyncForTesting();

  // 9. Verificación estática de firestore.rules, privacy.html (#delete-account) y manifest.json (SettlerLab)
  const rulesPath = path.join(ROOT, 'firestore.rules');
  assert.ok(fs.existsSync(rulesPath), 'Debe existir firestore.rules');
  const rulesRaw = fs.readFileSync(rulesPath, 'utf8');
  assert.ok(rulesRaw.includes("rules_version = '2'"), 'firestore.rules debe declarar rules_version 2');
  assert.ok(rulesRaw.includes('request.auth != null') && /request\.auth\.uid\s*==\s*(uid|userId)/.test(rulesRaw), 'firestore.rules debe exigir propietario autenticado');
  assert.ok(rulesRaw.includes('hasOnly('), 'firestore.rules debe validar listas blancas de campos con hasOnly');
  assert.ok(rulesRaw.includes("'note'") && rulesRaw.includes("'tags'"), 'firestore.rules debe permitir campos opcionales note y tags en games');
  const privacyPath = path.join(ROOT, 'privacy.html');
  assert.ok(fs.existsSync(privacyPath), 'Debe existir privacy.html');
  const privacyRaw = fs.readFileSync(privacyPath, 'utf8');
  assert.ok(privacyRaw.includes('id="delete-account"'), 'privacy.html debe exponer el ancla #delete-account para Play Console');
  assert.ok(privacyRaw.includes('SettlerLab'), 'privacy.html debe reflejar la marca SettlerLab');
  assert.ok(privacyRaw.includes('Data Safety') && privacyRaw.includes('CATAN GmbH'), 'privacy.html debe incluir tabla Data Safety y aviso de marca registrada');
  const manifestJson = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.json'), 'utf8'));
  assert.strictEqual(manifestJson.short_name, 'SettlerLab', 'manifest.json debe usar short_name SettlerLab');

  // 10. Verificación P0 #4: Firebase SDK local sin CDN gstatic.com en código ni CSP
  const fbSdkPath = path.join(ROOT, 'vendor', 'firebase-sdk.js');
  assert.ok(fs.existsSync(fbSdkPath) && fs.statSync(fbSdkPath).size > 50000, 'Debe existir vendor/firebase-sdk.js empaquetado localmente');
  const fbClientRaw = fs.readFileSync(path.join(ROOT, 'src', 'storage', 'firebaseClient.js'), 'utf8');
  assert.strictEqual(fbClientRaw.includes('gstatic.com'), false, 'firebaseClient.js no debe importar Firebase desde gstatic.com');
  assert.ok(fbClientRaw.includes('./vendor/firebase-sdk.js'), 'firebaseClient.js debe cargar ./vendor/firebase-sdk.js');
  const headersRaw = fs.readFileSync(path.join(ROOT, '_headers'), 'utf8');
  assert.strictEqual(headersRaw.includes('gstatic.com'), false, '_headers no debe permitir gstatic.com tras empaquetar Firebase localmente');

  devA.sandbox.resetCloudSyncForTesting();
  devB.sandbox.resetCloudSyncForTesting();
  console.log('✅ Pruebas de sincronización Local-First V7 (2 dispositivos, merge, offline/tombstones, borrado de cuenta y reglas) superadas.');
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
