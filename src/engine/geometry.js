// ============================================================
// GEOMETRÍA HEXAGONAL, ADYACENCIA Y CONSTRUCTORES DE GRILLA
// ============================================================
import { SIZE, HEX_WIDTH, ROW_SPACING } from '../config/constants.js';

export function buildHexes(rows) {
  const maxLen = Math.max(...rows);
  const hexes = [];
  let id = 0;
  rows.forEach((len, r) => {
    const rowXStart = (maxLen - len) * (HEX_WIDTH / 2);
    const y = r * ROW_SPACING;
    for (let c = 0; c < len; c++) hexes.push({ id: id++, x: rowXStart + c * HEX_WIDTH, y, q: c - Math.floor(len / 2), r, _rc: [r, c] });
  });
  return hexes;
}

export function axialToPixel(q, r) { return { x: HEX_WIDTH * (q + r / 2), y: ROW_SPACING * r }; }
export function hexCorner(cx, cy, i) { const a = (60 * i - 30) * Math.PI / 180; return { x: cx + SIZE * Math.cos(a), y: cy + SIZE * Math.sin(a) }; }
export function hexCorners(h) { return [0, 1, 2, 3, 4, 5].map(i => hexCorner(h.x, h.y, i)); }
export function roundPt(p) { return Math.round(p.x * 10) / 10 + ',' + Math.round(p.y * 10) / 10; }
export function edgeKey(p1, p2) {
  const k1 = roundPt(p1), k2 = roundPt(p2);
  return k1 < k2 ? k1 + '|' + k2 : k2 + '|' + k1;
}
export function edgeKeyOf(e) { return edgeKey(e.p1, e.p2); }

export function buildAdjacency(hexes) {
  const n = hexes.length;
  const adj = hexes.map(() => []);
  if (n === 0) return adj;
  const cellSize = HEX_WIDTH * 1.1;
  const threshold = HEX_WIDTH * 1.05;
  const thresholdSq = threshold * threshold;
  const buckets = new Map();
  for (let i = 0; i < n; i++) {
    const gx = Math.floor(hexes[i].x / cellSize);
    const gy = Math.floor(hexes[i].y / cellSize);
    const key = gx + ',' + gy;
    let list = buckets.get(key);
    if (!list) { list = []; buckets.set(key, list); }
    list.push(i);
  }
  for (let i = 0; i < n; i++) {
    const hx = hexes[i].x, hy = hexes[i].y;
    const gx = Math.floor(hx / cellSize);
    const gy = Math.floor(hy / cellSize);
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        const list = buckets.get((gx + dx) + ',' + (gy + dy));
        if (!list) continue;
        for (let k = 0; k < list.length; k++) {
          const j = list[k];
          if (j <= i) continue;
          const ddx = hx - hexes[j].x;
          const ddy = hy - hexes[j].y;
          if (ddx * ddx + ddy * ddy < thresholdSq) {
            adj[i].push(j);
            adj[j].push(i);
          }
        }
      }
    }
  }
  for (let i = 0; i < n; i++) adj[i].sort((a, b) => a - b);
  return adj;
}

export function buildBoundaryLoops(hexes) {
  const edgeMap = new Map();
  hexes.forEach(h => {
    const corners = hexCorners(h);
    for (let i = 0; i < 6; i++) {
      const p1 = corners[i], p2 = corners[(i + 1) % 6];
      const key = edgeKey(p1, p2);
      if (!edgeMap.has(key)) edgeMap.set(key, { count: 0, p1, p2, hexIds: [] });
      const e = edgeMap.get(key); e.count++; e.hexIds.push(h.id);
    }
  });
  const boundaryEdges = [...edgeMap.values()].filter(e => e.count === 1);
  if (boundaryEdges.length === 0) return [];
  const cornerMap = new Map();
  boundaryEdges.forEach(e => [roundPt(e.p1), roundPt(e.p2)].forEach(k => {
    if (!cornerMap.has(k)) cornerMap.set(k, []);
    cornerMap.get(k).push(e);
  }));
  const visitedGlobal = new Set();
  const loops = [];
  for (const startEdge of boundaryEdges) {
    if (visitedGlobal.has(startEdge)) continue;
    const loop = []; const visited = new Set();
    let current = startEdge, currentCornerKey = roundPt(current.p2);
    loop.push(current); visited.add(current); visitedGlobal.add(current);
    while (true) {
      const candidates = cornerMap.get(currentCornerKey) || [];
      const next = candidates.find(e => !visited.has(e));
      if (!next) break;
      loop.push(next); visited.add(next); visitedGlobal.add(next);
      const k1 = roundPt(next.p1), k2 = roundPt(next.p2);
      currentCornerKey = (k1 === currentCornerKey) ? k2 : k1;
      if (currentCornerKey === roundPt(startEdge.p1)) break;
    }
    loops.push(loop);
  }
  return loops;
}

