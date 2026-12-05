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

/**
 * Recalcula el puntaje de equilibrio (pips) y valida reglas rotas en un tablero
 * (especialmente útil tras ediciones manuales del usuario).
 */
export function evaluateBoardRules(board) {
  if (!board || !Array.isArray(board.hexes)) {
    return { pipScore: 0, violations: [], violatedHexIds: [] };
  }
  const { hexes, adjacency, resourceAssignment, numberAssignment, template } = board;
  const opts = board.opts || {};

  // 1. Recalcular pipScore idéntico al motor generateBoard
  const vertexMap = new Map();
  hexes.forEach(h => hexCorners(h).forEach(c => {
    const k = roundPt(c);
    if (!vertexMap.has(k)) vertexMap.set(k, []);
    vertexMap.get(k).push(h.id);
  }));
  let pipScore = pipBadness(vertexMap, numberAssignment, template);
  if (template && template.fixedNumbers) {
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
      pipScore += variance * 10;
    }
  }

  // 2. Validar reglas activas (adyacencias y restricciones de ficha/terreno)
  const buckets = {
    redAdjacent: { code: 'redAdjacent', label: '6 y 8 adyacentes', count: 0, hexSet: new Set() },
    sameResource: { code: 'sameResource', label: 'Recursos iguales juntos', count: 0, hexSet: new Set() },
    sameNumber: { code: 'sameNumber', label: 'Números iguales juntos', count: 0, hexSet: new Set() },
    twoTwelve: { code: 'twoTwelve', label: '2 y 12 adyacentes', count: 0, hexSet: new Set() },
    sameResourceNumber: { code: 'sameResourceNumber', label: 'Mismo n° en igual recurso', count: 0, hexSet: new Set() },
    redOnGold: { code: 'redOnGold', label: '6/8 en Río Aurífero', count: 0, hexSet: new Set() }
  };

  const allowRedGoldHexes = new Set();
  if (template && Array.isArray(template.regionGroups2) && board.regionHexIds) {
    template.regionGroups2.forEach(rg => {
      if (rg.allowRedOnGold && board.regionHexIds[rg.region]) {
        board.regionHexIds[rg.region].forEach(id => allowRedGoldHexes.add(id));
      }
    });
  }

  const checkRedAdj = opts.noRedAdjacent !== false;
  const checkSameRes = !!opts.noSameAdjacent;
  const checkSameNum = !!opts.noSameNumberAdjacent;
  const checkTwoTwelve = !!opts.noTwoTwelveAdjacent;
  const checkSameResNum = !!opts.noSameResourceNumber;

  for (let i = 0; i < hexes.length; i++) {
    const r1 = resourceAssignment[i];
    const n1 = numberAssignment[i];
    if (r1 === 'gold' && isRedNumber(n1) && !allowRedGoldHexes.has(i)) {
      buckets.redOnGold.count++;
      buckets.redOnGold.hexSet.add(i);
    }
    const nbs = (adjacency && adjacency[i]) || [];
    for (let k = 0; k < nbs.length; k++) {
      const j = nbs[k];
      if (j <= i) continue;
      const r2 = resourceAssignment[j];
      const n2 = numberAssignment[j];
      if (checkSameRes && r1 && r1 === r2 && !NO_NUMBER_TYPES.has(r1)) {
        buckets.sameResource.count++;
        buckets.sameResource.hexSet.add(i);
        buckets.sameResource.hexSet.add(j);
      }
      if (n1 && n2 && !NO_NUMBER_TYPES.has(r1) && !NO_NUMBER_TYPES.has(r2)) {
        if (checkRedAdj && isRedNumber(n1) && isRedNumber(n2)) {
          buckets.redAdjacent.count++;
          buckets.redAdjacent.hexSet.add(i);
          buckets.redAdjacent.hexSet.add(j);
        }
        if (checkSameNum && n1 === n2) {
          buckets.sameNumber.count++;
          buckets.sameNumber.hexSet.add(i);
          buckets.sameNumber.hexSet.add(j);
        }
        if (checkTwoTwelve && ((n1 === 2 && n2 === 12) || (n1 === 12 && n2 === 2))) {
          buckets.twoTwelve.count++;
          buckets.twoTwelve.hexSet.add(i);
          buckets.twoTwelve.hexSet.add(j);
        }
      }
    }
  }

  if (checkSameResNum) {
    const seen = new Map();
    for (let i = 0; i < hexes.length; i++) {
      const r = resourceAssignment[i], n = numberAssignment[i];
      if (!r || !n || NO_NUMBER_TYPES.has(r)) continue;
      const key = `${r}:${n}`;
      if (!seen.has(key)) seen.set(key, []);
      seen.get(key).push(i);
    }
    seen.forEach(ids => {
      if (ids.length > 1) {
        buckets.sameResourceNumber.count++;
        ids.forEach(id => buckets.sameResourceNumber.hexSet.add(id));
      }
    });
  }

  const violatedSet = new Set();
  const violations = Object.values(buckets)
    .filter(b => b.count > 0)
    .map(b => {
      b.hexSet.forEach(id => violatedSet.add(id));
      return { code: b.code, label: b.label, count: b.count, hexIds: [...b.hexSet] };
    });

  return { pipScore, violations, violatedHexIds: [...violatedSet] };
}

// ---------- Puertos (Oficiales del Reglamento + Aleatorios con Patrones) ----------
const PORT_DIR_TO_EDGE = { E: 0, SE: 1, SW: 2, W: 3, NW: 4, NE: 5 };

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

