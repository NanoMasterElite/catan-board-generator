// ============================================================
// MOTOR DE SINCRONIZACIÓN LOCAL-FIRST (V7 · OUTBOX + DELTA PULL + LWW)
// ============================================================
import { SCHEMA_VERSION } from '../config/constants.js';
import { appState } from '../state/appState.js';
import {
  loadKey,
  saveKey,
  saveKeysAtomic,
  getDeviceId,
  getSyncOutbox,
  clearOutboxEntries,
  onLocalSyncOutboxChange,
  getTombstones,
  mergeCollectionsForCloud,
  applyRemoteSyncSnapshot,
  sanitizeBoardSnapshot
} from './persistence.js';
import { clearAllLocalAvatars } from './avatars.js';
import {
  isCloudOriginSupported,
  isCloudConfigured,
  getFirebaseAdapter
} from './firebaseClient.js';

const CLOUD_ENABLED_KEY = 'catan_cloud_enabled';
const SYNC_CURSORS_KEY = 'catan_sync_cursors';
const SYNC_PREFS_ENABLED_KEY = 'catan_sync_prefs_enabled';
const SYNC_CONFLICTS_KEY = 'catan_sync_conflicts';
const PRE_MERGE_BACKUP_KEY = 'catan_autobackup_before_cloud_merge';
const CLOCK_SKEW_MARGIN_MS = 5000;
const VISIBILITY_PULL_COOLDOWN_MS = 30000;
const FULL_RECONCILE_DOC_THRESHOLD = 100;
const FULL_RECONCILE_SMALL_INTERVAL_MS = 24 * 60 * 60 * 1000;
const FULL_RECONCILE_LARGE_INTERVAL_MS = 7 * 24 * 60 * 60 * 1000;

export const cloudSyncState = {
  supportedOrigin: false,
  configured: false,
  status: 'local',          // 'local' | 'unconfigured' | 'idle' | 'syncing' | 'pending' | 'error'
  user: null,               // { uid, email, displayName, photoURL } | null
  lastSyncAt: null,
  pendingCount: 0,
  syncPrefs: true,
  lastError: null,
  conflicts: [],
  cloudCounts: null         // { players, groups, games } | null
};

const _cloudListeners = new Set();
let _cloudInitDone = false;
let _authUnsub = null;
let _onDataUpdated = null;
let _onPrefsUpdated = null;
let _onCollisionPrompt = null;
let _pushDebounceTimer = null;
let _prefsDebounceTimer = null;
let _retryTimer = null;
let _retryAttempt = 0;
let _syncInFlight = null;
let _cloudOpQueue = Promise.resolve();
let _lastVisibilityPullAt = 0;

function _enqueueCloudOp(fn) {
  const run = _cloudOpQueue.then(fn, fn);
  _cloudOpQueue = run.catch(() => {});
  return run;
}

function _safeId(val, fallback = '') {
  const s = typeof val === 'string' ? val.trim() : '';
  return (s || fallback).slice(0, 64);
}

function _safeHexColor(val) {
  return typeof val === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(val.trim()) ? val.trim() : '';
}
let _cursors = { uid: null, players: null, groups: null, games: null, lastSyncAt: null, lastFullReconcileAt: null, cloudCounts: null };

export function shouldRunAdaptiveFullReconcile(nowMs = Date.now()) {
  const totalDocs = (appState.players?.length || 0) + (appState.groups?.length || 0) + (appState.games?.length || 0);
  const intervalMs = totalDocs > FULL_RECONCILE_DOC_THRESHOLD
    ? FULL_RECONCILE_LARGE_INTERVAL_MS
    : FULL_RECONCILE_SMALL_INTERVAL_MS;
  const lastMs = _cursors.lastFullReconcileAt ? Date.parse(_cursors.lastFullReconcileAt) : NaN;
  if (!Number.isFinite(lastMs)) return true;
  return (nowMs - lastMs) >= intervalMs;
}

function _emitCloudState() {
  const snap = getCloudSyncState();
  _cloudListeners.forEach(fn => {
    try { fn(snap); } catch (_) {}
  });
}

export function getCloudSyncState() {
  return {
    ...cloudSyncState,
    user: cloudSyncState.user ? { ...cloudSyncState.user } : null,
    conflicts: cloudSyncState.conflicts.slice(),
    cloudCounts: cloudSyncState.cloudCounts ? { ...cloudSyncState.cloudCounts } : null
  };
}

export function onCloudSyncStateChange(fn) {
  if (typeof fn !== 'function') return () => {};
  _cloudListeners.add(fn);
  return () => _cloudListeners.delete(fn);
}

function _isOnline() {
  if (typeof navigator === 'undefined') return true;
  return navigator.onLine !== false;
}

function _subtractMarginIso(iso) {
  if (!iso) return null;
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return null;
  return new Date(Math.max(0, ms - CLOCK_SKEW_MARGIN_MS)).toISOString();
}

function _maxUpdatedAt(records, currentCursor) {
  let maxIso = currentCursor || null;
  for (const r of records || []) {
    const ts = r && (r.updatedAt || r.deletedAt);
    if (ts && (!maxIso || ts > maxIso)) maxIso = ts;
  }
  return maxIso;
}

