// ============================================================
// MOTOR CSP DE GENERACIÓN, PUERTOS, CALADEROS Y VALIDACIÓN
// ============================================================
import { NO_NUMBER_TYPES, getExpRules, createPRNG, generateRandomSeed } from '../config/constants.js';
import { buildHexes, axialToPixel, hexCorner, hexCorners, roundPt, buildAdjacency, buildBoundaryLoops, buildTemplateHexes, detectDuplicateCells } from './geometry.js';
import { BOARD_TEMPLATES } from '../templates/index.js';

// ---------- Utilidades de Mezcla ----------
export function shuffle(arr, rng = Math.random) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export function poolFromCounts(counts) { const p = []; for (const k in counts) for (let i = 0; i < counts[k]; i++) p.push(k); return p; }
export function poolFromSequence(sequence) { return sequence.slice(); }
export function isRedNumber(n) { return n === 6 || n === 8; }
export function pipCount(n) { const m = { 2: 1, 3: 2, 4: 3, 5: 4, 6: 5, 8: 5, 9: 4, 10: 3, 11: 2, 12: 1 }; return m[n] || 0; }
export function effectivePipCount(n, template) {
  if (template && template.dualTwoTwelve && n === 12) return 2;
  return pipCount(n);
}
export function formatNumberToken(n, template) {
  if (template && template.dualTwoTwelve && n === 12) return '2/12';
  return String(n);
}
export function getForeignIslandVp(boardId) {
  if (!boardId) return 2;
  const tpl = BOARD_TEMPLATES[boardId];
  if (!tpl) return 2;
  if (tpl.family === 'rumbo' || tpl.family === 'islas' || tpl.family === 'desierto') return 2;
  if (tpl.family === 'maravillas' || tpl.family === 'nuevomundo') return 1;
  if (tpl.family === 'oceania' || tpl.family === 'pueblo' || tpl.family === 'telas' || tpl.family === 'piratas') return 0;
  return 2;
}

// ---------- MRV Backtracking ----------
export function assignResourcesRegionOnce(hexIds, adjacency, resourceCounts, fixedHexes, opts, rng, stepBudget, priorAssignments) {
  const noSameAdjacent = opts.noSameAdjacent !== false;
  const order = hexIds.filter(id => fixedHexes[id] === undefined);

  order.sort((a, b) => {
    const diff = adjacency[b].length - adjacency[a].length;
    return diff !== 0 ? diff : (rng() - 0.5);
  });

  const assignment = {};
  hexIds.forEach(id => { assignment[id] = fixedHexes[id] !== undefined ? fixedHexes[id] : null; });
  const guideDeserts = !!(opts._fishermenNeededLakes && (resourceCounts.desert || 0) > 0 && opts._boardHasWater);
  const getRes = (n) => {
    if (assignment[n] !== undefined && assignment[n] !== null) return assignment[n];
    if (priorAssignments && priorAssignments[n] !== undefined && priorAssignments[n] !== null) return priorAssignments[n];
    return null;
  };
  const isCleanForDesert = (id) => !adjacency[id].some(n => getRes(n) === 'water');
  // Only populated when guideDeserts is active (G1: zero overhead/change when fishermenActive === false).
  const placedDeserts = guideDeserts ? hexIds.filter(id => fixedHexes[id] === 'desert') : null;
  const counts = { ...resourceCounts };
  hexIds.forEach(id => {
    if (fixedHexes[id] !== undefined && counts[fixedHexes[id]] !== undefined) {
      counts[fixedHexes[id]] = Math.max(0, counts[fixedHexes[id]] - 1);
    }
  });
  const totalDesertsInRegion = guideDeserts ? (placedDeserts.length + (counts.desert || 0)) : 0;
  const neededInterior = guideDeserts ? Math.min(opts._fishermenNeededLakes, totalDesertsInRegion) : 0;
  const allowsGuidedCandidate = (resource, hexId, idx, neighborResources, curInterior, curCoastal, maxCoastal, remainingDeserts) => {
    if (resource === 'desert' && neighborResources.has('water')) {
      return curCoastal < maxCoastal;
    }
    if (resource !== 'water') return true;
    let newlyCoastal = 0;
    for (const n of adjacency[hexId]) {
      if (assignment[n] === 'desert' && isCleanForDesert(n)) newlyCoastal++;
    }
    if (curCoastal + newlyCoastal > maxCoastal) return false;
    if (curInterior < neededInterior) {
      const blocked = new Set(adjacency[hexId]);
      blocked.add(hexId);
      let remainClean = 0;
      for (let k = idx + 1; k < order.length; k++) {
        const u = order[k];
        if (!blocked.has(u) && isCleanForDesert(u)) remainClean++;
      }
      if (curInterior + Math.min(remainingDeserts, remainClean) < neededInterior) return false;
    }
    return true;
  };
  let steps = 0;

  function backtrack(idx, curCounts) {
    steps++;
    if (steps > stepBudget) return 'BUDGET';
    if (idx === order.length) return true;
    const hexId = order[idx];
    const neighborResources = new Set(
      adjacency[hexId]
        .map(n => getRes(n))
        .filter(v => v !== null)
    );
    const candidates = shuffle(Object.keys(curCounts).filter(k => curCounts[k] > 0), rng);

    let curInterior = 0, curCoastal = 0, maxCoastal = 0;
    if (guideDeserts) {
      for (const dId of placedDeserts) {
        if (isCleanForDesert(dId)) curInterior++;
        else curCoastal++;
      }
      maxCoastal = totalDesertsInRegion - neededInterior;
    }

    for (const resource of candidates) {
      if (noSameAdjacent && resource !== 'water' && neighborResources.has(resource)) continue;
      if (guideDeserts && !allowsGuidedCandidate(resource, hexId, idx, neighborResources, curInterior, curCoastal, maxCoastal, curCounts.desert || 0)) {
        continue;
      }
      curCounts[resource]--; assignment[hexId] = resource;
      if (guideDeserts && resource === 'desert') placedDeserts.push(hexId);
      const result = backtrack(idx + 1, curCounts);
      if (result === true) return true;
      if (guideDeserts && resource === 'desert') placedDeserts.pop();
      assignment[hexId] = null; curCounts[resource]++;
      if (result === 'BUDGET') return 'BUDGET';
    }
    return false;
  }
  const result = backtrack(0, counts);
  return result === true ? assignment : null;
}

