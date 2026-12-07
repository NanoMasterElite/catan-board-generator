// ============================================================
// UTILIDADES, PERSISTENCIA, MIGRACIONES Y RESPALDOS JSON
// ============================================================
import { GENERATOR_VERSION, SCHEMA_VERSION, ENTRY_NUM_FIELDS, ENTRY_BOOL_FIELDS, getPieceColorMeta } from '../config/constants.js';
import { appState } from '../state/appState.js';

export function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }

export function wireConfirmDelete(btn, onConfirm) {
  let armed = false;
  let timer = null;
  const original = btn.innerHTML;
  btn.addEventListener('click', async (e) => {
    e.stopPropagation();
    if (!armed) {
      armed = true;
      btn.innerHTML = '¿Seguro?';
      btn.classList.add('btn-icon-confirm');
      timer = setTimeout(() => { armed = false; btn.innerHTML = original; btn.classList.remove('btn-icon-confirm'); }, 3000);
      return;
    }
    clearTimeout(timer);
    await onConfirm();
  });
}

export function showInlineMessage(containerId, text) {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.textContent = text;
  el.style.display = 'block';
  clearTimeout(el._hideTimer);
  el._hideTimer = setTimeout(() => { el.style.display = 'none'; }, 4000);
}
export function escapeHtml(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
// Sanea colores de jugador antes de interpolarlos en atributos style="background:...".
// Solo se acepta hexadecimal de 6 dígitos para evitar rupturas de atributos HTML.
export function sanitizeColor(c) {
  return typeof c === 'string' && /^#[0-9A-Fa-f]{6}$/.test(c) ? c : '#D97706';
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
let _idbPromise = null;

export function openPersistenceDb() {
  if (_idbPromise !== null) return _idbPromise;
  if (typeof indexedDB === 'undefined') {
    _idbPromise = Promise.resolve(null);
    return _idbPromise;
  }
  _idbPromise = new Promise((resolve) => {
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) db.createObjectStore(IDB_STORE);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch (_) {
      resolve(null);
    }
  });
  return _idbPromise;
}

async function idbGet(key) {
  const db = await openPersistenceDb();
  if (!db) return undefined;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get(key);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(undefined);
    } catch (_) {
      resolve(undefined);
    }
  });
}

async function idbSet(key, val) {
  const db = await openPersistenceDb();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(val, key);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch (_) {
      resolve(false);
    }
  });
}

export function getStorageBackendLabel() {
  return typeof indexedDB !== 'undefined' ? 'IndexedDB + localStorage (persistente)' : 'localStorage';
}

export async function loadKey(key, fallback) {
  try {
    if (window.storage && window.storage.get) {
      const r = await window.storage.get(key, false);
      return r ? JSON.parse(r.value) : fallback;
    }
    const idbVal = await idbGet(key);
    if (idbVal !== undefined) return idbVal;
    const val = typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null;
    if (val !== null) {
      const parsed = JSON.parse(val);
      // Migración transparente desde localStorage hacia IndexedDB en la primera lectura
      idbSet(key, parsed).catch(() => {});
      return parsed;
    }
    return fallback;
  } catch (e) { return fallback; }
}

/** Guarda un valor en IndexedDB (primario) y espejo en localStorage. Devuelve true/false. */
export async function saveKey(key, val, { silent = false } = {}) {
  try {
    if (window.storage && window.storage.set) {
      await window.storage.set(key, JSON.stringify(val), false);
      return true;
    }
    const savedIdb = await idbSet(key, val);
    let savedLs = false;
    let lsErr = null;
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(key, JSON.stringify(val));
        savedLs = true;
      }
    } catch (e) {
      lsErr = e;
    }
    if (savedIdb || savedLs) return true;
    throw lsErr || new Error('Sin almacenamiento disponible');
  } catch (e) {
    console.error('Error guardando ' + key, e);
    if (!silent) {
      const quota = e && (e.name === 'QuotaExceededError' || e.code === 22);
      showToast(quota
        ? '⚠️ El almacenamiento del navegador está lleno y no se pudo guardar. Exporta un respaldo desde 💾 Respaldo.'
        : '⚠️ No se pudieron guardar los cambios. Exporta un respaldo desde 💾 Respaldo para no perder datos.', 'error', 10000);
    }
    return false;
  }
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
  out.targetVp = toInt(out.targetVp) || getEffectiveTargetVp(out.boardId, out.expansion, out.entreAmigos, out.portCaptain);
  out.entries = Array.isArray(out.entries) ? out.entries.map(migrateEntry) : [];
  out.boardSnapshot = out.boardSnapshot || null;
  out.schemaVersion = SCHEMA_VERSION;
  return out;
}

export function migratePlayer(p) {
  if (!p || typeof p !== 'object') return null;
  return { ...p, id: p.id || uid(), name: String(p.name || 'Jugador'), color: sanitizeColor(p.color) };
}

export function migrateGroup(g) {
  if (!g || typeof g !== 'object') return null;
  return { ...g, id: g.id || uid(), name: String(g.name || 'Grupo'), playerIds: Array.isArray(g.playerIds) ? g.playerIds : [] };
}

