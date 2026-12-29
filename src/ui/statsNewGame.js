// ============================================================
// FORMULARIO DE REGISTRO Y EDICIÓN DE PARTIDAS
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

let _captureActiveNewGameDraftFn = null;
function readNewGameRowDraft(row, prev = {}) {
  const cur = { ...prev };
  const readNum = (sel, key) => {
    const elIn = row.querySelector(sel);
    if (elIn) cur[key] = parseInt(elIn.value, 10) || 0;
  };
  const readBool = (sel, key) => {
    const elIn = row.querySelector(sel);
    if (elIn) cur[key] = !!elIn.checked;
  };
  const colorSel = row.querySelector('.ng-piececolor');
  if (colorSel) cur.pieceColor = colorSel.value || '';
  readNum('.ng-settlements', 'settlements');
  readNum('.ng-cities', 'cities');
  readNum('.ng-extravp', 'extraVp');
  readNum('.ng-missionvp', 'missionVp');
  readNum('.ng-missionbonuses', 'missionBonuses');
  readNum('.ng-metropolis', 'metropolis');
  readNum('.ng-campeador', 'campeador');
  readNum('.ng-entreamigos', 'entreAmigos');
  readNum('.ng-foreign-islands', 'foreignIslands');
  readNum('.ng-knights', 'knights');
  readNum('.ng-monopolies', 'monopolies');
  readNum('.ng-inventions', 'inventions');
  readNum('.ng-roadcards', 'roadCards');
  readNum('.ng-vpdev', 'vpDev');
  readBool('.ng-botavieja', 'botaVieja');
  readBool('.ng-merchant', 'merchant');
  readBool('.ng-imprenta', 'imprenta');
  readBool('.ng-constitucion', 'constitucion');
  readBool('.ng-longestroad', 'longestRoad');
  readBool('.ng-largestarmy', 'largestArmy');
  readBool('.ng-portcaptain', 'portCaptain');
  readBool('.ng-winner', 'winner');
  return cur;
}

function validateNewGameEntries(entries, saveSc) {
  for (const entry of entries) {
    if (entry.settlements > 5 || entry.settlements < 0) {
      return t('errMaxSettlements', { name: entry.name });
    }
    const totalCityPieces = entry.cities + (saveSc.isCyC ? entry.metropolis : 0);
    if (entry.cities < 0 || entry.metropolis < 0 || totalCityPieces > 4) {
      return t('errMaxCities', { name: entry.name });
    }
  }
  if (saveSc.isCyC && entries.reduce((acc, e) => acc + (e.metropolis || 0), 0) > 3) {
    return t('errMaxMetropolisTotal');
  }
  if (!saveSc.isCyC && !saveSc.isEP && entries.reduce((acc, e) => acc + (e.vpDev || 0), 0) > 5) {
    return t('errMaxVpDevTotal');
  }
  if (saveSc.isEP && saveSc.epMissionCount > 0 && entries.reduce((acc, e) => acc + (e.missionBonuses || 0), 0) > saveSc.epMissionCount) {
    return t('errMaxMissionBonusesTotal', { max: saveSc.epMissionCount });
  }
  return null;
}

export function captureNewGameDraft() {
  if (typeof _captureActiveNewGameDraftFn === 'function') {
    appState.newGameDraft = _captureActiveNewGameDraftFn();
  }
  return appState.newGameDraft;
}

