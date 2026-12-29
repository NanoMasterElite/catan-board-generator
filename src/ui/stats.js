// ============================================================
// VISTA DE ESTADÍSTICAS, PERFIL DE JUGADOR Y LISTENERS
// ============================================================
import { EXPANSIONS, FAMILIES, CATAN_PIECE_COLORS, PLAYER_COLORS, MATCH_QUICK_TAGS, SCHEMA_VERSION, getPieceColorMeta, decodeShareSeed } from '../config/constants.js';
import { appState } from '../state/appState.js';
import { BOARD_TEMPLATES } from '../templates/index.js';
import { generateBoard, getForeignIslandVp, getEffectiveTargetVp } from '../engine/solver.js';
import { renderBoardSVG } from '../renderer/svg.js';
import { uid, wireConfirmDelete, showInlineMessage, clearInlineMessage, escapeHtml, sanitizeColor, showToast, saveKey, saveKeysAtomic, handleModalFocusTrap, setBodyModalScrollLock } from '../storage/persistence.js';
import { getPlayerAvatar, savePlayerAvatar, deletePlayerAvatar, loadImageFromAvatarFile, loadImageFromDataUrl, normalizeAvatarCropParams, renderCroppedAvatarFromImage } from '../storage/avatars.js';
import { gamesSinceBackup, renderBackupView } from '../storage/backup.js';
import { nativeShareOrSaveFile } from '../storage/nativeBridge.js';
import { restoreBoardSnapshot, buildStandaloneBoardSvg } from './mapgen.js';
import { getTabletopDiceSessionSnapshot, resetTabletopDiceSession, buildDiceDistSvg, mountDiceEditorWidget, mountTurnTimerWidget, getTabletopTimerSnapshot } from './tabletop.js';
import { t, getLang, tColor, tColorAbbr, tExpansion, tExpansionTab, tTemplateLabel } from '../i18n/i18n.js';

let _statsListenersInitialized = false;
let _profilePrevFocus = null;

