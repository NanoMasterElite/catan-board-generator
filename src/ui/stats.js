// ============================================================
// INTERFAZ DE JUGADORES, GRUPOS, PARTIDAS Y ESTADÍSTICAS
// ============================================================
import { EXPANSIONS, FAMILIES, CATAN_PIECE_COLORS, PLAYER_COLORS, MATCH_QUICK_TAGS, SCHEMA_VERSION, getPieceColorMeta, decodeShareSeed } from '../config/constants.js';
import { appState } from '../state/appState.js';
import { BOARD_TEMPLATES } from '../templates/index.js';
import { generateBoard, getForeignIslandVp, getEffectiveTargetVp } from '../engine/solver.js';
import { renderBoardSVG } from '../renderer/svg.js';
import { uid, wireConfirmDelete, showInlineMessage, clearInlineMessage, escapeHtml, sanitizeColor, showToast, saveKey, saveKeysAtomic, gamesSinceBackup, renderBackupView, handleModalFocusTrap, setBodyModalScrollLock, getPlayerAvatar, savePlayerAvatar, deletePlayerAvatar, loadImageFromAvatarFile, loadImageFromDataUrl, normalizeAvatarCropParams, renderCroppedAvatarFromImage } from '../storage/persistence.js';
import { nativeShareOrSaveFile } from '../storage/nativeBridge.js';
import { restoreBoardSnapshot, buildStandaloneBoardSvg } from './mapgen.js';
import { getTabletopDiceSessionSnapshot, resetTabletopDiceSession, buildDiceDistSvg, mountDiceEditorWidget, mountTurnTimerWidget, getTabletopTimerSnapshot } from './tabletop.js';
import { t, getLang, tColor, tColorAbbr, tExpansion, tExpansionTab, tTemplateLabel } from '../i18n/i18n.js';

export function getScenarioScoringContext(boardId, expansion) {
  const tpl = boardId ? BOARD_TEMPLATES[boardId] : null;
  const isCyC = (expansion === 'Ciudades y Caballeros' || expansion === 'Ciudades y Caballeros + Navegantes' || expansion === 'Ciudades y Caballeros + Mercaderes y Bárbaros');
  const isNav = (expansion === 'Navegantes' || expansion === 'Ciudades y Caballeros + Navegantes' || expansion === 'Navegantes + Mercaderes y Bárbaros');
  const isEP = (expansion === 'Exploradores y Piratas');
  const isOceania = (boardId === 'oceania3' || boardId === 'oceania4' || boardId === 'oceania6' || tpl?.family === 'oceania' || tpl?.baseSeafarersFamily === 'oceania');
  const isPiratas = Boolean(tpl && (tpl.family === 'piratas' || tpl.baseSeafarersFamily === 'piratas'));
  const isTelas = Boolean(tpl && tpl.family === 'telas');
  const isAtaqueBarbaros = Boolean(tpl && (
    tpl.family === 'ataquebarbaros' ||
    tpl.tbScenario === 'ataquebarbaros' ||
    (tpl.tbCombo && tpl.family.includes('barbaros'))
  ));
  const isMercaderes = Boolean(tpl && (
    tpl.family === 'mercaderes' ||
    tpl.tbScenario === 'mercaderes' ||
    (tpl.tbCombo && tpl.family.includes('mercaderes'))
  ));
  const hasRiversPenalty = Boolean(tpl && (
    tpl.family === 'rios' ||
    tpl.family === 'tb_rios_caravanas' ||
    tpl.tbScenario === 'rios'
  ));
  const hasSpecialScenarioVp = Boolean(
    expansion === 'Personalizado' ||
    (tpl && (
      tpl.seafarersTb ||
      tpl.tbCombo ||
      ['telas', 'pueblo', 'rios', 'caravanas', 'ataquebarbaros', 'mercaderes'].includes(tpl.family)
    ))
  );
  const allowNegativeExtraVp = Boolean(expansion === 'Personalizado' || hasRiversPenalty);
  const startsWithCity = Boolean(isCyC || isEP || isAtaqueBarbaros || isMercaderes);
  const defaultSettlements = startsWithCity ? 1 : (isTelas ? 3 : 2);
  const defaultCities = startsWithCity ? 1 : 0;
  const noCampeador = Boolean(isCyC && (tpl?.ckNoBarbarianTrack || isAtaqueBarbaros));
  const noLongestRoad = Boolean(isEP || tpl?.noLongestRoad || isMercaderes || isTelas || isPiratas);
  const noLargestArmy = Boolean(isCyC || isEP || tpl?.noLargestArmy || isAtaqueBarbaros || isPiratas);
  const epMissionCount = isEP ? (tpl && Array.isArray(tpl.missions) ? tpl.missions.length : 3) : 0;
  return {
    tpl, isCyC, isNav, isEP, isOceania,
    hasSpecialScenarioVp, allowNegativeExtraVp,
    startsWithCity, defaultSettlements, defaultCities,
    noCampeador, noLongestRoad, noLargestArmy,
    epMissionCount,
    maxEpMissionVp: epMissionCount * 3,
    maxEpMissionBonuses: epMissionCount
  };
}

export function renderPlayerAvatarHtml(player, { size = 'sm', emptyTitle = '' } = {}) {
  const avatarUrl = player && player.id ? getPlayerAvatar(player.id) : '';
  const colorHex = player && player.color ? sanitizeColor(player.color) : '';
  if (avatarUrl) {
    const borderStyle = colorHex ? ` style="border-color:${colorHex}"` : '';
    return `<img class="player-avatar player-avatar--${size}" src="${avatarUrl}" alt=""${borderStyle} loading="lazy" decoding="async">`;
  }
  if (colorHex) {
    return `<span class="color-dot" style="background:${colorHex}"></span>`;
  }
  return `<span class="color-dot piece-color-dot--empty"${emptyTitle ? ` title="${escapeHtml(emptyTitle)}"` : ''}></span>`;
}

