// ============================================================
// EDITOR INTERACTIVO DE TABLERO (HISTORIAL, MODAL, INTERCAMBIO)
// ============================================================
import { NO_NUMBER_TYPES, isNoNumberHex, RESOURCE_META } from '../config/constants.js';
import { appState } from '../state/appState.js';
import { t, tTerrain } from '../i18n/i18n.js';
import { formatNumberToken, evaluateBoardRules } from '../engine/solver.js';
import { templateHasResource, renderCurrentBoard } from '../renderer/svg.js';
import { showToast } from '../storage/persistence.js';

let _onBoardEdited = null;
const MAX_EDIT_HISTORY = 40;

export const ALL_EDIT_TERRAINS = [
  'wood', 'brick', 'sheep', 'wheat', 'ore', 'desert',
  'gold', 'lake', 'swamp', 'oasis', 'quarry', 'glassworks',
  'castle', 'fog', 'fogParrot', 'fogGoose', 'council', 'water'
];

export function getTemplateTerrains(board) {
  const base = ['wood', 'brick', 'sheep', 'wheat', 'ore'];
  const allowed = new Set(base);
  const tpl = board && board.template;
  if (tpl) {
    ALL_EDIT_TERRAINS.forEach(t => {
      if (templateHasResource(tpl, t)) allowed.add(t);
    });
    if (tpl.family === 'oceania' || tpl.fogCells) allowed.add('fog');
    if (tpl.fogStackNote && /\boro\b/i.test(tpl.fogStackNote)) allowed.add('gold');
    if (tpl.fogStackNote && /\bdesierto/i.test(tpl.fogStackNote)) allowed.add('desert');
    if (tpl.proceduralIslands || tpl.islands || tpl.waterInPool || tpl.proceduralFixedSizeIslands || tpl.officialArcLayout || tpl.gridMap || tpl.gridVariants) {
      allowed.add('water');
    }
  }
  if (board && Array.isArray(board.resourceAssignment)) {
    board.resourceAssignment.forEach(r => {
      if (r === 'lake2') allowed.add('lake');
      else if (ALL_EDIT_TERRAINS.includes(r)) allowed.add(r);
    });
  }
  return ALL_EDIT_TERRAINS.filter(t => allowed.has(t));
}

function captureEditSnapshot(board) {
  return {
    res: [...board.resourceAssignment],
    num: [...board.numberAssignment],
    robberHexId: board.robberHexId,
    isEdited: !!board.isEdited
  };
}

function restoreEditSnapshot(board, snap) {
  board.resourceAssignment = [...snap.res];
  board.numberAssignment = [...snap.num];
  board.robberHexId = snap.robberHexId;
  board.isEdited = !!snap.isEdited;
}

function recomputeBoardAfterEdit(board) {
  const evalRes = evaluateBoardRules(board);
  board.ruleViolations = evalRes;
  board.pipScore = evalRes.pipScore;
}

export function updateEditToolbarUI() {
  if (typeof document === 'undefined') return;
  const undoBtn = document.getElementById('btnUndoEdit');
  const redoBtn = document.getElementById('btnRedoEdit');
  const showHistoryBtns = Boolean(
    appState.activeEditMode ||
    appState.editUndoStack.length > 0 ||
    appState.editRedoStack.length > 0
  );
  if (undoBtn) {
    undoBtn.style.display = showHistoryBtns ? '' : 'none';
    undoBtn.disabled = appState.editUndoStack.length === 0;
    undoBtn.title = appState.editUndoStack.length > 0
      ? t('undoTitle', { n: appState.editUndoStack.length })
      : t('undoEmptyTitle');
  }
  if (redoBtn) {
    redoBtn.style.display = showHistoryBtns ? '' : 'none';
    redoBtn.disabled = appState.editRedoStack.length === 0;
    redoBtn.title = appState.editRedoStack.length > 0
      ? t('redoTitle', { n: appState.editRedoStack.length })
      : t('redoEmptyTitle');
  }
}

export function clearEditHistory() {
  appState.editUndoStack = [];
  appState.editRedoStack = [];
  appState.editShowAllTerrains = false;
  updateEditToolbarUI();
}

