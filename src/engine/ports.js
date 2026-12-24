// ============================================================
// MOTOR DE PUERTOS (OFICIALES, PIEZAS IMPRESAS DEL MARCO Y PATRONES)
// ============================================================
import { shuffle, poolFromCounts } from '../config/constants.js';
import { hexCorners, roundPt, edgeKey, edgeKeyOf, buildBoundaryLoops } from './geometry.js';

const PORT_DIR_TO_EDGE = { E: 0, SE: 1, SW: 2, W: 3, NW: 4, NE: 5 };

function avoidMatchingResourcePorts(ports, resourceAssignment) {
  if (!Array.isArray(ports) || ports.length < 2) return ports;
  const matchesAt = (idx, type) => type && type !== 'generic' && resourceAssignment[ports[idx].hexIds[0]] === type;
  for (let pass = 0; pass < 3; pass++) {
    let swapped = false;
    for (let i = 0; i < ports.length; i++) {
      if (!matchesAt(i, ports[i].type)) continue;
      for (let j = 0; j < ports.length; j++) {
        if (i === j) continue;
        if (!matchesAt(i, ports[j].type) && !matchesAt(j, ports[i].type)) {
          const tmp = ports[i].type;
          ports[i].type = ports[j].type;
          ports[j].type = tmp;
          swapped = true;
          break;
        }
      }
    }
    if (!swapped) break;
  }
  return ports;
}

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

  const baseSlotsNeeded = frameLayout.slots.filter(k => k === 'base').length;
  const extSlotsNeeded = frameLayout.slots.length - baseSlotsNeeded;
  if (!shufflePieces) {
    chosenPieces = (frameLayout.fixedOrder || []).map(id => pieceById.get(id)).filter(Boolean);
    if (chosenPieces.length !== frameLayout.slots.length) return null;
  } else {
    if ((frameLayout.basePieces || []).length < baseSlotsNeeded || (frameLayout.extPieces || []).length < extSlotsNeeded) {
      return null;
    }
    // Montaje variable oficial 6.ª ed.: baraja las piezas físicas completas del marco
    // (6 piezas base entre sí, y extensiones pequeñas entre sí), garantizando 0 vértices compartidos entre puertos.
    const wantNoMatch = !!opts.noMatchingPort;
    let bestCand = null;
    let bestMatches = Infinity;
    for (let attempt = 0; attempt < 40; attempt++) {
      const basePool = shuffle(frameLayout.basePieces || [], rng);
      const extPool = shuffle(frameLayout.extPieces || [], rng);
      let bi = 0, ei = 0;
      const cand = frameLayout.slots.map(kind => (kind === 'base' ? basePool[bi++] : extPool[ei++]));
      if (cand.some(p => !p || !Array.isArray(p.ports))) return null;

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
        if (!wantNoMatch) {
          chosenPieces = cand;
          break;
        }
        let mCount = 0;
        let cOff = 0;
        for (let s = 0; s < cand.length; s++) {
          const piece = cand[s];
          const slotLen = frameLayout.slots[s] === 'base' ? 5 : 2;
          for (const pSpec of piece.ports) {
            if (pSpec.type !== 'generic') {
              const e = rotatedEdges[cOff + pSpec.offset];
              if (e && resourceAssignment[e.hexIds[0]] === pSpec.type) mCount++;
            }
          }
          cOff += slotLen;
        }
        if (mCount < bestMatches) {
          bestMatches = mCount;
          bestCand = cand;
          if (mCount === 0) break;
        }
      }
    }
    if (!chosenPieces && bestCand) chosenPieces = bestCand;
    if (!chosenPieces) {
      chosenPieces = (frameLayout.fixedOrder || []).map(id => pieceById.get(id)).filter(Boolean);
    }
    if (chosenPieces.length !== frameLayout.slots.length) return null;
  }

  const ports = [];
  let cursor = 0;
  for (let s = 0; s < chosenPieces.length; s++) {
    const piece = chosenPieces[s];
    if (!piece || !Array.isArray(piece.ports)) return null;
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
  const coastalEdgeKeys = new Set();
  boundaryLoops.forEach(loop => loop.forEach(e => coastalEdgeKeys.add(edgeKeyOf(e))));

  const hexByRc = new Map();
  hexes.forEach(h => { if (h._rc) hexByRc.set(`${h._rc[0]},${h._rc[1]}`, h); });

  const hasAllFixedTypes = officialPortsDef.every(p => !!p.type);
  let pool = poolFromCounts(portCounts);
  if (opts.randomPorts !== false || !hasAllFixedTypes) pool = shuffle(pool, rng);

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

  if (opts.noMatchingPort && (opts.randomPorts !== false || !hasAllFixedTypes)) {
    avoidMatchingResourcePorts(ports, resourceAssignment);
  }

  // Ajuste visual suave cuando 2 puertos oficiales comparten el mismo hex de mar (p. ej. Oceanía 3j)
  for (let i = 0; i < ports.length; i++) {
    for (let j = i + 1; j < ports.length; j++) {
      const a = ports[i], b = ports[j];
      const ax = a.x + a.outX * a.badgeDist, ay = a.y + a.outY * a.badgeDist;
      const bx = b.x + b.outX * b.badgeDist, by = b.y + b.outY * b.badgeDist;
      if (Math.hypot(ax - bx, ay - by) < 35) {
        a.badgeDist = 21;
        b.badgeDist = 21;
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
  if (isRandomMode || opts.randomPorts !== false) pool = shuffle(pool, rng);

  function canUseEdge(edge, relaxLevel, ports, usedVertices, usedWaterHexIds) {
    const kv1 = roundPt(edge.p1), kv2 = roundPt(edge.p2);
    if (usedVertices.has(kv1) || usedVertices.has(kv2)) return false;
    if (blockedVertexKeys.has(kv1) || blockedVertexKeys.has(kv2)) return false;
    if (blockedEdgeKeys.has(edgeKeyOf(edge))) return false;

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
    if (opts.noMatchingPort) avoidMatchingResourcePorts(bestPorts, resourceAssignment);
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
  if (opts.noMatchingPort) avoidMatchingResourcePorts(bestPorts, resourceAssignment);
  return resolveTightPortBadges(bestPorts);
}