export function renderPlayersView() {
  const el = document.getElementById('sub-players');
  const editPlayer = appState.editingPlayerId ? appState.players.find(p => p.id === appState.editingPlayerId) : null;
  if (appState.editingPlayerId && !editPlayer) appState.editingPlayerId = null;

  const editBanner = editPlayer ? `
    <div class="edit-banner">
      <span class="edit-banner-title">${escapeHtml(t('editingPlayer'))}</span>
      <button type="button" id="btnCancelEditPlayer" class="edit-banner-cancel">${escapeHtml(t('btnCancel'))}</button>
    </div>` : '';

  el.innerHTML = `
<div class="panel panel-narrow">
  ${editBanner}
  <div class="section-title">${escapeHtml(editPlayer ? t('editPlayerTitle') : t('addPlayerTitle'))}</div>
  <div class="form-row"><input type="text" id="newPlayerName" aria-label="${escapeHtml(t('playerNamePlaceholder'))}" placeholder="${escapeHtml(t('playerNamePlaceholder'))}" maxlength="40"></div>
  <div class="player-avatar-picker" id="playerAvatarPicker">
    <div class="player-avatar-preview" id="playerAvatarPreview"></div>
    <div class="player-avatar-picker-body">
      <div class="player-avatar-picker-actions">
        <input type="file" id="playerAvatarInput" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" hidden>
        <button type="button" class="btn btn-secondary btn-avatar-action" id="btnPickPlayerAvatar">${escapeHtml(t('btnPickPhoto'))}</button>
        <button type="button" class="btn btn-secondary btn-avatar-action" id="btnAdjustPlayerAvatar" style="display:none">${escapeHtml(t('btnAdjustPhoto'))}</button>
        <button type="button" class="btn btn-secondary btn-avatar-action" id="btnRemovePlayerAvatar" style="display:none">${escapeHtml(t('btnRemovePhoto'))}</button>
      </div>
      <div class="player-avatar-privacy-hint">${escapeHtml(t('avatarLocalOnlyHint'))}</div>
    </div>
  </div>
  <div class="avatar-crop-controls" id="playerAvatarCropControls" style="display:none">
    <div class="avatar-crop-stage-wrap">
      <div class="avatar-crop-stage" id="avatarCropStage" tabindex="0" role="application" aria-label="${escapeHtml(t('avatarCropStageAria'))}">
        <canvas id="avatarCropCanvas" width="192" height="192"></canvas>
        <div class="avatar-crop-mask" aria-hidden="true"></div>
      </div>
      <div class="avatar-crop-hint">${escapeHtml(t('avatarCropDragHint'))} · <strong id="avatarCropZoomVal">100%</strong></div>
    </div>
    <div class="avatar-crop-row">
      <label for="avatarCropZoom">${escapeHtml(t('avatarCropZoom'))}</label>
      <input type="range" id="avatarCropZoom" min="1" max="3" step="0.05" value="1">
    </div>
    <div class="avatar-crop-row">
      <label for="avatarCropX">${escapeHtml(t('avatarCropX'))}</label>
      <input type="range" id="avatarCropX" min="-1" max="1" step="0.05" value="0">
    </div>
    <div class="avatar-crop-row">
      <label for="avatarCropY">${escapeHtml(t('avatarCropY'))}</label>
      <input type="range" id="avatarCropY" min="-1" max="1" step="0.05" value="0">
    </div>
    <div class="avatar-crop-toolbar">
      <button type="button" class="btn btn-secondary btn-avatar-action" id="btnAvatarRotateLeft" aria-label="${escapeHtml(t('avatarCropRotateLeft'))}">${escapeHtml(t('avatarCropRotateLeft'))}</button>
      <button type="button" class="btn btn-secondary btn-avatar-action" id="btnAvatarRotateRight" aria-label="${escapeHtml(t('avatarCropRotateRight'))}">${escapeHtml(t('avatarCropRotateRight'))}</button>
      <button type="button" class="btn btn-secondary btn-avatar-action" id="btnResetAvatarCrop">${escapeHtml(t('avatarCropReset'))}</button>
    </div>
  </div>
  <div class="section-title section-title-compact" id="habitualColorLabel">${escapeHtml(t('habitualColorLabel'))}</div>
  <div class="color-picker mb-14" id="colorPicker" role="radiogroup" aria-labelledby="habitualColorLabel"></div>
  <button class="btn btn-primary" id="btnAddPlayer">${escapeHtml(editPlayer ? t('btnSaveChanges') : t('btnAddPlayer'))}</button>
  <div class="inline-message" id="playerFormMsg" role="alert" aria-live="assertive"></div>
</div>
<div class="list-cards" id="playersList"></div>`;

  const input = document.getElementById('newPlayerName');
  if (editPlayer) input.value = editPlayer.name;

  let selectedColor = editPlayer ? (editPlayer.color ? sanitizeColor(editPlayer.color) : '') : PLAYER_COLORS[0];
  const matchedPieceColor = selectedColor
    ? CATAN_PIECE_COLORS.find(c => c.hex.toLowerCase() === selectedColor.toLowerCase())
    : null;
  if (matchedPieceColor) selectedColor = matchedPieceColor.hex;

  let pendingAvatarDataUrl = editPlayer ? getPlayerAvatar(editPlayer.id) : '';
  let pendingSourceImg = null;
  let avatarModified = false;
  let cropRotation = 0;
  const avatarPreviewEl = document.getElementById('playerAvatarPreview');
  const avatarInputEl = document.getElementById('playerAvatarInput');
  const btnPickAvatar = document.getElementById('btnPickPlayerAvatar');
  const btnAdjustAvatar = document.getElementById('btnAdjustPlayerAvatar');
  const btnRemoveAvatar = document.getElementById('btnRemovePlayerAvatar');
  const cropBoxEl = document.getElementById('playerAvatarCropControls');
  const cropStageEl = document.getElementById('avatarCropStage');
  const cropCanvasEl = document.getElementById('avatarCropCanvas');
  const cropZoomEl = document.getElementById('avatarCropZoom');
  const cropZoomValEl = document.getElementById('avatarCropZoomVal');
  const cropXEl = document.getElementById('avatarCropX');
  const cropYEl = document.getElementById('avatarCropY');
  const btnRotateLeft = document.getElementById('btnAvatarRotateLeft');
  const btnRotateRight = document.getElementById('btnAvatarRotateRight');
  const btnResetCrop = document.getElementById('btnResetAvatarCrop');

  const syncCropReadouts = ({ zoom, panX, panY }) => {
    if (cropZoomEl) cropZoomEl.value = String(Math.round(zoom * 100) / 100);
    if (cropXEl) cropXEl.value = String(Math.round(panX * 100) / 100);
    if (cropYEl) cropYEl.value = String(Math.round(panY * 100) / 100);
    if (cropZoomValEl) cropZoomValEl.textContent = `${Math.round(zoom * 100)}%`;
  };
  const renderAvatarPreview = () => {
    if (!avatarPreviewEl) return;
    const borderCol = selectedColor || '#94A3B8';
    if (pendingAvatarDataUrl) {
      avatarPreviewEl.innerHTML = `<img class="player-avatar player-avatar--xl" src="${pendingAvatarDataUrl}" alt="" style="border-color:${borderCol}">`;
      if (btnAdjustAvatar) btnAdjustAvatar.style.display = '';
      if (btnRemoveAvatar) btnRemoveAvatar.style.display = '';
    } else {
      const initial = ((input.value || editPlayer?.name || '?').trim()[0] || '?').toUpperCase();
      avatarPreviewEl.innerHTML = `<span class="player-avatar-placeholder" style="background:${borderCol}">${escapeHtml(initial)}</span>`;
      if (btnAdjustAvatar) btnAdjustAvatar.style.display = 'none';
      if (btnRemoveAvatar) btnRemoveAvatar.style.display = 'none';
    }
  };
  const applyCropParams = (overrides = {}, { markModified = true } = {}) => {
    if (!pendingSourceImg) return;
    const norm = normalizeAvatarCropParams({
      zoom: overrides.zoom !== undefined ? overrides.zoom : parseFloat(cropZoomEl?.value || '1'),
      panX: overrides.panX !== undefined ? overrides.panX : parseFloat(cropXEl?.value || '0'),
      panY: overrides.panY !== undefined ? overrides.panY : parseFloat(cropYEl?.value || '0'),
      rotation: overrides.rotation !== undefined ? overrides.rotation : cropRotation
    });
    cropRotation = norm.rotation;
    syncCropReadouts(norm);
    try {
      pendingAvatarDataUrl = renderCroppedAvatarFromImage(pendingSourceImg, {
        ...norm,
        targetCanvas: cropCanvasEl || null
      });
      if (markModified) avatarModified = true;
      renderAvatarPreview();
    } catch (_) {
      showInlineMessage('playerFormMsg', t('avatarLoadError'));
    }
  };
  const applyCropSliders = () => applyCropParams({}, { markModified: true });
  renderAvatarPreview();
  input.addEventListener('input', () => {
    if (!pendingAvatarDataUrl) renderAvatarPreview();
  });
  btnPickAvatar?.addEventListener('click', () => avatarInputEl?.click());
  btnAdjustAvatar?.addEventListener('click', async () => {
    if (!pendingAvatarDataUrl) return;
    clearInlineMessage('playerFormMsg');
    if (!pendingSourceImg) {
      try {
        pendingSourceImg = await loadImageFromDataUrl(pendingAvatarDataUrl);
      } catch (_) {
        showInlineMessage('playerFormMsg', t('avatarLoadError'));
        return;
      }
      cropRotation = 0;
      syncCropReadouts({ zoom: 1, panX: 0, panY: 0 });
    }
    if (cropBoxEl) cropBoxEl.style.display = 'flex';
    applyCropParams({}, { markModified: false });
  });
  btnRemoveAvatar?.addEventListener('click', () => {
    pendingAvatarDataUrl = '';
    pendingSourceImg = null;
    cropRotation = 0;
    avatarModified = true;
    if (avatarInputEl) avatarInputEl.value = '';
    if (cropBoxEl) cropBoxEl.style.display = 'none';
    renderAvatarPreview();
  });
  [cropZoomEl, cropXEl, cropYEl].forEach(sl => sl?.addEventListener('input', applyCropSliders));
  btnRotateLeft?.addEventListener('click', () => applyCropParams({ rotation: cropRotation - 90 }));
  btnRotateRight?.addEventListener('click', () => applyCropParams({ rotation: cropRotation + 90 }));
  btnResetCrop?.addEventListener('click', () => {
    applyCropParams({ zoom: 1, panX: 0, panY: 0, rotation: 0 });
  });

  if (cropStageEl) {
    const activePointers = new Map();
    let dragLast = null;
    let pinchStartDist = 0;
    let pinchStartZoom = 1;
    const getPinchDist = () => {
      const pts = [...activePointers.values()];
      if (pts.length < 2) return 0;
      return Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
    };
    cropStageEl.addEventListener('pointerdown', (e) => {
      if (!pendingSourceImg) return;
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      try { cropStageEl.setPointerCapture(e.pointerId); } catch (_) {}
      cropStageEl.classList.add('is-dragging');
      if (activePointers.size === 1) {
        dragLast = { x: e.clientX, y: e.clientY };
      } else if (activePointers.size === 2) {
        dragLast = null;
        pinchStartDist = getPinchDist();
        pinchStartZoom = parseFloat(cropZoomEl?.value || '1');
      }
    });
    cropStageEl.addEventListener('pointermove', (e) => {
      if (!pendingSourceImg || !activePointers.has(e.pointerId)) return;
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (activePointers.size >= 2 && pinchStartDist > 10) {
        const dist = getPinchDist();
        applyCropParams({ zoom: pinchStartZoom * (dist / pinchStartDist) });
        return;
      }
      if (dragLast && activePointers.size === 1) {
        const dx = e.clientX - dragLast.x;
        const dy = e.clientY - dragLast.y;
        dragLast = { x: e.clientX, y: e.clientY };
        const rect = cropStageEl.getBoundingClientRect();
        const span = Math.max(80, Math.min(rect.width || 168, rect.height || 168));
        const curZ = parseFloat(cropZoomEl?.value || '1');
        const sensitivity = 2 / (span * Math.max(0.75, curZ * 0.65));
        const nextX = parseFloat(cropXEl?.value || '0') - dx * sensitivity;
        const nextY = parseFloat(cropYEl?.value || '0') - dy * sensitivity;
        applyCropParams({ panX: nextX, panY: nextY });
      }
    });
    const endPointer = (e) => {
      activePointers.delete(e.pointerId);
      if (activePointers.size < 2) pinchStartDist = 0;
      if (activePointers.size === 1) {
        const rem = [...activePointers.values()][0];
        dragLast = { x: rem.x, y: rem.y };
      } else if (activePointers.size === 0) {
        dragLast = null;
        cropStageEl.classList.remove('is-dragging');
      }
    };
    cropStageEl.addEventListener('pointerup', endPointer);
    cropStageEl.addEventListener('pointercancel', endPointer);
    cropStageEl.addEventListener('wheel', (e) => {
      if (!pendingSourceImg) return;
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.1 : -0.1;
      applyCropParams({ zoom: parseFloat(cropZoomEl?.value || '1') + delta });
    }, { passive: false });
    cropStageEl.addEventListener('keydown', (e) => {
      if (!pendingSourceImg) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); applyCropParams({ panX: parseFloat(cropXEl?.value || '0') - 0.05 }); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); applyCropParams({ panX: parseFloat(cropXEl?.value || '0') + 0.05 }); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); applyCropParams({ panY: parseFloat(cropYEl?.value || '0') - 0.05 }); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); applyCropParams({ panY: parseFloat(cropYEl?.value || '0') + 0.05 }); }
      else if (e.key === '+' || e.key === '=') { e.preventDefault(); applyCropParams({ zoom: parseFloat(cropZoomEl?.value || '1') + 0.1 }); }
      else if (e.key === '-') { e.preventDefault(); applyCropParams({ zoom: parseFloat(cropZoomEl?.value || '1') - 0.1 }); }
      else if (e.key === 'r' || e.key === 'R') { e.preventDefault(); applyCropParams({ rotation: cropRotation + 90 }); }
    });
  }

  avatarInputEl?.addEventListener('change', async () => {
    const file = avatarInputEl.files && avatarInputEl.files[0];
    if (!file) return;
    clearInlineMessage('playerFormMsg');
    try {
      pendingSourceImg = await loadImageFromAvatarFile(file);
      cropRotation = 0;
      if (cropBoxEl) cropBoxEl.style.display = 'flex';
      applyCropParams({ zoom: 1, panX: 0, panY: 0, rotation: 0 }, { markModified: true });
    } catch (_) {
      pendingSourceImg = null;
      cropRotation = 0;
      if (cropBoxEl) cropBoxEl.style.display = 'none';
      showInlineMessage('playerFormMsg', t('avatarLoadError'));
    } finally {
      avatarInputEl.value = '';
    }
  });
  const colorPicker = document.getElementById('colorPicker');
  colorPicker.innerHTML = CATAN_PIECE_COLORS.map(c => {
    const isSel = Boolean(selectedColor) && c.hex.toLowerCase() === selectedColor.toLowerCase();
    return `<button type="button" role="radio" aria-checked="${isSel ? 'true' : 'false'}" tabindex="${isSel ? '0' : '-1'}" class="color-dot ${isSel ? 'selected' : ''}" data-color="${c.hex}" aria-label="${escapeHtml(tColor(c))}" title="${escapeHtml(tColor(c))}" style="background:${c.hex}"></button>`;
  }).join('') + `<button type="button" role="radio" aria-checked="${!selectedColor ? 'true' : 'false'}" tabindex="${!selectedColor ? '0' : '-1'}" class="color-none-btn${!selectedColor ? ' selected' : ''}" data-color="" title="${escapeHtml(t('noHabitualColorOpt'))}">∅ ${escapeHtml(t('noHabitualColorShort'))}</button>`;

  const colorOpts = [...colorPicker.querySelectorAll('[data-color]')];
  const updatePickerSelection = (colVal, { focusEl = false } = {}) => {
    selectedColor = colVal;
    colorOpts.forEach(elOpt => {
      const isSel = elOpt.dataset.color === selectedColor;
      elOpt.classList.toggle('selected', isSel);
      elOpt.setAttribute('aria-checked', isSel ? 'true' : 'false');
      elOpt.setAttribute('tabindex', isSel ? '0' : '-1');
      if (isSel && focusEl) elOpt.focus();
    });
    renderAvatarPreview();
  };
  colorOpts.forEach((optEl, idx) => {
    optEl.addEventListener('click', () => updatePickerSelection(optEl.dataset.color || ''));
    optEl.addEventListener('keydown', (e) => {
      if (!['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
      e.preventDefault();
      let nextIdx = idx;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') nextIdx = (idx + 1) % colorOpts.length;
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') nextIdx = (idx - 1 + colorOpts.length) % colorOpts.length;
      else if (e.key === 'Home') nextIdx = 0;
      else if (e.key === 'End') nextIdx = colorOpts.length - 1;
      updatePickerSelection(colorOpts[nextIdx].dataset.color || '', { focusEl: true });
    });
  });

  if (editPlayer) {
    document.getElementById('btnCancelEditPlayer')?.addEventListener('click', () => {
      appState.editingPlayerId = null;
      renderPlayersView();
    });
  }

  const savePlayerBtn = document.getElementById('btnAddPlayer');
  const handleSavePlayer = async () => {
    const name = input.value.trim();
    if (!name) return;
    clearInlineMessage('playerFormMsg');
    const dup = appState.players.find(p => p.name.toLowerCase() === name.toLowerCase() && p.id !== appState.editingPlayerId);
    if (dup) {
      showInlineMessage('playerFormMsg', t('dupPlayerNameMsg', { name }));
      return;
    }
    const nextPlayers = appState.players.map(p => ({ ...p }));
    let savedPlayerId = appState.editingPlayerId || null;
    if (appState.editingPlayerId) {
      const idx = nextPlayers.findIndex(p => p.id === appState.editingPlayerId);
      if (idx !== -1) {
        nextPlayers[idx].name = name;
        nextPlayers[idx].color = selectedColor;
      }
    } else {
      savedPlayerId = uid();
      nextPlayers.push({ id: savedPlayerId, name, color: selectedColor });
    }
    if (savePlayerBtn) savePlayerBtn.disabled = true;
    const ok = await saveKey('catan_players', nextPlayers);
    if (savePlayerBtn) savePlayerBtn.disabled = false;
    if (!ok) return;
    if (savedPlayerId) {
      let avatarOk = true;
      if (pendingAvatarDataUrl && (!appState.editingPlayerId || avatarModified)) {
        avatarOk = await savePlayerAvatar(savedPlayerId, pendingAvatarDataUrl);
      } else if (appState.editingPlayerId && avatarModified && !pendingAvatarDataUrl) {
        avatarOk = await deletePlayerAvatar(savedPlayerId);
      }
      if (!avatarOk) {
        showToast(t('avatarSaveError'), 'error', 5500);
      }
    }
    appState.players = nextPlayers;
    appState.editingPlayerId = null;
    renderPlayersView();
  };
  savePlayerBtn.addEventListener('click', handleSavePlayer);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); handleSavePlayer(); }
  });

  const listEl = document.getElementById('playersList');
  if (appState.players.length === 0) { listEl.innerHTML = `<div class="empty-state">${escapeHtml(t('noPlayersYet'))}</div>`; return; }
  const playerSummaryMap = computeAllPlayerStatsMap(appState.games);
  listEl.innerHTML = appState.players.map(p => {
    const s = playerSummaryMap.get(p.id) || { gamesPlayed: 0, wins: 0 };
    const dotHtml = renderPlayerAvatarHtml(p, { size: 'md', emptyTitle: t('noHabitualColorOpt') });
    const subTxt = s.gamesPlayed > 0
      ? t('playerCardSummary', { g: s.gamesPlayed, w: s.wins })
      : t('playerCardNoGames');
    const isEditingCard = Boolean(appState.editingPlayerId && p.id === appState.editingPlayerId);
    return `
<div class="list-card${isEditingCard ? ' is-editing' : ''}">
  ${dotHtml}
  <div class="flex-1">
    <div class="list-card-name">${escapeHtml(p.name)}</div>
    <div class="list-card-sub">${escapeHtml(subTxt)}</div>
  </div>
  <div class="inline-actions">
    <button type="button" class="btn-icon btn-icon-sm" data-edit-player="${escapeHtml(p.id)}" title="${escapeHtml(t('editPlayerTitle'))}" aria-label="${escapeHtml(t('editPlayerTitle'))}">✏️</button>
    <button type="button" class="btn-icon" data-del-player="${escapeHtml(p.id)}" title="${escapeHtml(t('btnDelete'))}" aria-label="${escapeHtml(t('btnDelete'))}">✕</button>
  </div>
</div>`;
  }).join('');

  listEl.querySelectorAll('[data-edit-player]').forEach(btn => {
    btn.addEventListener('click', () => {
      appState.editingPlayerId = btn.dataset.editPlayer;
      renderPlayersView();
      const formPanel = document.querySelector('#sub-players .panel');
      if (formPanel && typeof formPanel.scrollIntoView === 'function') {
        try { formPanel.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (_) {}
      }
      const nameIn = document.getElementById('newPlayerName');
      if (nameIn) {
        try { nameIn.focus({ preventScroll: true }); } catch (_) { try { nameIn.focus(); } catch (__) {} }
        if (typeof nameIn.select === 'function') nameIn.select();
      }
    });
  });

  listEl.querySelectorAll('[data-del-player]').forEach(btn => {
    const s = playerSummaryMap.get(btn.dataset.delPlayer);
    const confirmTxt = (s && s.gamesPlayed > 0) ? t('confirmDeletePlayerWithGames', { n: s.gamesPlayed }) : null;
    wireConfirmDelete(btn, async () => {
      const delId = btn.dataset.delPlayer;
      const nextPlayers = appState.players.filter(p => p.id !== delId);
      let groupsChanged = false;
      const nextGroups = appState.groups.map(g => {
        if (!Array.isArray(g.playerIds) || !g.playerIds.includes(delId)) return g;
        groupsChanged = true;
        return { ...g, playerIds: g.playerIds.filter(id => id !== delId) };
      });
      const ok = groupsChanged
        ? await saveKeysAtomic([['catan_players', nextPlayers], ['catan_groups', nextGroups]])
        : await saveKey('catan_players', nextPlayers);
      if (!ok) return;
      if (appState.editingPlayerId === delId) appState.editingPlayerId = null;
      await deletePlayerAvatar(delId);
      appState.players = nextPlayers;
      if (groupsChanged) appState.groups = nextGroups;
      renderPlayersView();
    }, confirmTxt);
  });
}