function _sanitizeForFirestore(col, rec) {
  if (!rec) return null;
  const docId = _safeId(rec.id);
  const devId = _safeId(rec.deviceId || getDeviceId());
  if (rec.deletedAt) {
    return {
      id: docId,
      deletedAt: rec.deletedAt,
      updatedAt: rec.updatedAt || rec.deletedAt,
      deviceId: devId,
      schemaVersion: SCHEMA_VERSION
    };
  }
  if (col === 'players') {
    return {
      id: docId,
      name: String(rec.name || 'Jugador').slice(0, 40),
      color: _safeHexColor(rec.color),
      updatedAt: rec.updatedAt,
      deletedAt: null,
      deviceId: devId,
      schemaVersion: SCHEMA_VERSION
    };
  }
  if (col === 'groups') {
    return {
      id: docId,
      name: String(rec.name || 'Grupo').slice(0, 60),
      playerIds: Array.isArray(rec.playerIds)
        ? rec.playerIds.filter(x => typeof x === 'string' && x.trim()).map(x => x.trim().slice(0, 64)).slice(0, 30)
        : [],
      updatedAt: rec.updatedAt,
      deletedAt: null,
      deviceId: devId,
      schemaVersion: SCHEMA_VERSION
    };
  }
  if (col === 'games') {
    const cleanNote = typeof rec.note === 'string' ? rec.note.trim().slice(0, 280) : '';
    const cleanTags = Array.isArray(rec.tags)
      ? [...new Set(rec.tags.filter(x => typeof x === 'string' && x.trim()).map(x => x.trim().slice(0, 32)))].slice(0, 6)
      : [];
    const safeTargetVp = Math.max(1, Math.min(40, Math.round(Number(rec.targetVp) || 10)));
    const safeSnap = sanitizeBoardSnapshot(rec.boardSnapshot);
    const out = {
      id: docId,
      date: String(rec.date || '').slice(0, 20),
      groupId: rec.groupId ? _safeId(rec.groupId) : null,
      boardId: rec.boardId ? _safeId(rec.boardId) : null,
      boardLabel: rec.boardLabel ? String(rec.boardLabel).slice(0, 120) : null,
      expansion: String(rec.expansion || 'Catán Estándar').slice(0, 80),
      seed: rec.seed ? String(rec.seed).slice(0, 160) : null,
      targetVp: safeTargetVp,
      portCaptain: !!rec.portCaptain,
      entreAmigos: !!rec.entreAmigos,
      botaVieja: !!rec.botaVieja,
      eventCards: !!rec.eventCards,
      catanForTwo: !!rec.catanForTwo,
      helpersOfCatan: !!rec.helpersOfCatan,
      friendlyRobber: !!rec.friendlyRobber,
      entries: Array.isArray(rec.entries) ? rec.entries.slice(0, 12) : [],
      diceLog: rec.diceLog || null,
      boardSnapshot: safeSnap,
      ...(cleanNote ? { note: cleanNote } : {}),
      ...(cleanTags.length ? { tags: cleanTags } : {}),
      updatedAt: rec.updatedAt,
      deletedAt: null,
      deviceId: devId,
      schemaVersion: SCHEMA_VERSION
    };
    return out;
  }
  return rec;
}

function _buildCurrentProfileDoc() {
  const prefs = {
    lang: appState.lang === 'en' ? 'en' : 'es',
    darkTheme: !!appState.darkTheme,
    highContrast: !!appState.highContrast,
    shortcutsEnabled: appState.shortcutsEnabled !== false
  };
  try {
    if (typeof localStorage !== 'undefined') {
      const rawTimer = localStorage.getItem('catan_timer_prefs');
      if (rawTimer) {
        const tp = JSON.parse(rawTimer);
        const dur = parseInt(tp?.durationSec, 10);
        if (Number.isFinite(dur) && dur >= 15 && dur <= 600) prefs.timerDurationSec = dur;
        if (typeof tp?.sound === 'boolean') prefs.timerSound = tp.sound;
      }
    }
  } catch (_) {}
  return {
    schemaVersion: SCHEMA_VERSION,
    updatedAt: new Date().toISOString(),
    deviceId: getDeviceId(),
    prefs,
    recentMaps: Array.isArray(appState.recentMaps) ? appState.recentMaps.slice(0, 12) : []
  };
}

function _updateStatusFromOutbox() {
  cloudSyncState.pendingCount = getSyncOutbox().length;
  if (!cloudSyncState.supportedOrigin || !cloudSyncState.configured) {
    cloudSyncState.status = cloudSyncState.supportedOrigin ? 'unconfigured' : 'local';
  } else if (!cloudSyncState.user) {
    cloudSyncState.status = 'local';
  } else if (cloudSyncState.pendingCount > 0 && !_isOnline()) {
    cloudSyncState.status = 'pending';
  } else if (cloudSyncState.status !== 'syncing' && cloudSyncState.status !== 'error') {
    cloudSyncState.status = cloudSyncState.pendingCount > 0 ? 'pending' : 'idle';
  }
  _emitCloudState();
}

function _schedulePush(delayMs = 1500) {
  clearTimeout(_pushDebounceTimer);
  if (!cloudSyncState.user || !_isOnline()) return;
  _pushDebounceTimer = setTimeout(() => {
    pushOutboxNow().catch(() => {});
  }, delayMs);
}

function _scheduleRetry() {
  clearTimeout(_retryTimer);
  if (!cloudSyncState.user || !_isOnline()) return;
  const base = Math.min(60000, 2000 * Math.pow(2, _retryAttempt));
  const jitter = Math.floor(Math.random() * 600);
  _retryAttempt = Math.min(6, _retryAttempt + 1);
  _retryTimer = setTimeout(() => {
    pushOutboxNow().catch(() => {});
  }, base + jitter);
}

async function _persistCursors() {
  await saveKey(SYNC_CURSORS_KEY, _cursors, { silent: true, allowDuringMigrationBlock: true, suppressSyncTrack: true });
}

