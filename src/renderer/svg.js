// ============================================================
// RENDERIZADO SVG POR CAPAS E INTERACTIVIDAD DE VISTA PREVIA
// ============================================================
import { SIZE, NO_NUMBER_TYPES, isNoNumberHex, RESOURCE_META, HEX_FILL_HEX, HEX_FILL_LIGHT, ZOOM_MIN, ZOOM_MAX } from '../config/constants.js';
import { appState } from '../state/appState.js';
import { t, tTerrain, tRuleViolation } from '../i18n/i18n.js';
import { escapeHtml } from '../storage/persistence.js';
import { nativeHaptic } from '../storage/nativeBridge.js';
import { axialToPixel, hexCorners, roundPt, computeBoardFrame, getFramePiratePos } from '../engine/geometry.js';
import { pipCount, lakePipCount, effectivePipCount, formatNumberToken, parseTokenNumbers, computeBoardFairness, isDualToken, isRedNumber } from '../engine/solver.js';

export function getBoardRows(board) {
  if (!board || !Array.isArray(board.hexes)) return [];
  const buckets = new Map();
  board.hexes.forEach(h => {
    if (board.resourceAssignment && board.resourceAssignment[h.id] === 'water') return;
    const key = Math.round(h.y / 12);
    if (!buckets.has(key)) buckets.set(key, { y: h.y, hexIds: [] });
    buckets.get(key).hexIds.push(h.id);
  });
  return Array.from(buckets.values())
    .sort((a, b) => a.y - b.y)
    .map(b => b.hexIds);
}

export function rotateBoard(deltaDeg) {
  const cur = appState.viewState.rotation || 0;
  appState.viewState.rotation = ((cur + deltaDeg) % 360 + 360) % 360;
  renderCurrentBoard();
  return appState.viewState.rotation;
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

function renderBoardFrameSVG(board, frame, hc = false, highlightFramePieces = false) {
  if (!frame || !frame.outerVertices.length) return '';
  const outerPath = 'M ' + frame.outerVertices.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' L ') + ' Z';
  const innerPath = frame.innerPoints.length
    ? 'M ' + frame.innerPoints.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' L ') + ' Z'
    : '';
  const ringPath = innerPath ? `${outerPath} ${innerPath}` : outerPath;

  let svg = '';
  // Base del marco con sombra exterior y degradado marino oficial
  svg += `<path d="${ringPath}" fill="url(#grad-frame-sea)" fill-rule="evenodd" filter="url(#frameShadow)"/>`;
  svg += `<path d="${ringPath}" fill="url(#frameWavePattern)" fill-rule="evenodd" opacity="${hc ? '0.18' : '0.28'}" pointer-events="none"/>`;

  // Costa arenosa impresa en el marco frontal (Catán Básico, 5–6j y Mercaderes y Bárbaros)
  if (frame.coastline && innerPath) {
    svg += `<g clip-path="url(#clip-frame-ring)" pointer-events="none">
      <path d="${innerPath}" fill="none" stroke="${hc ? '#E6F7FF' : '#B7E4F4'}" stroke-width="${hc ? '21' : '20'}" stroke-linejoin="round" opacity="${hc ? '0.68' : '0.48'}"/>
      <path d="${innerPath}" fill="none" stroke="${hc ? '#FFF4C2' : '#E8D6A2'}" stroke-width="${hc ? '12.5' : '11.5'}" stroke-linejoin="round" opacity="0.98"/>
      <path d="${innerPath}" fill="none" stroke="${hc ? '#041521' : '#C5A96A'}" stroke-width="${hc ? '2.6' : '3.2'}" stroke-linejoin="round" opacity="0.92"/>
    </g>`;
  } else if (innerPath) {
    // Borde interior limpio del marco de mar abierto (Navegantes y E&P)
    if (hc) {
      svg += `<path d="${innerPath}" fill="none" stroke="#041521" stroke-width="4" stroke-linejoin="round" opacity="0.92" pointer-events="none"/>`;
      svg += `<path d="${innerPath}" fill="none" stroke="#F0E442" stroke-width="1.9" stroke-linejoin="round" opacity="0.88" pointer-events="none"/>`;
    } else {
      svg += `<path d="${innerPath}" fill="none" stroke="#093852" stroke-width="2" stroke-linejoin="round" opacity="0.7" pointer-events="none"/>`;
    }
  }

  // Uniones de piezas tipo rompecabezas (resaltadas en Alto Contraste y en Paso 1 de Armar)
  frame.seams.forEach(s => {
    const d = buildPuzzleSeamPath(s.pOut, s.pIn, s.flip);
    if (hc) {
      svg += `<path class="frame-seam-hc" d="${d}" fill="none" stroke="#041521" stroke-width="5.2" opacity="0.96" stroke-linecap="round" pointer-events="none"/>`;
      svg += `<path class="frame-seam-hc" d="${d}" fill="none" stroke="#F0E442" stroke-width="2.4" opacity="0.98" stroke-linecap="round" pointer-events="none"/>`;
    } else if (highlightFramePieces) {
      svg += `<path d="${d}" fill="none" stroke="#041521" stroke-width="3.6" opacity="0.85" stroke-linecap="round" pointer-events="none"/>`;
      svg += `<path d="${d}" fill="none" stroke="#E0B65A" stroke-width="1.6" opacity="0.9" stroke-linecap="round" pointer-events="none"/>`;
    } else {
      svg += `<path d="${d}" fill="none" stroke="#7AD2F4" stroke-width="2.2" opacity="0.22" stroke-linecap="round" pointer-events="none"/>`;
      svg += `<path d="${d}" fill="none" stroke="#06293E" stroke-width="1.35" opacity="0.65" stroke-linecap="round" pointer-events="none"/>`;
    }
  });

  // Pistas de misión integradas en el marco de Exploradores y Piratas
  if (frame.kind === 'ep' && board.template && Array.isArray(board.template.missions)) {
    const is56 = board.template.playerCount === '6';
    const dots = is56 ? 8 : 6;
    if (board.template.missions.includes('lairs')) {
      svg += renderMissionTrackOnSide(frame.sides.N, t('trackLairs'), '🏴‍☠️', '#E0B65A', 0.56, 0.96, dots);
    }
    if (board.template.missions.includes('fish')) {
      svg += renderMissionTrackOnSide(frame.sides.NE, t('trackFish'), '🐟', '#38BDF8', 0.16, 0.84, dots);
    }
    if (board.template.missions.includes('spices')) {
      svg += renderMissionTrackOnSide(frame.sides.SE, t('trackSpices'), '🌶️', '#4ADE80', 0.16, 0.84, dots);
    }
  }

  // Bisel y contorno exterior del marco
  if (hc) {
    svg += `<path class="frame-outer-hc" d="${outerPath}" fill="none" stroke="#041521" stroke-width="5.4" stroke-linejoin="round" pointer-events="none"/>`;
    svg += `<path class="frame-outer-hc" d="${outerPath}" fill="none" stroke="#F0E442" stroke-width="2.6" opacity="0.96" stroke-linejoin="round" pointer-events="none"/>`;
  } else if (highlightFramePieces) {
    svg += `<path d="${outerPath}" fill="none" stroke="#052130" stroke-width="3.2" stroke-linejoin="round" pointer-events="none"/>`;
    svg += `<path d="${outerPath}" fill="none" stroke="#E0B65A" stroke-width="1.6" opacity="0.72" stroke-linejoin="round" pointer-events="none"/>`;
  } else {
    svg += `<path d="${outerPath}" fill="none" stroke="#62C2E8" stroke-width="1.6" opacity="0.35" stroke-linejoin="round" pointer-events="none"/>`;
    svg += `<path d="${outerPath}" fill="none" stroke="#052130" stroke-width="2.8" stroke-linejoin="round" pointer-events="none"/>`;
  }
  return svg;
}

