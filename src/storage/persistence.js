// ============================================================
// UTILIDADES, PERSISTENCIA, MIGRACIONES Y RESPALDOS JSON
// ============================================================
import { GENERATOR_VERSION, SCHEMA_VERSION, ENTRY_NUM_FIELDS, ENTRY_BOOL_FIELDS, RESOURCE_META, getPieceColorMeta } from '../config/constants.js';
import { BOARD_TEMPLATES } from '../templates/index.js';
import { getEffectiveTargetVp } from '../engine/solver.js';
import { appState } from '../state/appState.js';
import { t, getLang } from '../i18n/i18n.js';
import { nativeShareOrSaveFile } from './nativeBridge.js';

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
const KEY_TO_SYNC_COL = { catan_players: 'players', catan_groups: 'groups', catan_games: 'games' };
const SYNC_OUTBOX_KEY = 'catan_sync_outbox';
const LOCAL_AVATARS_KEY = 'catan_player_avatars_local';
const MAX_AVATAR_DATAURL_LEN = 160000;
const ALLOWED_AVATAR_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']);
const TOMBSTONES_KEY = 'catan_tombstones';
const DEVICE_ID_LS_KEY = 'catan_device_id';
const DEFAULT_LEGACY_UPDATED_AT = '1970-01-01T00:00:01.000Z';
const TOMBSTONE_TTL_MS = 90 * 24 * 60 * 60 * 1000;
const _keyRevs = new Map();
const _tabId = Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
let _deviceId = null;
let _idbPromise = null;
let _syncChannel = null;
let _crossTabSyncInitialized = false;
let _migrationBackupBlocked = false;
let _pendingPremigrationBackup = null;
let _syncOutbox = [];
let _tombstones = { players: {}, groups: {}, games: {} };
const _lastSyncedSnapshot = { catan_players: null, catan_groups: null, catan_games: null };
const _syncOutboxListeners = new Set();

export function getDeviceId() {
  if (_deviceId) return _deviceId;
  try {
    if (typeof localStorage !== 'undefined') {
      const existing = localStorage.getItem(DEVICE_ID_LS_KEY);
      if (existing && typeof existing === 'string') {
        _deviceId = existing;
        return _deviceId;
      }
      _deviceId = 'dev-' + uid();
      localStorage.setItem(DEVICE_ID_LS_KEY, _deviceId);
      return _deviceId;
    }
  } catch (_) {}
  _deviceId = 'dev-' + uid();
  return _deviceId;
}

function _normalizeIsoTimestamp(val, fallback = DEFAULT_LEGACY_UPDATED_AT) {
  if (typeof val === 'string' && val.length >= 10 && !Number.isNaN(Date.parse(val))) return val;
  return fallback;
}

function _cloneCollectionMap(list) {
  const m = new Map();
  if (!Array.isArray(list)) return m;
  for (let i = 0; i < list.length; i++) {
    const it = list[i];
    if (it && it.id) m.set(it.id, JSON.parse(JSON.stringify(it)));
  }
  return m;
}

function _normalizeTombstonesStore(raw) {
  const out = { players: {}, groups: {}, games: {} };
  if (!raw || typeof raw !== 'object') return out;
  ['players', 'groups', 'games'].forEach(col => {
    const src = raw[col];
    if (src && typeof src === 'object') {
      Object.entries(src).forEach(([id, entry]) => {
        if (entry && entry.deletedAt) {
          out[col][id] = {
            id: entry.id || id,
            deletedAt: _normalizeIsoTimestamp(entry.deletedAt),
            updatedAt: _normalizeIsoTimestamp(entry.updatedAt || entry.deletedAt),
            deviceId: entry.deviceId || null
          };
        }
      });
    }
  });
  return out;
}

export function purgeExpiredTombstones(tombstones = _tombstones, nowMs = Date.now()) {
  const clean = _normalizeTombstonesStore(tombstones);
  let purged = 0;
  ['players', 'groups', 'games'].forEach(col => {
    Object.keys(clean[col]).forEach(id => {
      const ts = Date.parse(clean[col][id].deletedAt);
      if (Number.isFinite(ts) && (nowMs - ts) > TOMBSTONE_TTL_MS) {
        delete clean[col][id];
        purged++;
      }
    });
  });
  return { tombstones: clean, purged };
}

export function getTombstones() {
  return JSON.parse(JSON.stringify(_tombstones));
}

export function getSyncOutbox() {
  return _syncOutbox.map(op => ({ ...op }));
}

export function onLocalSyncOutboxChange(listener) {
  if (typeof listener !== 'function') return () => {};
  _syncOutboxListeners.add(listener);
  return () => _syncOutboxListeners.delete(listener);
}

const ALLOWED_PORT_TYPES = new Set(['generic', 'wood', 'brick', 'sheep', 'wheat', 'ore']);
const DUAL_NUM_RE = /^(?:[2-6]|8|9|10|11|12)\/(?:[2-6]|8|9|10|11|12)$/;
const VALID_NUMS = new Set([2, 3, 4, 5, 6, 8, 9, 10, 11, 12]);
const ALLOWED_SNAP_OPT_TYPES = new Set(['boolean', 'number', 'string']);