export function renderGroupsView() {
  const el = document.getElementById('sub-groups');
  const editGroup = appState.editingGroupId ? appState.groups.find(g => g.id === appState.editingGroupId) : null;
  if (appState.editingGroupId && !editGroup) appState.editingGroupId = null;

  const editBanner = editGroup ? `
    <div class="edit-banner">
      <span class="edit-banner-title">${escapeHtml(t('editingGroup'))}</span>
      <button type="button" id="btnCancelEditGroup" class="edit-banner-cancel">${escapeHtml(t('btnCancel'))}</button>
    </div>` : '';

  const memberOptions = appState.players.length === 0
    ? `<div class="empty-state">${escapeHtml(t('addPlayersFirst'))}</div>`
    : appState.players.map(p => {
      const checked = editGroup ? editGroup.playerIds.includes(p.id) : false;
      return `<label class="checkbox-row"><input type="checkbox" value="${escapeHtml(p.id)}" ${checked ? 'checked' : ''}>${renderPlayerAvatarHtml(p, { size: 'sm' })}${escapeHtml(p.name)}</label>`;
    }).join('');

  el.innerHTML = `
<div class="panel panel-narrow">
  ${editBanner}
  <div class="section-title">${escapeHtml(editGroup ? t('editGroupTitle') : t('createGroupTitle'))}</div>
  <input type="text" id="newGroupName" class="mb-12" aria-label="${escapeHtml(t('groupNamePlaceholder'))}" placeholder="${escapeHtml(t('groupNamePlaceholder'))}" maxlength="60" value="${editGroup ? escapeHtml(editGroup.name) : ''}">
  <div class="section-title section-title-compact">${escapeHtml(t('membersLabel'))}</div>
  <div id="groupMembersPicker" class="checkbox-list">${memberOptions}</div>
  <button class="btn btn-primary mt-10" id="btnAddGroup">${escapeHtml(editGroup ? t('btnSaveChanges') : t('btnCreateGroup'))}</button>
  <div class="inline-message" id="groupFormMsg"></div>
</div>
<div class="list-cards" id="groupsList"></div>`;

  if (editGroup) {
    document.getElementById('btnCancelEditGroup')?.addEventListener('click', () => {
      appState.editingGroupId = null;
      renderGroupsView();
    });
  }

  const handleSaveGroup = async () => {
    const name = document.getElementById('newGroupName').value.trim();
    const checked = [...document.querySelectorAll('#groupMembersPicker input:checked')].map(cb => cb.value);
    if (!name || checked.length === 0) { showInlineMessage('groupFormMsg', t('groupValidationMsg')); return; }
    clearInlineMessage('groupFormMsg');
    const saveGroupBtn = document.getElementById('btnAddGroup');
    const nextGroups = appState.groups.map(g => ({ ...g }));
    if (appState.editingGroupId) {
      const idx = nextGroups.findIndex(g => g.id === appState.editingGroupId);
      if (idx !== -1) {
        nextGroups[idx].name = name;
        nextGroups[idx].playerIds = checked;
      }
    } else {
      nextGroups.push({ id: uid(), name, playerIds: checked });
    }
    if (saveGroupBtn) saveGroupBtn.disabled = true;
    const ok = await saveKey('catan_groups', nextGroups);
    if (saveGroupBtn) saveGroupBtn.disabled = false;
    if (!ok) return;
    appState.groups = nextGroups;
    appState.editingGroupId = null;
    renderGroupsView();
  };
  document.getElementById('btnAddGroup').addEventListener('click', handleSaveGroup);
  document.getElementById('newGroupName')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); handleSaveGroup(); }
  });

  const listEl = document.getElementById('groupsList');
  if (appState.groups.length === 0) { listEl.innerHTML = `<div class="empty-state">${escapeHtml(t('noGroupsYet'))}</div>`; return; }
  listEl.innerHTML = appState.groups.map(g => {
    const names = g.playerIds.map(id => { const p = appState.players.find(pl => pl.id === id); return p ? p.name : t('deletedPlayer'); }).join(', ');
    const isEditingCard = Boolean(appState.editingGroupId && g.id === appState.editingGroupId);
    return `<div class="list-card${isEditingCard ? ' is-editing' : ''}">
  <div class="flex-1"><div class="list-card-name">${escapeHtml(g.name)}</div><div class="list-card-sub">${escapeHtml(names)}</div></div>
  <div class="inline-actions">
    <button type="button" class="btn-icon btn-icon-sm" data-edit-group="${escapeHtml(g.id)}" title="${escapeHtml(t('editGroupTitle'))}" aria-label="${escapeHtml(t('editGroupTitle'))}">✏️</button>
    <button type="button" class="btn-icon" data-del-group="${escapeHtml(g.id)}" title="${escapeHtml(t('btnDelete'))}" aria-label="${escapeHtml(t('btnDelete'))}">✕</button>
  </div>
</div>`;
  }).join('');

  listEl.querySelectorAll('[data-edit-group]').forEach(btn => {
    btn.addEventListener('click', () => {
      appState.editingGroupId = btn.dataset.editGroup;
      renderGroupsView();
      const formPanel = document.querySelector('#sub-groups .panel');
      if (formPanel && typeof formPanel.scrollIntoView === 'function') {
        try { formPanel.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (_) {}
      }
      const groupIn = document.getElementById('newGroupName');
      if (groupIn) {
        try { groupIn.focus({ preventScroll: true }); } catch (_) { try { groupIn.focus(); } catch (__) {} }
      }
    });
  });

  listEl.querySelectorAll('[data-del-group]').forEach(btn => {
    wireConfirmDelete(btn, async () => {
      const delId = btn.dataset.delGroup;
      const nextGroups = appState.groups.filter(g => g.id !== delId);
      const ok = await saveKey('catan_groups', nextGroups);
      if (!ok) return;
      if (appState.editingGroupId === delId) appState.editingGroupId = null;
      appState.groups = nextGroups;
      renderGroupsView();
    });
  });
}

