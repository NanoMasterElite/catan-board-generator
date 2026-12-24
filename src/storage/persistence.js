// ============================================================
// UTILIDADES, PERSISTENCIA, MIGRACIONES Y RESPALDOS JSON
// ============================================================
import { GENERATOR_VERSION, SCHEMA_VERSION, ENTRY_NUM_FIELDS, ENTRY_BOOL_FIELDS, getPieceColorMeta } from '../config/constants.js';
import { BOARD_TEMPLATES } from '../templates/index.js';
import { getEffectiveTargetVp } from '../engine/solver.js';
import { appState } from '../state/appState.js';
import { t, getLang } from '../i18n/i18n.js';

export function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }

/** Trampa de foco Tab/Shift+Tab reutilizable para diálogos modales accesibles. */
export function handleModalFocusTrap(container, e) {
  if (!container || !e || e.key !== 'Tab') return false;
  const focusables = [...container.querySelectorAll(
    'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
  )].filter(el => el.style.display !== 'none' && el.offsetParent !== null);
  if (focusables.length === 0) return false;
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  if (e.shiftKey) {
    if (document.activeElement === first || !container.contains(document.activeElement)) {
      e.preventDefault();
      last.focus({ preventScroll: true });
      return true;
    }
  } else if (document.activeElement === last || !container.contains(document.activeElement)) {
    e.preventDefault();
    first.focus({ preventScroll: true });
    return true;
  }
  return false;
}

export function wireConfirmDelete(btn, onConfirm, confirmLabel = null) {
  let armed = false;
  let timer = null;
  const original = btn.innerHTML;
  btn.addEventListener('click', async (e) => {
    e.stopPropagation();
    if (!armed) {
      armed = true;
      btn.innerHTML = confirmLabel || t('confirmSure');
      btn.classList.add('btn-icon-confirm');
      timer = setTimeout(() => { armed = false; btn.innerHTML = original; btn.classList.remove('btn-icon-confirm'); }, 3000);
      return;
    }
    clearTimeout(timer);
    await onConfirm();
  });
}

export function showInlineMessage(containerId, text, { persist = true } = {}) {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.setAttribute('role', 'alert');
  el.setAttribute('aria-live', 'assertive');
  el.textContent = text;
  el.style.display = 'block';
  clearTimeout(el._hideTimer);
  if (!persist) {
    el._hideTimer = setTimeout(() => { el.style.display = 'none'; }, 4000);
  }
}

export function clearInlineMessage(containerId) {
  const el = document.getElementById(containerId);
  if (!el) return;
  clearTimeout(el._hideTimer);
  el.textContent = '';
  el.style.display = 'none';
}
export function escapeHtml(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
// Sanea colores de jugador antes de interpolarlos en atributos style="background:...".
// Solo se acepta hexadecimal de 6 dígitos para evitar rupturas de atributos HTML.
export function sanitizeColor(c) {
  return typeof c === 'string' && /^#[0-9A-Fa-f]{6}$/.test(c) ? c : '#94A3B8';
}

export function showToast(text, type = 'info', ms = 4500) {
  const host = document.getElementById('toastHost');
  if (!host) { console.warn(text); return; }
  const el = document.createElement('div');
  el.className = `toast toast-${type}`;
  el.setAttribute('role', type === 'error' ? 'alert' : 'status');
  el.textContent = text;
  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    el.classList.add('toast-out');
    setTimeout(() => el.remove(), 260);
  };
  el.addEventListener('click', close);
  host.appendChild(el);
  setTimeout(close, ms);
}

const IDB_NAME = 'catan_board_gen_db';
const IDB_STORE = 'kv';
const ENV_MARKER = 1;
const SYNC_CHANNEL_NAME = 'catan_storage_sync_v1';
const CORE_DATA_KEYS = new Set(['catan_players', 'catan_groups', 'catan_games']);
const _keyRevs = new Map();
const _tabId = Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
let _idbPromise = null;
let _syncChannel = null;
let _crossTabSyncInitialized = false;
let _migrationBackupBlocked = false;
let _pendingPremigrationBackup = null;

function _getSyncChannel() {
  if (_syncChannel !== null) return _syncChannel;
  if (typeof BroadcastChannel === 'undefined') {
    _syncChannel = false;
    return null;
  }
  try {
    _syncChannel = new BroadcastChannel(SYNC_CHANNEL_NAME);
    return _syncChannel;
  } catch (_) {
    _syncChannel = false;
    return null;
  }
}