export function updateSwapBanner() {
  if (typeof document === 'undefined') return;
  const banner = document.getElementById('swapBanner');
  const textEl = document.getElementById('swapBannerText');
  if (!banner) return;
  if (appState.swapHexId === null || !appState.currentBoard) {
    banner.style.display = 'none';
    return;
  }
  const board = appState.currentBoard;
  const hex = board.hexes[appState.swapHexId];
  const res = board.resourceAssignment[appState.swapHexId];
  const num = board.numberAssignment[appState.swapHexId];
  const meta = RESOURCE_META[res] || { icon: '⬡', terrain: res || 'Hex' };
  const numPart = num ? ` (${formatNumberToken(num, board.template)})` : '';
  const coordPart = hex ? ` [${hex.q}, ${hex.r}]` : '';
  if (textEl) {
    textEl.textContent = t('swapBanner', { icon: meta.icon, terrain: tTerrain(res) || meta.terrain, num: numPart, coord: coordPart });
  }
  banner.style.display = 'flex';
}

export function cancelSwapMode() {
  const wasSwapping = appState.swapHexId !== null;
  appState.swapHexId = null;
  if (wasSwapping) {
    appState.selectedHexId = null;
    updateSwapBanner();
    renderCurrentBoard();
  } else {
    updateSwapBanner();
  }
  return wasSwapping;
}

function refreshEditModalIfOpen() {
  if (typeof document === 'undefined') return;
  const modal = document.getElementById('editModal');
  if (modal && modal.style.display === 'block' && appState.selectedHexId !== null && appState.currentBoard) {
    openEditModal(appState.selectedHexId, { focus: false });
  }
}

export function applyBoardMutation(mutatorFn) {
  const board = appState.currentBoard;
  if (!board) return false;
  const before = captureEditSnapshot(board);
  const res = mutatorFn(board);
  if (res === false) return false;
  const sameRes = before.res.length === board.resourceAssignment.length && before.res.every((v, i) => v === board.resourceAssignment[i]);
  const sameNum = before.num.length === board.numberAssignment.length && before.num.every((v, i) => v === board.numberAssignment[i]);
  const sameRobber = before.robberHexId === board.robberHexId;
  if (sameRes && sameNum && sameRobber) return false;

  appState.editUndoStack.push(before);
  if (appState.editUndoStack.length > MAX_EDIT_HISTORY) appState.editUndoStack.shift();
  appState.editRedoStack = [];
  board.isEdited = true;
  recomputeBoardAfterEdit(board);
  updateEditToolbarUI();
  renderCurrentBoard();
  if (_onBoardEdited) _onBoardEdited(board);
  return true;
}

export function undoBoardEdit() {
  const board = appState.currentBoard;
  if (!board || appState.editUndoStack.length === 0) return false;
  appState.editRedoStack.push(captureEditSnapshot(board));
  const prev = appState.editUndoStack.pop();
  restoreEditSnapshot(board, prev);
  recomputeBoardAfterEdit(board);
  updateEditToolbarUI();
  renderCurrentBoard();
  refreshEditModalIfOpen();
  if (_onBoardEdited) _onBoardEdited(board);
  return true;
}

export function redoBoardEdit() {
  const board = appState.currentBoard;
  if (!board || appState.editRedoStack.length === 0) return false;
  appState.editUndoStack.push(captureEditSnapshot(board));
  const next = appState.editRedoStack.pop();
  restoreEditSnapshot(board, next);
  recomputeBoardAfterEdit(board);
  updateEditToolbarUI();
  renderCurrentBoard();
  refreshEditModalIfOpen();
  if (_onBoardEdited) _onBoardEdited(board);
  return true;
}