// ---------- Construcción de Escenarios Oficiales ----------
export function buildFixedArcIslands(template, rng = Math.random) {
  let t = template;
  let selectedVariant = null;
  if (template.layoutVariants && template.layoutVariants.length) {
    let idx;
    if (typeof template.selectedVariant === 'number') {
      idx = ((template.selectedVariant % template.layoutVariants.length) 
             + template.layoutVariants.length) % template.layoutVariants.length;
    } else {
      idx = Math.floor(rng() * template.layoutVariants.length);
    }
    selectedVariant = template.layoutVariants[idx];
    t = { ...template, ...selectedVariant };
  }
  let id = 0; const hexes = []; const regionHexIds = {}; const fixedHexes = {};

  function pushCells(cells, region, isWater = false) {
    if (!cells) return;
    cells.forEach(c => {
      const { x, y } = axialToPixel(c.q, c.r);
      hexes.push({ id, x, y, q: c.q, r: c.r });
      if (isWater) {
        fixedHexes[id] = 'water';
      } else {
        (regionHexIds[region] = regionHexIds[region] || []).push(id);
      }
      id++;
    });
  }

  if (t.landCells) pushCells(t.landCells, 'land', false);
  if (t.mainCells) pushCells(t.mainCells, 'main', false);
  if (t.isloteCells) pushCells(t.isloteCells, 'islote', false);
  if (t.fogCells) {
    t.fogCells.forEach(c => {
      const { x, y } = axialToPixel(c.q, c.r);
      hexes.push({ id, x, y, q: c.q, r: c.r });
      fixedHexes[id] = 'fog';
      id++;
    });
  }
  if (t.waterCells) pushCells(t.waterCells, 'water', true);

  if (t.fixedHexCoords) {
    Object.entries(t.fixedHexCoords).forEach(([coordStr, res]) => {
      const [q, r] = coordStr.split(',').map(Number);
      const hx = hexes.find(h => h.q === q && h.r === r);
      if (hx) fixedHexes[hx.id] = res;
    });
  }

  return { hexes, regionHexIds, fixedHexes, selectedVariant };
}

export function rowsToAxial(rows) {
  const maxLen = Math.max(...rows);
  const centerRow = (rows.length - 1) / 2;
  const cells = [];
  rows.forEach((len, rIdx) => {
    const rAxial = rIdx - centerRow;
    for (let c = 0; c < len; c++) cells.push({ q: (maxLen - len) / 2 + c - rAxial / 2, r: rAxial });
  });
  return cells;
}

export function getTemplateAllCells(templateKey, templates = null) {
  const t = templates ? templates[templateKey] : null;
  if (!t) return [];
  return [...(t.mainCells || []), ...(t.isloteCells || []), ...(t.waterCells || [])];
}