const DARK_LABEL_TERRAINS = new Set(['wood', 'brick', 'ore', 'gold', 'swamp', 'castle', 'fog', 'fogParrot', 'fogGoose', 'council']);
let _cachedStaticSvgDefs = null;

function getStaticSvgDefs() {
  if (_cachedStaticSvgDefs !== null) return _cachedStaticSvgDefs;
  let s = '';
  Object.keys(HEX_FILL_HEX).forEach(res => {
    s += `<radialGradient id="grad-${res}" cx="35%" cy="30%" r="75%"><stop offset="0%" stop-color="${HEX_FILL_LIGHT[res]}"/><stop offset="100%" stop-color="${HEX_FILL_HEX[res]}"/></radialGradient>`;
  });
  s += `<linearGradient id="grad-frame-sea" x1="15%" y1="0%" x2="85%" y2="100%"><stop offset="0%" stop-color="#1E82B5"/><stop offset="50%" stop-color="#146797"/><stop offset="100%" stop-color="#0E4E76"/></linearGradient>`;
  s += `<pattern id="frameWavePattern" width="44" height="22" patternUnits="userSpaceOnUse"><path d="M 0 11 Q 11 6 22 11 T 44 11" fill="none" stroke="#8AD8F8" stroke-width="1.1" opacity="0.55"/></pattern>`;
  s += `<radialGradient id="grad-token" cx="35%" cy="30%" r="75%"><stop offset="0%" stop-color="#FBF3DC"/><stop offset="100%" stop-color="#E7D6A8"/></radialGradient>`;
  s += `<filter id="frameShadow" x="-15%" y="-15%" width="130%" height="130%"><feDropShadow dx="0" dy="5" stdDeviation="6" flood-color="#000" flood-opacity="0.48"/></filter>`;
  s += `<filter id="hexShadow" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="2" stdDeviation="2.5" flood-color="#000" flood-opacity="0.35"/></filter>`;
  s += `<filter id="glowSelect" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="0" stdDeviation="4" flood-color="#E0B65A" flood-opacity="0.9"/></filter>`;
  _cachedStaticSvgDefs = s;
  return s;
}

function getCachedBoardFrame(board) {
  const variantKey = board.selectedVariant?.variantName || '';
  const key = `${board.template?.id || ''}:${board.hexes?.length || 0}:${variantKey}`;
  if (board._cachedFrame && board._cachedFrameKey === key) return board._cachedFrame;
  const frame = computeBoardFrame(board.hexes, board.template);
  board._cachedFrame = frame;
  board._cachedFrameKey = key;
  return frame;
}

function buildHeatmapLayerSvg(board, hc) {
  const { hexes, resourceAssignment, numberAssignment } = board;
  let heatmapSvg = '';
  hexes.forEach(hex => {
    const res = resourceAssignment[hex.id];
    if (res === 'water') return;
    const num = numberAssignment[hex.id];
    if (!num || isNoNumberHex(res, hex.id, board.template)) return;
    const points = hexCorners(hex).map(c => c.x.toFixed(1) + ',' + c.y.toFixed(1)).join(' ');
    const p = effectivePipCount(num, board.template);
    if (hc) {
      const hcFill = p >= 5 ? 'rgba(213,94,0,0.48)' : p >= 3 ? 'rgba(240,228,66,0.40)' : 'rgba(0,114,178,0.42)';
      const hcStroke = p >= 5 ? '#D55E00' : p >= 3 ? '#F0E442' : '#0072B2';
      const hcDash = p >= 5 ? '' : p >= 3 ? ' stroke-dasharray="6,3"' : ' stroke-dasharray="2,3"';
      heatmapSvg += `<polygon points="${points}" fill="${hcFill}" stroke="${hcStroke}" stroke-width="${p >= 5 ? '3' : '2.2'}"${hcDash} pointer-events="none"/>`;
    } else {
      const heatmapColor = p >= 5 ? 'rgba(230,50,40,0.36)' : p >= 3 ? 'rgba(230,160,30,0.28)' : 'rgba(80,180,220,0.22)';
      heatmapSvg += `<polygon points="${points}" fill="${heatmapColor}" pointer-events="none"/>`;
    }
  });
  return heatmapSvg;
}

function buildPipsLayerSvg(board, hc, rot) {
  const { hexes, resourceAssignment, numberAssignment } = board;
  const fairness = board.fairness || computeBoardFairness(board);
  const topSet = new Set(fairness.topVertexKeys || []);
  const vertexMap = new Map();
  hexes.forEach(h => {
    if (resourceAssignment[h.id] === 'water') return;
    hexCorners(h).forEach(c => {
      const k = roundPt(c);
      if (!vertexMap.has(k)) vertexMap.set(k, { key: k, pt: c, hexIds: [] });
      vertexMap.get(k).hexIds.push(h.id);
    });
  });
  const fisheryPipsByVertex = new Map();
  (board.fisheries || []).forEach(f => {
    const fp = pipCount(f.num);
    if (fp <= 0) return;
    [f.p1, f.v, f.p2].forEach(pt => {
      if (!pt) return;
      const k = roundPt(pt);
      fisheryPipsByVertex.set(k, (fisheryPipsByVertex.get(k) || 0) + fp);
    });
  });

  let pipsOverlaySvg = '';
  vertexMap.forEach(v => {
    let sumPips = 0;
    v.hexIds.forEach(id => {
      const lp = lakePipCount(resourceAssignment[id]);
      if (lp > 0) {
        sumPips += lp;
      } else {
        const num = numberAssignment[id];
        if (num) sumPips += effectivePipCount(num, board.template);
      }
    });
    sumPips += fisheryPipsByVertex.get(v.key) || 0;
    if (sumPips > 0) {
      const isTop = topSet.has(v.key);
      const color = hc
        ? (sumPips >= 11 ? '#D55E00' : sumPips >= 8 ? '#0072B2' : '#111827')
        : (sumPips >= 11 ? '#9E2B1F' : sumPips >= 8 ? '#C0912E' : '#2A2620');
      const haloColor = hc ? '#0072B2' : '#E0B65A';
      const gStart = rot ? `<g transform="rotate(${-rot} ${v.pt.x.toFixed(1)} ${v.pt.y.toFixed(1)})" pointer-events="none">` : '';
      const gEnd = rot ? '</g>' : '';
      pipsOverlaySvg += gStart;
      if (isTop) {
        pipsOverlaySvg += `<circle class="pip-top-halo" cx="${v.pt.x.toFixed(1)}" cy="${v.pt.y.toFixed(1)}" r="13.5" fill="none" stroke="${haloColor}" stroke-width="2.6" pointer-events="none"/>`;
      }
      pipsOverlaySvg += `<circle cx="${v.pt.x.toFixed(1)}" cy="${v.pt.y.toFixed(1)}" r="${isTop ? '11' : '10'}" fill="${hc ? '#FFFFFF' : '#FBF3DC'}" stroke="${color}" stroke-width="${isTop ? '2.2' : (hc ? '1.9' : '1.5')}" pointer-events="none"/>`;
      pipsOverlaySvg += `<text x="${v.pt.x.toFixed(1)}" y="${(v.pt.y + 3.5).toFixed(1)}" text-anchor="middle" font-family="Inter,sans-serif" font-size="${isTop ? '10.5' : '10'}" font-weight="800" fill="${color}" pointer-events="none">${sumPips}</text>`;
      pipsOverlaySvg += gEnd;
    }
  });
  return pipsOverlaySvg;
}