export function renderStatsAggView() {
  const el = document.getElementById('sub-stats');
  if (appState.players.length === 0) {
    el.innerHTML = `<div class="empty-state">${escapeHtml(t('noStatsPlayers'))}<div class="empty-state-cta"><button type="button" class="btn btn-primary" data-jump-sub="players">${escapeHtml(t('ctaGoPlayers'))}</button></div></div>`;
    el.querySelector('[data-jump-sub="players"]')?.addEventListener('click', () => switchStatsSub('players'));
    return;
  }

  const filters = appState.statsFilters || (appState.statsFilters = { groupId: '', expansion: '', dateFrom: '', dateTo: '' });
  const h2hState = appState.statsH2H || (appState.statsH2H = { a: '', b: '' });
  const allGames = appState.games || [];
  const filteredGames = filterGamesForStats(allGames, filters);
  const hasActiveFilters = Boolean(filters.groupId || filters.expansion || filters.dateFrom || filters.dateTo);

  const visibleCols = getVisibleStatsColumns(filteredGames, filters);
  const sortableKeys = new Set(visibleCols.filter(c => c.sortable).map(c => c.key));
  if (!sortableKeys.has(appState.statsSortKey)) {
    appState.statsSortKey = 'gamesPlayed';
    appState.statsSortDir = 'desc';
  }

  const expansionsPresent = [...new Set(allGames.map(g => g.expansion || 'Catán Estándar'))].sort();
  const hasUngrouped = allGames.some(g => !g.groupId);
  const groupOptionsHtml = `<option value="">${escapeHtml(t('allGroups'))}</option>`
    + appState.groups.map(g => `<option value="${escapeHtml(g.id)}" ${filters.groupId === g.id ? 'selected' : ''}>${escapeHtml(g.name)}</option>`).join('')
    + (hasUngrouped && appState.groups.length > 0 ? `<option value="__none__" ${filters.groupId === '__none__' ? 'selected' : ''}>${escapeHtml(t('noGroupOpt'))}</option>` : '');
  const expOptionsHtml = `<option value="">${escapeHtml(t('allExpansions'))}</option>`
    + expansionsPresent.map(exp => `<option value="${escapeHtml(exp)}" ${filters.expansion === exp ? 'selected' : ''}>${escapeHtml(tExpansion(exp))}</option>`).join('');

  const filterBarHtml = allGames.length > 0 ? `
    <div class="stats-filter-bar" id="statsFilterBar">
      <div class="stats-filter-field">
        <label for="statsFilterGroup">${escapeHtml(t('filterGroup'))}</label>
        <select id="statsFilterGroup">${groupOptionsHtml}</select>
      </div>
      <div class="stats-filter-field">
        <label for="statsFilterExp">${escapeHtml(t('filterExpansion'))}</label>
        <select id="statsFilterExp">${expOptionsHtml}</select>
      </div>
      <div class="stats-filter-field">
        <label for="statsFilterFrom">${escapeHtml(t('filterFrom'))}</label>
        <input type="date" id="statsFilterFrom" value="${escapeHtml(filters.dateFrom)}">
      </div>
      <div class="stats-filter-field">
        <label for="statsFilterTo">${escapeHtml(t('filterTo'))}</label>
        <input type="date" id="statsFilterTo" value="${escapeHtml(filters.dateTo)}">
      </div>
      <div class="stats-filter-meta">
        <span class="stats-filter-count" id="statsFilterCount">${t('showingGames', { shown: filteredGames.length, total: allGames.length, unit: allGames.length === 1 ? t('gameSingular') : t('gamePlural') })}</span>
        <button type="button" class="edit-banner-cancel btn-csv-export" id="btnExportStatsCsv" title="${escapeHtml(t('btnExportCsvTitle'))}">${escapeHtml(t('btnExportCsv'))}</button>
        ${hasActiveFilters ? `<button type="button" class="edit-banner-cancel" id="btnClearStatsFilters">${escapeHtml(t('btnClearFilters'))}</button>` : ''}
      </div>
    </div>` : '';

  const allPlayerStatsMap = computeAllPlayerStatsMap(filteredGames);
  const emptyStats = _finalizePlayerAcc(_createEmptyPlayerAcc());
  const playerStats = appState.players.map(p => ({
    player: p,
    stats: allPlayerStatsMap.get(p.id) || emptyStats
  }));

  const visiblePlayerStats = hasActiveFilters
    ? playerStats.filter(item => item.stats.gamesPlayed > 0)
    : playerStats;

  const sortVisiblePlayerStats = () => {
    const dir = appState.statsSortDir === 'asc' ? 1 : -1;
    const key = appState.statsSortKey;
    visiblePlayerStats.sort((a, b) => {
      let cmp = 0;
      if (key === 'name') {
        cmp = a.player.name.toLowerCase().localeCompare(b.player.name.toLowerCase()) * dir;
      } else if (key === 'totalSettlements') {
        const valA = (a.stats.totalSettlementsBuilt * 1000) + a.stats.totalSettlements;
        const valB = (b.stats.totalSettlementsBuilt * 1000) + b.stats.totalSettlements;
        cmp = (valA - valB) * dir;
      } else {
        const valA = a.stats[key] ?? 0;
        const valB = b.stats[key] ?? 0;
        cmp = (valA - valB) * dir;
      }
      if (cmp !== 0) return cmp;
      return (b.stats.wins - a.stats.wins)
        || (b.stats.gamesPlayed - a.stats.gamesPlayed)
        || a.player.name.localeCompare(b.player.name);
    });
  };

  sortVisiblePlayerStats();

  const thSort = (key, label, title = '') => {
    const isActive = appState.statsSortKey === key;
    const arrow = isActive ? (appState.statsSortDir === 'asc' ? ' ▲' : ' ▼') : '';
    const activeClass = isActive ? ' class="sort-th-active"' : '';
    const ariaSort = isActive ? (appState.statsSortDir === 'asc' ? 'ascending' : 'descending') : 'none';
    return `<th data-sort-key="${key}" aria-sort="${ariaSort}" title="${escapeHtml(title || t('statsClickToSort'))}"${activeClass}><button type="button" class="sort-th-btn" data-sort-btn="${key}">${label}${arrow}</button></th>`;
  };

  const buildTableHeadRowHtml = () => visibleCols.map(c =>
    c.sortable ? thSort(c.key, c.label, c.title || '') : `<th${c.title ? ` title="${escapeHtml(c.title)}"` : ''}>${c.label}</th>`
  ).join('');

  const buildTableBodyRowsHtml = () => visiblePlayerStats.map(({ player: p, stats: s }) =>
    `<tr>${visibleCols.map(c => c.render(p, s)).join('')}</tr>`
  ).join('');

  if (allGames.length > 0 && filteredGames.length === 0) {
    el.innerHTML = `${filterBarHtml}<div class="empty-state">${escapeHtml(t('noFilteredGames'))}</div>`;
  } else {
    const activePlayers = visiblePlayerStats.filter(x => x.stats.gamesPlayed > 0).map(x => x.player);
    const matrixHtml = buildPlayerColorMatrixHtml(activePlayers, filteredGames);
    const h2hHtml = buildHeadToHeadHtml(activePlayers, filteredGames, h2hState);
    const pairColorUsageWithH2H = Boolean(matrixHtml && h2hHtml);
    const colorStatsData = computeColorStats(filteredGames);
    const chartsHtml = buildStatsChartsHtml(visiblePlayerStats, filteredGames, { omitColorUsage: pairColorUsageWithH2H, colorStatsData });
    const colorUsageRightHtml = pairColorUsageWithH2H ? buildColorUsageCardHtml(filteredGames, colorStatsData) : '';
    const depthRightHtml = (h2hHtml && colorUsageRightHtml)
      ? `<div class="stats-col-stack">${h2hHtml}${colorUsageRightHtml}</div>`
      : (h2hHtml || colorUsageRightHtml);
    const depthGridHtml = (matrixHtml || depthRightHtml)
      ? `<div class="stats-depth-grid">${matrixHtml}${depthRightHtml}</div>`
      : '';
    const globalDiceHtml = buildGlobalDiceCardHtml(filteredGames);

    el.innerHTML = `${filterBarHtml}${chartsHtml}${depthGridHtml}${globalDiceHtml}<div class="stats-table-wrap"><table class="data-table stats-sortable-table">
<thead><tr>${buildTableHeadRowHtml()}</tr></thead>
<tbody>${buildTableBodyRowsHtml()}</tbody></table></div>`;
  }

  document.getElementById('statsFilterGroup')?.addEventListener('change', (ev) => {
    filters.groupId = ev.target.value;
    renderStatsAggView();
  });
  document.getElementById('statsFilterExp')?.addEventListener('change', (ev) => {
    filters.expansion = ev.target.value;
    renderStatsAggView();
  });
  document.getElementById('statsFilterFrom')?.addEventListener('change', (ev) => {
    filters.dateFrom = ev.target.value;
    renderStatsAggView();
  });
  document.getElementById('statsFilterTo')?.addEventListener('change', (ev) => {
    filters.dateTo = ev.target.value;
    renderStatsAggView();
  });
  document.getElementById('btnClearStatsFilters')?.addEventListener('click', () => {
    filters.groupId = '';
    filters.expansion = '';
    filters.dateFrom = '';
    filters.dateTo = '';
    renderStatsAggView();
  });
  document.getElementById('btnExportStatsCsv')?.addEventListener('click', () => {
    const csv = buildStatsCsv(visiblePlayerStats);
    const stamp = new Date().toISOString().slice(0, 10);
    downloadCsvFile(`catan-estadisticas-${stamp}.csv`, csv);
    showToast(t('toastCsvExported', { n: visiblePlayerStats.length }), 'ok', 2800);
  });

  const bindH2HListeners = () => {
    const refreshH2H = () => {
      const card = document.getElementById('statsH2HCard');
      if (!card) return;
      const activePlayers = visiblePlayerStats.filter(x => x.stats.gamesPlayed > 0).map(x => x.player);
      card.outerHTML = buildHeadToHeadHtml(activePlayers, filteredGames, h2hState);
      bindH2HListeners();
    };
    document.getElementById('h2hSelectA')?.addEventListener('change', (ev) => {
      h2hState.a = ev.target.value;
      refreshH2H();
    });
    document.getElementById('h2hSelectB')?.addEventListener('change', (ev) => {
      h2hState.b = ev.target.value;
      refreshH2H();
    });
  };
  bindH2HListeners();

  const statsTable = el.querySelector('.stats-sortable-table');
  const statsThead = statsTable?.querySelector('thead');
  const statsTbody = statsTable?.querySelector('tbody');
  const statsWrap = el.querySelector('.stats-table-wrap');
  // Delegated click on <th> expands hitbox across icon-only columns and sorts in-place without rebuilding charts or resetting horizontal scroll
  statsThead?.addEventListener('click', (ev) => {
    const th = ev.target.closest('th[data-sort-key]');
    if (!th || !statsThead.contains(th)) return;
    const key = th.dataset.sortKey;
    if (!key) return;
    if (appState.statsSortKey === key) {
      appState.statsSortDir = appState.statsSortDir === 'desc' ? 'asc' : 'desc';
    } else {
      appState.statsSortKey = key;
      appState.statsSortDir = (key === 'name') ? 'asc' : 'desc';
    }
    const prevScrollLeft = statsWrap ? statsWrap.scrollLeft : 0;
    sortVisiblePlayerStats();
    const headRow = statsThead.querySelector('tr');
    if (headRow) headRow.innerHTML = buildTableHeadRowHtml();
    if (statsTbody) statsTbody.innerHTML = buildTableBodyRowsHtml();
    const nextBtn = statsThead.querySelector(`button[data-sort-btn="${key}"]`);
    nextBtn?.focus?.({ preventScroll: true });
    if (statsWrap) statsWrap.scrollLeft = prevScrollLeft;
  });
  statsTbody?.addEventListener('click', (ev) => {
    const btn = ev.target.closest('button[data-open-player-profile]');
    if (!btn || !statsTbody.contains(btn)) return;
    openPlayerProfileModal(btn.dataset.openPlayerProfile, filteredGames);
  });
}

