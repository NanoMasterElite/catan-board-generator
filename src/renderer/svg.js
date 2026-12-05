// ============================================================
// RENDERIZADO SVG POR CAPAS E INTERACTIVIDAD DE VISTA PREVIA
// ============================================================
import { SIZE, NO_NUMBER_TYPES, RESOURCE_META, HEX_FILL_HEX, HEX_FILL_LIGHT, ZOOM_MIN, ZOOM_MAX } from '../config/constants.js';
import { appState } from '../state/appState.js';
import { axialToPixel, hexCorners, roundPt, computeBoardFrame, getFramePiratePos } from '../engine/geometry.js';
import { pipCount, effectivePipCount, formatNumberToken, evaluateBoardRules } from '../engine/solver.js';

let _onBoardEdited = null;
let _onToast = null;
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
  if (undoBtn) {
    undoBtn.disabled = appState.editUndoStack.length === 0;
    undoBtn.title = appState.editUndoStack.length > 0
      ? `Deshacer edición (${appState.editUndoStack.length}) · Ctrl+Z`
      : 'Nada que deshacer (Ctrl+Z)';
  }
  if (redoBtn) {
    redoBtn.disabled = appState.editRedoStack.length === 0;
    redoBtn.title = appState.editRedoStack.length > 0
      ? `Rehacer edición (${appState.editRedoStack.length}) · Ctrl+Y`
      : 'Nada que rehacer (Ctrl+Y)';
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
    textEl.textContent = `🔀 Modo Intercambiar: toca o haz clic en otro hexágono para intercambiarlo con ${meta.icon} ${meta.terrain}${numPart}${coordPart}.`;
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
    openEditModal(appState.selectedHexId);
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

export function templateHasResource(template, key) {
  if (template.resourceCounts && template.resourceCounts[key]) return true;
  if (template.regionGroups2 && template.regionGroups2.some(rd => rd.resourceCounts && rd.resourceCounts[key])) return true;
  if (template.fixedHexes && Object.values(template.fixedHexes).includes(key)) return true;
  return false;
}

export function pickPirateWaterHex(hexes, resourceAssignment, template, pirateCoord = null) {
  const target = pirateCoord || (template && template.fixedPirate);
  if (target) {
    const h = hexes.find(hx => hx.q === target.q && hx.r === target.r);
    if (h) return h;
    return { ...axialToPixel(target.q, target.r), q: target.q, r: target.r };
  }
  const waterHexes = hexes.filter(h => resourceAssignment[h.id] === 'water');
  const landHexes = hexes.filter(h => resourceAssignment[h.id] !== 'water');
  if (waterHexes.length === 0 || landHexes.length === 0) return null;
  let best = waterHexes[0], bestMinDist = -1;
  waterHexes.forEach(w => {
    let minDist = Infinity;
    landHexes.forEach(l => { const d = Math.hypot(w.x - l.x, w.y - l.y); if (d < minDist) minDist = d; });
    if (minDist > bestMinDist) { bestMinDist = minDist; best = w; }
  });
  return best;
}

function buildPuzzleSeamPath(pOut, pIn, flip = 1) {
  const dx = pIn.x - pOut.x, dy = pIn.y - pOut.y;
  const len = Math.hypot(dx, dy);
  if (len < 12) return `M ${pOut.x.toFixed(1)},${pOut.y.toFixed(1)} L ${pIn.x.toFixed(1)},${pIn.y.toFixed(1)}`;
  const ux = dx / len, uy = dy / len;
  // Vector perpendicular para la pestaña del rompecabezas
  const px = -uy * flip, py = ux * flip;
  const tabStart = Math.max(8, len * 0.34);
  const tabEnd = Math.min(len - 8, len * 0.66);
  const tabMid = (tabStart + tabEnd) / 2;
  const tabDepth = Math.min(11, Math.max(7, len * 0.16));
  const neck = (tabEnd - tabStart) * 0.18;

  const pt = (along, perp = 0) => `${(pOut.x + ux * along + px * perp).toFixed(1)},${(pOut.y + uy * along + py * perp).toFixed(1)}`;
  return [
    `M ${pt(0)}`,
    `L ${pt(tabStart)}`,
    `C ${pt(tabStart + neck, 0)} ${pt(tabStart - neck * 0.6, tabDepth)} ${pt(tabMid, tabDepth)}`,
    `C ${pt(tabEnd + neck * 0.6, tabDepth)} ${pt(tabEnd - neck, 0)} ${pt(tabEnd)}`,
    `L ${pt(len)}`
  ].join(' ');
}

function renderMissionTrackOnSide(side, label, icon, color, startT, endT, dots) {
  if (!side) return '';
  const x1 = side.a.x + (side.b.x - side.a.x) * startT;
  const y1 = side.a.y + (side.b.y - side.a.y) * startT;
  const x2 = side.a.x + (side.b.x - side.a.x) * endT;
  const y2 = side.a.y + (side.b.y - side.a.y) * endT;
  const cx = (x1 + x2) / 2 - side.nx * 24;
  const cy = (y1 + y2) / 2 - side.ny * 24;
  const segLen = Math.hypot(x2 - x1, y2 - y1);
  let angle = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
  if (angle > 90 || angle < -90) angle += 180;
  const trackW = Math.min(segLen - 26, Math.max(130, segLen * 0.82));
  const halfW = trackW / 2;
  let dotsSvg = '';
  for (let i = 0; i < dots; i++) {
    const dx = -halfW + 34 + ((trackW - 48) * i) / Math.max(1, dots - 1);
    dotsSvg += `<circle cx="${dx.toFixed(1)}" cy="4.5" r="4.2" fill="#FBF3DC" stroke="${color}" stroke-width="1.2"/>`;
  }
  return `<g transform="translate(${cx.toFixed(1)},${cy.toFixed(1)}) rotate(${angle.toFixed(1)})" pointer-events="none">
    <rect x="${(-halfW).toFixed(1)}" y="-13" width="${trackW.toFixed(1)}" height="26" rx="7" fill="rgba(10,36,52,0.82)" stroke="${color}" stroke-width="1.6"/>
    <text x="${(-halfW + 14).toFixed(1)}" y="4.5" text-anchor="middle" font-size="12">${icon}</text>
    <text x="${(-halfW + 30).toFixed(1)}" y="-4" font-family="Inter,sans-serif" font-size="6.8" font-weight="800" letter-spacing="0.5" fill="#F6EFDA">${label}</text>
    ${dotsSvg}
  </g>`;
}

function renderBoardFrameSVG(board, frame) {
  if (!frame || !frame.outerVertices.length) return '';
  const outerPath = 'M ' + frame.outerVertices.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' L ') + ' Z';
  const innerPath = frame.innerPoints.length
    ? 'M ' + frame.innerPoints.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' L ') + ' Z'
    : '';
  const ringPath = innerPath ? `${outerPath} ${innerPath}` : outerPath;

  let svg = '';
  // Base del marco con sombra exterior y degradado marino oficial
  svg += `<path d="${ringPath}" fill="url(#grad-frame-sea)" fill-rule="evenodd" filter="url(#frameShadow)"/>`;
  svg += `<path d="${ringPath}" fill="url(#frameWavePattern)" fill-rule="evenodd" opacity="0.28" pointer-events="none"/>`;

  // Costa arenosa impresa en el marco frontal (Catán Básico, 5–6j y Mercaderes y Bárbaros)
  if (frame.coastline && innerPath) {
    svg += `<g clip-path="url(#clip-frame-ring)" pointer-events="none">
      <path d="${innerPath}" fill="none" stroke="#B7E4F4" stroke-width="20" stroke-linejoin="round" opacity="0.48"/>
      <path d="${innerPath}" fill="none" stroke="#E8D6A2" stroke-width="11.5" stroke-linejoin="round" opacity="0.95"/>
      <path d="${innerPath}" fill="none" stroke="#C5A96A" stroke-width="3.2" stroke-linejoin="round" opacity="0.9"/>
    </g>`;
  } else if (innerPath) {
    // Borde interior limpio del marco de mar abierto (Navegantes y E&P)
    svg += `<path d="${innerPath}" fill="none" stroke="#093852" stroke-width="2" stroke-linejoin="round" opacity="0.7" pointer-events="none"/>`;
  }

  // Uniones de piezas tipo rompecabezas
  frame.seams.forEach(s => {
    const d = buildPuzzleSeamPath(s.pOut, s.pIn, s.flip);
    svg += `<path d="${d}" fill="none" stroke="#7AD2F4" stroke-width="2.2" opacity="0.22" stroke-linecap="round" pointer-events="none"/>`;
    svg += `<path d="${d}" fill="none" stroke="#06293E" stroke-width="1.35" opacity="0.65" stroke-linecap="round" pointer-events="none"/>`;
  });

  // Pistas de misión integradas en el marco de Exploradores y Piratas
  if (frame.kind === 'ep' && board.template && Array.isArray(board.template.missions)) {
    const is56 = board.template.playerCount === '6';
    const dots = is56 ? 8 : 6;
    if (board.template.missions.includes('lairs')) {
      svg += renderMissionTrackOnSide(frame.sides.N, 'GUARIDAS PIRATAS', '🏴‍☠️', '#E0B65A', 0.56, 0.96, dots);
    }
    if (board.template.missions.includes('fish')) {
      svg += renderMissionTrackOnSide(frame.sides.NE, 'PECES PARA CATÁN', '🐟', '#38BDF8', 0.16, 0.84, dots);
    }
    if (board.template.missions.includes('spices')) {
      svg += renderMissionTrackOnSide(frame.sides.SE, 'ESPECIAS PARA CATÁN', '🌶️', '#4ADE80', 0.16, 0.84, dots);
    }
  }

  // Bisel y contorno exterior del marco
  svg += `<path d="${outerPath}" fill="none" stroke="#62C2E8" stroke-width="1.6" opacity="0.35" stroke-linejoin="round" pointer-events="none"/>`;
  svg += `<path d="${outerPath}" fill="none" stroke="#052130" stroke-width="2.8" stroke-linejoin="round" pointer-events="none"/>`;
  return svg;
}

