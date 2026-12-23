// ============================================================
// MOTOR DE CALADEROS DE PESCA (LOS PESCADORES DE CATÁN)
// ============================================================
import { shuffle } from '../config/constants.js';
import { roundPt, buildBoundaryLoops } from './geometry.js';

// Físicamente, cada loseta de caladero tiene forma de "V" (chevron) que encaja
// ÚNICAMENTE en una muesca costera entre 2 hexágonos adyacentes (nunca en puntas de 1 hex).
function hexTokenContains(val, targetNum, template = null) {
  if (val === null || val === undefined) return false;
  if (typeof val === 'number') {
    if (val === targetNum) return true;
    return !!(template && template.dualTwoTwelve && val === 12 && targetNum === 2);
  }
  if (typeof val === 'string' && val.includes('/')) {
    return val.split('/').some(p => Number(p) === targetNum);
  }
  return false;
}

function optimizeFisheryTokenGroup(groupFisheries, numberAssignment, template = null) {
  const k = groupFisheries.length;
  if (k <= 1 || !Array.isArray(numberAssignment)) return;
  const tokens = groupFisheries.map(f => f.num);
  const conflictCost = (fIdx, tok) => {
    const f = groupFisheries[fIdx];
    let c = 0;
    (f.hexIds || []).forEach(hId => {
      if (hexTokenContains(numberAssignment[hId], tok, template)) c++;
    });
    return c;
  };
  let curConflicts = 0;
  for (let i = 0; i < k; i++) curConflicts += conflictCost(i, tokens[i]);
  if (curConflicts === 0) return;

  // Backtracking exacto sobre <= 8 caladeros preservando el orden barajado como desempate
  const used = new Uint8Array(k);
  const cur = new Array(k);
  let best = tokens.slice();
  let bestConflicts = curConflicts;

  function dfs(idx, acc) {
    if (acc >= bestConflicts) return;
    if (idx === k) {
      bestConflicts = acc;
      best = cur.slice();
      return;
    }
    const triedVals = new Set();
    for (let tIdx = 0; tIdx < k; tIdx++) {
      if (used[tIdx]) continue;
      const tok = tokens[tIdx];
      if (triedVals.has(tok)) continue;
      triedVals.add(tok);
      const nextAcc = acc + conflictCost(idx, tok);
      if (nextAcc >= bestConflicts) continue;
      used[tIdx] = 1;
      cur[idx] = tok;
      dfs(idx + 1, nextAcc);
      used[tIdx] = 0;
      if (bestConflicts === 0) return;
    }
  }
  dfs(0, 0);
  for (let i = 0; i < k; i++) groupFisheries[i].num = best[i];
}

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

  function addFishery(spot, explicitNum = null) {
    usedEdges.add(spot.ek1);
    usedEdges.add(spot.ek2);
    usedInnerVertices.add(spot.vKeys[1]);
    spot.vKeys.forEach(vk => usedVertices.add(vk));
    fisheries.push({
      num: explicitNum !== null ? explicitNum : shuffledTokens[fisheries.length],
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

  if (!is6p && Array.isArray(opts.islandTokenGroups) && opts.islandTokenGroups.length > 0) {
    const byLoop = new Map();
    primaryValleys.forEach(sp => {
      if (!byLoop.has(sp.loopId)) byLoop.set(sp.loopId, []);
      byLoop.get(sp.loopId).push(sp);
    });
    const sortedLoops = [...byLoop.values()].sort((a, b) => b.length - a.length);
    const remTokens = [];
    const groupBuckets = [];
    opts.islandTokenGroups.forEach((group, gIdx) => {
      const loopSpots = sortedLoops[gIdx] ? shuffle(sortedLoops[gIdx], rng) : [];
      const placedInGroup = [];
      shuffle(group, rng).forEach(tok => {
        const spot = loopSpots.find(sp => canPlaceSpot(sp, 38, false)) || loopSpots.find(sp => canPlaceSpot(sp, 30, true));
        if (spot) {
          addFishery(spot, tok);
          placedInGroup.push(fisheries[fisheries.length - 1]);
        } else {
          remTokens.push(tok);
        }
      });
      if (placedInGroup.length > 1) groupBuckets.push(placedInGroup);
    });
    if (remTokens.length > 0) {
      const restSpots = shuffle([...primaryValleys, ...fallbackValleys], rng);
      remTokens.forEach(tok => {
        const spot = restSpots.find(sp => canPlaceSpot(sp, 30, true));
        if (spot) addFishery(spot, tok);
      });
    }
    if (opts.numberAssignment) {
      groupBuckets.forEach(bucket => optimizeFisheryTokenGroup(bucket, opts.numberAssignment, opts.template));
    }
    return fisheries;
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
    if (fisheries.length < targetCount) placeFromPool(primaryValleys, 30, targetCount - fisheries.length, false, true);
    if (fisheries.length < targetCount) placeFromPool(fallbackValleys, 30, targetCount - fisheries.length, true, true);
    if (opts.numberAssignment) optimizeFisheryTokenGroup(fisheries, opts.numberAssignment, opts.template);
    return fisheries;
  }

  placeFromPool(primaryValleys, 38, targetCount, false);
  if (fisheries.length < targetCount) placeFromPool(fallbackValleys, 38, targetCount - fisheries.length, true);
  if (fisheries.length < targetCount) placeFromPool(primaryValleys, 38, targetCount - fisheries.length, false, true);
  if (fisheries.length < targetCount) placeFromPool(primaryValleys, 30, targetCount - fisheries.length, false, true);
  if (fisheries.length < targetCount) placeFromPool(fallbackValleys, 30, targetCount - fisheries.length, true, true);
  if (opts.numberAssignment) optimizeFisheryTokenGroup(fisheries, opts.numberAssignment, opts.template);
  return fisheries;
}