export function handleBoardHexClick(hexId) {
  if (!appState.currentBoard) return;

  if (appState.swapHexId !== null) {
    if (appState.swapHexId === hexId) {
      cancelSwapMode();
      showToast(t('swapCancelled'), 'info', 1800);
      return;
    }
    const fromId = appState.swapHexId;
    appState.swapHexId = null;
    appState.selectedHexId = null;
    updateSwapBanner();
    const swapped = applyBoardMutation(b => {
      const r1 = b.resourceAssignment[fromId];
      const n1 = b.numberAssignment[fromId];
      b.resourceAssignment[fromId] = b.resourceAssignment[hexId];
      b.numberAssignment[fromId] = b.numberAssignment[hexId];
      b.resourceAssignment[hexId] = r1;
      b.numberAssignment[hexId] = n1;
      if (b.robberHexId === fromId) b.robberHexId = hexId;
      else if (b.robberHexId === hexId) b.robberHexId = fromId;
    });
    if (swapped) showToast(t('swapDone'), 'ok', 2000);
    return;
  }

  if (appState.activeEditMode) {
    appState.selectedHexId = hexId;
    openEditModal(hexId);
    renderCurrentBoard();
  }
}

export function openEditModal(hexId, { focus = true, focusSelector = null } = {}) {
  if (typeof document === 'undefined' || !appState.currentBoard) return;
  const board = appState.currentBoard;
  const hex = board.hexes[hexId];
  if (!hex) return;

  const modal = document.getElementById('editModal');
  const titleEl = document.getElementById('editModalTitle');
  const terrainGrid = document.getElementById('terrainEditGrid');
  const numberGrid = document.getElementById('numberEditGrid');
  const toggleAllBtn = document.getElementById('btnToggleAllTerrains');

  const curRes = board.resourceAssignment[hexId];
  const curNum = board.numberAssignment[hexId];
  const isNoNumTerrain = isNoNumberHex(curRes, hexId, board.template);

  if (titleEl) {
    titleEl.textContent = t('editHexTitle', { q: hex.q, r: hex.r });
  }

  const filteredTerrains = getTemplateTerrains(board);
  const terrainsToShow = appState.editShowAllTerrains ? ALL_EDIT_TERRAINS : filteredTerrains;
  const curResMatch = curRes === 'lake2' ? 'lake' : curRes;

  terrainGrid.innerHTML = terrainsToShow.map(tKey => {
    const activeCls = tKey === curResMatch ? ' class="active"' : '';
    return `<button type="button" data-edit-res="${tKey}"${activeCls}>${RESOURCE_META[tKey].icon} ${tTerrain(tKey)}</button>`;
  }).join('');

  if (toggleAllBtn) {
    if (filteredTerrains.length >= ALL_EDIT_TERRAINS.length) {
      toggleAllBtn.style.display = 'none';
    } else {
      toggleAllBtn.style.display = 'block';
      toggleAllBtn.textContent = appState.editShowAllTerrains
        ? t('editShowOnlyTpl', { n: filteredTerrains.length })
        : t('editShowAll', { n: ALL_EDIT_TERRAINS.length });
      toggleAllBtn.onclick = () => {
        appState.editShowAllTerrains = !appState.editShowAllTerrains;
        openEditModal(hexId, { focus: false, focusSelector: '#btnToggleAllTerrains' });
      };
    }
  }

  const dualTokensOnBoard = [...new Set(board.numberAssignment.filter(v => typeof v === 'string' && v.includes('/')))];
  const hasDualMode = !!(board.template && board.template.dualTwoTwelve) || dualTokensOnBoard.length > 0;
  const dualExtras = hasDualMode ? [...new Set([...dualTokensOnBoard, '2/12', '2/3', '2/11', '3/12', '11/12'])] : [];
  const numbers = [2, 3, 4, 5, 6, 8, 9, 10, 11, 12, ...dualExtras, null];
  numberGrid.innerHTML = numbers.map(n => {
    const key = n === null ? 'none' : String(n);
    const isActive = (n === null && (curNum === null || curNum === undefined)) || (n !== null && curNum === n);
    const disabledAttr = (isNoNumTerrain && n !== null) ? ` disabled title="${t('editNoNumTitle')}"` : '';
    const isRedTok = (n === 6 || n === 8 || (typeof n === 'string' && n.split('/').some(x => x === '6' || x === '8')));
    const classes = [isActive ? 'active' : '', isRedTok ? 'num-red' : ''].filter(Boolean).join(' ');
    const classAttr = classes ? ` class="${classes}"` : '';
    const label = n === null ? t('editNoNum') : formatNumberToken(n, board.template);
    return `<button type="button" data-edit-num="${key}"${classAttr}${disabledAttr}>${label}</button>`;
  }).join('');

  modal.style.display = 'block';

  terrainGrid.querySelectorAll('[data-edit-res]').forEach(btn => {
    btn.addEventListener('click', () => {
      const nextRes = btn.dataset.editRes;
      applyBoardMutation(b => {
        b.resourceAssignment[hexId] = nextRes;
        if (isNoNumberHex(nextRes, hexId, b.template)) b.numberAssignment[hexId] = null;
      });
      openEditModal(hexId, { focus: false, focusSelector: `[data-edit-res="${nextRes}"]` });
    });
  });

  numberGrid.querySelectorAll('[data-edit-num]:not([disabled])').forEach(btn => {
    btn.addEventListener('click', () => {
      const val = btn.dataset.editNum;
      applyBoardMutation(b => {
        b.numberAssignment[hexId] = val === 'none' ? null : (val.includes('/') ? val : parseInt(val, 10));
      });
      openEditModal(hexId, { focus: false, focusSelector: `[data-edit-num="${val}"]` });
    });
  });

  const robberBtn = document.getElementById('btnMoveRobber');
  if (robberBtn) {
    const isHere = board.robberHexId === hexId;
    robberBtn.textContent = isHere ? t('btnRobberHere') : t('btnMoveRobber');
    robberBtn.onclick = () => {
      applyBoardMutation(b => { b.robberHexId = hexId; });
      openEditModal(hexId, { focus: false, focusSelector: '#btnMoveRobber' });
    };
  }

  const swapBtn = document.getElementById('btnStartSwap');
  if (swapBtn) {
    swapBtn.onclick = () => {
      appState.swapHexId = hexId;
      closeEditModal({ restoreFocus: false });
      updateSwapBanner();
      renderCurrentBoard();
      document.getElementById('btnCancelSwap')?.focus?.({ preventScroll: true });
    };
  }

  if (focusSelector) {
    const target = modal.querySelector(focusSelector) || terrainGrid.querySelector('button.active') || modal;
    if (target && typeof target.focus === 'function') {
      target.focus({ preventScroll: true });
    }
  } else if (focus) {
    const focusTarget = terrainGrid.querySelector('button.active') || terrainGrid.querySelector('button') || modal;
    if (focusTarget && typeof focusTarget.focus === 'function') {
      focusTarget.focus({ preventScroll: true });
    }
  }
}