let _captureActiveNewGameDraftFn = null;
let _statsListenersInitialized = false;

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

export function filterGamesForStats(games = [], filters = {}) {
  const { groupId = '', expansion = '', dateFrom = '', dateTo = '' } = filters || {};
  return (games || []).filter(g => {
    if (groupId === '__none__' && g.groupId) return false;
    if (groupId && groupId !== '__none__' && g.groupId !== groupId) return false;
    if (expansion && (g.expansion || 'Catán Estándar') !== expansion) return false;
    if (dateFrom && (!g.date || g.date < dateFrom)) return false;
    if (dateTo && (!g.date || g.date > dateTo)) return false;
    return true;
  });
}

let _histSearchTimer = null;

function _createEmptyPlayerAcc() {
  return {
    gamesPlayed: 0, wins: 0, sumPoints: 0, sumGoalPct: 0,
    totalCities: 0, totalSettlements: 0, totalSettlementsBuilt: 0,
    totalMetropolis: 0, totalCampeador: 0, totalEntreAmigos: 0,
    totalMerchants: 0, totalImprenta: 0, totalConstitucion: 0,
    totalForeignIslands: 0, totalMissionVp: 0, totalMissionBonuses: 0,
    totalDev: 0, totalKnights: 0, totalMonopolies: 0, totalInventions: 0, totalRoadCards: 0, totalVpDev: 0,
    longestRoads: 0, largestArmies: 0, portCaptains: 0,
    totalBotaVieja: 0, botaViejaWins: 0,
    colorMap: new Map()
  };
}

function _accumulatePlayerEntry(acc, e, isCyC, baseTargetVp, startsWithCity) {
  acc.gamesPlayed++;
  if (e.winner) acc.wins++;
  acc.sumPoints += (e.points || 0);
  const pob = e.settlements || 0;
  const ciu = e.cities || 0;
  const met = e.metropolis || 0;
  acc.totalSettlements += pob;
  acc.totalCities += ciu;
  acc.totalMetropolis += met;
  acc.totalSettlementsBuilt += startsWithCity
    ? (pob + Math.max(0, (ciu + (isCyC ? met : 0)) - 1))
    : (pob + ciu);
  acc.totalCampeador += (typeof e.campeador === 'number' ? e.campeador : (e.campeador ? 1 : 0));
  acc.totalEntreAmigos += (e.entreAmigos || 0);
  if (e.merchant) acc.totalMerchants++;
  if (e.imprenta) acc.totalImprenta++;
  if (e.constitucion) acc.totalConstitucion++;
  acc.totalForeignIslands += (e.foreignIslands || 0);
  acc.totalMissionVp += (e.missionVp || 0);
  acc.totalMissionBonuses += (e.missionBonuses || 0);
  acc.totalDev += (e.devCards || 0);
  acc.totalKnights += (e.knights || 0);
  acc.totalMonopolies += (e.monopolies || 0);
  acc.totalInventions += (e.inventions || 0);
  acc.totalRoadCards += (e.roadCards || 0);
  acc.totalVpDev += (e.vpDev || 0);
  if (e.longestRoad) acc.longestRoads++;
  if (e.largestArmy) acc.largestArmies++;
  if (e.portCaptain) acc.portCaptains++;
  if (e.botaVieja) {
    acc.totalBotaVieja++;
    if (e.winner) acc.botaViejaWins++;
  }
  const personalTarget = e.botaVieja ? (baseTargetVp + 1) : baseTargetVp;
  if (personalTarget > 0) acc.sumGoalPct += ((e.points || 0) / personalTarget) * 100;
  const cMeta = getPieceColorMeta(e.pieceColor);
  if (cMeta) {
    const cur = acc.colorMap.get(cMeta.id) || { ...cMeta, games: 0, wins: 0 };
    cur.games++;
    if (e.winner) cur.wins++;
    acc.colorMap.set(cMeta.id, cur);
  }
}

function _finalizePlayerAcc(acc) {
  const gp = acc.gamesPlayed;
  const colorList = [...acc.colorMap.values()].map(c => ({ ...c, winPct: c.games ? (c.wins / c.games) * 100 : 0 }));
  const favoriteColor = colorList.length
    ? [...colorList].sort((a, b) => (b.games - a.games) || (b.wins - a.wins))[0]
    : null;
  const winnersColors = colorList.filter(c => c.wins > 0);
  const bestColor = winnersColors.length
    ? [...winnersColors].sort((a, b) => (b.winPct - a.winPct) || (b.wins - a.wins) || (b.games - a.games))[0]
    : null;
  return {
    gamesPlayed: gp,
    wins: acc.wins,
    winPct: gp ? (acc.wins / gp) * 100 : 0,
    goalPct: gp ? (acc.sumGoalPct / gp) : 0,
    avgPoints: gp ? (acc.sumPoints / gp) : 0,
    favoriteColor,
    bestColor,
    colorBreakdown: colorList,
    totalCities: acc.totalCities,
    totalSettlements: acc.totalSettlements,
    totalSettlementsBuilt: acc.totalSettlementsBuilt,
    totalMetropolis: acc.totalMetropolis,
    totalCampeador: acc.totalCampeador,
    totalEntreAmigos: acc.totalEntreAmigos,
    totalMerchants: acc.totalMerchants,
    totalImprenta: acc.totalImprenta,
    totalConstitucion: acc.totalConstitucion,
    totalForeignIslands: acc.totalForeignIslands,
    totalMissionVp: acc.totalMissionVp,
    totalMissionBonuses: acc.totalMissionBonuses,
    totalDev: acc.totalDev,
    totalKnights: acc.totalKnights,
    totalMonopolies: acc.totalMonopolies,
    totalInventions: acc.totalInventions,
    totalRoadCards: acc.totalRoadCards,
    totalVpDev: acc.totalVpDev,
    longestRoads: acc.longestRoads,
    largestArmies: acc.largestArmies,
    portCaptains: acc.portCaptains,
    totalBotaVieja: acc.totalBotaVieja,
    botaViejaWins: acc.botaViejaWins
  };
}

export function computeAllPlayerStatsMap(gamesSource = null) {
  const games = gamesSource || appState.games || [];
  const accByPlayer = new Map();
  for (let gi = 0; gi < games.length; gi++) {
    const g = games[gi];
    const isCyC = (g.expansion === 'Ciudades y Caballeros' || g.expansion === 'Ciudades y Caballeros + Navegantes' || g.expansion === 'Ciudades y Caballeros + Mercaderes y Bárbaros');
    const baseTargetVp = g.targetVp || 10;
    const startsWithCity = getScenarioScoringContext(g.boardId, g.expansion).startsWithCity;
    const entries = g.entries || [];
    for (let ei = 0; ei < entries.length; ei++) {
      const e = entries[ei];
      if (!e || !e.playerId) continue;
      let acc = accByPlayer.get(e.playerId);
      if (!acc) { acc = _createEmptyPlayerAcc(); accByPlayer.set(e.playerId, acc); }
      _accumulatePlayerEntry(acc, e, isCyC, baseTargetVp, startsWithCity);
    }
  }
  const out = new Map();
  accByPlayer.forEach((acc, pid) => out.set(pid, _finalizePlayerAcc(acc)));
  return out;
}

export function computePlayerStats(playerId, gamesSource = null) {
  const games = gamesSource || appState.games || [];
  const acc = _createEmptyPlayerAcc();
  for (let gi = 0; gi < games.length; gi++) {
    const g = games[gi];
    const entries = g.entries || [];
    let isCyC = false, baseTargetVp = 10, startsWithCity = false, gameCtxInit = false;
    for (let ei = 0; ei < entries.length; ei++) {
      const e = entries[ei];
      if (!e || e.playerId !== playerId) continue;
      if (!gameCtxInit) {
        isCyC = (g.expansion === 'Ciudades y Caballeros' || g.expansion === 'Ciudades y Caballeros + Navegantes' || g.expansion === 'Ciudades y Caballeros + Mercaderes y Bárbaros');
        baseTargetVp = g.targetVp || 10;
        startsWithCity = getScenarioScoringContext(g.boardId, g.expansion).startsWithCity;
        gameCtxInit = true;
      }
      _accumulatePlayerEntry(acc, e, isCyC, baseTargetVp, startsWithCity);
    }
  }
  return _finalizePlayerAcc(acc);
}

export function computeColorStats(games = []) {
  const byColor = new Map();
  let taggedEntries = 0;
  let untaggedEntries = 0;
  (games || []).forEach(g => {
    const baseTargetVp = g.targetVp || 10;
    (g.entries || []).forEach(e => {
      const meta = getPieceColorMeta(e.pieceColor);
      if (!meta) {
        untaggedEntries++;
        return;
      }
      taggedEntries++;
      const cur = byColor.get(meta.id) || {
        ...meta,
        gamesPlayed: 0,
        wins: 0,
        sumPoints: 0,
        sumGoalPct: 0,
        byPlayer: new Map()
      };
      cur.gamesPlayed++;
      if (e.winner) cur.wins++;
      cur.sumPoints += (e.points || 0);
      const personalTarget = e.botaVieja ? (baseTargetVp + 1) : baseTargetVp;
      if (personalTarget > 0) cur.sumGoalPct += ((e.points || 0) / personalTarget) * 100;
      const pName = e.name || e.playerName || 'Jugador';
      cur.byPlayer.set(pName, (cur.byPlayer.get(pName) || 0) + 1);
      byColor.set(meta.id, cur);
    });
  });

  const colors = [...byColor.values()].map(c => {
    const topP = [...c.byPlayer.entries()].sort((a, b) => b[1] - a[1])[0];
    return {
      id: c.id,
      name: c.name,
      hex: c.hex,
      gamesPlayed: c.gamesPlayed,
      wins: c.wins,
      winPct: c.gamesPlayed ? (c.wins / c.gamesPlayed) * 100 : 0,
      avgPoints: c.gamesPlayed ? (c.sumPoints / c.gamesPlayed) : 0,
      goalPct: c.gamesPlayed ? (c.sumGoalPct / c.gamesPlayed) : 0,
      topPlayerName: topP ? topP[0] : null,
      topPlayerGames: topP ? topP[1] : 0
    };
  }).sort((a, b) => (b.winPct - a.winPct) || (b.wins - a.wins) || (b.gamesPlayed - a.gamesPlayed));

  return { colors, taggedEntries, untaggedEntries };
}

