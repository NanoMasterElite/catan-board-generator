// ============================================================
// MOTOR CSP DE GENERACIÓN Y VALIDACIÓN DE TABLEROS
// ============================================================
import { NO_NUMBER_TYPES, isNoNumberHex, getExpRules, createPRNG, shuffle, poolFromCounts, poolFromSequence, generateRandomSeed } from '../config/constants.js';
import { buildHexes, axialToPixel, hexCorner, hexCorners, roundPt, edgeKey, edgeKeyOf, buildAdjacency, buildBoundaryLoops, buildTemplateHexes, detectDuplicateCells } from './geometry.js';
import { BOARD_TEMPLATES } from '../templates/index.js';
import { assignPrintedFramePorts, assignOfficialPorts, assignPorts } from './ports.js';
import { assignFisheries } from './fisheries.js';

// ---------- Utilidades de Fichas y Pips ----------
const PIP_MAP = { 2: 1, 3: 2, 4: 3, 5: 4, 6: 5, 8: 5, 9: 4, 10: 3, 11: 2, 12: 1 };
export function isDualToken(n, template = null) {
  if (typeof n === 'string' && n.includes('/')) return true;
  return !!(template && template.dualTwoTwelve && n === 12);
}
export function parseTokenNumbers(n, template = null) {
  if (typeof n === 'string' && n.includes('/')) return n.split('/').map(Number).filter(Number.isFinite);
  if (template && template.dualTwoTwelve && n === 12) return [2, 12];
  return typeof n === 'number' && Number.isFinite(n) ? [n] : [];
}
function tokenHasNum(n, target, template = null) {
  if (typeof n === 'number') {
    if (n === target) return true;
    return !!(template && template.dualTwoTwelve && n === 12 && target === 2);
  }
  if (typeof n === 'string' && n.includes('/')) return n.split('/').some(p => Number(p) === target);
  return false;
}
export function isRedNumber(n) {
  if (typeof n === 'number') return n === 6 || n === 8;
  if (typeof n === 'string' && n.includes('/')) return n.split('/').some(p => p === '6' || p === '8');
  return false;
}
export function pipCount(n) {
  if (typeof n === 'string' && n.includes('/')) {
    return n.split('/').reduce((s, p) => s + (PIP_MAP[Number(p)] || 0), 0);
  }
  return PIP_MAP[n] || 0;
}
// Lago (2/3/11/12 = 1+2+2+1) y Lago 5-6j (4/10 = 3+3) producen en 6/36 tiradas
export function lakePipCount(res) {
  return (res === 'lake' || res === 'lake2') ? 6 : 0;
}
export function effectivePipCount(n, template) {
  if (template && template.dualTwoTwelve && n === 12) return 2;
  return pipCount(n);
}
export function formatNumberToken(n, template) {
  if (typeof n === 'string') return n;
  if (template && template.dualTwoTwelve && n === 12) return '2/12';
  return String(n);
}
export function getForeignIslandVp(boardId) {
  if (!boardId) return 2;
  const tpl = BOARD_TEMPLATES[boardId];
  if (!tpl) return 2;
  const famKey = tpl.baseSeafarersFamily || tpl.family;
  if (famKey === 'rumbo' || famKey === 'islas' || famKey === 'desierto') return 2;
  if (famKey === 'maravillas' || famKey === 'nuevomundo') return 1;
  if (famKey === 'oceania' || famKey === 'pueblo' || famKey === 'telas' || famKey === 'piratas') return 0;
  return 2;
}

function sortIdsByDegreeDeterministic(ids, adjacency, rng) {
  const randKey = new Map();
  for (let i = 0; i < ids.length; i++) randKey.set(ids[i], rng());
  ids.sort((a, b) => {
    const diff = adjacency[b].length - adjacency[a].length;
    if (diff !== 0) return diff;
    const rd = randKey.get(a) - randKey.get(b);
    return rd !== 0 ? rd : (a - b);
  });
}

// ---------- MRV Backtracking ----------
export function assignResourcesRegionOnce(hexIds, adjacency, resourceCounts, fixedHexes, opts, rng, stepBudget, priorAssignments) {
  const noSameAdjacent = opts.noSameAdjacent !== false;
  const deadlineMs = opts._deadlineMs || 0;
  const order = hexIds.filter(id => fixedHexes[id] === undefined);

  sortIdsByDegreeDeterministic(order, adjacency, rng);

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
    if (deadlineMs > 0 && (steps & 255) === 0 && performance.now() > deadlineMs) return 'DEADLINE';
    if (idx === order.length) return true;
    const hexId = order[idx];
    const neighborResources = new Set();
    const nbs = adjacency[hexId];
    for (let i = 0; i < nbs.length; i++) {
      const v = getRes(nbs[i]);
      if (v !== null) neighborResources.add(v);
    }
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
      if (result === 'BUDGET' || result === 'DEADLINE') return result;
    }
    return false;
  }
  const result = backtrack(0, counts);
  if (result === 'DEADLINE') return { _deadline: true };
  return result === true ? assignment : null;
}

export function assignResourcesRegion(hexIds, adjacency, resourceCounts, fixedHexes, opts = {}, rng = Math.random, priorAssignments = null) {
  const guideRegion = !!(opts._fishermenNeededLakes && ((resourceCounts && resourceCounts.desert) || 0) > 0 && opts._boardHasWater);
  const stepBudget = opts.stepBudget || 5000;
  const maxRestarts = guideRegion ? 50 : (opts.maxRestarts || 100);
  const deadlineMs = opts._deadlineMs || 0;
  for (let r = 0; r < maxRestarts; r++) {
    if (r > 0 && deadlineMs > 0 && performance.now() > deadlineMs) break;
    const iterBudget = opts.stepBudget
      ? stepBudget
      : (r < 12 ? 400 : (r < 30 ? 1200 : stepBudget));
    const result = assignResourcesRegionOnce(hexIds, adjacency, resourceCounts, fixedHexes, opts, rng, iterBudget, priorAssignments);
    if (result && result._deadline) break;
    if (result) return result;
  }
  if (guideRegion) return null;
  const fallbackDeadline = deadlineMs > 0 ? Math.max(deadlineMs, performance.now() + 80) : 0;
  const fallback = assignResourcesRegionOnce(hexIds, adjacency, resourceCounts, fixedHexes, { ...opts, noSameAdjacent: false, _deadlineMs: fallbackDeadline }, rng, stepBudget * 2, priorAssignments);
  if (fallback && fallback._deadline) return null;
  if (fallback) fallback._relaxed = true;
  return fallback;
}

function isSameResourceNumberFeasible(targetIds, resourceAssignment, numberCounts, priorUsed) {
  const needByRes = new Map();
  for (let i = 0; i < targetIds.length; i++) {
    const res = resourceAssignment[targetIds[i]];
    needByRes.set(res, (needByRes.get(res) || 0) + 1);
  }
  const tokens = Object.keys(numberCounts)
    .filter(k => numberCounts[k] > 0)
    .map(k => (k.includes('/') ? k : Number(k)));

  for (const [res, need] of needByRes.entries()) {
    let avail = 0;
    for (let i = 0; i < tokens.length; i++) {
      if (!priorUsed.has(`${res}:${tokens[i]}`)) avail++;
    }
    if (avail < need) return false;
  }
  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    const copies = numberCounts[tok];
    let availRes = 0;
    for (const res of needByRes.keys()) {
      if (!priorUsed.has(`${res}:${tok}`)) availRes++;
    }
    if (copies > availRes) return false;
  }
  return true;
}