export function isOuterFrameEdge(edge, hexes, resourceAssignment) {
  const midX = (edge.p1.x + edge.p2.x) / 2, midY = (edge.p1.y + edge.p2.y) / 2;
  const h = hexes[edge.hexIds[0]];
  const dirX = midX - h.x, dirY = midY - h.y;
  const targetX = midX + dirX * 0.9, targetY = midY + dirY * 0.9;
  return !hexes.some(hx => resourceAssignment[hx.id] === 'water' && Math.hypot(hx.x - targetX, hx.y - targetY) < 36);
}

export function assignPrintedFramePorts(hexes, resourceAssignment, frameLayout, rng = Math.random, opts = {}) {
  if (!frameLayout || !Array.isArray(frameLayout.slots)) return null;
  const allLandHexes = hexes.filter(h => resourceAssignment[h.id] && resourceAssignment[h.id] !== 'water');
  const boundaryLoops = buildBoundaryLoops(allLandHexes);
  if (boundaryLoops.length !== 1) return null;

  const loop = boundaryLoops[0];
  const edgeKey = (p1, p2) => {
    const k1 = roundPt(p1), k2 = roundPt(p2);
    return k1 < k2 ? k1 + '|' + k2 : k2 + '|' + k1;
  };

  // Orientar el bucle costero en sentido horario (área con signo > 0 en coordenadas SVG donde +y apunta abajo)
  const orderedVerts = [];
  if (loop.length > 0) {
    let prev = loop[0].p1, cur = loop[0].p2;
    if (loop.length > 1) {
      const k1 = roundPt(loop[0].p1), n1 = roundPt(loop[1].p1), n2 = roundPt(loop[1].p2);
      if (k1 === n1 || k1 === n2) { prev = loop[0].p2; cur = loop[0].p1; }
    }
    orderedVerts.push(prev);
    let curKey = roundPt(cur);
    for (let i = 1; i < loop.length; i++) {
      orderedVerts.push(cur);
      const e = loop[i];
      cur = (roundPt(e.p1) === curKey) ? e.p2 : e.p1;
      curKey = roundPt(cur);
    }
  }
  let signedArea2 = 0;
  for (let i = 0; i < orderedVerts.length; i++) {
    const a = orderedVerts[i], b = orderedVerts[(i + 1) % orderedVerts.length];
    signedArea2 += (a.x * b.y - b.x * a.y);
  }
  const cwEdges = signedArea2 >= 0 ? loop.slice() : loop.slice().reverse();

  // Localizar la arista inicial exacta del marco (p. ej. (0,0) NW)
  const startSpec = frameLayout.startEdge;
  const startHex = hexes.find(h => h._rc && h._rc[0] === startSpec.r && h._rc[1] === startSpec.c);
  if (!startHex) return null;
  const startEi = PORT_DIR_TO_EDGE[startSpec.dir];
  const startCorners = hexCorners(startHex);
  const startKey = edgeKey(startCorners[startEi], startCorners[(startEi + 1) % 6]);
  const startIdx = cwEdges.findIndex(e => edgeKey(e.p1, e.p2) === startKey);
  if (startIdx === -1) return null;

  const rotatedEdges = [...cwEdges.slice(startIdx), ...cwEdges.slice(0, startIdx)];
  const expectedEdgeCount = frameLayout.slots.reduce((sum, kind) => sum + (kind === 'base' ? 5 : 2), 0);
  if (rotatedEdges.length !== expectedEdgeCount) return null;

  const pieceById = new Map();
  [...(frameLayout.basePieces || []), ...(frameLayout.extPieces || [])].forEach(p => pieceById.set(p.id, p));

  const shufflePieces = opts.portPlacementMode === 'random';
  let chosenPieces = null;

  if (!shufflePieces) {
    chosenPieces = frameLayout.fixedOrder.map(id => pieceById.get(id)).filter(Boolean);
  } else {
    // Montaje variable oficial 6.ª ed.: baraja las piezas físicas completas del marco
    // (6 piezas base entre sí, y extensiones pequeñas entre sí), garantizando 0 vértices compartidos entre puertos.
    for (let attempt = 0; attempt < 40; attempt++) {
      const basePool = shuffle(frameLayout.basePieces || [], rng);
      const extPool = shuffle(frameLayout.extPieces || [], rng);
      let bi = 0, ei = 0;
      const cand = frameLayout.slots.map(kind => (kind === 'base' ? basePool[bi++] : extPool[ei++]));

      // Comprobar que ningún puerto de una pieza quede inmediatamente adyacente (mismo vértice) a otro
      let edgeOffset = 0;
      const usedIndices = [];
      let clash = false;
      for (let s = 0; s < cand.length; s++) {
        const piece = cand[s];
        const slotLen = frameLayout.slots[s] === 'base' ? 5 : 2;
        for (const p of piece.ports) {
          usedIndices.push(edgeOffset + p.offset);
        }
        edgeOffset += slotLen;
      }
      const n = rotatedEdges.length;
      const idxSet = new Set(usedIndices);
      for (const idx of usedIndices) {
        if (idxSet.has((idx + 1) % n)) { clash = true; break; }
      }
      if (!clash) {
        chosenPieces = cand;
        break;
      }
    }
    if (!chosenPieces) {
      chosenPieces = frameLayout.fixedOrder.map(id => pieceById.get(id)).filter(Boolean);
    }
  }

  const ports = [];
  let cursor = 0;
  for (let s = 0; s < chosenPieces.length; s++) {
    const piece = chosenPieces[s];
    const slotLen = frameLayout.slots[s] === 'base' ? 5 : 2;
    for (const pSpec of piece.ports) {
      const e = rotatedEdges[cursor + pSpec.offset];
      if (!e) return null;
      const h = hexes[e.hexIds[0]];
      const midX = (e.p1.x + e.p2.x) / 2, midY = (e.p1.y + e.p2.y) / 2;
      const dirX = midX - h.x, dirY = midY - h.y;
      const len = Math.hypot(dirX, dirY) || 1;
      ports.push({
        type: pSpec.type,
        x: midX, y: midY,
        outX: dirX / len, outY: dirY / len,
        hexIds: [h.id],
        p1: e.p1, p2: e.p2,
        badgeDist: 34,
        framePieceId: piece.id,
        isOfficial: !shufflePieces
      });
    }
    cursor += slotLen;
  }

  ports._relaxLevel = 0;
  ports._isOfficialLayout = !shufflePieces;
  ports._isPrintedFrame = true;
  ports._framePieceOrder = chosenPieces.map(p => p.id);
  return ports;
}