export function closePlayerProfileModal() {
  if (typeof document === 'undefined') return;
  const overlay = document.getElementById('playerProfileModalOverlay');
  if (!overlay) return;
  overlay.style.display = 'none';
  setBodyModalScrollLock();
  if (_profilePrevFocus && typeof _profilePrevFocus.focus === 'function') {
    try { _profilePrevFocus.focus({ preventScroll: true }); } catch (_) {}
  }
  _profilePrevFocus = null;
}

export function openPlayerProfileModal(playerId, gamesSource = null) {
  if (typeof document === 'undefined') return;
  const overlay = document.getElementById('playerProfileModalOverlay');
  const titleEl = document.getElementById('playerProfileTitle');
  const bodyEl = document.getElementById('playerProfileBody');
  if (!overlay || !bodyEl) return;

  const profile = computePlayerProfile(playerId, gamesSource, appState.players);
  if (!profile.player) return;

  _profilePrevFocus = document.activeElement;
  if (titleEl) {
    titleEl.innerHTML = `<span class="profile-title-wrap">${renderPlayerAvatarHtml(profile.player, { size: 'lg' })}<span>${escapeHtml(profile.player.name)}</span><button type="button" class="btn btn-secondary btn-avatar-action profile-edit-photo-btn" id="btnProfileAdjustAvatar">${escapeHtml(t('profileEditPhotoBtn'))}</button></span>`;
    document.getElementById('btnProfileAdjustAvatar')?.addEventListener('click', () => {
      const hasPhoto = Boolean(getPlayerAvatar(profile.player.id));
      closePlayerProfileModal();
      appState.editingPlayerId = profile.player.id;
      switchStatsSub('players');
      if (hasPhoto) {
        document.getElementById('btnAdjustPlayerAvatar')?.click();
      } else {
        document.getElementById('btnPickPlayerAvatar')?.focus?.({ preventScroll: true });
      }
    });
  }

  const s = profile.stats;
  const favMeta = s.favoriteColor;
  const bestMeta = s.bestColor;
  const colorSummary = favMeta
    ? `<span class="color-dot" style="background:${favMeta.hex}"></span>${escapeHtml(tColor(favMeta))} (${favMeta.games})`
      + (bestMeta ? ` · ★ ${escapeHtml(tColor(bestMeta))} (${bestMeta.winPct.toFixed(0)}%)` : '')
    : '—';

  const bestExpHtml = profile.bestExpansion
    ? `<strong>${escapeHtml(tExpansion(profile.bestExpansion.expansion))}</strong> <span class="profile-sub">(${profile.bestExpansion.wins}/${profile.bestExpansion.games} · ${profile.bestExpansion.winPct.toFixed(0)}%)</span>`
    : '—';
  const nemesisHtml = profile.nemesis
    ? `${renderPlayerAvatarHtml(profile.nemesis, { size: 'sm' })}<strong>${escapeHtml(profile.nemesis.name)}</strong> <span class="profile-sub">(${t('profileRivalScore', { w: profile.nemesis.rivalWins, g: profile.nemesis.games })})</span>`
    : '—';
  const favRivalHtml = profile.favoriteRival
    ? `${renderPlayerAvatarHtml(profile.favoriteRival, { size: 'sm' })}<strong>${escapeHtml(profile.favoriteRival.name)}</strong> <span class="profile-sub">(${t('profileRivalScore', { w: profile.favoriteRival.playerWins, g: profile.favoriteRival.games })})</span>`
    : '—';

  const recentHtml = profile.recentGames.length
    ? profile.recentGames.map(g => {
      const pc = getPieceColorMeta(g.pieceColor);
      const pcDot = pc ? `<span class="color-dot" style="background:${pc.hex}" title="${escapeHtml(tColor(pc))}"></span>` : '';
      return `<li class="profile-recent-item${g.winner ? ' is-win' : ''}">
        <span class="profile-recent-date">${escapeHtml(g.date || t('noDate'))}</span>
        <span class="profile-recent-exp">${pcDot}${escapeHtml(tExpansion(g.expansion))}</span>
        <span class="profile-recent-pts">${g.winner ? '🏆 ' : ''}${g.points}/${g.targetVp}</span>
      </li>`;
    }).join('')
    : `<li class="profile-recent-empty">${escapeHtml(t('profileNoGames'))}</li>`;

  const trendSvg = buildPlayerTrendSvg(profile.trendPoints);

  bodyEl.innerHTML = `
    <div class="profile-kpi-grid">
      <div class="profile-kpi"><span class="profile-kpi-val">${s.gamesPlayed}</span><span class="profile-kpi-lbl">${escapeHtml(t('colGames'))}</span></div>
      <div class="profile-kpi"><span class="profile-kpi-val">${s.wins}</span><span class="profile-kpi-lbl">${escapeHtml(t('colWins'))}</span></div>
      <div class="profile-kpi"><span class="profile-kpi-val">${s.winPct.toFixed(0)}%</span><span class="profile-kpi-lbl">${escapeHtml(t('colWinPct'))}</span></div>
      <div class="profile-kpi"><span class="profile-kpi-val">${s.avgPoints.toFixed(1)}</span><span class="profile-kpi-lbl">${escapeHtml(t('colAvgPts'))}</span></div>
      <div class="profile-kpi"><span class="profile-kpi-val">${s.goalPct.toFixed(0)}%</span><span class="profile-kpi-lbl">${escapeHtml(t('colGoalPct'))}</span></div>
      <div class="profile-kpi"><span class="profile-kpi-val">🔥 ${profile.currentWinStreak} / ${profile.bestWinStreak}</span><span class="profile-kpi-lbl">${escapeHtml(t('profileStreakLabel'))}</span></div>
    </div>
    <div class="profile-meta-list">
      <div class="profile-meta-row"><span class="profile-meta-lbl">${escapeHtml(t('profileBestExpLabel'))}</span><span class="profile-meta-val">${bestExpHtml}</span></div>
      <div class="profile-meta-row"><span class="profile-meta-lbl">${escapeHtml(t('colFavColor'))}</span><span class="profile-meta-val">${colorSummary}</span></div>
      <div class="profile-meta-row"><span class="profile-meta-lbl">${escapeHtml(t('profileNemesisLabel'))}</span><span class="profile-meta-val">${nemesisHtml}</span></div>
      <div class="profile-meta-row"><span class="profile-meta-lbl">${escapeHtml(t('profileFavRivalLabel'))}</span><span class="profile-meta-val">${favRivalHtml}</span></div>
    </div>
    ${trendSvg ? `<div class="profile-trend-section"><div class="profile-recent-title">${escapeHtml(t('profileTrendTitle'))}</div>${trendSvg}</div>` : ''}
    <div class="profile-recent-section">
      <div class="profile-recent-title">${escapeHtml(t('profileRecentTitle'))}</div>
      <ul class="profile-recent-list">${recentHtml}</ul>
    </div>`;

  overlay.style.display = 'flex';
  setBodyModalScrollLock();
  document.getElementById('btnClosePlayerProfileModal')?.focus?.({ preventScroll: true });
}