export function sanitizeBoardSnapshot(snap) {
  if (!snap || typeof snap !== 'object' || Array.isArray(snap)) return null;
  const tplId = typeof snap.templateId === 'string' && /^[a-zA-Z0-9_-]{1,64}$/.test(snap.templateId)
    ? snap.templateId
    : null;
  if (!tplId) return null;
  const out = { templateId: tplId };
  if (typeof snap.seed === 'string') out.seed = snap.seed.slice(0, 160);
  else if (snap.seed === null) out.seed = null;
  if (typeof snap.shareSeed === 'string') out.shareSeed = snap.shareSeed.slice(0, 200);
  else if (snap.shareSeed === null) out.shareSeed = null;
  if (typeof snap.inputSeed === 'string') out.inputSeed = snap.inputSeed.slice(0, 200);
  else if (snap.inputSeed === null) out.inputSeed = null;
  if (typeof snap.v === 'string') out.v = snap.v.slice(0, 16);
  else if (typeof snap.v === 'number' && Number.isFinite(snap.v)) out.v = Math.max(0, Math.min(10000, Math.round(snap.v)));
  else if (snap.v === null) out.v = null;
  if (typeof snap.edited === 'boolean') out.edited = snap.edited;
  if (typeof snap.approx === 'boolean') out.approx = snap.approx;
  if (Number.isInteger(snap.robberHexId) && snap.robberHexId >= 0 && snap.robberHexId <= 200) {
    out.robberHexId = snap.robberHexId;
  } else if (snap.robberHexId === null) {
    out.robberHexId = null;
  }
  if (snap.opts && typeof snap.opts === 'object' && !Array.isArray(snap.opts)) {
    const cleanOpts = {};
    let count = 0;
    for (const [k, v] of Object.entries(snap.opts)) {
      if (count >= 24) break;
      if (!/^[a-zA-Z][a-zA-Z0-9_]{0,40}$/.test(k)) continue;
      if (v === null || ALLOWED_SNAP_OPT_TYPES.has(typeof v)) {
        cleanOpts[k] = typeof v === 'string' ? v.slice(0, 48) : v;
        count++;
      }
    }
    out.opts = cleanOpts;
  } else if (snap.opts === null) {
    out.opts = null;
  }
  if (Array.isArray(snap.res)) {
    out.res = snap.res.slice(0, 128).map(v => (
      typeof v === 'string' && Object.prototype.hasOwnProperty.call(RESOURCE_META, v) ? v : null
    ));
  }
  if (Array.isArray(snap.num)) {
    out.num = snap.num.slice(0, 128).map(v => {
      if (v === null || v === undefined) return null;
      if (typeof v === 'number' && Number.isInteger(v) && VALID_NUMS.has(v)) return v;
      if (typeof v === 'string' && DUAL_NUM_RE.test(v)) return v;
      return null;
    });
  }
  if (Array.isArray(snap.ports)) {
    out.ports = snap.ports.slice(0, 32).map(v => (
      typeof v === 'string' && ALLOWED_PORT_TYPES.has(v) ? v : 'generic'
    ));
  }
  return out;
}

export function setBodyModalScrollLock() {
  if (typeof document === 'undefined' || !document.body) return;
  const ids = ['qrModalOverlay', 'tabletopModalOverlay', 'cloudAuthModalOverlay', 'reauthModalOverlay', 'playerProfileModalOverlay'];
  const anyOpen = ids.some(id => {
    const el = document.getElementById(id);
    return !!(el && el.style.display && el.style.display !== 'none');
  });
  document.body.classList.toggle('modal-open', anyOpen);
}

export async function clearOutboxEntries(entries) {
  const list = Array.isArray(entries) ? entries : [];
  if (list.length === 0) return true;
  const ackMap = new Map();
  for (const item of list) {
    if (typeof item === 'string') {
      ackMap.set(item, null);
    } else if (item && item.key) {
      const prev = ackMap.get(item.key);
      if (prev === undefined || (prev !== null && item.updatedAt && item.updatedAt > prev)) {
        ackMap.set(item.key, item.updatedAt || null);
      }
    }
  }
  if (ackMap.size === 0) return true;
  const next = _syncOutbox.filter(op => {
    if (!ackMap.has(op.key)) return true;
    const ackTs = ackMap.get(op.key);
    if (!ackTs || !op.updatedAt) return false;
    return op.updatedAt > ackTs;
  });
  if (next.length === _syncOutbox.length) return true;
  _syncOutbox = next;
  return saveKeysAtomic([[SYNC_OUTBOX_KEY, _syncOutbox]], {
    silent: true,
    allowDuringMigrationBlock: true,
    suppressSyncTrack: true
  });
}