export function assignResourcesRegion(hexIds, adjacency, resourceCounts, fixedHexes, opts = {}, rng = Math.random, priorAssignments = null) {
  const guideRegion = !!(opts._fishermenNeededLakes && ((resourceCounts && resourceCounts.desert) || 0) > 0 && opts._boardHasWater);
  const stepBudget = opts.stepBudget || 5000;
  const maxRestarts = guideRegion ? 50 : (opts.maxRestarts || 100);
  for (let r = 0; r < maxRestarts; r++) {
    const result = assignResourcesRegionOnce(hexIds, adjacency, resourceCounts, fixedHexes, opts, rng, stepBudget, priorAssignments);
    if (result) return result;
  }
  if (guideRegion) return null;
  const fallback = assignResourcesRegionOnce(hexIds, adjacency, resourceCounts, fixedHexes, { ...opts, noSameAdjacent: false }, rng, stepBudget * 2, priorAssignments);
  if (fallback) fallback._relaxed = true;
  return fallback;
}

export function assignNumbersRegionOnce(hexIds, adjacency, resourceAssignment, numberCounts, opts, rng, stepBudget, priorNumbers = null) {
  const noRedAdjacent = opts.noRedAdjacent !== false;
  const noSameNumberAdjacent = !!opts.noSameNumberAdjacent;
  const noSameResourceNumber = !!opts.noSameResourceNumber;
  const noTwoTwelveAdjacent = opts.noTwoTwelveAdjacent !== false;
  const targetIds = hexIds.filter(id => !NO_NUMBER_TYPES.has(resourceAssignment[id]));

  targetIds.sort((a, b) => {
    const diff = adjacency[b].length - adjacency[a].length;
    return diff !== 0 ? diff : (rng() - 0.5);
  });

  const assignment = {};
  const getNum = (n) => {
    if (assignment[n] !== undefined && assignment[n] !== null) return assignment[n];
    if (priorNumbers && priorNumbers[n] !== undefined && priorNumbers[n] !== null) return priorNumbers[n];
    return null;
  };
  let steps = 0;

  function backtrack(pos, counts) {
    steps++;
    if (steps > stepBudget) return 'BUDGET';
    if (pos === targetIds.length) return true;
    const hexId = targetIds[pos];
    const hexRes = resourceAssignment[hexId];
    const neighborNums = adjacency[hexId].map(getNum).filter(v => v !== null);
    const candidates = shuffle(Object.keys(counts).filter(k => counts[k] > 0).map(Number), rng);

    for (const num of candidates) {
      if (hexRes === 'gold' && isRedNumber(num) && !opts._allowRedOnGold) continue;
      if (opts._noLowOnWoodSheep && (hexRes === 'wood' || hexRes === 'sheep') && (num === 2 || num === 3 || num === 11 || num === 12)) continue;
      if (opts._forbidMidHexIds && opts._forbidMidHexIds.has(hexId) && (num === 5 || num === 6 || num === 8 || num === 9)) continue;
      if (opts._noRedAdjacentToDesert && isRedNumber(num) && adjacency[hexId].some(n => resourceAssignment[n] === 'desert')) continue;
      let blocked = false;
      for (const nn of neighborNums) {
        if (noRedAdjacent && isRedNumber(num) && isRedNumber(nn)) blocked = true;
        if (noSameNumberAdjacent && nn === num) blocked = true;
        if (noTwoTwelveAdjacent && ((num === 2 && nn === 12) || (num === 12 && nn === 2))) blocked = true;
      }
      if (blocked) continue;

      if (noSameResourceNumber) {
        for (let i = 0; i < pos; i++) {
          const prevId = targetIds[i];
          if (resourceAssignment[prevId] === hexRes && assignment[prevId] === num) {
            blocked = true;
            break;
          }
        }
        if (!blocked && priorNumbers) {
          for (let pid = 0; pid < priorNumbers.length; pid++) {
            if (priorNumbers[pid] === num && resourceAssignment[pid] === hexRes) {
              blocked = true;
              break;
            }
          }
        }
      }
      if (blocked) continue;

      counts[num]--; assignment[hexId] = num;
      const result = backtrack(pos + 1, counts);
      if (result === true) return true;
      assignment[hexId] = null; counts[num]++;
      if (result === 'BUDGET') return 'BUDGET';
    }
    return false;
  }
  const counts = { ...numberCounts };
  const result = backtrack(0, counts);
  return result === true ? assignment : null;
}

export function assignNumbersRegion(hexIds, adjacency, resourceAssignment, numberCounts, opts = {}, rng = Math.random, priorNumbers = null) {
  const stepBudget = opts.stepBudget || 5000, maxRestarts = opts.maxRestarts || 100;
  for (let r = 0; r < maxRestarts; r++) {
    const result = assignNumbersRegionOnce(hexIds, adjacency, resourceAssignment, numberCounts, opts, rng, stepBudget, priorNumbers);
    if (result) return result;
  }
  const fallback = assignNumbersRegionOnce(hexIds, adjacency, resourceAssignment, numberCounts, { ...opts, noSameNumberAdjacent: false, noSameResourceNumber: false }, rng, stepBudget * 2, priorNumbers);
  if (fallback) fallback._relaxed = true;
  return fallback;
}

export function pipBadness(vertexMap, numberAssignment, template = null) {
  const sums = [];
  vertexMap.forEach(hexIds => {
    if (hexIds.length < 2) return;
    let s = 0; hexIds.forEach(id => s += effectivePipCount(numberAssignment[id], template));
    sums.push(s);
  });
  const mean = sums.reduce((a, b) => a + b, 0) / (sums.length || 1);
  return sums.reduce((a, b) => a + (b - mean) ** 2, 0) / (sums.length || 1);
}