export function renderBoardSVG(board) {
  const { hexes, resourceAssignment, numberAssignment, ports } = board;
  const frame = computeBoardFrame(hexes, board.template);
  const xs = hexes.map(h => h.x), ys = hexes.map(h => h.y);
  if (frame && frame.outerVertices.length) {
    frame.outerVertices.forEach(p => { xs.push(p.x); ys.push(p.y); });
  }
  const margin = SIZE * 0.9;
  const minX = Math.min(...xs) - margin, maxX = Math.max(...xs) + margin;
  const minY = Math.min(...ys) - margin, maxY = Math.max(...ys) + margin;
  const w = maxX - minX, h = maxY - minY;

  const frameOuterPath = frame && frame.outerVertices.length
    ? 'M ' + frame.outerVertices.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' L ') + ' Z'
    : '';
  const frameInnerPath = frame && frame.innerPoints.length
    ? 'M ' + frame.innerPoints.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' L ') + ' Z'
    : '';

  let defs = '<defs>';
  Object.keys(HEX_FILL_HEX).forEach(res => {
    defs += `<radialGradient id="grad-${res}" cx="35%" cy="30%" r="75%"><stop offset="0%" stop-color="${HEX_FILL_LIGHT[res]}"/><stop offset="100%" stop-color="${HEX_FILL_HEX[res]}"/></radialGradient>`;
  });
  defs += `<linearGradient id="grad-frame-sea" x1="15%" y1="0%" x2="85%" y2="100%"><stop offset="0%" stop-color="#1E82B5"/><stop offset="50%" stop-color="#146797"/><stop offset="100%" stop-color="#0E4E76"/></linearGradient>`;
  defs += `<pattern id="frameWavePattern" width="44" height="22" patternUnits="userSpaceOnUse"><path d="M 0 11 Q 11 6 22 11 T 44 11" fill="none" stroke="#8AD8F8" stroke-width="1.1" opacity="0.55"/></pattern>`;
  if (frameOuterPath && frameInnerPath) {
    defs += `<clipPath id="clip-frame-ring"><path d="${frameOuterPath} ${frameInnerPath}" clip-rule="evenodd"/></clipPath>`;
  }
  defs += `<radialGradient id="grad-token" cx="35%" cy="30%" r="75%"><stop offset="0%" stop-color="#FBF3DC"/><stop offset="100%" stop-color="#E7D6A8"/></radialGradient>`;
  defs += `<filter id="frameShadow" x="-15%" y="-15%" width="130%" height="130%"><feDropShadow dx="0" dy="5" stdDeviation="6" flood-color="#000" flood-opacity="0.48"/></filter>`;
  defs += `<filter id="hexShadow" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="2" stdDeviation="2.5" flood-color="#000" flood-opacity="0.35"/></filter>`;
  defs += `<filter id="glowSelect" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="0" stdDeviation="4" flood-color="#E0B65A" flood-opacity="0.9"/></filter>`;
  defs += '</defs>';
  const frameSvg = renderBoardFrameSVG(board, frame);

  // Precalcular segmentos de río y sitios de puente para Los Ríos de Catán
  const riverSegmentsByHex = new Map();
  let bridgesSvg = '';
  if (board.template && Array.isArray(board.template.rivers)) {
    board.template.rivers.forEach(path => {
      for (let i = 0; i < path.length; i++) {
        const cur = hexes[path[i]];
        if (!cur) continue;
        const prev = i > 0 ? hexes[path[i - 1]] : null;
        const next = i < path.length - 1 ? hexes[path[i + 1]] : null;
        let d = '';
        if (!prev && next) {
          const mx = (cur.x + next.x) / 2, my = (cur.y + next.y) / 2;
          d = `M ${cur.x.toFixed(1)},${(cur.y - 4).toFixed(1)} Q ${cur.x.toFixed(1)},${cur.y.toFixed(1)} ${mx.toFixed(1)},${my.toFixed(1)}`;
        } else if (prev && next) {
          const pMx = (prev.x + cur.x) / 2, pMy = (prev.y + cur.y) / 2;
          const nMx = (cur.x + next.x) / 2, nMy = (cur.y + next.y) / 2;
          d = `M ${pMx.toFixed(1)},${pMy.toFixed(1)} Q ${cur.x.toFixed(1)},${cur.y.toFixed(1)} ${nMx.toFixed(1)},${nMy.toFixed(1)}`;
        } else if (prev && !next) {
          const pMx = (prev.x + cur.x) / 2, pMy = (prev.y + cur.y) / 2;
          if (resourceAssignment[cur.id] === 'swamp') {
            d = `M ${pMx.toFixed(1)},${pMy.toFixed(1)} L ${cur.x.toFixed(1)},${(cur.y + 4).toFixed(1)}`;
          } else {
            const dx = cur.x - prev.x, dy = cur.y - prev.y;
            const ex = cur.x + dx * 0.5, ey = cur.y + dy * 0.5;
            d = `M ${pMx.toFixed(1)},${pMy.toFixed(1)} Q ${cur.x.toFixed(1)},${cur.y.toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)}`;
          }
        }
        if (d) {
          if (!riverSegmentsByHex.has(cur.id)) riverSegmentsByHex.set(cur.id, []);
          riverSegmentsByHex.get(cur.id).push(d);
        }
        if (next) {
          const mx = (cur.x + next.x) / 2, my = (cur.y + next.y) / 2;
          const angle = Math.atan2(next.y - cur.y, next.x - cur.x) * 180 / Math.PI;
          bridgesSvg += `<g transform="translate(${mx.toFixed(1)},${my.toFixed(1)}) rotate(${angle.toFixed(1)})" pointer-events="none">
            <rect x="-4" y="-11" width="8" height="22" rx="2" fill="#8B5A2B" stroke="#2A1B05" stroke-width="1"/>
            <line x1="-2" y1="-8" x2="2" y2="-8" stroke="#E0B65A" stroke-width="1.2"/>
            <line x1="-2" y1="0" x2="2" y2="0" stroke="#E0B65A" stroke-width="1.2"/>
            <line x1="-2" y1="8" x2="2" y2="8" stroke="#E0B65A" stroke-width="1.2"/>
          </g>`;
        }
      }
    });
  }

  const forbidMidSet = new Set(board.forbidMidHexIds || []);
  const violatedSet = new Set((board.ruleViolations && board.ruleViolations.violatedHexIds) || []);
  let waterSvg = '', hexesSvg = '', heatmapSvg = '';
  hexes.forEach(hex => {
    const res = resourceAssignment[hex.id];
    const corners = hexCorners(hex);
    const points = corners.map(c => c.x.toFixed(1) + ',' + c.y.toFixed(1)).join(' ');
    const isSelected = appState.selectedHexId === hex.id || appState.swapHexId === hex.id;
    const isForbidMid = forbidMidSet.has(hex.id);
    const isViolated = violatedSet.has(hex.id);
    const isDimmed = appState.highlightedTerrain && appState.highlightedTerrain !== res;

    if (res === 'water') {
      const wStroke = isSelected ? '#E0B65A' : '#0A2A35';
      const wStrokeW = isSelected ? '3.2' : '1';
      waterSvg += `<polygon points="${points}" fill="url(#grad-water)" stroke="${wStroke}" stroke-width="${wStrokeW}" stroke-linejoin="round" opacity="${isDimmed ? .25 : .9}" data-hex-id="${hex.id}"/>`;
      return;
    }

    const num = numberAssignment[hex.id];
    const filterAttr = isSelected ? 'filter="url(#glowSelect)"' : 'filter="url(#hexShadow)"';
    const opacityAttr = isDimmed ? 'opacity="0.25"' : 'opacity="1"';

    const strokeColor = isSelected ? '#E0B65A' : (isForbidMid ? '#38BDF8' : (res === 'fogParrot' ? '#22C55E' : (res === 'fogGoose' ? '#F97316' : (res === 'council' ? '#38BDF8' : '#1c1712'))));
    const strokeWidth = isSelected ? '3.5' : (isForbidMid ? '3' : ((res === 'fogParrot' || res === 'fogGoose') ? '2.8' : (res === 'council' ? '2.4' : '2.2')));
    hexesSvg += `<g ${filterAttr} ${opacityAttr} class="hex-group" data-hex-id="${hex.id}">`;
    hexesSvg += `<polygon points="${points}" fill="url(#grad-${res})" stroke="${strokeColor}" stroke-width="${strokeWidth}" stroke-linejoin="round"/>`;

    if (res === 'gold') {
      hexesSvg += `<path d="M ${hex.x - 28},${hex.y - 25} Q ${hex.x},${hex.y + 5} ${hex.x + 28},${hex.y + 25}" stroke="#00B4D8" stroke-width="10" fill="none" opacity="0.85" stroke-linecap="round" pointer-events="none"/>`;
      hexesSvg += `<path d="M ${hex.x - 28},${hex.y - 25} Q ${hex.x},${hex.y + 5} ${hex.x + 28},${hex.y + 25}" stroke="#90E0EF" stroke-width="4" fill="none" opacity="0.95" stroke-linecap="round" pointer-events="none"/>`;
    }

    if (riverSegmentsByHex.has(hex.id)) {
      riverSegmentsByHex.get(hex.id).forEach(d => {
        hexesSvg += `<path d="${d}" stroke="#0B7FA8" stroke-width="13" fill="none" opacity="0.88" stroke-linecap="round" pointer-events="none"/>`;
        hexesSvg += `<path d="${d}" stroke="#7DD3FC" stroke-width="5.5" fill="none" opacity="0.92" stroke-linecap="round" pointer-events="none"/>`;
      });
    }

    if (num && !NO_NUMBER_TYPES.has(res)) {
      const p = effectivePipCount(num, board.template);
      const heatmapColor = p >= 5 ? 'rgba(230,50,40,0.36)' : p >= 3 ? 'rgba(230,160,30,0.28)' : 'rgba(80,180,220,0.22)';
      heatmapSvg += `<polygon points="${points}" fill="${heatmapColor}" pointer-events="none"/>`;
    }

    const labelFill = (res === 'gold' || res === 'fogParrot' || res === 'fogGoose' || res === 'council' || res === 'fog') ? '#F6EFDA' : '#1c1712';
    hexesSvg += `<text x="${hex.x}" y="${hex.y - 16}" text-anchor="middle" font-size="24" style="pointer-events:none">${RESOURCE_META[res].icon}</text>`;
    hexesSvg += `<text x="${hex.x}" y="${hex.y - 1}" text-anchor="middle" font-family="Inter,sans-serif" font-size="8.5" font-weight="700" letter-spacing="0.5" fill="${labelFill}" opacity="0.92" style="pointer-events:none">${RESOURCE_META[res].terrain}</text>`;

    if (res === 'council') {
      hexesSvg += `<circle cx="${hex.x}" cy="${(hex.y - 35).toFixed(1)}" r="7.5" fill="#0D3542" stroke="#E0B65A" stroke-width="1.2" pointer-events="none"/>`;
      hexesSvg += `<text x="${hex.x}" y="${(hex.y - 31.8).toFixed(1)}" text-anchor="middle" font-size="9" pointer-events="none">⚓</text>`;
      hexesSvg += `<circle cx="${hex.x}" cy="${(hex.y + 35).toFixed(1)}" r="7.5" fill="#0D3542" stroke="#E0B65A" stroke-width="1.2" pointer-events="none"/>`;
      hexesSvg += `<text x="${hex.x}" y="${(hex.y + 38.2).toFixed(1)}" text-anchor="middle" font-size="9" pointer-events="none">⚓</text>`;
    }

    if (NO_NUMBER_TYPES.has(res) || num === null || num === undefined) {
      if (res === 'lake') {
        const lakeNums = [
          { num: 2, ox: -16, oy: 15 },
          { num: 12, ox: 16, oy: 15 },
          { num: 3, ox: -16, oy: 28 },
          { num: 11, ox: 16, oy: 28 }
        ];
        lakeNums.forEach(({ num, ox, oy }) => {
          hexesSvg += `<circle cx="${hex.x + ox}" cy="${hex.y + oy}" r="7.5" fill="#FAF6EC" stroke="#8A7539" stroke-width="1" pointer-events="none"/>`;
          hexesSvg += `<text x="${hex.x + ox}" y="${hex.y + oy + 3.2}" text-anchor="middle" font-family="Inter,sans-serif" font-size="8.5" font-weight="800" fill="#2A2620" pointer-events="none">${num}</text>`;
        });
      } else if (res === 'lake2') {
        const lakeNums = [
          { num: 4, ox: -13, oy: 22 },
          { num: 10, ox: 13, oy: 22 }
        ];
        lakeNums.forEach(({ num, ox, oy }) => {
          hexesSvg += `<circle cx="${hex.x + ox}" cy="${hex.y + oy}" r="8.5" fill="#FAF6EC" stroke="#8A7539" stroke-width="1.1" pointer-events="none"/>`;
          hexesSvg += `<text x="${hex.x + ox}" y="${hex.y + oy + 3.5}" text-anchor="middle" font-family="Inter,sans-serif" font-size="9.5" font-weight="800" fill="#2A2620" pointer-events="none">${num}</text>`;
        });
      }

      if (board.robberHexId === hex.id) {
        hexesSvg += `<g transform="translate(${hex.x},${hex.y + 21})" pointer-events="none">
      <ellipse cx="0" cy="9" rx="12" ry="4" fill="#000" opacity="0.3"/>
      <path d="M0,-13 C7,-13 9,-5 8,3 C11,5 11,10 6,11 L-6,11 C-11,10 -11,5 -8,3 C-9,-5 -7,-13 0,-13 Z" fill="#2A2620" stroke="#000" stroke-width="0.6"/>
      <circle cx="0" cy="-15" r="5.2" fill="#2A2620" stroke="#000" stroke-width="0.6"/>
    </g>`;
      }
    } else {
      const isDual = !!(board.template && board.template.dualTwoTwelve && num === 12);
      const isRed = (num === 6 || num === 8);
      const cy = hex.y + 22;
      const labelTxt = formatNumberToken(num, board.template);
      hexesSvg += `<circle cx="${hex.x}" cy="${cy}" r="16" fill="url(#grad-token)" stroke="${isRed ? '#9E2B1F' : '#8a7539'}" stroke-width="${isRed ? '2' : '1.3'}" pointer-events="none"/>`;
      hexesSvg += `<text x="${hex.x}" y="${cy + (isDual ? 4.5 : 6.5)}" text-anchor="middle" font-family="Inter,sans-serif" font-size="${isDual ? '12' : '17'}" font-weight="800" fill="${isRed ? '#9E2B1F' : '#2A2620'}" pointer-events="none">${labelTxt}</text>`;
      const pips = effectivePipCount(num, board.template);
      const dotSpacing = 4.3, startX = hex.x - (dotSpacing * (pips - 1)) / 2;
      for (let i = 0; i < pips; i++) hexesSvg += `<circle cx="${(startX + i * dotSpacing).toFixed(1)}" cy="${cy + 11.5}" r="1.15" fill="${isRed ? '#9E2B1F' : '#2A2620'}" pointer-events="none"/>`;
    }
    
    if (isViolated && !isSelected) {
      hexesSvg += `<polygon points="${points}" fill="none" stroke="#EF4444" stroke-width="3.6" stroke-dasharray="7,4" stroke-linejoin="round" pointer-events="none"/>`;
    }
    if (window.DEBUG_COORDS) {
      hexesSvg += `<text x="${hex.x}" y="${hex.y + 42}" text-anchor="middle" font-size="9" font-family="monospace" fill="#FFD700" style="pointer-events:none">${hex.q},${hex.r}</text>`;
    }
    if (window.DEBUG_REGIONS) {
      const regionColors = { main: '#FF6B6B', islote: '#4ECDC4', water: '#1B5A70', fog: '#718096', land: '#FFD700' };
      const region = Object.entries(board.regionHexIds).find(([k, ids]) => ids.includes(hex.id))?.[0];
      if (region) hexesSvg += `<polygon points="${points}" fill="${regionColors[region]}" opacity="0.35" pointer-events="none"/>`;
    }
    hexesSvg += `</g>`;
  });

  if (board.robberHexId === null && board.template && board.template.fixedRobber && !board.template.noRobber && !board.template.robberOffBoard && !(board.opts && board.opts.citiesAndKnights)) {
    const { x, y } = axialToPixel(board.template.fixedRobber.q, board.template.fixedRobber.r);
    hexesSvg += `<g transform="translate(${x},${y})" pointer-events="none">
      <ellipse cx="0" cy="9" rx="12" ry="4" fill="#000" opacity="0.3"/>
      <path d="M0,-13 C7,-13 9,-5 8,3 C11,5 11,10 6,11 L-6,11 C-11,10 -11,5 -8,3 C-9,-5 -7,-13 0,-13 Z" fill="#2A2620" stroke="#000" stroke-width="0.6"/>
      <circle cx="0" cy="-15" r="5.2" fill="#2A2620" stroke="#000" stroke-width="0.6"/>
    </g>`;
  }

  // Renderizado de Caladeros de Pesca (Los Pescadores de Catán — atenuables y resaltables desde la leyenda)
  let fisheriesSvg = '';
  const hl = appState.highlightedTerrain;
  if (board.fisheries && board.fisheries.length) {
    const isFishMatch = hl === 'fishery';
    const isFishDimmed = !!hl && !isFishMatch;
    const fishOpacity = isFishDimmed ? '0.22' : '1';
    const fishFilter = isFishMatch ? 'url(#glowSelect)' : 'url(#hexShadow)';
    const fishStroke = isFishMatch ? '#E0B65A' : '#DCE7EA';
    const fishStrokeW = isFishMatch ? '2.4' : '1.5';
    board.fisheries.forEach(f => {
      const dist = 44;
      const fx = typeof f.fx === 'number' ? f.fx : (f.x + f.outX * dist);
      const fy = typeof f.fy === 'number' ? f.fy : (f.y + f.outY * dist);
      const isRed = (f.num === 6 || f.num === 8);

      fisheriesSvg += `<g opacity="${fishOpacity}" class="fishery-group">`;
      if (f.p1 && f.p2 && f.v) {
        fisheriesSvg += `<line x1="${f.p1.x.toFixed(1)}" y1="${f.p1.y.toFixed(1)}" x2="${fx.toFixed(1)}" y2="${fy.toFixed(1)}" stroke="#3A889F" stroke-width="2" stroke-linecap="round" stroke-dasharray="3,2" opacity="0.85"/>`;
        fisheriesSvg += `<line x1="${f.v.x.toFixed(1)}" y1="${f.v.y.toFixed(1)}" x2="${fx.toFixed(1)}" y2="${fy.toFixed(1)}" stroke="#3A889F" stroke-width="2" stroke-linecap="round" stroke-dasharray="3,2" opacity="0.85"/>`;
        fisheriesSvg += `<line x1="${f.p2.x.toFixed(1)}" y1="${f.p2.y.toFixed(1)}" x2="${fx.toFixed(1)}" y2="${fy.toFixed(1)}" stroke="#3A889F" stroke-width="2" stroke-linecap="round" stroke-dasharray="3,2" opacity="0.85"/>`;
      }

      fisheriesSvg += `<g transform="translate(${fx.toFixed(1)},${fy.toFixed(1)})" pointer-events="none">
        <rect x="-18" y="-18" width="36" height="36" rx="8" fill="#185A74" stroke="${fishStroke}" stroke-width="${fishStrokeW}" filter="${fishFilter}"/>
        <text x="0" y="-4" text-anchor="middle" font-size="12">🐟</text>
        <circle cx="0" cy="8" r="9.5" fill="#FAF6EC" stroke="${isRed ? '#9E2B1F' : '#8A7539'}" stroke-width="1.2"/>
        <text x="0" y="12" text-anchor="middle" font-family="Inter,sans-serif" font-size="10.5" font-weight="800" fill="${isRed ? '#9E2B1F' : '#2A2620'}">${f.num}</text>
      </g></g>`;
    });
  }

  // Renderizado de Puertos con Muelles Dobles (resaltables desde la leyenda)
  let portsSvg = '';
  const PORT_ICONS = { generic: '⚓', wood: '🌲', brick: '🧱', sheep: '🐑', wheat: '🌾', ore: '⛰️' };
  ports.forEach(p => {
    const dist = typeof p.badgeDist === 'number' ? p.badgeDist : 34;
    const bx = p.x + p.outX * dist, by = p.y + p.outY * dist;
    const fillColor = p.type === 'generic' ? '#C0912E' : HEX_FILL_HEX[p.type];
    const isPortMatch = !hl
      ? false
      : (hl === 'port-generic' ? p.type === 'generic'
        : hl === 'port-specific' ? p.type !== 'generic'
        : p.type === hl);
    const isPortDimmed = !!hl && !isPortMatch;
    const portOpacity = isPortDimmed ? '0.22' : '1';
    const badgeFilter = isPortMatch ? 'url(#glowSelect)' : 'url(#hexShadow)';
    const badgeStroke = isPortMatch ? '#E0B65A' : '#1c1712';
    const badgeStrokeW = isPortMatch ? '2.6' : '1.6';

    portsSvg += `<g opacity="${portOpacity}" class="port-group" data-port-type="${p.type}">`;
    if (p.p1 && p.p2) {
      portsSvg += `<line x1="${p.p1.x.toFixed(1)}" y1="${p.p1.y.toFixed(1)}" x2="${bx.toFixed(1)}" y2="${by.toFixed(1)}" stroke="#E0B65A" stroke-width="${isPortMatch ? '2.8' : '2.2'}" stroke-linecap="round" opacity="0.9"/>`;
      portsSvg += `<line x1="${p.p2.x.toFixed(1)}" y1="${p.p2.y.toFixed(1)}" x2="${bx.toFixed(1)}" y2="${by.toFixed(1)}" stroke="#E0B65A" stroke-width="${isPortMatch ? '2.8' : '2.2'}" stroke-linecap="round" opacity="0.9"/>`;
    }
    portsSvg += `<circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="16" fill="${fillColor}" stroke="${badgeStroke}" stroke-width="${badgeStrokeW}" filter="${badgeFilter}"/>`;
    portsSvg += `<text x="${bx.toFixed(1)}" y="${(by - 3).toFixed(1)}" text-anchor="middle" font-size="13">${PORT_ICONS[p.type]}</text>`;
    portsSvg += `<text x="${bx.toFixed(1)}" y="${(by + 10).toFixed(1)}" text-anchor="middle" font-family="Inter,sans-serif" font-size="8" font-weight="800" fill="#1c1712">${p.type === 'generic' ? '3:1' : '2:1'}</text>`;
    portsSvg += `</g>`;
  });

  // Capas especiales de escenarios de Navegantes 5–8 (Aldeas de Tela, Pueblo Perdido, Ruta Pirata, Maravillas)
  let scenarioOverlaySvg = '';
  const hexByRc = new Map();
  hexes.forEach(hx => { if (hx._rc) hexByRc.set(`${hx._rc[0]},${hx._rc[1]}`, hx); });

  if (board.template && Array.isArray(board.template.clothVillages)) {
    board.template.clothVillages.forEach(v => {
      const hx = hexByRc.get(`${v.r},${v.c}`);
      if (!hx) return;
      const positions = [{ n: v.nums[0], dy: -27 }, { n: v.nums[1], dy: 27 }];
      positions.forEach(({ n, dy }) => {
        const isRed = (n === 6 || n === 8);
        scenarioOverlaySvg += `<g transform="translate(${hx.x.toFixed(1)},${(hx.y + dy).toFixed(1)})" pointer-events="none">
          <circle cx="0" cy="0" r="12.5" fill="#FBF3DC" stroke="${isRed ? '#9E2B1F' : '#8a7539'}" stroke-width="${isRed ? '2' : '1.4'}" filter="url(#hexShadow)"/>
          <text x="0" y="4.2" text-anchor="middle" font-family="Inter,sans-serif" font-size="11.5" font-weight="800" fill="${isRed ? '#9E2B1F' : '#2A2620'}">${n}</text>
          <text x="14" y="3.5" text-anchor="middle" font-size="10">🧵</text>
        </g>`;
      });
    });
  }

  if (board.template && Array.isArray(board.template.tribalRewards)) {
    board.template.tribalRewards.forEach(rw => {
      const hx = hexByRc.get(`${rw.r},${rw.c}`);
      if (!hx) return;
      scenarioOverlaySvg += `<g transform="translate(${hx.x.toFixed(1)},${(hx.y + 22).toFixed(1)})" pointer-events="none">
        <rect x="-19" y="-9" width="38" height="18" rx="9" fill="rgba(42,38,32,0.88)" stroke="#E0B65A" stroke-width="1.2"/>
        <text x="0" y="3.5" text-anchor="middle" font-family="Inter,sans-serif" font-size="9.5" font-weight="700" fill="#F6EFDA">${rw.icon} ${rw.label}</text>
      </g>`;
    });
  }

  if (board.template && Array.isArray(board.template.piratePath) && board.template.piratePath.length > 1) {
    const pts = board.template.piratePath.map(([r, c]) => hexByRc.get(`${r},${c}`)).filter(Boolean);
    if (pts.length > 1) {
      const d = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ') + ' Z';
      scenarioOverlaySvg += `<path d="${d}" fill="none" stroke="#FCA5A5" stroke-width="2.5" stroke-dasharray="6,5" opacity="0.72" pointer-events="none"/>`;
      pts.forEach((p, i) => {
        const nxt = pts[(i + 1) % pts.length];
        const mx = (p.x + nxt.x) / 2, my = (p.y + nxt.y) / 2;
        const ang = Math.atan2(nxt.y - p.y, nxt.x - p.x) * 180 / Math.PI;
        scenarioOverlaySvg += `<g transform="translate(${mx.toFixed(1)},${my.toFixed(1)}) rotate(${ang.toFixed(1)})" pointer-events="none"><polygon points="5,0 -4,-4 -2,0 -4,4" fill="#FCA5A5" opacity="0.88"/></g>`;
      });
    }
  }

  if (board.template && Array.isArray(board.template.pirateFortresses)) {
    board.template.pirateFortresses.forEach(pf => {
      const hx = hexByRc.get(`${pf.r},${pf.c}`);
      if (!hx) return;
      scenarioOverlaySvg += `<g transform="translate(${(hx.x - 24).toFixed(1)},${(hx.y - 24).toFixed(1)})" pointer-events="none">
        <circle cx="0" cy="0" r="11" fill="#2A2620" stroke="#EF4444" stroke-width="1.5"/>
        <text x="0" y="4" text-anchor="middle" font-size="11">🏴‍☠️</text>
      </g>`;
    });
  }

  if (board.template && Array.isArray(board.template.wonderMarkers)) {
    board.template.wonderMarkers.forEach(wm => {
      const hx = hexByRc.get(`${wm.r},${wm.c}`);
      if (!hx) return;
      scenarioOverlaySvg += `<g transform="translate(${(hx.x + 24).toFixed(1)},${(hx.y - 22).toFixed(1)})" pointer-events="none">
        <circle cx="0" cy="0" r="11" fill="#FBF3DC" stroke="#8F6A1E" stroke-width="1.5" filter="url(#hexShadow)"/>
        <text x="0" y="4" text-anchor="middle" font-size="11">${wm.icon}</text>
      </g>`;
    });
  }

  // Marcadores costeros de Asentamiento Portuario inicial en Exploradores y Piratas
  if (board.template && board.template.epStartingCoast) {
    const vMap = new Map();
    hexes.forEach(hx => {
      const r = resourceAssignment[hx.id];
      hexCorners(hx).forEach(c => {
        const k = roundPt(c);
        if (!vMap.has(k)) vMap.set(k, { pt: c, land: false, sea: false });
        const entry = vMap.get(k);
        if (r === 'water' || r === 'council') entry.sea = true;
        else if (!NO_NUMBER_TYPES.has(r)) entry.land = true;
      });
    });
    vMap.forEach(v => {
      if (v.land && v.sea) {
        scenarioOverlaySvg += `<g transform="translate(${v.pt.x.toFixed(1)},${v.pt.y.toFixed(1)})" pointer-events="none">
          <circle cx="0" cy="0" r="6.5" fill="#16A34A" stroke="#FAF6EC" stroke-width="1.4"/>
          <circle cx="0" cy="0" r="2.2" fill="#FAF6EC"/>
        </g>`;
      }
    });
  }

  // Renderizado del Ladrón / Pirata
  let pirateSvg = '';
  if (board.template.seafarers && !board.template.noPirate && !(board.opts && board.opts.citiesAndKnights)) {
    const framePirate = board.template.pirateOnFrame ? getFramePiratePos(frame, board.template.pirateOnFrame) : null;
    const pirateHex = framePirate ? null : pickPirateWaterHex(hexes, resourceAssignment, board.template, board.pirateHexCoord);
    const cx = framePirate ? framePirate.x : (pirateHex ? pirateHex.x : hexes.reduce((a, h) => a + h.x, 0) / hexes.length);
    const cy = framePirate ? framePirate.y : (pirateHex ? pirateHex.y : hexes.reduce((a, h) => a + h.y, 0) / hexes.length);
    pirateSvg = `<g transform="translate(${cx.toFixed(1)},${cy.toFixed(1)})" pointer-events="none">
  <ellipse cx="0" cy="7" rx="16" ry="3.2" fill="#000" opacity="0.3"/>
  <path d="M-14,4 L14,4 L9,11 L-9,11 Z" fill="#2A2620" stroke="#000" stroke-width="0.6"/>
  <line x1="0" y1="4" x2="0" y2="-14" stroke="#2A2620" stroke-width="1.6"/>
  <path d="M0,-13 L11,-3 L0,-3 Z" fill="#9E2B1F" stroke="#000" stroke-width="0.5"/>
  <text x="0" y="23" text-anchor="middle" font-family="Inter,sans-serif" font-size="8" font-weight="700" fill="#DCE7EA">PIRATA</text>
</g>`;
  }

  // Pips Overlay en Vértices / Intersecciones (siempre precalculado en su capa para alternar en 0 ms)
  let pipsOverlaySvg = '';
  {
    const vertexMap = new Map();
    hexes.forEach(h => {
      if (resourceAssignment[h.id] === 'water') return;
      hexCorners(h).forEach(c => {
        const k = roundPt(c);
        if (!vertexMap.has(k)) vertexMap.set(k, { pt: c, hexIds: [] });
        vertexMap.get(k).hexIds.push(h.id);
      });
    });
    vertexMap.forEach(v => {
      let sumPips = 0;
      v.hexIds.forEach(id => {
        const num = numberAssignment[id];
        if (num) sumPips += effectivePipCount(num, board.template);
      });
      if (sumPips > 0) {
        const color = sumPips >= 11 ? '#9E2B1F' : sumPips >= 8 ? '#C0912E' : '#2A2620';
        pipsOverlaySvg += `<circle cx="${v.pt.x.toFixed(1)}" cy="${v.pt.y.toFixed(1)}" r="10" fill="#FBF3DC" stroke="${color}" stroke-width="1.5" pointer-events="none"/>`;
        pipsOverlaySvg += `<text x="${v.pt.x.toFixed(1)}" y="${(v.pt.y + 3.5).toFixed(1)}" text-anchor="middle" font-family="Inter,sans-serif" font-size="10" font-weight="800" fill="${color}" pointer-events="none">${sumPips}</text>`;
      }
    });
  }

  return `<svg id="catanSvg" viewBox="${minX} ${minY} ${w} ${h}" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
${defs}
<g id="viewportGroup" transform="translate(${appState.viewState.panX},${appState.viewState.panY}) scale(${appState.viewState.zoom})">
  <rect x="${minX - 500}" y="${minY - 500}" width="${w + 1000}" height="${h + 1000}" fill="#0d3542"/>
  <g id="layer-frame">${frameSvg}</g>
  <g id="layer-water">${waterSvg}</g>
  <g id="layer-ports">${portsSvg}</g>
  <g id="layer-fisheries">${fisheriesSvg}</g>
  <g id="layer-hexes">${hexesSvg}</g>
  <g id="layer-bridges">${bridgesSvg}</g>
  <g id="layer-heatmap" pointer-events="none" style="display:${appState.activeHeatmap ? '' : 'none'}">${heatmapSvg}</g>
  <g id="layer-scenario">${scenarioOverlaySvg}</g>
  <g id="layer-pirate">${pirateSvg}</g>
  <g id="layer-pips" pointer-events="none" style="display:${appState.activePipsOverlay ? '' : 'none'}">${pipsOverlaySvg}</g>
</g>
  </svg>`;
}