function _prepareSyncEntries(entries, suppressSyncTrack, { forceTouchTimestamp = false } = {}) {
  if (suppressSyncTrack) {
    return { writeEntries: entries, pendingOps: [], tombstoneUpdates: [], nextSnapshots: [], stampBack: [] };
  }
  const nowIso = new Date().toISOString();
  const devId = getDeviceId();
  const writeEntries = [];
  const pendingOps = [];
  const tombstoneUpdates = [];
  const nextSnapshots = [];
  const stampBack = [];

  for (const [key, val] of entries) {
    const col = KEY_TO_SYNC_COL[key];
    if (!col || !Array.isArray(val)) {
      writeEntries.push([key, val]);
      continue;
    }
    const prevMap = _lastSyncedSnapshot[key];
    const nextIds = new Set();
    const stampedList = val.map(orig => {
      if (!orig || typeof orig !== 'object') return orig;
      const itemId = orig.id || uid();
      nextIds.add(itemId);
      const prevItem = prevMap ? prevMap.get(itemId) : null;
      const isNew = !prevItem;
      const changed = !isNew && !_deepEqual(prevItem, orig);
      const needsStamp = forceTouchTimestamp || isNew || changed || !orig.updatedAt || toInt(orig.schemaVersion) < SCHEMA_VERSION;
      if (!needsStamp) return orig;
      const stamped = {
        ...orig,
        id: itemId,
        updatedAt: (!forceTouchTimestamp && isNew && orig.updatedAt && orig.updatedAt !== DEFAULT_LEGACY_UPDATED_AT) ? orig.updatedAt : nowIso,
        deletedAt: null,
        deviceId: devId,
        schemaVersion: Math.max(toInt(orig.schemaVersion), SCHEMA_VERSION)
      };
      stampBack.push([orig, stamped]);
      if (forceTouchTimestamp || isNew || changed || !prevMap) {
        pendingOps.push({
          key: `${col}:${itemId}`,
          col,
          docId: itemId,
          op: 'upsert',
          updatedAt: stamped.updatedAt,
          deviceId: devId
        });
      }
      if (_tombstones[col] && _tombstones[col][itemId]) {
        tombstoneUpdates.push({ col, id: itemId, entry: null });
      }
      return stamped;
    });

    if (prevMap) {
      for (const prevId of prevMap.keys()) {
        if (!nextIds.has(prevId)) {
          const tomb = { id: prevId, deletedAt: nowIso, updatedAt: nowIso, deviceId: devId };
          tombstoneUpdates.push({ col, id: prevId, entry: tomb });
          pendingOps.push({
            key: `${col}:${prevId}`,
            col,
            docId: prevId,
            op: 'delete',
            updatedAt: nowIso,
            deviceId: devId
          });
        }
      }
    }

    writeEntries.push([key, stampedList]);
    nextSnapshots.push([key, stampedList]);
  }
  return { writeEntries, pendingOps, tombstoneUpdates, nextSnapshots, stampBack };
}

