// ============================================================
// JUGADORES, GRUPOS, AVATARES Y CONTEXTO DE PUNTUACIÓN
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