export function closeEditModal({ restoreFocus = false, hexId = null } = {}) {
  if (typeof document === 'undefined') return;
  const modal = document.getElementById('editModal');
  const wasOpen = modal && modal.style.display === 'block';
  const lastHexId = hexId !== null ? hexId : (appState.selectedHexId !== null ? appState.selectedHexId : appState.focusedHexId);
  if (modal) modal.style.display = 'none';
  if (restoreFocus && wasOpen) {
    const vp = document.getElementById('svgViewport');
    const hexEl = (appState.activeEditMode && lastHexId !== null && vp && typeof vp.querySelector === 'function')
      ? vp.querySelector(`[data-hex-id="${lastHexId}"]`)
      : null;
    const fallback = hexEl || document.getElementById('btnToggleEdit');
    if (fallback && typeof fallback.focus === 'function') {
      fallback.focus({ preventScroll: true });
    }
  }
}

export function initBoardEditor({ onBoardEdited } = {}) {
  _onBoardEdited = onBoardEdited || null;

  document.getElementById('btnCloseEditModal')?.addEventListener('click', () => {
    const lastHexId = appState.selectedHexId;
    appState.selectedHexId = null;
    renderCurrentBoard();
    closeEditModal({ restoreFocus: true, hexId: lastHexId });
  });

  document.getElementById('btnUndoEdit')?.addEventListener('click', () => {
    undoBoardEdit();
  });

  document.getElementById('btnRedoEdit')?.addEventListener('click', () => {
    redoBoardEdit();
  });

  document.getElementById('btnCancelSwap')?.addEventListener('click', () => {
    cancelSwapMode();
    showToast(t('swapCancelled'), 'info', 1800);
  });

  document.getElementById('btnToggleEdit')?.addEventListener('click', (e) => {
    appState.activeEditMode = !appState.activeEditMode;
    e.currentTarget.classList.toggle('active', appState.activeEditMode);
    e.currentTarget.setAttribute('aria-pressed', appState.activeEditMode ? 'true' : 'false');
    if (!appState.activeEditMode) {
      appState.selectedHexId = null;
      cancelSwapMode();
      closeEditModal({ restoreFocus: false });
    }
    updateEditToolbarUI();
    renderCurrentBoard();
  });

  // Trampa de foco Tab/Shift+Tab dentro del diálogo modal de edición
  const modalEl = document.getElementById('editModal');
  modalEl?.addEventListener('click', (e) => e.stopPropagation());
  modalEl?.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab' || modalEl.style.display !== 'block') return;
    const focusables = [...modalEl.querySelectorAll('button:not([disabled]), [tabindex]:not([tabindex="-1"])')]
      .filter(el => el.style.display !== 'none' && el.offsetParent !== null);
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey) {
      if (document.activeElement === first || !modalEl.contains(document.activeElement)) {
        e.preventDefault();
        last.focus({ preventScroll: true });
      }
    } else if (document.activeElement === last || !modalEl.contains(document.activeElement)) {
      e.preventDefault();
      first.focus({ preventScroll: true });
    }
  });
  document.addEventListener('click', (e) => {
    const modal = document.getElementById('editModal');
    if (!modal || modal.style.display !== 'block') return;
    if (e.target && typeof document.contains === 'function' && !document.contains(e.target)) return;
    if (e.target.closest && e.target.closest('#editModal')) return;
    if (e.target.closest && e.target.closest('[data-hex-id]')) return;
    if (e.target.closest && (e.target.closest('#btnUndoEdit') || e.target.closest('#btnRedoEdit') || e.target.closest('#btnToggleEdit'))) return;
    const lastHexId = appState.selectedHexId;
    appState.selectedHexId = null;
    renderCurrentBoard();
    closeEditModal({ restoreFocus: true, hexId: lastHexId });
  });

  // Atajos de teclado: Esc (cerrar modal / cancelar intercambio / salir de edición) y Ctrl+Z / Ctrl+Y
  window.addEventListener('keydown', (e) => {
    const mapgenView = document.getElementById('view-mapgen');
    if (mapgenView && mapgenView.style.display === 'none') return;

    const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : '';
    const isEditable = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || !!(e.target && e.target.isContentEditable);

    if (e.key === 'Escape') {
      const modal = document.getElementById('editModal');
      if (modal && modal.style.display === 'block') {
        e.preventDefault();
        const lastHexId = appState.selectedHexId;
        appState.selectedHexId = null;
        renderCurrentBoard();
        closeEditModal({ restoreFocus: true, hexId: lastHexId });
      } else if (appState.swapHexId !== null) {
        e.preventDefault();
        cancelSwapMode();
        showToast(t('swapCancelled'), 'info', 1800);
      } else if (appState.activeEditMode) {
        e.preventDefault();
        appState.activeEditMode = false;
        appState.selectedHexId = null;
        const toggleBtn = document.getElementById('btnToggleEdit');
        toggleBtn?.classList.remove('active');
        toggleBtn?.setAttribute('aria-pressed', 'false');
        updateEditToolbarUI();
        renderCurrentBoard();
      }
      return;
    }

    if (isEditable) return;

    const mod = e.ctrlKey || e.metaKey;
    const key = e.key ? e.key.toLowerCase() : '';
    if (mod && key === 'z' && !e.shiftKey) {
      if (appState.editUndoStack.length > 0) {
        e.preventDefault();
        undoBoardEdit();
      }
    } else if (mod && (key === 'y' || (key === 'z' && e.shiftKey))) {
      if (appState.editRedoStack.length > 0) {
        e.preventDefault();
        redoBoardEdit();
      }
    }
  });

  updateEditToolbarUI();
}