async function _commitSyncTracking({ pendingOps, tombstoneUpdates, nextSnapshots, stampBack }) {
  for (const [orig, stamped] of stampBack) {
    orig.id = stamped.id;
    orig.updatedAt = stamped.updatedAt;
    orig.deletedAt = stamped.deletedAt;
    orig.deviceId = stamped.deviceId;
    orig.schemaVersion = stamped.schemaVersion;
  }
  for (const [key, list] of nextSnapshots) {
    _lastSyncedSnapshot[key] = _cloneCollectionMap(list);
  }
  let tombChanged = false;
  for (const upd of tombstoneUpdates) {
    if (upd.entry) {
      _tombstones[upd.col][upd.id] = upd.entry;
      tombChanged = true;
    } else if (_tombstones[upd.col][upd.id]) {
      delete _tombstones[upd.col][upd.id];
      tombChanged = true;
    }
  }
  let outboxChanged = false;
  if (pendingOps.length > 0) {
    const byKey = new Map(_syncOutbox.map(o => [o.key, o]));
    for (const op of pendingOps) byKey.set(op.key, op);
    _syncOutbox = [...byKey.values()];
    outboxChanged = true;
  }
  const auxWrites = [];
  if (tombChanged) {
    const { tombstones } = purgeExpiredTombstones(_tombstones);
    _tombstones = tombstones;
    auxWrites.push([TOMBSTONES_KEY, _tombstones]);
  }
  if (outboxChanged) {
    auxWrites.push([SYNC_OUTBOX_KEY, _syncOutbox]);
  }
  if (auxWrites.length > 0) {
    await saveKeysAtomic(auxWrites, {
      silent: true,
      allowDuringMigrationBlock: true,
      suppressSyncTrack: true
    });
  }
  if (outboxChanged) {
    _syncOutboxListeners.forEach(fn => {
      try { fn(getSyncOutbox()); } catch (_) {}
    });
  }
}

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
  return `${base} (local)`;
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
export async function saveKeysAtomic(entries, { silent = false, allowDuringMigrationBlock = false, suppressSyncTrack = false, forceTouchTimestamp = false } = {}) {
  try {
    if (_migrationBackupBlocked && !allowDuringMigrationBlock && entries.some(([k]) => CORE_DATA_KEYS.has(k))) {
      let recovered = false;
      if (_pendingPremigrationBackup) {
        const { attemptKey, canonicalKey, payload } = _pendingPremigrationBackup;
        recovered = await saveKeysAtomic(
          [[attemptKey, payload], [canonicalKey, payload]],
          { silent: true, allowDuringMigrationBlock: true, suppressSyncTrack: true }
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
    const tracked = _prepareSyncEntries(entries, suppressSyncTrack, { forceTouchTimestamp });
    const wrapped = tracked.writeEntries.map(([key, val]) => [key, _wrapEnvelope(key, val)]);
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
      await _commitSyncTracking(tracked);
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
      await _commitSyncTracking(tracked);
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
export async function saveKey(key, val, { silent = false, allowDuringMigrationBlock = false, suppressSyncTrack = false } = {}) {
  return saveKeysAtomic([[key, val]], { silent, allowDuringMigrationBlock, suppressSyncTrack });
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
  out.boardSnapshot = sanitizeBoardSnapshot(out.boardSnapshot);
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
  const cleanNote = typeof g.note === 'string' ? g.note.trim().slice(0, 280) : '';
  if (cleanNote) out.note = cleanNote;
  else if ('note' in out) delete out.note;

  if (Array.isArray(g.tags)) {
    const cleanTags = [...new Set(g.tags.filter(x => typeof x === 'string' && x.trim()).map(x => x.trim().slice(0, 32)))].slice(0, 6);
    if (cleanTags.length > 0) out.tags = cleanTags;
    else if ('tags' in out) delete out.tags;
  } else if ('tags' in out) {
    delete out.tags;
  }

  const fallbackUpdatedAt = /^\d{4}-\d{2}-\d{2}$/.test(out.date)
    ? `${out.date}T00:00:00.000Z`
    : DEFAULT_LEGACY_UPDATED_AT;
  out.updatedAt = _normalizeIsoTimestamp(g.updatedAt, fallbackUpdatedAt);
  out.deletedAt = g.deletedAt ? _normalizeIsoTimestamp(g.deletedAt, null) : null;
  out.deviceId = typeof g.deviceId === 'string' && g.deviceId ? g.deviceId : null;
  const prevSchema = toInt(g.schemaVersion);
  out.schemaVersion = prevSchema > SCHEMA_VERSION ? prevSchema : SCHEMA_VERSION;
  return out;
}

export function migratePlayer(p) {
  if (!p || typeof p !== 'object') return null;
  const rawColor = p.color;
  const cleanColor = (rawColor === '' || rawColor === null || rawColor === undefined) ? '' : sanitizeColor(rawColor);
  const prevSchema = toInt(p.schemaVersion);
  return {
    ...p,
    id: p.id || uid(),
    name: String(p.name || 'Jugador'),
    color: cleanColor,
    updatedAt: _normalizeIsoTimestamp(p.updatedAt, DEFAULT_LEGACY_UPDATED_AT),
    deletedAt: p.deletedAt ? _normalizeIsoTimestamp(p.deletedAt, null) : null,
    deviceId: typeof p.deviceId === 'string' && p.deviceId ? p.deviceId : null,
    schemaVersion: prevSchema > SCHEMA_VERSION ? prevSchema : SCHEMA_VERSION
  };
}

export function migrateGroup(g) {
  if (!g || typeof g !== 'object') return null;
  const prevSchema = toInt(g.schemaVersion);
  return {
    ...g,
    id: g.id || uid(),
    name: String(g.name || 'Grupo'),
    playerIds: Array.isArray(g.playerIds) ? g.playerIds : [],
    updatedAt: _normalizeIsoTimestamp(g.updatedAt, DEFAULT_LEGACY_UPDATED_AT),
    deletedAt: g.deletedAt ? _normalizeIsoTimestamp(g.deletedAt, null) : null,
    deviceId: typeof g.deviceId === 'string' && g.deviceId ? g.deviceId : null,
    schemaVersion: prevSchema > SCHEMA_VERSION ? prevSchema : SCHEMA_VERSION
  };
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
  const [rawPlayers, rawGroups, rawGames, lastBackupVal, rawTombstones, rawOutbox] = await Promise.all([
    loadKey('catan_players', []),
    loadKey('catan_groups', []),
    loadKey('catan_games', []),
    loadKey('catan_last_backup', null),
    loadKey(TOMBSTONES_KEY, null),
    loadKey(SYNC_OUTBOX_KEY, []),
    loadLocalAvatars()
  ]);
  appState.lastBackup = lastBackupVal;
  try {
    if (typeof localStorage !== 'undefined') {
      appState.shareCardShowAvatars = localStorage.getItem('catan_share_card_avatars') === '1';
    }
  } catch (_) {}
  const { tombstones: cleanTombs, purged } = purgeExpiredTombstones(rawTombstones);
  _tombstones = cleanTombs;
  _syncOutbox = Array.isArray(rawOutbox) ? rawOutbox.filter(o => o && o.key && o.col && o.docId) : [];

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
        { silent: true, allowDuringMigrationBlock: true, suppressSyncTrack: true }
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
      if (toWrite.length) await saveKeysAtomic(toWrite, { silent: true, suppressSyncTrack: true });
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

  _lastSyncedSnapshot.catan_players = _cloneCollectionMap(appState.players);
  _lastSyncedSnapshot.catan_groups = _cloneCollectionMap(appState.groups);
  _lastSyncedSnapshot.catan_games = _cloneCollectionMap(appState.games);
  if (purged > 0) {
    await saveKeysAtomic([[TOMBSTONES_KEY, _tombstones]], { silent: true, allowDuringMigrationBlock: true, suppressSyncTrack: true });
  }
}

// ---------- Reconciliación Local-First (Schema v4 · LWW + Tombstones) ----------
export function resolveLwwRecord(localRec, remoteRec) {
  if (!localRec) return 'remote';
  if (!remoteRec) return 'local';
  const locTs = _normalizeIsoTimestamp(localRec.updatedAt, DEFAULT_LEGACY_UPDATED_AT);
  const remTs = _normalizeIsoTimestamp(remoteRec.updatedAt, DEFAULT_LEGACY_UPDATED_AT);
  if (remTs > locTs) return 'remote';
  if (locTs > remTs) return 'local';
  const locDev = String(localRec.deviceId || '');
  const remDev = String(remoteRec.deviceId || '');
  return remDev > locDev ? 'remote' : 'local';
}

export function mergeCollectionsForCloud(localState, remoteState, { mergePlayersByName = true } = {}) {
  const locPlayers = migrateCollection(localState?.players || [], migratePlayer).out;
  const locGroups = migrateCollection(localState?.groups || [], migrateGroup).out;
  const locGames = migrateCollection(localState?.games || [], migrateGame).out;
  const locTombs = _normalizeTombstonesStore(localState?.tombstones);

  const remPlayersAll = (remoteState?.players || []).filter(Boolean);
  const remGroupsAll = (remoteState?.groups || []).filter(Boolean);
  const remGamesAll = (remoteState?.games || []).filter(Boolean);

  // Detectar colisiones de nombre entre jugadores activos locales y remotos con distinto id
  const remPlayerById = new Map(remPlayersAll.map(p => [p.id, p]));
  const remActiveByName = new Map();
  remPlayersAll.forEach(p => {
    if (!p.deletedAt && p.name) remActiveByName.set(p.name.trim().toLowerCase(), p);
  });

  const playerIdRemap = new Map();
  const nameCollisions = [];
  locPlayers.forEach(lp => {
    if (remPlayerById.has(lp.id)) return;
    const match = remActiveByName.get(lp.name.trim().toLowerCase());
    if (match) {
      nameCollisions.push({ localId: lp.id, remoteId: match.id, name: lp.name });
      if (mergePlayersByName) playerIdRemap.set(lp.id, match.id);
    }
  });

  const remapPid = (pid) => playerIdRemap.get(pid) || pid;
  const remappedLocPlayers = locPlayers.filter(p => !playerIdRemap.has(p.id));
  const remappedLocGroups = locGroups.map(g => ({
    ...g,
    playerIds: [...new Set((g.playerIds || []).map(remapPid))]
  }));
  const remappedLocGames = locGames.map(g => ({
    ...g,
    entries: (g.entries || []).map(e => ({ ...e, playerId: remapPid(e.playerId) }))
  }));

  const outTombs = { players: {}, groups: {}, games: {} };
  const toUpload = { players: [], groups: [], games: [] };
  const conflicts = [];

  function reconcile(col, localActiveList, remoteAllList, migrateFn) {
    const locMap = new Map(localActiveList.map(it => [it.id, it]));
    const remMap = new Map(remoteAllList.map(it => [it.id, it.deletedAt ? it : migrateFn(it)]));
    const allIds = new Set([
      ...locMap.keys(),
      ...Object.keys(locTombs[col] || {}),
      ...remMap.keys()
    ]);
    const activeOut = [];

    for (const id of allIds) {
      const locRec = locMap.get(id) || (locTombs[col] && locTombs[col][id]) || null;
      const remRec = remMap.get(id) || null;
      if (locRec && !remRec) {
        if (locRec.deletedAt) outTombs[col][id] = locRec;
        else activeOut.push(locRec);
        toUpload[col].push(locRec);
      } else if (!locRec && remRec) {
        if (remRec.deletedAt) outTombs[col][id] = { id, deletedAt: remRec.deletedAt, updatedAt: remRec.updatedAt || remRec.deletedAt, deviceId: remRec.deviceId || null };
        else activeOut.push(remRec);
      } else if (locRec && remRec) {
        const winner = resolveLwwRecord(locRec, remRec);
        const chosen = winner === 'remote' ? remRec : locRec;
        if (col === 'games' && winner === 'remote' && !locRec.deletedAt && !_deepEqual(locRec, remRec)) {
          conflicts.push({ id, local: locRec, remote: remRec });
        }
        if (chosen.deletedAt) {
          outTombs[col][id] = { id, deletedAt: chosen.deletedAt, updatedAt: chosen.updatedAt || chosen.deletedAt, deviceId: chosen.deviceId || null };
        } else {
          activeOut.push(chosen);
        }
        if (winner === 'local' && !_deepEqual(locRec, remRec)) {
          toUpload[col].push(locRec);
        }
      }
    }
    return activeOut;
  }

  const players = reconcile('players', remappedLocPlayers, remPlayersAll, migratePlayer);
  const groups = reconcile('groups', remappedLocGroups, remGroupsAll, migrateGroup);
  const games = reconcile('games', remappedLocGames, remGamesAll, migrateGame);
  const { tombstones } = purgeExpiredTombstones(outTombs);

  return { players, groups, games, tombstones, toUpload, nameCollisions, conflicts, playerIdRemap: Object.fromEntries(playerIdRemap) };
}

export async function applyRemoteSyncSnapshot({ players, groups, games, tombstones, playerIdRemap = null }) {
  const nextPlayers = migrateCollection(players || [], migratePlayer).out;
  const nextGroups = migrateCollection(groups || [], migrateGroup).out;
  const nextGames = migrateCollection(games || [], migrateGame).out;
  const { tombstones: nextTombs } = purgeExpiredTombstones(tombstones || _tombstones);

  const ok = await saveKeysAtomic([
    ['catan_players', nextPlayers],
    ['catan_groups', nextGroups],
    ['catan_games', nextGames],
    [TOMBSTONES_KEY, nextTombs]
  ], { silent: true, suppressSyncTrack: true });
  if (!ok) return false;

  appState.players = nextPlayers;
  appState.groups = nextGroups;
  appState.games = nextGames;
  _tombstones = nextTombs;
  _lastSyncedSnapshot.catan_players = _cloneCollectionMap(nextPlayers);
  _lastSyncedSnapshot.catan_groups = _cloneCollectionMap(nextGroups);
  _lastSyncedSnapshot.catan_games = _cloneCollectionMap(nextGames);
  if (playerIdRemap) await remapLocalAvatars(playerIdRemap);
  await pruneLocalAvatars(nextPlayers.map(p => p.id));
  return true;
}


// ---------- Avatares locales de jugadores (100 % IndexedDB local, nunca nube) ----------
export function sanitizeAvatarDataUrl(val) {
  if (typeof val !== 'string') return '';
  const trimmed = val.trim();
  if (!trimmed || trimmed.length > MAX_AVATAR_DATAURL_LEN) return '';
  if (!/^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(trimmed)) return '';
  return trimmed;
}

function _sanitizeAvatarsMap(raw) {
  const clean = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return clean;
  for (const [pid, val] of Object.entries(raw)) {
    if (!pid || typeof pid !== 'string' || pid.length > 64) continue;
    const safe = sanitizeAvatarDataUrl(val);
    if (safe) clean[pid] = safe;
  }
  return clean;
}

async function _persistLocalAvatarsMap(map) {
  const clean = _sanitizeAvatarsMap(map);
  const prev = appState.playerAvatars || {};
  try {
    const res = await idbSet(LOCAL_AVATARS_KEY, clean);
    if (!res || !res.ok) {
      appState.playerAvatars = prev;
      return false;
    }
    appState.playerAvatars = clean;
    return true;
  } catch (_) {
    appState.playerAvatars = prev;
    return false;
  }
}

export async function loadLocalAvatars() {
  try {
    const raw = await idbGet(LOCAL_AVATARS_KEY);
    const clean = _sanitizeAvatarsMap(raw);
    appState.playerAvatars = clean;
    return clean;
  } catch (_) {
    appState.playerAvatars = {};
    return {};
  }
}

export function getPlayerAvatar(playerId) {
  if (!playerId || !appState.playerAvatars) return '';
  return appState.playerAvatars[playerId] || '';
}

export async function savePlayerAvatar(playerId, dataUrl) {
  if (!playerId) return false;
  const safe = sanitizeAvatarDataUrl(dataUrl);
  if (!safe) return false;
  const next = { ...(appState.playerAvatars || {}), [playerId]: safe };
  return _persistLocalAvatarsMap(next);
}

export async function deletePlayerAvatar(playerId) {
  if (!playerId || !appState.playerAvatars || !(playerId in appState.playerAvatars)) return true;
  const next = { ...appState.playerAvatars };
  delete next[playerId];
  return _persistLocalAvatarsMap(next);
}

export async function clearAllLocalAvatars() {
  return _persistLocalAvatarsMap({});
}

export async function pruneLocalAvatars(validPlayerIds) {
  const validSet = validPlayerIds instanceof Set
    ? validPlayerIds
    : new Set(Array.isArray(validPlayerIds) ? validPlayerIds : []);
  const cur = appState.playerAvatars || {};
  const next = {};
  let removed = 0;
  for (const [pid, url] of Object.entries(cur)) {
    if (validSet.has(pid)) next[pid] = url;
    else removed++;
  }
  if (removed === 0) return true;
  return _persistLocalAvatarsMap(next);
}

export async function remapLocalAvatars(idMap) {
  if (!idMap || typeof idMap !== 'object') return false;
  const cur = appState.playerAvatars || {};
  let changed = false;
  const next = { ...cur };
  for (const [oldId, newId] of Object.entries(idMap)) {
    if (!oldId || !newId || oldId === newId) continue;
    if (next[oldId]) {
      if (!next[newId]) next[newId] = next[oldId];
      delete next[oldId];
      changed = true;
    }
  }
  if (!changed) return false;
  return _persistLocalAvatarsMap(next);
}

/** Valida y decodifica un archivo de imagen local a HTMLImageElement. */
export async function loadImageFromAvatarFile(file) {
  if (!file || typeof file !== 'object') throw new Error('Archivo inválido');
  if (file.type && !ALLOWED_AVATAR_MIMES.has(file.type.toLowerCase())) {
    throw new Error('Formato de imagen no soportado');
  }
  if (typeof file.size === 'number' && file.size > 15 * 1024 * 1024) {
    throw new Error('Imagen demasiado grande (máx. 15 MB)');
  }
  const objUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('No se pudo leer la imagen'));
      el.src = objUrl;
    });
    const w = img.naturalWidth || img.width;
    const h = img.naturalHeight || img.height;
    if (!w || !h) throw new Error('Dimensiones inválidas');
    return img;
  } finally {
    try { URL.revokeObjectURL(objUrl); } catch (_) {}
  }
}

/** Normaliza los parámetros de encuadre del avatar (zoom 1..3, pan -1..1, rotación 0/90/180/270). */
export function normalizeAvatarCropParams({ zoom = 1, panX = 0, panY = 0, rotation = 0 } = {}) {
  const zNum = Number(zoom);
  const pxNum = Number(panX);
  const pyNum = Number(panY);
  const rNum = Number(rotation);
  const z = Math.max(1, Math.min(3, Number.isFinite(zNum) ? zNum : 1));
  const px = Math.max(-1, Math.min(1, Number.isFinite(pxNum) ? pxNum : 0));
  const py = Math.max(-1, Math.min(1, Number.isFinite(pyNum) ? pyNum : 0));
  const snapped = Number.isFinite(rNum) ? Math.round(rNum / 90) * 90 : 0;
  const rot = ((snapped % 360) + 360) % 360;
  return { zoom: z, panX: px, panY: py, rotation: rot };
}

/** Valida y decodifica un data URL de avatar local a HTMLImageElement. */
export async function loadImageFromDataUrl(dataUrl) {
  const safe = sanitizeAvatarDataUrl(dataUrl);
  if (!safe) throw new Error('Imagen inválida');
  const img = await new Promise((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('No se pudo leer la imagen'));
    el.src = safe;
  });
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;
  if (!w || !h) throw new Error('Dimensiones inválidas');
  return img;
}