function renderCkAccessoriesSVG(board, cx, trayY, showTrack, hc, rot) {
  const trackW = 248;
  const merchW = 82;
  const gap = 14;
  const h = 48;
  const totalW = showTrack ? (trackW + gap + merchW) : merchW;
  const startX = cx - totalW / 2;
  const borderCol = hc ? '#FFFFFF' : '#E0B65A';
  const bgCol = hc ? '#091B26' : '#0A2939';

  let inner = '';
  if (showTrack) {
    const tx = startX;
    // Placa de la Pista de la Llegada de los Bárbaros (8 casillas: inicio + 6 avance + ataque)
    inner += `<g class="ck-barbarian-track">`;
    inner += `<rect x="${tx.toFixed(1)}" y="${(trayY - h / 2).toFixed(1)}" width="${trackW}" height="${h}" rx="10" fill="${bgCol}" stroke="${borderCol}" stroke-width="${hc ? '2.2' : '1.6'}"/>`;
    inner += `<rect x="${(tx + 3).toFixed(1)}" y="${(trayY - h / 2 + 3).toFixed(1)}" width="${trackW - 6}" height="${h - 6}" rx="7.5" fill="none" stroke="rgba(224,182,90,0.28)" stroke-width="0.9"/>`;
    inner += `<text x="${(tx + trackW / 2).toFixed(1)}" y="${(trayY - 12.5).toFixed(1)}" text-anchor="middle" font-family="Inter,sans-serif" font-size="7.5" font-weight="800" letter-spacing="0.8" fill="${hc ? '#FFFFFF' : '#F3D683'}">⚔️ ${t('ckBarbarianTrackTitle')}</text>`;

    const spaces = 8;
    const padX = 20;
    const stepX = (trackW - padX * 2) / (spaces - 1);
    const lineY = trayY + 6;
    inner += `<line x1="${(tx + padX).toFixed(1)}" y1="${lineY.toFixed(1)}" x2="${(tx + trackW - padX).toFixed(1)}" y2="${lineY.toFixed(1)}" stroke="${hc ? '#E2E8F0' : '#5EA8C6'}" stroke-width="2" stroke-dasharray="4,3" opacity="0.75"/>`;

    for (let i = 0; i < spaces; i++) {
      const sx = tx + padX + i * stepX;
      const isStart = i === 0;
      const isRaid = i === spaces - 1;
      const r = isRaid ? 11 : (isStart ? 10.5 : 8.2);
      const fill = isRaid ? (hc ? '#D55E00' : '#8E2018') : (isStart ? '#134B66' : '#0F3C54');
      const stroke = isRaid ? '#F6D365' : (isStart ? '#E0B65A' : '#7BC4E2');
      inner += `<circle cx="${sx.toFixed(1)}" cy="${lineY.toFixed(1)}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${isRaid || isStart ? '1.8' : '1.2'}"/>`;
      if (isStart) {
        // Barco Bárbaro vectorial en la casilla de salida
        inner += `<g transform="translate(${sx.toFixed(1)},${lineY.toFixed(1)})">
          <path d="M-7,2 L7,2 L4.8,6 L-4.8,6 Z" fill="#1C1917" stroke="#F6EFDA" stroke-width="0.6"/>
          <line x1="0" y1="2" x2="0" y2="-6.5" stroke="#F6EFDA" stroke-width="1.2"/>
          <path d="M0,-6.2 L5.8,-1.2 L0,0.4 Z" fill="#C92A2A" stroke="#F6EFDA" stroke-width="0.45"/>
          <path d="M0,-6.2 L-4.4,-1.8 L0,0.2 Z" fill="#F8FAFC" opacity="0.9"/>
        </g>`;
      } else if (isRaid) {
        inner += `<text x="${sx.toFixed(1)}" y="${(lineY + 3.6).toFixed(1)}" text-anchor="middle" font-size="10.5">⚔️</text>`;
      } else {
        inner += `<text x="${sx.toFixed(1)}" y="${(lineY + 3).toFixed(1)}" text-anchor="middle" font-family="Inter,sans-serif" font-size="8" font-weight="700" fill="#DCEEF5">${i}</text>`;
      }
    }
    inner += `</g>`;
  }

  // Pieza del Comerciante (cono imperial violeta con ribete dorado en reserva)
  const mx = showTrack ? (startX + trackW + gap) : startX;
  const mcx = mx + merchW / 2;
  const merchFill = hc ? '#0072B2' : '#7C3AED';
  const merchDark = hc ? '#004E7A' : '#4C1D95';
  inner += `<g class="ck-merchant-piece">`;
  inner += `<rect x="${mx.toFixed(1)}" y="${(trayY - h / 2).toFixed(1)}" width="${merchW}" height="${h}" rx="10" fill="${bgCol}" stroke="${hc ? '#FFFFFF' : '#C084FC'}" stroke-width="${hc ? '2.2' : '1.6'}"/>`;
  inner += `<text x="${mcx.toFixed(1)}" y="${(trayY - 12.5).toFixed(1)}" text-anchor="middle" font-family="Inter,sans-serif" font-size="6.8" font-weight="800" letter-spacing="0.5" fill="${hc ? '#FFFFFF' : '#E9D5FF'}">${t('ckMerchantLabel')}</text>`;
  // Cono 3D estilizado del Comerciante + insignia +1 PV
  inner += `<g transform="translate(${(mcx - 16).toFixed(1)},${(trayY + 6).toFixed(1)})">
    <ellipse cx="0" cy="9.5" rx="9" ry="2.6" fill="#000" opacity="0.35"/>
    <path d="M-8,8 L-3,-6 Q0,-9 3,-6 L8,8 Q0,11 -8,8 Z" fill="${merchFill}" stroke="#F6D365" stroke-width="1.1"/>
    <path d="M0,-8 L3,-6 L8,8 Q4,10 0,9.5 Z" fill="${merchDark}" opacity="0.45"/>
    <circle cx="0" cy="-8.5" r="2.6" fill="#F6D365" stroke="${merchDark}" stroke-width="0.7"/>
    <path d="M-5.5,3 Q0,5.2 5.5,3" fill="none" stroke="#F6D365" stroke-width="1.1" opacity="0.9"/>
  </g>`;
  inner += `<rect x="${(mcx + 1).toFixed(1)}" y="${(trayY - 1.5).toFixed(1)}" width="31" height="15" rx="7.5" fill="${merchDark}" stroke="#F6D365" stroke-width="1"/>`;
  inner += `<text x="${(mcx + 16.5).toFixed(1)}" y="${(trayY + 9).toFixed(1)}" text-anchor="middle" font-family="Inter,sans-serif" font-size="7.8" font-weight="800" fill="#FFF8E1">${t('ckMerchantVp')}</text>`;
  inner += `</g>`;

  const rotAttr = rot ? ` transform="rotate(${-rot} ${cx.toFixed(1)} ${trayY.toFixed(1)})"` : '';
  return `<g id="ck-accessories-inner"${rotAttr} pointer-events="none">${inner}</g>`;
}