function _notifyTabs(keys) {
  const ch = _getSyncChannel();
  if (!ch) return;
  try {
    ch.postMessage({ sender: _tabId, keys, ts: Date.now() });
  } catch (_) {}
}

function _nextRev(key) {
  const prev = _keyRevs.get(key) || 0;
  const now = Date.now();
  const next = now > prev ? now : prev + 1;
  _keyRevs.set(key, next);
  return next;
}

function _wrapEnvelope(key, val) {
  const rev = _nextRev(key);
  return { _catanEnv: ENV_MARKER, rev, updatedAt: new Date().toISOString(), data: val };
}

function _unwrapEnvelope(raw) {
  if (raw && typeof raw === 'object' && raw._catanEnv === ENV_MARKER && Object.prototype.hasOwnProperty.call(raw, 'data')) {
    return { rev: Number(raw.rev) || 0, data: raw.data, wrapped: true };
  }
  return { rev: 0, data: raw, wrapped: false };
}

export function resetPersistenceDbHandle() {
  _idbPromise = null;
}

export function openPersistenceDb() {
  if (_idbPromise !== null) return _idbPromise;
  if (typeof indexedDB === 'undefined') {
    return Promise.resolve(null);
  }
  _idbPromise = new Promise((resolve) => {
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) db.createObjectStore(IDB_STORE);
      };
      req.onsuccess = () => {
        const db = req.result;
        db.onclose = () => { _idbPromise = null; };
        db.onversionchange = () => {
          try { db.close(); } catch (_) {}
          _idbPromise = null;
        };
        resolve(db);
      };
      req.onerror = () => {
        _idbPromise = null;
        resolve(null);
      };
      req.onblocked = () => {
        _idbPromise = null;
        resolve(null);
      };
    } catch (_) {
      _idbPromise = null;
      resolve(null);
    }
  });
  return _idbPromise;
}

async function idbGet(key) {
  const db = await openPersistenceDb();
  if (!db) return undefined;
  return new Promise((resolve) => {
    let settled = false;
    const finish = (v) => { if (!settled) { settled = true; resolve(v); } };
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get(key);
      req.onsuccess = () => finish(req.result);
      req.onerror = () => finish(undefined);
      tx.onabort = () => finish(undefined);
      tx.onerror = () => finish(undefined);
    } catch (_) {
      _idbPromise = null;
      finish(undefined);
    }
  });
}

async function idbSetMany(entries) {
  const db = await openPersistenceDb();
  if (!db) return { ok: false, error: null };
  return new Promise((resolve) => {
    let settled = false;
    const finish = (res) => { if (!settled) { settled = true; resolve(res); } };
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      for (const [key, val] of entries) {
        store.put(val, key);
      }
      tx.oncomplete = () => finish({ ok: true, error: null });
      tx.onerror = () => finish({ ok: false, error: tx.error || new Error('IndexedDB write error') });
      tx.onabort = () => finish({ ok: false, error: tx.error || new Error('IndexedDB transaction aborted') });
    } catch (e) {
      _idbPromise = null;
      finish({ ok: false, error: e });
    }
  });
}

async function idbSet(key, val) {
  return idbSetMany([[key, val]]);
}

export function getStorageBackendLabel() {
  const hasIdb = typeof indexedDB !== 'undefined';
  const base = hasIdb ? 'IndexedDB + localStorage' : 'localStorage';
  if (appState.storagePersisted === true) {
    return getLang() === 'en' ? `${base} (persistent granted)` : `${base} (persistencia confirmada)`;
  }
  if (appState.storagePersisted === false) {
    return getLang() === 'en' ? `${base} (best-effort, not guaranteed)` : `${base} (mejor esfuerzo, no garantizada)`;
  }
  return getLang() === 'en' ? `${base} (local)` : `${base} (local)`;
}