export function buildSeafarersGridMap(template, rng = Math.random) {
  let t = template;
  let selectedVariant = null;
  if (template.gridVariants && template.gridVariants.length) {
    let idx;
    if (typeof template.selectedVariant === 'number') {
      idx = ((template.selectedVariant % template.gridVariants.length) + template.gridVariants.length) % template.gridVariants.length;
    } else {
      idx = Math.floor(rng() * template.gridVariants.length);
    }
    selectedVariant = template.gridVariants[idx];
    t = { ...template, ...selectedVariant };
  }
  const rows = t.gridMap.map(line => line.trim().split(/\s+/));
  const maxLen = Math.max(...rows.map(r => r.length));
  const hexes = [];
  const rcToId = new Map();
  const regionHexIds = {};
  const fixedHexes = {};
  const fixedNumbers = {};
  const forbidMidHexIds = [];
  let pirateHexCoord = null;
  let robberHexCoord = null;
  let id = 0;

  const FIXED_CODES = {
    '.': 'water',
    'F': 'fog',
    'P': 'fogParrot',
    'G': 'fogGoose',
    'C': 'council',
    'D': 'desert',
    'S': 'swamp',
    'O': 'oasis',
    'K': 'castle',
    'Q': 'quarry',
    'V': 'glassworks',
    'W': 'lake',
    'g': 'gold',
    'w': 'wood',
    'b': 'brick',
    's': 'sheep',
    'h': 'wheat',
    'o': 'ore'
  };
  const REGION_CODES = {
    'M': 'main',
    'E': 'main',
    'I': 'islote',
    'L': 'land',
    'A': 'coastal',
    'N': 'inner'
  };

  rows.forEach((tokens, r) => {
    const len = tokens.length;
    const rowXStart = (maxLen - len) * (HEX_WIDTH / 2);
    const y = r * ROW_SPACING;
    tokens.forEach((tok, c) => {
      const q = (maxLen - len) / 2 + c - r / 2;
      const x = rowXStart + c * HEX_WIDTH;
      hexes.push({ id, x, y, q, r, _rc: [r, c] });
      rcToId.set(`${r},${c}`, id);
      const baseCode = tok[0];
      const suffix = tok.slice(1);
      if (suffix.includes('P')) pirateHexCoord = { q, r };
      if (suffix.includes('R')) robberHexCoord = { q, r };
      if (suffix.includes('!')) {
        (regionHexIds['islote'] = regionHexIds['islote'] || []).push(id);
      }
      if (baseCode in FIXED_CODES) {
        fixedHexes[id] = FIXED_CODES[baseCode];
      } else if (baseCode in REGION_CODES) {
        const reg = REGION_CODES[baseCode];
        (regionHexIds[reg] = regionHexIds[reg] || []).push(id);
        if (baseCode === 'E') forbidMidHexIds.push(id);
      }
      if (t.fixedNumbers && t.fixedNumbers[`${r},${c}`] !== undefined) {
        fixedNumbers[id] = t.fixedNumbers[`${r},${c}`];
      }
      id++;
    });
  });

  if (t.fixedHexCoords) {
    Object.entries(t.fixedHexCoords).forEach(([coordStr, res]) => {
      const hid = rcToId.get(coordStr);
      if (hid !== undefined) fixedHexes[hid] = res;
    });
  }

  let riverPaths = null;
  if (Array.isArray(t.riverCoords)) {
    riverPaths = t.riverCoords
      .map(path => path.map(([r, c]) => rcToId.get(`${r},${c}`)).filter(hid => hid !== undefined))
      .filter(p => p.length > 0);
  }

  return { hexes, regionHexIds, fixedHexes, fixedNumbers, selectedVariant, forbidMidHexIds, pirateHexCoord, robberHexCoord, riverPaths };
}

export function buildTemplateHexes(template, rng = Math.random, templates = null) {
  if (template.gridMap || template.gridVariants) return buildSeafarersGridMap(template, rng);
  if (template.officialArcLayout) return buildFixedArcIslands(template, rng);
  if (template.waterInPool) {
    let cells = [];
    if (template.frameCellsFrom) {
      cells = getTemplateAllCells(template.frameCellsFrom, templates);
    } else if (template.frameRows) {
      cells = rowsToAxial(template.frameRows);
    } else {
      cells = buildHexes(template.rows);
    }
    const hexes = cells.map((c, id) => ({ id, ...axialToPixel(c.q, c.r), q: c.q, r: c.r }));
    const fixedHexes = template.fixedHexes ? { ...template.fixedHexes } : {};
    if (template.fixedEndsWater && template.rows) {
      const maxLen = Math.max(...template.rows);
      let currentId = 0;
      template.rows.forEach(len => {
        if (len === maxLen) {
          fixedHexes[currentId] = 'water';
          fixedHexes[currentId + len - 1] = 'water';
        }
        currentId += len;
      });
    }
    const landIds = hexes.map(h => h.id).filter(id => fixedHexes[id] === undefined);
    return { hexes, regionHexIds: { land: landIds }, fixedHexes };
  }
  const hexes = buildHexes(template.rows);
  const regionHexIds = template.regionIds ? JSON.parse(JSON.stringify(template.regionIds)) : {};
  const fixedHexes = template.fixedHexes ? { ...template.fixedHexes } : {};
  const fixedNumbers = template.fixedNumbers ? { ...template.fixedNumbers } : undefined;
  return { hexes, regionHexIds, fixedHexes, fixedNumbers };
}