export function renderBoardSVG(board) {
  const { hexes, resourceAssignment, numberAssignment, ports } = board;
  const frame = getCachedBoardFrame(board);
  const xs = hexes.map(h => h.x), ys = hexes.map(h => h.y);
  if (frame && frame.outerVertices.length) {
    frame.outerVertices.forEach(p => { xs.push(p.x); ys.push(p.y); });
  }
  ports.forEach(p => {
    const dist = (typeof p.badgeDist === 'number' ? p.badgeDist : 34) + 18;
    xs.push(p.x + p.outX * dist);
    ys.push(p.y + p.outY * dist);
  });
  if (board.fisheries && board.fisheries.length) {
    board.fisheries.forEach(f => {
      const fx = typeof f.fx === 'number' ? f.fx : (f.x + f.outX * 44);
      const fy = typeof f.fy === 'number' ? f.fy : (f.y + f.outY * 44);
      xs.push(fx - 20, fx + 20);
      ys.push(fy - 20, fy + 20);
    });
  }
  const isCkActive = Boolean(board.opts && board.opts.citiesAndKnights);
  const showCkTrack = isCkActive && !(board.template && (board.template.ckNoBarbarianTrack || board.template.family === 'ataquebarbaros'));
  const rawMinX = Math.min(...xs), rawMaxX = Math.max(...xs);
  const rawMinY = Math.min(...ys), rawMaxY = Math.max(...ys);
  const ckCx = (rawMinX + rawMaxX) / 2;
  const ckTrayY = rawMinY - 40;
  if (isCkActive) {
    const ckHalfW = showCkTrack ? 174 : 44;
    xs.push(ckCx - ckHalfW, ckCx + ckHalfW);
    ys.push(ckTrayY - 28);
  }
  const margin = SIZE * 0.28;
  const minX = Math.min(...xs) - margin, maxX = Math.max(...xs) + margin;
  const minY = Math.min(...ys) - margin, maxY = Math.max(...ys) + margin;
  const w = maxX - minX, h = maxY - minY;
  const cx = minX + w / 2, cy = minY + h / 2;
  const rot = ((appState.viewState.rotation || 0) % 360 + 360) % 360;
  const hc = !!appState.highContrast;
  const guideStep = appState.buildGuideStep || 0;
  const boardRows = (guideStep === 2 || guideStep === 3) ? getBoardRows(board) : [];
  const activeRowSet = (boardRows.length > 0 && appState.buildGuideRow !== null && boardRows[appState.buildGuideRow])
    ? new Set(boardRows[appState.buildGuideRow])
    : null;

  const frameOuterPath = frame && frame.outerVertices.length
    ? 'M ' + frame.outerVertices.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' L ') + ' Z'
    : '';
  const frameInnerPath = frame && frame.innerPoints.length
    ? 'M ' + frame.innerPoints.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' L ') + ' Z'
    : '';

  const clipDef = (frameOuterPath && frameInnerPath)
    ? `<clipPath id="clip-frame-ring"><path d="${frameOuterPath} ${frameInnerPath}" clip-rule="evenodd"/></clipPath>`
    : '';
  const defs = `<defs>${getStaticSvgDefs()}${clipDef}</defs>`;
  const frameSvg = renderBoardFrameSVG(board, frame, hc, guideStep === 1);

  // Precalcular segmentos de río y sitios de puente para Los Ríos de Catán
  const riverSegmentsByHex = new Map();
  let bridgesSvg = '';
  const riverPaths = (board && Array.isArray(board.rivers))
    ? board.rivers
    : (board.template && Array.isArray(board.template.rivers) ? board.template.rivers : null);
  if (riverPaths) {
    riverPaths.forEach(path => {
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
            // Desembocadura del río hacia el estanque del pantano (sin tapar al ladrón ni el texto)
            const ex = cur.x + (pMx - cur.x) * 0.22;
            const ey = cur.y + (pMy - cur.y) * 0.22;
            d = `M ${pMx.toFixed(1)},${pMy.toFixed(1)} L ${ex.toFixed(1)},${ey.toFixed(1)}`;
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
  const firstLandHex = hexes.find(h => resourceAssignment[h.id] !== 'water') || hexes[0];
  const activeTabHexId = (appState.focusedHexId !== null && hexes[appState.focusedHexId])
    ? appState.focusedHexId
    : ((appState.selectedHexId !== null && hexes[appState.selectedHexId]) ? appState.selectedHexId : (firstLandHex ? firstLandHex.id : 0));

  function buildHexAriaLabel(hex, res, num) {
    const parts = [tTerrain(res) || 'Hex'];
    if (num && !isNoNumberHex(res, hex.id, board.template)) parts.push(t('ariaNumber', { n: formatNumberToken(num, board.template) }));
    if (board.robberHexId === hex.id) parts.push(t('ariaRobber'));
    parts.push(t('ariaAxial', { q: hex.q, r: hex.r }));
    return parts.join(', ');
  }

  let waterSvg = '', hexesSvg = '';
  const hlNum = appState.highlightedNumber;
  hexes.forEach(hex => {
    const res = resourceAssignment[hex.id];
    const corners = hexCorners(hex);
    const points = corners.map(c => c.x.toFixed(1) + ',' + c.y.toFixed(1)).join(' ');
    const isSelected = appState.selectedHexId === hex.id || appState.swapHexId === hex.id;
    const isForbidMid = forbidMidSet.has(hex.id);
    const isViolated = violatedSet.has(hex.id);
    const isRowActive = activeRowSet ? activeRowSet.has(hex.id) : false;
    const isRowDimmed = activeRowSet ? !isRowActive : false;
    const tabIdxAttr = hex.id === activeTabHexId ? '0' : '-1';

    if (res === 'water') {
      const wStroke = isSelected ? '#E0B65A' : (hc ? '#E2E8F0' : '#0A2A35');
      const wStrokeW = isSelected ? '3.2' : (hc ? '1.5' : '1');
      const wLabel = escapeHtml(buildHexAriaLabel(hex, res, null));
      const wDim = (appState.highlightedTerrain && appState.highlightedTerrain !== 'water') || hlNum !== null;
      waterSvg += `<polygon class="hex-water" points="${points}" fill="url(#grad-water)" stroke="${wStroke}" stroke-width="${wStrokeW}" stroke-linejoin="round" opacity="${wDim ? .25 : .9}" data-hex-id="${hex.id}" data-res="water" role="button" tabindex="${tabIdxAttr}" aria-label="${wLabel}"/>`;
      return;
    }

    const num = numberAssignment[hex.id];
    const tokenNums = (num && !isNoNumberHex(res, hex.id, board.template)) ? parseTokenNumbers(num) : [];
    const numMatch = hlNum === null || tokenNums.includes(hlNum);
    const resMatch = !appState.highlightedTerrain || appState.highlightedTerrain === res;
    const isDimmed = !resMatch || !numMatch || isRowDimmed;
    const filterAttr = (isSelected || isRowActive || (hlNum !== null && numMatch)) ? 'filter="url(#glowSelect)"' : '';
    const opacityAttr = isDimmed ? 'opacity="0.22"' : (guideStep === 4 ? 'opacity="0.55"' : 'opacity="1"');

    const baseStroke = hc ? '#FFFFFF' : '#1c1712';
    const strokeColor = (isSelected || isRowActive) ? '#E0B65A' : (isForbidMid ? '#38BDF8' : (res === 'fogParrot' ? '#22C55E' : (res === 'fogGoose' ? '#F97316' : (res === 'council' ? '#38BDF8' : baseStroke))));
    const strokeWidth = (isSelected || isRowActive) ? '3.5' : (isForbidMid ? '3' : ((res === 'fogParrot' || res === 'fogGoose') ? '2.8' : (res === 'council' ? '2.4' : (hc ? '2.8' : '2.2'))));
    const ariaLabel = escapeHtml(buildHexAriaLabel(hex, res, num));
    const safeRes = escapeHtml(res);
    hexesSvg += `<g ${filterAttr} ${opacityAttr} class="hex-group" data-hex-id="${hex.id}" data-res="${safeRes}" data-nums="${tokenNums.join(',')}" role="button" tabindex="${tabIdxAttr}" aria-label="${ariaLabel}">`;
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

    // Contra-rotación de contenido del hexágono para mantener legibles textos y números (evita 6↔9 al rotar 180°)
    if (rot) hexesSvg += `<g transform="rotate(${-rot} ${hex.x.toFixed(1)} ${hex.y.toFixed(1)})" pointer-events="none">`;
    const isDarkTerrain = DARK_LABEL_TERRAINS.has(res);
    const labelFill = hc ? '#FFFFFF' : (isDarkTerrain ? '#FAF4E2' : '#1C1712');
    const labelHalo = hc
      ? ''
      : (isDarkTerrain
        ? ' paint-order="stroke" stroke="rgba(10,16,20,0.72)" stroke-width="2.2" stroke-linejoin="round"'
        : ' paint-order="stroke" stroke="rgba(255,250,236,0.55)" stroke-width="1.6" stroke-linejoin="round"');
    const hexLabel = res === 'fog' ? (appState.lang === 'en' ? 'Fog' : 'Niebla') : tTerrain(res);
    hexesSvg += `<text x="${hex.x}" y="${hex.y - 16}" text-anchor="middle" font-size="24" pointer-events="none">${RESOURCE_META[res].icon}</text>`;
    if (hc) {
      const badgeW = Math.min(78, Math.max(60, Math.round(hexLabel.length * 5.2 + 12)));
      hexesSvg += `<rect x="${(hex.x - badgeW / 2).toFixed(1)}" y="${(hex.y - 10).toFixed(1)}" width="${badgeW}" height="12" rx="4" fill="rgba(0,0,0,0.78)" pointer-events="none"/>`;
    }
    hexesSvg += `<text x="${hex.x}" y="${hex.y - 1}" text-anchor="middle" font-family="Inter,sans-serif" font-size="8.5" font-weight="700" letter-spacing="0.4" fill="${labelFill}"${labelHalo} pointer-events="none">${escapeHtml(hexLabel)}</text>`;

    if (res === 'council') {
      hexesSvg += `<circle cx="${hex.x}" cy="${(hex.y - 35).toFixed(1)}" r="7.5" fill="#0D3542" stroke="#E0B65A" stroke-width="1.2" pointer-events="none"/>`;
      hexesSvg += `<text x="${hex.x}" y="${(hex.y - 31.8).toFixed(1)}" text-anchor="middle" font-size="9" pointer-events="none">⚓</text>`;
      hexesSvg += `<circle cx="${hex.x}" cy="${(hex.y + 35).toFixed(1)}" r="7.5" fill="#0D3542" stroke="#E0B65A" stroke-width="1.2" pointer-events="none"/>`;
      hexesSvg += `<text x="${hex.x}" y="${(hex.y + 38.2).toFixed(1)}" text-anchor="middle" font-size="9" pointer-events="none">⚓</text>`;
    }

    const showTokens = guideStep !== 2;
    if (showTokens) {
      if (isNoNumberHex(res, hex.id, board.template) || num === null || num === undefined) {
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
      <path d="M0,-13 C7,-13 9,-5 8,3 C11,5 11,10 6,11 L-6,11 C-11,10 -11,5 -8,3 C-9,-5 -7,-13 0,-13 Z" fill="#2A2620" stroke="${hc ? '#FFF' : '#000'}" stroke-width="${hc ? '1.3' : '0.6'}"/>
      <circle cx="0" cy="-15" r="5.2" fill="#2A2620" stroke="${hc ? '#FFF' : '#000'}" stroke-width="${hc ? '1.3' : '0.6'}"/>
    </g>`;
        }
      } else {
        const isDual = isDualToken(num, board.template);
        const isRed = isRedNumber(num);
        const cyTok = hex.y + 22;
        const labelTxt = formatNumberToken(num, board.template);
        const safeLabelTxt = escapeHtml(labelTxt);
        const fontSize = isDual ? (String(labelTxt).length >= 5 ? '10.5' : '12') : '17';
        const redColor = hc ? '#B91C1C' : '#9E2B1F';
        const tokFill = hc ? '#FFFFFF' : 'url(#grad-token)';
        const tokStroke = isRed ? redColor : (hc ? '#111827' : '#8a7539');
        hexesSvg += `<circle cx="${hex.x}" cy="${cyTok}" r="16" fill="${tokFill}" stroke="${tokStroke}" stroke-width="${isRed ? (hc ? '2.6' : '2') : (hc ? '1.8' : '1.3')}" pointer-events="none"/>`;
        hexesSvg += `<text x="${hex.x}" y="${cyTok + (isDual ? 4.5 : 6.5)}" text-anchor="middle" font-family="Inter,sans-serif" font-size="${fontSize}" font-weight="800" fill="${isRed ? redColor : '#111827'}" pointer-events="none">${safeLabelTxt}</text>`;
        const pips = effectivePipCount(num, board.template);
        const dotSpacing = 4.3, startX = hex.x - (dotSpacing * (pips - 1)) / 2;
        for (let i = 0; i < pips; i++) hexesSvg += `<circle cx="${(startX + i * dotSpacing).toFixed(1)}" cy="${cyTok + 11.5}" r="${hc ? '1.35' : '1.15'}" fill="${isRed ? redColor : '#111827'}" pointer-events="none"/>`;
      }
    }
    if (rot) hexesSvg += `</g>`;
    
    if (isViolated && !isSelected) {
      hexesSvg += `<polygon points="${points}" fill="none" stroke="#EF4444" stroke-width="3.6" stroke-dasharray="7,4" stroke-linejoin="round" pointer-events="none"/>`;
    }
    if (window.DEBUG_COORDS) {
      hexesSvg += `<text x="${hex.x}" y="${hex.y + 42}" text-anchor="middle" font-size="9" font-family="monospace" fill="#FFD700" pointer-events="none">${hex.q},${hex.r}</text>`;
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

      const isFishNumMatch = hlNum !== null && f.num === hlNum;
      const fDim = (!!hl && !isFishMatch) || (hlNum !== null && !isFishNumMatch);
      fisheriesSvg += `<g opacity="${fDim ? '0.22' : '1'}" class="fishery-group" data-fish-num="${f.num}">`;
      if (f.p1 && f.p2 && f.v) {
        fisheriesSvg += `<line x1="${f.p1.x.toFixed(1)}" y1="${f.p1.y.toFixed(1)}" x2="${fx.toFixed(1)}" y2="${fy.toFixed(1)}" stroke="#3A889F" stroke-width="2" stroke-linecap="round" stroke-dasharray="3,2" opacity="0.85"/>`;
        fisheriesSvg += `<line x1="${f.v.x.toFixed(1)}" y1="${f.v.y.toFixed(1)}" x2="${fx.toFixed(1)}" y2="${fy.toFixed(1)}" stroke="#3A889F" stroke-width="2" stroke-linecap="round" stroke-dasharray="3,2" opacity="0.85"/>`;
        fisheriesSvg += `<line x1="${f.p2.x.toFixed(1)}" y1="${f.p2.y.toFixed(1)}" x2="${fx.toFixed(1)}" y2="${fy.toFixed(1)}" stroke="#3A889F" stroke-width="2" stroke-linecap="round" stroke-dasharray="3,2" opacity="0.85"/>`;
      }

      fisheriesSvg += `<g transform="translate(${fx.toFixed(1)},${fy.toFixed(1)})${rot ? ` rotate(${-rot})` : ''}" pointer-events="none">
        <rect x="-18" y="-18" width="36" height="36" rx="8" fill="#185A74" stroke="${fishStroke}" stroke-width="${fishStrokeW}"${fishFilter && fishFilter !== 'url(#hexShadow)' ? ` filter="${fishFilter}"` : ''}/>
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
    const badgeFilterAttr = isPortMatch ? ' filter="url(#glowSelect)"' : '';
    const badgeStroke = isPortMatch ? '#E0B65A' : '#1c1712';
    const badgeStrokeW = isPortMatch ? '2.6' : '1.6';
    const safePortType = escapeHtml(p.type);
    const portIcon = PORT_ICONS[p.type] || '⚓';

    portsSvg += `<g opacity="${portOpacity}" class="port-group" data-port-type="${safePortType}">`;
    if (p.p1 && p.p2) {
      portsSvg += `<line x1="${p.p1.x.toFixed(1)}" y1="${p.p1.y.toFixed(1)}" x2="${bx.toFixed(1)}" y2="${by.toFixed(1)}" stroke="#E0B65A" stroke-width="${isPortMatch ? '2.8' : '2.2'}" stroke-linecap="round" opacity="0.9"/>`;
      portsSvg += `<line x1="${p.p2.x.toFixed(1)}" y1="${p.p2.y.toFixed(1)}" x2="${bx.toFixed(1)}" y2="${by.toFixed(1)}" stroke="#E0B65A" stroke-width="${isPortMatch ? '2.8' : '2.2'}" stroke-linecap="round" opacity="0.9"/>`;
    }
    portsSvg += `<g${rot ? ` transform="rotate(${-rot} ${bx.toFixed(1)} ${by.toFixed(1)})"` : ''}>`;
    portsSvg += `<circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="16" fill="${fillColor || '#C0912E'}" stroke="${hc ? '#FFFFFF' : badgeStroke}" stroke-width="${hc ? '2.2' : badgeStrokeW}"${badgeFilterAttr}/>`;
    portsSvg += `<text x="${bx.toFixed(1)}" y="${(by - 3).toFixed(1)}" text-anchor="middle" font-size="13">${portIcon}</text>`;
    const portTextFill = (hc || p.type === 'wood' || p.type === 'brick' || p.type === 'ore') ? '#FAF4E2' : '#1c1712';
    portsSvg += `<text x="${bx.toFixed(1)}" y="${(by + 10).toFixed(1)}" text-anchor="middle" font-family="Inter,sans-serif" font-size="8" font-weight="800" fill="${portTextFill}">${p.type === 'generic' ? '3:1' : '2:1'}</text>`;
    portsSvg += `</g></g>`;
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
          <circle cx="0" cy="0" r="12.5" fill="#FBF3DC" stroke="${isRed ? '#9E2B1F' : '#8a7539'}" stroke-width="${isRed ? '2' : '1.4'}"/>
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
        <circle cx="0" cy="0" r="11" fill="#FBF3DC" stroke="#8F6A1E" stroke-width="1.5"/>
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
    const px = framePirate ? framePirate.x : (pirateHex ? pirateHex.x : hexes.reduce((a, h) => a + h.x, 0) / hexes.length);
    const py = framePirate ? framePirate.y : (pirateHex ? pirateHex.y : hexes.reduce((a, h) => a + h.y, 0) / hexes.length);
    pirateSvg = `<g transform="translate(${px.toFixed(1)},${py.toFixed(1)})${rot ? ` rotate(${-rot})` : ''}" pointer-events="none">
  <ellipse cx="0" cy="7" rx="16" ry="3.2" fill="#000" opacity="0.3"/>
  <path d="M-14,4 L14,4 L9,11 L-9,11 Z" fill="#2A2620" stroke="#000" stroke-width="0.6"/>
  <line x1="0" y1="4" x2="0" y2="-14" stroke="#2A2620" stroke-width="1.6"/>
  <path d="M0,-13 L11,-3 L0,-3 Z" fill="#9E2B1F" stroke="#000" stroke-width="0.5"/>
  <text x="0" y="23" text-anchor="middle" font-family="Inter,sans-serif" font-size="8" font-weight="700" fill="#DCE7EA">${t('pirateLabel')}</text>
</g>`;
  }

  // Capas Heatmap y Pips generadas perezosamente solo cuando están visibles
  const showHeatmap = appState.activeHeatmap && guideStep !== 1 && guideStep !== 2;
  const showPips = appState.activePipsOverlay && guideStep !== 1 && guideStep !== 2;
  const heatmapSvg = showHeatmap ? buildHeatmapLayerSvg(board, hc) : '';
  const pipsOverlaySvg = showPips ? buildPipsLayerSvg(board, hc, rot) : '';

  const hasPrintedPorts = Boolean(board.template && board.template.framePortLayout);
  const hexesLayerStyle = guideStep === 1 ? ' style="display:none"' : '';
  const portsLayerStyle = hasPrintedPorts
    ? ((guideStep === 2 || guideStep === 3) ? ' opacity="0.22"' : '')
    : (guideStep === 1 ? ' style="display:none"' : ((guideStep === 2 || guideStep === 3) ? ' opacity="0.14"' : ''));
  const fisheriesLayerStyle = guideStep === 1 ? ' style="display:none"' : ((guideStep === 2 || guideStep === 3) ? ' opacity="0.14"' : '');
  const bridgesLayerStyle = guideStep === 1 ? ' style="display:none"' : '';
  const scenarioLayerStyle = (guideStep === 1 || guideStep === 2) ? ' style="display:none"' : (guideStep === 3 ? ' opacity="0.35"' : '');
  const vpTransform = `translate(${appState.viewState.panX},${appState.viewState.panY}) scale(${appState.viewState.zoom})${rot ? ` rotate(${rot} ${cx.toFixed(1)} ${cy.toFixed(1)})` : ''}`;

  const ckAccessoriesSvg = isCkActive ? renderCkAccessoriesSVG(board, ckCx, ckTrayY, showCkTrack, hc, rot) : '';
  const ckLayerStyle = guideStep === 2 ? ' opacity="0.35"' : '';

  return `<svg id="catanSvg" viewBox="${minX} ${minY} ${w} ${h}" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
${defs}
<g id="viewportGroup" data-cx="${cx.toFixed(1)}" data-cy="${cy.toFixed(1)}" transform="${vpTransform}">
  <rect x="${minX - 500}" y="${minY - 500}" width="${w + 1000}" height="${h + 1000}" fill="#0d3542"/>
  <g id="layer-frame">${frameSvg}</g>
  <g id="layer-water">${waterSvg}</g>
  <g id="layer-ports"${portsLayerStyle}>${portsSvg}</g>
  <g id="layer-fisheries"${fisheriesLayerStyle}>${fisheriesSvg}</g>
  <g id="layer-hexes"${hexesLayerStyle}>${hexesSvg}</g>
  <g id="layer-bridges"${bridgesLayerStyle}>${bridgesSvg}</g>
  <g id="layer-heatmap" data-built="${showHeatmap ? '1' : '0'}" pointer-events="none" style="display:${showHeatmap ? '' : 'none'}">${heatmapSvg}</g>
  <g id="layer-scenario"${scenarioLayerStyle}>${scenarioOverlaySvg}</g>
  <g id="layer-pirate"${scenarioLayerStyle}>${pirateSvg}</g>
  <g id="layer-ck"${ckLayerStyle}>${ckAccessoriesSvg}</g>
  <g id="layer-pips" data-built="${showPips ? '1' : '0'}" pointer-events="none" style="display:${showPips ? '' : 'none'}">${pipsOverlaySvg}</g>
</g>
  </svg>`;
}

export function clampZoom(z) { return Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, z)); }

let _interactiveControlsInitialized = false;

export function setupInteractiveControls({ onHexClick } = {}) {
  if (_interactiveControlsInitialized) return;
  const viewport = document.getElementById('svgViewport');
  if (!viewport) return;
  _interactiveControlsInitialized = true;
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

  let _lastTipHexId = null;
  let _lastTipBoard = null;
  let _lastTipSig = '';

  function showHexTooltip(hexId, clientX, clientY) {
    if (!appState.currentBoard) return;
    const hex = appState.currentBoard.hexes[hexId];
    if (!hex) return;
    const res = appState.currentBoard.resourceAssignment[hexId];
    const num = appState.currentBoard.numberAssignment[hexId];
    const isRobber = appState.currentBoard.robberHexId === hexId;
    const sig = `${res}|${num}|${isRobber}|${appState.lang}`;

    if (_lastTipHexId !== hexId || _lastTipBoard !== appState.currentBoard || _lastTipSig !== sig) {
      const pips = num ? effectivePipCount(num, appState.currentBoard.template) : 0;
      const hexViolations = (appState.currentBoard.ruleViolations && appState.currentBoard.ruleViolations.violations || [])
        .filter(v => v.hexIds.includes(hexId));
      const meta = RESOURCE_META[res] || { icon: '⬡' };
      let html = `<b>${meta.icon} ${escapeHtml(tTerrain(res))}</b><br>`;
      if (num) html += `${escapeHtml(t('tooltipToken'))}: <b>${escapeHtml(formatNumberToken(num, appState.currentBoard.template))}</b> (${pips} ${escapeHtml(t('tooltipPips'))})<br>`;
      if (isRobber) html += `<b>${escapeHtml(t('tooltipRobber'))}</b><br>`;
      if (hexViolations.length) html += `<span class="tooltip-violation">${escapeHtml(hexViolations.map(v => tRuleViolation(v.code, v.label)).join(' · '))}</span><br>`;
      html += `<span class="tooltip-axial">${escapeHtml(t('tooltipAxial'))}: (${hex.q}, ${hex.r})</span>`;
      tooltip.innerHTML = html;
      _lastTipHexId = hexId;
      _lastTipBoard = appState.currentBoard;
      _lastTipSig = sig;
    }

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
    dragScale = getSvgPixelsPerUnit() || 1;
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
          nativeHaptic(15);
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
      pinchStartCtm = document.getElementById('catanSvg')?.getScreenCTM?.() || null;
      pinchStartPan = { x: appState.viewState.panX, y: appState.viewState.panY };
      tooltip.style.display = 'none';
    }
  });

  let dragScale = 1;
  let pinchStartCtm = null;
  let _rafTransformId = 0;
  let _rafHoverId = 0;
  let _pendingHover = null;
  let _pendingWheel = null;
  let _rafWheelId = 0;
  function scheduleViewportTransform() {
    if (typeof requestAnimationFrame !== 'function') {
      updateViewportTransform();
      return;
    }
    if (_rafTransformId) return;
    _rafTransformId = requestAnimationFrame(() => {
      _rafTransformId = 0;
      updateViewportTransform();
    });
  }

  window.addEventListener('pointermove', (e) => {
    if (!activePointers.has(e.pointerId)) return;
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (activePointers.size >= 2 && pinchStartDist > 0) {
      const newZoom = clampZoom(pinchStartZoom * (pointerDistance() / pinchStartDist));
      const mid = pointerMidpoint();
      let curMidSvg = null;
      const svg = document.getElementById('catanSvg');
      if (pinchStartCtm && svg && svg.createSVGPoint) {
        const pt = svg.createSVGPoint();
        pt.x = mid.x;
        pt.y = mid.y;
        curMidSvg = pt.matrixTransform(pinchStartCtm.inverse());
      } else {
        curMidSvg = clientToSvgPoint(mid.x, mid.y);
      }
      if (pinchStartMidSvg && curMidSvg) {
        const ratio = newZoom / pinchStartZoom;
        appState.viewState.panX = curMidSvg.x - (pinchStartMidSvg.x - pinchStartPan.x) * ratio;
        appState.viewState.panY = curMidSvg.y - (pinchStartMidSvg.y - pinchStartPan.y) * ratio;
      }
      appState.viewState.zoom = newZoom;
      scheduleViewportTransform();
    } else if (appState.viewState.isDragging) {
      const dxPx = e.clientX - dragStartClient.x;
      const dyPx = e.clientY - dragStartClient.y;
      if (Math.hypot(dxPx, dyPx) > 6) {
        dragMoved = true;
        clearLongPress();
        tooltip.style.display = 'none';
      }
      appState.viewState.panX = dragStartPan.x + dxPx / dragScale;
      appState.viewState.panY = dragStartPan.y + dyPx / dragScale;
      scheduleViewportTransform();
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

  // Zoom con rueda centrado en el cursor (rango 0.65x a 2.5x) agrupado en rAF
  viewport.addEventListener('wheel', (e) => {
    e.preventDefault();
    const zoomFactor = e.deltaY < 0 ? 1.1 : 0.91;
    _pendingWheel = {
      factor: (_pendingWheel ? _pendingWheel.factor * zoomFactor : zoomFactor),
      x: e.clientX,
      y: e.clientY
    };
    if (typeof requestAnimationFrame !== 'function') {
      const pw = _pendingWheel; _pendingWheel = null;
      zoomAtClientPoint(appState.viewState.zoom * pw.factor, pw.x, pw.y);
      return;
    }
    if (_rafWheelId) return;
    _rafWheelId = requestAnimationFrame(() => {
      _rafWheelId = 0;
      if (!_pendingWheel) return;
      const pw = _pendingWheel; _pendingWheel = null;
      zoomAtClientPoint(appState.viewState.zoom * pw.factor, pw.x, pw.y);
    });
  }, { passive: false });

  // Hover & Tooltip (ratón) agrupado en rAF
  viewport.addEventListener('mousemove', (e) => {
    if (appState.viewState.isDragging) return;
    const hexGroup = e.target.closest('[data-hex-id]');
    if (hexGroup && appState.currentBoard) {
      _pendingHover = { hexId: parseInt(hexGroup.dataset.hexId, 10), x: e.clientX, y: e.clientY };
      if (typeof requestAnimationFrame !== 'function') {
        const ph = _pendingHover; _pendingHover = null;
        showHexTooltip(ph.hexId, ph.x, ph.y);
        return;
      }
      if (_rafHoverId) return;
      _rafHoverId = requestAnimationFrame(() => {
        _rafHoverId = 0;
        if (!_pendingHover) return;
        const ph = _pendingHover; _pendingHover = null;
        showHexTooltip(ph.hexId, ph.x, ph.y);
      });
    } else {
      _pendingHover = null;
      tooltip.style.display = 'none';
    }
  });

  viewport.addEventListener('mouseleave', () => { tooltip.style.display = 'none'; });

  viewport.addEventListener('click', (e) => {
    if (dragMoved) return;
    const hexGroup = e.target.closest('[data-hex-id]');
    if (!hexGroup || !appState.currentBoard) return;
    const hexId = parseInt(hexGroup.dataset.hexId, 10);
    appState.focusedHexId = hexId;
    if (onHexClick) onHexClick(hexId);
  });

  // Navegación accesible por teclado en hexágonos (tabindex itinerante + flechas + Enter/Espacio)
  viewport.addEventListener('focusin', (e) => {
    const hexEl = e.target && e.target.closest ? e.target.closest('[data-hex-id]') : null;
    if (!hexEl || !appState.currentBoard) return;
    const hexId = parseInt(hexEl.dataset.hexId, 10);
    appState.focusedHexId = hexId;
    viewport.querySelectorAll('[data-hex-id]').forEach(el => {
      el.setAttribute('tabindex', el === hexEl ? '0' : '-1');
    });
    if (typeof hexEl.getBoundingClientRect === 'function') {
      const r = hexEl.getBoundingClientRect();
      showHexTooltip(hexId, r.left + r.width / 2, r.top + r.height / 2);
    }
  });

  viewport.addEventListener('focusout', (e) => {
    if (!e.relatedTarget || !viewport.contains(e.relatedTarget)) {
      tooltip.style.display = 'none';
    }
  });

  viewport.addEventListener('keydown', (e) => {
    const hexEl = e.target && e.target.closest ? e.target.closest('[data-hex-id]') : null;
    if (!hexEl || !appState.currentBoard) return;
    const hexId = parseInt(hexEl.dataset.hexId, 10);
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (appState.activeEditMode || appState.swapHexId !== null) {
        if (onHexClick) onHexClick(hexId);
      } else if (typeof hexEl.getBoundingClientRect === 'function') {
        const r = hexEl.getBoundingClientRect();
        showHexTooltip(hexId, r.left + r.width / 2, r.top + r.height / 2);
      }
      return;
    }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      const curHex = appState.currentBoard.hexes[hexId];
      const nextHex = findDirectionalHex(appState.currentBoard.hexes, curHex, e.key);
      if (nextHex) {
        const nextEl = viewport.querySelector(`[data-hex-id="${nextHex.id}"]`);
        if (nextEl && typeof nextEl.focus === 'function') {
          nextEl.focus({ preventScroll: true });
        }
      }
    }
  });

  function zoomAtViewportCenter(factor) {
    const rect = viewport.getBoundingClientRect();
    zoomAtClientPoint(appState.viewState.zoom * factor, rect.left + rect.width / 2, rect.top + rect.height / 2);
  }

  document.getElementById('btnZoomIn')?.addEventListener('click', () => zoomAtViewportCenter(1.18));
  document.getElementById('btnZoomOut')?.addEventListener('click', () => zoomAtViewportCenter(0.85));
  document.getElementById('btnResetView')?.addEventListener('click', () => {
    const hadRot = !!(appState.viewState.rotation || 0);
    appState.viewState.zoom = 1;
    appState.viewState.panX = 0;
    appState.viewState.panY = 0;
    appState.viewState.rotation = 0;
    if (hadRot) renderCurrentBoard();
    else updateViewportTransform();
  });

  document.getElementById('btnToggleHeatmap')?.addEventListener('click', (e) => {
    appState.activeHeatmap = !appState.activeHeatmap;
    e.currentTarget.classList.toggle('active', appState.activeHeatmap);
    e.currentTarget.setAttribute('aria-pressed', appState.activeHeatmap ? 'true' : 'false');
    const layer = document.getElementById('layer-heatmap');
    const guideStep = appState.buildGuideStep || 0;
    const canShow = appState.activeHeatmap && guideStep !== 1 && guideStep !== 2;
    if (layer && appState.currentBoard) {
      if (canShow && layer.dataset.built !== '1') {
        layer.innerHTML = buildHeatmapLayerSvg(appState.currentBoard, !!appState.highContrast);
        layer.dataset.built = '1';
      }
      layer.style.display = canShow ? '' : 'none';
    } else {
      renderCurrentBoard();
    }
  });

  document.getElementById('btnTogglePips')?.addEventListener('click', (e) => {
    appState.activePipsOverlay = !appState.activePipsOverlay;
    e.currentTarget.classList.toggle('active', appState.activePipsOverlay);
    e.currentTarget.setAttribute('aria-pressed', appState.activePipsOverlay ? 'true' : 'false');
    const layer = document.getElementById('layer-pips');
    const guideStep = appState.buildGuideStep || 0;
    const canShow = appState.activePipsOverlay && guideStep !== 1 && guideStep !== 2;
    if (layer && appState.currentBoard) {
      if (canShow && layer.dataset.built !== '1') {
        const rot = ((appState.viewState.rotation || 0) % 360 + 360) % 360;
        layer.innerHTML = buildPipsLayerSvg(appState.currentBoard, !!appState.highContrast, rot);
        layer.dataset.built = '1';
      }
      layer.style.display = canShow ? '' : 'none';
    } else {
      renderCurrentBoard();
    }
  });
}

export function findDirectionalHex(hexes, currentHex, directionKey) {
  if (!hexes || !currentHex) return null;
  let best = null;
  let bestScore = Infinity;
  for (const h of hexes) {
    if (h.id === currentHex.id) continue;
    const dx = h.x - currentHex.x;
    const dy = h.y - currentHex.y;
    let score = Infinity;
    if (directionKey === 'ArrowRight' && dx > 12) {
      score = dx + Math.abs(dy) * 2.5;
    } else if (directionKey === 'ArrowLeft' && dx < -12) {
      score = -dx + Math.abs(dy) * 2.5;
    } else if (directionKey === 'ArrowDown' && dy > 12) {
      score = dy + Math.abs(dx) * 1.4;
    } else if (directionKey === 'ArrowUp' && dy < -12) {
      score = -dy + Math.abs(dx) * 1.4;
    }
    if (score < bestScore) {
      bestScore = score;
      best = h;
    }
  }
  return best;
}

export function updateViewportTransform() {
  const g = document.getElementById('viewportGroup');
  if (g) {
    const rot = ((appState.viewState.rotation || 0) % 360 + 360) % 360;
    const cx = g.getAttribute('data-cx') || '0';
    const cy = g.getAttribute('data-cy') || '0';
    g.setAttribute('transform', `translate(${appState.viewState.panX},${appState.viewState.panY}) scale(${appState.viewState.zoom})${rot ? ` rotate(${rot} ${cx} ${cy})` : ''}`);
  }
  const readout = document.getElementById('zoomReadout');
  if (readout) readout.textContent = `${Math.round((appState.viewState.zoom || 1) * 100)}%`;
}

/** Aplica resaltado de terreno y/o número de tirada directo sobre el SVG existente sin reconstruir DOM. */
export function applyBoardHighlights() {
  if (typeof document === 'undefined') return false;
  const svg = document.getElementById('catanSvg');
  if (!svg || !appState.currentBoard) return false;
  const hlRes = appState.highlightedTerrain;
  const hlNum = appState.highlightedNumber;
  const guideStep = appState.buildGuideStep || 0;
  const boardRows = (guideStep === 2 || guideStep === 3) ? getBoardRows(appState.currentBoard) : [];
  const activeRowSet = (boardRows.length > 0 && appState.buildGuideRow !== null && boardRows[appState.buildGuideRow])
    ? new Set(boardRows[appState.buildGuideRow])
    : null;

  svg.querySelectorAll('.hex-group[data-hex-id]').forEach(el => {
    const hid = Number(el.dataset.hexId);
    const res = el.dataset.res || '';
    const nums = el.dataset.nums ? el.dataset.nums.split(',').map(Number) : [];
    const resMatch = !hlRes || hlRes === res;
    const numMatch = hlNum === null || nums.includes(hlNum);
    const isRowActive = activeRowSet ? activeRowSet.has(hid) : false;
    const isRowDimmed = activeRowSet ? !isRowActive : false;
    const isDimmed = !resMatch || !numMatch || isRowDimmed;
    const isSelected = appState.selectedHexId === hid || appState.swapHexId === hid;
    el.setAttribute('opacity', isDimmed ? '0.22' : (guideStep === 4 ? '0.55' : '1'));
    if (isSelected || isRowActive || (hlNum !== null && numMatch)) {
      el.setAttribute('filter', 'url(#glowSelect)');
    } else {
      el.removeAttribute('filter');
    }
  });

  svg.querySelectorAll('.hex-water[data-hex-id]').forEach(el => {
    const dim = (hlRes && hlRes !== 'water') || hlNum !== null;
    el.setAttribute('opacity', dim ? '0.25' : '0.9');
  });

  svg.querySelectorAll('.port-group[data-port-type]').forEach(el => {
    const pType = el.dataset.portType;
    const isPortMatch = !hlRes
      ? false
      : (hlRes === 'port-generic' ? pType === 'generic'
        : hlRes === 'port-specific' ? pType !== 'generic'
        : pType === hlRes);
    const dim = (!!hlRes && !isPortMatch) || hlNum !== null;
    el.setAttribute('opacity', dim ? '0.22' : '1');
  });

  svg.querySelectorAll('.fishery-group[data-fish-num]').forEach(el => {
    const fNum = Number(el.dataset.fishNum);
    const resMatch = !hlRes || hlRes === 'fishery';
    const numMatch = hlNum === null || fNum === hlNum;
    el.setAttribute('opacity', (resMatch && numMatch) ? '1' : '0.22');
  });
  return true;
}

export function renderCurrentBoard() {
  if (typeof document === 'undefined' || !appState.currentBoard) return;
  const vp = document.getElementById('svgViewport');
  if (!vp) return;
  const active = document.activeElement;
  const focusedHexId = (active && typeof vp.contains === 'function' && vp.contains(active) && active.dataset && active.dataset.hexId !== undefined)
    ? active.dataset.hexId
    : null;
  vp.innerHTML = renderBoardSVG(appState.currentBoard);
  const readout = document.getElementById('zoomReadout');
  if (readout) readout.textContent = `${Math.round((appState.viewState.zoom || 1) * 100)}%`;
  if (focusedHexId !== null && typeof vp.querySelector === 'function') {
    const nextEl = vp.querySelector(`[data-hex-id="${focusedHexId}"]`);
    if (nextEl && typeof nextEl.focus === 'function') nextEl.focus({ preventScroll: true });
  }
}