function popcount32(x) {
  x = x - ((x >>> 1) & 0x55555555);
  x = (x & 0x33333333) + ((x >>> 2) & 0x33333333);
  return (((x + (x >>> 4)) & 0x0f0f0f0f) * 0x01010101) >>> 24;
}

export function assignNumbersRegionOnce(hexIds, adjacency, resourceAssignment, numberCounts, opts, rng, stepBudget, priorNumbers = null) {
  const noRedAdjacent = opts.noRedAdjacent !== false;
  const noSameNumberAdjacent = !!opts.noSameNumberAdjacent;
  const noSameResourceNumber = !!opts.noSameResourceNumber;
  const noTwoTwelveAdjacent = opts.noTwoTwelveAdjacent !== false;
  const deadlineMs = opts._deadlineMs || 0;
  const targetIds = hexIds.filter(id => !isNoNumberHex(resourceAssignment[id], id, opts._template));

  sortIdsByDegreeDeterministic(targetIds, adjacency, rng);

  const n = targetIds.length;
  const assignment = {};
  if (n === 0) return assignment;

  const allTokens = Object.keys(numberCounts)
    .filter(k => numberCounts[k] > 0)
    .map(k => (k.includes('/') ? k : Number(k)));
  const K = allTokens.length;
  const tokToIdx = new Map();
  const counts = new Int32Array(K);
  let availCountMask = 0;
  let redMask = 0, has2Mask = 0, has12Mask = 0;
  for (let t = 0; t < K; t++) {
    const num = allTokens[t];
    tokToIdx.set(num, t);
    counts[t] = numberCounts[num] || 0;
    if (counts[t] > 0) availCountMask |= (1 << t);
    if (isRedNumber(num)) redMask |= (1 << t);
    if (tokenHasNum(num, 2, opts._template)) has2Mask |= (1 << t);
    if (tokenHasNum(num, 12, opts._template)) has12Mask |= (1 << t);
  }

  // Mapear recursos presentes a índices enteros 0..R-1
  const resToIdx = new Map();
  const hexResIdx = new Int32Array(n);
  const idToLocal = new Map();
  for (let i = 0; i < n; i++) {
    const hexId = targetIds[i];
    idToLocal.set(hexId, i);
    const res = resourceAssignment[hexId];
    let rIdx = resToIdx.get(res);
    if (rIdx === undefined) { rIdx = resToIdx.size; resToIdx.set(res, rIdx); }
    hexResIdx[i] = rIdx;
  }
  const R = resToIdx.size;
  const remByRes = new Int32Array(R);
  const resStaticMask = new Int32Array(R);
  for (let i = 0; i < n; i++) remByRes[hexResIdx[i]]++;

  // Máscara de pares (recurso, token) ya usados por regiones previas
  const usedResMask = new Int32Array(R);
  if (noSameResourceNumber && priorNumbers) {
    for (let pid = 0; pid < priorNumbers.length; pid++) {
      const pn = priorNumbers[pid];
      if (pn !== undefined && pn !== null) {
        const rIdx = resToIdx.get(resourceAssignment[pid]);
        const tIdx = tokToIdx.get(pn);
        if (rIdx !== undefined && tIdx !== undefined) {
          usedResMask[rIdx] |= (1 << tIdx);
        }
      }
    }
  }

  // Precomputar vecinos locales y restricciones de vecinos ya colocados en regiones previas
  const localAdj = new Array(n);
  const staticMask = new Int32Array(n);
  for (let i = 0; i < n; i++) {
    const hexId = targetIds[i];
    const hexRes = resourceAssignment[hexId];
    const hasAdjDesert = opts._noRedAdjacentToDesert && adjacency[hexId].some(nb => resourceAssignment[nb] === 'desert');
    const forbidMid = !!(opts._forbidMidHexIds && opts._forbidMidHexIds.has(hexId));
    const nbs = adjacency[hexId];
    const lNbs = [];
    let priorBlocked = 0;
    for (let j = 0; j < nbs.length; j++) {
      const nbId = nbs[j];
      const li = idToLocal.get(nbId);
      if (li !== undefined) {
        lNbs.push(li);
      } else if (priorNumbers && priorNumbers[nbId] !== undefined && priorNumbers[nbId] !== null) {
        const pn = priorNumbers[nbId];
        if (noRedAdjacent && isRedNumber(pn)) priorBlocked |= redMask;
        if (noSameNumberAdjacent) {
          const pti = tokToIdx.get(pn);
          if (pti !== undefined) priorBlocked |= (1 << pti);
        }
        if (noTwoTwelveAdjacent) {
          if (tokenHasNum(pn, 2, opts._template)) priorBlocked |= has12Mask;
          if (tokenHasNum(pn, 12, opts._template)) priorBlocked |= has2Mask;
        }
      }
    }
    localAdj[i] = lNbs;

    let mask = 0;
    for (let t = 0; t < K; t++) {
      const num = allTokens[t];
      if (hexRes === 'gold' && isRedNumber(num) && !opts._allowRedOnGold) continue;
      if (opts._noLowOnWoodSheep && (hexRes === 'wood' || hexRes === 'sheep') && parseTokenNumbers(num).some(v => v === 2 || v === 3 || v === 11 || v === 12)) continue;
      if (forbidMid && parseTokenNumbers(num).some(v => v === 5 || v === 6 || v === 8 || v === 9)) continue;
      if (hasAdjDesert && isRedNumber(num)) continue;
      mask |= (1 << t);
    }
    mask &= ~priorBlocked;
    if (noSameResourceNumber) mask &= ~usedResMask[hexResIdx[i]];
    if (mask === 0) return null;
    staticMask[i] = mask;
    resStaticMask[hexResIdx[i]] |= mask;
  }

  let remRed = 0;
  for (let t = 0; t < K; t++) {
    if ((redMask & (1 << t)) !== 0) remRed += counts[t];
  }

  // Estado incremental de vecinos colocados dentro de esta región
  const placed = new Uint8Array(n);
  const nbRedCount = new Int32Array(n);
  const nb2Count = new Int32Array(n);
  const nb12Count = new Int32Array(n);
  const nbTokCount = noSameNumberAdjacent ? new Uint8Array(n * K) : null;
  const nbTokMask = noSameNumberAdjacent ? new Int32Array(n) : null;
  let steps = 0;

  // Pila plana preasignada de candidatos por profundidad (cero allocs en el árbol de backtracking)
  const candStack = new Int32Array(n * K);

  function backtrack(placedCount) {
    steps++;
    if (steps > stepBudget) return 'BUDGET';
    if (deadlineMs > 0 && (steps & 255) === 0 && performance.now() > deadlineMs) return 'DEADLINE';
    if (placedCount === n) return true;

    // MRV dinámico + forward checking + propagación unitaria rápida (O(1) por hexágono)
    let bestIdx = -1;
    let bestMask = 0;
    let bestLen = 999;
    let unionMask = 0;
    let redCap = 0;
    let fullScan = true;
    for (let i = 0; i < n; i++) {
      if (placed[i]) continue;
      let mask = staticMask[i] & availCountMask;
      if (noSameResourceNumber) mask &= ~usedResMask[hexResIdx[i]];
      if (noRedAdjacent && nbRedCount[i] > 0) mask &= ~redMask;
      if (noTwoTwelveAdjacent) {
        if (nb2Count[i] > 0) mask &= ~has12Mask;
        if (nb12Count[i] > 0) mask &= ~has2Mask;
      }
      if (noSameNumberAdjacent) mask &= ~nbTokMask[i];
      if (mask === 0) return false;
      if ((mask & (mask - 1)) === 0) {
        bestIdx = i;
        bestMask = mask;
        fullScan = false;
        break;
      }
      unionMask |= mask;
      if ((mask & redMask) !== 0) redCap++;
      const len = popcount32(mask);
      if (len < bestLen) {
        bestLen = len;
        bestIdx = i;
        bestMask = mask;
      }
    }
    if (fullScan) {
      if ((availCountMask & ~unionMask) !== 0) return false;
      if (remRed > 0 && redCap < remRed) return false;
    }

    // Extraer índices de candidatos en el tramo propio de candStack y barajar in-place si hay >1
    const base = placedCount * K;
    let cLen = 0;
    let m = bestMask;
    while (m !== 0) {
      const lsb = m & -m;
      candStack[base + (cLen++)] = 31 - Math.clz32(lsb);
      m ^= lsb;
    }
    if (cLen > 1) {
      for (let c = cLen - 1; c > 0; c--) {
        const j = Math.floor(rng() * (c + 1));
        const tmp = candStack[base + c];
        candStack[base + c] = candStack[base + j];
        candStack[base + j] = tmp;
      }
    }

    const rIdx = hexResIdx[bestIdx];
    const lNbs = localAdj[bestIdx];
    const lLen = lNbs.length;
    placed[bestIdx] = 1;
    remByRes[rIdx]--;

    for (let c = 0; c < cLen; c++) {
      const tIdx = candStack[base + c];
      const bit = 1 << tIdx;
      const isR = (redMask & bit) !== 0;
      const is2 = (has2Mask & bit) !== 0;
      const is12 = (has12Mask & bit) !== 0;

      counts[tIdx]--;
      if (counts[tIdx] === 0) availCountMask &= ~bit;
      if (isR) remRed--;
      if (noSameResourceNumber) usedResMask[rIdx] |= bit;
      if (noSameNumberAdjacent || isR || is2 || is12) {
        for (let j = 0; j < lLen; j++) {
          const nb = lNbs[j];
          if (isR) nbRedCount[nb]++;
          if (is2) nb2Count[nb]++;
          if (is12) nb12Count[nb]++;
          if (noSameNumberAdjacent && nbTokCount[nb * K + tIdx]++ === 0) nbTokMask[nb] |= bit;
        }
      }

      let prune = false;
      if (noSameResourceNumber) {
        if (remByRes[rIdx] > 0 && popcount32(availCountMask & resStaticMask[rIdx] & ~usedResMask[rIdx]) < remByRes[rIdx]) {
          prune = true;
        }
        if (!prune && counts[tIdx] > 0) {
          let availRes = 0;
          for (let rr = 0; rr < R; rr++) {
            if (remByRes[rr] > 0 && (resStaticMask[rr] & bit) !== 0 && (usedResMask[rr] & bit) === 0) availRes++;
          }
          if (availRes < counts[tIdx]) prune = true;
        }
      }

      let res = false;
      if (!prune) {
        res = backtrack(placedCount + 1);
        if (res === true) {
          assignment[targetIds[bestIdx]] = allTokens[tIdx];
          return true;
        }
      }

      if (noSameNumberAdjacent || isR || is2 || is12) {
        for (let j = 0; j < lLen; j++) {
          const nb = lNbs[j];
          if (isR) nbRedCount[nb]--;
          if (is2) nb2Count[nb]--;
          if (is12) nb12Count[nb]--;
          if (noSameNumberAdjacent && --nbTokCount[nb * K + tIdx] === 0) nbTokMask[nb] &= ~bit;
        }
      }
      if (noSameResourceNumber) usedResMask[rIdx] &= ~bit;
      if (isR) remRed++;
      if (counts[tIdx] === 0) availCountMask |= bit;
      counts[tIdx]++;

      if (res === 'BUDGET' || res === 'DEADLINE') {
        remByRes[rIdx]++;
        placed[bestIdx] = 0;
        return res;
      }
    }

    remByRes[rIdx]++;
    placed[bestIdx] = 0;
    return false;
  }

  const result = backtrack(0);
  if (result === 'DEADLINE') return { _deadline: true };
  return result === true ? assignment : null;
}