export function startEditGame(id) {
  appState.newGameDraft = null;
  appState.editingGameId = id;
  switchStatsSub('newgame');
  const ngEl = document.getElementById('sub-newgame');
  if (ngEl && typeof ngEl.scrollIntoView === 'function') {
    try { ngEl.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (_) {}
  }
}

export function renderNewGameView() {
  let recalcPoints = () => {};
  let syncPieceColorUi = () => {};
  let manualWinnerId = null;
  let noWinnerConfirmed = false;
  const draftByPlayerId = {};
  _captureActiveNewGameDraftFn = null;
  const el = document.getElementById('sub-newgame');
  if (appState.players.length === 0) {
    el.innerHTML = `<div class="empty-state">${escapeHtml(t('addPlayerBeforeGame'))}<div class="empty-state-cta"><button type="button" class="btn btn-primary" data-jump-sub="players">${escapeHtml(t('ctaGoPlayers'))}</button></div></div>`;
    el.querySelector('[data-jump-sub="players"]')?.addEventListener('click', () => switchStatsSub('players'));
    return;
  }

  const editGame = appState.editingGameId ? appState.games.find(g => g.id === appState.editingGameId) : null;
  if (appState.editingGameId && !editGame) appState.editingGameId = null;
  const rematch = (!editGame && appState.pendingRematch) ? appState.pendingRematch : null;
  if (rematch) appState.pendingRematch = null;
  const restoredDraft = (!rematch && !appState.pendingTabletopPlayers && appState.newGameDraft
    && (appState.newGameDraft.editingGameId || null) === (appState.editingGameId || null))
    ? appState.newGameDraft
    : null;
  appState.newGameDraft = null;
  if (restoredDraft?.rows) {
    Object.entries(restoredDraft.rows).forEach(([pid, rowData]) => {
      draftByPlayerId[pid] = { ...rowData };
    });
  }
  if (restoredDraft && restoredDraft.manualWinnerId !== undefined) {
    manualWinnerId = restoredDraft.manualWinnerId;
  } else if (editGame) {
    const existingWinner = (editGame.entries || []).find(e => e.winner);
    if (existingWinner) manualWinnerId = existingWinner.playerId;
  }

  const ALL_EXPANSIONS = [
    'Catán Estándar',
    'Ciudades y Caballeros',
    'Navegantes',
    'Ciudades y Caballeros + Navegantes',
    'Mercaderes y Bárbaros',
    'Ciudades y Caballeros + Mercaderes y Bárbaros',
    'Navegantes + Mercaderes y Bárbaros',
    'Exploradores y Piratas',
    'Personalizado'
  ];

  function getAvailableExpansions(boardId) {
    const allExps = [
      'Catán Estándar',
      'Ciudades y Caballeros',
      'Navegantes',
      'Ciudades y Caballeros + Navegantes',
      'Mercaderes y Bárbaros',
      'Ciudades y Caballeros + Mercaderes y Bárbaros',
      'Navegantes + Mercaderes y Bárbaros',
      'Exploradores y Piratas',
      'Personalizado'
    ];
    if (!boardId) return allExps;
    const tpl = BOARD_TEMPLATES[boardId];
    const fam = FAMILIES.find(f => f.id === tpl?.family);
    const isEP = tpl?.explorersPirates || fam?.expansion === 'exploradores';
    const isSeafarersTb = tpl?.seafarersTb || (fam?.expansion === 'navegantes' && fam?.tbGroup && fam.tbGroup !== 'base');
    const isSeafarers = tpl?.seafarers || fam?.expansion === 'navegantes';
    const isBarbaros = fam?.expansion === 'barbaros';
    const isClasico = fam?.expansion === 'clasico' || boardId === 'base' || boardId === 'extension56';

    if (isEP) {
      return [
        'Exploradores y Piratas',
        'Personalizado'
      ];
    } else if (isSeafarersTb) {
      return [
        'Navegantes + Mercaderes y Bárbaros',
        'Personalizado'
      ];
    } else if (isSeafarers) {
      return [
        'Navegantes',
        'Ciudades y Caballeros + Navegantes',
        'Navegantes + Mercaderes y Bárbaros',
        'Personalizado'
      ];
    } else if (tpl?.tbCombo) {
      return ['Mercaderes y Bárbaros', 'Personalizado'];
    } else if (isBarbaros) {
      return ['Mercaderes y Bárbaros', 'Ciudades y Caballeros + Mercaderes y Bárbaros', 'Catán Estándar', 'Personalizado'];
    } else if (isClasico) {
      return [
        'Catán Estándar',
        'Ciudades y Caballeros',
        'Mercaderes y Bárbaros',
        'Ciudades y Caballeros + Mercaderes y Bárbaros',
        'Personalizado'
      ];
    }
    return allExps;
  }

  function isBoardCompatibleWithExpansion(boardId, expansion) {
    if (!expansion || expansion === 'Personalizado') return true;
    const tpl = BOARD_TEMPLATES[boardId];
    if (!tpl) return false;
    const fam = FAMILIES.find(f => f.id === tpl.family);
    const isClasico = fam?.expansion === 'clasico' || boardId === 'base' || boardId === 'extension56';
    if (expansion === 'Catán Estándar') return isClasico;
    return getAvailableExpansions(boardId).includes(expansion);
  }

  function buildBoardOptionsHtml(expansion) {
    const groupsHtml = EXPANSIONS.map(exp => {
      const expLabel = tExpansionTab(exp).label;
      const fams = FAMILIES.filter(f => f.expansion === exp.id);
      const tplIds = [];
      fams.forEach(f => Object.values(f.variants || {}).forEach(id => {
        if (BOARD_TEMPLATES[id] && !tplIds.includes(id) && isBoardCompatibleWithExpansion(id, expansion)) {
          tplIds.push(id);
        }
      }));
      if (!tplIds.length) return '';
      const opts = tplIds.map(id => `<option value="${id}">${escapeHtml(tTemplateLabel(BOARD_TEMPLATES[id]))}</option>`).join('');
      return `<optgroup label="${escapeHtml(expLabel)}">${opts}</optgroup>`;
    }).join('');
    return `<option value="">${escapeHtml(t('unspecifiedOpt'))}</option>${groupsHtml}`;
  }

  function syncBoardOptionsForExpansion(expansion, preferredBoardId) {
    const boardSelect = document.getElementById('ngBoard');
    if (!boardSelect) return;
    const curBoard = preferredBoardId !== undefined ? preferredBoardId : boardSelect.value;
    boardSelect.innerHTML = buildBoardOptionsHtml(expansion);
    if (curBoard && isBoardCompatibleWithExpansion(curBoard, expansion)) {
      boardSelect.value = curBoard;
    } else {
      boardSelect.value = '';
    }
  }

  function syncExpansionOptions(boardId, preferredValue) {
    const expSelect = document.getElementById('ngExpansion');
    if (!expSelect) return;
    const available = getAvailableExpansions(boardId);
    const currentVal = preferredValue !== undefined ? preferredValue : expSelect.value;
    const list = ALL_EXPANSIONS.slice();
    if (currentVal && !list.includes(currentVal) && EXPANSION_RULES[currentVal]) {
      list.push(currentVal);
    }
    expSelect.innerHTML = list.map(e => `<option value="${e}">${escapeHtml(tExpansion(e))}</option>`).join('');
    if (currentVal && (!boardId || available.includes(currentVal) || currentVal === 'Personalizado')) {
      expSelect.value = currentVal;
    } else {
      expSelect.value = available[0] || 'Catán Estándar';
    }
    syncBoardOptionsForExpansion(expSelect.value, boardId);
  }

  const initialBoardId = restoredDraft?.boardId ?? editGame?.boardId ?? rematch?.boardId ?? '';
  const initialExpansion = restoredDraft?.expansion || editGame?.expansion || rematch?.expansion || (initialBoardId ? getAvailableExpansions(initialBoardId)[0] : 'Catán Estándar');
  const expansionOptions = ALL_EXPANSIONS.map(e => `<option value="${e}">${escapeHtml(tExpansion(e))}</option>`).join('');
  const boardOptions = buildBoardOptionsHtml(initialExpansion);
  const groupOptions = appState.groups.map(g => `<option value="${escapeHtml(g.id)}">${escapeHtml(g.name)}</option>`).join('');
  const quickColorOpts = `<option value="">${escapeHtml(t('noHabitualColorOpt'))}</option>` + CATAN_PIECE_COLORS.map(c =>
    `<option value="${c.hex}">${escapeHtml(tColor(c))}</option>`
  ).join('');

  const editBanner = editGame ? `
    <div class="edit-banner edit-banner--game">
      <span class="edit-banner-title">${escapeHtml(t('editingGameBanner', { date: editGame.date || t('noDate') }))}</span>
      <button type="button" id="btnCancelEdit" class="edit-banner-cancel">${escapeHtml(t('btnCancelEdit'))}</button>
    </div>` : (rematch ? `
    <div class="edit-banner">
      <span class="edit-banner-title">${escapeHtml(t('rematchBanner'))}</span>
    </div>` : '');

  function getEffectiveNewGameLayout() {
    if (appState.newGameLayoutMode === 'cards' || appState.newGameLayoutMode === 'table') {
      return appState.newGameLayoutMode;
    }
    return (typeof window !== 'undefined' && window.innerWidth <= 640) ? 'cards' : 'table';
  }
  const initialLayoutMode = getEffectiveNewGameLayout();

  el.innerHTML = `
<div class="panel panel-wide">
  ${editBanner}
  <div class="section-title">${escapeHtml(t('gameDataTitle'))}</div>
  <div class="form-grid-2">
    <div><label for="ngDate">${escapeHtml(t('dateLabel'))}</label><input type="date" id="ngDate"></div>
    <div><label for="ngExpansion">${escapeHtml(t('expansionRulesLabel'))}</label><select id="ngExpansion">${expansionOptions}</select></div>
  </div>
  <div class="form-grid-2 mt-12">
    <div><label for="ngBoard">${escapeHtml(t('boardUsedLabel'))}</label><select id="ngBoard">${boardOptions}</select></div>
    <div><label for="ngSeed">${escapeHtml(t('seedOptionalLabel'))}</label><input type="text" id="ngSeed" placeholder="CATAN-62-XXXX"></div>
  </div>
  <div class="form-grid-2 mt-12">
    <div><label for="ngGroup">${escapeHtml(t('groupOptionalLabel'))}</label><select id="ngGroup"><option value="">${escapeHtml(t('chooseManualOpt'))}</option>${groupOptions}</select></div>
    <div>
      <label class="label-row" for="ngTargetVp">
        <span>${escapeHtml(t('targetVpLabel'))}</span>
        <span id="targetVpBadge" class="vp-inline-badge"></span>
      </label>
      <div class="num-stepper num-stepper--wide">
        <button type="button" class="num-step-btn" data-step-delta="-1" aria-label="${escapeHtml(t('stepDecAria'))}" title="${escapeHtml(t('stepDecAria'))}">▼</button>
        <input type="number" id="ngTargetVp" inputmode="numeric" min="5" max="30" value="10">
        <button type="button" class="num-step-btn" data-step-delta="1" aria-label="${escapeHtml(t('stepIncAria'))}" title="${escapeHtml(t('stepIncAria'))}">▲</button>
      </div>
    </div>
  </div>

  <div class="section-title section-title-row mt-16">
    <span>${escapeHtml(t('playersInGameTitle'))}</span>
    <button type="button" class="quick-add-toggle" id="btnToggleQuickPlayer">${escapeHtml(t('btnQuickAddPlayer'))}</button>
  </div>
  <div class="quick-player-bar" id="quickPlayerBar" style="display:none">
    <input type="text" id="quickPlayerName" aria-label="${escapeHtml(t('playerNamePlaceholder'))}" placeholder="${escapeHtml(t('playerNamePlaceholder'))}" maxlength="40">
    <select id="quickPlayerColor" aria-label="${escapeHtml(t('habitualColorLabel'))}">${quickColorOpts}</select>
    <button type="button" class="btn-small-primary" id="btnSaveQuickPlayer">${escapeHtml(t('btnAddShort'))}</button>
    <button type="button" class="btn-icon" id="btnCancelQuickPlayer" title="${escapeHtml(t('btnCancel'))}">✕</button>
  </div>
  <div id="ngPlayerPicker" class="checkbox-list"></div>

  <div class="section-title mt-16" id="ngRulesTitle">${escapeHtml(t('rulesVariantsTitle'))}</div>
  <div class="checkbox-list rules-grid-2" id="ngRulesList">
    <label class="checkbox-row" id="ngOptPortCaptainRow"><input type="checkbox" id="ngOptPortCaptain">${escapeHtml(t('ngOptPortCaptain'))}</label>
    <label class="checkbox-row" id="ngOptEntreAmigosRow"><input type="checkbox" id="ngOptEntreAmigos">${escapeHtml(t('ngOptEntreAmigos'))}</label>
    <label class="checkbox-row" id="ngOptBotaViejaRow"><input type="checkbox" id="ngOptBotaVieja">${escapeHtml(t('ngOptBotaVieja'))}</label>
    <label class="checkbox-row" id="ngOptEventCardsRow"><input type="checkbox" id="ngOptEventCards">${escapeHtml(t('ngOptEventCards'))}</label>
    <label class="checkbox-row" id="ngOptCatanForTwoRow"><input type="checkbox" id="ngOptCatanForTwo">${escapeHtml(t('ngOptCatanForTwo'))}</label>
    <label class="checkbox-row" id="ngOptHelpersRow"><input type="checkbox" id="ngOptHelpers">${escapeHtml(t('ngOptHelpers'))}</label>
  </div>

  ${!editGame ? `<details class="ng-dice-details ng-timer-details mt-12" id="ngTimerDetails"${getTabletopTimerSnapshot().running ? ' open' : ''}>
    <summary>
      <span>${escapeHtml(t('ngTimerSectionTitle'))}</span>
      <span class="summary-right"><span class="summary-meta" id="ngTimerSummaryMeta"></span><span>▾</span></span>
    </summary>
    <div id="ngTimerHost" class="mt-6"></div>
  </details>` : ''}
  <div class="section-title section-title-row mt-16">
    <span>${escapeHtml(t('statsByPlayerTitle'))}</span>
    <div class="ng-mode-controls">
      <div class="seg seg-compact" id="ngLayoutModeSeg" role="group" aria-label="${escapeHtml(t('layoutModeAria'))}">
        <button type="button" data-lmode="table" class="${initialLayoutMode === 'table' ? 'active' : ''}">${escapeHtml(t('layoutTable'))}</button>
        <button type="button" data-lmode="cards" class="${initialLayoutMode === 'cards' ? 'active' : ''}">${escapeHtml(t('layoutCards'))}</button>
      </div>
      <div class="seg seg-compact" id="ngCaptureModeSeg" role="group" aria-label="${escapeHtml(t('captureModeAria'))}">
        <button type="button" data-qmode="quick" class="${appState.newGameQuickMode ? 'active' : ''}">${escapeHtml(t('captureQuick'))}</button>
        <button type="button" data-qmode="full" class="${!appState.newGameQuickMode ? 'active' : ''}">${escapeHtml(t('captureDetailed'))}</button>
      </div>
    </div>
  </div>
  <div id="ngStatsTable"></div>
  <details class="ng-dice-details" id="ngDiceDetails">
    <summary>
      <span>${escapeHtml(t('ngDiceSectionTitle'))}</span>
      <span class="summary-right"><span class="summary-meta" id="ngDiceSummaryMeta"></span><span>▾</span></span>
    </summary>
    <div id="ngDiceAttachWrap" class="ng-dice-attach-wrap" style="display:none">
      <label class="checkbox-row"><input type="checkbox" id="ngAttachDiceSession" checked> <span id="ngAttachDiceLabel"></span></label>
    </div>
    <div id="ngDiceWidgetHost" class="mt-6"></div>
  </details>
  <details class="ng-dice-details ng-note-details" id="ngNoteDetails">
    <summary>
      <span>${escapeHtml(t('ngNoteSectionTitle'))}</span>
      <span class="summary-right"><span class="summary-meta" id="ngNoteSummaryMeta"></span><span>▾</span></span>
    </summary>
    <div class="ng-note-body mt-6">
      <div class="ng-note-tags-label">${escapeHtml(t('ngNoteTagsHint'))}</div>
      <div class="ng-tags-picker" id="ngTagsPicker" role="group" aria-label="${escapeHtml(t('ngNoteTagsHint'))}">
        ${MATCH_QUICK_TAGS.map(tg => `<button type="button" class="ng-tag-chip" data-match-tag="${tg.id}" aria-pressed="false">${tg.icon} ${escapeHtml(t('tag_' + tg.id))}</button>`).join('')}
      </div>
      <div class="ng-note-input-wrap">
        <label class="sr-only" for="ngMatchNote">${escapeHtml(t('ngNoteSectionTitle'))}</label>
        <textarea id="ngMatchNote" rows="2" maxlength="280" placeholder="${escapeHtml(t('ngNotePlaceholder'))}"></textarea>
        <span class="ng-note-counter" id="ngNoteCounter">0/280</span>
      </div>
    </div>
  </details>
  <div class="form-actions">
    <button class="btn btn-primary btn-save-game" id="btnSaveGame">${escapeHtml(editGame ? t('btnUpdateGame') : t('btnSaveGame'))}</button>
  </div>
  <div class="inline-message" id="newGameMsg"></div>
</div>`;

  document.getElementById('ngDate').value = restoredDraft?.date || editGame?.date || new Date().toISOString().slice(0, 10);
  syncExpansionOptions(initialBoardId, restoredDraft?.expansion || editGame?.expansion || rematch?.expansion);
  if (restoredDraft?.groupId !== undefined) {
    document.getElementById('ngGroup').value = restoredDraft.groupId;
  } else if (editGame?.groupId || rematch?.groupId) {
    document.getElementById('ngGroup').value = editGame?.groupId || rematch?.groupId;
  }
  if (restoredDraft?.seed !== undefined) {
    document.getElementById('ngSeed').value = restoredDraft.seed;
  } else if (editGame?.seed) {
    document.getElementById('ngSeed').value = editGame.seed;
  }
  if (restoredDraft?.opts) {
    const o = restoredDraft.opts;
    document.getElementById('ngOptPortCaptain').checked = !!o.portCaptain;
    document.getElementById('ngOptEntreAmigos').checked = !!o.entreAmigos;
    document.getElementById('ngOptBotaVieja').checked = !!o.botaVieja;
    if (document.getElementById('ngOptEventCards')) document.getElementById('ngOptEventCards').checked = !!o.eventCards;
    if (document.getElementById('ngOptCatanForTwo')) document.getElementById('ngOptCatanForTwo').checked = !!o.catanForTwo;
    if (document.getElementById('ngOptHelpers')) document.getElementById('ngOptHelpers').checked = !!o.helpersOfCatan;
  } else if (editGame) {
    const hasPC = !!editGame.portCaptain || editGame.entries.some(e => e.portCaptain);
    document.getElementById('ngOptPortCaptain').checked = hasPC;
    const hasEA = !!editGame.entreAmigos || editGame.entries.some(e => e.entreAmigos);
    document.getElementById('ngOptEntreAmigos').checked = hasEA;
    const hasBV = !!editGame.botaVieja || editGame.entries.some(e => e.botaVieja);
    document.getElementById('ngOptBotaVieja').checked = hasBV;
    if (document.getElementById('ngOptEventCards')) document.getElementById('ngOptEventCards').checked = !!editGame.eventCards;
    if (document.getElementById('ngOptCatanForTwo')) document.getElementById('ngOptCatanForTwo').checked = !!editGame.catanForTwo;
    if (document.getElementById('ngOptHelpers')) document.getElementById('ngOptHelpers').checked = !!editGame.helpersOfCatan;
  } else if (rematch) {
    document.getElementById('ngOptPortCaptain').checked = !!rematch.portCaptain;
    document.getElementById('ngOptEntreAmigos').checked = !!rematch.entreAmigos;
    document.getElementById('ngOptBotaVieja').checked = !!rematch.botaVieja;
    if (document.getElementById('ngOptEventCards')) document.getElementById('ngOptEventCards').checked = !!rematch.eventCards;
    if (document.getElementById('ngOptCatanForTwo')) document.getElementById('ngOptCatanForTwo').checked = !!rematch.catanForTwo;
    if (document.getElementById('ngOptHelpers')) document.getElementById('ngOptHelpers').checked = !!rematch.helpersOfCatan;
  }

  function updateTargetVp(force = false) {
    const boardId = document.getElementById('ngBoard')?.value;
    const exp = document.getElementById('ngExpansion')?.value;
    const useEA = document.getElementById('ngOptEntreAmigos')?.checked;
    const useBV = document.getElementById('ngOptBotaVieja')?.checked;
    const usePC = document.getElementById('ngOptPortCaptain')?.checked;
    const vpInput = document.getElementById('ngTargetVp');
    const badge = document.getElementById('targetVpBadge');
    if (!vpInput) return;
    const defVp = getEffectiveTargetVp(boardId, exp, useEA, usePC, useBV);
    if (force || !vpInput._userCustomized) {
      vpInput.value = defVp;
    }
    if (badge) {
      const isCyC = exp && exp.includes('Ciudades');
      const isEn = getLang() === 'en';
      const extras = [];
      if (isCyC) {
        const tplForVp = boardId ? BOARD_TEMPLATES[boardId] : null;
        const baseWithoutCk = tplForVp?.targetVp || 10;
        const ckBaseVp = getEffectiveTargetVp(boardId, exp, false, false);
        const ckDelta = ckBaseVp - baseWithoutCk;
        extras.push(ckDelta > 0 ? (isEn ? `C&K +${ckDelta}` : `CyC +${ckDelta}`) : (isEn ? 'C&K' : 'CyC'));
      }
      if (useEA) extras.push(isEn ? 'Frenemies +1' : 'Entre amigos +1');
      if (usePC) extras.push(isEn ? 'Harbormaster +1' : 'Capitán +1');
      if (useBV) extras.push(t('summaryFishermen'));
      badge.textContent = extras.length
        ? t('officialVpBadgeExtras', { vp: defVp, extras: extras.join(', ') })
        : t('officialVpBadge', { vp: defVp });
    }
    recalcPoints();
  }

  const vpInput = document.getElementById('ngTargetVp');
  if (restoredDraft?.targetVp && vpInput) {
    vpInput.value = restoredDraft.targetVp;
    vpInput._userCustomized = !!restoredDraft.targetVpCustomized;
  } else if (editGame?.targetVp && vpInput) {
    vpInput.value = editGame.targetVp;
    vpInput._userCustomized = true;
  }
  updateTargetVp(false);

  // Inicializar sección opcional de registro de tiradas con el mismo widget visual del Asistente de Mesa
  const liveDiceSnap = !editGame ? getTabletopDiceSessionSnapshot() : null;
  const initialDiceLog = editGame?.diceLog || liveDiceSnap || null;
  let ngDiceMode = initialDiceLog?.mode || 'manual';
  let ngDiceCkEvents = initialDiceLog?.ckEvents ? { ...initialDiceLog.ckEvents } : null;
  const diceDetailsEl = document.getElementById('ngDiceDetails');
  const attachWrapEl = document.getElementById('ngDiceAttachWrap');
  const attachCbEl = document.getElementById('ngAttachDiceSession');
  const attachLblEl = document.getElementById('ngAttachDiceLabel');
  if (liveDiceSnap && attachWrapEl && attachCbEl && attachLblEl) {
    attachWrapEl.style.display = 'block';
    attachCbEl.checked = true;
    attachLblEl.textContent = t('ngAttachDiceSession', { n: liveDiceSnap.total });
  }
  if (initialDiceLog && initialDiceLog.total > 0 && diceDetailsEl) {
    diceDetailsEl.open = true;
  }
  const syncNgDiceSummary = (totOverride = null) => {
    const total = typeof totOverride === 'number' ? totOverride : (ngDiceWidget ? ngDiceWidget.getTotal() : 0);
    const attached = !attachCbEl || !attachWrapEl || attachWrapEl.style.display === 'none' || attachCbEl.checked;
    const metaEl = document.getElementById('ngDiceSummaryMeta');
    if (metaEl) metaEl.textContent = (attached && total > 0) ? t('ttTotalRolls', { n: total }) : '';
  };
  const ngDiceWidget = mountDiceEditorWidget(document.getElementById('ngDiceWidgetHost'), {
    initialCounts: initialDiceLog?.counts || null,
    onChange: (_counts, total) => {
      if (total > 0 && attachCbEl && attachWrapEl && attachWrapEl.style.display !== 'none') {
        attachCbEl.checked = true;
      }
      if (total === 0) ngDiceCkEvents = null;
      syncNgDiceSummary(total);
    }
  });
  syncNgDiceSummary();
  attachCbEl?.addEventListener('change', () => syncNgDiceSummary());

  // Inicializar notas breves y etiquetas rápidas de 1 toque (opcional)
  const ngNoteDetailsEl = document.getElementById('ngNoteDetails');
  const ngNoteTextarea = document.getElementById('ngMatchNote');
  const ngNoteCounterEl = document.getElementById('ngNoteCounter');
  const ngNoteSummaryMetaEl = document.getElementById('ngNoteSummaryMeta');
  const selectedMatchTags = new Set(
    Array.isArray(restoredDraft?.tags)
      ? restoredDraft.tags
      : (Array.isArray(editGame?.tags) ? editGame.tags : [])
  );
  const initialNoteText = restoredDraft?.note !== undefined
    ? String(restoredDraft.note || '')
    : (editGame?.note ? String(editGame.note) : '');
  if (ngNoteTextarea) ngNoteTextarea.value = initialNoteText;
  const syncNoteMetaUi = () => {
    const noteVal = (ngNoteTextarea?.value || '').trim();
    if (ngNoteCounterEl) ngNoteCounterEl.textContent = `${(ngNoteTextarea?.value || '').length}/280`;
    if (ngNoteSummaryMetaEl) {
      const parts = [];
      if (selectedMatchTags.size > 0) parts.push(t('ngNoteSummaryCount', { n: selectedMatchTags.size }));
      if (noteVal) parts.push(t('ngNoteHasText'));
      ngNoteSummaryMetaEl.textContent = parts.join(' · ');
    }
    document.querySelectorAll('#ngTagsPicker button[data-match-tag]').forEach(btn => {
      const active = selectedMatchTags.has(btn.dataset.matchTag);
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  };
  document.querySelectorAll('#ngTagsPicker button[data-match-tag]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.matchTag;
      if (selectedMatchTags.has(id)) selectedMatchTags.delete(id);
      else if (selectedMatchTags.size < 6) selectedMatchTags.add(id);
      syncNoteMetaUi();
    });
  });
  ngNoteTextarea?.addEventListener('input', syncNoteMetaUi);
  syncNoteMetaUi();
  if ((initialNoteText.trim() || selectedMatchTags.size > 0) && ngNoteDetailsEl) {
    ngNoteDetailsEl.open = true;
  }

  if (editGame) {
    document.getElementById('btnCancelEdit')?.addEventListener('click', () => {
      appState.editingGameId = null;
      renderNewGameView();
    });
  }

  const pickerEl = document.getElementById('ngPlayerPicker');
  function renderPicker(selectedIds) {
    pickerEl.innerHTML = appState.players.map(p => `<label class="checkbox-row"><input type="checkbox" value="${escapeHtml(p.id)}" ${selectedIds.includes(p.id) ? 'checked' : ''}>${renderPlayerAvatarHtml(p, { size: 'sm' })}${escapeHtml(p.name)}</label>`).join('');
    pickerEl.querySelectorAll('input').forEach(cb => cb.addEventListener('change', () => {
      syncNewGameRulesVisibility();
      renderStatsTable();
    }));
  }

  function syncNewGameRulesVisibility({ autoFishermen = false } = {}) {
    const boardId = document.getElementById('ngBoard')?.value || '';
    const exp = document.getElementById('ngExpansion')?.value || '';
    const tpl = boardId ? BOARD_TEMPLATES[boardId] : null;
    const isEP = (exp === 'Exploradores y Piratas') || !!(tpl && tpl.explorersPirates);
    const is56p = (tpl && tpl.playerCount === '6') || getSelectedIds().length >= 5;
    const rulesMap = [
      ['ngOptPortCaptainRow', 'ngOptPortCaptain', !isEP],
      ['ngOptBotaViejaRow', 'ngOptBotaVieja', !isEP],
      ['ngOptEventCardsRow', 'ngOptEventCards', !isEP],
      ['ngOptCatanForTwoRow', 'ngOptCatanForTwo', !isEP && !is56p]
    ];
    rulesMap.forEach(([rowId, cbId, show]) => {
      const row = document.getElementById(rowId);
      const cb = document.getElementById(cbId);
      if (row) row.style.display = show ? '' : 'none';
      if (cb && !show && cb.checked) cb.checked = false;
    });
    if (autoFishermen && tpl && tpl.autoFishermen && !editGame) {
      const bvCb = document.getElementById('ngOptBotaVieja');
      if (bvCb) bvCb.checked = true;
    }
  }

  function getSelectedIds() { return [...pickerEl.querySelectorAll('input:checked')].map(cb => cb.value); }

  const tabletopPlayers = appState.pendingTabletopPlayers;
  appState.pendingTabletopPlayers = null;
  const initialSelectedIds = restoredDraft?.selectedPlayerIds
    ? restoredDraft.selectedPlayerIds.filter(id => appState.players.some(p => p.id === id))
    : (editGame
      ? editGame.entries.map(e => e.playerId)
      : (rematch
        ? (rematch.playerIds || []).filter(id => appState.players.some(p => p.id === id))
        : (Array.isArray(tabletopPlayers) ? tabletopPlayers.filter(id => appState.players.some(p => p.id === id)) : [])));
  renderPicker(initialSelectedIds);
  syncNewGameRulesVisibility({ autoFishermen: false });

  const ngTimerWidget = !editGame
    ? mountTurnTimerWidget(document.getElementById('ngTimerHost'), {
      getFallbackPlayers: () => getSelectedIds().map(id => appState.players.find(p => p.id === id)).filter(Boolean)
    })
    : null;

  // Jugador rápido inline sin salir del formulario ni perder el borrador
  const quickBar = document.getElementById('quickPlayerBar');
  const quickNameEl = document.getElementById('quickPlayerName');
  const quickColorEl = document.getElementById('quickPlayerColor');
  document.getElementById('btnToggleQuickPlayer')?.addEventListener('click', () => {
    if (!quickBar) return;
    const open = quickBar.style.display === 'none';
    quickBar.style.display = open ? 'flex' : 'none';
    if (open) quickNameEl?.focus();
  });
  document.getElementById('btnCancelQuickPlayer')?.addEventListener('click', () => {
    if (quickBar) quickBar.style.display = 'none';
    if (quickNameEl) quickNameEl.value = '';
  });
  const submitQuickPlayer = async () => {
    const name = (quickNameEl?.value || '').trim();
    if (!name) return;
    if (appState.players.some(p => p.name.toLowerCase() === name.toLowerCase())) {
      showInlineMessage('newGameMsg', t('dupPlayerNameMsg', { name }));
      return;
    }
    const color = quickColorEl?.value || '';
    const newP = { id: uid(), name, color };
    const nextPlayers = [...appState.players, newP];
    const quickSaveBtn = document.getElementById('btnSaveQuickPlayer');
    if (quickSaveBtn) quickSaveBtn.disabled = true;
    const ok = await saveKey('catan_players', nextPlayers);
    if (quickSaveBtn) quickSaveBtn.disabled = false;
    if (!ok) return;
    appState.players = nextPlayers;
    const nextSelected = [...getSelectedIds(), newP.id];
    renderPicker(nextSelected);
    if (quickNameEl) quickNameEl.value = '';
    if (quickBar) quickBar.style.display = 'none';
    syncNewGameRulesVisibility();
    renderStatsTable();
  };
  document.getElementById('btnSaveQuickPlayer')?.addEventListener('click', submitQuickPlayer);
  quickNameEl?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); submitQuickPlayer(); }
  });

  document.getElementById('ngLayoutModeSeg')?.querySelectorAll('button[data-lmode]').forEach(btn => {
    btn.addEventListener('click', () => {
      appState.newGameLayoutMode = btn.dataset.lmode === 'cards' ? 'cards' : 'table';
      document.querySelectorAll('#ngLayoutModeSeg button[data-lmode]').forEach(b => {
        b.classList.toggle('active', b === btn);
      });
      renderStatsTable();
    });
  });

  document.getElementById('ngCaptureModeSeg')?.querySelectorAll('button[data-qmode]').forEach(btn => {
    btn.addEventListener('click', () => {
      appState.newGameQuickMode = btn.dataset.qmode === 'quick';
      document.querySelectorAll('#ngCaptureModeSeg button[data-qmode]').forEach(b => {
        b.classList.toggle('active', b === btn);
      });
      renderStatsTable();
    });
  });

  document.getElementById('ngGroup').addEventListener('change', (e) => {
    const g = appState.groups.find(g => g.id === e.target.value);
    renderPicker(g ? g.playerIds : []);
    syncNewGameRulesVisibility();
    renderStatsTable();
  });

  document.getElementById('ngBoard').addEventListener('change', (e) => {
    const boardId = e.target.value;
    const expSel = document.getElementById('ngExpansion');
    if (boardId && expSel && !isBoardCompatibleWithExpansion(boardId, expSel.value)) {
      syncExpansionOptions(boardId);
    }
    syncNewGameRulesVisibility({ autoFishermen: true });
    updateTargetVp();
    renderStatsTable();
  });

  document.getElementById('ngExpansion').addEventListener('change', (e) => {
    syncBoardOptionsForExpansion(e.target.value);
    syncNewGameRulesVisibility({ autoFishermen: true });
    updateTargetVp();
    renderStatsTable();
  });

  document.getElementById('ngTargetVp').addEventListener('input', (e) => {
    e.target._userCustomized = true;
    recalcPoints();
  });

  document.getElementById('ngOptPortCaptain').addEventListener('change', () => {
    updateTargetVp();
    renderStatsTable();
  });

  document.getElementById('ngOptEntreAmigos').addEventListener('change', () => {
    updateTargetVp();
    renderStatsTable();
  });

  document.getElementById('ngOptBotaVieja')?.addEventListener('change', () => {
    updateTargetVp();
    renderStatsTable();
  });

  function captureCurrentTableDraft() {
    const tableEl = document.getElementById('ngStatsTable');
    if (!tableEl) return;
    tableEl.querySelectorAll('[data-player-row]').forEach(row => {
      const pid = row.dataset.playerRow;
      if (!pid) return;
      draftByPlayerId[pid] = readNewGameRowDraft(row, draftByPlayerId[pid] || {});
    });
  }

  _captureActiveNewGameDraftFn = () => {
    const dateEl = document.getElementById('ngDate');
    if (!dateEl) return null;
    captureCurrentTableDraft();
    const rowsCopy = {};
    Object.entries(draftByPlayerId).forEach(([pid, rowData]) => {
      rowsCopy[pid] = { ...rowData };
    });
    const vpEl = document.getElementById('ngTargetVp');
    return {
      editingGameId: appState.editingGameId || null,
      date: dateEl.value,
      expansion: document.getElementById('ngExpansion')?.value || '',
      boardId: document.getElementById('ngBoard')?.value || '',
      seed: document.getElementById('ngSeed')?.value || '',
      groupId: document.getElementById('ngGroup')?.value || '',
      targetVp: vpEl?.value || '',
      targetVpCustomized: !!vpEl?._userCustomized,
      selectedPlayerIds: getSelectedIds(),
      manualWinnerId,
      opts: {
        portCaptain: !!document.getElementById('ngOptPortCaptain')?.checked,
        entreAmigos: !!document.getElementById('ngOptEntreAmigos')?.checked,
        botaVieja: !!document.getElementById('ngOptBotaVieja')?.checked,
        eventCards: !!document.getElementById('ngOptEventCards')?.checked,
        catanForTwo: !!document.getElementById('ngOptCatanForTwo')?.checked,
        helpersOfCatan: !!document.getElementById('ngOptHelpers')?.checked
      },
      note: document.getElementById('ngMatchNote')?.value || '',
      tags: [...selectedMatchTags],
      rows: rowsCopy
    };
  };

  const tableHostEl = document.getElementById('ngStatsTable');
  if (!el._stepperBound) {
    el._stepperBound = true;
    el.addEventListener('click', (ev) => {
      const stepBtn = ev.target && ev.target.closest ? ev.target.closest('.num-step-btn[data-step-delta]') : null;
      if (!stepBtn) return;
      const stepper = stepBtn.closest('.num-stepper');
      const input = stepper ? stepper.querySelector('input[type="number"]') : null;
      if (!input || input.disabled) return;
      const delta = parseInt(stepBtn.dataset.stepDelta, 10) || 0;
      const min = input.min !== '' ? parseInt(input.min, 10) : -Infinity;
      const max = input.max !== '' ? parseInt(input.max, 10) : Infinity;
      const cur = parseInt(input.value, 10);
      const base = Number.isFinite(cur) ? cur : (Number.isFinite(min) ? min : 0);
      const next = Math.max(min, Math.min(max, base + delta));
      if (String(next) !== String(input.value)) {
        input.value = String(next);
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
  }
  tableHostEl.addEventListener('focusin', (ev) => {
    if (ev.target && ev.target.tagName === 'INPUT' && ev.target.type === 'number' && typeof ev.target.select === 'function') {
      ev.target.select();
    }
  });
  tableHostEl.addEventListener('change', (ev) => {
    noWinnerConfirmed = false;
    if (ev.target && ev.target.classList) {
      if (ev.target.classList.contains('ng-piececolor')) {
        syncPieceColorUi();
      } else if (ev.target.classList.contains('ng-winner')) {
        const row = ev.target.closest('[data-player-row]');
        const pid = row ? row.dataset.playerRow : null;
        if (ev.target.checked) {
          tableHostEl.querySelectorAll('.ng-winner').forEach(other => {
            if (other !== ev.target) other.checked = false;
          });
          manualWinnerId = pid;
        } else if (manualWinnerId === pid) {
          manualWinnerId = null;
        }
      }
    }
    recalcPoints();
  });
  tableHostEl.addEventListener('input', () => {
    noWinnerConfirmed = false;
    recalcPoints();
  });

  let lastStructureDefaults = null;

  function renderStatsTable() {
    captureCurrentTableDraft();
    const ids = getSelectedIds();
    const tableEl = document.getElementById('ngStatsTable');
    if (ngTimerWidget) ngTimerWidget.refreshRoster();
    if (ids.length === 0) { tableEl.innerHTML = `<div class="empty-state">${escapeHtml(t('selectPlayersHint'))}</div>`; return; }

    const exp = document.getElementById('ngExpansion').value;
    const quickMode = !!appState.newGameQuickMode;

    syncNewGameRulesVisibility();

    const boardId = document.getElementById('ngBoard')?.value;
    const sc = getScenarioScoringContext(boardId, exp);
    const {
      tpl, isCyC, isNav, isEP, isOceania,
      hasSpecialScenarioVp, allowNegativeExtraVp,
      defaultSettlements, defaultCities,
      noCampeador, noLongestRoad, noLargestArmy,
      epMissionCount, maxEpMissionVp, maxEpMissionBonuses
    } = sc;
    if (lastStructureDefaults && (lastStructureDefaults.settlements !== defaultSettlements || lastStructureDefaults.cities !== defaultCities)) {
      ids.forEach(pid => {
        const d = draftByPlayerId[pid];
        if (d && d.settlements === lastStructureDefaults.settlements && d.cities === lastStructureDefaults.cities) {
          d.settlements = defaultSettlements;
          d.cities = defaultCities;
        }
      });
    }
    lastStructureDefaults = { settlements: defaultSettlements, cities: defaultCities };
    const foreignIslandVp = getForeignIslandVp(boardId);
    const anyHasExtraVp = ids.some(id => ((draftByPlayerId[id]?.extraVp ?? editGame?.entries?.find(e => e.playerId === id)?.extraVp) || 0) !== 0);
    const anyHasNegExtraVp = ids.some(id => ((draftByPlayerId[id]?.extraVp ?? editGame?.entries?.find(e => e.playerId === id)?.extraVp) || 0) < 0);
    const showExtraVp = Boolean(hasSpecialScenarioVp || anyHasExtraVp);
    const extraVpMin = (allowNegativeExtraVp || anyHasNegExtraVp) ? -2 : 0;
    const extraVpLabel = extraVpMin < 0 ? t('colExtraVp') : t('colExtraVpPos');
    const extraVpTitle = extraVpMin < 0 ? t('colExtraVpTitle') : t('colExtraVpPosTitle');
    const hasEpMissions = Boolean(isEP && epMissionCount > 0);

    const is56p = ids.length >= 5 || (boardId && (boardId.includes('6') || boardId.includes('5') || tpl?.playerCount === '6'));
    const maxKnights = is56p ? 20 : 14;
    const maxMonopolies = is56p ? 3 : 2;
    const maxInventions = is56p ? 3 : 2;
    const maxRoads = is56p ? 3 : 2;
    const maxVpDev = 5;
    const maxDevCards = is56p ? 34 : 25;

    const usePC = !isEP && document.getElementById('ngOptPortCaptain').checked;
    const useEA = document.getElementById('ngOptEntreAmigos').checked;
    const useBV = !isEP && (document.getElementById('ngOptBotaVieja')?.checked || false);

    const usedPreselectedColors = new Set();

    const COLUMNS = [
      { key: 'player', label: t('colPlayer'), type: 'readonly',
        renderTh: () => `<th>${escapeHtml(t('colPlayer'))}</th>`,
        renderTd: (p, id, eData) => `<td>${renderPlayerAvatarHtml(p, { size: 'sm' })}${escapeHtml(p.name)}</td>`
      },
      { key: 'pieceColor', label: t('colColor'), type: 'readonly', title: t('habitualColorLabel'),
        renderTh: (col) => `<th title="${escapeHtml(col.title)}">${col.label}</th>`,
        renderTd: (p, id, eData) => {
          let chosen = '';
          if (eData && eData.pieceColor !== undefined) {
            chosen = eData.pieceColor || '';
          } else {
            const pref = getPieceColorMeta(p.color)?.id || '';
            if (pref && !usedPreselectedColors.has(pref)) {
              chosen = pref;
              usedPreselectedColors.add(pref);
            }
          }
          const chosenMeta = getPieceColorMeta(chosen);
          const dotClass = chosenMeta ? 'color-dot piece-color-dot' : 'color-dot piece-color-dot piece-color-dot--empty';
          const dotStyle = chosenMeta ? ` style="background:${chosenMeta.hex}"` : '';
          const optsHtml = `<option value="">${escapeHtml(t('noColorOpt'))}</option>` + CATAN_PIECE_COLORS.map(c =>
            `<option value="${c.id}" ${c.id === chosen ? 'selected' : ''}>${escapeHtml(tColor(c))}</option>`
          ).join('');
          return `<td><div class="piece-color-cell"><span class="${dotClass}"${dotStyle}></span><select class="ng-piececolor" aria-label="${escapeHtml(p.name)}">${optsHtml}</select></div></td>`;
        }
      },
      { key: 'settlements', label: t('colSettlements'), type: 'number', def: defaultSettlements, min: 0, max: 5 },
      { key: 'cities', label: (typeof isEP !== 'undefined' && isEP) ? t('colHarborSett') : (isCyC ? t('colCitiesNoMet') : t('colCities')), type: 'number', def: defaultCities, min: 0, max: 4 },
      { key: 'missionVp', label: t('colMissionVp'), type: 'number', def: 0, min: 0, max: typeof maxEpMissionVp !== 'undefined' ? maxEpMissionVp : 9, when: () => typeof hasEpMissions !== 'undefined' ? hasEpMissions : (typeof isEP !== 'undefined' && isEP), inputClass: 'ng-missionvp', inputStyle: 'text-align:center;' },
      { key: 'missionBonuses', label: t('colMissionBonuses'), type: 'number', def: 0, min: 0, max: typeof maxEpMissionBonuses !== 'undefined' ? maxEpMissionBonuses : 3, when: () => typeof hasEpMissions !== 'undefined' ? hasEpMissions : (typeof isEP !== 'undefined' && isEP), inputClass: 'ng-missionbonuses', inputStyle: 'text-align:center;' },
      { key: 'metropolis', label: t('colMetropolis'), type: 'number', def: 0, min: 0, max: 3, when: () => isCyC },
      { key: 'campeador', label: t('colCampeador'), type: 'number', def: 0, min: 0, when: () => isCyC && !(typeof noCampeador !== 'undefined' && noCampeador),
        valueGetter: (eData) => {
          if (!eData || eData.campeador === undefined || eData.campeador === null) return 0;
          return typeof eData.campeador === 'number' ? eData.campeador : (eData.campeador ? 1 : 0);
        }
      },
      { key: 'foreignIslands', label: t('colForeignIslands'), type: 'number', def: 0, min: 0, when: () => isNav && !isOceania && (typeof foreignIslandVp === 'undefined' || foreignIslandVp > 0), inputClass: 'ng-foreign-islands' },
      { key: 'entreAmigos', label: t('colEntreAmigos'), type: 'number', def: 0, min: 0, className: 'col-entreamigos', when: () => useEA, inputClass: 'ng-entreamigos' },
      { key: 'botaVieja', label: t('colBoot'), type: 'checkbox', def: false, className: 'col-botavieja', when: () => useBV, tdStyle: 'text-align:center;', inputClass: 'ng-botavieja' },
      { key: 'merchant', label: t('colMerchants'), type: 'checkbox', def: false, when: () => isCyC, tdStyle: 'text-align:center', inputClass: 'ng-merchant' },
      { key: 'imprenta', label: t('colImprenta'), type: 'checkbox', def: false, when: () => isCyC, tdStyle: 'text-align:center', inputClass: 'ng-imprenta' },
      { key: 'constitucion', label: t('colConstitucion'), type: 'checkbox', def: false, when: () => isCyC, tdStyle: 'text-align:center', inputClass: 'ng-constitucion' },
      { key: 'knights', label: t('colKnights'), type: 'number', def: 0, min: 0, max: maxKnights, when: () => !isCyC && !(typeof isEP !== 'undefined' && isEP), inputClass: 'ng-knights', inputStyle: 'text-align:center;' },
      { key: 'monopolies', label: t('colMonopolies'), type: 'number', def: 0, min: 0, max: maxMonopolies, when: () => !isCyC && !(typeof isEP !== 'undefined' && isEP) && (typeof quickMode === 'undefined' || !quickMode), inputStyle: 'text-align:center;' },
      { key: 'inventions', label: t('colInventions'), type: 'number', def: 0, min: 0, max: maxInventions, when: () => !isCyC && !(typeof isEP !== 'undefined' && isEP) && (typeof quickMode === 'undefined' || !quickMode), inputStyle: 'text-align:center;' },
      { key: 'roadCards', label: t('colRoadCards'), type: 'number', def: 0, min: 0, max: maxRoads, when: () => !isCyC && !(typeof isEP !== 'undefined' && isEP) && (typeof quickMode === 'undefined' || !quickMode), inputClass: 'ng-roadcards', inputStyle: 'text-align:center;' },
      { key: 'vpDev', label: t('colVpDev'), type: 'number', def: 0, min: 0, max: maxVpDev, when: () => !isCyC && !(typeof isEP !== 'undefined' && isEP), inputClass: 'ng-vpdev', inputStyle: 'text-align:center;' },
      { key: 'devCards', label: t('colDevTotal'), type: 'readonly', when: () => !isCyC && !(typeof isEP !== 'undefined' && isEP) && (typeof quickMode === 'undefined' || !quickMode),
        renderTh: (col) => `<th class="cell-center">${col.label}</th>`,
        renderTd: (p, id, eData) => {
          const tot = eData ? ((eData.knights || 0) + (eData.monopolies || 0) + (eData.inventions || 0) + (eData.roadCards || 0) + (eData.vpDev || 0) || (eData.devCards || 0)) : 0;
          return `<td class="cell-center"><span class="ng-devcards-val">${tot}</span><input type="hidden" class="ng-devcards" value="${tot}"></td>`;
        }
      },
      { key: 'longestRoad', label: t('colLongestRoad'), type: 'checkbox', def: false, when: () => !(typeof isEP !== 'undefined' && isEP) && !(typeof noLongestRoad !== 'undefined' && noLongestRoad), inputClass: 'ng-longestroad', tdStyle: 'text-align:center' },
      { key: 'largestArmy', label: t('colLargestArmy'), type: 'checkbox', def: false, when: () => !isCyC && !(typeof isEP !== 'undefined' && isEP) && !(typeof noLargestArmy !== 'undefined' && noLargestArmy), inputClass: 'ng-largestarmy', tdStyle: 'text-align:center' },
      { key: 'portCaptain', label: t('colPortCaptain'), type: 'checkbox', def: false, className: 'col-portcaptain', when: () => usePC, tdStyle: 'text-align:center;', inputClass: 'ng-portcaptain' },
      { key: 'extraVp', label: typeof extraVpLabel !== 'undefined' ? extraVpLabel : t('colExtraVp'), type: 'number', def: 0, min: typeof extraVpMin !== 'undefined' ? extraVpMin : 0, max: 15, title: typeof extraVpTitle !== 'undefined' ? extraVpTitle : t('colExtraVpTitle'), when: () => typeof showExtraVp !== 'undefined' ? showExtraVp : false, inputClass: 'ng-extravp', inputStyle: 'text-align:center;' },
      { key: 'points', label: t('colPoints'), type: 'readonly',
        renderTh: (col) => `<th class="cell-center">${col.label}</th>`,
        renderTd: (p, id, eData) => {
          const pts = eData ? (eData.points || 0) : 0;
          return `<td class="cell-center-bold"><span class="ng-points-badge">${pts}</span><input type="hidden" class="ng-points" value="${pts}"></td>`;
        }
      },
      { key: 'goalPct', label: t('colGoalPctShort'), type: 'readonly',
        renderTh: (col) => `<th class="cell-center">${col.label}</th>`,
        renderTd: () => `<td class="cell-center-bold ng-goal-pct">0%</td>`
      },
      { key: 'winner', label: t('colWinner'), type: 'checkbox', def: false, tdStyle: 'text-align:center' }
    ];

    const activeColumns = COLUMNS.filter(c => !c.when || c.when());

    const layoutMode = getEffectiveNewGameLayout();
    const decLbl = escapeHtml(t('stepDecAria'));
    const incLbl = escapeHtml(t('stepIncAria'));

    if (layoutMode === 'cards') {
      const cardsHtml = ids.map(id => {
        const p = appState.players.find(pl => pl.id === id);
        const eData = draftByPlayerId[id] || (editGame ? editGame.entries.find(e => e.playerId === id) : null);

        let chosen = '';
        if (eData && eData.pieceColor !== undefined) {
          chosen = eData.pieceColor || '';
        } else {
          const pref = getPieceColorMeta(p.color)?.id || '';
          if (pref && !usedPreselectedColors.has(pref)) {
            chosen = pref;
            usedPreselectedColors.add(pref);
          }
        }
        const chosenMeta = getPieceColorMeta(chosen);
        const dotClass = chosenMeta ? 'color-dot piece-color-dot' : 'color-dot piece-color-dot piece-color-dot--empty';
        const dotStyle = chosenMeta ? ` style="background:${chosenMeta.hex}"` : '';
        const colorOptsHtml = `<option value="">${escapeHtml(t('noColorOpt'))}</option>` + CATAN_PIECE_COLORS.map(c =>
          `<option value="${c.id}" ${c.id === chosen ? 'selected' : ''}>${escapeHtml(tColor(c))}</option>`
        ).join('');
        const pts = eData ? (eData.points || 0) : 0;
        const isWin = !!(eData && eData.winner);

        const numFieldsHtml = [];
        const checkFieldsHtml = [];
        activeColumns.forEach(col => {
          if (col.key === 'player' || col.key === 'pieceColor' || col.key === 'points' || col.key === 'goalPct' || col.key === 'winner') return;
          if (col.key === 'devCards') {
            const tot = eData ? ((eData.knights || 0) + (eData.monopolies || 0) + (eData.inventions || 0) + (eData.roadCards || 0) + (eData.vpDev || 0) || (eData.devCards || 0)) : 0;
            numFieldsHtml.push(`<div class="ng-card-field ng-card-field--ro"><span class="ng-card-field-label">${col.label}</span><span class="ng-devcards-val ng-card-ro-val">${tot}</span><input type="hidden" class="ng-devcards" value="${tot}"></div>`);
            return;
          }
          const val = col.valueGetter ? col.valueGetter(eData) : (eData && eData[col.key] !== undefined && eData[col.key] !== null ? eData[col.key] : col.def);
          const inputClass = col.inputClass || `ng-${col.key.toLowerCase()}`;
          const titleAttr = col.title ? ` title="${escapeHtml(col.title)}"` : '';
          if (col.type === 'number') {
            const maxAttr = col.max !== undefined ? ` max="${col.max}"` : '';
            numFieldsHtml.push(`<div class="ng-card-field"${titleAttr}><span class="ng-card-field-label">${col.label}</span><span class="num-stepper"><button type="button" class="num-step-btn" data-step-delta="-1" aria-label="${decLbl}" title="${decLbl}">▼</button><input type="number" inputmode="numeric" min="${col.min || 0}"${maxAttr} class="${inputClass}" value="${val}"${titleAttr}><button type="button" class="num-step-btn" data-step-delta="1" aria-label="${incLbl}" title="${incLbl}">▲</button></span></div>`);
          } else if (col.type === 'checkbox') {
            checkFieldsHtml.push(`<label class="ng-card-check"${titleAttr}><input type="checkbox" class="${inputClass}" ${val ? 'checked' : ''}><span>${col.label}</span></label>`);
          }
        });

        return `<div class="ng-player-card" data-player-row="${escapeHtml(id)}">
          <div class="ng-card-head">
            <div class="ng-card-player">
              ${renderPlayerAvatarHtml(p, { size: 'sm' })}
              <strong>${escapeHtml(p.name)}</strong>
            </div>
            <div class="ng-card-score">
              <span class="ng-points-badge">${pts}</span>
              <input type="hidden" class="ng-points" value="${pts}">
              <span class="ng-goal-pct">0%</span>
              <label class="ng-card-winner" title="${escapeHtml(t('colWinner'))}">
                <input type="checkbox" class="ng-winner" ${isWin ? 'checked' : ''}>
                <span>🏆</span>
              </label>
            </div>
          </div>
          <div class="ng-card-color-row">
            <span class="ng-card-field-label">${escapeHtml(t('colColor'))}</span>
            <div class="piece-color-cell"><span class="${dotClass}"${dotStyle}></span><select class="ng-piececolor" aria-label="${escapeHtml(p.name)}">${colorOptsHtml}</select></div>
          </div>
          <div class="ng-card-fields">${numFieldsHtml.join('')}</div>
          ${checkFieldsHtml.length ? `<div class="ng-card-checks">${checkFieldsHtml.join('')}</div>` : ''}
        </div>`;
      }).join('');
      tableEl.innerHTML = `<div class="ng-cards-grid">${cardsHtml}</div>`;
    } else {
      const theadHtml = '<tr>' + activeColumns.map(col => {
        if (col.renderTh) return col.renderTh(col);
        const isCentered = col.type === 'checkbox' || col.tdStyle?.includes('center');
        const alignClass = isCentered ? ' text-center' : '';
        const classAttr = col.className ? ` class="${col.className}${alignClass}"` : (alignClass ? ` class="${alignClass.trim()}"` : '');
        const centerStyle = isCentered ? 'text-align:center;' : '';
        const combinedStyle = [col.style, centerStyle].filter(Boolean).join(' ');
        const styleAttr = combinedStyle ? ` style="${combinedStyle}"` : '';
        const titleAttr = col.title ? ` title="${escapeHtml(col.title)}"` : '';
        return `<th${classAttr}${styleAttr}${titleAttr}>${col.label}</th>`;
      }).join('') + '</tr>';

      const rowsHtml = ids.map(id => {
        const p = appState.players.find(pl => pl.id === id);
        const eData = draftByPlayerId[id] || (editGame ? editGame.entries.find(e => e.playerId === id) : null);

        let rowStr = `<tr data-player-row="${escapeHtml(id)}">`;
        activeColumns.forEach(col => {
          if (col.renderTd) {
            rowStr += col.renderTd(p, id, eData);
            return;
          }
          const val = col.valueGetter ? col.valueGetter(eData) : (eData && eData[col.key] !== undefined && eData[col.key] !== null ? eData[col.key] : col.def);
          const inputClass = col.inputClass || `ng-${col.key.toLowerCase()}`;
          const isCentered = col.type === 'checkbox' || col.tdStyle?.includes('center');
          const alignClass = isCentered ? ' text-center' : '';
          const combinedClass = [col.className, alignClass.trim()].filter(Boolean).join(' ');
          const classAttr = combinedClass ? ` class="${combinedClass}"` : '';
          const combinedStyle = [col.style, col.tdStyle].filter(Boolean).join('; ');
          const tdStyle = combinedStyle ? ` style="${combinedStyle}"` : '';
          const inStyle = col.inputStyle ? ` style="${col.inputStyle}"` : '';
          const titleAttr = col.title ? ` title="${col.title}"` : '';

          if (col.type === 'number') {
            const maxAttr = col.max !== undefined ? ` max="${col.max}"` : '';
            rowStr += `<td${classAttr}${tdStyle}><span class="num-stepper"><button type="button" class="num-step-btn" data-step-delta="-1" aria-label="${decLbl}" title="${decLbl}">▼</button><input type="number" inputmode="numeric" min="${col.min || 0}"${maxAttr} class="${inputClass}" value="${val}"${titleAttr}${inStyle}><button type="button" class="num-step-btn" data-step-delta="1" aria-label="${incLbl}" title="${incLbl}">▲</button></span></td>`;
          } else if (col.type === 'checkbox') {
            rowStr += `<td${classAttr}${tdStyle}><input type="checkbox" class="${inputClass}" ${val ? 'checked' : ''}${titleAttr}${inStyle}></td>`;
          }
        });
        rowStr += '</tr>';
        return rowStr;
      }).join('');

      tableEl.innerHTML = `<div class="stats-table-wrap"><table class="data-table">
        <thead>${theadHtml}</thead>
        <tbody>${rowsHtml}</tbody>
      </table></div>`;
    }

    const clampInt = (v, min, max) => {
      const n = parseInt(v, 10);
      if (!Number.isFinite(n)) return min;
      return Math.max(min, Math.min(max, n));
    };

    const syncDynamicStructureMaxes = () => {
      const rows = [...tableEl.querySelectorAll('[data-player-row]')];
      // Tope global de 3 metrópolis por partida y 4 piezas de ciudad (ciudades + metrópolis) por jugador en CyC
      if (isCyC) {
        const metInputs = rows.map(r => r.querySelector('.ng-metropolis')).filter(Boolean);
        const totalMet = metInputs.reduce((acc, el) => acc + (parseInt(el.value, 10) || 0), 0);
        rows.forEach(r => {
          const cEl = r.querySelector('.ng-cities');
          const mEl = r.querySelector('.ng-metropolis');
          const curM = mEl ? (parseInt(mEl.value, 10) || 0) : 0;
          const otherM = totalMet - curM;
          if (cEl) cEl.max = String(Math.max(0, 4 - curM));
          if (mEl) mEl.max = String(Math.min(3, Math.max(0, 3 - otherM)));
        });
      }
      // Tope global de 5 cartas PV de desarrollo por partida
      if (!isCyC && !isEP) {
        const vpInputs = rows.map(r => r.querySelector('.ng-vpdev')).filter(Boolean);
        const totalVpDev = vpInputs.reduce((acc, el) => acc + (parseInt(el.value, 10) || 0), 0);
        vpInputs.forEach(el => {
          const cur = parseInt(el.value, 10) || 0;
          el.max = String(Math.min(maxVpDev, Math.max(0, maxVpDev - (totalVpDev - cur))));
        });
      }
      // Tope global de bonos de misión en E&P (= número de misiones activas del escenario)
      if (hasEpMissions) {
        const mbInputs = rows.map(r => r.querySelector('.ng-missionbonuses')).filter(Boolean);
        const totalMb = mbInputs.reduce((acc, el) => acc + (parseInt(el.value, 10) || 0), 0);
        mbInputs.forEach(el => {
          const cur = parseInt(el.value, 10) || 0;
          el.max = String(Math.min(maxEpMissionBonuses, Math.max(0, maxEpMissionBonuses - (totalMb - cur))));
        });
      }
    };

    // Clamping estricto de poblados (0..5)
    tableEl.querySelectorAll('.ng-settlements').forEach(input => {
      input.addEventListener('input', (e) => {
        if (e.target.value === '') return;
        const clamped = clampInt(e.target.value, 0, 5);
        if (String(clamped) !== String(e.target.value)) e.target.value = String(clamped);
      });
    });

    // Auto-reduce poblados al aumentar ciudades en TODOS los escenarios (incluido CyC y E&P) + tope físico 4 piezas de ciudad
    tableEl.querySelectorAll('.ng-cities').forEach(input => {
      input._prevVal = clampInt(input.value, 0, 4);
      input.addEventListener('input', (e) => {
        if (e.target.value === '') return;
        const row = e.target.closest('[data-player-row]');
        const curMet = (isCyC && row) ? (parseInt(row.querySelector('.ng-metropolis')?.value, 10) || 0) : 0;
        const maxAllowedCities = isCyC ? Math.max(0, 4 - curMet) : 4;
        const newCities = clampInt(e.target.value, 0, maxAllowedCities);
        if (String(newCities) !== String(e.target.value)) e.target.value = String(newCities);
        const oldCities = e.target._prevVal !== undefined ? e.target._prevVal : newCities;
        if (newCities > oldCities && row) {
          const diff = newCities - oldCities;
          const settInput = row.querySelector('.ng-settlements');
          if (settInput) {
            const curSett = parseInt(settInput.value, 10) || 0;
            settInput.value = String(Math.max(0, curSett - diff));
          }
        }
        e.target._prevVal = newCities;
        syncDynamicStructureMaxes();
      });
    });

    // En CyC: al subir Metrópolis, respeta tope global 3/partida, promueve ciudad existente si hay (baja cities) y garantiza cities + metropolis <= 4
    if (isCyC) {
      tableEl.querySelectorAll('.ng-metropolis').forEach(input => {
        input._prevVal = clampInt(input.value, 0, 3);
        input.addEventListener('input', (e) => {
          if (e.target.value === '') return;
          const row = e.target.closest('[data-player-row]');
          const allMet = [...tableEl.querySelectorAll('.ng-metropolis')];
          const otherMet = allMet.reduce((acc, el) => el === e.target ? acc : acc + (parseInt(el.value, 10) || 0), 0);
          const maxForPlayer = Math.min(3, Math.max(0, 3 - otherMet));
          const newMet = clampInt(e.target.value, 0, maxForPlayer);
          if (String(newMet) !== String(e.target.value)) e.target.value = String(newMet);
          const oldMet = e.target._prevVal !== undefined ? e.target._prevVal : newMet;
          const citiesInput = row?.querySelector('.ng-cities');
          if (citiesInput) {
            let curCities = parseInt(citiesInput.value, 10) || 0;
            if (newMet > oldMet && curCities > 0) {
              curCities = Math.max(0, curCities - (newMet - oldMet));
            }
            if (curCities + newMet > 4) {
              curCities = Math.max(0, 4 - newMet);
            }
            citiesInput.value = String(curCities);
            citiesInput._prevVal = curCities;
          }
          e.target._prevVal = newMet;
          syncDynamicStructureMaxes();
        });
      });
    }

    // Clamping global en vivo para vpDev (máx. 5 en el mazo) y bonos de misión E&P
    if (!isCyC && !isEP) {
      tableEl.querySelectorAll('.ng-vpdev').forEach(input => {
        input.addEventListener('input', (e) => {
          if (e.target.value === '') return;
          const all = [...tableEl.querySelectorAll('.ng-vpdev')];
          const other = all.reduce((acc, el) => el === e.target ? acc : acc + (parseInt(el.value, 10) || 0), 0);
          const clamped = clampInt(e.target.value, 0, Math.min(maxVpDev, Math.max(0, maxVpDev - other)));
          if (String(clamped) !== String(e.target.value)) e.target.value = String(clamped);
          syncDynamicStructureMaxes();
        });
      });
    }
    if (hasEpMissions) {
      tableEl.querySelectorAll('.ng-missionbonuses').forEach(input => {
        input.addEventListener('input', (e) => {
          if (e.target.value === '') return;
          const all = [...tableEl.querySelectorAll('.ng-missionbonuses')];
          const other = all.reduce((acc, el) => el === e.target ? acc : acc + (parseInt(el.value, 10) || 0), 0);
          const clamped = clampInt(e.target.value, 0, Math.min(maxEpMissionBonuses, Math.max(0, maxEpMissionBonuses - other)));
          if (String(clamped) !== String(e.target.value)) e.target.value = String(clamped);
          syncDynamicStructureMaxes();
        });
      });
      tableEl.querySelectorAll('.ng-missionvp').forEach(input => {
        input.addEventListener('input', (e) => {
          if (e.target.value === '') return;
          const clamped = clampInt(e.target.value, 0, maxEpMissionVp);
          if (String(clamped) !== String(e.target.value)) e.target.value = String(clamped);
        });
      });
    }
    tableEl.querySelectorAll('.ng-extravp').forEach(input => {
      input.addEventListener('input', (e) => {
        if (e.target.value === '' || e.target.value === '-') return;
        const clamped = clampInt(e.target.value, extraVpMin, 15);
        if (String(clamped) !== String(e.target.value)) e.target.value = String(clamped);
      });
    });

    syncDynamicStructureMaxes();

    // Auto-sumar Dev Totales (solo lectura; se sincroniza en recalcPoints)
    if (!isCyC) {
      tableEl.querySelectorAll('.ng-knights, .ng-monopolies, .ng-inventions, .ng-roadcards, .ng-vpdev').forEach(input => {
        input.addEventListener('input', (e) => {
          const row = e.target.closest('[data-player-row]');
          if (row) {
            const k = parseInt(row.querySelector('.ng-knights')?.value, 10) || 0;
            const m = parseInt(row.querySelector('.ng-monopolies')?.value, 10) || 0;
            const inv = parseInt(row.querySelector('.ng-inventions')?.value, 10) || 0;
            const r = parseInt(row.querySelector('.ng-roadcards')?.value, 10) || 0;
            const vp = parseInt(row.querySelector('.ng-vpdev')?.value, 10) || 0;
            const tot = k + m + inv + r + vp;
            const devInput = row.querySelector('.ng-devcards');
            const devVal = row.querySelector('.ng-devcards-val');
            if (devInput) devInput.value = tot;
            if (devVal) devVal.textContent = String(tot);
          }
        });
      });
    }

    if (isCyC) {
      ['.ng-merchant', '.ng-imprenta', '.ng-constitucion'].forEach(selector => {
        tableEl.querySelectorAll(selector).forEach(cb => {
          cb.addEventListener('change', (e) => {
            if (e.target.checked) {
              tableEl.querySelectorAll(selector).forEach(other => {
                if (other !== e.target) other.checked = false;
              });
            }
            recalcPoints();
          });
        });
      });
    }

    // Exclusividad para Gran Ruta, Gran Ejército, Capitán de Puerto y Bota Vieja
    ['.ng-longestroad', '.ng-largestarmy', '.ng-portcaptain', '.ng-botavieja'].forEach(selector => {
      tableEl.querySelectorAll(selector).forEach(cb => {
        cb.addEventListener('change', (e) => {
          if (e.target.checked) {
            tableEl.querySelectorAll(selector).forEach(other => {
              if (other !== e.target) other.checked = false;
            });
          }
          recalcPoints();
        });
      });
    });

    if (!isCyC) {
      tableEl.querySelectorAll('.ng-knights').forEach(input => {
        input.addEventListener('input', () => {
          let maxK = -1;
          const knightVals = ids.map(id => {
            const row = tableEl.querySelector(`[data-player-row="${CSS.escape(String(id))}"]`);
            const v = row ? (parseInt(row.querySelector('.ng-knights')?.value, 10) || 0) : 0;
            if (v > maxK) maxK = v;
            return { id, v };
          });

          if (maxK >= 3) {
            const topPlayers = knightVals.filter(k => k.v === maxK);
            if (topPlayers.length === 1) {
              ids.forEach(id => {
                const row = tableEl.querySelector(`[data-player-row="${CSS.escape(String(id))}"]`);
                if (row) {
                  const cb = row.querySelector('.ng-largestarmy');
                  if (cb && cb.checked !== (id === topPlayers[0].id)) {
                    cb.checked = (id === topPlayers[0].id);
                  }
                }
              });
            }
          } else {
            // Si nadie llega a 3 caballeros, se desmarca Gran Ejército
            ids.forEach(id => {
              const row = tableEl.querySelector(`[data-player-row="${CSS.escape(String(id))}"]`);
              if (row) {
                const cb = row.querySelector('.ng-largestarmy');
                if (cb) cb.checked = false;
              }
            });
          }
          recalcPoints();
        });
      });
    }

    recalcPoints = () => {
      const currentExp = document.getElementById('ngExpansion').value;
      const currentBoardId = document.getElementById('ngBoard')?.value;
      const curSc = getScenarioScoringContext(currentBoardId, currentExp);
      const currentCyC = curSc.isCyC;
      const currentNav = curSc.isNav;
      const currentEP = curSc.isEP;
      const currentIsOceania = curSc.isOceania;
      const currentForeignVp = getForeignIslandVp(currentBoardId);
      const useEA = document.getElementById('ngOptEntreAmigos')?.checked;
      const targetVp = parseInt(document.getElementById('ngTargetVp')?.value, 10) || 10;

      let maxPts = -1;
      const playerTotals = [];

      ids.forEach(id => {
        const row = tableEl.querySelector(`[data-player-row="${CSS.escape(String(id))}"]`);
        if (!row) return;
        const num = sel => {
          const el = row.querySelector(sel);
          return el ? (parseInt(el.value, 10) || 0) : 0;
        };
        const bool = sel => {
          const el = row.querySelector(sel);
          return el ? el.checked : false;
        };

        let pts = (num('.ng-settlements') * 1) +
          (num('.ng-cities') * 2) +
          (num('.ng-extravp') * 1) +
          (!currentEP && bool('.ng-longestroad') ? 2 : 0) +
          (!currentEP && bool('.ng-portcaptain') ? 2 : 0);

        if (useEA) {
          pts += (num('.ng-entreamigos') * 1);
        }
        if (currentEP) {
          pts += (num('.ng-missionvp') * 1) + (num('.ng-missionbonuses') * 1);
        }
        if (currentCyC) {
          pts += (num('.ng-metropolis') * 4) +
            (num('.ng-campeador') * 1) +
            (bool('.ng-merchant') ? 1 : 0) +
            (bool('.ng-imprenta') ? 1 : 0) +
            (bool('.ng-constitucion') ? 1 : 0);
        }
        if (currentNav && !currentIsOceania && currentForeignVp > 0) {
          pts += (num('.ng-foreign-islands') * currentForeignVp);
        }
        if (!currentCyC && !currentEP) {
          pts += (num('.ng-vpdev') * 1) +
            (bool('.ng-largestarmy') ? 2 : 0);
          const devTot = num('.ng-knights') + num('.ng-monopolies') + num('.ng-inventions') + num('.ng-roadcards') + num('.ng-vpdev');
          const devIn = row.querySelector('.ng-devcards');
          const devBadge = row.querySelector('.ng-devcards-val');
          if (devIn) devIn.value = devTot;
          if (devBadge) devBadge.textContent = String(devTot);
        }

        const ptsInput = row.querySelector('.ng-points');
        const ptsBadge = row.querySelector('.ng-points-badge');
        if (ptsInput) ptsInput.value = pts;
        if (ptsBadge) ptsBadge.textContent = String(pts);

        const settInput = row.querySelector('.ng-settlements');
        if (settInput) {
          const pob = num('.ng-settlements');
          const ciu = num('.ng-cities');
          const met = num('.ng-metropolis');
          const built = curSc.startsWithCity
            ? (pob + Math.max(0, (ciu + (currentCyC ? met : 0)) - 1))
            : (pob + ciu);
          settInput.title = getLang() === 'en'
            ? `${pob} settlements on board (${built} total founded during the match)`
            : `${pob} poblados en mesa (${built} fundados en total a lo largo de la partida)`;
        }

        const hasBoot = bool('.ng-botavieja');
        const personalTarget = hasBoot ? (targetVp + 1) : targetVp;
        const reached = (pts >= personalTarget);
        row.classList.toggle('target-reached', reached);

        const isEn = getLang() === 'en';
        const vpLbl = isEn ? 'VP' : 'PV';
        const bootNote = hasBoot ? (isEn ? ' · Old Boot +1 VP' : ' · Bota Vieja +1 PV') : '';
        const ptsTip = reached
          ? (isEn ? `🎯 Goal reached (${pts}/${personalTarget} ${vpLbl}${bootNote})` : `🎯 Meta alcanzada (${pts}/${personalTarget} ${vpLbl}${bootNote})`)
          : (isEn ? `${pts}/${personalTarget} ${vpLbl} (Goal: ${personalTarget} ${vpLbl}${bootNote})` : `${pts}/${personalTarget} ${vpLbl} (Meta: ${personalTarget} ${vpLbl}${bootNote})`);
        if (ptsBadge) ptsBadge.title = ptsTip;
        if (ptsInput) ptsInput.title = ptsTip;

        const pct = personalTarget > 0 ? Math.round((pts / personalTarget) * 100) : 0;
        const pctEl = row.querySelector('.ng-goal-pct');
        if (pctEl) {
          pctEl.textContent = `${pct}%`;
          pctEl.style.color = reached ? '#2e7d32' : (pct >= 80 ? 'var(--brass-dark)' : 'var(--ink)');
          pctEl.title = isEn
            ? `${pts} of ${personalTarget} ${vpLbl} needed (${pct}%)`
            : `${pts} de ${personalTarget} ${vpLbl} necesarios (${pct}%)`;
        }

        if (reached && pts > maxPts) maxPts = pts;
        playerTotals.push({ id, pts, personalTarget, reached, row });
      });

      // Auto-ganador dinámico: se actualiza mientras el usuario no haya fijado manualmente un ganador
      if (!manualWinnerId || !ids.includes(manualWinnerId)) {
        manualWinnerId = null;
        const winners = playerTotals.filter(p => p.reached && p.pts === maxPts);
        const autoWinId = winners.length === 1 ? winners[0].id : null;
        playerTotals.forEach(p => {
          const cb = p.row?.querySelector('.ng-winner');
          if (cb) cb.checked = (autoWinId !== null && p.id === autoWinId);
        });
      }
    };

    syncPieceColorUi = () => {
      const selects = [...tableEl.querySelectorAll('.ng-piececolor')];
      const chosenByRow = selects.map(sel => sel.value);
      selects.forEach((sel, idx) => {
        const myVal = chosenByRow[idx];
        const takenByOthers = new Set(chosenByRow.filter((v, i) => i !== idx && v));
        const available = CATAN_PIECE_COLORS.filter(c => c.id === myVal || !takenByOthers.has(c.id));
        sel.innerHTML = `<option value="">${escapeHtml(t('noColorOpt'))}</option>` + available.map(c =>
          `<option value="${c.id}" ${c.id === myVal ? 'selected' : ''}>${escapeHtml(tColor(c))}</option>`
        ).join('');
        sel.value = myVal;
        const dot = sel.parentElement?.querySelector('.piece-color-dot');
        const meta = getPieceColorMeta(myVal);
        if (dot) {
          dot.classList.toggle('piece-color-dot--empty', !meta);
          dot.style.background = meta ? meta.hex : '';
        }
        sel.classList.remove('is-dup-color');
        sel.title = getLang() === 'en'
          ? 'Piece color used in this match (only shows available colors)'
          : 'Color de fichas usado en esta partida (solo muestra colores disponibles)';
      });
    };

    syncPieceColorUi();
    recalcPoints();
  }

  renderStatsTable();

  document.getElementById('btnSaveGame').addEventListener('click', async () => {
    const ids = getSelectedIds();
    if (ids.length === 0) { showInlineMessage('newGameMsg', t('selectAtLeastOne')); return; }
    const entries = ids.map(id => {
      const row = document.querySelector(`[data-player-row="${CSS.escape(String(id))}"]`);
      const num = sel => {
        const el = row.querySelector(sel);
        return el ? (parseInt(el.value, 10) || 0) : 0;
      };
      const bool = sel => {
        const el = row.querySelector(sel);
        return el ? el.checked : false;
      };
      const draftRow = draftByPlayerId[id] || {};
      const numOrDraft = (sel, key) => {
        const elIn = row.querySelector(sel);
        return elIn ? (parseInt(elIn.value, 10) || 0) : (draftRow[key] || 0);
      };
      const k = numOrDraft('.ng-knights', 'knights');
      const m = numOrDraft('.ng-monopolies', 'monopolies');
      const inv = numOrDraft('.ng-inventions', 'inventions');
      const rc = numOrDraft('.ng-roadcards', 'roadCards');
      const vpD = numOrDraft('.ng-vpdev', 'vpDev');
      return {
        playerId: id,
        name: appState.players.find(p => p.id === id).name,
        pieceColor: row.querySelector('.ng-piececolor')?.value || null,
        points: num('.ng-points'),
        extraVp: numOrDraft('.ng-extravp', 'extraVp'),
        settlements: num('.ng-settlements'),
        cities: num('.ng-cities'),
        missionVp: num('.ng-missionvp'),
        missionBonuses: num('.ng-missionbonuses'),
        metropolis: num('.ng-metropolis'),
        campeador: num('.ng-campeador'),
        entreAmigos: num('.ng-entreamigos'),
        botaVieja: bool('.ng-botavieja'),
        merchant: bool('.ng-merchant'),
        imprenta: bool('.ng-imprenta'),
        constitucion: bool('.ng-constitucion'),
        foreignIslands: num('.ng-foreign-islands'),
        devCards: k + m + inv + rc + vpD,
        knights: k,
        monopolies: m,
        inventions: inv,
        roadCards: rc,
        vpDev: vpD,
        longestRoad: bool('.ng-longestroad'),
        largestArmy: bool('.ng-largestarmy'),
        portCaptain: bool('.ng-portcaptain'),
        winner: bool('.ng-winner')
      };
    });

    // Aviso suave si no hay ganador marcado (permite confirmar con un segundo clic si fue empate/incompleta)
    if (!entries.some(e => e.winner) && !noWinnerConfirmed) {
      noWinnerConfirmed = true;
      showInlineMessage('newGameMsg', t('warnNoWinnerConfirm'));
      return;
    }

    // Validar topes físicos y límites globales de partida antes de guardar
    const saveBoardId = document.getElementById('ngBoard').value;
    const saveExpansion = document.getElementById('ngExpansion').value;
    const saveSc = getScenarioScoringContext(saveBoardId, saveExpansion);
    const validationErr = validateNewGameEntries(entries, saveSc);
    if (validationErr) {
      showInlineMessage('newGameMsg', validationErr);
      return;
    }

    // Validar que no haya dos jugadores con el mismo color de ficha en la misma partida
    const seenColors = new Set();
    for (const entry of entries) {
      if (!entry.pieceColor) continue;
      if (seenColors.has(entry.pieceColor)) {
        const meta = getPieceColorMeta(entry.pieceColor);
        showInlineMessage('newGameMsg', t('dupColorMsg', { color: meta ? tColor(meta) : entry.pieceColor }));
        return;
      }
      seenColors.add(entry.pieceColor);
    }

    entries.sort((a, b) => {
      if (b.winner !== a.winner) return (b.winner ? 1 : 0) - (a.winner ? 1 : 0);
      return b.points - a.points;
    });

    const boardId = document.getElementById('ngBoard').value;
    const expansion = document.getElementById('ngExpansion').value;
    const seed = document.getElementById('ngSeed').value.trim() || null;
    const useEA = document.getElementById('ngOptEntreAmigos')?.checked || false;
    const useBV = document.getElementById('ngOptBotaVieja')?.checked || false;
    const usePC = document.getElementById('ngOptPortCaptain')?.checked || false;
    const useEV = document.getElementById('ngOptEventCards')?.checked || false;
    const useC2 = document.getElementById('ngOptCatanForTwo')?.checked || false;
    const useHC = document.getElementById('ngOptHelpers')?.checked || false;
    const targetVp = parseInt(document.getElementById('ngTargetVp')?.value, 10) || getEffectiveTargetVp(boardId, expansion, useEA, usePC, useBV);

    // Instantánea del mapa: se conserva al editar (si no cambió la semilla) o se toma del mapa
    // con el que se pulsó "Registrar partida con este mapa".
    let boardSnapshot = null;
    const isNewGame = !appState.editingGameId;
    const prevGame = appState.editingGameId ? appState.games.find(g => g.id === appState.editingGameId) : null;
    if (prevGame?.boardSnapshot && prevGame.seed === seed) boardSnapshot = prevGame.boardSnapshot;
    if (!boardSnapshot && appState.pendingBoardSnapshot && seed &&
      (appState.pendingBoardSnapshot.inputSeed === seed || appState.pendingBoardSnapshot.seed === seed)) {
      boardSnapshot = appState.pendingBoardSnapshot;
    }

    const useAttachDice = !attachCbEl || !attachWrapEl || attachWrapEl.style.display === 'none' || attachCbEl.checked;
    let savedDiceLog = null;
    if (useAttachDice && ngDiceWidget) {
      const counts = ngDiceWidget.getCounts();
      const diceTotal = ngDiceWidget.getTotal();
      if (diceTotal > 0) {
        savedDiceLog = {
          mode: ngDiceMode || 'manual',
          total: diceTotal,
          counts,
          ...(ngDiceCkEvents && Object.values(ngDiceCkEvents).some(v => v > 0) ? { ckEvents: { ...ngDiceCkEvents } } : {})
        };
      }
    }

    const cleanNote = (document.getElementById('ngMatchNote')?.value || '').trim().slice(0, 280);
    const cleanTags = [...selectedMatchTags].slice(0, 6);

    const record = {
      schemaVersion: SCHEMA_VERSION,
      id: appState.editingGameId || uid(),
      date: document.getElementById('ngDate').value,
      groupId: document.getElementById('ngGroup').value || null,
      boardId: boardId || null,
      boardLabel: boardId ? BOARD_TEMPLATES[boardId]?.label : null,
      expansion: expansion || 'Catán Estándar',
      entreAmigos: useEA,
      botaVieja: useBV,
      portCaptain: usePC,
      ...(prevGame?.friendlyRobber ? { friendlyRobber: true } : {}),
      eventCards: useEV,
      catanForTwo: useC2,
      helpersOfCatan: useHC,
      seed,
      targetVp,
      boardSnapshot,
      ...(savedDiceLog ? { diceLog: savedDiceLog } : {}),
      ...(cleanNote ? { note: cleanNote } : {}),
      ...(cleanTags.length ? { tags: cleanTags } : {}),
      entries
    };

    const nextGames = appState.games.slice();
    if (appState.editingGameId) {
      const idx = nextGames.findIndex(g => g.id === appState.editingGameId);
      if (idx !== -1) nextGames[idx] = record;
    } else {
      nextGames.push(record);
    }

    const saveGameBtn = document.getElementById('btnSaveGame');
    if (saveGameBtn) saveGameBtn.disabled = true;
    const ok = await saveKey('catan_games', nextGames);
    if (saveGameBtn) saveGameBtn.disabled = false;
    if (!ok) {
      showInlineMessage('newGameMsg', t('errSaveDraftPreserved'));
      return;
    }

    if (isNewGame && liveDiceSnap && useAttachDice && savedDiceLog) {
      resetTabletopDiceSession();
    }

    appState.games = nextGames;
    appState.editingGameId = null;
    appState.pendingBoardSnapshot = null;
    appState.newGameDraft = null;
    _captureActiveNewGameDraftFn = null;
    updateBackupBadge();
    switchStatsSub('history');

    // Recordatorio de respaldo cada 5 partidas nuevas sin exportar.
    const unsaved = gamesSinceBackup();
    if (isNewGame && unsaved >= 5 && unsaved % 5 === 0) {
      showToast(t('toastBackupReminder', { n: unsaved }), 'warn', 9000);
    }
  });
}