export async function loadKey(key, fallback) {
  try {
    if (window.storage && window.storage.get) {
      const r = await window.storage.get(key, false);
      return r ? _unwrapEnvelope(JSON.parse(r.value)).data : fallback;
    }
    const rawIdb = await idbGet(key);
    let rawLs = undefined;
    try {
      if (typeof localStorage !== 'undefined') {
        const lsStr = localStorage.getItem(key);
        if (lsStr !== null) rawLs = JSON.parse(lsStr);
      }
    } catch (_) {
      rawLs = undefined;
    }

    const hasIdb = rawIdb !== undefined;
    const hasLs = rawLs !== undefined;
    if (!hasIdb && !hasLs) return fallback;

    const envIdb = hasIdb ? _unwrapEnvelope(rawIdb) : null;
    const envLs = hasLs ? _unwrapEnvelope(rawLs) : null;

    let chosen = null;
    if (envIdb && envLs) {
      // Si localStorage tiene una revisión más reciente (p. ej. porque IDB falló en el último guardado), gana localStorage.
      if (envLs.rev > envIdb.rev) {
        chosen = envLs;
        idbSet(key, rawLs).catch(() => {});
      } else {
        chosen = envIdb;
        if (envIdb.rev > envLs.rev && typeof localStorage !== 'undefined') {
          try { localStorage.setItem(key, JSON.stringify(rawIdb)); } catch (_) {}
        }
      }
    } else if (envIdb) {
      chosen = envIdb;
    } else {
      chosen = envLs;
      // Migración transparente desde localStorage hacia IndexedDB en la primera lectura
      idbSet(key, rawLs).catch(() => {});
    }

    if (chosen.rev > (_keyRevs.get(key) || 0)) {
      _keyRevs.set(key, chosen.rev);
    }
    return chosen.data;
  } catch (e) { return fallback; }
}

/** Guarda varias claves en una sola transacción IDB y espejo en localStorage con rollback en fallo. */
export async function saveKeysAtomic(entries, { silent = false, allowDuringMigrationBlock = false } = {}) {
  try {
    if (_migrationBackupBlocked && !allowDuringMigrationBlock && entries.some(([k]) => CORE_DATA_KEYS.has(k))) {
      let recovered = false;
      if (_pendingPremigrationBackup) {
        const { attemptKey, canonicalKey, payload } = _pendingPremigrationBackup;
        recovered = await saveKeysAtomic(
          [[attemptKey, payload], [canonicalKey, payload]],
          { silent: true, allowDuringMigrationBlock: true }
        );
        if (recovered) {
          _migrationBackupBlocked = false;
          _pendingPremigrationBackup = null;
        }
      }
      if (!recovered) {
        console.warn('Guardado bloqueado: falta confirmar la copia de seguridad premigración.');
        if (!silent) {
          showToast(getLang() === 'en'
            ? '⚠️ Pre-migration backup could not be confirmed; saving is paused to protect your data. Export a backup from 💾 Backup.'
            : '⚠️ No se pudo confirmar el respaldo premigración; se pausó el guardado para proteger tus datos. Exporta un respaldo desde 💾 Respaldo.', 'error', 10000);
        }
        return false;
      }
    }
    const wrapped = entries.map(([key, val]) => [key, _wrapEnvelope(key, val)]);
    if (window.storage && window.storage.set) {
      const prevWin = [];
      try {
        for (const [key, env] of wrapped) {
          let prevRaw = null;
          if (typeof window.storage.get === 'function') {
            try {
              const cur = await window.storage.get(key, false);
              prevRaw = cur && cur.value !== undefined ? cur.value : null;
            } catch (_) {
              prevRaw = null;
            }
          }
          prevWin.push([key, prevRaw]);
          await window.storage.set(key, JSON.stringify(env), false);
        }
      } catch (e) {
        for (let i = prevWin.length - 1; i >= 0; i--) {
          const [k, oldRaw] = prevWin[i];
          try {
            if (oldRaw === null) {
              if (typeof window.storage.delete === 'function') await window.storage.delete(k, false);
              else if (typeof window.storage.remove === 'function') await window.storage.remove(k, false);
            } else {
              await window.storage.set(k, oldRaw, false);
            }
          } catch (_) {}
        }
        throw e;
      }
      _notifyTabs(entries.map(([k]) => k));
      return true;
    }
    const idbRes = await idbSetMany(wrapped);
    let savedLs = false;
    let lsErr = null;
    if (typeof localStorage !== 'undefined') {
      const prevLs = [];
      try {
        for (const [key, env] of wrapped) {
          prevLs.push([key, localStorage.getItem(key)]);
          localStorage.setItem(key, JSON.stringify(env));
        }
        savedLs = true;
      } catch (e) {
        lsErr = e;
        // Rollback parcial de localStorage para evitar claves divergentes entre sí
        for (let i = prevLs.length - 1; i >= 0; i--) {
          const [k, oldVal] = prevLs[i];
          try {
            if (oldVal === null) localStorage.removeItem(k);
            else localStorage.setItem(k, oldVal);
          } catch (_) {}
        }
      }
    }
    if (idbRes.ok || savedLs) {
      if (!idbRes.ok && idbRes.error) {
        console.warn('IndexedDB fallback a localStorage en guardado:', idbRes.error);
      }
      _notifyTabs(entries.map(([k]) => k));
      return true;
    }
    throw idbRes.error || lsErr || new Error('Sin almacenamiento disponible');
  } catch (e) {
    console.error('Error guardando claves ' + entries.map(([k]) => k).join(', '), e);
    if (!silent) {
      const quota = e && (e.name === 'QuotaExceededError' || e.code === 22);
      showToast(quota
        ? (getLang() === 'en'
          ? '⚠️ Browser storage is full and changes could not be saved. Export a backup from 💾 Backup.'
          : '⚠️ El almacenamiento del navegador está lleno y no se pudo guardar. Exporta un respaldo desde 💾 Respaldo.')
        : (getLang() === 'en'
          ? '⚠️ Changes could not be saved. Export a backup from 💾 Backup to avoid losing data.'
          : '⚠️ No se pudieron guardar los cambios. Exporta un respaldo desde 💾 Respaldo para no perder datos.'), 'error', 10000);
    }
    return false;
  }
}