export function detectDuplicateCells(hexes) {
  const seen = new Set();
  const duplicates = [];
  for (const h of hexes) {
    const key = `${h.q},${h.r}`;
    if (seen.has(key)) duplicates.push(key);
    seen.add(key);
  }
  return duplicates;
}

// ---------- Geometría del Marco Físico del Tablero (todas las expansiones) ----------
const FRAME_SQRT3_2 = Math.sqrt(3) / 2;
const FRAME_NORMALS_6 = [
  { name: 'N',  nx: 0,              ny: -1 },
  { name: 'NE', nx: FRAME_SQRT3_2,  ny: -0.5 },
  { name: 'SE', nx: FRAME_SQRT3_2,  ny: 0.5 },
  { name: 'S',  nx: 0,              ny: 1 },
  { name: 'SW', nx: -FRAME_SQRT3_2, ny: 0.5 },
  { name: 'NW', nx: -FRAME_SQRT3_2, ny: -0.5 }
];
const FRAME_NORMALS_8 = [
  { name: 'N',  nx: 0,              ny: -1 },
  { name: 'NE', nx: FRAME_SQRT3_2,  ny: -0.5 },
  { name: 'E',  nx: 1,              ny: 0 },
  { name: 'SE', nx: FRAME_SQRT3_2,  ny: 0.5 },
  { name: 'S',  nx: 0,              ny: 1 },
  { name: 'SW', nx: -FRAME_SQRT3_2, ny: 0.5 },
  { name: 'W',  nx: -1,             ny: 0 },
  { name: 'NW', nx: -FRAME_SQRT3_2, ny: -0.5 }
];

function extractOrderedLoopPoints(loop) {
  if (!loop || loop.length === 0) return [];
  const pts = [];
  let prev = loop[0].p1;
  let cur = loop[0].p2;
  if (loop.length > 1) {
    const k1 = roundPt(loop[0].p1), k2 = roundPt(loop[0].p2);
    const n1 = roundPt(loop[1].p1), n2 = roundPt(loop[1].p2);
    if (k1 === n1 || k1 === n2) {
      prev = loop[0].p2;
      cur = loop[0].p1;
    }
  }
  pts.push(prev);
  let curKey = roundPt(cur);
  for (let i = 1; i < loop.length; i++) {
    pts.push(cur);
    const e = loop[i];
    const k1 = roundPt(e.p1), k2 = roundPt(e.p2);
    cur = (k1 === curKey) ? e.p2 : e.p1;
    curKey = roundPt(cur);
  }
  return pts;
}

function rayHitPolygon(origin, dirX, dirY, poly) {
  let bestT = Infinity;
  let bestPt = null;
  const n = poly.length;
  for (let i = 0; i < n; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % n];
    const sx = b.x - a.x, sy = b.y - a.y;
    const denom = dirX * sy - dirY * sx;
    if (Math.abs(denom) < 1e-7) continue;
    const dx = a.x - origin.x, dy = a.y - origin.y;
    const t = (dx * sy - dy * sx) / denom;
    const u = (dx * dirY - dy * dirX) / denom;
    if (t > 1e-4 && u >= -1e-4 && u <= 1 + 1e-4 && t < bestT) {
      bestT = t;
      bestPt = { x: origin.x + t * dirX, y: origin.y + t * dirY };
    }
  }
  return bestPt;
}

/**
 * Calcula el polígono exterior del marco, el recorte interior dentado y las uniones
 * tipo rompecabezas de las piezas del marco para cualquiera de las 43 plantillas.
 */