async function _recordConflicts(newConflicts) {
  if (!Array.isArray(newConflicts) || newConflicts.length === 0) return;
  const stamp = new Date().toISOString();
  const tagged = newConflicts.map(c => ({ ...c, detectedAt: stamp }));
  cloudSyncState.conflicts = [...tagged, ...cloudSyncState.conflicts].slice(0, 10);
  await saveKey(SYNC_CONFLICTS_KEY, cloudSyncState.conflicts, { silent: true, allowDuringMigrationBlock: true, suppressSyncTrack: true });
}

export async function restoreSyncConflictLocal(conflictIndex) {
  const idx = Number(conflictIndex);
  if (!Number.isInteger(idx) || idx < 0 || idx >= cloudSyncState.conflicts.length) {
    return { ok: false };
  }
  const conflict = cloudSyncState.conflicts[idx];
  const localRec = conflict && conflict.local;
  if (!localRec || !localRec.id) return { ok: false };

  const restored = {
    ...localRec,
    deletedAt: null,
    updatedAt: new Date().toISOString(),
    deviceId: getDeviceId()
  };
  const existing = Array.isArray(appState.games) ? appState.games : [];
  const hasIdx = existing.findIndex(g => g && g.id === restored.id);
  const nextGames = hasIdx >= 0
    ? existing.map((g, i) => (i === hasIdx ? restored : g))
    : [...existing, restored];

  const ok = await saveKey('catan_games', nextGames);
  if (!ok) return { ok: false };
  appState.games = nextGames;

  cloudSyncState.conflicts = cloudSyncState.conflicts.filter((_, i) => i !== idx);
  await saveKey(SYNC_CONFLICTS_KEY, cloudSyncState.conflicts, { silent: true, allowDuringMigrationBlock: true, suppressSyncTrack: true });
  _updateStatusFromOutbox();
  if (typeof _onDataUpdated === 'function') _onDataUpdated();
  return { ok: true, id: restored.id };
}

export async function dismissSyncConflict(conflictIndex) {
  const idx = Number(conflictIndex);
  if (!Number.isInteger(idx) || idx < 0 || idx >= cloudSyncState.conflicts.length) {
    return false;
  }
  cloudSyncState.conflicts = cloudSyncState.conflicts.filter((_, i) => i !== idx);
  await saveKey(SYNC_CONFLICTS_KEY, cloudSyncState.conflicts, { silent: true, allowDuringMigrationBlock: true, suppressSyncTrack: true });
  _emitCloudState();
  return true;
}

export async function pushOutboxNow() {
  return _enqueueCloudOp(_pushOutboxNowImpl);
}

async function _pushOutboxNowImpl() {
  if (!cloudSyncState.user || !isCloudConfigured()) return { ok: false, pushed: 0 };
  if (!_isOnline()) {
    cloudSyncState.pendingCount = getSyncOutbox().length;
    cloudSyncState.status = cloudSyncState.pendingCount > 0 ? 'pending' : 'idle';
    _emitCloudState();
    return { ok: false, pushed: 0, offline: true };
  }
  const outbox = getSyncOutbox();
  if (outbox.length === 0) {
    cloudSyncState.pendingCount = 0;
    cloudSyncState.status = 'idle';
    _emitCloudState();
    return { ok: true, pushed: 0 };
  }

  const uid = cloudSyncState.user.uid;
  const tombs = getTombstones();
  const activeMaps = {
    players: new Map((appState.players || []).map(p => [p.id, p])),
    groups: new Map((appState.groups || []).map(g => [g.id, g])),
    games: new Map((appState.games || []).map(g => [g.id, g]))
  };

  const ops = [];
  const ackEntries = [];
  for (const item of outbox) {
    if (item.op === 'delete') {
      const tomb = (tombs[item.col] && tombs[item.col][item.docId]) || {
        id: item.docId,
        deletedAt: item.updatedAt,
        updatedAt: item.updatedAt,
        deviceId: item.deviceId || getDeviceId()
      };
      ops.push({ col: item.col, docId: item.docId, data: _sanitizeForFirestore(item.col, tomb) });
      ackEntries.push({ key: item.key, updatedAt: item.updatedAt });
    } else {
      const rec = activeMaps[item.col]?.get(item.docId);
      if (rec) {
        ops.push({ col: item.col, docId: item.docId, data: _sanitizeForFirestore(item.col, rec) });
      }
      ackEntries.push({ key: item.key, updatedAt: item.updatedAt });
    }
  }

  cloudSyncState.status = 'syncing';
  cloudSyncState.lastError = null;
  _emitCloudState();

  try {
    const adapter = await getFirebaseAdapter();
    if (ops.length > 0) {
      await adapter.batchWriteOps(uid, ops);
    }
    await clearOutboxEntries(ackEntries);
    _retryAttempt = 0;
    clearTimeout(_retryTimer);
    const nowIso = new Date().toISOString();
    _cursors.uid = uid;
    _cursors.lastSyncAt = nowIso;
    ops.forEach(op => {
      if (op.data?.updatedAt && (!_cursors[op.col] || op.data.updatedAt > _cursors[op.col])) {
        _cursors[op.col] = op.data.updatedAt;
      }
    });
    await _persistCursors();
    cloudSyncState.lastSyncAt = nowIso;
    cloudSyncState.pendingCount = getSyncOutbox().length;
    cloudSyncState.status = cloudSyncState.pendingCount > 0 ? 'pending' : 'idle';
    _emitCloudState();
    return { ok: true, pushed: ops.length };
  } catch (err) {
    cloudSyncState.lastError = err?.message || String(err);
    cloudSyncState.status = 'error';
    cloudSyncState.pendingCount = getSyncOutbox().length;
    _emitCloudState();
    _scheduleRetry();
    return { ok: false, pushed: 0, error: cloudSyncState.lastError };
  }
}