// ---------- Puertos (Muelles Dobles Conectados) ----------
export function findTargetWaterHex(edge, hexes, resourceAssignment) {
  const midX = (edge.p1.x + edge.p2.x) / 2, midY = (edge.p1.y + edge.p2.y) / 2;
  const h = hexes[edge.hexIds[0]];
  const dirX = midX - h.x, dirY = midY - h.y;
  const targetX = midX + dirX * 0.8, targetY = midY + dirY * 0.8;

  let bestWater = null, minDist = Infinity;
  hexes.forEach(hx => {
    if (resourceAssignment[hx.id] === 'water') {
      const d = Math.hypot(hx.x - targetX, hx.y - targetY);
      if (d < minDist) { minDist = d; bestWater = hx; }
    }
  });
  return bestWater;
}

export function assignPorts(hexes, resourceAssignment, portCounts, allowedHexIds, rng = Math.random, opts = {}) {
  const blockedEdgeKeys = opts.blockedEdgeKeys || new Set();
  const allLandHexes = hexes.filter(h => resourceAssignment[h.id] && resourceAssignment[h.id] !== 'water');
  const allowed = allowedHexIds ? new Set(allowedHexIds) : new Set(allLandHexes.map(h => h.id));
  // Construir el contorno usando TODA la tierra/desierto/niebla (no solo `allowed`),
  // así jamás se colocan puertos en aristas internas colindantes con desiertos u otras regiones.
  const boundaryLoops = buildBoundaryLoops(allLandHexes);
  const flat = boundaryLoops.flat().filter(e => {
    if (!allowed.has(e.hexIds[0])) return false;
    const mx = (e.p1.x + e.p2.x) / 2;
    const my = (e.p1.y + e.p2.y) / 2;
    const h = hexes[e.hexIds[0]];
    const dirX = mx - h.x, dirY = my - h.y;
    const len = Math.hypot(dirX, dirY) || 1;
    const drawX = mx + (dirX / len) * 34;
    const drawY = my + (dirY / len) * 34;
    return !allLandHexes.some(lh => Math.hypot(lh.x - drawX, lh.y - drawY) < 42);
  });
  const totalPorts = Object.values(portCounts).reduce((a, b) => a + b, 0);
  const n = flat.length;
  if (n === 0) return [];
  let pool = poolFromCounts(portCounts);
  if (opts.randomPorts !== false) pool = shuffle(pool, rng);
  const step = n / totalPorts;

  const edgeKey = e => {
    const k1 = roundPt(e.p1), k2 = roundPt(e.p2);
    return k1 < k2 ? k1 + '|' + k2 : k2 + '|' + k1;
  };

  // relaxLevel:
  //   0 → estricto (todas las validaciones)
  //   1 → omite usedWaterHexIds
  //   2 → además baja el umbral de tooClose de 38px a 30px
  //   3 → además omite por completo tooClose
  // La exclusión de vértices compartidos y las aristas bloqueadas por caladeros
  // se respetan SIEMPRE, en todos los niveles.
  function findEdgeForPort(baseIdx, relaxLevel, ports, usedVertices, usedWaterHexIds) {
    for (let offset = 0; offset < n; offset++) {
      const testIdx = (baseIdx + offset) % n;
      const edge = flat[testIdx];

      const kv1 = roundPt(edge.p1), kv2 = roundPt(edge.p2);
      if (usedVertices.has(kv1) || usedVertices.has(kv2)) continue;
      if (blockedEdgeKeys.has(edgeKey(edge))) continue;

      if (relaxLevel < 3) {
        const threshold = relaxLevel >= 2 ? 30 : 38;
        const mx = (edge.p1.x + edge.p2.x) / 2;
        const my = (edge.p1.y + edge.p2.y) / 2;
        const h = hexes[edge.hexIds[0]];
        const dirX = mx - h.x, dirY = my - h.y;
        const len = Math.hypot(dirX, dirY) || 1;
        const drawX = mx + (dirX / len) * 34;
        const drawY = my + (dirY / len) * 34;
        const tooClose = ports.some(p => {
          const pdx = p.x + p.outX * 34;
          const pdy = p.y + p.outY * 34;
          return Math.hypot(pdx - drawX, pdy - drawY) < threshold;
        });
        if (tooClose) continue;
      }

      if (relaxLevel < 1) {
        const targetWater = findTargetWaterHex(edge, hexes, resourceAssignment);
        if (targetWater && usedWaterHexIds.has(targetWater.id)) continue;
      }

      return testIdx;
    }
    return null;
  }

  function tryAssignPorts(baseOffset) {
    const ports = [];
    const usedWaterHexIds = new Set();
    const usedVertices = new Set();
    let poolIdx = 0;
    let maxRelaxLevel = 0;

    for (let i = 0; i < totalPorts; i++) {
      const baseIdx = (Math.round(i * step) + baseOffset) % n;
      let bestIdx = findEdgeForPort(baseIdx, 0, ports, usedVertices, usedWaterHexIds);
      let usedRelax = 0;

      // Reintento con relajación progresiva antes de descartar el puerto
      if (bestIdx === null) {
        for (let lvl = 1; lvl <= 3 && bestIdx === null; lvl++) {
          bestIdx = findEdgeForPort(baseIdx, lvl, ports, usedVertices, usedWaterHexIds);
          if (bestIdx !== null) usedRelax = lvl;
        }
      }

      if (bestIdx === null) continue; // Solo si TODOS los niveles fallan

      const edge = flat[bestIdx];
      const midX = (edge.p1.x + edge.p2.x) / 2, midY = (edge.p1.y + edge.p2.y) / 2;
      const h = hexes[edge.hexIds[0]];
      const dirX = midX - h.x, dirY = midY - h.y;
      const len = Math.sqrt(dirX * dirX + dirY * dirY) || 1;

      usedVertices.add(roundPt(edge.p1));
      usedVertices.add(roundPt(edge.p2));

      const targetWater = findTargetWaterHex(edge, hexes, resourceAssignment);
      if (targetWater) usedWaterHexIds.add(targetWater.id);

      ports.push({
        type: pool[poolIdx],
        x: midX, y: midY,
        outX: dirX / len, outY: dirY / len,
        hexIds: edge.hexIds,
        p1: edge.p1, p2: edge.p2
      });
      poolIdx++;
      if (usedRelax > maxRelaxLevel) maxRelaxLevel = usedRelax;
    }
    ports._relaxLevel = maxRelaxLevel;
    return ports;
  }

  let bestPorts = [];
  let bestRelax = Infinity;
  const rotations = [0, 1, 2, 3, 5, 7, 11];
  for (const rot of rotations) {
    const candidatePorts = tryAssignPorts(rot);
    const candRelax = candidatePorts._relaxLevel || 0;
    // Prioriza: (1) más puertos colocados, (2) menor relajación
    if (candidatePorts.length > bestPorts.length ||
        (candidatePorts.length === bestPorts.length && candRelax < bestRelax)) {
      bestPorts = candidatePorts;
      bestRelax = candRelax;
    }
    if (bestPorts.length === totalPorts && bestRelax === 0) break;
  }
  bestPorts._relaxLevel = bestRelax === Infinity ? 0 : bestRelax;
  return bestPorts;
}

