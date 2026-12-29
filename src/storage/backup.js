// ============================================================
// EXPORTACIÓN, IMPORTACIÓN Y VISTA DE RESPALDOS JSON
// ============================================================
import { GENERATOR_VERSION, SCHEMA_VERSION } from '../config/constants.js';
import { appState } from '../state/appState.js';
import { t, getLang } from '../i18n/i18n.js';
import { nativeShareOrSaveFile } from './nativeBridge.js';
import { escapeHtml, showToast, showInlineMessage, clearInlineMessage, wireConfirmDelete, getStorageBackendLabel, saveKeysAtomic, migrateCollection, migratePlayer, migrateGroup, migrateGame } from './persistence.js';
import { getPlayerAvatar, sanitizeAvatarDataUrl, pruneLocalAvatars, savePlayerAvatar } from './avatars.js';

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