export async function runFirstLoginMerge({ mergePlayersByName = true } = {}) {
  return _enqueueCloudOp(() => _runFirstLoginMergeImpl({ mergePlayersByName }));
}

async function _runFirstLoginMergeImpl({ mergePlayersByName = true } = {}) {
  if (!cloudSyncState.user || !isCloudConfigured()) return { ok: false };
  const uid = cloudSyncState.user.uid;
  const capturedOutboxAcks = getSyncOutbox().map(o => ({ key: o.key, updatedAt: o.updatedAt }));
  cloudSyncState.status = 'syncing';
  cloudSyncState.lastError = null;
  _emitCloudState();

  try {
    const adapter = await getFirebaseAdapter();

    // Respaldo preventivo local antes de la primera fusión con la nube
    await saveKey(PRE_MERGE_BACKUP_KEY, {
      date: new Date().toISOString(),
      uid,
      players: appState.players,
      groups: appState.groups,
      games: appState.games,
      tombstones: getTombstones()
    }, { silent: true, allowDuringMigrationBlock: true, suppressSyncTrack: true });

    const [remPlayers, remGroups, remGames, remProfile] = await Promise.all([
      adapter.fetchCollection(uid, 'players', null),
      adapter.fetchCollection(uid, 'groups', null),
      adapter.fetchCollection(uid, 'games', null),
      adapter.fetchProfileDoc(uid).catch(() => null)
    ]);

    const localSnapshot = {
      players: appState.players,
      groups: appState.groups,
      games: appState.games,
      tombstones: getTombstones()
    };
    const remoteSnapshot = { players: remPlayers, groups: remGroups, games: remGames };

    let chosenMergeByName = mergePlayersByName;
    const preview = mergeCollectionsForCloud(localSnapshot, remoteSnapshot, { mergePlayersByName: true });
    if (preview.nameCollisions.length > 0 && typeof _onCollisionPrompt === 'function') {
      chosenMergeByName = await _onCollisionPrompt(preview.nameCollisions);
    }

    const merged = chosenMergeByName
      ? preview
      : mergeCollectionsForCloud(localSnapshot, remoteSnapshot, { mergePlayersByName: false });

    const applied = await applyRemoteSyncSnapshot(merged);
    if (!applied) throw new Error('No se pudo aplicar la fusión local.');

    const uploadOps = [];
    ['players', 'groups', 'games'].forEach(col => {
      (merged.toUpload[col] || []).forEach(rec => {
        uploadOps.push({ col, docId: rec.id, data: _sanitizeForFirestore(col, rec) });
      });
    });
    if (uploadOps.length > 0) {
      await adapter.batchWriteOps(uid, uploadOps);
    }

    if (cloudSyncState.syncPrefs) {
      if (remProfile && remProfile.prefs && typeof _onPrefsUpdated === 'function') {
        _onPrefsUpdated(remProfile.prefs);
      } else {
        await adapter.saveProfileDoc(uid, _buildCurrentProfileDoc()).catch(() => {});
      }
    }

    if (capturedOutboxAcks.length) await clearOutboxEntries(capturedOutboxAcks);
    await _recordConflicts(merged.conflicts);

    const nowIso = new Date().toISOString();
    const mergedCounts = {
      players: merged.players.length,
      groups: merged.groups.length,
      games: merged.games.length
    };
    _cursors = {
      uid,
      players: _maxUpdatedAt([...merged.players, ...remPlayers], nowIso),
      groups: _maxUpdatedAt([...merged.groups, ...remGroups], nowIso),
      games: _maxUpdatedAt([...merged.games, ...remGames], nowIso),
      lastSyncAt: nowIso,
      lastFullReconcileAt: nowIso,
      cloudCounts: mergedCounts
    };
    await _persistCursors();

    cloudSyncState.lastSyncAt = nowIso;
    cloudSyncState.pendingCount = getSyncOutbox().length;
    cloudSyncState.cloudCounts = { ...mergedCounts };
    cloudSyncState.status = 'idle';
    _emitCloudState();
    if (typeof _onDataUpdated === 'function') _onDataUpdated();
    return {
      ok: true,
      uploaded: uploadOps.length,
      players: merged.players.length,
      groups: merged.groups.length,
      games: merged.games.length,
      conflicts: merged.conflicts.length
    };
  } catch (err) {
    cloudSyncState.lastError = err?.message || String(err);
    cloudSyncState.status = 'error';
    _emitCloudState();
    return { ok: false, error: cloudSyncState.lastError };
  }
}

export async function pullDeltaNow({ force = false, fullReconcile = false } = {}) {
  return _enqueueCloudOp(() => _pullDeltaNowImpl({ force, fullReconcile }));
}