export function assignNumbersRegion(hexIds, adjacency, resourceAssignment, numberCounts, opts = {}, rng = Math.random, priorNumbers = null) {
  const stepBudget = opts.stepBudget || 5000, maxRestarts = opts.maxRestarts || 100;
  const deadlineMs = opts._deadlineMs || 0;

  let feasible = true;
  if (opts.noSameResourceNumber) {
    const targetIds = hexIds.filter(id => !isNoNumberHex(resourceAssignment[id], id, opts._template));
    const priorUsed = new Set();
    if (priorNumbers) {
      for (let pid = 0; pid < priorNumbers.length; pid++) {
        const pn = priorNumbers[pid];
        if (pn !== undefined && pn !== null) priorUsed.add(`${resourceAssignment[pid]}:${pn}`);
      }
    }
    feasible = isSameResourceNumberFeasible(targetIds, resourceAssignment, numberCounts, priorUsed);
  }

  if (feasible) {
    for (let r = 0; r < maxRestarts; r++) {
      if (r > 0 && deadlineMs > 0 && performance.now() > deadlineMs) break;
      const iterBudget = opts.stepBudget
        ? stepBudget
        : (r < 12 ? 400 : (r < 30 ? 1200 : stepBudget));
      const result = assignNumbersRegionOnce(hexIds, adjacency, resourceAssignment, numberCounts, opts, rng, iterBudget, priorNumbers);
      if (result && result._deadline) break;
      if (result) return result;
    }
  }
  const fallbackDeadline = deadlineMs > 0 ? Math.max(deadlineMs, performance.now() + 80) : 0;
  const fallback = assignNumbersRegionOnce(hexIds, adjacency, resourceAssignment, numberCounts, { ...opts, noSameNumberAdjacent: false, noSameResourceNumber: false, _deadlineMs: fallbackDeadline }, rng, stepBudget * 2, priorNumbers);
  if (fallback && fallback._deadline) return null;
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

const CORE_RESOURCE_ORDER = ['wood', 'brick', 'sheep', 'wheat', 'ore'];

export function computeResourcePipVariance(hexes, resourceAssignment, numberAssignment, template = null) {
  const sums = {}, cnts = {};
  for (let i = 0; i < hexes.length; i++) {
    const r = resourceAssignment[i], n = numberAssignment[i];
    if (r && n && !isNoNumberHex(r, i, template)) {
      sums[r] = (sums[r] || 0) + effectivePipCount(n, template);
      cnts[r] = (cnts[r] || 0) + 1;
    }
  }
  const avgs = Object.keys(sums).map(k => sums[k] / cnts[k]);
  if (avgs.length <= 1) return 0;
  const mean = avgs.reduce((acc, v) => acc + v, 0) / avgs.length;
  return avgs.reduce((acc, v) => acc + (v - mean) * (v - mean), 0) / avgs.length;
}

/**
 * Calcula métricas legibles de equilibrio para mostrar al jugador:
 * - Pips totales y promedio por recurso básico (madera, arcilla, oveja, trigo, mineral)
 * - Fairness Score 0–100 y grado ('optimal' | 'good' | 'uneven')
 * - Top 4 vértices de mayor producción (para resaltar en la capa P)
 */
export function computeBoardFairness(board) {
  if (!board || !Array.isArray(board.hexes)) {
    return { score: 0, grade: 'uneven', pipScore: 0, resourceVariance: 0, resourcePips: [], maxVertexPips: 0, topVertexKeys: [] };
  }
  const { hexes, resourceAssignment, numberAssignment, template } = board;
  const vertexMap = new Map();
  const vertexEntries = new Map();
  hexes.forEach(h => {
    const res = resourceAssignment[h.id];
    hexCorners(h).forEach(c => {
      const k = roundPt(c);
      if (!vertexMap.has(k)) vertexMap.set(k, []);
      vertexMap.get(k).push(h.id);
      if (res !== 'water') {
        if (!vertexEntries.has(k)) vertexEntries.set(k, { key: k, x: c.x, y: c.y, hexIds: [] });
        vertexEntries.get(k).hexIds.push(h.id);
      }
    });
  });

  const pipScore = pipBadness(vertexMap, numberAssignment, template);

  const sums = {}, cnts = {};
  for (let i = 0; i < hexes.length; i++) {
    const r = resourceAssignment[i], n = numberAssignment[i];
    if (r && n && !isNoNumberHex(r, i, template)) {
      sums[r] = (sums[r] || 0) + effectivePipCount(n, template);
      cnts[r] = (cnts[r] || 0) + 1;
    }
  }
  const presentCore = CORE_RESOURCE_ORDER.filter(r => cnts[r] > 0);
  const coreAvgs = presentCore.map(r => sums[r] / cnts[r]);
  const meanCoreAvg = coreAvgs.length ? coreAvgs.reduce((a, b) => a + b, 0) / coreAvgs.length : 0;
  const resourceVariance = coreAvgs.length > 1
    ? coreAvgs.reduce((acc, v) => acc + (v - meanCoreAvg) * (v - meanCoreAvg), 0) / coreAvgs.length
    : 0;

  const resourcePips = presentCore.map(id => {
    const totalPips = sums[id] || 0;
    const hexCount = cnts[id] || 0;
    const avgPips = hexCount ? totalPips / hexCount : 0;
    let status = 'ok';
    if (coreAvgs.length > 1) {
      if (avgPips < meanCoreAvg - 0.75 || (hexCount >= 2 && totalPips <= 4)) status = 'low';
      else if (avgPips > meanCoreAvg + 0.75) status = 'high';
    }
    return { id, totalPips, hexCount, avgPips, status };
  });

  // Mapear pips de caladeros costeros a sus 3 vértices (p1, v, p2) y contabilizar lagos
  const fisheryPipsByVertex = new Map();
  let lakeCount = 0;
  let fisheryCount = 0;
  let totalFishPips = 0;
  for (let i = 0; i < hexes.length; i++) {
    const lp = lakePipCount(resourceAssignment[i]);
    if (lp > 0) { lakeCount++; totalFishPips += lp; }
  }
  (board.fisheries || []).forEach(f => {
    const fp = pipCount(f.num);
    if (fp <= 0) return;
    fisheryCount++;
    totalFishPips += fp;
    [f.p1, f.v, f.p2].forEach(pt => {
      if (!pt) return;
      const k = roundPt(pt);
      fisheryPipsByVertex.set(k, (fisheryPipsByVertex.get(k) || 0) + fp);
    });
  });

  const rankedVertices = [];
  let maxVertexPips = 0;
  vertexEntries.forEach(v => {
    let sumPips = 0;
    const resSet = new Set();
    let numberedCount = 0;
    v.hexIds.forEach(id => {
      const n = numberAssignment[id];
      const r = resourceAssignment[id];
      const lp = lakePipCount(r);
      if (lp > 0) {
        sumPips += lp;
        numberedCount++;
        resSet.add('fish');
      } else if (n && !isNoNumberHex(r, id, template)) {
        sumPips += effectivePipCount(n, template);
        numberedCount++;
        if (r) resSet.add(r);
      }
    });
    const fp = fisheryPipsByVertex.get(v.key) || 0;
    if (fp > 0) {
      sumPips += fp;
      numberedCount++;
      resSet.add('fish');
    }
    if (sumPips > maxVertexPips) maxVertexPips = sumPips;
    if (sumPips > 0 && numberedCount >= 2) {
      rankedVertices.push({ key: v.key, sumPips, diversity: resSet.size, x: v.x, y: v.y });
    }
  });
  rankedVertices.sort((a, b) => (b.sumPips - a.sumPips) || (b.diversity - a.diversity) || (a.y - b.y) || (a.x - b.x));
  const topVertexKeys = rankedVertices.slice(0, 4).map(v => v.key);

  const violationsCount = (board.ruleViolations && Array.isArray(board.ruleViolations.violations))
    ? board.ruleViolations.violations.reduce((acc, v) => acc + (v.count || 1), 0)
    : 0;
  const rawScore = 100
    - Math.max(0, pipScore - 2.5) * 4.2
    - Math.sqrt(resourceVariance) * 18
    - violationsCount * 12;
  const score = Math.max(0, Math.min(100, Math.round(rawScore)));
  const grade = score >= 80 ? 'optimal' : (score >= 60 ? 'good' : 'uneven');

  return {
    score, grade, pipScore, resourceVariance, resourcePips,
    fishPips: { totalPips: totalFishPips, lakeCount, fisheryCount },
    maxVertexPips, topVertexKeys
  };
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
  if ((template && template.fixedNumbers) || opts.resourcePipBalance) {
    pipScore += computeResourcePipVariance(hexes, resourceAssignment, numberAssignment, template) * 10;
  }

  // 2. Validar reglas activas (adyacencias y restricciones de ficha/terreno)
  const buckets = {
    redAdjacent: { code: 'redAdjacent', label: '6 y 8 adyacentes', count: 0, hexSet: new Set() },
    sameResource: { code: 'sameResource', label: 'Recursos iguales juntos', count: 0, hexSet: new Set() },
    sameNumber: { code: 'sameNumber', label: 'Números iguales juntos', count: 0, hexSet: new Set() },
    twoTwelve: { code: 'twoTwelve', label: '2 y 12 adyacentes', count: 0, hexSet: new Set() },
    sameResourceNumber: { code: 'sameResourceNumber', label: 'Mismo n° en igual recurso', count: 0, hexSet: new Set() },
    redOnGold: { code: 'redOnGold', label: '6/8 en Río Aurífero', count: 0, hexSet: new Set() },
    vertexPipCap: { code: 'vertexPipCap', label: 'Vértice > 12 pips', count: 0, hexSet: new Set() },
    matchingPort: { code: 'matchingPort', label: 'Puerto 2:1 junto a su recurso', count: 0, hexSet: new Set() },
    fisherySameNum: { code: 'fisherySameNum', label: 'Caladero con igual n° adyacente', count: 0, hexSet: new Set() }
  };

  const allowRedGoldHexes = new Set();
  const rgEvalSource = (board.selectedVariant && board.selectedVariant.regionGroups2) || (template && template.regionGroups2);
  if (Array.isArray(rgEvalSource) && board.regionHexIds) {
    rgEvalSource.forEach(rg => {
      if (rg.allowRedOnGold && board.regionHexIds[rg.region]) {
        board.regionHexIds[rg.region].forEach(id => allowRedGoldHexes.add(id));
      }
    });
  } else if (template && template.allowRedOnGold) {
    hexes.forEach(h => allowRedGoldHexes.add(h.id));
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
      if (n1 && n2 && !isNoNumberHex(r1, i, template) && !isNoNumberHex(r2, j, template)) {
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
        if (checkTwoTwelve && ((tokenHasNum(n1, 2, template) && tokenHasNum(n2, 12, template)) || (tokenHasNum(n1, 12, template) && tokenHasNum(n2, 2, template)))) {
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
      if (!r || !n || isNoNumberHex(r, i, template)) continue;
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

  if (opts.capVertexPips) {
    const fishByVtx = new Map();
    (board.fisheries || []).forEach(f => {
      const fp = pipCount(f.num);
      if (fp <= 0) return;
      [f.p1, f.v, f.p2].forEach(pt => {
        if (!pt) return;
        const k = roundPt(pt);
        fishByVtx.set(k, (fishByVtx.get(k) || 0) + fp);
      });
    });
    vertexMap.forEach((ids, k) => {
      const sum = ids.reduce((s, id) => {
        const lp = lakePipCount(resourceAssignment[id]);
        return s + (lp > 0 ? lp : effectivePipCount(numberAssignment[id], template));
      }, 0) + (fishByVtx.get(k) || 0);
      if (sum > 12) {
        buckets.vertexPipCap.count++;
        ids.forEach(id => { if (numberAssignment[id] || lakePipCount(resourceAssignment[id]) > 0) buckets.vertexPipCap.hexSet.add(id); });
      }
    });
  }

  if (Array.isArray(board.fisheries)) {
    board.fisheries.forEach(f => {
      if (!f || typeof f.num !== 'number' || !Array.isArray(f.hexIds)) return;
      f.hexIds.forEach(hId => {
        const n = numberAssignment[hId];
        if (n !== null && n !== undefined && tokenHasNum(n, f.num, template)) {
          buckets.fisherySameNum.count++;
          buckets.fisherySameNum.hexSet.add(hId);
        }
      });
    });
  }

  if (opts.noMatchingPort && Array.isArray(board.ports)) {
    board.ports.forEach(p => {
      if (!p || !p.type || p.type === 'generic' || !Array.isArray(p.hexIds)) return;
      const hId = p.hexIds[0];
      if (hId !== undefined && resourceAssignment[hId] === p.type) {
        buckets.matchingPort.count++;
        buckets.matchingPort.hexSet.add(hId);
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

// ---------- Posición Inicial del Ladrón ----------
export function computeRobberHexId(board) {
  if (!board || !board.template) return null;
  if (board.template.noRobber || board.template.robberOffBoard) return null;
  if (board.opts && board.opts.citiesAndKnights) {
    // En 6.ª ed. de Ciudades y Caballeros, el ladrón inicia fuera del tablero (junto a la pista bárbara)
    return null;
  }
  const fishermenActive =
    board.template.autoFishermen === 'full' ||
    (board.opts && board.opts.fishermenMode === 'full');
  if (fishermenActive && board.fisheries && board.fisheries.length > 0) {
    // En Pescadores de Catán (puro), el ladrón empieza fuera del tablero
    return null;
  }
  if (board.robberHexCoord) {
    const h = board.hexes.find(hx => hx.q === board.robberHexCoord.q && hx.r === board.robberHexCoord.r);
    if (h) return h.id;
  }
  if (board.template.fixedRobber) {
    const h = board.hexes.find(hx => hx.q === board.template.fixedRobber.q && hx.r === board.template.fixedRobber.r);
    if (h) return h.id;
    return null;
  }
  const deserts = board.hexes.filter(h => board.resourceAssignment[h.id] === 'desert');
  if (deserts.length) return deserts[0].id;
  const swamps = board.hexes.filter(h => board.resourceAssignment[h.id] === 'swamp');
  if (swamps.length) return swamps[0].id;
  const twelve = board.hexes.find(h => tokenHasNum(board.numberAssignment[h.id], 12, board.template));
  return twelve ? twelve.id : null;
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

// Reglas oficiales 3–4j de Los Pescadores de Catán + Navegantes / M&B (6.ª ed.)
const NO_LAKE_SEAFARERS_34 = new Set([
  'tresIslas', 'cuatroIslas', 'oceania3', 'oceania4', 'telasCatan4', 'maravillas4', 'unNuevoMundo4',
  'ataqueBarbaros4', 'mercaderesBarbaros4'
]);
const REPLACE_MAIN_LAKE_34 = new Set([
  'rumboNuevasOrillas3', 'desierto3', 'desierto4', 'puebloPerdido4'
]);

function placeDynamicRivers(dynCfg, hexes, regionHexIds, frameFixed, adjacency, rng) {
  const baseIds = dynCfg.region === '__all' ? hexes.map(h => h.id) : (regionHexIds[dynCfg.region] || []);
  const pool = baseIds.filter(id => frameFixed[id] === undefined);
  const availSet = new Set(pool);
  const isSeaAdjacent = id => adjacency[id].length < 6 || adjacency[id].some(nb => frameFixed[nb] === 'water');
  const isValidEnd = dynCfg.allowInteriorSwamp ? (() => true) : isSeaAdjacent;

  // Solo permite tiras estrictamente rectas en la cuadrícula hexagonal (como las losetas físicas de M&B)
  const findStraightPaths = (length, allowedSet) => {
    const results = [];
    for (const endId of allowedSet) {
      if (!isValidEnd(endId)) continue;
      const hEnd = hexes[endId];
      for (const n1 of (adjacency[endId] || [])) {
        if (!allowedSet.has(n1)) continue;
        const dx = hexes[n1].x - hEnd.x;
        const dy = hexes[n1].y - hEnd.y;
        const rev = [endId, n1];
        let cur = n1;
        while (rev.length < length) {
          const hCur = hexes[cur];
          const next = (adjacency[cur] || []).find(nb =>
            allowedSet.has(nb) &&
            Math.hypot((hexes[nb].x - hCur.x) - dx, (hexes[nb].y - hCur.y) - dy) < 2.0
          );
          if (next === undefined) break;
          rev.push(next);
          cur = next;
        }
        if (rev.length === length) results.push(rev.reverse());
      }
    }
    return results;
  };

  const lengths = dynCfg.lengths || [4, 3];
  const terrains4 = ['ore', 'brick', 'sheep', 'swamp'];
  const terrains3 = ['ore', 'brick', 'swamp'];
  const p4List = shuffle(findStraightPaths(lengths[0] || 4, availSet), rng);
  for (const p4 of p4List) {
    const blocked = new Set(p4);
    p4.forEach(id => (adjacency[id] || []).forEach(nb => blocked.add(nb)));
    const rem = new Set([...availSet].filter(id => !blocked.has(id)));
    const p3List = findStraightPaths(lengths[1] || 3, rem);
    if (!p3List.length) continue;
    const p3 = p3List[Math.floor(rng() * p3List.length)];
    p4.forEach((id, idx) => { frameFixed[id] = terrains4[idx] || 'ore'; });
    p3.forEach((id, idx) => { frameFixed[id] = terrains3[idx] || 'ore'; });
    return [p4, p3];
  }
  return null;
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
    const { hexes, regionHexIds, fixedHexes: frameFixed, fixedNumbers: rawFixedNumbers, selectedVariant, forbidMidHexIds, pirateHexCoord, robberHexCoord, riverPaths } = tRes;
    const frameFixedNumbers = rawFixedNumbers || {};
    const hasFixedNumbers = Object.keys(frameFixedNumbers).length > 0;
    const adjacency = buildAdjacency(hexes);
    const forbidMidSet = (forbidMidHexIds && forbidMidHexIds.length) ? new Set(forbidMidHexIds) : null;
    const resolvedRiverPaths = template.dynamicRivers
      ? placeDynamicRivers(template.dynamicRivers, hexes, regionHexIds, frameFixed, adjacency, rng)
      : null;

    const effectiveResourceCounts = (opts && opts.citiesAndKnights && template.ckResourceCounts)
      ? template.ckResourceCounts
      : template.resourceCounts;
    const rgSource = (selectedVariant && selectedVariant.regionGroups2) || template.regionGroups2;
    const regions = rgSource
      ? rgSource.map(rg => ({ hexIds: regionHexIds[rg.region], resourceCounts: rg.resourceCounts, numberCounts: rg.numberCounts, fixedHexes: {}, noNumbers: rg.noNumbers, priority: rg.priority || 0, allowRedOnGold: !!rg.allowRedOnGold }))
      : [{ hexIds: hexes.map(h => h.id), resourceCounts: effectiveResourceCounts, numberCounts: template.numberCounts, fixedHexes: template.fixedHexes || {}, noNumbers: false, priority: 0, allowRedOnGold: !!template.allowRedOnGold }];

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
          const fixedExtraNumerable = fixedIds.filter(i => rc[combinedFixed[i]] === undefined && !isNoNumberHex(combinedFixed[i], Number(i), template)).length;
          const numerable = Object.entries(rc)
            .filter(([k]) => !isNoNumberHex(k, null, template))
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
    const resourcePipBalance = !!opts.resourcePipBalance;
    const capVertexPips = !!opts.capVertexPips;
    const centerDesert = !!opts.centerDesert;
    const useScoring = pipBalance || resourcePipBalance || capVertexPips;
    const attempts = useScoring ? (template.id === 'seisIslas' ? 5 : (opts.pipAttempts || 15)) : 1;
    let best = null, bestScore = Infinity;

    const vertexMap = new Map();
    if (pipBalance || capVertexPips) {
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

    const rawFishermenMode = opts.fishermenMode || template.autoFishermen || 'none';
    const effectiveFishermenMode = (template.family === 'piratas' || template.seafarersTb || template.tbCombo)
      ? 'none'
      : (NO_LAKE_SEAFARERS_34.has(template.id)
        ? (rawFishermenMode === 'full' ? 'fisheries_only' : (rawFishermenMode === 'lakes_only' ? 'none' : rawFishermenMode))
        : rawFishermenMode);
    const fishermenUsesDesert = (effectiveFishermenMode === 'full' || effectiveFishermenMode === 'lakes_only') && !REPLACE_MAIN_LAKE_34.has(template.id);

    for (let a = 0; a < attempts; a++) {
      if (TIME_BUDGET_MS > 0 && best && (performance.now() - tStart > TIME_BUDGET_MS)) {
        console.warn(`Timeout: se detiene el balance de pips tras ${a} intentos (presupuesto ${TIME_BUDGET_MS} ms)`);
        break;
      }
      const attemptDeadline = TIME_BUDGET_MS > 0
        ? (best ? (tStart + TIME_BUDGET_MS) : (tStart + TIME_BUDGET_MS * 2))
        : 0;
      let localRelaxed = false;
      const resourceAssignment = new Array(hexes.length).fill(null);
      const numberAssignment = new Array(hexes.length).fill(null);
      Object.entries(frameFixed).forEach(([id, type]) => { resourceAssignment[id] = type; });
      if (hasFixedNumbers) {
        Object.entries(frameFixedNumbers).forEach(([id, n]) => { numberAssignment[id] = n; });
      }
      let ok = true;
      const fishermenActive = fishermenUsesDesert;
      const boardHasWater = fishermenActive && (
        Object.values(frameFixed).some(v => v === 'water') ||
        regions.some(r => r.resourceCounts && (r.resourceCounts.water || 0) > 0)
      );
      const resOpts = (fishermenActive && boardHasWater && canPlaceInteriorDesert)
        ? { ...opts, _fishermenNeededLakes: template.playerCount === '6' ? 2 : 1, _boardHasWater: true, _deadlineMs: attemptDeadline }
        : (attemptDeadline ? { ...opts, _deadlineMs: attemptDeadline } : opts);
      const sortedRegions = [...regions].sort((a, b) => ((b.priority || 0) - (a.priority || 0)) || (b.hexIds.length - a.hexIds.length));
      for (const region of sortedRegions) {
        const combinedFixed = { ...region.fixedHexes };
        region.hexIds.forEach(id => { if (frameFixed[id] !== undefined) combinedFixed[id] = frameFixed[id]; });
        // Regla casera opcional: fijar el desierto libre más cercano al centro geométrico de la región
        if (centerDesert && region.resourceCounts && (region.resourceCounts.desert || 0) > 0) {
          const alreadyFixedDesert = region.hexIds.some(id => combinedFixed[id] === 'desert');
          if (!alreadyFixedDesert) {
            const freeIds = region.hexIds.filter(id => combinedFixed[id] === undefined);
            if (freeIds.length > 0) {
              const cx = region.hexIds.reduce((s, id) => s + hexes[id].x, 0) / region.hexIds.length;
              const cy = region.hexIds.reduce((s, id) => s + hexes[id].y, 0) / region.hexIds.length;
              const interiorFree = freeIds.filter(id => !(adjacency[id] || []).some(nId => combinedFixed[nId] === 'water'));
              const pool = interiorFree.length > 0 ? interiorFree : freeIds;
              let bestCenterId = pool[0];
              let bestDist = Infinity;
              for (const id of pool) {
                const d = Math.hypot(hexes[id].x - cx, hexes[id].y - cy);
                if (d < bestDist - 1e-6 || (Math.abs(d - bestDist) <= 1e-6 && id < bestCenterId)) {
                  bestDist = d;
                  bestCenterId = id;
                }
              }
              combinedFixed[bestCenterId] = 'desert';
            }
          }
        }
        const subRes = assignResourcesRegion(region.hexIds, adjacency, region.resourceCounts, combinedFixed, resOpts, rng, resourceAssignment);
        if (!subRes) { ok = false; break; }
        if (subRes._relaxed) localRelaxed = true;
        region.hexIds.forEach(id => resourceAssignment[id] = subRes[id]);
        
        let subNum = {};
        if (region.noNumbers) {
          region.hexIds.forEach(id => { subNum[id] = frameFixedNumbers[id] !== undefined ? frameFixedNumbers[id] : null; });
        } else if (hasFixedNumbers && region.hexIds.every(id => isNoNumberHex(resourceAssignment[id], id, template) || frameFixedNumbers[id] !== undefined)) {
          region.hexIds.forEach(id => { subNum[id] = isNoNumberHex(resourceAssignment[id], id, template) ? null : frameFixedNumbers[id]; });
        } else {
          const numOpts = {
            ...opts,
            _template: template,
            _noLowOnWoodSheep: !!template.noLowOnWoodSheep,
            _noRedAdjacentToDesert: !!template.noRedAdjacentToDesert,
            _forbidMidHexIds: forbidMidSet,
            _allowRedOnGold: !!region.allowRedOnGold,
            _deadlineMs: attemptDeadline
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
      if ((pipBalance && hasFixedNumbers) || resourcePipBalance) {
        score += computeResourcePipVariance(hexes, resourceAssignment, numberAssignment, template) * 10;
      }
      if (capVertexPips) {
        let maxVtx = 0;
        vertexMap.forEach(ids => {
          const s = ids.reduce((acc, id) => acc + effectivePipCount(numberAssignment[id], template), 0);
          if (s > maxVtx) maxVtx = s;
        });
        if (maxVtx > 12) score += (maxVtx - 12) * 100;
      }
      const isBetter = !best
        || (best.relaxed && !localRelaxed)
        || (best.relaxed === localRelaxed && score < bestScore);
      if (isBetter) { bestScore = score; best = { resourceAssignment, numberAssignment, relaxed: localRelaxed }; }
      if (!useScoring) break;

    }

    if (!best) continue;

    // Validación estricta de componentes de islas si el escenario pertenece a la familia 'islas'
    if (isIslasFamily) {
      const valid = validateIslands(hexes, adjacency, best.resourceAssignment, expectedIslands, minSize);
      if (!valid) continue; // Si la validación falla (islas unidas o tamaño menor), reintenta
    }

    // 1. Convertir desiertos en lagos (o sustituir 1 hexágono en escenarios 3–4j de Navegantes sin desierto en isla principal)
    const fishermenMode = effectiveFishermenMode;
    if (fishermenMode === 'full' || fishermenMode === 'lakes_only') {
      if (REPLACE_MAIN_LAKE_34.has(template.id)) {
        const mainIds = regionHexIds.main || hexes.map(h => h.id);
        const candidates = mainIds
          .filter(id => !NO_NUMBER_TYPES.has(best.resourceAssignment[id]) && best.numberAssignment[id] != null)
          .sort((a, b) => {
            const aW = (adjacency[a] || []).some(nId => best.resourceAssignment[nId] === 'water') ? 1 : 0;
            const bW = (adjacency[b] || []).some(nId => best.resourceAssignment[nId] === 'water') ? 1 : 0;
            if (aW !== bW) return aW - bW;
            const aRed = isRedNumber(best.numberAssignment[a]) ? 1 : 0;
            const bRed = isRedNumber(best.numberAssignment[b]) ? 1 : 0;
            if (aRed !== bRed) return aRed - bRed;
            const aExt = (best.numberAssignment[a] === 2 || best.numberAssignment[a] === 12) ? 1 : 0;
            const bExt = (best.numberAssignment[b] === 2 || best.numberAssignment[b] === 12) ? 1 : 0;
            return aExt - bExt;
          });
        if (candidates.length > 0) {
          const lakeId = candidates[0];
          const displaced = best.numberAssignment[lakeId];
          best.resourceAssignment[lakeId] = 'lake';
          best.numberAssignment[lakeId] = null;
          const mainSet = new Set(mainIds);
          const stackCandidates = hexes
            .filter(h => h.id !== lakeId && (best.numberAssignment[h.id] === 2 || best.numberAssignment[h.id] === 12) && best.numberAssignment[h.id] !== displaced)
            .sort((a, b) => (mainSet.has(b.id) ? 1 : 0) - (mainSet.has(a.id) ? 1 : 0));
          if (stackCandidates.length > 0) {
            const tgt = stackCandidates[0];
            const base = best.numberAssignment[tgt.id];
            const lo = Math.min(base, displaced), hi = Math.max(base, displaced);
            best.numberAssignment[tgt.id] = `${lo}/${hi}`;
          }
        }
      } else if (template.id === 'caravanas4') {
        const oasisId = hexes.findIndex(h => best.resourceAssignment[h.id] === 'oasis');
        if (oasisId !== -1) {
          const nbs = adjacency[oasisId] || [];
          let lakeId = nbs.find(nId => best.resourceAssignment[nId] === 'wood');
          if (lakeId === undefined) {
            const swapNb = nbs.find(nId => !isNoNumberHex(best.resourceAssignment[nId], nId, template));
            const remoteWood = hexes.findIndex(h => h.id !== oasisId && !nbs.includes(h.id) && best.resourceAssignment[h.id] === 'wood');
            if (swapNb !== undefined && remoteWood !== -1) {
              best.resourceAssignment[remoteWood] = best.resourceAssignment[swapNb];
              best.resourceAssignment[swapNb] = 'wood';
              lakeId = swapNb;
            }
          }
          if (lakeId !== undefined) {
            const displaced = best.numberAssignment[lakeId];
            best.resourceAssignment[lakeId] = 'lake';
            best.numberAssignment[lakeId] = null;
            const id2 = best.numberAssignment.findIndex(n => n === 2);
            const id12 = best.numberAssignment.findIndex(n => n === 12);
            if (displaced === 12 && id2 !== -1) {
              best.numberAssignment[id2] = '2/12';
            } else if (displaced === 2 && id12 !== -1) {
              best.numberAssignment[id12] = '2/12';
            } else if (id2 !== -1 && id12 !== -1) {
              best.numberAssignment[id12] = displaced;
              best.numberAssignment[id2] = '2/12';
            }
          }
        }
      } else {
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
      varyRemoteFisheries: template.family === 'desierto' || !!(template.seafarers && template.portRegions && template.portRegions.includes('main')),
      numberAssignment: best.numberAssignment,
      template
    };
    if (wantFisheries) {
      if (template.id === 'tresIslas' || template.id === 'cuatroIslas') {
        fisheryOpts.islandTokenGroups = [[4, 8], [6, 10], [5], [9]];
      } else if (template.id === 'telasCatan4') {
        fisheryOpts.islandTokenGroups = [[4, 6, 9], [5, 8, 10]];
      }
    }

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
        // Estrategia 1 (reglamento oficial): reservar primero las muescas "V" de caladeros y colocar todos los puertos alrededor
        const f1 = assignFisheries(hexes, best.resourceAssignment, template.playerCount, rng, [], fisheryAllowedIds, fisheryOpts);
        const blockedEdges = new Set();
        const blockedVertices = new Set();
        const blockedBadges = [];
        f1.forEach(f => {
          if (f.e1) blockedEdges.add(edgeKeyOf(f.e1));
          if (f.e2) blockedEdges.add(edgeKeyOf(f.e2));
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

    // 3. Verificación de déficit de puertos y caladeros
    const portDeficit = Math.max(0, expectedPorts - ports.length);
    if (portDeficit > 0) {
      console.warn(`[generateBoard] ${template.id}: faltan ${portDeficit} de ${expectedPorts} puertos (colocados: ${ports.length}, semilla: ${currentSeed}).`);
    }
    const expectedFisheries = wantFisheries ? (template.playerCount === '6' ? 8 : 6) : 0;
    const fisheryDeficit = Math.max(0, expectedFisheries - fisheries.length);
    if (fisheryDeficit > 0) {
      console.warn(`[generateBoard] ${template.id}: faltan ${fisheryDeficit} de ${expectedFisheries} caladeros (colocados: ${fisheries.length}, semilla: ${currentSeed}).`);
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
        const ek = edgeKey(p1, p2);
        if (!edgesMap.has(ek)) {
           edgesMap.set(ek, { 
             id: 'e' + edgesMap.size, 
             v1: verticesMap.get(k1).id, 
             v2: verticesMap.get(k2).id, 
             x: (p1.x + p2.x)/2, 
             y: (p1.y + p2.y)/2,
             hexes: [] 
           });
        }
        const e = edgesMap.get(ek);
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
    if (portDeficit > 0) {
      boardWarnings.push(`Déficit de puertos: ${ports.length}/${expectedPorts}`);
    }
    if (fisheryDeficit > 0) {
      boardWarnings.push(`Déficit de caladeros: ${fisheries.length}/${expectedFisheries}`);
    }

    finalResult = { template, hexes, adjacency, resourceAssignment: best.resourceAssignment, numberAssignment: best.numberAssignment, ports, portDeficit, fisheries, fisheryDeficit, pipScore: bestScore, regionHexIds, seed: currentSeed, selectedVariant, vertices, edges, relaxed: best.relaxed, warnings: boardWarnings, forbidMidHexIds: forbidMidHexIds || [], pirateHexCoord: pirateHexCoord || null, robberHexCoord: robberHexCoord || null, rivers: resolvedRiverPaths || riverPaths || template.rivers || null };
    break;
  }

  if (!finalResult) {
    if (isIslasFamily) {
      throw new Error(`No se pudo generar un mapa válido con exactamente ${expectedIslands} islas independientes (mínimo ${minSize} hexágonos por isla). Inténtalo de nuevo o relaja restricciones.`);
    }
    throw new Error('No se pudo generar un tablero válido con esas restricciones.');
  }

  finalResult.templateId = templateId;
  finalResult.opts = opts;
  finalResult.robberHexId = computeRobberHexId(finalResult);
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

    const rgSource = (tr.selectedVariant && tr.selectedVariant.regionGroups2) || templateDef.regionGroups2;
    const groups = rgSource || [{ region: '__all', resourceCounts: templateDef.resourceCounts, numberCounts: templateDef.numberCounts }];
    for (const g of groups) {
      const ids = g.region === '__all' ? tr.hexes.map(h => h.id) : (tr.regionHexIds[g.region] || []);
      const FX  = g.region === '__all' ? (templateDef.fixedHexes || {}) : tr.fixedHexes;
      const rc  = g.resourceCounts || {};
      const fixedIds = ids.filter(i => FX[i] !== undefined);
      const free = ids.length - fixedIds.length;
      const consumed = fixedIds.filter(i => rc[FX[i]] !== undefined);
      const eff = Object.values(rc).reduce((a, b) => a + b, 0) - consumed.length;
      const fixedExtraNumerable = fixedIds.filter(i => rc[FX[i]] === undefined && !isNoNumberHex(FX[i], Number(i), templateDef)).length;
      const numerable = Object.entries(rc).filter(([k]) => !isNoNumberHex(k, null, templateDef))
                          .reduce((a, [, b]) => a + b, 0)
                        + fixedExtraNumerable;
      const nums = Object.values(g.numberCounts || {}).reduce((a, b) => a + b, 0);
      
      if (free !== eff) {
        problems.push({ id: label, region: g.region, error: `${free} hex libres ≠ ${eff} recursos` });
      }
      if (!g.noNumbers && numerable !== nums) {
        problems.push({ id: label, region: g.region, error: `${numerable} numerables ≠ ${nums} fichas` });
      }
      if (!templateDef.regionGroups2 && templateDef.ckResourceCounts) {
        const rcCk = templateDef.ckResourceCounts;
        const consumedCk = fixedIds.filter(i => rcCk[FX[i]] !== undefined);
        const effCk = Object.values(rcCk).reduce((a, b) => a + b, 0) - consumedCk.length;
        const fixedExtraNumCk = fixedIds.filter(i => rcCk[FX[i]] === undefined && !isNoNumberHex(FX[i], Number(i), templateDef)).length;
        const numCk = Object.entries(rcCk).filter(([k]) => !isNoNumberHex(k, null, templateDef))
                            .reduce((a, [, b]) => a + b, 0)
                          + fixedExtraNumCk;
        if (free !== effCk) {
          problems.push({ id: label, region: g.region, error: `${free} hex libres ≠ ${effCk} recursos (C&K)` });
        }
        if (!g.noNumbers && numCk !== nums) {
          problems.push({ id: label, region: g.region, error: `${numCk} numerables ≠ ${nums} fichas (C&K)` });
        }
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

export function getEffectiveTargetVp(boardId, expansion, useEntreAmigos = false, usePortCaptain = false, useFishermen = false) {
  const tpl = boardId ? BOARD_TEMPLATES[boardId] : null;
  let rules = getExpRules(expansion);
  let baseVp = tpl?.targetVp || rules.baseTargetVp;

  if (boardId === 'mercaderesBarbaros4' && useFishermen && (!expansion || !expansion.includes('Ciudades y Caballeros'))) {
    baseVp = 12;
  }

  // Ajuste específico si es escenario clásico jugado con CyC
  if (expansion && expansion.includes('Ciudades y Caballeros')) {
    if (tpl && typeof tpl.ckTargetVp === 'number') {
      baseVp = tpl.ckTargetVp;
    } else if (!tpl || tpl.family === 'clasico') {
      baseVp = 13;
    } else {
      baseVp = Math.max(13, baseVp + 2); // escenarios de Navegantes jugados con CyC suman +2
    }
  }
  
  if (useEntreAmigos) baseVp += 1;
  if (usePortCaptain) baseVp += 1;
  return baseVp;
}