/** Guarda un valor en IndexedDB (primario) y espejo en localStorage con sobre de revisión. Devuelve true/false. */
export async function saveKey(key, val, { silent = false, allowDuringMigrationBlock = false } = {}) {
  return saveKeysAtomic([[key, val]], { silent, allowDuringMigrationBlock });
}

/** Escucha cambios de otras pestañas vía BroadcastChannel o evento storage. */
export function initCrossTabSync(onExternalUpdate) {
  if (_crossTabSyncInitialized) return;
  if (typeof window === 'undefined' || typeof onExternalUpdate !== 'function') return;
  _crossTabSyncInitialized = true;
  const DATA_KEYS = new Set(['catan_players', 'catan_groups', 'catan_games', 'catan_last_backup']);
  let timer = null;
  const scheduleReload = () => {
    clearTimeout(timer);
    timer = setTimeout(async () => {
      await loadAllData();
      onExternalUpdate();
    }, 120);
  };
  const ch = _getSyncChannel();
  if (ch) {
    ch.addEventListener('message', (ev) => {
      const msg = ev && ev.data;
      if (!msg || msg.sender === _tabId || !Array.isArray(msg.keys)) return;
      if (msg.keys.some(k => DATA_KEYS.has(k))) scheduleReload();
    });
  }
  window.addEventListener('storage', (ev) => {
    if (ev && ev.key && DATA_KEYS.has(ev.key)) scheduleReload();
  });
}


export function toInt(v) {
  if (typeof v === 'boolean') return v ? 1 : 0;
  const n = parseInt(v, 10);
  return Number.isFinite(n) ? n : 0;
}

export function migrateEntry(e) {
  const out = { ...(e || {}) };
  out.playerId = out.playerId || null;
  out.name = out.name || 'Jugador';
  const colorMeta = out.pieceColor ? getPieceColorMeta(out.pieceColor) : null;
  out.pieceColor = colorMeta ? colorMeta.id : null;
  ENTRY_NUM_FIELDS.forEach(f => { out[f] = toInt(out[f]); });
  ENTRY_BOOL_FIELDS.forEach(f => { out[f] = !!out[f]; });
  return out;
}