async function _pullDeltaNowImpl({ force = false, fullReconcile = false } = {}) {
  if (!cloudSyncState.user || !isCloudConfigured() || !_isOnline()) return { ok: false, pulled: 0 };
  const uid = cloudSyncState.user.uid;
  if (_cursors.uid !== uid || (!_cursors.players && !_cursors.groups && !_cursors.games)) {
    return runFirstLoginMerge();
  }
  if (!force && cloudSyncState.status === 'syncing') return { ok: false, pulled: 0 };

  cloudSyncState.status = 'syncing';
  cloudSyncState.lastError = null;
  _emitCloudState();

  try {
    const adapter = await getFirebaseAdapter();
    const [remPlayers, remGroups, remGames] = await Promise.all([
      adapter.fetchCollection(uid, 'players', fullReconcile ? null : _subtractMarginIso(_cursors.players)),
      adapter.fetchCollection(uid, 'groups', fullReconcile ? null : _subtractMarginIso(_cursors.groups)),
      adapter.fetchCollection(uid, 'games', fullReconcile ? null : _subtractMarginIso(_cursors.games))
    ]);

    const pulledCount = remPlayers.length + remGroups.length + remGames.length;
    let uploadedCount = 0;
    if (pulledCount > 0 || fullReconcile) {
      const merged = mergeCollectionsForCloud(
        {
          players: appState.players,
          groups: appState.groups,
          games: appState.games,
          tombstones: getTombstones()
        },
        { players: remPlayers, groups: remGroups, games: remGames },
        { mergePlayersByName: false }
      );
      await applyRemoteSyncSnapshot(merged);
      await _recordConflicts(merged.conflicts);
      if (fullReconcile) {
        const uploadOps = [];
        ['players', 'groups', 'games'].forEach(col => {
          (merged.toUpload[col] || []).forEach(rec => {
            uploadOps.push({ col, docId: rec.id, data: _sanitizeForFirestore(col, rec) });
          });
        });
        if (uploadOps.length > 0) {
          await adapter.batchWriteOps(uid, uploadOps);
          uploadedCount = uploadOps.length;
        }
        cloudSyncState.cloudCounts = {
          players: merged.players.length,
          groups: merged.groups.length,
          games: merged.games.length
        };
      }
      if (typeof _onDataUpdated === 'function') _onDataUpdated();
    }

    const nowIso = new Date().toISOString();
    _cursors = {
      uid,
      players: _maxUpdatedAt(remPlayers, _cursors.players || nowIso),
      groups: _maxUpdatedAt(remGroups, _cursors.groups || nowIso),
      games: _maxUpdatedAt(remGames, _cursors.games || nowIso),
      lastSyncAt: nowIso,
      lastFullReconcileAt: fullReconcile ? nowIso : (_cursors.lastFullReconcileAt || null),
      cloudCounts: cloudSyncState.cloudCounts ? { ...cloudSyncState.cloudCounts } : (_cursors.cloudCounts || null)
    };
    await _persistCursors();

    cloudSyncState.lastSyncAt = nowIso;
    cloudSyncState.pendingCount = getSyncOutbox().length;
    cloudSyncState.status = cloudSyncState.pendingCount > 0 ? 'pending' : 'idle';
    _emitCloudState();
    return { ok: true, pulled: pulledCount, uploaded: uploadedCount };
  } catch (err) {
    cloudSyncState.lastError = err?.message || String(err);
    cloudSyncState.status = 'error';
    _emitCloudState();
    return { ok: false, pulled: 0, error: cloudSyncState.lastError };
  }
}

export async function syncNow({ fullReconcile = false } = {}) {
  if (_syncInFlight) return _syncInFlight;
  _syncInFlight = (async () => {
    if (!cloudSyncState.user) return { ok: false };
    const uid = cloudSyncState.user.uid;
    if (_cursors.uid !== uid) {
      return runFirstLoginMerge();
    }
    const pushRes = await pushOutboxNow();
    if (!pushRes.ok && pushRes.offline) return pushRes;
    const pullRes = await pullDeltaNow({ force: true, fullReconcile });
    return {
      ok: pushRes.ok && pullRes.ok,
      pushed: (pushRes.pushed || 0) + (pullRes.uploaded || 0),
      pulled: pullRes.pulled || 0
    };
  })().finally(() => {
    _syncInFlight = null;
  });
  return _syncInFlight;
}

export async function fetchCloudSummary() {
  if (!cloudSyncState.user || !isCloudConfigured() || !_isOnline()) return null;
  try {
    const adapter = await getFirebaseAdapter();
    const uid = cloudSyncState.user.uid;
    const [remPlayers, remGroups, remGames] = await Promise.all([
      adapter.fetchCollection(uid, 'players', null),
      adapter.fetchCollection(uid, 'groups', null),
      adapter.fetchCollection(uid, 'games', null)
    ]);
    cloudSyncState.cloudCounts = {
      players: remPlayers.filter(r => r && !r.deletedAt).length,
      groups: remGroups.filter(r => r && !r.deletedAt).length,
      games: remGames.filter(r => r && !r.deletedAt).length
    };
    _emitCloudState();
    return { ...cloudSyncState.cloudCounts };
  } catch (_) {
    return null;
  }
}

export async function pushAllLocalToCloud() {
  return _enqueueCloudOp(_pushAllLocalToCloudImpl);
}