// ---------- Validación de Islas Independientes (Escenario 2) ----------
/**
 * Valida si la disposición de tierra en el tablero forma la cantidad esperada de islas
 * independientes (componentes conexas excluyendo mar) y si cada isla cumple con el tamaño mínimo.
 * 
 * @param {Array} hexes - Lista de hexágonos del tablero.
 * @param {Array|Object} resourceAssignment - Mapeo de id de hexágono a tipo de terreno.
 * @param {number} expectedIslands - Cantidad de islas esperadas (ej. 4 o 6).
 * @param {number} minSize - Cantidad mínima de hexágonos de tierra por isla.
 * @returns {boolean} - true si la cantidad de componentes y sus tamaños son válidos, false si no.
 */
export function validateIslands(hexes, adjacency, resourceAssignment, expectedIslands, minSize) {
  // Filtrar únicamente los hexágonos de tierra (excluyendo agua/mar)
  const landHexes = hexes.filter(h => resourceAssignment[h.id] && resourceAssignment[h.id] !== 'water');
  const landIds = new Set(landHexes.map(h => h.id));
  
  const visited = new Set();
  const components = [];

  // Búsqueda en anchura (BFS) para encontrar las componentes conexas (islas de tierra)
  landHexes.forEach(h => {
    if (visited.has(h.id)) return;
    const component = [];
    const queue = [h.id];
    visited.add(h.id);

    while (queue.length > 0) {
      const currId = queue.shift();
      component.push(currId);

      const neighbors = adjacency[currId] || [];
      neighbors.forEach(nbId => {
        if (landIds.has(nbId) && !visited.has(nbId)) {
          visited.add(nbId);
          queue.push(nbId);
        }
      });
    }
    components.push(component);
  });

  // Validar si el número de islas encontradas coincide exactamente con el esperado
  if (components.length !== expectedIslands) return false;

  // Validar que cada isla tenga al menos `minSize` hexágonos de recursos
  return components.every(comp => comp.length >= minSize);
}