function buildStatBarSvg(rows, getPct, getValText, maxPct = 100, refLinePct = null, ariaTitle = '') {
  const compact = rows.length > 10;
  const barRowH = compact ? 24 : 28;
  const rectH = compact ? 13 : 15;
  const rectY = compact ? 3 : 4;
  const textY = compact ? 13.5 : 15;
  const barPadTop = 8;
  const labelW = 104;
  const trackW = 180;
  const valW = 108;
  const barW = labelW + trackW + valW;
  const h = barPadTop + rows.length * barRowH + 6;
  let body = '';
  if (refLinePct !== null && maxPct > 0) {
    const rx = labelW + (refLinePct / maxPct) * trackW;
    body += `<line x1="${rx.toFixed(1)}" y1="${barPadTop - 4}" x2="${rx.toFixed(1)}" y2="${h - 4}" stroke="#8F6A1E" stroke-width="1" stroke-dasharray="3,3" opacity="0.6"/>`;
  }
  const summaryParts = [];
  rows.forEach((item, idx) => {
    const y = barPadTop + idx * barRowH;
    const pct = Math.max(0, Math.min(maxPct, getPct(item)));
    const fillW = Math.max(pct > 0 ? 4 : 0, (pct / maxPct) * trackW);
    const color = sanitizeColor(item.player.color);
    const shortName = item.player.name.length > 13 ? item.player.name.slice(0, 12) + '…' : item.player.name;
    const valText = getValText(item);
    summaryParts.push(`${item.player.name}: ${valText}`);
    body += `<text x="${labelW - 8}" y="${y + textY}" text-anchor="end" font-size="11.5" font-weight="600" fill="var(--ink)">${escapeHtml(shortName)}</text>`;
    body += `<rect x="${labelW}" y="${y + rectY}" width="${trackW}" height="${rectH}" rx="4" fill="var(--chart-track, rgba(42,38,32,0.09))"/>`;
    if (fillW > 0) {
      const strokeAttr = color.toLowerCase() === '#e8dcc0' ? ' stroke="rgba(42,38,32,0.45)" stroke-width="1"' : '';
      body += `<rect x="${labelW}" y="${y + rectY}" width="${fillW.toFixed(1)}" height="${rectH}" rx="4" fill="${color}" opacity="0.92"${strokeAttr}/>`;
    }
    body += `<text x="${labelW + trackW + 8}" y="${y + textY}" font-size="11" font-weight="700" fill="var(--ink)">${escapeHtml(valText)}</text>`;
  });
  const fallbackTitle = t('chartBarFallbackTitle');
  const chartLabel = `${ariaTitle || fallbackTitle}: ${summaryParts.join('; ')}`;
  return `<svg class="stats-svg-chart" viewBox="0 0 ${barW} ${h}" role="img" aria-label="${escapeHtml(chartLabel)}">${body}</svg>`;
}

export function buildColorUsageCardHtml(games = [], precomputedColorStats = null) {
  const colorStatsData = precomputedColorStats || computeColorStats(games);
  if (!colorStatsData.colors.length) return '';
  const colorBarLabel = c => `${tColor(c)} [${tColorAbbr(c)}]`;
  const cRowsUsage = [...colorStatsData.colors]
    .sort((a, b) => (b.gamesPlayed - a.gamesPlayed) || (b.wins - a.wins))
    .map(c => ({ player: { name: colorBarLabel(c), color: c.hex }, stats: c }));
  const maxUses = Math.max(1, ...colorStatsData.colors.map(c => c.gamesPlayed));
  const colorUsageSvg = buildStatBarSvg(
    cRowsUsage,
    x => x.stats.gamesPlayed,
    x => `${x.stats.gamesPlayed}× · ${x.stats.goalPct.toFixed(0)}% ${t('chartMetaWord')}`,
    maxUses,
    null
  );
  return `<div class="stats-chart-card">
    <div class="stats-chart-title">${escapeHtml(t('chartColorUsage'))}</div>
    <div class="stats-chart-sub">${escapeHtml(t('chartColorUsageSubPrefix'))} ${colorStatsData.colors.map(c => `${escapeHtml(tColor(c))}: ${escapeHtml(c.topPlayerName || '—')} (${c.topPlayerGames})`).slice(0, 4).join(' · ')}</div>
    ${colorUsageSvg}
  </div>`;
}