async function _pushAllLocalToCloudImpl() {
  if (!cloudSyncState.user || !isCloudConfigured()) return { ok: false };
  if (!_isOnline()) return { ok: false, offline: true };
  const uid = cloudSyncState.user.uid;
  const capturedOutboxAcks = getSyncOutbox().map(o => ({ key: o.key, updatedAt: o.updatedAt }));
  cloudSyncState.status = 'syncing';
  cloudSyncState.lastError = null;
  _emitCloudState();
  try {
    const adapter = await getFirebaseAdapter();
    const nowIso = new Date().toISOString();
    const devId = getDeviceId();
    const stampList = list => (Array.isArray(list) ? list : []).map(rec => ({
      ...rec,
      updatedAt: nowIso,
      deletedAt: null,
      deviceId: devId,
      schemaVersion: SCHEMA_VERSION
    }));
    const nextPlayers = stampList(appState.players);
    const nextGroups = stampList(appState.groups);
    const nextGames = stampList(appState.games);
    const localTombs = getTombstones();

    const ops = [];
    [['players', nextPlayers], ['groups', nextGroups], ['games', nextGames]].forEach(([col, list]) => {
      list.forEach(rec => {
        ops.push({ col, docId: rec.id, data: _sanitizeForFirestore(col, rec) });
      });
      const colTombs = localTombs && localTombs[col] ? Object.values(localTombs[col]) : [];
      colTombs.forEach(tomb => {
        if (!tomb || !tomb.id) return;
        const alreadyActive = list.some(r => r && r.id === tomb.id);
        if (alreadyActive) return;
        ops.push({ col, docId: tomb.id, data: _sanitizeForFirestore(col, { ...tomb, deletedAt: tomb.deletedAt || nowIso, updatedAt: tomb.updatedAt || nowIso, deviceId: tomb.deviceId || devId }) });
      });
    });
    if (ops.length > 0) {
      await adapter.batchWriteOps(uid, ops);
    }
    await applyRemoteSyncSnapshot({
      players: nextPlayers,
      groups: nextGroups,
      games: nextGames,
      tombstones: localTombs
    });
    if (capturedOutboxAcks.length) await clearOutboxEntries(capturedOutboxAcks);

    const [remPlayers, remGroups, remGames] = await Promise.all([
      adapter.fetchCollection(uid, 'players', null),
      adapter.fetchCollection(uid, 'groups', null),
      adapter.fetchCollection(uid, 'games', null)
    ]);
    cloudSyncState.cloudCounts = {
      players: remPlayers.filter(r => r && !r.deletedAt).length,
      groups: remGroups.filter(r => r && !r.deletedAt).length,
      games: remGames.filter(r => r && !r.deletedAt).length
    };
    _cursors = {
      uid,
      players: nowIso,
      groups: nowIso,
      games: nowIso,
      lastSyncAt: nowIso,
      lastFullReconcileAt: nowIso,
      cloudCounts: { ...cloudSyncState.cloudCounts }
    };
    await _persistCursors();
    cloudSyncState.lastSyncAt = nowIso;
    cloudSyncState.pendingCount = getSyncOutbox().length;
    cloudSyncState.status = 'idle';
    _emitCloudState();
    if (typeof _onDataUpdated === 'function') _onDataUpdated();
    return { ok: true, uploaded: ops.length };
  } catch (err) {
    cloudSyncState.lastError = err?.message || String(err);
    cloudSyncState.status = 'error';
    _emitCloudState();
    return { ok: false, error: cloudSyncState.lastError };
  }
}

export async function replaceLocalWithCloud() {
  return _enqueueCloudOp(_replaceLocalWithCloudImpl);
}

async function _replaceLocalWithCloudImpl() {
  if (!cloudSyncState.user || !isCloudConfigured()) return { ok: false };
  if (!_isOnline()) return { ok: false, offline: true };
  const uid = cloudSyncState.user.uid;
  const capturedOutboxAcks = getSyncOutbox().map(o => ({ key: o.key, updatedAt: o.updatedAt }));
  cloudSyncState.status = 'syncing';
  cloudSyncState.lastError = null;
  _emitCloudState();
  try {
    const adapter = await getFirebaseAdapter();
    await saveKey(PRE_MERGE_BACKUP_KEY, {
      date: new Date().toISOString(),
      uid,
      players: appState.players,
      groups: appState.groups,
      games: appState.games,
      tombstones: getTombstones()
    }, { silent: true, allowDuringMigrationBlock: true, suppressSyncTrack: true });

    const [remPlayers, remGroups, remGames] = await Promise.all([
      adapter.fetchCollection(uid, 'players', null),
      adapter.fetchCollection(uid, 'groups', null),
      adapter.fetchCollection(uid, 'games', null)
    ]);
    const splitCol = (list) => {
      const active = [];
      const tombs = {};
      (list || []).forEach(r => {
        if (!r || !r.id) return;
        if (r.deletedAt) {
          tombs[r.id] = { id: r.id, deletedAt: r.deletedAt, updatedAt: r.updatedAt || r.deletedAt, deviceId: r.deviceId || null };
        } else {
          active.push(r);
        }
      });
      return { active, tombs };
    };
    const pSplit = splitCol(remPlayers);
    const gSplit = splitCol(remGroups);
    const mSplit = splitCol(remGames);

    const applied = await applyRemoteSyncSnapshot({
      players: pSplit.active,
      groups: gSplit.active,
      games: mSplit.active,
      tombstones: { players: pSplit.tombs, groups: gSplit.tombs, games: mSplit.tombs }
    });
    if (!applied) throw new Error('No se pudo aplicar la copia de la nube.');

    if (capturedOutboxAcks.length) await clearOutboxEntries(capturedOutboxAcks);

    const nowIso = new Date().toISOString();
    const replacedCounts = {
      players: pSplit.active.length,
      groups: gSplit.active.length,
      games: mSplit.active.length
    };
    _cursors = {
      uid,
      players: _maxUpdatedAt(remPlayers, nowIso),
      groups: _maxUpdatedAt(remGroups, nowIso),
      games: _maxUpdatedAt(remGames, nowIso),
      lastSyncAt: nowIso,
      lastFullReconcileAt: nowIso,
      cloudCounts: replacedCounts
    };
    await _persistCursors();
    cloudSyncState.cloudCounts = { ...replacedCounts };
    cloudSyncState.lastSyncAt = nowIso;
    cloudSyncState.pendingCount = getSyncOutbox().length;
    cloudSyncState.status = 'idle';
    _emitCloudState();
    if (typeof _onDataUpdated === 'function') _onDataUpdated();
    return { ok: true, players: pSplit.active.length, groups: gSplit.active.length, games: mSplit.active.length };
  } catch (err) {
    cloudSyncState.lastError = err?.message || String(err);
    cloudSyncState.status = 'error';
    _emitCloudState();
    return { ok: false, error: cloudSyncState.lastError };
  }
}