// ---------- Asignación de Caladeros de Pesca (Los Pescadores de Catán) ----------
export function assignFisheries(hexes, resourceAssignment, playerCount, rng, ports = [], allowedHexIds = null) {
  const allowed = allowedHexIds ? new Set(allowedHexIds) : null;
  const allLandHexes = hexes.filter(h => resourceAssignment[h.id] && resourceAssignment[h.id] !== 'water');
  const boundaryLoops = buildBoundaryLoops(allLandHexes);

  const edgeKey = e => {
    const k1 = roundPt(e.p1), k2 = roundPt(e.p2);
    return k1 < k2 ? k1 + '|' + k2 : k2 + '|' + k1;
  };
  const portEdgeKeys = new Set(ports.map(p => edgeKey(p)));
  const portBadges = ports.map(p => ({ x: p.x + p.outX * 34, y: p.y + p.outY * 34 }));

  const primarySpots = [];
  const fallbackSpots = [];

  boundaryLoops.forEach(loop => {
    const n = loop.length;
    for (let i = 0; i < n; i++) {
      const e1 = loop[(i - 1 + n) % n];
      const e2 = loop[i];
      if (!e1.hexIds.length || !e2.hexIds.length) continue;

      // Vértice compartido V y extremos exteriores outerP1/outerP2
      const k1a = roundPt(e1.p1), k1b = roundPt(e1.p2);
      const k2a = roundPt(e2.p1), k2b = roundPt(e2.p2);
      let V = null, outerP1 = null, outerP2 = null;
      if (k1a === k2a) { V = e1.p1; outerP1 = e1.p2; outerP2 = e2.p2; }
      else if (k1a === k2b) { V = e1.p1; outerP1 = e1.p2; outerP2 = e2.p1; }
      else if (k1b === k2a) { V = e1.p2; outerP1 = e1.p1; outerP2 = e2.p2; }
      else if (k1b === k2b) { V = e1.p2; outerP1 = e1.p1; outerP2 = e2.p1; }
      if (!V) continue;

      // Normal verdadera hacia el mar promediando las normales exteriores de e1 y e2
      const h1 = hexes[e1.hexIds[0]], h2 = hexes[e2.hexIds[0]];
      const m1x = (e1.p1.x + e1.p2.x) / 2, m1y = (e1.p1.y + e1.p2.y) / 2;
      const m2x = (e2.p1.x + e2.p2.x) / 2, m2y = (e2.p1.y + e2.p2.y) / 2;
      const n1l = Math.hypot(m1x - h1.x, m1y - h1.y) || 1;
      const n2l = Math.hypot(m2x - h2.x, m2y - h2.y) || 1;
      const nx = (m1x - h1.x) / n1l + (m2x - h2.x) / n2l;
      const ny = (m1y - h1.y) / n1l + (m2y - h2.y) / n2l;
      const nLen = Math.hypot(nx, ny);
      if (nLen < 0.2) continue; // esquina cóncava encerrada
      const outX = nx / nLen, outY = ny / nLen;
      const fx = V.x + outX * 32, fy = V.y + outY * 32;

      // Rechazar si la ficha del caladero se solapa con cualquier hexágono de tierra/desierto/niebla
      if (allLandHexes.some(lh => Math.hypot(lh.x - fx, lh.y - fy) < 42)) continue;

      // Rechazar si comparte arista, vértice o espacio visual con algún puerto
      if (portEdgeKeys.has(edgeKey(e1)) || portEdgeKeys.has(edgeKey(e2))) continue;
      if (ports.some(p => Math.hypot(p.p1.x - V.x, p.p1.y - V.y) < 2 || Math.hypot(p.p2.x - V.x, p.p2.y - V.y) < 2)) continue;
      if (portBadges.some(pb => Math.hypot(pb.x - fx, pb.y - fy) < 36)) continue;

      const spot = {
        e1, e2, V, outerP1, outerP2, outX, outY, fx, fy,
        hId1: e1.hexIds[0],
        hId2: e2.hexIds[0],
        isTwoHex: e1.hexIds[0] !== e2.hexIds[0]
      };
      const inAllowed = !allowed || (allowed.has(e1.hexIds[0]) && allowed.has(e2.hexIds[0]));
      if (inAllowed) primarySpots.push(spot);
      else fallbackSpots.push(spot);
    }
  });

  if (primarySpots.length === 0 && fallbackSpots.length === 0) return [];

  const is6p = playerCount === '6';
  const fisheryTokens = is6p ? [4, 5, 6, 8, 9, 10, 5, 9] : [4, 5, 6, 8, 9, 10];
  const targetCount = fisheryTokens.length;
  const shuffledTokens = shuffle(fisheryTokens, rng);

  // Orden de prioridad: (1) 2-hex en región principal, (2) 1-hex en región principal,
  // (3) 2-hex en otras costas válidas, (4) 1-hex en otras costas válidas
  const orderedPools = [
    primarySpots.filter(s => s.isTwoHex),
    primarySpots.filter(s => !s.isTwoHex),
    fallbackSpots.filter(s => s.isTwoHex),
    fallbackSpots.filter(s => !s.isTwoHex)
  ];

  const fisheries = [];
  const usedVKeys = new Set();

  function canPlaceSpot(spot, minBadgeDist) {
    const vk = roundPt(spot.V);
    if (usedVKeys.has(vk)) return false;
    return !fisheries.some(f =>
      Math.hypot(f.x - spot.V.x, f.y - spot.V.y) < 45 ||
      Math.hypot(f.fx - spot.fx, f.fy - spot.fy) < minBadgeDist
    );
  }

  function placeFromPool(pool, minBadgeDist) {
    if (pool.length === 0 || fisheries.length >= targetCount) return;
    const remaining = targetCount - fisheries.length;
    const step = pool.length / remaining;
    for (let i = 0; i < remaining && fisheries.length < targetCount; i++) {
      const baseIdx = Math.round(i * step) % pool.length;
      for (let offset = 0; offset < pool.length; offset++) {
        const spot = pool[(baseIdx + offset) % pool.length];
        if (!canPlaceSpot(spot, minBadgeDist)) continue;
        usedVKeys.add(roundPt(spot.V));
        fisheries.push({
          num: shuffledTokens[fisheries.length],
          x: spot.V.x, y: spot.V.y,
          outX: spot.outX, outY: spot.outY,
          fx: spot.fx, fy: spot.fy,
          p1: spot.outerP1, p2: spot.outerP2, v: spot.V,
          hexIds: [spot.hId1, spot.hId2],
          e1: spot.e1, e2: spot.e2
        });
        break;
      }
    }
  }

  for (const pool of orderedPools) placeFromPool(pool, 38);
  if (fisheries.length < targetCount) {
    for (const pool of orderedPools) placeFromPool(pool, 30);
  }
  return fisheries;
}

