// ============================================================
// NORMALIZACIÓN AUTOMÁTICA DE PLANTILLAS (regionGroups2)
// ============================================================
import { BASE_NUM_WEIGHTS, NO_NUMBER_TYPES, createPRNG } from '../config/constants.js';
import { buildTemplateHexes } from '../engine/geometry.js';

export function autoNumberCounts(m) {
  const total = 18, keys = Object.keys(BASE_NUM_WEIGHTS);
  const raw = keys.map(k => ({ k, exact: BASE_NUM_WEIGHTS[k] * m / total }));
  raw.forEach(r => r.n = Math.floor(r.exact));
  let left = m - raw.reduce((a, r) => a + r.n, 0);
  raw.sort((a, b) => (b.exact - b.n) - (a.exact - a.n));          // mayor resto primero
  for (let i = 0; left > 0; i = (i + 1) % raw.length, left--) raw[i].n++;
  const out = {}; raw.forEach(r => { if (r.n > 0) out[r.k] = r.n; });
  return out;
}

// Llamar una vez tras definir BOARD_TEMPLATES (solo plantillas con regionGroups2)
export function normalizeTemplate(t) {
  if (!t.regionGroups2) return;
  const tr = buildTemplateHexes(t, createPRNG('n'));
  for (const rg of t.regionGroups2) {
    const ids  = tr.regionHexIds[rg.region] || [];
    const free = ids.length; // los fijos ya están contados dentro de resourceCounts
    const rc   = rg.resourceCounts;
    const nonWater = Object.entries(rc).filter(([k]) => k !== 'water')
                           .reduce((a, [, b]) => a + b, 0);
    if (free < nonWater) { console.warn(`${t.id}/${rg.region}: más recursos (${nonWater}) que hex libres (${free})`); continue; }
    if (rc.water !== undefined || free > nonWater) {
      const newWater = free - nonWater;
      if (rc.water !== newWater) console.warn(`[normalizeTemplate] ${t.id}/${rg.region}: ajustando water ${rc.water} -> ${newWater}`);
      rc.water = newWater;
    }
    const noNum = Object.entries(rc).filter(([k]) => NO_NUMBER_TYPES.has(k))
                        .reduce((a, [, b]) => a + b, 0);
    const m   = free - noNum;
    const cur = Object.values(rg.numberCounts || {}).reduce((a, b) => a + b, 0);
    if (cur !== m && !rg.noNumbers) {
      console.warn(`[normalizeTemplate] ${t.id}/${rg.region}: sobrescribiendo numberCounts (${cur} -> ${m})`);
      rg.numberCounts = autoNumberCounts(m);
    }
  }
}