/** Recorta con zoom/encuadre/rotación manual en canvas local (destruye 100 % EXIF/GPS). */
export function renderCroppedAvatarFromImage(img, { zoom = 1, panX = 0, panY = 0, rotation = 0, size = 192, quality = 0.82, targetCanvas = null } = {}) {
  const w = img && (img.naturalWidth || img.width);
  const h = img && (img.naturalHeight || img.height);
  if (!w || !h) throw new Error('Dimensiones inválidas');
  const { zoom: z, panX: px, panY: py, rotation: rot } = normalizeAvatarCropParams({ zoom, panX, panY, rotation });
  const effW = (rot % 180 === 0) ? w : h;
  const effH = (rot % 180 === 0) ? h : w;
  const cropSide = Math.min(effW, effH) / z;
  const maxOffX = Math.max(0, (effW - cropSide) / 2);
  const maxOffY = Math.max(0, (effH - cropSide) / 2);
  const centerX = effW / 2 + px * maxOffX;
  const centerY = effH / 2 + py * maxOffY;

  const canvas = targetCanvas || document.createElement('canvas');
  if (canvas.width !== size) canvas.width = size;
  if (canvas.height !== size) canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas no disponible');
  ctx.clearRect(0, 0, size, size);
  ctx.save();
  const scale = size / cropSide;
  ctx.translate(size / 2, size / 2);
  ctx.scale(scale, scale);
  ctx.translate(-centerX, -centerY);
  ctx.translate(effW / 2, effH / 2);
  ctx.rotate((rot * Math.PI) / 180);
  ctx.drawImage(img, -w / 2, -h / 2, w, h);
  ctx.restore();
  let dataUrl = '';
  try {
    const webp = canvas.toDataURL('image/webp', quality);
    if (webp && webp.startsWith('data:image/webp;base64,')) dataUrl = webp;
  } catch (_) {}
  if (!dataUrl) {
    dataUrl = canvas.toDataURL('image/jpeg', quality);
  }
  const safe = sanitizeAvatarDataUrl(dataUrl);
  if (!safe) throw new Error('No se pudo comprimir la foto');
  return safe;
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

export async function exportBackup({ includeLocalAvatars = false } = {}) {
  const payload = {
    app: 'SettlerLab', appVersion: '7.5.0', generatorVersion: GENERATOR_VERSION, schemaVersion: SCHEMA_VERSION,
    exportedAt: new Date().toISOString(), players: appState.players, groups: appState.groups, games: appState.games
  };
  if (includeLocalAvatars && appState.playerAvatars) {
    const activeIds = new Set((appState.players || []).map(p => p.id));
    const filteredAvatars = {};
    for (const [pid, url] of Object.entries(_sanitizeAvatarsMap(appState.playerAvatars))) {
      if (activeIds.has(pid)) filteredAvatars[pid] = url;
    }
    if (Object.keys(filteredAvatars).length > 0) {
      payload.localAvatars = filteredAvatars;
    }
  }
  const jsonText = JSON.stringify(payload, null, 2);
  const d = new Date();
  const stamp = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const filename = `settlerlab-respaldo-${stamp}.json`;
  const sharedNative = await nativeShareOrSaveFile({ filename, textContent: jsonText, title: 'SettlerLab Backup' });
  if (!sharedNative) {
    const blob = new Blob([jsonText], { type: 'application/json' });
    const a = document.createElement('a');
    a.download = filename;
    a.href = URL.createObjectURL(blob);
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  }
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
  let avatarIdMap = null;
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
    const idMap = Object.create(null);
    const newPlayers = [];
    inPlayers.forEach(p => {
      const byId = appState.players.find(x => x.id === p.id);
      const byName = appState.players.find(x => x.name.trim().toLowerCase() === p.name.trim().toLowerCase());
      const match = byId || byName;
      idMap[p.id] = match ? match.id : p.id;
      if (!match) newPlayers.push(p);
    });
    avatarIdMap = idMap;
    const remap = id => (id && idMap[id]) ? idMap[id] : id;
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
  ], { forceTouchTimestamp: mode === 'replace' });
  if (!ok) return false;

  appState.players = nextPlayers;
  appState.groups = nextGroups;
  appState.games = nextGames;

  // Importar o depurar avatares locales (solo IndexedDB local, nunca nube)
  const validIds = new Set(nextPlayers.map(p => p.id));
  if (data.localAvatars && typeof data.localAvatars === 'object') {
    const incomingAvatars = _sanitizeAvatarsMap(data.localAvatars);
    const mergedAvatars = Object.create(null);
    if (mode !== 'replace' && appState.playerAvatars) {
      for (const [k, v] of Object.entries(appState.playerAvatars)) mergedAvatars[k] = v;
    }
    for (const [srcId, url] of Object.entries(incomingAvatars)) {
      const targetId = avatarIdMap ? (avatarIdMap[srcId] || srcId) : srcId;
      if (validIds.has(targetId) && (mode === 'replace' || !mergedAvatars[targetId])) {
        mergedAvatars[targetId] = url;
      }
    }
    for (const pid of Object.keys(mergedAvatars)) {
      if (!validIds.has(pid)) delete mergedAvatars[pid];
    }
    await _persistLocalAvatarsMap(mergedAvatars);
  } else {
    await pruneLocalAvatars(validIds);
  }

  showToast(summary, 'ok', 7000);
  renderBackupView();
  return true;
}