// ---------- Generación Completa del Tablero ----------
export function generateBoard(templateId, opts = {}, seedStr = generateRandomSeed()) {
  const template = BOARD_TEMPLATES[templateId];
  const isIslasFamily = template && template.family === 'islas';

  // Definir restricciones de islas únicamente si el escenario pertenece a la familia 'islas'
  let expectedIslands = 4, minSize = 4;
  if (isIslasFamily) {
    if (template.id === 'seisIslas' || template.playerCount === '6') {
      expectedIslands = 6; minSize = 4;
    } else {
      expectedIslands = 4; minSize = 4;
    }
  }

  // Sistema de reintentos optimizado: si tiene layoutVariants/gridVariants fijas, basta 1 intento instantáneo
  const maxIslandAttempts = isIslasFamily ? ((template.layoutVariants || template.gridVariants) ? 1 : 10) : 1;
  let finalResult = null;

  for (let attempt = 0; attempt < maxIslandAttempts; attempt++) {
    const currentSeed = (attempt === 0) ? seedStr : (seedStr + '_try_' + attempt);
    const rng = createPRNG(currentSeed);

    const tRes = buildTemplateHexes(template, rng, BOARD_TEMPLATES);
    const { hexes, regionHexIds, fixedHexes: frameFixed, fixedNumbers: rawFixedNumbers, selectedVariant, forbidMidHexIds, pirateHexCoord, robberHexCoord } = tRes;
    const frameFixedNumbers = rawFixedNumbers || {};
    const hasFixedNumbers = Object.keys(frameFixedNumbers).length > 0;
    const adjacency = buildAdjacency(hexes);
    const forbidMidSet = (forbidMidHexIds && forbidMidHexIds.length) ? new Set(forbidMidHexIds) : null;
    
    const regions = template.regionGroups2
      ? template.regionGroups2.map(rg => ({ hexIds: regionHexIds[rg.region], resourceCounts: rg.resourceCounts, numberCounts: rg.numberCounts, fixedHexes: {}, noNumbers: rg.noNumbers, priority: rg.priority || 0, allowRedOnGold: !!rg.allowRedOnGold }))
      : [{ hexIds: hexes.map(h => h.id), resourceCounts: template.resourceCounts, numberCounts: template.numberCounts, fixedHexes: template.fixedHexes || {}, noNumbers: false, priority: 0, allowRedOnGold: !!template.allowRedOnGold }];

    for (const region of regions) {
       const rc = region.resourceCounts || {};
       const combinedFixed = { ...region.fixedHexes };
       region.hexIds.forEach(id => { if (frameFixed[id] !== undefined) combinedFixed[id] = frameFixed[id]; });
       const fixedIds = Object.keys(combinedFixed);
       const free = region.hexIds.length - fixedIds.length;
       const consumed = fixedIds.filter(i => rc[combinedFixed[i]] !== undefined);
       const eff = Object.values(rc).reduce((a, b) => a + b, 0) - consumed.length;
       if (free !== eff) {
          if (template.dataWarning) {
             console.warn(`Plantilla ${template.id}: ${free} hex libres vs ${eff} recursos (${template.dataWarning})`);
          } else {
             throw new Error(`Plantilla ${template.id} con datos inconsistentes: ${free} hex libres vs ${eff} recursos`);
          }
       }
       if (!region.noNumbers) {
          const fixedExtraNumerable = fixedIds.filter(i => rc[combinedFixed[i]] === undefined && !NO_NUMBER_TYPES.has(combinedFixed[i])).length;
          const numerable = Object.entries(rc)
            .filter(([k]) => !NO_NUMBER_TYPES.has(k))
            .reduce((a, [, b]) => a + b, 0)
            + fixedExtraNumerable;
          const nums = Object.values(region.numberCounts || {})
            .reduce((a, b) => a + b, 0);
          if (numerable !== nums) {
            if (template.dataWarning) {
              console.warn(`[${template.id}] ${template.dataWarning} (números: ${numerable} vs ${nums})`);
            } else {
              throw new Error(`Plantilla ${template.id}: ${numerable} hex numerables vs ${nums} fichas`);
            }
          }
       }
    }

    const pipBalance = !!opts.pipBalance;
    const attempts = pipBalance ? (template.id === 'seisIslas' ? 5 : (opts.pipAttempts || 15)) : 1;
    let best = null, bestScore = Infinity;

    const vertexMap = new Map();
    if (pipBalance) {
      hexes.forEach(h => hexCorners(h).forEach(c => {
        const k = roundPt(c);
        if (!vertexMap.has(k)) vertexMap.set(k, []);
        vertexMap.get(k).push(h.id);
      }));
    }

    const templateHasDesert = regions.some(r => ((r.resourceCounts && r.resourceCounts.desert) || 0) > 0);
    const canPlaceInteriorDesert = !templateHasDesert || regions.every(r => {
      const dc = (r.resourceCounts && r.resourceCounts.desert) || 0;
      if (dc === 0) return true;
      return r.hexIds.some(id =>
        frameFixed[id] === undefined &&
        (!r.fixedHexes || r.fixedHexes[id] === undefined) &&
        !(adjacency[id] || []).some(nId => frameFixed[nId] === 'water' || (r.fixedHexes && r.fixedHexes[nId] === 'water'))
      );
    });

    const tStart = performance.now();
    const TIME_BUDGET_MS = typeof opts.timeBudgetMs === 'number' ? opts.timeBudgetMs : 0;

    for (let a = 0; a < attempts; a++) {
      if (TIME_BUDGET_MS > 0 && (performance.now() - tStart > TIME_BUDGET_MS)) {
        console.warn(`Timeout: se detiene el balance de pips tras ${a} intentos (presupuesto ${TIME_BUDGET_MS} ms)`);
        break;
      }
      let localRelaxed = false;
      const resourceAssignment = new Array(hexes.length).fill(null);
      const numberAssignment = new Array(hexes.length).fill(null);
      Object.entries(frameFixed).forEach(([id, type]) => { resourceAssignment[id] = type; });
      if (hasFixedNumbers) {
        Object.entries(frameFixedNumbers).forEach(([id, n]) => { numberAssignment[id] = n; });
      }
      let ok = true;
      const fishermenActive =
        opts.fishermenMode === 'full' || opts.fishermenMode === 'lakes_only' ||
        template.autoFishermen === 'full' || template.autoFishermen === 'lakes_only';
      const boardHasWater = fishermenActive && (
        Object.values(frameFixed).some(v => v === 'water') ||
        regions.some(r => r.resourceCounts && (r.resourceCounts.water || 0) > 0)
      );
      const resOpts = (fishermenActive && boardHasWater && canPlaceInteriorDesert)
        ? { ...opts, _fishermenNeededLakes: template.playerCount === '6' ? 2 : 1, _boardHasWater: true }
        : opts;
      const sortedRegions = [...regions].sort((a, b) => ((b.priority || 0) - (a.priority || 0)) || (b.hexIds.length - a.hexIds.length));
      for (const region of sortedRegions) {
        const combinedFixed = { ...region.fixedHexes };
        region.hexIds.forEach(id => { if (frameFixed[id] !== undefined) combinedFixed[id] = frameFixed[id]; });
        const subRes = assignResourcesRegion(region.hexIds, adjacency, region.resourceCounts, combinedFixed, resOpts, rng, resourceAssignment);
        if (!subRes) { ok = false; break; }
        if (subRes._relaxed) localRelaxed = true;
        region.hexIds.forEach(id => resourceAssignment[id] = subRes[id]);
        
        let subNum = {};
        if (region.noNumbers) {
          region.hexIds.forEach(id => { subNum[id] = frameFixedNumbers[id] !== undefined ? frameFixedNumbers[id] : null; });
        } else if (hasFixedNumbers && region.hexIds.every(id => NO_NUMBER_TYPES.has(resourceAssignment[id]) || frameFixedNumbers[id] !== undefined)) {
          region.hexIds.forEach(id => { subNum[id] = NO_NUMBER_TYPES.has(resourceAssignment[id]) ? null : frameFixedNumbers[id]; });
        } else {
          const numOpts = {
            ...opts,
            _noLowOnWoodSheep: !!template.noLowOnWoodSheep,
            _noRedAdjacentToDesert: !!template.noRedAdjacentToDesert,
            _forbidMidHexIds: forbidMidSet,
            _allowRedOnGold: !!region.allowRedOnGold
          };
          subNum = assignNumbersRegion(region.hexIds, adjacency, resourceAssignment, region.numberCounts, numOpts, rng, numberAssignment);
          if (!subNum) { ok = false; break; }
          if (subNum._relaxed) localRelaxed = true;
        }
        region.hexIds.forEach(id => numberAssignment[id] = subNum[id] !== undefined ? subNum[id] : null);
      }

      if (ok && fishermenActive && templateHasDesert && canPlaceInteriorDesert) {
        const neededLakes = template.playerCount === '6' ? 2 : 1;
        let interiorDeserts = 0, totalDeserts = 0;
        let lakeTouchesWater = false;
        for (const hId in resourceAssignment) {
          const r = resourceAssignment[hId];
          if (r === 'lake' || r === 'lake2') {
            if ((adjacency[hId] || []).some(nId => resourceAssignment[nId] === 'water')) {
              lakeTouchesWater = true; break;
            }
          } else if (r === 'desert') {
            totalDeserts++;
            if (!(adjacency[hId] || []).some(nId => resourceAssignment[nId] === 'water')) {
              interiorDeserts++;
            }
          }
        }
        if (lakeTouchesWater || interiorDeserts < Math.min(neededLakes, totalDeserts)) { ok = false; continue; }
      }
      if (!ok) continue;
      let score = pipBalance ? pipBadness(vertexMap, numberAssignment, template) : 0;
      if (pipBalance && hasFixedNumbers) {
        // En escenarios con fichas numéricas fijas (p. ej. Exploradores y Piratas),
        // prioriza repartir equitativamente los pips entre los 5 tipos de recurso.
        const sums = {}, cnts = {};
        for (let i = 0; i < hexes.length; i++) {
          const r = resourceAssignment[i], n = numberAssignment[i];
          if (r && n && !NO_NUMBER_TYPES.has(r)) {
            sums[r] = (sums[r] || 0) + effectivePipCount(n, template);
            cnts[r] = (cnts[r] || 0) + 1;
          }
        }
        const avgs = Object.keys(sums).map(k => sums[k] / cnts[k]);
        if (avgs.length > 1) {
          const mean = avgs.reduce((acc, v) => acc + v, 0) / avgs.length;
          const variance = avgs.reduce((acc, v) => acc + (v - mean) * (v - mean), 0) / avgs.length;
          score += variance * 10;
        }
      }
      if (score < bestScore) { bestScore = score; best = { resourceAssignment, numberAssignment, relaxed: localRelaxed }; }
      if (!pipBalance) break;

    }

    if (!best) continue;

    // Validación estricta de componentes de islas si el escenario pertenece a la familia 'islas'
    if (isIslasFamily) {
      const valid = validateIslands(hexes, adjacency, best.resourceAssignment, expectedIslands, minSize);
      if (!valid) continue; // Si la validación falla (islas unidas o tamaño menor), reintenta
    }

    // 1. Convertir desiertos en lagos PRIMERO
    const fishermenMode = opts.fishermenMode || template.autoFishermen || 'none';
    if (fishermenMode === 'full' || fishermenMode === 'lakes_only') {
      let lakeCount = 0;
      const desertHexes = hexes
        .filter(h => best.resourceAssignment[h.id] === 'desert')
        .sort((a, b) => {
          const aC = (adjacency[a.id] || []).some(nId => best.resourceAssignment[nId] === 'water') ? 1 : 0;
          const bC = (adjacency[b.id] || []).some(nId => best.resourceAssignment[nId] === 'water') ? 1 : 0;
          return aC - bC;
        });
      desertHexes.forEach(h => {
        if (best.resourceAssignment[h.id] === 'desert') {
          if (lakeCount === 0) {
            best.resourceAssignment[h.id] = 'lake';
            best.numberAssignment[h.id] = null;
            lakeCount++;
          } else if (lakeCount === 1 && template.playerCount === '6') {
            best.resourceAssignment[h.id] = 'lake2';
            best.numberAssignment[h.id] = null;
            lakeCount++;
          }
        }
      });
    }

    // 2. Puertos PRIMERO (siempre obligatorios y sin déficit incluso con caladeros activos)
    const portAllowedIds = template.portRegions ? template.portRegions.flatMap(r => regionHexIds[r]) : null;
    const ports = assignPorts(hexes, best.resourceAssignment, template.ports, portAllowedIds, rng, opts);

    // 3. Verificación de déficit de puertos
    const expectedPorts = Object.values(template.ports || {}).reduce((a, c) => a + c, 0);
    const portDeficit = Math.max(0, expectedPorts - ports.length);
    if (portDeficit > 0) {
      console.warn(`[generateBoard] ${template.id}: faltan ${portDeficit} de ${expectedPorts} puertos (colocados: ${ports.length}, semilla: ${currentSeed}).`);
    }

    // 4. Caladeros DESPUÉS, respetando aristas, vértices y espacio visual de todos los puertos
    const fisheryAllowedIds = template.fisheryRegions
      ? template.fisheryRegions.flatMap(r => regionHexIds[r])
      : (template.portRegions ? template.portRegions.flatMap(r => regionHexIds[r]) : null);

    let fisheries = [];
    if (fishermenMode === 'full' || fishermenMode === 'fisheries_only') {
      fisheries = assignFisheries(hexes, best.resourceAssignment, template.playerCount, rng, ports, fisheryAllowedIds);
    }

    const verticesMap = new Map();
    const edgesMap = new Map();
    
    hexes.forEach(h => {
      h.vertices = [];
      h.edges = [];
      const corners = hexCorners(h);
      for (let i = 0; i < 6; i++) {
        const p1 = corners[i];
        const k1 = roundPt(p1);
        if (!verticesMap.has(k1)) verticesMap.set(k1, { id: 'v' + verticesMap.size, x: p1.x, y: p1.y, hexes: [] });
        const v1 = verticesMap.get(k1);
        if (!v1.hexes.includes(h.id)) v1.hexes.push(h.id);
        h.vertices.push(v1.id);
      }
      
      for (let i = 0; i < 6; i++) {
        const p1 = corners[i], p2 = corners[(i + 1) % 6];
        const k1 = roundPt(p1), k2 = roundPt(p2);
        const edgeKey = k1 < k2 ? k1 + '|' + k2 : k2 + '|' + k1;
        if (!edgesMap.has(edgeKey)) {
           edgesMap.set(edgeKey, { 
             id: 'e' + edgesMap.size, 
             v1: verticesMap.get(k1).id, 
             v2: verticesMap.get(k2).id, 
             x: (p1.x + p2.x)/2, 
             y: (p1.y + p2.y)/2,
             hexes: [] 
           });
        }
        const e = edgesMap.get(edgeKey);
        if (!e.hexes.includes(h.id)) e.hexes.push(h.id);
        h.edges.push(e.id);
      }
    });
    const vertices = Array.from(verticesMap.values());
    const edges = Array.from(edgesMap.values());

    const boardWarnings = [];
    if ((fishermenMode === 'full' || fishermenMode === 'lakes_only') && !canPlaceInteriorDesert) {
      boardWarnings.push(template.dataWarning || 'Lagos costeros por diseño del template (islotes)');
    }

    finalResult = { template, hexes, adjacency, resourceAssignment: best.resourceAssignment, numberAssignment: best.numberAssignment, ports, portDeficit, fisheries, pipScore: bestScore, regionHexIds, seed: currentSeed, selectedVariant, vertices, edges, relaxed: best.relaxed, warnings: boardWarnings, forbidMidHexIds: forbidMidHexIds || [], pirateHexCoord: pirateHexCoord || null, robberHexCoord: robberHexCoord || null };
    break;
  }

  if (!finalResult) {
    if (isIslasFamily) {
      throw new Error(`No se pudo generar un mapa válido con exactamente ${expectedIslands} islas independientes (mínimo ${minSize} hexágonos por isla). Inténtalo de nuevo o relaja restricciones.`);
    }
    throw new Error('No se pudo generar un tablero válido con esas restricciones.');
  }

  return finalResult;
}

