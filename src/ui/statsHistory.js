// ============================================================
// HISTORIAL DE PARTIDAS Y TARJETA PNG COMPARTIBLE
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

let _histSearchTimer = null;

export function renderHistoryView() {
  const el = document.getElementById('sub-history');
  if (appState.games.length === 0) {
    const nextSub = appState.players.length > 0 ? 'newgame' : 'players';
    const ctaKey = appState.players.length > 0 ? 'ctaGoNewGame' : 'ctaGoPlayers';
    el.innerHTML = `<div class="empty-state">${escapeHtml(t('noGamesYet'))}<div class="empty-state-cta"><button type="button" class="btn btn-primary" data-jump-sub="${nextSub}">${escapeHtml(t(ctaKey))}</button></div></div>`;
    el.querySelector('[data-jump-sub]')?.addEventListener('click', () => switchStatsSub(nextSub));
    return;
  }
  const isEn = getLang() === 'en';
  const vpUnit = isEn ? 'VP' : 'PV';
  const hFilters = appState.historyFilters || (appState.historyFilters = { groupId: '', expansion: '', query: '' });
  const allGames = appState.games || [];
  const expansionsPresent = [...new Set(allGames.map(g => g.expansion || 'Catán Estándar'))].sort();
  const hasUngrouped = allGames.some(g => !g.groupId);
  const groupOptionsHtml = `<option value="">${escapeHtml(t('allGroups'))}</option>`
    + appState.groups.map(g => `<option value="${escapeHtml(g.id)}" ${hFilters.groupId === g.id ? 'selected' : ''}>${escapeHtml(g.name)}</option>`).join('')
    + (hasUngrouped && appState.groups.length > 0 ? `<option value="__none__" ${hFilters.groupId === '__none__' ? 'selected' : ''}>${escapeHtml(t('noGroupOpt'))}</option>` : '');
  const expOptionsHtml = `<option value="">${escapeHtml(t('allExpansions'))}</option>`
    + expansionsPresent.map(exp => `<option value="${escapeHtml(exp)}" ${hFilters.expansion === exp ? 'selected' : ''}>${escapeHtml(tExpansion(exp))}</option>`).join('');

  const qLower = (hFilters.query || '').trim().toLowerCase();
  const filtered = filterGamesForStats(allGames, { groupId: hFilters.groupId, expansion: hFilters.expansion }).filter(g => {
    if (!qLower) return true;
    const seedMatch = (g.seed || '').toLowerCase().includes(qLower);
    const boardDisp = (g.boardId ? (tTemplateLabel(BOARD_TEMPLATES[g.boardId] || g.boardId) || g.boardLabel) : g.boardLabel) || '';
    const boardMatch = boardDisp.toLowerCase().includes(qLower);
    const playerMatch = (g.entries || []).some(e => (e.name || '').toLowerCase().includes(qLower));
    const noteMatch = (g.note || '').toLowerCase().includes(qLower);
    const tagMatch = Array.isArray(g.tags) && g.tags.some(tid => {
      const lbl = t('tag_' + tid) || tid;
      return tid.toLowerCase().includes(qLower) || lbl.toLowerCase().includes(qLower);
    });
    return seedMatch || boardMatch || playerMatch || noteMatch || tagMatch;
  });
  const hasActiveHFilters = Boolean(hFilters.groupId || hFilters.expansion || qLower);

  const filterBarHtml = `
    <div class="stats-filter-bar" id="historyFilterBar">
      <div class="stats-filter-field">
        <label for="histFilterGroup">${escapeHtml(t('filterGroup'))}</label>
        <select id="histFilterGroup">${groupOptionsHtml}</select>
      </div>
      <div class="stats-filter-field">
        <label for="histFilterExp">${escapeHtml(t('filterExpansion'))}</label>
        <select id="histFilterExp">${expOptionsHtml}</select>
      </div>
      <div class="stats-filter-field">
        <label for="histFilterQuery">${escapeHtml(t('histSearchLabel'))}</label>
        <input type="text" id="histFilterQuery" placeholder="${escapeHtml(t('histSearchPlaceholder'))}" value="${escapeHtml(hFilters.query || '')}">
      </div>
      <div class="stats-filter-meta">
        <span class="stats-filter-count" id="histFilterCount">${t('showingGames', { shown: filtered.length, total: allGames.length, unit: allGames.length === 1 ? t('gameSingular') : t('gamePlural') })}</span>
        ${Object.keys(appState.playerAvatars || {}).length > 0 ? `<label class="checkbox-row hist-card-avatars-opt"><input type="checkbox" id="cbHistCardAvatars" ${appState.shareCardShowAvatars ? 'checked' : ''}><span>${escapeHtml(t('histCardAvatarsOpt'))}</span></label>` : ''}
        <button type="button" class="edit-banner-cancel btn-csv-export" id="btnExportHistoryCsv" title="${escapeHtml(t('btnExportCsvTitle'))}">${escapeHtml(t('btnExportCsv'))}</button>
        ${hasActiveHFilters ? `<button type="button" class="edit-banner-cancel" id="btnClearHistFilters">${escapeHtml(t('btnClearFilters'))}</button>` : ''}
      </div>
    </div>`;

  const sorted = [...filtered].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const cardsHtml = sorted.length === 0
    ? `<div class="empty-state">${escapeHtml(t('noFilteredGames'))}</div>`
    : sorted.map(g => {
      const boardDisp = g.boardId ? (tTemplateLabel(BOARD_TEMPLATES[g.boardId] || g.boardId) || g.boardLabel) : g.boardLabel;
      const groupObj = g.groupId ? appState.groups.find(gr => gr.id === g.groupId) : null;
      return `
<div class="game-card">
  <div class="game-card-head">
    <div class="inline-badges">
      <b>${escapeHtml(g.date || t('noDate'))}</b>
      ${groupObj ? ` <span class="badge badge-teal">👥 ${escapeHtml(groupObj.name)}</span>` : ''}
      ${g.expansion ? ` <span class="badge good">${escapeHtml(tExpansion(g.expansion))}</span>` : ''}
      ${boardDisp ? ` <span class="badge mid">${escapeHtml(boardDisp)}</span>` : ''}
      ${g.entreAmigos ? ` <span class="badge badge-green">${escapeHtml(t('histFrenemies'))}</span>` : ''}
      ${g.botaVieja ? ` <span class="badge badge-fish">${escapeHtml(t('histFishermen'))}</span>` : ''}
      ${g.friendlyRobber ? ` <span class="badge badge-green">${escapeHtml(t('histFriendlyRobber'))}</span>` : ''}
      ${g.eventCards ? ` <span class="badge badge-purple">${escapeHtml(t('histEvents'))}</span>` : ''}
      ${g.catanForTwo ? ` <span class="badge badge-amber">${escapeHtml(t('histForTwo'))}</span>` : ''}
      ${g.helpersOfCatan ? ` <span class="badge badge-teal">${escapeHtml(t('histHelpers'))}</span>` : ''}
      <span class="badge badge-blue">🎯 ${g.targetVp || 10} ${vpUnit}</span>
      ${(g.diceLog && g.diceLog.total > 0) ? ` <span class="badge badge-purple">🎲 ${g.diceLog.total} ${escapeHtml(t('histRollsWord'))}</span>` : ''}
      ${g.seed ? ` <span class="badge badge-seed">🎲 ${escapeHtml(g.seed)}</span>` : ''}
    </div>
    <div class="inline-actions">
      <button type="button" class="btn-icon btn-icon-sm" data-share-card="${escapeHtml(g.id)}" title="${escapeHtml(t('histShareCardTitle'))}">🖼️</button>
      <button type="button" class="btn-icon btn-icon-sm" data-rematch-game="${escapeHtml(g.id)}" title="${escapeHtml(t('histRematchTitle'))}">🔁</button>
      ${(g.boardSnapshot || (g.seed && g.boardId)) ? `<button type="button" class="btn-icon btn-icon-sm" data-view-map="${escapeHtml(g.id)}" title="${escapeHtml(g.boardSnapshot ? t('histViewExactMap') : t('histRegenMap'))}">🗺️</button>` : ''}
      <button type="button" class="btn-icon btn-icon-sm" data-edit-game="${escapeHtml(g.id)}" title="${escapeHtml(t('histEditGame'))}">✏️</button>
      <button type="button" class="btn-icon" data-del-game="${escapeHtml(g.id)}" title="${escapeHtml(t('btnDelete'))}">✕</button>
    </div>
  </div>
  <div class="game-card-body">
    ${g.entries.map(e => {
    const isCyC = (g.expansion === 'Ciudades y Caballeros' || g.expansion === 'Ciudades y Caballeros + Navegantes' || g.expansion === 'Ciudades y Caballeros + Mercaderes y Bárbaros');
    const isEP = (g.expansion === 'Exploradores y Piratas');
    const personalTarget = (g.targetVp || 10) + (e.botaVieja ? 1 : 0);
    const pts = e.points || 0;
    const pct = personalTarget ? Math.round((pts / personalTarget) * 100) : 0;
    const pob = e.settlements || 0;
    const ciu = e.cities || 0;
    const met = e.metropolis || 0;
    const histSc = getScenarioScoringContext(g.boardId, g.expansion);
    const built = histSc.startsWithCity ? (pob + Math.max(0, (ciu + (isCyC ? met : 0)) - 1)) : (pob + ciu);
    const settShort = isEn ? 'sett' : 'pob';
    const cityShort = isEP ? (isEn ? 'harbor sett.' : 'asent. port.') : (isEn ? 'cit' : 'ciu');
    let details = `${pts} ${vpUnit} <span class="stat-sub-pct">(${pct}%)</span> · ${pob} <span class="stat-sub-built">(${built})</span> ${settShort} · ${ciu} ${cityShort}`;
    if (e.extraVp) details += ` · ${e.extraVp > 0 ? '+' : ''}${e.extraVp} ${vpUnit}`;
    if (e.missionVp) details += ` · 🧭 ${e.missionVp} ${vpUnit}`;
    if (e.missionBonuses) details += ` · 🏅 ${e.missionBonuses}`;
    if (e.metropolis) details += ` · 🏛️ ${e.metropolis} ${isEn ? 'metr.' : 'met.'}`;
    if (e.campeador) details += ` · 🛡️ ${typeof e.campeador === 'number' ? e.campeador : 1}`;
    if (e.botaVieja) details += ` · ${t('colBoot')}`;
    if (e.entreAmigos) details += ` · 🤝 ${e.entreAmigos}`;
    if (e.foreignIslands) details += ` · 🏝️ ${e.foreignIslands}`;
    if (e.merchant) details += ` · ${t('colMerchants')}`;
    if (e.imprenta) details += ` · ${t('colImprenta')}`;
    if (e.constitucion) details += ` · ${t('colConstitucion')}`;
    if (e.devCards || e.knights || e.monopolies || e.inventions || e.roadCards || e.vpDev) {
      details += ` · ⚔️${e.knights || 0} 💰${e.monopolies || 0} 📜${e.inventions || 0} 🛣️${e.roadCards || 0} 🏛️${e.vpDev || 0} (${e.devCards || 0} dev)`;
    }
    if (e.longestRoad) details += ` · 🛣️`;
    if (e.largestArmy) details += ` · ⚔️`;
    if (e.portCaptain) details += ` · ⚓`;
    const pcMeta = getPieceColorMeta(e.pieceColor);
    const pcName = pcMeta ? tColor(pcMeta) : '';
    const pcAbbr = pcMeta ? tColorAbbr(pcMeta) : '';
    const colorPill = pcMeta
      ? `<span class="history-color-pill" title="${escapeHtml(t('histPlayedColor', { color: pcName }))}"><span class="color-dot" style="background:${pcMeta.hex}"></span>${escapeHtml(pcName)}<span class="color-abbr-tag">${escapeHtml(pcAbbr)}</span></span>`
      : '';
    return `<div class="game-entry ${e.winner ? 'is-winner' : ''}">
        <span>${e.winner ? '🏆 ' : ''}${escapeHtml(e.name)}${colorPill}</span>
        <span>${details}</span>
      </div>`;
  }).join('')}
  ${(g.note || (Array.isArray(g.tags) && g.tags.length > 0)) ? `<div class="hist-note-block">
    ${Array.isArray(g.tags) && g.tags.length > 0 ? `<div class="hist-note-tags">${g.tags.map(tid => {
      const meta = MATCH_QUICK_TAGS.find(x => x.id === tid);
      const lbl = meta ? `${meta.icon} ${t('tag_' + tid)}` : tid;
      return `<span class="badge badge-tag">${escapeHtml(lbl)}</span>`;
    }).join('')}</div>` : ''}
    ${g.note ? `<p class="hist-note-text">📝 ${escapeHtml(g.note)}</p>` : ''}
  </div>` : ''}
  ${(g.diceLog && g.diceLog.total > 0) ? (() => {
    const nums = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
    const topNum = nums.reduce((best, n) => ((g.diceLog.counts?.[n] || 0) > (g.diceLog.counts?.[best] || 0) ? n : best), 7);
    return `<details class="hist-dice-details">
      <summary>📊 ${escapeHtml(t('histDiceSummary', { n: g.diceLog.total, top: topNum }))}</summary>
      ${buildDiceDistSvg(g.diceLog.counts, g.diceLog.total)}
    </details>`;
  })() : ''}
  </div>
</div>`;
    }).join('');

  el.innerHTML = `${filterBarHtml}${cardsHtml}`;

  document.getElementById('histFilterGroup')?.addEventListener('change', (ev) => {
    hFilters.groupId = ev.target.value;
    renderHistoryView();
  });
  document.getElementById('histFilterExp')?.addEventListener('change', (ev) => {
    hFilters.expansion = ev.target.value;
    renderHistoryView();
  });
  document.getElementById('histFilterQuery')?.addEventListener('input', (ev) => {
    hFilters.query = ev.target.value;
    const selStart = ev.target.selectionStart;
    clearTimeout(_histSearchTimer);
    _histSearchTimer = setTimeout(() => {
      renderHistoryView();
      const nextIn = document.getElementById('histFilterQuery');
      if (nextIn) {
        nextIn.focus();
        if (typeof selStart === 'number') nextIn.setSelectionRange(selStart, selStart);
      }
    }, 150);
  });
  document.getElementById('btnClearHistFilters')?.addEventListener('click', () => {
    clearTimeout(_histSearchTimer);
    hFilters.groupId = '';
    hFilters.expansion = '';
    hFilters.query = '';
    renderHistoryView();
  });
  document.getElementById('cbHistCardAvatars')?.addEventListener('change', (ev) => {
    appState.shareCardShowAvatars = !!ev.target.checked;
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('catan_share_card_avatars', appState.shareCardShowAvatars ? '1' : '0');
      }
    } catch (_) {}
  });
  document.getElementById('btnExportHistoryCsv')?.addEventListener('click', () => {
    const csv = buildHistoryCsv(sorted);
    const stamp = new Date().toISOString().slice(0, 10);
    downloadCsvFile(`catan-historial-${stamp}.csv`, csv);
    showToast(t('toastCsvExported', { n: sorted.length }), 'ok', 2800);
  });

  el.querySelectorAll('[data-share-card]').forEach(btn => {
    btn.addEventListener('click', () => {
      const g = appState.games.find(x => x.id === btn.dataset.shareCard);
      if (g) exportMatchCardPng(g);
    });
  });

  el.querySelectorAll('[data-rematch-game]').forEach(btn => {
    btn.addEventListener('click', () => {
      const g = appState.games.find(x => x.id === btn.dataset.rematchGame);
      if (!g) return;
      appState.editingGameId = null;
      appState.pendingRematch = {
        groupId: g.groupId || '',
        boardId: g.boardId || '',
        expansion: g.expansion || 'Catán Estándar',
        playerIds: (g.entries || []).map(e => e.playerId),
        entreAmigos: !!g.entreAmigos,
        botaVieja: !!g.botaVieja,
        portCaptain: !!g.portCaptain,
        eventCards: !!g.eventCards,
        catanForTwo: !!g.catanForTwo,
        helpersOfCatan: !!g.helpersOfCatan
      };
      switchStatsSub('newgame');
    });
  });

  el.querySelectorAll('[data-view-map]').forEach(btn => {
    btn.addEventListener('click', () => {
      const g = appState.games.find(x => x.id === btn.dataset.viewMap);
      if (!g) return;
      const snap = g.boardSnapshot || { templateId: g.boardId, seed: g.seed, opts: null, approx: true };
      restoreBoardSnapshot(snap, g.date || null);
    });
  });

  el.querySelectorAll('[data-edit-game]').forEach(btn => {
    btn.addEventListener('click', () => {
      startEditGame(btn.dataset.editGame);
    });
  });

  el.querySelectorAll('[data-del-game]').forEach(btn => {
    wireConfirmDelete(btn, async () => {
      const delId = btn.dataset.delGame;
      const nextGames = appState.games.filter(g => g.id !== delId);
      const ok = await saveKey('catan_games', nextGames);
      if (!ok) return;
      if (appState.editingGameId === delId) appState.editingGameId = null;
      appState.games = nextGames;
      updateBackupBadge();
      renderHistoryView();
    });
  });
}