export function computeBoardFrame(hexes, template = {}) {
  if (!hexes || hexes.length === 0) return null;
  const isSeafarers = !!template.seafarers;
  const isEP = !!template.explorersPirates;
  const kind = isSeafarers ? 'seafarers' : (isEP ? 'ep' : 'island');
  const depth = 104;
  const normals = isSeafarers ? FRAME_NORMALS_8 : FRAME_NORMALS_6;

  const planes = normals.map(side => {
    let maxP = -Infinity;
    for (let i = 0; i < hexes.length; i++) {
      const p = side.nx * hexes[i].x + side.ny * hexes[i].y;
      if (p > maxP) maxP = p;
    }
    return { ...side, d: maxP + depth };
  });

  // Intersección de semiplanos consecutivos → vértices del marco exterior en orden horario
  const m = planes.length;
  const outerVertices = [];
  for (let i = 0; i < m; i++) {
    const p1 = planes[(i + m - 1) % m];
    const p2 = planes[i];
    const det = p1.nx * p2.ny - p1.ny * p2.nx;
    const x = (p1.d * p2.ny - p2.d * p1.ny) / det;
    const y = (p1.nx * p2.d - p2.nx * p1.d) / det;
    outerVertices.push({ x, y });
  }

  const sides = {};
  const sidesList = [];
  for (let i = 0; i < m; i++) {
    const a = outerVertices[i];
    const b = outerVertices[(i + 1) % m];
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    const sideObj = { name: planes[i].name, a, b, nx: planes[i].nx, ny: planes[i].ny, len };
    sides[planes[i].name] = sideObj;
    sidesList.push(sideObj);
  }

  const loops = buildBoundaryLoops(hexes);
  const innerPoints = loops.length ? extractOrderedLoopPoints(loops[0]) : [];

  // Uniones entre piezas físicas del marco (con pestañas de rompecabezas)
  const seams = [];
  const addSeamFromHexCorner = (r, c, cornerIdx, sideName, flip = 1) => {
    const s = sides[sideName];
    if (!s) return;
    const h = hexes.find(hx => hx._rc && hx._rc[0] === r && hx._rc[1] === c);
    if (!h) return;
    const pIn = hexCorner(h.x, h.y, cornerIdx);
    const plane = planes.find(p => p.name === sideName);
    if (!plane) return;
    const tOut = plane.d - (plane.nx * pIn.x + plane.ny * pIn.y);
    if (tOut <= 4) return;
    const pOut = { x: pIn.x + plane.nx * tOut, y: pIn.y + plane.ny * tOut };
    seams.push({ pOut, pIn, side: sideName, flip });
  };

  // Coloca uniones exactamente en los vértices del perímetro según los largos reales en aristas
  // de cada pieza de cartón (Base = 5, ext. 1-hex = 2, tramo 2-hex = 4, tramo/misión 3-hex = 6).
  const addSeamsByEdgeLengths = (pieceLengths) => {
    if (innerPoints.length < 6) return;
    // Orientar `innerPoints` en sentido horario (área con signo > 0 en SVG donde +y apunta abajo)
    let area2 = 0;
    for (let i = 0; i < innerPoints.length; i++) {
      const a = innerPoints[i], b = innerPoints[(i + 1) % innerPoints.length];
      area2 += (a.x * b.y - b.x * a.y);
    }
    const cw = area2 >= 0 ? innerPoints.slice() : innerPoints.slice().reverse();
    const perim = cw.length;
    const totalLen = pieceLengths.reduce((acc, v) => acc + v, 0);
    if (totalLen !== perim) return;

    // Ancla exacta: pico superior (mínima y) del hexágono (0, 0)
    const h0 = hexes.find(hx => hx._rc && hx._rc[0] === 0 && hx._rc[1] === 0) || hexes[0];
    const peak0 = hexCorners(h0).reduce((best, p) => (p.y < best.y ? p : best));
    const peakKey = roundPt(peak0);
    const startIdx = cw.findIndex(p => roundPt(p) === peakKey);
    if (startIdx === -1) return;

    let cursor = 0;
    for (let i = 0; i < pieceLengths.length; i++) {
      const vIdx = (startIdx + cursor) % perim;
      const pPrev = cw[(vIdx - 1 + perim) % perim];
      const pIn = cw[vIdx];
      const pNext = cw[(vIdx + 1) % perim];

      // Normal exterior promediada de las dos aristas incidentes (en polígono horario, normal exterior = (dy, -dx))
      const e1x = pIn.x - pPrev.x, e1y = pIn.y - pPrev.y;
      const e2x = pNext.x - pIn.x, e2y = pNext.y - pIn.y;
      const l1 = Math.hypot(e1x, e1y) || 1;
      const l2 = Math.hypot(e2x, e2y) || 1;
      let ox = (e1y / l1) + (e2y / l2);
      let oy = (-e1x / l1) + (-e2x / l2);
      const ol = Math.hypot(ox, oy) || 1;
      ox /= ol; oy /= ol;

      // Elegir la cara exterior más alineada y proyectar perpendicularmente (o usar rayo si cae fuera del tramo)
      let bestPlane = planes[0], bestDot = -Infinity;
      for (const pl of planes) {
        const d = ox * pl.nx + oy * pl.ny;
        if (d > bestDot) { bestDot = d; bestPlane = pl; }
      }
      const side = sides[bestPlane.name];
      const tOut = bestPlane.d - (bestPlane.nx * pIn.x + bestPlane.ny * pIn.y);
      let pOut = { x: pIn.x + bestPlane.nx * tOut, y: pIn.y + bestPlane.ny * tOut };
      if (side) {
        const sx = side.b.x - side.a.x, sy = side.b.y - side.a.y;
        const sl2 = sx * sx + sy * sy || 1;
        const proj = ((pOut.x - side.a.x) * sx + (pOut.y - side.a.y) * sy) / sl2;
        if (proj < 0.01 || proj > 0.99) {
          const hit = rayHitPolygon(pIn, ox, oy, outerVertices);
          if (hit) pOut = hit;
        }
      }
      seams.push({ pOut, pIn, side: bestPlane.name, flip: i % 2 === 0 ? 1 : -1 });
      cursor += pieceLengths[i];
    }
  };

  if (kind === 'island') {
    const nHex = hexes.length;
    if (nHex <= 19) {
      // Catán Básico 3–4j y M&B 3–4j: 6 piezas físicas exactas (alternando 2 puertos / 1 puerto)
      addSeamFromHexCorner(0, 0, 4, 'NW', 1);  // Unión 6–6
      addSeamFromHexCorner(0, 2, 5, 'N', -1);  // Unión 1–1
      addSeamFromHexCorner(2, 4, 0, 'NE', 1);  // Unión 2–2
      addSeamFromHexCorner(4, 2, 1, 'SE', -1); // Unión 3–3
      addSeamFromHexCorner(4, 0, 2, 'S', 1);   // Unión 4–4
      addSeamFromHexCorner(2, 0, 3, 'SW', -1); // Unión 5–5
    } else if (nHex <= 30) {
      // Extensión 5–6j y M&B 1–4 5–6j: 6 piezas base + 4 extensiones diagonales de 1 hex = 10 piezas
      addSeamFromHexCorner(0, 0, 4, 'NW', 1);  // Unión 6–6
      addSeamFromHexCorner(0, 2, 5, 'N', -1);  // Unión 1–1
      addSeamFromHexCorner(2, 4, 0, 'NE', 1);  // Ext. NE (arriba)
      addSeamFromHexCorner(3, 5, 0, 'NE', -1); // Unión 2–2 / Ext. NE (abajo)
      addSeamFromHexCorner(5, 3, 1, 'SE', 1);  // Ext. SE 2:1 oveja (arriba)
      addSeamFromHexCorner(6, 2, 1, 'SE', -1); // Unión 3–3 / Ext. SE (abajo)
      addSeamFromHexCorner(6, 0, 2, 'S', 1);   // Unión 4–4
      addSeamFromHexCorner(4, 0, 3, 'SW', -1); // Ext. SW 3:1 (abajo)
      addSeamFromHexCorner(3, 0, 3, 'SW', 1);  // Unión 5–5 / Ext. SW (arriba)
      addSeamFromHexCorner(1, 0, 4, 'NW', -1); // Ext. NW (arriba)
    } else {
      // M&B 5–6j Escenario 5 (37 hex): 6 base + 4 ext. 5–6j + 2 ext. M&B Norte/Sur = 12 piezas
      addSeamFromHexCorner(0, 0, 4, 'NW', 1);
      addSeamFromHexCorner(0, 2, 5, 'N', -1);
      addSeamFromHexCorner(0, 3, 5, 'N', 1);
      addSeamFromHexCorner(2, 5, 0, 'NE', -1);
      addSeamFromHexCorner(3, 6, 0, 'NE', 1);
      addSeamFromHexCorner(5, 4, 1, 'SE', -1);
      addSeamFromHexCorner(6, 3, 1, 'SE', 1);
      addSeamFromHexCorner(6, 1, 2, 'S', -1);
      addSeamFromHexCorner(6, 0, 2, 'S', 1);
      addSeamFromHexCorner(4, 0, 3, 'SW', -1);
      addSeamFromHexCorner(3, 0, 3, 'SW', 1);
      addSeamFromHexCorner(1, 0, 4, 'NW', -1);
    }
  } else if (kind === 'seafarers') {
    // Conteo exacto de piezas físicas de Navegantes 6.ª ed. (CN3083 + CN3084):
    // 6 piezas Base volteadas (5 aristas c/u) + piezas rectas de 1 hex (2 aristas) y 2 hex (4 aristas)
    const perim = innerPoints.length;
    const SF_PIECES_BY_PERIM = {
      42: [2, 5, 5, 4, 5, 2, 5, 5, 4, 5],                   // 35 hex: 10 piezas (6 Base + 2×1-hex + 2×2-hex)
      46: [4, 5, 5, 4, 5, 4, 5, 5, 4, 5],                   // 42 hex: 10 piezas (6 Base + 4×2-hex)
      50: [2, 4, 5, 5, 4, 5, 2, 4, 5, 5, 4, 5],             // 49 hex: 12 piezas (6 Base + 2×1-hex + 4×2-hex)
      54: [4, 4, 5, 5, 4, 5, 4, 4, 5, 5, 4, 5],             // 56 hex: 12 piezas (6 Base + 6×2-hex)
      58: [4, 2, 4, 5, 5, 4, 5, 4, 2, 4, 5, 5, 4, 5]        // 63 hex: 14 piezas (6 Base + 2×1-hex + 6×2-hex)
    };
    const seq = SF_PIECES_BY_PERIM[perim];
    if (seq) addSeamsByEdgeLengths(seq);
  } else if (kind === 'ep') {
    // Conteo exacto de piezas físicas de Exploradores y Piratas 6.ª ed. (CN3085 + CN3086):
    // 6 piezas Base (5 aristas) + piezas E&P (3-hex=6, 2-hex=4, 1-hex=2, puntas E/O=4) + 4 ext. 5–6j en 9 filas
    const perim = innerPoints.length;
    const is56 = template.playerCount === '6';
    const EP_PIECES = is56
      ? {
          62: [2, 6, 5, 2, 5, 4, 5, 2, 2, 6, 5, 2, 5, 4, 5, 2],       // 79 hex (Guaridas 5–6j): 16 piezas
          66: [4, 6, 5, 2, 5, 4, 5, 2, 4, 6, 5, 2, 5, 4, 5, 2],       // 88 hex (Peces/Especias 5–6j): 16 piezas
          70: [6, 4, 2, 6, 6, 4, 6, 5, 6, 4, 2, 5, 2, 5, 2, 5]        // 97 hex (E&P completo 5–6j): 16 piezas (3 pistas de 3 hex intactas)
        }
      : {
          50: [6, 5, 5, 4, 5, 6, 5, 5, 4, 5],                         // 51 hex (¡Tierra a la Vista!): 10 piezas
          54: [2, 6, 5, 5, 4, 5, 2, 6, 5, 5, 4, 5],                   // 58 hex (Guaridas / Peces 2–4j): 12 piezas
          58: [4, 6, 5, 5, 4, 5, 4, 6, 5, 5, 4, 5],                   // 65 hex (Especias 2–4j): 12 piezas
          62: [2, 4, 4, 6, 6, 4, 6, 5, 6, 4, 5, 5, 5]                 // 72 hex (E&P completo 2–4j): 13 piezas (3 pistas de 3 hex intactas)
        };
    const seq = EP_PIECES[perim];
    if (seq) addSeamsByEdgeLengths(seq);
  }

  return {
    kind,
    coastline: kind === 'island',
    outerVertices,
    innerPoints,
    sides,
    sidesList,
    seams,
    depth
  };
}

/** Calcula la posición (x, y) del barco pirata cuando inicia sobre el marco oficial del tablero. */
export function getFramePiratePos(frame, anchor) {
  if (!frame || !anchor) return null;
  const sidePoint = (sideName, t, inset = 34) => {
    const s = frame.sides[sideName];
    if (!s) return null;
    const mx = s.a.x + (s.b.x - s.a.x) * t;
    const my = s.a.y + (s.b.y - s.a.y) * t;
    return { x: mx - s.nx * inset, y: my - s.ny * inset };
  };
  switch (anchor) {
    case 'E': return sidePoint('E', 0.48, 42);
    case 'W': return sidePoint('W', 0.52, 42);
    case 'S': return sidePoint('S', 0.50, 26);
    case 'S_RIGHT': return sidePoint('S', 0.28, 26);
    case 'SE_CORNER': return sidePoint('S', 0.12, 28);
    case 'N_LEFT': return sidePoint('N', 0.25, 26);
    default: return sidePoint('E', 0.50, 38);
  }
}