export function validateTemplates() {
  const problems = [];
  const checkTemplate = (id, templateDef, variantLabel = null) => {
    const label = variantLabel ? `${id} (${variantLabel})` : id;
    const tr = buildTemplateHexes(templateDef, createPRNG('v'), BOARD_TEMPLATES);
    if (typeof templateDef.selectedVariant === 'number') {
      const variantList = templateDef.gridVariants || templateDef.layoutVariants || [];
      const expectedVariant = variantList[templateDef.selectedVariant];
      if (expectedVariant && tr.selectedVariant !== expectedVariant) {
        problems.push({ id: label, region: 'N/A', error: 'Variante forzada no respetada' });
      }
    }
    const dups = detectDuplicateCells(tr.hexes);
    if (dups.length > 0) problems.push({ id: label, region: 'N/A', error: `Duplicados: ${dups.join(' | ')}` });

    const groups = templateDef.regionGroups2 || [{ region: '__all', resourceCounts: templateDef.resourceCounts, numberCounts: templateDef.numberCounts }];
    for (const g of groups) {
      const ids = g.region === '__all' ? tr.hexes.map(h => h.id) : (tr.regionHexIds[g.region] || []);
      const FX  = g.region === '__all' ? (templateDef.fixedHexes || {}) : tr.fixedHexes;
      const rc  = g.resourceCounts || {};
      const fixedIds = ids.filter(i => FX[i] !== undefined);
      const free = ids.length - fixedIds.length;
      const consumed = fixedIds.filter(i => rc[FX[i]] !== undefined);
      const eff = Object.values(rc).reduce((a, b) => a + b, 0) - consumed.length;
      const fixedExtraNumerable = fixedIds.filter(i => rc[FX[i]] === undefined && !NO_NUMBER_TYPES.has(FX[i])).length;
      const numerable = Object.entries(rc).filter(([k]) => !NO_NUMBER_TYPES.has(k))
                          .reduce((a, [, b]) => a + b, 0)
                        + fixedExtraNumerable;
      const nums = Object.values(g.numberCounts || {}).reduce((a, b) => a + b, 0);
      
      if (free !== eff) {
        problems.push({ id: label, region: g.region, error: `${free} hex libres ≠ ${eff} recursos` });
      }
      if (!g.noNumbers && numerable !== nums) {
        problems.push({ id: label, region: g.region, error: `${numerable} numerables ≠ ${nums} fichas` });
      }
    }
  };

  for (const [id, t] of Object.entries(BOARD_TEMPLATES)) {
    const variants = t.gridVariants || t.layoutVariants;
    if (variants) {
      variants.forEach((v, i) => {
        const tCopy = { ...t, selectedVariant: i };
        checkTemplate(id, tCopy, v.variantName);
      });
    } else {
      checkTemplate(id, t);
    }
  }
  return problems;
}

export function getEffectiveTargetVp(boardId, expansion, useEntreAmigos = false, usePortCaptain = false) {
  const tpl = boardId ? BOARD_TEMPLATES[boardId] : null;
  let rules = getExpRules(expansion);
  let baseVp = tpl?.targetVp || rules.baseTargetVp;
  
  // Ajuste específico si es escenario clásico jugado con CyC
  if (expansion.includes('Ciudades y Caballeros')) {
    if (!tpl || tpl.family === 'clasico') {
      baseVp = 13;
    } else {
      baseVp = Math.max(13, baseVp + 2); // escenarios de Navegantes jugados con CyC suman +2
    }
  }
  
  if (useEntreAmigos) baseVp += 1;
  if (usePortCaptain) baseVp += 1;
  return baseVp;
}