export function buildStatsChartsHtml(playerStats, games = [], opts = {}) {
  const active = playerStats.filter(item => item.stats.gamesPlayed > 0);
  if (!active.length || !games.length) return '';

  const totalGames = games.length;
  const byWins = [...active].sort((a, b) => (b.stats.wins - a.stats.wins) || (b.stats.winPct - a.stats.winPct));
  const byWinPct = [...active].sort((a, b) => (b.stats.winPct - a.stats.winPct) || (b.stats.wins - a.stats.wins));
  const byGoal = [...active].sort((a, b) => (b.stats.goalPct - a.stats.goalPct) || (b.stats.avgPoints - a.stats.avgPoints));

  const expCounts = new Map();
  games.forEach(g => {
    const label = g.expansion || 'Catán Estándar';
    expCounts.set(label, (expCounts.get(label) || 0) + 1);
  });
  const topExp = [...expCounts.entries()].sort((a, b) => b[1] - a[1])[0];
  const avgGoalAll = active.reduce((acc, x) => acc + x.stats.goalPct, 0) / active.length;
  const topLeader = byWins[0];

  const vpUnit = getLang() === 'en' ? 'VP' : 'PV';
  const kpiHtml = `<div class="stats-kpi-strip">
    <div class="stats-kpi-card"><span class="stats-kpi-label">${escapeHtml(t('kpiGames'))}</span><b class="stats-kpi-value">${totalGames}</b></div>
    <div class="stats-kpi-card"><span class="stats-kpi-label">${escapeHtml(t('kpiLeader'))}</span><b class="stats-kpi-value">${escapeHtml(topLeader.player.name)} (${topLeader.stats.wins})</b></div>
    <div class="stats-kpi-card"><span class="stats-kpi-label">${escapeHtml(t('kpiAvgGoal'))}</span><b class="stats-kpi-value">${avgGoalAll.toFixed(1)}%</b></div>
    <div class="stats-kpi-card"><span class="stats-kpi-label">${escapeHtml(t('kpiFavMode'))}</span><b class="stats-kpi-value">${escapeHtml(topExp ? tExpansion(topExp[0]) : '—')}</b></div>
  </div>`;

  // 1. Gráficas horizontales: Tasa de Victoria + Rendimiento Promedio
  const winnersByWinPct = byWinPct.filter(x => x.stats.wins > 0);
  const zeroWinCount = active.length - winnersByWinPct.length;
  const winChartSub = winnersByWinPct.length > 0
    ? (zeroWinCount > 0 ? t('chartWinRateSubSome', { n: zeroWinCount }) : t('chartWinRateSubAll'))
    : '';
  const winChartSvg = winnersByWinPct.length > 0
    ? buildStatBarSvg(
      winnersByWinPct,
      x => x.stats.winPct,
      x => `${x.stats.winPct.toFixed(0)}% (${x.stats.wins}/${x.stats.gamesPlayed})`,
      100,
      null,
      t('chartWinPct')
    )
    : `<div class="h2h-empty">${escapeHtml(t('chartWinRateEmpty'))}</div>`;

  const maxGoal = Math.max(110, ...byGoal.map(x => Math.ceil(x.stats.goalPct / 10) * 10));
  const goalChartSvg = buildStatBarSvg(
    byGoal,
    x => x.stats.goalPct,
    x => `${x.stats.goalPct.toFixed(0)}% · ${x.stats.avgPoints.toFixed(1)} ${vpUnit}`,
    maxGoal,
    100,
    t('chartGoalPct')
  );

  // 2. Gráfica de tendencia: evolución de % Meta PV por partida (últimas 15 partidas)
  let trendCardHtml = '';
  if (games.length >= 2) {
    const chrono = [...games]
      .sort((a, b) => (a.date || '').localeCompare(b.date || ''))
      .slice(-15);
    const padL = 44, padR = 20, padT = 16, padB = 26;
    const plotW = 740, plotH = 158;
    const svgW = padL + plotW + padR;
    const svgH = padT + plotH + padB;

    const series = active.map(({ player }) => {
      const pts = [];
      chrono.forEach((g, idx) => {
        const entry = g.entries.find(e => e.playerId === player.id);
        if (!entry) return;
        const target = (g.targetVp || 10) + (entry.botaVieja ? 1 : 0);
        const pct = target > 0 ? ((entry.points || 0) / target) * 100 : 0;
        pts.push({ idx, pct, points: entry.points || 0, date: g.date || `#${idx + 1}`, winner: !!entry.winner });
      });
      return { player, pts };
    }).filter(s => s.pts.length > 0);

    const maxY = Math.max(110, ...series.flatMap(s => s.pts.map(p => Math.ceil(p.pct / 10) * 10)));
    const xAt = (idx) => padL + (chrono.length === 1 ? plotW / 2 : (idx / (chrono.length - 1)) * plotW);
    const yAt = (val) => padT + plotH - (Math.max(0, Math.min(maxY, val)) / maxY) * plotH;

    let grid = '';
    [0, 50, 100].forEach(tick => {
      if (tick > maxY) return;
      const y = yAt(tick);
      const isGoal = tick === 100;
      grid += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${padL + plotW}" y2="${y.toFixed(1)}" stroke="${isGoal ? 'var(--brass-dark)' : 'var(--chart-grid, rgba(42,38,32,0.14))'}" stroke-width="${isGoal ? '1.3' : '1'}" ${isGoal ? 'stroke-dasharray="4,3"' : ''}/>`;
      grid += `<text x="${padL - 6}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" font-size="10" fill="${isGoal ? 'var(--brass-dark)' : 'var(--ink-soft)'}" font-weight="${isGoal ? '700' : '500'}">${tick}%</text>`;
    });

    chrono.forEach((g, idx) => {
      if (chrono.length > 8 && idx !== 0 && idx !== chrono.length - 1 && idx % 2 !== 0) return;
      const x = xAt(idx);
      const lbl = g.date ? g.date.slice(5) : `#${idx + 1}`;
      grid += `<text x="${x.toFixed(1)}" y="${svgH - 6}" text-anchor="middle" font-size="9.5" fill="var(--ink-soft)">${escapeHtml(lbl)}</text>`;
    });

    let lines = '';
    series.forEach(({ player, pts }) => {
      const color = sanitizeColor(player.color);
      if (pts.length >= 2) {
        const d = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xAt(p.idx).toFixed(1)},${yAt(p.pct).toFixed(1)}`).join(' ');
        lines += `<path d="${d}" fill="none" stroke="${color}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" opacity="0.9"/>`;
      }
      pts.forEach(p => {
        lines += `<circle cx="${xAt(p.idx).toFixed(1)}" cy="${yAt(p.pct).toFixed(1)}" r="${p.winner ? '4.4' : '3.2'}" fill="${color}" stroke="${p.winner ? '#FFFDF5' : 'none'}" stroke-width="1.4"><title>${escapeHtml(player.name)} (${escapeHtml(p.date)}): ${p.points} PV (${p.pct.toFixed(0)}%)${p.winner ? ' 🏆' : ''}</title></circle>`;
      });
    });

    const legendHtml = series.map(({ player }) =>
      `<span class="stats-chart-legend-item"><span class="color-dot" style="background:${sanitizeColor(player.color)}"></span>${escapeHtml(player.name)}</span>`
    ).join('');

    trendCardHtml = `<div class="stats-chart-card stats-chart-card--wide">
      <div class="stats-chart-title">${escapeHtml(t('chartTrend', { n: chrono.length }))}</div>
      <svg class="stats-svg-chart" viewBox="0 0 ${svgW} ${svgH}" role="img" aria-label="${escapeHtml(t('chartTrend', { n: chrono.length }))}">${grid}${lines}</svg>
      <div class="stats-chart-legend">${legendHtml}</div>
    </div>`;
  }

  // 3. Estadísticas globales por color de ficha (independiente del jugador)
  const colorStatsData = opts.colorStatsData || computeColorStats(games);
  let colorWinCardHtml = '';
  let colorUsageCardHtml = '';
  if (colorStatsData.colors.length > 0) {
    const colorBarLabel = c => `${tColor(c)} [${tColorAbbr(c)}]`;
    const cRowsWin = colorStatsData.colors.map(c => ({ player: { name: colorBarLabel(c), color: c.hex }, stats: c }));
    const colorWinSvg = buildStatBarSvg(
      cRowsWin,
      x => x.stats.winPct,
      x => `${x.stats.winPct.toFixed(0)}% (${x.stats.wins}/${x.stats.gamesPlayed})`,
      100,
      null
    );
    const untaggedHint = colorStatsData.untaggedEntries > 0
      ? t('chartUntagged', { n: colorStatsData.untaggedEntries })
      : '';
    const topWinnerColor = colorStatsData.colors[0];
    colorWinCardHtml = `<div class="stats-chart-card">
      <div class="stats-chart-title">${escapeHtml(t('chartColorWins'))}</div>
      <div class="stats-chart-sub">${t('chartColorLeader', { name: escapeHtml(tColor(topWinnerColor)), pct: topWinnerColor.winPct.toFixed(0) })}${escapeHtml(untaggedHint)}</div>
      ${colorWinSvg}
    </div>`;
    if (!opts.omitColorUsage) {
      colorUsageCardHtml = buildColorUsageCardHtml(games, colorStatsData);
    }
  }

  const winRateCardHtml = `<div class="stats-chart-card">
      <div class="stats-chart-title">${escapeHtml(t('chartWinRate'))}</div>
      ${winChartSub ? `<div class="stats-chart-sub">${escapeHtml(winChartSub)}</div>` : ''}
      ${winChartSvg}
    </div>`;
  const goalCardHtml = `<div class="stats-chart-card">
      <div class="stats-chart-title">${escapeHtml(t('chartAvgGoal'))}</div>
      ${goalChartSvg}
    </div>`;

  // Stack win-rate + color-wins on the left so their combined height balances the taller all-players goal card on the right
  const leftStackHtml = colorWinCardHtml
    ? `<div class="stats-col-stack">${winRateCardHtml}${colorWinCardHtml}</div>`
    : winRateCardHtml;

  return `${kpiHtml}<div class="stats-charts-grid">
    ${leftStackHtml}
    ${goalCardHtml}
    ${colorUsageCardHtml}
    ${trendCardHtml}
  </div>`;
}

export function computePlayerColorMatrix(players = [], games = []) {
  const usedColorIds = new Set();
  const byPlayer = new Map();
  (games || []).forEach(g => {
    (g.entries || []).forEach(e => {
      const meta = getPieceColorMeta(e.pieceColor);
      if (!meta || !e.playerId) return;
      usedColorIds.add(meta.id);
      if (!byPlayer.has(e.playerId)) byPlayer.set(e.playerId, new Map());
      const pMap = byPlayer.get(e.playerId);
      const cell = pMap.get(meta.id) || { games: 0, wins: 0, sumPoints: 0 };
      cell.games++;
      if (e.winner) cell.wins++;
      cell.sumPoints += (e.points || 0);
      pMap.set(meta.id, cell);
    });
  });

  const colors = CATAN_PIECE_COLORS.filter(c => usedColorIds.has(c.id));
  const rows = (players || [])
    .filter(p => byPlayer.has(p.id))
    .map(p => {
      const raw = byPlayer.get(p.id);
      const cells = {};
      let totalGames = 0;
      let totalWins = 0;
      colors.forEach(c => {
        const d = raw.get(c.id);
        if (d) {
          totalGames += d.games;
          totalWins += d.wins;
        }
        cells[c.id] = d
          ? { games: d.games, wins: d.wins, winPct: (d.wins / d.games) * 100, avgPoints: d.sumPoints / d.games }
          : null;
      });
      return { player: p, cells, totalGames, totalWins };
    })
    .sort((a, b) => (b.totalGames - a.totalGames) || (b.totalWins - a.totalWins) || a.player.name.localeCompare(b.player.name));

  return { colors, rows };
}

export function computeHeadToHead(playerAId, playerBId, games = []) {
  const res = {
    sharedGames: 0,
    aAhead: 0, bAhead: 0, ties: 0,
    aWins: 0, bWins: 0, otherWins: 0,
    aAvgPts: 0, bAvgPts: 0,
    aGoalPct: 0, bGoalPct: 0,
    recentDuels: []
  };
  if (!playerAId || !playerBId || playerAId === playerBId) return res;
  let sumAPts = 0, sumBPts = 0, sumAGoal = 0, sumBGoal = 0;
  (games || []).forEach(g => {
    const eA = (g.entries || []).find(e => e.playerId === playerAId);
    const eB = (g.entries || []).find(e => e.playerId === playerBId);
    if (!eA || !eB) return;
    res.sharedGames++;
    const baseVp = g.targetVp || 10;
    const ptsA = eA.points || 0;
    const ptsB = eB.points || 0;
    sumAPts += ptsA;
    sumBPts += ptsB;
    const tgtA = baseVp + (eA.botaVieja ? 1 : 0);
    const tgtB = baseVp + (eB.botaVieja ? 1 : 0);
    if (tgtA > 0) sumAGoal += (ptsA / tgtA) * 100;
    if (tgtB > 0) sumBGoal += (ptsB / tgtB) * 100;

    if (eA.winner) res.aWins++;
    else if (eB.winner) res.bWins++;
    else res.otherWins++;

    if (eA.winner && !eB.winner) res.aAhead++;
    else if (eB.winner && !eA.winner) res.bAhead++;
    else if (ptsA > ptsB) res.aAhead++;
    else if (ptsB > ptsA) res.bAhead++;
    else res.ties++;

    res.recentDuels.push({
      date: g.date || '',
      expansion: g.expansion || 'Catán Estándar',
      boardLabel: g.boardId ? tTemplateLabel(g.boardId) : (g.boardName || ''),
      ptsA,
      ptsB,
      winA: !!eA.winner,
      winB: !!eB.winner
    });
  });
  res.recentDuels.sort((x, y) => (y.date || '').localeCompare(x.date || ''));
  if (res.sharedGames > 0) {
    res.aAvgPts = sumAPts / res.sharedGames;
    res.bAvgPts = sumBPts / res.sharedGames;
    res.aGoalPct = sumAGoal / res.sharedGames;
    res.bGoalPct = sumBGoal / res.sharedGames;
  }
  return res;
}

export function buildPlayerColorMatrixHtml(players, games) {
  const { colors, rows } = computePlayerColorMatrix(players, games);
  if (!colors.length || !rows.length) return '';

  const headCols = colors.map(c =>
    `<th class="cell-center" title="${escapeHtml(tColor(c))}"><span class="color-dot piece-color-dot" style="background:${c.hex}"></span><span>${escapeHtml(tColor(c))}</span><span class="color-abbr-tag">${escapeHtml(tColorAbbr(c))}</span></th>`
  ).join('');

  const bodyRows = rows.map(({ player, cells }) => {
    const tds = colors.map(c => {
      const d = cells[c.id];
      if (!d) return `<td class="cell-center matrix-cell-empty">—</td>`;
      const strong = d.wins > 0 && d.winPct >= 50 ? ' matrix-cell-strong' : '';
      const tip = `${player.name} (${tColor(c)}): ${d.wins}/${d.games} (${d.winPct.toFixed(0)}%) · ${d.avgPoints.toFixed(1)}`;
      return `<td class="cell-center${strong}" title="${escapeHtml(tip)}"><b>${d.wins}/${d.games}</b><span class="matrix-pct">${d.winPct.toFixed(0)}%</span></td>`;
    }).join('');
    return `<tr><td><span class="color-dot" style="background:${sanitizeColor(player.color)}"></span>${escapeHtml(player.name)}</td>${tds}</tr>`;
  }).join('');

  return `<div class="stats-chart-card">
    <div class="stats-chart-title">${escapeHtml(t('matrixTitle'))}</div>
    <div class="stats-chart-sub">${escapeHtml(t('matrixSub'))}</div>
    <div class="matrix-wrap"><table class="data-table matrix-table"><thead><tr><th>${escapeHtml(t('colPlayer'))}</th>${headCols}</tr></thead><tbody>${bodyRows}</tbody></table></div>
  </div>`;
}

export function buildHeadToHeadHtml(players, games, h2hState) {
  if (!players || players.length < 2 || !games || !games.length) return '';
  const ids = players.map(p => p.id);
  let aId = ids.includes(h2hState.a) ? h2hState.a : ids[0];
  let bId = (ids.includes(h2hState.b) && h2hState.b !== aId) ? h2hState.b : (ids.find(id => id !== aId) || '');
  h2hState.a = aId;
  h2hState.b = bId;

  const pA = players.find(p => p.id === aId);
  const pB = players.find(p => p.id === bId);
  const h = computeHeadToHead(aId, bId, games);

  const optsFor = (selectedId, excludeId) => players.map(p =>
    `<option value="${escapeHtml(p.id)}" ${p.id === selectedId ? 'selected' : ''} ${p.id === excludeId ? 'disabled' : ''}>${escapeHtml(p.name)}</option>`
  ).join('');

  let bodyHtml = '';
  if (h.sharedGames === 0) {
    bodyHtml = `<div class="h2h-empty">${t('h2hEmpty', { a: escapeHtml(pA.name), b: escapeHtml(pB.name) })}</div>`;
  } else {
    const colA = sanitizeColor(pA.color);
    const colB = sanitizeColor(pB.color);
    const total = h.sharedGames;
    const wA = (h.aAhead / total) * 320;
    const wTie = (h.ties / total) * 320;
    const wB = (h.bAhead / total) * 320;
    const barSvg = `<svg class="h2h-bar-svg" viewBox="0 0 320 18" preserveAspectRatio="none" role="img" aria-label="${escapeHtml(t('h2hTitle'))}">
      <rect x="0" y="2" width="320" height="14" rx="7" fill="rgba(42,38,32,0.12)"/>
      ${wA > 0 ? `<rect x="0" y="2" width="${wA.toFixed(1)}" height="14" rx="4" fill="${colA}"/>` : ''}
      ${wTie > 0 ? `<rect x="${wA.toFixed(1)}" y="2" width="${wTie.toFixed(1)}" height="14" fill="#9A8F7A"/>` : ''}
      ${wB > 0 ? `<rect x="${(wA + wTie).toFixed(1)}" y="2" width="${wB.toFixed(1)}" height="14" rx="4" fill="${colB}"/>` : ''}
    </svg>`;

    const recentList = (h.recentDuels || []).slice(0, 5);
    const recentHtml = recentList.length > 0 ? `
      <div class="h2h-recent">
        <div class="h2h-recent-title">${escapeHtml(t('h2hRecentTitle'))}</div>
        ${recentList.map(d => {
          const scoreA = `${d.winA ? '🏆 ' : ''}${d.ptsA}`;
          const scoreB = `${d.ptsB}${d.winB ? ' 🏆' : ''}`;
          const clsA = (d.winA || (!d.winB && d.ptsA > d.ptsB)) ? ' class="h2h-score-lead"' : '';
          const clsB = (d.winB || (!d.winA && d.ptsB > d.ptsA)) ? ' class="h2h-score-lead"' : '';
          const meta = d.boardLabel || tExpansion(d.expansion);
          return `<div class="h2h-recent-row">
            <span class="h2h-recent-date">${escapeHtml(d.date || t('noDate'))}</span>
            <span class="h2h-recent-mode" title="${escapeHtml(tExpansion(d.expansion))}">${escapeHtml(meta)}</span>
            <span class="h2h-recent-score"><b${clsA}>${scoreA}</b> – <b${clsB}>${scoreB}</b></span>
          </div>`;
        }).join('')}
      </div>` : '';

    bodyHtml = `
      <div class="h2h-headline">
        <span><span class="color-dot" style="background:${colA}"></span><b>${escapeHtml(pA.name)}</b> (${h.aAhead})</span>
        <span class="h2h-vs-count">${h.sharedGames} ${h.sharedGames === 1 ? t('h2hDuelSingular') : t('h2hDuelPlural')}${h.ties ? t('h2hTies', { n: h.ties }) : ''}</span>
        <span>(${h.bAhead}) <b>${escapeHtml(pB.name)}</b><span class="color-dot h2h-dot-right" style="background:${colB}"></span></span>
      </div>
      ${barSvg}
      <div class="h2h-summary-grid">
        <div class="h2h-stat-box"><span>${escapeHtml(t('h2hDirectWins'))}</span><b>${h.aWins} – ${h.bWins}</b>${h.otherWins ? `<small>${escapeHtml(t('h2hOtherWinner', { n: h.otherWins }))}</small>` : ''}</div>
        <div class="h2h-stat-box"><span>${escapeHtml(t('h2hAvgVp'))}</span><b>${h.aAvgPts.toFixed(1)} – ${h.bAvgPts.toFixed(1)}</b></div>
        <div class="h2h-stat-box"><span>${escapeHtml(t('h2hAvgGoal'))}</span><b>${h.aGoalPct.toFixed(0)}% – ${h.bGoalPct.toFixed(0)}%</b></div>
      </div>
      ${recentHtml}`;
  }

  return `<div class="stats-chart-card" id="statsH2HCard">
    <div class="stats-chart-title">${escapeHtml(t('h2hTitle'))}</div>
    <div class="stats-chart-sub">${escapeHtml(t('h2hSub'))}</div>
    <div class="h2h-pickers">
      <select id="h2hSelectA" aria-label="${escapeHtml(t('colPlayer'))} A">${optsFor(aId, bId)}</select>
      <span class="h2h-vs">vs</span>
      <select id="h2hSelectB" aria-label="${escapeHtml(t('colPlayer'))} B">${optsFor(bId, aId)}</select>
    </div>
    ${bodyHtml}
  </div>`;
}

export function getVisibleStatsColumns(filteredGames = [], filters = {}) {
  const exp = (filters && filters.expansion) || '';
  const exps = new Set((filteredGames || []).map(g => g.expansion || 'Catán Estándar'));
  const isCycExp = e => e === 'Ciudades y Caballeros' || e === 'Ciudades y Caballeros + Navegantes' || e === 'Ciudades y Caballeros + Mercaderes y Bárbaros' || e === 'Personalizado';
  const isNavExp = e => e === 'Navegantes' || e === 'Ciudades y Caballeros + Navegantes' || e === 'Navegantes + Mercaderes y Bárbaros' || e === 'Personalizado';

  const isEpOnly = exp === 'Exploradores y Piratas' || (filteredGames.length > 0 && [...exps].every(e => e === 'Exploradores y Piratas'));
  const isCycOnly = exp === 'Ciudades y Caballeros' || exp === 'Ciudades y Caballeros + Navegantes' || exp === 'Ciudades y Caballeros + Mercaderes y Bárbaros'
    || (filteredGames.length > 0 && [...exps].every(e => e === 'Ciudades y Caballeros' || e === 'Ciudades y Caballeros + Navegantes' || e === 'Ciudades y Caballeros + Mercaderes y Bárbaros'));

  const showCyC = exp ? isCycExp(exp) : (filteredGames.length === 0 || [...exps].some(isCycExp));
  const showNav = exp ? isNavExp(exp) : (filteredGames.length === 0 || [...exps].some(isNavExp));
  const showEpMissions = isEpOnly || filteredGames.some(g => g.expansion === 'Exploradores y Piratas' || (g.entries || []).some(e => (e.missionVp || 0) > 0 || (e.missionBonuses || 0) > 0));
  const showDevCards = !isCycOnly && !isEpOnly;
  const showLongestRoad = !isEpOnly;
  const hasEntreAmigos = filteredGames.length === 0 || filteredGames.some(g => g.entreAmigos || (g.entries || []).some(e => (e.entreAmigos || 0) > 0));
  const hasPortCaptain = filteredGames.length === 0 || filteredGames.some(g => g.portCaptain || (g.entries || []).some(e => e.portCaptain));
  const hasBotaVieja = filteredGames.length === 0 || filteredGames.some(g => g.botaVieja || (g.entries || []).some(e => e.botaVieja));
  const showPortCaptain = !isEpOnly && hasPortCaptain;
  const showBotaVieja = !isEpOnly && hasBotaVieja;

  const cols = [
    { key: 'name', label: t('colPlayer'), sortable: true, render: (p) => `<td><button type="button" class="stats-player-link" data-open-player-profile="${escapeHtml(p.id)}" title="${escapeHtml(t('profileOpenTitle', { name: p.name }))}">${renderPlayerAvatarHtml(p, { size: 'sm' })}<span>${escapeHtml(p.name)}</span></button></td>` },
    { key: 'favoriteColor', label: t('colFavColor'), sortable: false,
      render: (p, s) => {
        const fav = s.favoriteColor;
        const best = s.bestColor;
        const favName = fav ? tColor(fav) : '';
        const bestName = best ? tColor(best) : '';
        const tip = fav
          ? `${favName} (${fav.wins}/${fav.games})${best ? ` · ★ ${bestName} (${best.winPct.toFixed(0)}%)` : ''}`
          : t('statsNoColorsYet');
        return fav
          ? `<td class="fav-color-cell" title="${escapeHtml(tip)}"><span class="color-dot" style="background:${fav.hex}"></span>${escapeHtml(favName)} <span class="stat-sub-pct">(${fav.games})</span></td>`
          : `<td class="fav-color-cell" title="${escapeHtml(tip)}">—</td>`;
      }
    },
    { key: 'gamesPlayed', label: t('colGames'), sortable: true, render: (p, s) => `<td>${s.gamesPlayed}</td>` },
    { key: 'wins', label: t('colWins'), sortable: true, render: (p, s) => `<td>${s.wins}</td>` },
    { key: 'winPct', label: t('colWinPct'), sortable: true, render: (p, s) => `<td>${s.winPct.toFixed(0)}%</td>` },
    { key: 'goalPct', label: t('colGoalPct'), sortable: true, render: (p, s) => `<td><b>${s.goalPct.toFixed(1)}%</b></td>` },
    { key: 'avgPoints', label: t('colAvgPts'), sortable: true, render: (p, s) => `<td>${s.avgPoints.toFixed(1)}</td>` },
    { key: 'totalCities', label: isEpOnly ? t('colHarborSett') : t('colCities'), sortable: true, render: (p, s) => `<td>${s.totalCities}</td>` },
    { key: 'totalSettlements', label: t('colSettlements'), sortable: true,
      render: (p, s) => `<td>${s.totalSettlements} <span class="stat-sub-built">(${s.totalSettlementsBuilt})</span></td>`
    }
  ];

  if (showCyC) {
    cols.push(
      { key: 'totalMetropolis', label: t('colMetropolis'), sortable: true, render: (p, s) => `<td>${s.totalMetropolis}</td>` },
      { key: 'totalCampeador', label: t('colCampeador'), sortable: true, render: (p, s) => `<td>${s.totalCampeador}</td>` }
    );
  }
  if (showEpMissions) {
    cols.push(
      { key: 'totalMissionVp', label: t('colMissionVp'), sortable: true, render: (p, s) => `<td>${s.totalMissionVp || 0}</td>` },
      { key: 'totalMissionBonuses', label: t('colMissionBonuses'), sortable: true, render: (p, s) => `<td>${s.totalMissionBonuses || 0}</td>` }
    );
  }
  if (hasEntreAmigos) {
    cols.push({ key: 'totalEntreAmigos', label: t('colEntreAmigos'), sortable: true, render: (p, s) => `<td>${s.totalEntreAmigos || 0}</td>` });
  }
  if (showNav) {
    cols.push({ key: 'totalForeignIslands', label: t('colForeignIslands'), sortable: true, render: (p, s) => `<td>${s.totalForeignIslands}</td>` });
  }
  if (showCyC) {
    cols.push(
      { key: 'totalMerchants', label: t('colMerchants'), sortable: true, render: (p, s) => `<td>${s.totalMerchants}</td>` },
      { key: 'totalImprenta', label: t('colImprenta'), sortable: true, render: (p, s) => `<td>${s.totalImprenta}</td>` },
      { key: 'totalConstitucion', label: t('colConstitucion'), sortable: true, render: (p, s) => `<td>${s.totalConstitucion}</td>` }
    );
  }
  if (showDevCards) {
    cols.push(
      { key: 'totalKnights', label: t('colKnights'), sortable: true, render: (p, s) => `<td>${s.totalKnights}</td>` },
      { key: 'totalMonopolies', label: t('colMonopolies'), sortable: true, render: (p, s) => `<td>${s.totalMonopolies}</td>` },
      { key: 'totalInventions', label: t('colInventions'), sortable: true, render: (p, s) => `<td>${s.totalInventions}</td>` },
      { key: 'totalRoadCards', label: t('colRoadCards'), sortable: true, render: (p, s) => `<td>${s.totalRoadCards || 0}</td>` },
      { key: 'totalVpDev', label: t('colVpDev'), sortable: true, render: (p, s) => `<td>${s.totalVpDev}</td>` },
      { key: 'totalDev', label: t('colDevTotal'), sortable: true, render: (p, s) => `<td>${s.totalDev}</td>` }
    );
  }
  if (showLongestRoad) {
    cols.push({ key: 'longestRoads', label: '🛣️', sortable: true, title: t('colLongestRoad'), render: (p, s) => `<td>${s.longestRoads}</td>` });
  }
  if (showDevCards) {
    cols.push({ key: 'largestArmies', label: '⚔️', sortable: true, title: t('colLargestArmy'), render: (p, s) => `<td>${s.largestArmies}</td>` });
  }
  if (showPortCaptain) {
    cols.push({ key: 'portCaptains', label: '⚓', sortable: true, title: t('colPortCaptain'), render: (p, s) => `<td>${s.portCaptains}</td>` });
  }
  if (showBotaVieja) {
    cols.push({
      key: 'totalBotaVieja',
      label: '👢',
      sortable: true,
      title: t('colBootAggTitle'),
      render: (p, s) => {
        const n = s.totalBotaVieja || 0;
        const w = s.botaViejaWins || 0;
        const cellTitle = w > 0 ? t('colBootCellWinsTitle', { n, w }) : t('colBootCellTitle', { n });
        return `<td title="${escapeHtml(cellTitle)}">${n}${w > 0 ? ` <span class="stat-sub-pct">(🏆${w})</span>` : ''}</td>`;
      }
    });
  }
  return cols;
}

export function buildGlobalDiceCardHtml(games = []) {
  const withDice = (games || []).filter(g => g && g.diceLog && g.diceLog.total > 0 && g.diceLog.counts);
  if (!withDice.length) return '';
  const counts = { 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0, 10: 0, 11: 0, 12: 0 };
  let total = 0;
  withDice.forEach(g => {
    for (let n = 2; n <= 12; n++) {
      const v = Math.max(0, parseInt(g.diceLog.counts[n], 10) || 0);
      counts[n] += v;
      total += v;
    }
  });
  if (total <= 0) return '';
  const nums = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const hotNum = nums.reduce((best, n) => (counts[n] > counts[best] ? n : best), 7);
  const coldNum = nums.reduce((best, n) => (counts[n] < counts[best] ? n : best), 2);
  const sevensPct = ((counts[7] / total) * 100).toFixed(1);
  return `<div class="stats-chart-card stats-chart-card--wide mb-14">
    <div class="stats-chart-title">${escapeHtml(t('statsDiceTitle'))}</div>
    <div class="stats-chart-sub">${escapeHtml(t('statsDiceSub', {
      total,
      games: withDice.length,
      hot: hotNum,
      hotCount: counts[hotNum],
      cold: coldNum,
      coldCount: counts[coldNum],
      sevensPct
    }))}</div>
    ${buildDiceDistSvg(counts, total)}
  </div>`;
}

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

let _profilePrevFocus = null;

export function computePlayerProfile(playerId, gamesSource = null, allPlayers = null) {
  const playersList = Array.isArray(allPlayers) ? allPlayers : (appState.players || []);
  const player = playersList.find(p => p.id === playerId) || null;
  const source = Array.isArray(gamesSource) ? gamesSource : (appState.games || []);
  const played = source
    .filter(g => Array.isArray(g.entries) && g.entries.some(e => e.playerId === playerId))
    .slice()
    .sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')) || String(a.id || '').localeCompare(String(b.id || '')));

  const stats = computePlayerStats(playerId, played);

  let bestWinStreak = 0;
  let runningStreak = 0;
  const expMap = new Map();
  const rivalMap = new Map();

  played.forEach(g => {
    const mine = g.entries.find(e => e.playerId === playerId);
    if (!mine) return;
    if (mine.winner) {
      runningStreak++;
      if (runningStreak > bestWinStreak) bestWinStreak = runningStreak;
    } else {
      runningStreak = 0;
    }

    const expKey = g.expansion || 'Catán Estándar';
    if (!expMap.has(expKey)) expMap.set(expKey, { expansion: expKey, games: 0, wins: 0, totalPoints: 0 });
    const ex = expMap.get(expKey);
    ex.games++;
    if (mine.winner) ex.wins++;
    ex.totalPoints += (mine.points || 0);

    g.entries.forEach(other => {
      if (!other || other.playerId === playerId) return;
      if (!rivalMap.has(other.playerId)) {
        const op = playersList.find(pl => pl.id === other.playerId);
        rivalMap.set(other.playerId, {
          id: other.playerId,
          name: op ? op.name : (other.name || other.playerName || '?'),
          color: op ? op.color : '',
          games: 0,
          playerWins: 0,
          rivalWins: 0
        });
      }
      const r = rivalMap.get(other.playerId);
      r.games++;
      if (mine.winner) r.playerWins++;
      if (other.winner) r.rivalWins++;
    });
  });

  const currentWinStreak = runningStreak;
  const byExpansion = [...expMap.values()].map(ex => ({
    ...ex,
    winPct: ex.games > 0 ? (ex.wins / ex.games) * 100 : 0,
    avgPoints: ex.games > 0 ? ex.totalPoints / ex.games : 0
  })).sort((a, b) => (b.winPct - a.winPct) || (b.wins - a.wins) || (b.games - a.games));

  const bestExpansion = byExpansion.find(ex => ex.wins > 0) || byExpansion[0] || null;
  const rivals = [...rivalMap.values()];
  const nemesis = rivals
    .filter(r => r.rivalWins > 0)
    .sort((a, b) => (b.rivalWins - a.rivalWins) || ((b.rivalWins / b.games) - (a.rivalWins / a.games)) || (b.games - a.games))[0] || null;
  const favoriteRival = rivals
    .filter(r => r.playerWins > 0)
    .sort((a, b) => (b.playerWins - a.playerWins) || ((b.playerWins / b.games) - (a.playerWins / a.games)) || (b.games - a.games))[0] || null;

  const recentGames = played.slice(-6).reverse().map(g => {
    const mine = g.entries.find(e => e.playerId === playerId);
    return {
      id: g.id,
      date: g.date || '',
      expansion: g.expansion || 'Catán Estándar',
      points: mine ? (mine.points || 0) : 0,
      targetVp: (g.targetVp || 10) + (mine && mine.botaVieja ? 1 : 0),
      winner: !!(mine && mine.winner),
      pieceColor: mine ? (mine.pieceColor || '') : ''
    };
  });

  const trendPoints = played.slice(-20).map(g => {
    const mine = g.entries.find(e => e.playerId === playerId);
    const pts = mine ? (mine.points || 0) : 0;
    const tgt = (g.targetVp || 10) + (mine && mine.botaVieja ? 1 : 0);
    return {
      date: g.date || '',
      points: pts,
      targetVp: tgt,
      pct: tgt > 0 ? Math.round((pts / tgt) * 100) : 0,
      winner: !!(mine && mine.winner)
    };
  });

  return {
    player,
    stats,
    currentWinStreak,
    bestWinStreak,
    bestExpansion,
    byExpansion,
    nemesis,
    favoriteRival,
    recentGames,
    trendPoints
  };
}

export function buildPlayerTrendSvg(trendPoints) {
  if (!Array.isArray(trendPoints) || trendPoints.length < 2) return '';
  const W = 420, H = 118, padL = 34, padR = 14, padT = 14, padB = 22;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const maxPct = Math.max(105, ...trendPoints.map(pt => pt.pct || 0));
  const xOf = (i) => padL + (i / Math.max(1, trendPoints.length - 1)) * plotW;
  const yOf = (pct) => padT + plotH - (Math.max(0, Math.min(maxPct, pct)) / maxPct) * plotH;
  const y100 = yOf(100);
  const coords = trendPoints.map((pt, i) => ({ ...pt, x: xOf(i), y: yOf(pt.pct) }));
  const polyPts = coords.map(c => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
  const areaPts = `${padL},${padT + plotH} ${polyPts} ${(padL + plotW).toFixed(1)},${padT + plotH}`;
  const circles = coords.map(c => {
    const tip = `${c.date || '—'} · ${c.points}/${c.targetVp} (${c.pct}%)${c.winner ? ' 🏆' : ''}`;
    const cls = c.winner ? 'trend-dot trend-dot--win' : 'trend-dot';
    const r = c.winner ? 4.4 : 3.2;
    return `<circle class="${cls}" cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="${r}"><title>${escapeHtml(tip)}</title></circle>`;
  }).join('');
  const firstDate = trendPoints[0]?.date || '';
  const lastDate = trendPoints[trendPoints.length - 1]?.date || '';
  const aria = escapeHtml(t('profileTrendAria', { n: trendPoints.length }));
  return `<svg class="profile-trend-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${aria}">
    <line class="trend-axis" x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" />
    <line class="trend-goal-line" x1="${padL}" y1="${y100.toFixed(1)}" x2="${W - padR}" y2="${y100.toFixed(1)}" />
    <text class="trend-lbl" x="${padL - 4}" y="${(y100 + 3).toFixed(1)}" text-anchor="end">100%</text>
    <text class="trend-lbl" x="${padL - 4}" y="${padT + plotH + 3}" text-anchor="end">0%</text>
    <polygon class="trend-area" points="${areaPts}" />
    <polyline class="trend-line" points="${polyPts}" />
    ${circles}
    ${firstDate ? `<text class="trend-lbl" x="${padL}" y="${H - 4}" text-anchor="start">${escapeHtml(firstDate)}</text>` : ''}
    ${lastDate && lastDate !== firstDate ? `<text class="trend-lbl" x="${W - padR}" y="${H - 4}" text-anchor="end">${escapeHtml(lastDate)}</text>` : ''}
  </svg>`;
}

function _csvCell(val) {
  let s = val === null || val === undefined ? '' : String(val);
  // Prevenir CSV formula injection en Excel/Sheets
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  if (/[",\r\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export function buildHistoryCsv(games = []) {
  const isEn = getLang() === 'en';
  const headers = isEn
    ? ['Date', 'Expansion', 'Board', 'Group', 'Target VP', 'Winner', 'Ranking', 'Tags', 'Note', 'Seed']
    : ['Fecha', 'Expansión', 'Tablero', 'Grupo', 'Meta PV', 'Ganador', 'Clasificación', 'Etiquetas', 'Nota', 'Semilla'];
  const rows = [headers.map(_csvCell).join(',')];
  (games || []).forEach(g => {
    const groupObj = g.groupId ? (appState.groups || []).find(gr => gr.id === g.groupId) : null;
    const boardDisp = g.boardId ? (tTemplateLabel(BOARD_TEMPLATES[g.boardId] || g.boardId) || g.boardLabel || '') : (g.boardLabel || '');
    const sortedE = [...(g.entries || [])].sort((a, b) => (Number(!!b.winner) - Number(!!a.winner)) || ((b.points || 0) - (a.points || 0)));
    const winners = sortedE.filter(e => e.winner).map(e => e.name || '?').join(' / ');
    const ranking = sortedE.map(e => `${e.name || '?'} (${e.points || 0})`).join('; ');
    const tagStr = Array.isArray(g.tags) ? g.tags.map(tid => t('tag_' + tid) || tid).join('; ') : '';
    rows.push([
      g.date || '',
      tExpansion(g.expansion || 'Catán Estándar'),
      boardDisp,
      groupObj ? groupObj.name : '',
      g.targetVp || 10,
      winners,
      ranking,
      tagStr,
      g.note || '',
      g.seed || ''
    ].map(_csvCell).join(','));
  });
  return '\uFEFF' + rows.join('\r\n');
}

export function buildStatsCsv(playerStatsRows = []) {
  const isEn = getLang() === 'en';
  const headers = isEn
    ? ['Player', 'Games', 'Wins', 'Win %', 'Goal %', 'Avg VP', 'Settlements', 'Cities', 'Longest Road', 'Largest Army', 'Favorite Color']
    : ['Jugador', 'Partidas', 'Victorias', '% Victoria', '% Meta PV', 'Prom. PV', 'Poblados', 'Ciudades', 'Gran Ruta', 'Gran Ejército', 'Color Favorito'];
  const rows = [headers.map(_csvCell).join(',')];
  (playerStatsRows || []).forEach(({ player: p, stats: s }) => {
    if (!p || !s) return;
    rows.push([
      p.name,
      s.gamesPlayed,
      s.wins,
      `${s.winPct.toFixed(1)}%`,
      `${s.goalPct.toFixed(1)}%`,
      s.avgPoints.toFixed(2),
      s.totalSettlements,
      s.totalCities,
      s.longestRoads,
      s.largestArmies,
      s.favoriteColor ? tColor(s.favoriteColor) : ''
    ].map(_csvCell).join(','));
  });
  return '\uFEFF' + rows.join('\r\n');
}

function downloadCsvFile(filename, csvContent) {
  if (typeof document === 'undefined' || typeof Blob === 'undefined') return false;
  nativeShareOrSaveFile({ filename, textContent: csvContent, title: 'SettlerLab CSV' }).then((handled) => {
    if (handled) return;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  });
  return true;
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
