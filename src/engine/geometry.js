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
    for (let c = 0; c < len; c++) hexes.push({ id: id++, x: rowXStart + c * HEX_WIDTH, y, q: c - Math.floor(len / 2), r });
  });
  return hexes;
}

export function axialToPixel(q, r) { return { x: HEX_WIDTH * (q + r / 2), y: ROW_SPACING * r }; }
export function hexCorner(cx, cy, i) { const a = (60 * i - 30) * Math.PI / 180; return { x: cx + SIZE * Math.cos(a), y: cy + SIZE * Math.sin(a) }; }
export function hexCorners(h) { return [0, 1, 2, 3, 4, 5].map(i => hexCorner(h.x, h.y, i)); }
export function roundPt(p) { return Math.round(p.x * 10) / 10 + ',' + Math.round(p.y * 10) / 10; }

export function buildAdjacency(hexes) {
      const adj = hexes.map(() => []);
      for (let i = 0; i < hexes.length; i++) {
        for (let j = i + 1; j < hexes.length; j++) {
          if (Math.hypot(hexes[i].x - hexes[j].x, hexes[i].y - hexes[j].y) < HEX_WIDTH * 1.05) {
            adj[i].push(j);
            adj[j].push(i);
          }
        }
      }
      return adj;
    }

export function buildBoundaryLoops(hexes) {
  const edgeMap = new Map();
  hexes.forEach(h => {
    const corners = hexCorners(h);
    for (let i = 0; i < 6; i++) {
      const p1 = corners[i], p2 = corners[(i + 1) % 6];
      const k1 = roundPt(p1), k2 = roundPt(p2);
      const key = k1 < k2 ? k1 + '|' + k2 : k2 + '|' + k1;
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
    'L': 'land'
  };

  rows.forEach((tokens, r) => {
    const len = tokens.length;
    const rowXStart = (maxLen - len) * (HEX_WIDTH / 2);
    const y = r * ROW_SPACING;
    tokens.forEach((tok, c) => {
      const q = (maxLen - len) / 2 + c - r / 2;
      const x = rowXStart + c * HEX_WIDTH;
      hexes.push({ id, x, y, q, r, _rc: [r, c] });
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

  return { hexes, regionHexIds, fixedHexes, fixedNumbers, selectedVariant, forbidMidHexIds, pirateHexCoord, robberHexCoord };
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
    const fixedHexes = template.fixedHexes || {};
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
  return { hexes, regionHexIds, fixedHexes };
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