export function clampZoom(z) { return Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, z)); }

export function setupInteractiveControls({ onBoardEdited, onToast } = {}) {
  _onBoardEdited = onBoardEdited || null;
  _onToast = onToast || null;
  const viewport = document.getElementById('svgViewport');
  const tooltip = document.getElementById('hexTooltip');

  function clientToSvgPoint(clientX, clientY) {
    const svg = document.getElementById('catanSvg');
    if (!svg || !svg.getScreenCTM) return null;
    const ctm = svg.getScreenCTM();
    if (!ctm) return null;
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    return pt.matrixTransform(ctm.inverse());
  }

  function getSvgPixelsPerUnit() {
    const svg = document.getElementById('catanSvg');
    const ctm = svg && svg.getScreenCTM ? svg.getScreenCTM() : null;
    return (ctm && ctm.a > 0) ? ctm.a : 1;
  }

  function zoomAtClientPoint(targetZoom, clientX, clientY) {
    const oldZoom = appState.viewState.zoom;
    const newZoom = clampZoom(targetZoom);
    if (newZoom === oldZoom) return;
    const pt = clientToSvgPoint(clientX, clientY);
    if (pt) {
      const ratio = newZoom / oldZoom;
      appState.viewState.panX = pt.x - (pt.x - appState.viewState.panX) * ratio;
      appState.viewState.panY = pt.y - (pt.y - appState.viewState.panY) * ratio;
    }
    appState.viewState.zoom = newZoom;
    updateViewportTransform();
  }

  function showHexTooltip(hexId, clientX, clientY) {
    if (!appState.currentBoard) return;
    const hex = appState.currentBoard.hexes[hexId];
    if (!hex) return;
    const res = appState.currentBoard.resourceAssignment[hexId];
    const num = appState.currentBoard.numberAssignment[hexId];
    const isRobber = appState.currentBoard.robberHexId === hexId;

    const pips = num ? effectivePipCount(num, appState.currentBoard.template) : 0;
    const hexViolations = (appState.currentBoard.ruleViolations && appState.currentBoard.ruleViolations.violations || [])
      .filter(v => v.hexIds.includes(hexId));
    let html = `<b>${RESOURCE_META[res].icon} ${RESOURCE_META[res].terrain}</b><br>`;
    if (num) html += `Ficha: <b>${formatNumberToken(num, appState.currentBoard.template)}</b> (${pips} pips)<br>`;
    if (isRobber) html += `🥷 <b>El Ladrón está aquí</b><br>`;
    if (hexViolations.length) html += `<span style="color:#FCA5A5;font-weight:700">⚠️ ${hexViolations.map(v => v.label).join(' · ')}</span><br>`;
    html += `<span style="font-size:10px;opacity:.7">Axial: (${hex.q}, ${hex.r})</span>`;

    tooltip.innerHTML = html;
    tooltip.style.display = 'block';
    const rect = viewport.getBoundingClientRect();
    const tw = tooltip.offsetWidth || 160;
    const th = tooltip.offsetHeight || 70;
    let left = clientX - rect.left + 14;
    let top = clientY - rect.top + 14;
    if (left + tw + 16 > rect.width) left = Math.max(8, clientX - rect.left - tw - 18);
    if (top + th + 16 > rect.height) top = Math.max(8, clientY - rect.top - th - 18);
    tooltip.style.left = left + 'px';
    tooltip.style.top = top + 'px';
  }

  // Pointer Events: un mismo código para ratón, lápiz y pantallas táctiles.
  // 1 dedo/ratón = arrastrar (1:1 en unidades SVG) · 2 dedos = pellizcar centrado + pan.
  const activePointers = new Map();
  let dragStartClient = { x: 0, y: 0 };
  let dragStartPan = { x: 0, y: 0 };
  let dragMoved = false;
  let pinchStartDist = 0;
  let pinchStartZoom = 1;
  let pinchStartMidSvg = null;
  let pinchStartPan = { x: 0, y: 0 };
  let longPressTimer = null;
  let longPressTriggered = false;

  function clearLongPress() {
    if (longPressTimer) { clearTimeout(longPressTimer); longPressTimer = null; }
  }

  function beginDrag(x, y) {
    appState.viewState.isDragging = true;
    dragStartClient = { x, y };
    dragStartPan = { x: appState.viewState.panX, y: appState.viewState.panY };
    dragMoved = false;
  }

  function pointerDistance() {
    const [a, b] = [...activePointers.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  function pointerMidpoint() {
    const [a, b] = [...activePointers.values()];
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  }

  viewport.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (activePointers.size === 1) {
      longPressTriggered = false;
      clearLongPress();
      const hexGroup = e.target.closest('[data-hex-id]');
      if (e.pointerType !== 'mouse' && hexGroup && !appState.activeEditMode && appState.swapHexId === null) {
        const hexId = parseInt(hexGroup.dataset.hexId, 10);
        const cx = e.clientX, cy = e.clientY;
        longPressTimer = setTimeout(() => {
          longPressTriggered = true;
          appState.viewState.isDragging = false;
          showHexTooltip(hexId, cx, cy);
        }, 320);
      }
      beginDrag(e.clientX, e.clientY);
    } else if (activePointers.size === 2) {
      clearLongPress();
      appState.viewState.isDragging = false;
      pinchStartDist = pointerDistance();
      pinchStartZoom = appState.viewState.zoom;
      const mid = pointerMidpoint();
      pinchStartMidSvg = clientToSvgPoint(mid.x, mid.y);
      pinchStartPan = { x: appState.viewState.panX, y: appState.viewState.panY };
      tooltip.style.display = 'none';
    }
  });

  window.addEventListener('pointermove', (e) => {
    if (!activePointers.has(e.pointerId)) return;
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (activePointers.size >= 2 && pinchStartDist > 0) {
      const newZoom = clampZoom(pinchStartZoom * (pointerDistance() / pinchStartDist));
      const mid = pointerMidpoint();
      const curMidSvg = clientToSvgPoint(mid.x, mid.y);
      if (pinchStartMidSvg && curMidSvg) {
        const ratio = newZoom / pinchStartZoom;
        appState.viewState.panX = curMidSvg.x - (pinchStartMidSvg.x - pinchStartPan.x) * ratio;
        appState.viewState.panY = curMidSvg.y - (pinchStartMidSvg.y - pinchStartPan.y) * ratio;
      }
      appState.viewState.zoom = newZoom;
      updateViewportTransform();
    } else if (appState.viewState.isDragging) {
      const dxPx = e.clientX - dragStartClient.x;
      const dyPx = e.clientY - dragStartClient.y;
      if (Math.hypot(dxPx, dyPx) > 6) {
        dragMoved = true;
        clearLongPress();
        tooltip.style.display = 'none';
      }
      const scale = getSvgPixelsPerUnit();
      appState.viewState.panX = dragStartPan.x + dxPx / scale;
      appState.viewState.panY = dragStartPan.y + dyPx / scale;
      updateViewportTransform();
    }
  });

  function endPointer(e) {
    if (!activePointers.has(e.pointerId)) return;
    clearLongPress();
    activePointers.delete(e.pointerId);
    if (activePointers.size === 1) {
      // Al soltar un dedo del pellizco, se continúa arrastrando con el otro sin saltos.
      pinchStartDist = 0;
      const p = [...activePointers.values()][0];
      beginDrag(p.x, p.y);
    } else if (activePointers.size === 0) {
      pinchStartDist = 0;
      appState.viewState.isDragging = false;
      if (e.pointerType !== 'mouse' && !dragMoved && !longPressTriggered && !appState.activeEditMode && appState.swapHexId === null) {
        const hexGroup = e.target.closest ? e.target.closest('[data-hex-id]') : null;
        if (hexGroup) {
          showHexTooltip(parseInt(hexGroup.dataset.hexId, 10), e.clientX, e.clientY);
        } else {
          tooltip.style.display = 'none';
        }
      }
    }
  }
  window.addEventListener('pointerup', endPointer);
  window.addEventListener('pointercancel', endPointer);

  // Zoom con rueda centrado en el cursor (rango 0.65x a 2.5x)
  viewport.addEventListener('wheel', (e) => {
    e.preventDefault();
    const zoomFactor = e.deltaY < 0 ? 1.1 : 0.91;
    zoomAtClientPoint(appState.viewState.zoom * zoomFactor, e.clientX, e.clientY);
  }, { passive: false });

  // Hover & Tooltip (ratón)
  viewport.addEventListener('mousemove', (e) => {
    if (appState.viewState.isDragging) return;
    const hexGroup = e.target.closest('[data-hex-id]');
    if (hexGroup && appState.currentBoard) {
      showHexTooltip(parseInt(hexGroup.dataset.hexId, 10), e.clientX, e.clientY);
    } else {
      tooltip.style.display = 'none';
    }
  });

  viewport.addEventListener('mouseleave', () => { tooltip.style.display = 'none'; });

  viewport.addEventListener('click', (e) => {
    if (dragMoved) return;
    const hexGroup = e.target.closest('[data-hex-id]');
    if (!hexGroup || !appState.currentBoard) return;
    const hexId = parseInt(hexGroup.dataset.hexId, 10);

    if (appState.swapHexId !== null) {
      if (appState.swapHexId === hexId) {
        cancelSwapMode();
        if (_onToast) _onToast('Intercambio cancelado.', 'info', 1800);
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
      if (swapped && _onToast) _onToast('🔀 Hexágonos intercambiados.', 'ok', 2000);
      return;
    }

    if (appState.activeEditMode) {
      appState.selectedHexId = hexId;
      openEditModal(hexId);
      renderCurrentBoard();
    }
  });

  function zoomAtViewportCenter(factor) {
    const rect = viewport.getBoundingClientRect();
    zoomAtClientPoint(appState.viewState.zoom * factor, rect.left + rect.width / 2, rect.top + rect.height / 2);
  }

  document.getElementById('btnZoomIn').addEventListener('click', () => zoomAtViewportCenter(1.18));
  document.getElementById('btnZoomOut').addEventListener('click', () => zoomAtViewportCenter(0.85));
  document.getElementById('btnResetView').addEventListener('click', () => { appState.viewState.zoom = 1; appState.viewState.panX = 0; appState.viewState.panY = 0; updateViewportTransform(); });

  document.getElementById('btnToggleHeatmap').addEventListener('click', (e) => {
    appState.activeHeatmap = !appState.activeHeatmap;
    e.target.classList.toggle('active', appState.activeHeatmap);
    const layer = document.getElementById('layer-heatmap');
    if (layer) layer.style.display = appState.activeHeatmap ? '' : 'none';
    else renderCurrentBoard();
  });

  document.getElementById('btnTogglePips').addEventListener('click', (e) => {
    appState.activePipsOverlay = !appState.activePipsOverlay;
    e.target.classList.toggle('active', appState.activePipsOverlay);
    const layer = document.getElementById('layer-pips');
    if (layer) layer.style.display = appState.activePipsOverlay ? '' : 'none';
    else renderCurrentBoard();
  });

  document.getElementById('btnCloseEditModal')?.addEventListener('click', () => {
    closeEditModal();
    appState.selectedHexId = null;
    renderCurrentBoard();
  });

  document.getElementById('btnUndoEdit')?.addEventListener('click', () => {
    undoBoardEdit();
  });

  document.getElementById('btnRedoEdit')?.addEventListener('click', () => {
    redoBoardEdit();
  });

  document.getElementById('btnCancelSwap')?.addEventListener('click', () => {
    cancelSwapMode();
    if (_onToast) _onToast('Intercambio cancelado.', 'info', 1800);
  });

  document.getElementById('btnToggleEdit').addEventListener('click', (e) => {
    appState.activeEditMode = !appState.activeEditMode;
    e.currentTarget.classList.toggle('active', appState.activeEditMode);
    if (!appState.activeEditMode) {
      appState.selectedHexId = null;
      cancelSwapMode();
      closeEditModal();
    }
    renderCurrentBoard();
  });

  // Cerrar el modal al hacer clic fuera (excepto sobre otro hexágono o botones Deshacer/Rehacer)
  document.addEventListener('click', (e) => {
    const modal = document.getElementById('editModal');
    if (!modal || modal.style.display !== 'block') return;
    if (e.target.closest('#editModal')) return;
    if (e.target.closest('[data-hex-id]')) return;
    if (e.target.closest('#btnUndoEdit') || e.target.closest('#btnRedoEdit') || e.target.closest('#btnToggleEdit')) return;
    closeEditModal();
    appState.selectedHexId = null;
    renderCurrentBoard();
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
        closeEditModal();
        appState.selectedHexId = null;
        renderCurrentBoard();
      } else if (appState.swapHexId !== null) {
        e.preventDefault();
        cancelSwapMode();
        if (_onToast) _onToast('Intercambio cancelado.', 'info', 1800);
      } else if (appState.activeEditMode) {
        e.preventDefault();
        appState.activeEditMode = false;
        appState.selectedHexId = null;
        document.getElementById('btnToggleEdit')?.classList.remove('active');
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

export function updateViewportTransform() {
  const g = document.getElementById('viewportGroup');
  if (g) g.setAttribute('transform', `translate(${appState.viewState.panX},${appState.viewState.panY}) scale(${appState.viewState.zoom})`);
}

export function openEditModal(hexId) {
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
  const isNoNumTerrain = NO_NUMBER_TYPES.has(curRes);

  if (titleEl) {
    titleEl.textContent = `Editar Hex (${hex.q}, ${hex.r})`;
  }

  const filteredTerrains = getTemplateTerrains(board);
  const terrainsToShow = appState.editShowAllTerrains ? ALL_EDIT_TERRAINS : filteredTerrains;
  const curResMatch = curRes === 'lake2' ? 'lake' : curRes;

  terrainGrid.innerHTML = terrainsToShow.map(t => {
    const activeCls = t === curResMatch ? ' class="active"' : '';
    return `<button type="button" data-edit-res="${t}"${activeCls}>${RESOURCE_META[t].icon} ${RESOURCE_META[t].terrain}</button>`;
  }).join('');

  if (toggleAllBtn) {
    if (filteredTerrains.length >= ALL_EDIT_TERRAINS.length) {
      toggleAllBtn.style.display = 'none';
    } else {
      toggleAllBtn.style.display = 'block';
      toggleAllBtn.textContent = appState.editShowAllTerrains
        ? `Mostrar solo del escenario (${filteredTerrains.length})`
        : `Mostrar todos los terrenos (${ALL_EDIT_TERRAINS.length})`;
      toggleAllBtn.onclick = () => {
        appState.editShowAllTerrains = !appState.editShowAllTerrains;
        openEditModal(hexId);
      };
    }
  }

  const numbers = [2, 3, 4, 5, 6, 8, 9, 10, 11, 12, null];
  numberGrid.innerHTML = numbers.map(n => {
    const key = n === null ? 'none' : String(n);
    const isActive = (n === null && (curNum === null || curNum === undefined)) || (n !== null && curNum === n);
    const disabledAttr = (isNoNumTerrain && n !== null) ? ' disabled title="Este terreno no lleva ficha numérica"' : '';
    const classes = [isActive ? 'active' : '', (n === 6 || n === 8) ? 'num-red' : ''].filter(Boolean).join(' ');
    const classAttr = classes ? ` class="${classes}"` : '';
    const label = n === null ? 'Sin n°' : formatNumberToken(n, board.template);
    return `<button type="button" data-edit-num="${key}"${classAttr}${disabledAttr}>${label}</button>`;
  }).join('');

  modal.style.display = 'block';

  terrainGrid.querySelectorAll('[data-edit-res]').forEach(btn => {
    btn.addEventListener('click', () => {
      const nextRes = btn.dataset.editRes;
      applyBoardMutation(b => {
        b.resourceAssignment[hexId] = nextRes;
        if (NO_NUMBER_TYPES.has(nextRes)) b.numberAssignment[hexId] = null;
      });
      openEditModal(hexId);
    });
  });

  numberGrid.querySelectorAll('[data-edit-num]:not([disabled])').forEach(btn => {
    btn.addEventListener('click', () => {
      const val = btn.dataset.editNum;
      applyBoardMutation(b => {
        b.numberAssignment[hexId] = val === 'none' ? null : parseInt(val, 10);
      });
      openEditModal(hexId);
    });
  });

  const robberBtn = document.getElementById('btnMoveRobber');
  if (robberBtn) {
    const isHere = board.robberHexId === hexId;
    robberBtn.textContent = isHere ? '🥷 Ladrón aquí ✓' : '🥷 Mover Ladrón';
    robberBtn.onclick = () => {
      applyBoardMutation(b => { b.robberHexId = hexId; });
      openEditModal(hexId);
    };
  }

  const swapBtn = document.getElementById('btnStartSwap');
  if (swapBtn) {
    swapBtn.onclick = () => {
      appState.swapHexId = hexId;
      closeEditModal();
      updateSwapBanner();
      renderCurrentBoard();
    };
  }
}

export function closeEditModal() {
  if (typeof document === 'undefined') return;
  const modal = document.getElementById('editModal');
  if (modal) modal.style.display = 'none';
}

export function renderCurrentBoard() {
  if (typeof document === 'undefined' || !appState.currentBoard) return;
  const vp = document.getElementById('svgViewport');
  if (vp) vp.innerHTML = renderBoardSVG(appState.currentBoard);
}