export function schedulePrefsSync(delayMs = 1500) {
  if (!cloudSyncState.user || !cloudSyncState.syncPrefs || !isCloudConfigured() || !_isOnline()) return;
  clearTimeout(_prefsDebounceTimer);
  _prefsDebounceTimer = setTimeout(() => {
    syncPreferencesToCloud().catch(() => {});
  }, delayMs);
}

export async function syncPreferencesToCloud() {
  if (!cloudSyncState.user || !cloudSyncState.syncPrefs || !isCloudConfigured() || !_isOnline()) return false;
  try {
    const adapter = await getFirebaseAdapter();
    await adapter.saveProfileDoc(cloudSyncState.user.uid, _buildCurrentProfileDoc());
    return true;
  } catch (_) {
    return false;
  }
}

export async function setCloudSyncPrefsEnabled(enabled) {
  cloudSyncState.syncPrefs = !!enabled;
  await saveKey(SYNC_PREFS_ENABLED_KEY, cloudSyncState.syncPrefs, { silent: true, allowDuringMigrationBlock: true, suppressSyncTrack: true });
  _emitCloudState();
  if (cloudSyncState.syncPrefs && cloudSyncState.user) {
    await syncPreferencesToCloud();
  }
}

async function _attachFirebaseAuthListener() {
  if (_authUnsub) return;
  const adapter = await getFirebaseAdapter();
  await adapter.checkRedirectResult().catch(() => null);
  try { sessionStorage.removeItem('catan_auth_redirect_pending'); } catch (_) {}
  _authUnsub = adapter.onAuthStateChanged(async (user) => {
    const prevUid = cloudSyncState.user?.uid || null;
    cloudSyncState.user = user;
    if (user) {
      await saveKey(CLOUD_ENABLED_KEY, true, { silent: true, allowDuringMigrationBlock: true, suppressSyncTrack: true });
      if (prevUid !== user.uid) {
        await syncNow({ fullReconcile: shouldRunAdaptiveFullReconcile() });
      } else {
        _updateStatusFromOutbox();
      }
    } else {
      cloudSyncState.status = isCloudConfigured() ? 'local' : 'unconfigured';
      _emitCloudState();
    }
  });
}

export async function signInCloudWithGoogle() {
  const adapter = await getFirebaseAdapter();
  await _attachFirebaseAuthListener();
  const user = await adapter.signInWithGoogle();
  if (user) {
    cloudSyncState.user = user;
    await saveKey(CLOUD_ENABLED_KEY, true, { silent: true, allowDuringMigrationBlock: true, suppressSyncTrack: true });
    await syncNow();
  }
  return user;
}

export async function signInCloudWithEmail(email, password, { createAccount = false } = {}) {
  const adapter = await getFirebaseAdapter();
  await _attachFirebaseAuthListener();
  const user = createAccount
    ? await adapter.signUpWithEmail(email, password)
    : await adapter.signInWithEmail(email, password);
  if (user) {
    cloudSyncState.user = user;
    await saveKey(CLOUD_ENABLED_KEY, true, { silent: true, allowDuringMigrationBlock: true, suppressSyncTrack: true });
    await syncNow();
  }
  return user;
}

export async function sendCloudPasswordReset(email) {
  const adapter = await getFirebaseAdapter();
  await adapter.sendPasswordReset(email);
}

export async function signOutCloud({ clearLocalData = false } = {}) {
  clearTimeout(_pushDebounceTimer);
  clearTimeout(_retryTimer);
  if (isCloudConfigured()) {
    try {
      const adapter = await getFirebaseAdapter();
      await adapter.signOut();
    } catch (_) {}
  }
  cloudSyncState.user = null;
  cloudSyncState.lastError = null;
  cloudSyncState.cloudCounts = null;
  cloudSyncState.status = isCloudConfigured() ? 'local' : 'unconfigured';
  _cursors = { uid: null, players: null, groups: null, games: null, lastSyncAt: null, lastFullReconcileAt: null, cloudCounts: null };
  await saveKeysAtomic([
    [CLOUD_ENABLED_KEY, false],
    [SYNC_CURSORS_KEY, _cursors]
  ], { silent: true, allowDuringMigrationBlock: true, suppressSyncTrack: true });
  const keys = getSyncOutbox().map(o => o.key);
  if (keys.length) await clearOutboxEntries(keys);
  if (clearLocalData) {
    await applyRemoteSyncSnapshot({
      players: [],
      groups: [],
      games: [],
      tombstones: { players: {}, groups: {}, games: {} }
    });
    await clearAllLocalAvatars();
    if (typeof _onDataUpdated === 'function') _onDataUpdated();
  }
  cloudSyncState.pendingCount = 0;
  _emitCloudState();
  return true;
}