export function migrateCollection(list, fn) {
  const src = Array.isArray(list) ? list : [];
  let changed = !Array.isArray(list);
  const out = [];
  src.forEach(item => {
    const m = fn(item);
    if (!m) { changed = true; return; }
    if (JSON.stringify(m) !== JSON.stringify(item)) changed = true;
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
  appState.players = p.out; appState.groups = gr.out; appState.games = ga.out;

  if (p.changed || gr.changed || ga.changed) {
    // Copia de seguridad única de los datos tal como estaban antes de la primera migración.
    const safety = await loadKey('catan_premigration_backup', null);
    if (!safety) {
      await saveKey('catan_premigration_backup', { date: new Date().toISOString(), players: rawPlayers, groups: rawGroups, games: rawGames }, { silent: true });
    }
    if (p.changed) await saveKey('catan_players', appState.players);
    if (gr.changed) await saveKey('catan_groups', appState.groups);
    if (ga.changed) await saveKey('catan_games', appState.games);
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
  showToast(`✅ Respaldo exportado: ${appState.players.length} jugadores, ${appState.groups.length} grupos y ${appState.games.length} partidas.`, 'ok');
}

export async function importBackup(file, mode) {
  let data;
  try { data = JSON.parse(await file.text()); }
  catch (e) { showToast('❌ El archivo no es un JSON válido.', 'error'); return; }
  if (!data || !Array.isArray(data.players) || !Array.isArray(data.games)) {
    showToast('❌ El archivo no parece un respaldo del Generador CATAN.', 'error');
    return;
  }
  if (data.schemaVersion && data.schemaVersion > SCHEMA_VERSION) {
    showToast('⚠️ El respaldo viene de una versión más nueva del generador; algunos datos podrían no mostrarse.', 'warn', 8000);
  }
  const inPlayers = migrateCollection(data.players, migratePlayer).out;
  const inGroups = migrateCollection(data.groups || [], migrateGroup).out;
  const inGames = migrateCollection(data.games, migrateGame).out;

  let summary;
  if (mode === 'replace') {
    if (!confirm(`Se reemplazarán TODOS los datos actuales (${appState.players.length} jugadores, ${appState.games.length} partidas) por los del archivo (${inPlayers.length} jugadores, ${inGames.length} partidas). ¿Continuar?`)) return;
    await saveKey('catan_autobackup_before_import', { date: new Date().toISOString(), players: appState.players, groups: appState.groups, games: appState.games }, { silent: true });
    appState.players = inPlayers; appState.groups = inGroups; appState.games = inGames;
    summary = `✅ Datos reemplazados: ${appState.players.length} jugadores, ${appState.groups.length} grupos y ${appState.games.length} partidas.`;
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
    appState.players = [...appState.players, ...newPlayers];
    appState.groups = [...appState.groups, ...newGroups];
    appState.games = [...appState.games, ...newGames];
    const skipped = inGames.length - newGames.length;
    summary = `✅ Importado: ${newPlayers.length} jugadores, ${newGroups.length} grupos y ${newGames.length} partidas nuevas` + (skipped ? ` (${skipped} ya existían).` : '.');
  }
  const ok = (await saveKey('catan_players', appState.players)) & (await saveKey('catan_groups', appState.groups)) & (await saveKey('catan_games', appState.games));
  if (ok) showToast(summary, 'ok', 7000);
  renderBackupView();
}

export function renderBackupView() {
  const el = document.getElementById('sub-backup');
  if (!el) return;
  const since = gamesSinceBackup();
  const last = appState.lastBackup?.date ? new Date(appState.lastBackup.date).toLocaleString('es-MX') : 'Nunca';
  el.innerHTML = `
    <div class="game-card backup-card">
      <h2 class="backup-title">💾 Respaldo de datos</h2>
      <p class="backup-text">Tus jugadores, grupos y partidas se guardan solo en este navegador. Si se borra la caché o cambias de equipo, se pierden. Exporta un respaldo de vez en cuando y guárdalo en la nube o en tu correo.</p>
      <div class="backup-stats">
        <div><b>${appState.players.length}</b><span>Jugadores</span></div>
        <div><b>${appState.groups.length}</b><span>Grupos</span></div>
        <div><b>${appState.games.length}</b><span>Partidas</span></div>
        <div class="${since > 0 ? 'warn' : ''}"><b>${since}</b><span>Sin respaldar</span></div>
      </div>
      <p class="backup-text">Último respaldo: <b>${escapeHtml(last)}</b> · Motor local: <b>${escapeHtml(getStorageBackendLabel())}</b></p>
      <button class="btn btn-primary" id="btnExportData">⤓ Exportar respaldo (JSON)</button>
    </div>
    <div class="game-card backup-card">
      <h3 class="backup-title">⤒ Importar respaldo</h3>
      <div class="backup-modes">
        <label><input type="radio" name="importMode" value="merge" checked> <span><b>Combinar</b> — añade lo que no exista. Los jugadores con el mismo nombre se unifican.</span></label>
        <label><input type="radio" name="importMode" value="replace"> <span><b>Reemplazar todo</b> — sustituye los datos actuales por los del archivo (se guarda una copia automática antes).</span></label>
      </div>
      <input type="file" id="importFile" accept=".json,application/json" hidden>
      <button class="btn btn-secondary" id="btnImportData">📂 Elegir archivo de respaldo…</button>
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