export function updateBackupBadge() {
  if (typeof document === 'undefined') return;
  const btn = document.querySelector('#statsSubnav button[data-sub="backup"]');
  if (!btn) return;
  const unsaved = gamesSinceBackup();
  btn.textContent = unsaved > 0 ? `${t('subBackup')} (${unsaved})` : t('subBackup');
}

export function switchStatsSub(sub) {
  document.querySelectorAll('#statsSubnav button').forEach(b => {
    const active = b.dataset.sub === sub;
    b.classList.toggle('active', active);
    b.setAttribute('aria-selected', active ? 'true' : 'false');
    b.setAttribute('tabindex', active ? '0' : '-1');
  });
  ['players', 'groups', 'newgame', 'history', 'stats', 'backup'].forEach(s => {
    document.getElementById('sub-' + s).style.display = s === sub ? '' : 'none';
  });
  updateBackupBadge();
  if (sub === 'backup') renderBackupView();
  if (sub === 'players') { appState.editingPlayerId = null; renderPlayersView(); }
  if (sub === 'groups') { appState.editingGroupId = null; renderGroupsView(); }
  if (sub === 'newgame') renderNewGameView();
  if (sub === 'history') renderHistoryView();
  if (sub === 'stats') renderStatsAggView();
}

export function initStatsListeners() {
  if (_statsListenersInitialized) return;
  _statsListenersInitialized = true;
  document.querySelectorAll('#statsSubnav button').forEach(btn => btn.addEventListener('click', () => {
    if (btn.dataset.sub === 'newgame') {
      appState.editingGameId = null;
      appState.newGameDraft = null;
    }
    switchStatsSub(btn.dataset.sub);
  }));
  document.getElementById('statsSubnav')?.addEventListener('keydown', (e) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    const tabs = [...document.querySelectorAll('#statsSubnav button[role="tab"]')];
    const idx = tabs.indexOf(document.activeElement);
    if (idx === -1) return;
    e.preventDefault();
    let nextIdx = idx;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = tabs.length - 1;
    tabs[nextIdx].focus();
    tabs[nextIdx].click();
  });

  const profileOverlay = document.getElementById('playerProfileModalOverlay');
  if (profileOverlay) {
    document.getElementById('btnClosePlayerProfileModal')?.addEventListener('click', closePlayerProfileModal);
    profileOverlay.addEventListener('click', (e) => {
      if (e.target === profileOverlay) closePlayerProfileModal();
    });
    profileOverlay.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closePlayerProfileModal();
        return;
      }
      if (profileOverlay.style.display && profileOverlay.style.display !== 'none') {
        handleModalFocusTrap(profileOverlay, e);
      }
    });
  }
}