export function buildMatchCardData(game) {
  if (!game) return null;
  const groupObj = game.groupId ? (appState.groups || []).find(gr => gr.id === game.groupId) : null;
  const boardLabel = game.boardId
    ? (tTemplateLabel(BOARD_TEMPLATES[game.boardId] || game.boardId) || game.boardLabel || '')
    : (game.boardLabel || '');
  const targetVp = game.targetVp || 10;
  const sortedEntries = [...(game.entries || [])]
    .sort((a, b) => (Number(!!b.winner) - Number(!!a.winner)) || ((b.points || 0) - (a.points || 0)))
    .map((e, idx) => {
      const pc = getPieceColorMeta(e.pieceColor);
      const playerObj = (appState.players || []).find(p => p.id === e.playerId);
      const personalTarget = targetVp + (e.botaVieja ? 1 : 0);
      const pct = personalTarget > 0 ? Math.round(((e.points || 0) / personalTarget) * 100) : 0;
      const tags = [];
      if (e.longestRoad) tags.push('🛣️');
      if (e.largestArmy) tags.push('⚔️');
      if (e.portCaptain) tags.push('⚓');
      if (e.metropolis) tags.push(`🏛️${e.metropolis}`);
      if (e.merchant) tags.push('💼');
      if (e.botaVieja) tags.push('👢');
      return {
        rank: idx + 1,
        playerId: e.playerId || '',
        name: e.name || (playerObj ? playerObj.name : 'Jugador'),
        points: e.points || 0,
        pct,
        winner: !!e.winner,
        colorHex: pc ? pc.hex : sanitizeColor(playerObj ? playerObj.color : '#8F6A1E'),
        colorLabel: pc ? `${tColor(pc)} [${tColorAbbr(pc)}]` : '',
        tags
      };
    });
  return {
    id: game.id,
    date: game.date || t('noDate'),
    expansionLabel: tExpansion(game.expansion || 'Catán Estándar'),
    boardLabel,
    groupName: groupObj ? groupObj.name : '',
    targetVp,
    seed: game.seed || '',
    boardId: game.boardId || '',
    boardSnapshot: game.boardSnapshot || null,
    diceTotal: (game.diceLog && game.diceLog.total) || 0,
    entries: sortedEntries
  };
}