export function assignOfficialPorts(hexes, resourceAssignment, officialPortsDef, portCounts, rng = Math.random, opts = {}) {
  if (!Array.isArray(officialPortsDef) || officialPortsDef.length === 0) return null;
  const allLandHexes = hexes.filter(h => resourceAssignment[h.id] && resourceAssignment[h.id] !== 'water');
  const boundaryLoops = buildBoundaryLoops(allLandHexes);
  const edgeKey = (p1, p2) => {
    const k1 = roundPt(p1), k2 = roundPt(p2);
    return k1 < k2 ? k1 + '|' + k2 : k2 + '|' + k1;
  };
  const coastalEdgeKeys = new Set();
  boundaryLoops.forEach(loop => loop.forEach(e => coastalEdgeKeys.add(edgeKey(e.p1, e.p2))));

  const hexByRc = new Map();
  hexes.forEach(h => { if (h._rc) hexByRc.set(`${h._rc[0]},${h._rc[1]}`, h); });

  const hasAllFixedTypes = officialPortsDef.every(p => !!p.type);
  let pool = poolFromCounts(portCounts);
  if (opts.randomPorts !== false) pool = shuffle(pool, rng);

  const ports = [];
  for (let i = 0; i < officialPortsDef.length; i++) {
    const spec = officialPortsDef[i];
    const h = hexByRc.get(`${spec.r},${spec.c}`);
    if (!h || !resourceAssignment[h.id] || resourceAssignment[h.id] === 'water') return null;
    const ei = PORT_DIR_TO_EDGE[spec.dir];
    if (ei === undefined) return null;
    const corners = hexCorners(h);
    const p1 = corners[ei], p2 = corners[(ei + 1) % 6];
    if (!coastalEdgeKeys.has(edgeKey(p1, p2))) return null;

    const midX = (p1.x + p2.x) / 2, midY = (p1.y + p2.y) / 2;
    const dirX = midX - h.x, dirY = midY - h.y;
    const len = Math.hypot(dirX, dirY) || 1;
    const type = (opts.randomPorts === false && hasAllFixedTypes)
      ? spec.type
      : (pool[i] || spec.type || 'generic');

    ports.push({
      type,
      x: midX, y: midY,
      outX: dirX / len, outY: dirY / len,
      hexIds: [h.id],
      p1, p2,
      badgeDist: 34,
      isOfficial: true
    });
  }

  // Ajuste visual suave cuando 2 puertos oficiales comparten el mismo hex de mar (p. ej. Oceanía 3j)
  for (let i = 0; i < ports.length; i++) {
    for (let j = i + 1; j < ports.length; j++) {
      const a = ports[i], b = ports[j];
      const ax = a.x + a.outX * a.badgeDist, ay = a.y + a.outY * a.badgeDist;
      const bx = b.x + b.outX * b.badgeDist, by = b.y + b.outY * b.badgeDist;
      if (Math.hypot(ax - bx, ay - by) < 35) {
        a.badgeDist = 24;
        b.badgeDist = 24;
      }
    }
  }
  ports._relaxLevel = 0;
  ports._isOfficialLayout = true;
  return ports;
}