export function migrateGame(g) {
  if (!g || typeof g !== 'object') return null;
  const out = { ...g };
  out.id = out.id || uid();
  out.date = out.date || '';
  out.groupId = out.groupId || null;
  out.boardId = out.boardId || null;
  if (out.boardLabel === undefined) out.boardLabel = out.boardId ? (BOARD_TEMPLATES[out.boardId]?.label || null) : null;
  out.expansion = out.expansion || 'Catán Estándar';
  out.entreAmigos = !!out.entreAmigos;
  out.botaVieja = !!out.botaVieja;
  out.portCaptain = !!out.portCaptain;
  out.seed = out.seed || null;
  out.targetVp = toInt(out.targetVp) || getEffectiveTargetVp(out.boardId, out.expansion, out.entreAmigos, out.portCaptain, out.botaVieja);
  out.entries = Array.isArray(out.entries) ? out.entries.map(migrateEntry) : [];
  out.boardSnapshot = (out.boardSnapshot && typeof out.boardSnapshot === 'object' && !Array.isArray(out.boardSnapshot)) ? out.boardSnapshot : null;
  if (g.diceLog && typeof g.diceLog === 'object' && g.diceLog.counts && typeof g.diceLog.counts === 'object') {
    const counts = {};
    let total = 0;
    for (let n = 2; n <= 12; n++) {
      const v = Math.max(0, toInt(g.diceLog.counts[n]));
      counts[n] = v;
      total += v;
    }
    if (total > 0) {
      const cleanLog = {
        mode: ['dice', 'events', 'manual'].includes(g.diceLog.mode) ? g.diceLog.mode : 'manual',
        total,
        counts
      };
      if (g.diceLog.ckEvents && typeof g.diceLog.ckEvents === 'object') {
        const ck = {};
        let hasCk = false;
        ['barbarian', 'trade', 'science', 'politics'].forEach(k => {
          const v = Math.max(0, toInt(g.diceLog.ckEvents[k]));
          ck[k] = v;
          if (v > 0) hasCk = true;
        });
        if (hasCk) cleanLog.ckEvents = ck;
      }
      out.diceLog = cleanLog;
    } else {
      delete out.diceLog;
    }
  } else if ('diceLog' in out) {
    delete out.diceLog;
  }
  const prevSchema = toInt(g.schemaVersion);
  out.schemaVersion = prevSchema > SCHEMA_VERSION ? prevSchema : SCHEMA_VERSION;
  return out;
}

export function migratePlayer(p) {
  if (!p || typeof p !== 'object') return null;
  const rawColor = p.color;
  const cleanColor = (rawColor === '' || rawColor === null || rawColor === undefined) ? '' : sanitizeColor(rawColor);
  return { ...p, id: p.id || uid(), name: String(p.name || 'Jugador'), color: cleanColor };
}

export function migrateGroup(g) {
  if (!g || typeof g !== 'object') return null;
  return { ...g, id: g.id || uid(), name: String(g.name || 'Grupo'), playerIds: Array.isArray(g.playerIds) ? g.playerIds : [] };
}

function _deepEqual(a, b) {
  if (a === b) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false;
  const aArr = Array.isArray(a);
  if (aArr !== Array.isArray(b)) return false;
  if (aArr) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
      if (!_deepEqual(a[i], b[i])) return false;
    }
    return true;
  }
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;
  for (let i = 0; i < keysA.length; i++) {
    const k = keysA[i];
    if (!Object.prototype.hasOwnProperty.call(b, k) || !_deepEqual(a[k], b[k])) return false;
  }
  return true;
}

export function migrateCollection(list, fn) {
  const src = Array.isArray(list) ? list : [];
  let changed = !Array.isArray(list);
  const out = [];
  src.forEach(item => {
    const m = fn(item);
    if (!m) { changed = true; return; }
    if (!_deepEqual(m, item)) changed = true;
    out.push(m);
  });
  return { out, changed };
}

export async function loadAllData() {
  const rawPlayers = await loadKey('catan_players', []);
  const rawGroups = await loadKey('catan_groups', []);
  const rawGames = await loadKey('catan_games', []);
  appState.lastBackup = await loadKey('catan_last_backup', null);

  const p = migrateCollection(rawPlayers, migratePlayer);
  const gr = migrateCollection(rawGroups, migrateGroup);
  const ga = migrateCollection(rawGames, migrateGame);

  if (p.changed || gr.changed || ga.changed) {
    // Copia de seguridad versionada por migración; si no se persiste, bloquear guardados destructivos hasta confirmarla.
    const backupKey = `catan_premigration_backup_v${SCHEMA_VERSION}`;
    const existingSafety = await loadKey(backupKey, null);
    let backupReady = !!existingSafety;
    const backupPayload = {
      date: new Date().toISOString(),
      targetSchema: SCHEMA_VERSION,
      players: rawPlayers,
      groups: rawGroups,
      games: rawGames
    };
    const attemptKey = `${backupKey}_${uid()}`;
    if (!backupReady) {
      backupReady = await saveKeysAtomic(
        [[attemptKey, backupPayload], [backupKey, backupPayload]],
        { silent: true, allowDuringMigrationBlock: true }
      );
    }
    if (backupReady) {
      _migrationBackupBlocked = false;
      _pendingPremigrationBackup = null;
      appState.players = p.out; appState.groups = gr.out; appState.games = ga.out;
      const toWrite = [];
      if (p.changed) toWrite.push(['catan_players', appState.players]);
      if (gr.changed) toWrite.push(['catan_groups', appState.groups]);
      if (ga.changed) toWrite.push(['catan_games', appState.games]);
      if (toWrite.length) await saveKeysAtomic(toWrite, { silent: true });
    } else {
      _migrationBackupBlocked = true;
      _pendingPremigrationBackup = { attemptKey, canonicalKey: backupKey, payload: backupPayload };
      appState.players = p.out; appState.groups = gr.out; appState.games = ga.out;
      console.warn('Migración diferida: no se pudo guardar la copia de seguridad premigración. Los guardados permanecerán bloqueados hasta confirmar respaldo.');
    }
  } else {
    _migrationBackupBlocked = false;
    _pendingPremigrationBackup = null;
    appState.players = p.out; appState.groups = gr.out; appState.games = ga.out;
  }
}