function buildMiniBoardSvgForCard(cardData) {
  const snap = cardData.boardSnapshot;
  const tplId = (snap && snap.templateId) || cardData.boardId;
  if (!tplId || !BOARD_TEMPLATES[tplId]) return null;
  const rawSeed = (snap && snap.seed) || cardData.seed;
  if (!rawSeed && !snap) return null;
  try {
    const decoded = rawSeed ? decodeShareSeed(rawSeed) : { baseSeed: 'CARD', opts: null };
    const hasExactSnap = !!(snap && !snap.approx && Array.isArray(snap.res) && Array.isArray(snap.num));
    const opts = hasExactSnap
      ? { ...(snap.opts || decoded.opts || {}), pipAttempts: 1, noRedAdjacent: false, noSameAdjacent: false, noTwoTwelveAdjacent: false, pipBalance: false, resourcePipBalance: false }
      : ((snap && snap.opts) || decoded.opts || { pipBalance: true });
    const board = generateBoard(tplId, opts, decoded.baseSeed || 'CARD');
    board.templateId = tplId;
    board.opts = (snap && snap.opts) || decoded.opts || opts;
    if (snap && Array.isArray(snap.res) && snap.res.length === board.hexes.length) {
      board.resourceAssignment = [...snap.res];
      board.numberAssignment = [...snap.num];
      if (Array.isArray(snap.ports) && snap.ports.length === board.ports.length) {
        board.ports.forEach((pt, i) => { pt.type = snap.ports[i]; });
      }
      if (typeof snap.robberHexId === 'number') board.robberHexId = snap.robberHexId;
    }
    const prevRot = appState.viewState.rotation;
    const prevGuide = appState.buildGuideStep;
    const prevHeat = appState.activeHeatmap;
    const prevPips = appState.activePipsOverlay;
    let rawSvg;
    try {
      appState.viewState.rotation = 0;
      appState.buildGuideStep = 0;
      appState.activeHeatmap = false;
      appState.activePipsOverlay = false;
      rawSvg = renderBoardSVG(board);
    } finally {
      appState.viewState.rotation = prevRot;
      appState.buildGuideStep = prevGuide;
      appState.activeHeatmap = prevHeat;
      appState.activePipsOverlay = prevPips;
    }
    return buildStandaloneBoardSvg(rawSvg);
  } catch (_) {
    return null;
  }
}

function drawRoundedRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

export async function exportMatchCardPng(game) {
  if (typeof document === 'undefined') return false;
  const data = buildMatchCardData(game);
  if (!data) return false;

  const W = 1200, H = 675;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;

  const miniSvg = buildMiniBoardSvgForCard(data);
  let boardImg = null;
  if (miniSvg) {
    boardImg = await new Promise((resolve) => {
      const blob = new Blob([miniSvg], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = () => { URL.revokeObjectURL(url); resolve(null); };
      img.src = url;
    });
  }

  // Cargar avatares locales en la tarjeta PNG solo si el usuario activó la opción explícitamente
  const cardAvatarImgs = new Map();
  if (appState.shareCardShowAvatars) {
    await Promise.all(data.entries.slice(0, 8).map(async (e) => {
      const avUrl = e.playerId ? getPlayerAvatar(e.playerId) : '';
      if (!avUrl) return;
      const img = await new Promise((resolve) => {
        const elImg = new Image();
        elImg.onload = () => resolve(elImg);
        elImg.onerror = () => resolve(null);
        elImg.src = avUrl;
      });
      if (img) cardAvatarImgs.set(e.playerId, img);
    }));
  }

  // Fondo marino profundo + tarjeta de pergamino interior
  const bgGrad = ctx.createLinearGradient(0, 0, W, H);
  bgGrad.addColorStop(0, '#0B2E3B');
  bgGrad.addColorStop(1, '#124656');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  drawRoundedRectPath(ctx, 26, 26, W - 52, H - 52, 22);
  const cardGrad = ctx.createLinearGradient(0, 26, 0, H - 26);
  cardGrad.addColorStop(0, '#F7F0DC');
  cardGrad.addColorStop(1, '#E8DCBA');
  ctx.fillStyle = cardGrad;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#C89B3C';
  ctx.stroke();

  // Banda de cabecera oscura
  ctx.save();
  drawRoundedRectPath(ctx, 26, 26, W - 52, 118, 22);
  ctx.clip();
  ctx.fillStyle = '#0D3542';
  ctx.fillRect(26, 26, W - 52, 118);
  ctx.restore();
  ctx.fillStyle = '#E0B65A';
  ctx.fillRect(26, 142, W - 52, 4);

  const vpUnit = getLang() === 'en' ? 'VP' : 'PV';
  ctx.fillStyle = '#E0B65A';
  ctx.font = '700 18px Inter, system-ui, sans-serif';
  ctx.fillText(t('cardTitlePrefix').toUpperCase(), 58, 64);

  ctx.fillStyle = '#FAF6EC';
  ctx.font = '800 32px Fraunces, Georgia, serif';
  const headline = data.boardLabel ? `${data.expansionLabel} · ${data.boardLabel}` : data.expansionLabel;
  ctx.fillText(headline.slice(0, 56), 58, 108);

  const metaRight = [
    data.date,
    data.groupName ? `👥 ${data.groupName}` : '',
    `🎯 ${data.targetVp} ${vpUnit}`,
    data.diceTotal > 0 ? `🎲 ${data.diceTotal}` : ''
  ].filter(Boolean).join('  ·  ');
  ctx.fillStyle = '#C7DCE1';
  ctx.font = '600 17px Inter, system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(metaRight, W - 58, 66);
  ctx.textAlign = 'left';

  // Zona de clasificación (izquierda o ancho completo)
  const hasMapPanel = Boolean(boardImg);
  const listX = 56;
  const listW = hasMapPanel ? 610 : (W - 112);
  const listTop = 172;
  const entries = data.entries.slice(0, 8);
  const rowH = Math.min(58, Math.floor(420 / Math.max(1, entries.length)));

  entries.forEach((e, idx) => {
    const y = listTop + idx * (rowH + 8);
    drawRoundedRectPath(ctx, listX, y, listW, rowH, 12);
    ctx.fillStyle = e.winner ? 'rgba(224, 182, 90, 0.34)' : 'rgba(255, 255, 255, 0.56)';
    ctx.fill();
    ctx.lineWidth = e.winner ? 2.2 : 1;
    ctx.strokeStyle = e.winner ? '#9E6E14' : 'rgba(42, 38, 32, 0.14)';
    ctx.stroke();

    // Avatar local opcional o punto de color de ficha
    const avImg = e.playerId ? cardAvatarImgs.get(e.playerId) : null;
    const cx = listX + 28;
    const cy = y + rowH / 2;
    if (avImg) {
      const r = Math.min(18, Math.floor((rowH - 12) / 2));
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(avImg, cx - r, cy - r, r * 2, r * 2);
      ctx.restore();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = e.colorHex;
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(cx, cy, 11, 0, Math.PI * 2);
      ctx.fillStyle = e.colorHex;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(42, 38, 32, 0.45)';
      ctx.stroke();
    }

    // Posición y nombre
    ctx.fillStyle = '#1F1B16';
    ctx.font = e.winner ? '800 22px Inter, system-ui, sans-serif' : '700 20px Inter, system-ui, sans-serif';
    const prefix = e.winner ? '🏆 ' : `#${e.rank} `;
    ctx.fillText(`${prefix}${e.name}`.slice(0, 26), listX + (avImg ? 56 : 52), cy + 7);

    // Puntos e insignias a la derecha
    ctx.textAlign = 'right';
    ctx.fillStyle = e.winner ? '#6E4F12' : '#2A2620';
    ctx.font = '800 22px Inter, system-ui, sans-serif';
    const scoreStr = `${e.points} ${vpUnit} (${e.pct}%)`;
    ctx.fillText(scoreStr, listX + listW - 18, y + rowH / 2 + 7);
    if (e.tags.length > 0) {
      ctx.font = '600 15px Inter, system-ui, sans-serif';
      ctx.fillStyle = '#5B5240';
      ctx.fillText(e.tags.join(' '), listX + listW - 185, y + rowH / 2 + 6);
    }
    ctx.textAlign = 'left';
  });

  // Panel derecho con miniatura del tablero
  if (hasMapPanel) {
    const mapX = 696, mapY = 172, mapW = 448, mapH = 418;
    drawRoundedRectPath(ctx, mapX, mapY, mapW, mapH, 16);
    ctx.fillStyle = '#0D3542';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#C89B3C';
    ctx.stroke();

    const innerPad = 14;
    const availW = mapW - innerPad * 2;
    const availH = mapH - innerPad * 2 - (data.seed ? 26 : 0);
    const scale = Math.min(availW / boardImg.width, availH / boardImg.height);
    const dw = boardImg.width * scale;
    const dh = boardImg.height * scale;
    const dx = mapX + (mapW - dw) / 2;
    const dy = mapY + innerPad + (availH - dh) / 2;
    ctx.drawImage(boardImg, dx, dy, dw, dh);

    if (data.seed) {
      ctx.fillStyle = '#E0B65A';
      ctx.font = '700 13px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(data.seed.slice(0, 44), mapX + mapW / 2, mapY + mapH - 12);
      ctx.textAlign = 'left';
    }
  }

  // Pie de tarjeta
  ctx.fillStyle = '#6B604C';
  ctx.font = '600 13px Inter, system-ui, sans-serif';
  ctx.fillText(t('cardFooter'), 56, H - 44);

  return new Promise((resolve) => {
    canvas.toBlob(async (blob) => {
      if (!blob) {
        showToast(t('toastCardError'), 'error', 3500);
        resolve(false);
        return;
      }
      const filename = `settlerlab-${(data.date || 'resultado').replace(/[^0-9A-Za-z_-]/g, '-')}.png`;
      const handledNative = await nativeShareOrSaveFile({ filename, blob, title: headline });
      if (handledNative) {
        showToast(t('toastCardExported'), 'ok', 2800);
        resolve(true);
        return;
      }
      const isTouch = typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
      if (isTouch && typeof navigator !== 'undefined' && typeof navigator.canShare === 'function' && typeof File === 'function') {
        try {
          const file = new File([blob], filename, { type: 'image/png' });
          if (navigator.canShare({ files: [file] })) {
            await navigator.share({ title: headline, files: [file] });
            resolve(true);
            return;
          }
        } catch (shareErr) {
          if (shareErr && shareErr.name === 'AbortError') {
            resolve(true);
            return;
          }
        }
      }
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.download = filename;
      link.href = url;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      showToast(t('toastCardExported'), 'ok', 2800);
      resolve(true);
    }, 'image/png');
  });
}