let _backupCloudRenderer = null;

export function registerBackupCloudRenderer(fn) {
  _backupCloudRenderer = typeof fn === 'function' ? fn : null;
}

export function renderBackupView() {
  const el = document.getElementById('sub-backup');
  if (!el) return;
  const since = gamesSinceBackup();
  const backupSubBtn = document.querySelector('#statsSubnav button[data-sub="backup"]');
  if (backupSubBtn) backupSubBtn.textContent = since > 0 ? `${t('subBackup')} (${since})` : t('subBackup');
  const locale = getLang() === 'en' ? 'en-US' : 'es-MX';
  const last = appState.lastBackup?.date ? new Date(appState.lastBackup.date).toLocaleString(locale) : t('backupNever');
  const activePlayerIds = new Set((appState.players || []).map(p => p.id));
  const avatarCount = Object.keys(appState.playerAvatars || {}).filter(id => activePlayerIds.has(id)).length;
  el.innerHTML = `
    <div id="cloudSyncCardHost"></div>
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
      ${avatarCount > 0 ? `<label class="checkbox-row backup-avatars-opt"><input type="checkbox" id="cbExportIncludeAvatars"> <span>${escapeHtml(t('backupIncludeAvatars', { n: avatarCount }))}</span></label>` : ''}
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
  document.getElementById('btnExportData').addEventListener('click', async () => {
    const includeLocalAvatars = !!document.getElementById('cbExportIncludeAvatars')?.checked;
    await exportBackup({ includeLocalAvatars });
    renderBackupView();
  });
  const fileInput = document.getElementById('importFile');
  document.getElementById('btnImportData').addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', async () => {
    const file = fileInput.files && fileInput.files[0];
    if (!file) return;
    const mode = el.querySelector('input[name="importMode"]:checked')?.value || 'merge';
    await importBackup(file, mode);
    fileInput.value = '';
  });
  if (_backupCloudRenderer) _backupCloudRenderer();
}