export function makeBoardSnapshot(board, inputSeed) {
  if (!board) return null;
  return {
    v: GENERATOR_VERSION,
    templateId: board.templateId,
    seed: board.seed,
    shareSeed: board.shareSeed || null,
    inputSeed: inputSeed || board.shareSeed || board.seed,
    opts: board.opts || null,
    res: [...board.resourceAssignment],
    num: [...board.numberAssignment],
    ports: (board.ports || []).map(pt => pt.type),
    robberHexId: board.robberHexId ?? null,
    edited: !!board.isEdited
  };
}

// ---------- Exportar / importar respaldo ----------
export function gamesSinceBackup() {
  const ids = new Set(appState.lastBackup?.gameIds || []);
  return appState.games.filter(g => !ids.has(g.id)).length;
}

export async function exportBackup() {
  const payload = {
    app: 'Generador CATAN', appVersion: '6', generatorVersion: GENERATOR_VERSION, schemaVersion: SCHEMA_VERSION,
    exportedAt: new Date().toISOString(), players: appState.players, groups: appState.groups, games: appState.games
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const d = new Date();
  const stamp = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const a = document.createElement('a');
  a.download = `catan-respaldo-${stamp}.json`;
  a.href = URL.createObjectURL(blob);
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  appState.lastBackup = { date: payload.exportedAt, gameIds: appState.games.map(g => g.id) };
  await saveKey('catan_last_backup', appState.lastBackup);
  showToast(t('toastBackupExported', { p: appState.players.length, g: appState.groups.length, m: appState.games.length }), 'ok');
}

export async function importBackup(file, mode) {
  if (file && typeof file.size === 'number' && file.size > 20 * 1024 * 1024) {
    showToast(t('toastInvalidBackup'), 'error');
    return false;
  }
  let data;
  try { data = JSON.parse(await file.text()); }
  catch (e) { showToast(t('toastInvalidJson'), 'error'); return false; }
  if (!data || !Array.isArray(data.players) || !Array.isArray(data.games)) {
    showToast(t('toastInvalidBackup'), 'error');
    return false;
  }
  if (data.schemaVersion && data.schemaVersion > SCHEMA_VERSION) {
    showToast(t('toastNewerBackup'), 'error', 9000);
    return false;
  }
  const inPlayers = migrateCollection(data.players, migratePlayer).out;
  const inGroups = migrateCollection(data.groups || [], migrateGroup).out;
  const inGames = migrateCollection(data.games, migrateGame).out;

  let nextPlayers, nextGroups, nextGames, summary;
  const extraEntries = [];
  if (mode === 'replace') {
    if (!confirm(t('confirmReplaceBackup', { p0: appState.players.length, m0: appState.games.length, p1: inPlayers.length, m1: inGames.length }))) return false;
    extraEntries.push(['catan_autobackup_before_import', {
      date: new Date().toISOString(),
      players: appState.players,
      groups: appState.groups,
      games: appState.games
    }]);
    nextPlayers = inPlayers;
    nextGroups = inGroups;
    nextGames = inGames;
    summary = t('toastBackupReplaced', { p: nextPlayers.length, g: nextGroups.length, m: nextGames.length });
  } else {
    // Combinar: los jugadores con el mismo id o el mismo nombre se unifican.
    const idMap = {};
    const newPlayers = [];
    inPlayers.forEach(p => {
      const byId = appState.players.find(x => x.id === p.id);
      const byName = appState.players.find(x => x.name.trim().toLowerCase() === p.name.trim().toLowerCase());
      const match = byId || byName;
      idMap[p.id] = match ? match.id : p.id;
      if (!match) newPlayers.push(p);
    });
    const remap = id => idMap[id] || id;
    const groupIds = new Set(appState.groups.map(g => g.id));
    const newGroups = inGroups.filter(g => !groupIds.has(g.id)).map(g => ({ ...g, playerIds: [...new Set(g.playerIds.map(remap))] }));
    const gameIds = new Set(appState.games.map(g => g.id));
    const newGames = inGames.filter(g => !gameIds.has(g.id)).map(g => ({ ...g, entries: g.entries.map(e => ({ ...e, playerId: remap(e.playerId) })) }));
    nextPlayers = [...appState.players, ...newPlayers];
    nextGroups = [...appState.groups, ...newGroups];
    nextGames = [...appState.games, ...newGames];
    const skipped = inGames.length - newGames.length;
    summary = skipped
      ? t('toastBackupMergedSkipped', { p: newPlayers.length, g: newGroups.length, m: newGames.length, s: skipped })
      : t('toastBackupMerged', { p: newPlayers.length, g: newGroups.length, m: newGames.length });
  }

  const ok = await saveKeysAtomic([
    ...extraEntries,
    ['catan_players', nextPlayers],
    ['catan_groups', nextGroups],
    ['catan_games', nextGames]
  ]);
  if (!ok) return false;

  appState.players = nextPlayers;
  appState.groups = nextGroups;
  appState.games = nextGames;
  showToast(summary, 'ok', 7000);
  renderBackupView();
  return true;
}

export function renderBackupView() {
  const el = document.getElementById('sub-backup');
  if (!el) return;
  const since = gamesSinceBackup();
  const backupSubBtn = document.querySelector('#statsSubnav button[data-sub="backup"]');
  if (backupSubBtn) backupSubBtn.textContent = since > 0 ? `${t('subBackup')} (${since})` : t('subBackup');
  const locale = getLang() === 'en' ? 'en-US' : 'es-MX';
  const last = appState.lastBackup?.date ? new Date(appState.lastBackup.date).toLocaleString(locale) : t('backupNever');
  el.innerHTML = `
    <div class="game-card backup-card">
      <h2 class="backup-title">${escapeHtml(t('backupTitle'))}</h2>
      <p class="backup-text">${escapeHtml(t('backupDesc'))}</p>
      <div class="backup-stats">
        <div><b>${appState.players.length}</b><span>${escapeHtml(t('subPlayers'))}</span></div>
        <div><b>${appState.groups.length}</b><span>${escapeHtml(t('subGroups'))}</span></div>
        <div><b>${appState.games.length}</b><span>${escapeHtml(t('kpiGames'))}</span></div>
        <div class="${since > 0 ? 'warn' : ''}"><b>${since}</b><span>${escapeHtml(t('backupUnsaved'))}</span></div>
      </div>
      <p class="backup-text">${escapeHtml(t('backupLast'))}: <b>${escapeHtml(last)}</b> · ${escapeHtml(t('backupEngine'))}: <b>${escapeHtml(getStorageBackendLabel())}</b></p>
      <button class="btn btn-primary" id="btnExportData">${escapeHtml(t('btnExportBackup'))}</button>
    </div>
    <div class="game-card backup-card">
      <h3 class="backup-title">${escapeHtml(t('importTitle'))}</h3>
      <div class="backup-modes">
        <label><input type="radio" name="importMode" value="merge" checked> <span>${t('importMerge')}</span></label>
        <label><input type="radio" name="importMode" value="replace"> <span>${t('importReplace')}</span></label>
      </div>
      <input type="file" id="importFile" accept=".json,application/json" hidden>
      <button class="btn btn-secondary" id="btnImportData">${escapeHtml(t('btnImportBackup'))}</button>
    </div>`;
  document.getElementById('btnExportData').addEventListener('click', async () => { await exportBackup(); renderBackupView(); });
  const fileInput = document.getElementById('importFile');
  document.getElementById('btnImportData').addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', async () => {
    const file = fileInput.files && fileInput.files[0];
    if (!file) return;
    const mode = el.querySelector('input[name="importMode"]:checked')?.value || 'merge';
    await importBackup(file, mode);
    fileInput.value = '';
  });
}
