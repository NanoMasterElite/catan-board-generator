// ============================================================
// MOTOR CSP DE GENERACIÓN Y VALIDACIÓN DE TABLEROS
// ============================================================
import { NO_NUMBER_TYPES, getExpRules, createPRNG, shuffle, poolFromCounts, poolFromSequence, generateRandomSeed } from '../config/constants.js';
import { buildHexes, axialToPixel, hexCorner, hexCorners, roundPt, buildAdjacency, buildBoundaryLoops, buildTemplateHexes, detectDuplicateCells } from './geometry.js';
import { BOARD_TEMPLATES } from '../templates/index.js';
import { assignPrintedFramePorts, assignOfficialPorts, assignPorts } from './ports.js';
import { assignFisheries } from './fisheries.js';

// ---------- Utilidades de Fichas y Pips ----------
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

const CORE_RESOURCE_ORDER = ['wood', 'brick', 'sheep', 'wheat', 'ore'];

export function computeResourcePipVariance(hexes, resourceAssignment, numberAssignment, template = null) {
  const sums = {}, cnts = {};
  for (let i = 0; i < hexes.length; i++) {
    const r = resourceAssignment[i], n = numberAssignment[i];
    if (r && n && !NO_NUMBER_TYPES.has(r)) {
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
    if (r && n && !NO_NUMBER_TYPES.has(r)) {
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

  const rankedVertices = [];
  let maxVertexPips = 0;
  vertexEntries.forEach(v => {
    let sumPips = 0;
    const resSet = new Set();
    let numberedCount = 0;
    v.hexIds.forEach(id => {
      const n = numberAssignment[id];
      const r = resourceAssignment[id];
      if (n && !NO_NUMBER_TYPES.has(r)) {
        sumPips += effectivePipCount(n, template);
        numberedCount++;
        if (r) resSet.add(r);
      }
    });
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

  return { score, grade, pipScore, resourceVariance, resourcePips, maxVertexPips, topVertexKeys };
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
  const twelve = board.hexes.find(h => board.numberAssignment[h.id] === 12);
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
    const resourcePipBalance = !!opts.resourcePipBalance;
    const useScoring = pipBalance || resourcePipBalance;
    const attempts = useScoring ? (template.id === 'seisIslas' ? 5 : (opts.pipAttempts || 15)) : 1;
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
      if ((pipBalance && hasFixedNumbers) || resourcePipBalance) {
        score += computeResourcePipVariance(hexes, resourceAssignment, numberAssignment, template) * 10;
      }
      if (score < bestScore) { bestScore = score; best = { resourceAssignment, numberAssignment, relaxed: localRelaxed }; }
      if (!useScoring) break;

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