export function assignPorts(hexes, resourceAssignment, portCounts, allowedHexIds, rng = Math.random, opts = {}) {
  const blockedEdgeKeys = opts.blockedEdgeKeys || new Set();
  const blockedVertexKeys = opts.blockedVertexKeys || new Set();
  const blockedBadges = opts.blockedBadges || [];
  const portPattern = opts.portPattern || null;
  const isRandomMode = opts.portPlacementMode === 'random';

  const allLandHexes = hexes.filter(h => resourceAssignment[h.id] && resourceAssignment[h.id] !== 'water');
  const allowed = allowedHexIds ? new Set(allowedHexIds) : new Set(allLandHexes.map(h => h.id));
  const totalPorts = Object.values(portCounts).reduce((a, b) => a + b, 0);
  if (totalPorts <= 0) return [];

  const edgeKey = e => {
    const k1 = roundPt(e.p1), k2 = roundPt(e.p2);
    return k1 < k2 ? k1 + '|' + k2 : k2 + '|' + k1;
  };

  // Construir el contorno usando TODA la tierra/desierto/niebla (no solo `allowed`),
  // así jamás se colocan puertos en aristas internas colindantes con desiertos u otras regiones.
  const boundaryLoops = buildBoundaryLoops(allLandHexes);
  const edgeValid = e => {
    if (!allowed.has(e.hexIds[0])) return false;
    const mx = (e.p1.x + e.p2.x) / 2;
    const my = (e.p1.y + e.p2.y) / 2;
    const h = hexes[e.hexIds[0]];
    const dirX = mx - h.x, dirY = my - h.y;
    const len = Math.hypot(dirX, dirY) || 1;
    const drawX = mx + (dirX / len) * 34;
    const drawY = my + (dirY / len) * 34;
    return !allLandHexes.some(lh => Math.hypot(lh.x - drawX, lh.y - drawY) < 42);
  };

  // Construye un array plano de aristas válidas preservando metadatos de bucle/marco exterior
  const loopGroups = boundaryLoops
    .map((loop, loopId) => {
      const valid = [];
      loop.forEach((e, idxInLoop) => {
        if (!edgeValid(e)) return;
        valid.push({
          edge: e,
          loopId,
          idxInLoop,
          loopLen: loop.length,
          outerFrame: isOuterFrameEdge(e, hexes, resourceAssignment)
        });
      });
      return { loopId, loopLen: loop.length, valid };
    })
    .filter(g => g.valid.length > 0);

  const flatEntries = loopGroups.flatMap(g => g.valid);
  const n = flatEntries.length;
  if (n === 0) return [];

  let pool = poolFromCounts(portCounts);
  if (opts.randomPorts !== false) pool = shuffle(pool, rng);

  function canUseEdge(edge, relaxLevel, ports, usedVertices, usedWaterHexIds) {
    const kv1 = roundPt(edge.p1), kv2 = roundPt(edge.p2);
    if (usedVertices.has(kv1) || usedVertices.has(kv2)) return false;
    if (blockedVertexKeys.has(kv1) || blockedVertexKeys.has(kv2)) return false;
    if (blockedEdgeKeys.has(edgeKey(edge))) return false;

    const mx = (edge.p1.x + edge.p2.x) / 2;
    const my = (edge.p1.y + edge.p2.y) / 2;
    const h = hexes[edge.hexIds[0]];
    const dirX = mx - h.x, dirY = my - h.y;
    const len = Math.hypot(dirX, dirY) || 1;
    const drawX = mx + (dirX / len) * 34;
    const drawY = my + (dirY / len) * 34;

    if (blockedBadges.length && blockedBadges.some(bb => Math.hypot(bb.x - drawX, bb.y - drawY) < 34)) return false;

    if (relaxLevel < 3) {
      const threshold = relaxLevel >= 2 ? 30 : 38;
      const tooClose = ports.some(p => {
        const pd = typeof p.badgeDist === 'number' ? p.badgeDist : 34;
        const pdx = p.x + p.outX * pd;
        const pdy = p.y + p.outY * pd;
        return Math.hypot(pdx - drawX, pdy - drawY) < threshold;
      });
      if (tooClose) return false;
    }

    if (relaxLevel < 1) {
      const targetWater = findTargetWaterHex(edge, hexes, resourceAssignment);
      if (targetWater && usedWaterHexIds.has(targetWater.id)) return false;
    }
    return true;
  }

  function pushPortFromEdge(edge, type, ports, usedVertices, usedWaterHexIds) {
    const midX = (edge.p1.x + edge.p2.x) / 2, midY = (edge.p1.y + edge.p2.y) / 2;
    const h = hexes[edge.hexIds[0]];
    const dirX = midX - h.x, dirY = midY - h.y;
    const len = Math.sqrt(dirX * dirX + dirY * dirY) || 1;
    usedVertices.add(roundPt(edge.p1));
    usedVertices.add(roundPt(edge.p2));
    const targetWater = findTargetWaterHex(edge, hexes, resourceAssignment);
    if (targetWater) usedWaterHexIds.add(targetWater.id);
    ports.push({
      type,
      x: midX, y: midY,
      outX: dirX / len, outY: dirY / len,
      hexIds: edge.hexIds,
      p1: edge.p1, p2: edge.p2,
      badgeDist: 34
    });
  }

  function resolveTightPortBadges(portsList) {
    for (let i = 0; i < portsList.length; i++) {
      for (let j = i + 1; j < portsList.length; j++) {
        const a = portsList[i], b = portsList[j];
        const ad = typeof a.badgeDist === 'number' ? a.badgeDist : 34;
        const bd = typeof b.badgeDist === 'number' ? b.badgeDist : 34;
        const ax = a.x + a.outX * ad, ay = a.y + a.outY * ad;
        const bx = b.x + b.outX * bd, by = b.y + b.outY * bd;
        if (Math.hypot(ax - bx, ay - by) < 35) {
          a.badgeDist = 24;
          b.badgeDist = 24;
        }
      }
    }
    return portsList;
  }

  // ---- MODO ALEATORIO CON PATRONES OFICIALES (Navegantes: per_island / outer_frame / perimeter) ----
  if (portPattern && (isRandomMode || portPattern.style === 'any_coast' || !opts._hasOfficialPorts)) {
    const usePerIsland = portPattern.style === 'per_island' && loopGroups.length > 1;
    const preferOuter = portPattern.style === 'outer_frame' || !!portPattern.preferOuterFrame;
    const minGap = Math.max(1, portPattern.minGap || 1);

    function tryPatternedAttempt(attemptRng) {
      const ports = [];
      const usedVertices = new Set();
      const usedWaterHexIds = new Set();
      let maxRelaxLevel = 0;
      let poolIdx = 0;

      // Helper para colocar `quota` puertos en una lista ordenada de entradas de costa
      function placeInEntries(entries, quota) {
        if (entries.length === 0 || quota <= 0) return 0;
        const outerEntries = preferOuter ? entries.filter(en => en.outerFrame) : [];
        const preferredList = (preferOuter && outerEntries.length >= quota) ? outerEntries : entries;
        const m = preferredList.length;
        const startOffset = Math.floor(attemptRng() * m);
        const dirSign = attemptRng() < 0.5 ? 1 : -1;
        const step = m / quota;
        let placed = 0;

        const pickFromList = (list, targetCenter, maxRel) => {
          const lm = list.length;
          const jitter = lm > 3 ? (Math.floor(attemptRng() * 3) - 1) : 0;
          const start = ((targetCenter + jitter) % lm + lm) % lm;
          for (let lvl = 0; lvl <= maxRel; lvl++) {
            for (let off = 0; off < lm; off++) {
              const delta = off === 0 ? 0 : ((off % 2 === 1 ? 1 : -1) * Math.ceil(off / 2));
              const idx = ((start + delta * dirSign) % lm + lm) % lm;
              const cand = list[idx].edge;
              if (canUseEdge(cand, lvl, ports, usedVertices, usedWaterHexIds)) {
                return { edge: cand, relax: lvl };
              }
            }
          }
          return null;
        };

        for (let i = 0; i < quota && poolIdx < pool.length; i++) {
          const baseIdx = Math.round(startOffset + i * step * dirSign);
          // Primero intenta en las aristas preferidas (p. ej. marco exterior) con relajación baja
          let found = pickFromList(preferredList, baseIdx, preferOuter && preferredList !== entries ? 1 : 3);
          // Respaldo a toda la costa del bucle si el marco exterior no alcanzó
          if (!found && preferredList !== entries) {
            const fallbackBase = Math.floor(attemptRng() * entries.length);
            found = pickFromList(entries, fallbackBase, 3);
          }
          if (!found) continue;
          pushPortFromEdge(found.edge, pool[poolIdx++], ports, usedVertices, usedWaterHexIds);
          if (found.relax > maxRelaxLevel) maxRelaxLevel = found.relax;
          placed++;
        }
        return placed;
      }

      if (usePerIsland) {
        // Calcular cuotas proporcionales por isla garantizando >= minPerIsland (como Las 4/6 Islas, Oceanía, Telas, Pueblo Perdido)
        const groups = shuffle(loopGroups, attemptRng);
        const capacities = groups.map(g => Math.max(1, Math.floor(g.valid.length / (minGap + 1)) + 1));
        const quotas = groups.map((g, gi) => Math.min(capacities[gi], portPattern.minPerIsland || 1));
        let assigned = quotas.reduce((a, b) => a + b, 0);

        // Si las cuotas mínimas exceden totalPorts, reducir de islas con menor perímetro
        while (assigned > totalPorts) {
          let bestIdx = -1, minLen = Infinity;
          for (let i = 0; i < groups.length; i++) {
            if (quotas[i] > 0 && groups[i].valid.length < minLen) {
              minLen = groups[i].valid.length; bestIdx = i;
            }
          }
          if (bestIdx === -1) break;
          quotas[bestIdx]--; assigned--;
        }

        // Repartir puertos restantes proporcionalmente a (perímetro / cuota actual) con ligera variación aleatoria
        while (assigned < totalPorts) {
          let bestIdx = -1, bestScore = -1;
          for (let i = 0; i < groups.length; i++) {
            if (quotas[i] >= capacities[i]) continue;
            const effLen = preferOuter
              ? (groups[i].valid.filter(v => v.outerFrame).length || groups[i].valid.length * 0.5)
              : groups[i].valid.length;
            const score = (effLen / (quotas[i] + 1)) * (0.85 + attemptRng() * 0.3);
            if (score > bestScore) { bestScore = score; bestIdx = i; }
          }
          if (bestIdx === -1) break;
          quotas[bestIdx]++; assigned++;
        }

        let deficit = 0;
        for (let i = 0; i < groups.length; i++) {
          const got = placeInEntries(groups[i].valid, quotas[i]);
          deficit += (quotas[i] - got);
        }
        // Si alguna isla quedó con déficit (por caladeros), rellenar en cualquier costa libre
        if (deficit > 0 && poolIdx < pool.length) {
          placeInEntries(flatEntries, deficit);
        }
      } else {
        placeInEntries(flatEntries, totalPorts);
      }

      ports._relaxLevel = maxRelaxLevel;
      return ports;
    }

    let bestPorts = [];
    let bestRelax = Infinity;
    for (let t = 0; t < 12; t++) {
      const candidate = tryPatternedAttempt(rng);
      const candRelax = candidate._relaxLevel || 0;
      if (candidate.length > bestPorts.length ||
          (candidate.length === bestPorts.length && candRelax < bestRelax)) {
        bestPorts = candidate;
        bestRelax = candRelax;
      }
      if (bestPorts.length === totalPorts && bestRelax === 0) break;
    }
    bestPorts._relaxLevel = bestRelax === Infinity ? 0 : bestRelax;
    return resolveTightPortBadges(bestPorts);
  }

  // ---- MODO ESTÁNDAR (Juego base, M&B, y respaldo general) ----
  const flat = flatEntries.map(en => en.edge);
  const step = n / totalPorts;

  function findEdgeForPort(baseIdx, relaxLevel, ports, usedVertices, usedWaterHexIds) {
    for (let offset = 0; offset < n; offset++) {
      const testIdx = (baseIdx + offset) % n;
      const edge = flat[testIdx];
      if (canUseEdge(edge, relaxLevel, ports, usedVertices, usedWaterHexIds)) return testIdx;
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

      if (bestIdx === null) {
        for (let lvl = 1; lvl <= 3 && bestIdx === null; lvl++) {
          bestIdx = findEdgeForPort(baseIdx, lvl, ports, usedVertices, usedWaterHexIds);
          if (bestIdx !== null) usedRelax = lvl;
        }
      }

      if (bestIdx === null) continue;
      pushPortFromEdge(flat[bestIdx], pool[poolIdx++], ports, usedVertices, usedWaterHexIds);
      if (usedRelax > maxRelaxLevel) maxRelaxLevel = usedRelax;
    }
    ports._relaxLevel = maxRelaxLevel;
    return ports;
  }

  let bestPorts = [];
  let bestRelax = Infinity;
  const baseRot = isRandomMode ? Math.floor(rng() * n) : 0;
  const rotations = [0, 1, 2, 3, 5, 7, 11].map(r => (baseRot + r) % n);
  for (const rot of rotations) {
    const candidatePorts = tryAssignPorts(rot);
    const candRelax = candidatePorts._relaxLevel || 0;
    if (candidatePorts.length > bestPorts.length ||
        (candidatePorts.length === bestPorts.length && candRelax < bestRelax)) {
      bestPorts = candidatePorts;
      bestRelax = candRelax;
    }
    if (bestPorts.length === totalPorts && bestRelax === 0) break;
  }
  bestPorts._relaxLevel = bestRelax === Infinity ? 0 : bestRelax;
  return resolveTightPortBadges(bestPorts);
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
// Físicamente, cada loseta de caladero tiene forma de "V" (chevron) que encaja
// ÚNICAMENTE en una muesca costera entre 2 hexágonos adyacentes (nunca en puntas de 1 hex).
export function assignFisheries(hexes, resourceAssignment, playerCount, rng, ports = [], allowedHexIds = null, opts = {}) {
  const allowed = allowedHexIds ? new Set(allowedHexIds) : null;
  const allLandHexes = hexes.filter(h => resourceAssignment[h.id] && resourceAssignment[h.id] !== 'water');
  const boundaryLoops = buildBoundaryLoops(allLandHexes);

  const edgeKey = e => {
    const k1 = roundPt(e.p1), k2 = roundPt(e.p2);
    return k1 < k2 ? k1 + '|' + k2 : k2 + '|' + k1;
  };
  const portEdgeKeys = new Set(ports.map(p => edgeKey(p)));
  const portBadges = ports.map(p => {
    const pd = typeof p.badgeDist === 'number' ? p.badgeDist : 34;
    return { x: p.x + p.outX * pd, y: p.y + p.outY * pd };
  });
  const FISH_DIST = 44; // distancia desde el vértice interior V hacia el mar (~19 px fuera de la línea outerP1-outerP2)

  const primaryValleys = [];
  const fallbackValleys = [];

  boundaryLoops.forEach((loop, loopId) => {
    const n = loop.length;
    for (let i = 0; i < n; i++) {
      const e1 = loop[(i - 1 + n) % n];
      const e2 = loop[i];
      if (!e1.hexIds.length || !e2.hexIds.length) continue;
      // Regla física estricta: debe abarcar 2 hexágonos distintos formando una "V"
      if (e1.hexIds[0] === e2.hexIds[0]) continue;

      // Vértice interior compartido V y extremos exteriores outerP1/outerP2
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
      if (nLen < 0.2) continue;
      const outX = nx / nLen, outY = ny / nLen;

      // Confirmar que V es efectivamente el fondo de una muesca en "V" (hacia adentro respecto a outerP1-outerP2)
      const midOutX = (outerP1.x + outerP2.x) / 2, midOutY = (outerP1.y + outerP2.y) / 2;
      if ((outX * (V.x - midOutX) + outY * (V.y - midOutY)) >= -5) continue;

      const fx = V.x + outX * FISH_DIST, fy = V.y + outY * FISH_DIST;

      // Rechazar si la ficha del caladero se solapa con cualquier hexágono de tierra/desierto/niebla
      if (allLandHexes.some(lh => Math.hypot(lh.x - fx, lh.y - fy) < 41)) continue;

      // Rechazar si comparte arista, vértice interior V o espacio visual con algún puerto existente
      // (compartir un vértice exterior outerP1/outerP2 con un puerto SÍ es legal, como en el marco oficial)
      if (portEdgeKeys.has(edgeKey(e1)) || portEdgeKeys.has(edgeKey(e2))) continue;
      if (ports.some(p => Math.hypot(p.p1.x - V.x, p.p1.y - V.y) < 2 || Math.hypot(p.p2.x - V.x, p.p2.y - V.y) < 2)) continue;
      if (portBadges.some(pb => Math.hypot(pb.x - fx, pb.y - fy) < 34)) continue;

      const spot = {
        e1, e2, V, outerP1, outerP2, outX, outY, fx, fy,
        ek1: edgeKey(e1), ek2: edgeKey(e2),
        vKeys: [roundPt(outerP1), roundPt(V), roundPt(outerP2)],
        hId1: e1.hexIds[0],
        hId2: e2.hexIds[0],
        loopId
      };
      const inAllowed = !allowed || (allowed.has(e1.hexIds[0]) && allowed.has(e2.hexIds[0]));
      if (inAllowed) primaryValleys.push(spot);
      else fallbackValleys.push(spot);
    }
  });

  if (primaryValleys.length === 0 && fallbackValleys.length === 0) return [];

  const is6p = playerCount === '6';
  const fisheryTokens = is6p ? [4, 5, 6, 8, 9, 10, 5, 9] : [4, 5, 6, 8, 9, 10];
  const targetCount = fisheryTokens.length;
  const shuffledTokens = shuffle(fisheryTokens, rng);

  const fisheries = [];
  const usedEdges = new Set();
  const usedInnerVertices = new Set();
  const usedVertices = new Set();

  function canPlaceSpot(spot, minBadgeDist, allowSharedOuterVertex = false) {
    if (usedEdges.has(spot.ek1) || usedEdges.has(spot.ek2)) return false;
    if (usedInnerVertices.has(spot.vKeys[1])) return false;
    if (!allowSharedOuterVertex && spot.vKeys.some(vk => usedVertices.has(vk))) return false;
    return !fisheries.some(f => Math.hypot(f.fx - spot.fx, f.fy - spot.fy) < minBadgeDist);
  }

  function addFishery(spot) {
    usedEdges.add(spot.ek1);
    usedEdges.add(spot.ek2);
    usedInnerVertices.add(spot.vKeys[1]);
    spot.vKeys.forEach(vk => usedVertices.add(vk));
    fisheries.push({
      num: shuffledTokens[fisheries.length],
      x: spot.V.x, y: spot.V.y,
      outX: spot.outX, outY: spot.outY,
      fx: spot.fx, fy: spot.fy,
      p1: spot.outerP1, p2: spot.outerP2, v: spot.V,
      hexIds: [spot.hId1, spot.hId2],
      e1: spot.e1, e2: spot.e2
    });
  }

  function estimateMaxFit(pool, minBadgeDist) {
    const tmpEdges = new Set();
    const tmpVerts = new Set();
    const tmpPts = [];
    let count = 0;
    for (const s of pool) {
      if (tmpEdges.has(s.ek1) || tmpEdges.has(s.ek2)) continue;
      if (s.vKeys.some(vk => tmpVerts.has(vk))) continue;
      if (tmpPts.some(p => Math.hypot(p.x - s.fx, p.y - s.fy) < minBadgeDist)) continue;
      tmpEdges.add(s.ek1); tmpEdges.add(s.ek2);
      s.vKeys.forEach(vk => tmpVerts.add(vk));
      tmpPts.push({ x: s.fx, y: s.fy });
      count++;
    }
    return count;
  }

  function placeFromPool(pool, minBadgeDist, maxToPlace = Infinity, randomShuffle = false, allowSharedOuterVertex = false) {
    if (pool.length === 0 || fisheries.length >= targetCount || maxToPlace <= 0) return;
    const goal = Math.min(targetCount - fisheries.length, maxToPlace);
    let placed = 0;

    if (randomShuffle) {
      // Para áreas remotas / islotes dispersos: mezcla por isla/bucle y baraja candidatos
      // para maximizar la variedad de qué áreas remotas reciben caladeros en cada semilla
      const byLoop = new Map();
      pool.forEach(sp => {
        if (!byLoop.has(sp.loopId)) byLoop.set(sp.loopId, []);
        byLoop.get(sp.loopId).push(sp);
      });
      const loopBuckets = shuffle([...byLoop.values()].map(arr => shuffle(arr, rng)), rng);
      // Rondas round-robin entre islotes remotos para repartir variadamente
      let progressed = true;
      while (placed < goal && fisheries.length < targetCount && progressed) {
        progressed = false;
        for (const bucket of loopBuckets) {
          if (placed >= goal || fisheries.length >= targetCount) break;
          while (bucket.length > 0) {
            const spot = bucket.pop();
            if (!canPlaceSpot(spot, minBadgeDist, allowSharedOuterVertex)) continue;
            addFishery(spot);
            placed++;
            progressed = true;
            break;
          }
        }
      }
      return;
    }

    const m = pool.length;
    const startOffset = Math.floor(rng() * m);
    const dirSign = rng() < 0.5 ? 1 : -1;
    const step = m / goal;
    for (let i = 0; i < goal && fisheries.length < targetCount; i++) {
      const jitter = m > 3 ? (Math.floor(rng() * 3) - 1) : 0;
      const baseIdx = ((Math.round(startOffset + i * step * dirSign) + jitter) % m + m) % m;
      for (let offset = 0; offset < m; offset++) {
        const delta = offset === 0 ? 0 : ((offset % 2 === 1 ? 1 : -1) * Math.ceil(offset / 2));
        const idx = ((baseIdx + delta * dirSign) % m + m) % m;
        const spot = pool[idx];
        if (!canPlaceSpot(spot, minBadgeDist, allowSharedOuterVertex)) continue;
        addFishery(spot);
        placed++;
        break;
      }
    }
  }

  // En escenarios con áreas remotas (como A Través del Desierto), variar cuántas y cuáles
  // muescas remotas reciben caladeros en cada semilla en lugar de dejarlas siempre fijas.
  if (opts.varyRemoteFisheries && fallbackValleys.length > 0) {
    const maxRemoteFit = estimateMaxFit(shuffle(fallbackValleys, rng), 38);
    const maxPrimaryFit = estimateMaxFit(primaryValleys, 38);
    const minRemotes = Math.max(0, targetCount - maxPrimaryFit);
    const upperRemotes = Math.min(maxRemoteFit, Math.max(minRemotes, targetCount - Math.min(2, maxPrimaryFit)));
    const remoteQuota = upperRemotes > minRemotes
      ? minRemotes + Math.floor(rng() * (upperRemotes - minRemotes + 1))
      : upperRemotes;

    if (remoteQuota > 0) {
      placeFromPool(fallbackValleys, 38, remoteQuota, true);
    }
    placeFromPool(primaryValleys, 38, targetCount - fisheries.length, false);
    if (fisheries.length < targetCount) placeFromPool(fallbackValleys, 38, targetCount - fisheries.length, true);
    if (fisheries.length < targetCount) placeFromPool(primaryValleys, 30, targetCount - fisheries.length, false);
    if (fisheries.length < targetCount) placeFromPool(fallbackValleys, 30, targetCount - fisheries.length, true);
    return fisheries;
  }

  placeFromPool(primaryValleys, 38, targetCount, false);
  if (fisheries.length < targetCount) placeFromPool(fallbackValleys, 38, targetCount - fisheries.length, true);
  if (fisheries.length < targetCount) placeFromPool(primaryValleys, 38, targetCount - fisheries.length, false, true);
  if (fisheries.length < targetCount) placeFromPool(primaryValleys, 30, targetCount - fisheries.length, false, true);
  if (fisheries.length < targetCount) placeFromPool(fallbackValleys, 30, targetCount - fisheries.length, true, true);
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

    // 2. Coordinación de Puertos (Oficiales vs Aleatorios con Patrones) + Caladeros de pesca ("V" de 2 hexágonos)
    const portAllowedIds = template.portRegions ? template.portRegions.flatMap(r => regionHexIds[r]) : null;
    const fisheryAllowedIds = template.fisheryRegions
      ? template.fisheryRegions.flatMap(r => regionHexIds[r])
      : (template.portRegions ? template.portRegions.flatMap(r => regionHexIds[r]) : null);
    const expectedPorts = Object.values(template.ports || {}).reduce((a, c) => a + c, 0);
    const wantFisheries = (fishermenMode === 'full' || fishermenMode === 'fisheries_only');

    const officialPortsDef = (selectedVariant && selectedVariant.officialPorts) || template.officialPorts || null;
    const portPlacementMode = opts.portPlacementMode || 'official';
    const wantOfficialPorts = portPlacementMode === 'official' && !!officialPortsDef;
    const portOpts = {
      ...opts,
      portPlacementMode,
      portPattern: template.portPattern || null,
      _hasOfficialPorts: !!officialPortsDef
    };
    const fisheryOpts = {
      varyRemoteFisheries: template.family === 'desierto' || !!(template.seafarers && template.portRegions && template.portRegions.includes('main'))
    };

    let ports = [];
    let fisheries = [];

    if (template.framePortLayout) {
      const framePorts = assignPrintedFramePorts(hexes, best.resourceAssignment, template.framePortLayout, rng, portOpts);
      if (framePorts && framePorts.length === expectedPorts) {
        ports = framePorts;
        if (wantFisheries) {
          fisheries = assignFisheries(hexes, best.resourceAssignment, template.playerCount, rng, ports, fisheryAllowedIds, fisheryOpts);
        }
      }
    } else if (wantOfficialPorts) {
      const offPorts = assignOfficialPorts(hexes, best.resourceAssignment, officialPortsDef, template.ports, rng, portOpts);
      if (offPorts && offPorts.length === expectedPorts) {
        ports = offPorts;
        if (wantFisheries) {
          fisheries = assignFisheries(hexes, best.resourceAssignment, template.playerCount, rng, ports, fisheryAllowedIds, fisheryOpts);
        }
      }
    }

    if (ports.length === 0 && expectedPorts > 0) {
      if (!wantFisheries) {
        ports = assignPorts(hexes, best.resourceAssignment, template.ports, portAllowedIds, rng, portOpts);
      } else {
        const edgeKeyFn = e => {
          const k1 = roundPt(e.p1), k2 = roundPt(e.p2);
          return k1 < k2 ? k1 + '|' + k2 : k2 + '|' + k1;
        };
        // Estrategia 1 (reglamento oficial): reservar primero las muescas "V" de caladeros y colocar todos los puertos alrededor
        const f1 = assignFisheries(hexes, best.resourceAssignment, template.playerCount, rng, [], fisheryAllowedIds, fisheryOpts);
        const blockedEdges = new Set();
        const blockedVertices = new Set();
        const blockedBadges = [];
        f1.forEach(f => {
          if (f.e1) blockedEdges.add(edgeKeyFn(f.e1));
          if (f.e2) blockedEdges.add(edgeKeyFn(f.e2));
          if (f.v) blockedVertices.add(roundPt(f.v));
          if (typeof f.fx === 'number') blockedBadges.push({ x: f.fx, y: f.fy });
        });
        const p1 = assignPorts(hexes, best.resourceAssignment, template.ports, portAllowedIds, rng, {
          ...portOpts, blockedEdgeKeys: blockedEdges, blockedVertexKeys: blockedVertices, blockedBadges
        });

        if (p1.length === expectedPorts) {
          ports = p1;
          fisheries = f1;
        } else {
          // Estrategia 2 (costas muy ajustadas como desierto6): puertos obligatorios primero y caladeros "V" en los huecos libres
          const p2 = assignPorts(hexes, best.resourceAssignment, template.ports, portAllowedIds, rng, portOpts);
          const f2 = assignFisheries(hexes, best.resourceAssignment, template.playerCount, rng, p2, fisheryAllowedIds, fisheryOpts);
          ports = p2;
          fisheries = f2;
        }
      }
    } else if (expectedPorts === 0 && wantFisheries) {
      fisheries = assignFisheries(hexes, best.resourceAssignment, template.playerCount, rng, [], fisheryAllowedIds, fisheryOpts);
    }

    // 3. Verificación de déficit de puertos
    const portDeficit = Math.max(0, expectedPorts - ports.length);
    if (portDeficit > 0) {
      console.warn(`[generateBoard] ${template.id}: faltan ${portDeficit} de ${expectedPorts} puertos (colocados: ${ports.length}, semilla: ${currentSeed}).`);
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