export async function deleteCloudAccountAndData({ clearLocalData = false, onRequestPassword = null } = {}) {
  if (!cloudSyncState.user || !isCloudConfigured()) return { ok: false, reason: 'no_user' };
  const user = cloudSyncState.user;
  const uid = user.uid;
  const usesPassword = Array.isArray(user.providerIds) && user.providerIds.includes('password');
  cloudSyncState.status = 'syncing';
  cloudSyncState.lastError = null;
  _emitCloudState();

  const tryReauthenticate = async (adapter) => {
    if (typeof adapter.reauthenticate !== 'function') return { ok: true };
    let password = null;
    if (usesPassword) {
      if (typeof onRequestPassword === 'function') {
        password = await onRequestPassword(user.email || '');
      }
      if (!password) return { ok: false, cancelled: true };
    }
    await adapter.reauthenticate({ password });
    return { ok: true };
  };

  try {
    const adapter = await getFirebaseAdapter();
    // Re-autenticar siempre antes de borrar Firestore si el adaptador lo soporta, evitando pérdida de datos si se cancela o falla.
    if (typeof adapter.reauthenticate === 'function' && (typeof adapter.needsRecentLogin !== 'function' || adapter.needsRecentLogin(60 * 1000))) {
      const reauthRes = await tryReauthenticate(adapter);
      if (!reauthRes.ok) {
        cloudSyncState.status = getSyncOutbox().length > 0 ? 'pending' : 'idle';
        _emitCloudState();
        return { ok: false, cancelled: true };
      }
    }

    await adapter.deleteAllUserDocs(uid);
    try {
      await adapter.deleteAccount();
    } catch (delErr) {
      const code = delErr && delErr.code;
      if (code === 'auth/requires-recent-login' && typeof adapter.reauthenticate === 'function') {
        const retryReauth = await tryReauthenticate(adapter);
        if (!retryReauth.ok) {
          cloudSyncState.status = 'error';
          cloudSyncState.lastError = delErr?.message || String(delErr);
          _emitCloudState();
          return { ok: false, cancelled: true };
        }
        await adapter.deleteAccount();
      } else {
        throw delErr;
      }
    }

    await signOutCloud({ clearLocalData: !!clearLocalData });
    return { ok: true, clearedLocal: !!clearLocalData };
  } catch (err) {
    cloudSyncState.lastError = err?.message || String(err);
    cloudSyncState.status = 'error';
    _emitCloudState();
    throw err;
  }
}

export async function initCloudSync({ onDataUpdated = null, onPrefsUpdated = null, onCollisionPrompt = null } = {}) {
  _onDataUpdated = onDataUpdated;
  _onPrefsUpdated = onPrefsUpdated;
  _onCollisionPrompt = onCollisionPrompt;

  cloudSyncState.supportedOrigin = isCloudOriginSupported();
  cloudSyncState.configured = isCloudConfigured();
  cloudSyncState.pendingCount = getSyncOutbox().length;

  const [savedPrefsFlag, savedCursors, savedConflicts] = await Promise.all([
    loadKey(SYNC_PREFS_ENABLED_KEY, true),
    loadKey(SYNC_CURSORS_KEY, null),
    loadKey(SYNC_CONFLICTS_KEY, [])
  ]);
  cloudSyncState.syncPrefs = savedPrefsFlag !== false;
  if (savedCursors && typeof savedCursors === 'object') {
    _cursors = { uid: null, players: null, groups: null, games: null, lastSyncAt: null, lastFullReconcileAt: null, cloudCounts: null, ...savedCursors };
    cloudSyncState.lastSyncAt = _cursors.lastSyncAt || null;
    if (_cursors.cloudCounts && typeof _cursors.cloudCounts === 'object') {
      cloudSyncState.cloudCounts = { ..._cursors.cloudCounts };
    }
  }
  cloudSyncState.conflicts = Array.isArray(savedConflicts) ? savedConflicts.slice(0, 10) : [];

  if (!_cloudInitDone) {
    _cloudInitDone = true;
    onLocalSyncOutboxChange((outbox) => {
      cloudSyncState.pendingCount = outbox.length;
      if (cloudSyncState.user) {
        if (_isOnline()) _schedulePush(1500);
        else {
          cloudSyncState.status = 'pending';
          _emitCloudState();
        }
      } else {
        _emitCloudState();
      }
    });

    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => {
        if (cloudSyncState.user) syncNow().catch(() => {});
      });
      window.addEventListener('offline', () => {
        _updateStatusFromOutbox();
      });
    }
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible' && cloudSyncState.user && _isOnline()) {
          const now = Date.now();
          if (now - _lastVisibilityPullAt >= VISIBILITY_PULL_COOLDOWN_MS) {
            _lastVisibilityPullAt = now;
            pullDeltaNow().catch(() => {});
          }
        }
      });
    }
  }

  _updateStatusFromOutbox();

  if (!cloudSyncState.configured) return;

  const cloudEnabled = await loadKey(CLOUD_ENABLED_KEY, false);
  let redirectPending = false;
  try { redirectPending = sessionStorage.getItem('catan_auth_redirect_pending') === '1'; } catch (_) {}

  if (cloudEnabled || redirectPending) {
    try {
      await _attachFirebaseAuthListener();
    } catch (err) {
      cloudSyncState.lastError = err?.message || String(err);
      cloudSyncState.status = 'error';
      _emitCloudState();
    }
  }
}

export function resetCloudSyncForTesting() {
  clearTimeout(_pushDebounceTimer);
  clearTimeout(_prefsDebounceTimer);
  clearTimeout(_retryTimer);
  if (_authUnsub) { try { _authUnsub(); } catch (_) {} _authUnsub = null; }
  _cloudInitDone = false;
  _retryAttempt = 0;
  _syncInFlight = null;
  _cloudOpQueue = Promise.resolve();
  _cursors = { uid: null, players: null, groups: null, games: null, lastSyncAt: null, lastFullReconcileAt: null, cloudCounts: null };
  cloudSyncState.user = null;
  cloudSyncState.lastSyncAt = null;
  cloudSyncState.pendingCount = 0;
  cloudSyncState.lastError = null;
  cloudSyncState.conflicts = [];
  cloudSyncState.cloudCounts = null;
  cloudSyncState.status = 'local';
}
