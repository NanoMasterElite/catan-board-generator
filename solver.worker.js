// ============================================================
// ARCHIVO AUTOGENERADO POR scripts/build.js — NO EDITAR DIRECTAMENTE
// Web Worker puro del solver determinista (SettlerLab)
// ============================================================
'use strict';

// >>> MODULE: src/config/constants.js
// ============================================================
// CONSTANTES, REGLAS DE EXPANSIONES, METADATOS Y PRNG
// ============================================================
const SIZE = 50;
const HEX_WIDTH = Math.sqrt(3) * SIZE;
const ROW_SPACING = 1.5 * SIZE;
const NO_NUMBER_TYPES = new Set(['desert', 'castle', 'water', 'fog', 'fogParrot', 'fogGoose', 'council', 'lake', 'lake2', 'swamp', 'oasis', 'quarry', 'glassworks']);

const MATCH_QUICK_TAGS = [
  { id: 'close_finish', icon: '🔥' },
  { id: 'comeback', icon: '🔄' },
  { id: 'road_steal', icon: '🛣️' },
  { id: 'army_steal', icon: '⚔️' },
  { id: 'wild_dice', icon: '🎲' },
  { id: 'fast_game', icon: '⚡' },
  { id: 'long_game', icon: '⏳' },
  { id: 'barbarians', icon: '🏴‍☠️' }
];

function isNoNumberHex(resType, hexId = null, template = null) {
  if (!NO_NUMBER_TYPES.has(resType)) return false;
  if (template && Array.isArray(template.allowNumbersOnTypes) && template.allowNumbersOnTypes.includes(resType)) return false;
  if (template && hexId !== null && hexId !== undefined && template.fixedNumbers && template.fixedNumbers[hexId] !== undefined) return false;
  return true;
}

const EXPANSION_RULES = {
  'Catán Estándar': {
    baseTargetVp: 10,
    initialStructures: { settlements: 2, cities: 0 },
    hasDevCards: true,
    hasLargestArmy: true,
    scoreFields: [],
    uniqueTitles: []
  },
  'Navegantes': {
    baseTargetVp: 10,
    initialStructures: { settlements: 2, cities: 0 },
    hasDevCards: true,
    hasLargestArmy: true,
    scoreFields: [
      { id: 'foreignIslands', label: 'Islas Foráneas', emoji: '🏝️', type: 'number', vpEach: 2, title: 'Islas foráneas alcanzadas (2 VP c/u)', omitInOceania: true }
    ],
    uniqueTitles: []
  },
  'Mercaderes y Bárbaros': {
    baseTargetVp: 10,
    initialStructures: { settlements: 2, cities: 0 },
    hasDevCards: true,
    hasLargestArmy: true,
    scoreFields: [],
    uniqueTitles: []
  },
  'Ciudades y Caballeros': {
    baseTargetVp: 13,
    initialStructures: { settlements: 1, cities: 1 },
    hasDevCards: false,
    hasLargestArmy: false,
    scoreFields: [
      { id: 'metropolis', label: 'Metrópolis', emoji: '🏛️', type: 'number', vpEach: 4, max: 3, title: 'Metrópolis (4 VP c/u: 2 ciudad + 2 metrópoli)' },
      { id: 'campeador', label: 'Campeador', emoji: '🛡️', type: 'number', vpEach: 1, title: 'Puntos de Campeador de Catán (1 VP c/u)' }
    ],
    uniqueTitles: [
      { id: 'merchant', label: 'Comerciante', emoji: '💼', vp: 1, title: 'Comerciante / Mercader (1 VP)' },
      { id: 'imprenta', label: 'Imprenta', emoji: '📜', vp: 1, title: 'Carta de progreso: Imprenta (Ciencia, 1 VP)' },
      { id: 'constitucion', label: 'Constitución', emoji: '📜', vp: 1, title: 'Carta de progreso: Constitución (Política, 1 VP)' }
    ]
  },
  'Ciudades y Caballeros + Navegantes': {
    baseTargetVp: 13,
    initialStructures: { settlements: 1, cities: 1 },
    hasDevCards: false,
    hasLargestArmy: false,
    scoreFields: [
      { id: 'metropolis', label: 'Metrópolis', emoji: '🏛️', type: 'number', vpEach: 4, max: 3, title: 'Metrópolis (4 VP c/u: 2 ciudad + 2 metrópoli)' },
      { id: 'campeador', label: 'Campeador', emoji: '🛡️', type: 'number', vpEach: 1, title: 'Puntos de Campeador de Catán (1 VP c/u)' },
      { id: 'foreignIslands', label: 'Islas Foráneas', emoji: '🏝️', type: 'number', vpEach: 2, title: 'Islas foráneas alcanzadas (2 VP c/u)', omitInOceania: true }
    ],
    uniqueTitles: [
      { id: 'merchant', label: 'Comerciante', emoji: '💼', vp: 1, title: 'Comerciante / Mercader (1 VP)' },
      { id: 'imprenta', label: 'Imprenta', emoji: '📜', vp: 1, title: 'Carta de progreso: Imprenta (Ciencia, 1 VP)' },
      { id: 'constitucion', label: 'Constitución', emoji: '📜', vp: 1, title: 'Carta de progreso: Constitución (Política, 1 VP)' }
    ]
  },
  'Ciudades y Caballeros + Mercaderes y Bárbaros': {
    baseTargetVp: 13,
    initialStructures: { settlements: 1, cities: 1 },
    hasDevCards: false,
    hasLargestArmy: false,
    scoreFields: [
      { id: 'metropolis', label: 'Metrópolis', emoji: '🏛️', type: 'number', vpEach: 4, max: 3, title: 'Metrópolis (4 VP c/u: 2 ciudad + 2 metrópoli)' },
      { id: 'campeador', label: 'Campeador', emoji: '🛡️', type: 'number', vpEach: 1, title: 'Puntos de Campeador de Catán (1 VP c/u)' }
    ],
    uniqueTitles: [
      { id: 'merchant', label: 'Comerciante', emoji: '💼', vp: 1, title: 'Comerciante / Mercader (1 VP)' },
      { id: 'imprenta', label: 'Imprenta', emoji: '📜', vp: 1, title: 'Carta de progreso: Imprenta (Ciencia, 1 VP)' },
      { id: 'constitucion', label: 'Constitución', emoji: '📜', vp: 1, title: 'Carta de progreso: Constitución (Política, 1 VP)' }
    ]
  },
  'Navegantes + Mercaderes y Bárbaros': {
    baseTargetVp: 12,
    initialStructures: { settlements: 2, cities: 0 },
    hasDevCards: true,
    hasLargestArmy: true,
    scoreFields: [
      { id: 'foreignIslands', label: 'Islas Foráneas', emoji: '🏝️', type: 'number', vpEach: 2, title: 'Islas foráneas alcanzadas (2 VP c/u)', omitInOceania: true }
    ],
    uniqueTitles: []
  },
  'Exploradores y Piratas': {
    baseTargetVp: 17,
    initialStructures: { settlements: 1, cities: 1 },
    hasDevCards: false,
    hasLargestArmy: false,
    hasLongestRoad: false,
    scoreFields: [
      { id: 'missionVp', label: 'PV Misiones', emoji: '🧭', type: 'number', vpEach: 1, max: 9, title: 'Puntos ganados en pistas de misión (Guaridas Piratas, Peces, Especias)' },
      { id: 'missionBonuses', label: 'Bonos Misión', emoji: '🏅', type: 'number', vpEach: 1, max: 3, title: 'Losetas de bono +1 PV (Azote de Piratas, Mejor Pescador, Mayor Mercader)' }
    ],
    uniqueTitles: []
  }
};
function getExpRules(expName) {
  return EXPANSION_RULES[expName] || EXPANSION_RULES['Catán Estándar'];
}

function createPRNG(seedStr) {
  let h = 0;
  for (let i = 0; i < seedStr.length; i++) h = Math.imul(31, h) + seedStr.charCodeAt(i) | 0;
  let s = h >>> 0;
  return function () {
    s |= 0; s = s + 0x6D2B79F5 | 0;
    let t = Math.imul(s ^ s >>> 15, 1 | s);
    t = t + Math.imul(t ^ t >>> 8, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

function shuffle(arr, rng = Math.random) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
function poolFromCounts(counts) { const p = []; for (const k in counts) for (let i = 0; i < counts[k]; i++) p.push(k); return p; }
function poolFromSequence(sequence) { return sequence.slice(); }

// Versión del motor de generación. Súbela cuando un cambio en plantillas o algoritmos
// haga que una misma semilla produzca un tablero distinto.
const GENERATOR_VERSION = '62';

function generateRandomSeed() {
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let s = `CATAN-${GENERATOR_VERSION}-`;
  for (let i = 0; i < 4; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}

/** Devuelve la versión incluida en una semilla (`CATAN-54-XXXX` o `CATAN-54-XXXX:tpl:flags` → '54') o null si es antigua (`CATAN-XXXX`). */
function parseSeedVersion(seed) {
  const m = /^CATAN-(\d+)-/i.exec(String(seed || '').trim());
  return m ? m[1] : null;
}

const SHARE_OPT_BITS = [
  'noSameAdjacent',
  'noRedAdjacent',
  'noSameNumberAdjacent',
  'noSameResourceNumber',
  'noTwoTwelveAdjacent',
  'pipBalance',
  'randomPorts',
  'citiesAndKnights',
  'entreAmigos',
  'harbormaster',
  'friendlyRobber',
  'eventCards',
  'catanForTwo',
  'helpersOfCatan'
];
const FISHERMEN_MODES = ['none', 'full', 'fisheries_only', 'lakes_only'];
// Opciones añadidas en V6.1+: se empaquetan a partir del bit 17 para mantener 100 % compatibilidad con semillas v58 previas
const SHARE_EXTRA_OPT_BITS = [
  'resourcePipBalance',
  'centerDesert',
  'capVertexPips',
  'noMatchingPort'
];
const SHARE_EXTRA_BIT_OFFSET = SHARE_OPT_BITS.length + 3;

/** Extrae solo la semilla base (sin `:templateId:flags`) para alimentar el PRNG de forma estable. */
function extractBaseSeed(rawSeed) {
  const s = String(rawSeed || '').trim();
  const m = /^([^:\s]+):([A-Za-z0-9_]+):([0-9a-z]+)$/i.exec(s);
  return m ? m[1] : s;
}

/** Codifica semilla base + escenario + opciones en un código compacto autocontenido (`CATAN-54-XXXX:desierto4:2b`). */
function encodeShareSeed(baseSeed, templateId, opts = {}) {
  const cleanBase = extractBaseSeed(baseSeed);
  if (!cleanBase || !templateId) return cleanBase;
  let mask = 0;
  SHARE_OPT_BITS.forEach((key, idx) => {
    if (opts[key]) mask |= (1 << idx);
  });
  if (opts.portPlacementMode === 'random') mask |= (1 << SHARE_OPT_BITS.length);
  const fishIdx = Math.max(0, FISHERMEN_MODES.indexOf(opts.fishermenMode || 'none'));
  mask |= (fishIdx << (SHARE_OPT_BITS.length + 1));
  SHARE_EXTRA_OPT_BITS.forEach((key, idx) => {
    if (opts[key]) mask |= (1 << (SHARE_EXTRA_BIT_OFFSET + idx));
  });
  return `${cleanBase}:${templateId}:${mask.toString(36)}`;
}

/**
 * Decodifica una semilla autocontenida (`CATAN-54-XXXX:tpl:flags`), un enlace `#seed=...` / `#t=...&o=...&s=...`,
 * o una semilla simple/antigua (`CATAN-53-XXXX`) manteniendo compatibilidad total hacia atrás.
 */
function decodeShareSeed(rawInput) {
  let s = String(rawInput || '').trim();
  if (!s) return { baseSeed: '', templateId: null, opts: null, isShareCode: false };

  // Permitir pegar enlaces completos o fragmentos URL (#seed=... o #t=...&o=...&s=...)
  const hashIdx = s.indexOf('#');
  if (hashIdx !== -1) {
    const hash = s.slice(hashIdx + 1);
    const params = new URLSearchParams(hash);
    if (params.get('seed')) {
      s = params.get('seed').trim();
    } else if (params.get('s')) {
      const pSeed = params.get('s').trim();
      const pTpl = (params.get('t') || '').trim();
      const pOpts = (params.get('o') || '').trim();
      s = (pTpl && pOpts) ? `${pSeed}:${pTpl}:${pOpts}` : pSeed;
    }
  }

  const m = /^([^:\s]+):([A-Za-z0-9_]+):([0-9a-z]+)$/i.exec(s);
  if (!m) {
    return { baseSeed: s, templateId: null, opts: null, isShareCode: false };
  }
  const baseSeed = m[1];
  const templateId = m[2];
  const mask = parseInt(m[3].toLowerCase(), 36);
  if (!Number.isFinite(mask) || mask < 0) {
    return { baseSeed: s, templateId: null, opts: null, isShareCode: false };
  }
  const opts = {};
  SHARE_OPT_BITS.forEach((key, idx) => {
    opts[key] = Boolean((mask >> idx) & 1);
  });
  opts.portPlacementMode = ((mask >> SHARE_OPT_BITS.length) & 1) ? 'random' : 'official';
  const fishIdx = (mask >> (SHARE_OPT_BITS.length + 1)) & 3;
  opts.fishermenMode = FISHERMEN_MODES[fishIdx] || 'none';
  SHARE_EXTRA_OPT_BITS.forEach((key, idx) => {
    opts[key] = Boolean((mask >> (SHARE_EXTRA_BIT_OFFSET + idx)) & 1);
  });
  return { baseSeed, templateId, opts, isShareCode: true };
}

// Distribución base (18 fichas) para escalar a cualquier cantidad de hex numerables
const BASE_NUM_WEIGHTS = {2:1,3:2,4:2,5:2,6:2,8:2,9:2,10:2,11:2,12:1};

const EXPANSIONS = [
  { id: 'clasico', label: '🏠 Catán Básico', desc: 'Juego base original' },
  { id: 'navegantes', label: '⛵ Navegantes', desc: 'Escenarios 1–9 (+ combos M&B)' },
  { id: 'ciudades', label: '⚔️ Ciudades y Caballeros', desc: 'Base + Navegantes + M&B' },
  { id: 'barbaros', label: '🏰 Mercaderes & Bárbaros', desc: '5 Escenarios (+ combos)' },
  { id: 'exploradores', label: '🧭 Exploradores & Piratas', desc: '5 Escenarios de exploración (2–6j)' }
];

const FAMILIES = [
  // Catán Básico
  { id: 'clasico', expansion: 'clasico', label: 'Catán Básico', sublabel: 'El original', variants: { '4': 'base', '6': 'extension56' } },

  // Navegantes (1 al 9)
  { id: 'rumbo', expansion: 'navegantes', tbGroup: 'base', label: '1. Rumbo a Nuevas Orillas', sublabel: 'Navegantes', variants: { '3': 'rumboNuevasOrillas3', '4': 'rumboNuevasOrillas4', '6': 'rumboNuevasOrillas6' } },
  { id: 'islas', expansion: 'navegantes', tbGroup: 'base', label: '2. Las Islas', sublabel: 'Navegantes', variants: { '3': 'tresIslas', '4': 'cuatroIslas', '6': 'seisIslas' } },
  { id: 'oceania', expansion: 'navegantes', tbGroup: 'base', label: '3. Oceanía', sublabel: 'Navegantes', variants: { '3': 'oceania3', '4': 'oceania4', '6': 'oceania6' } },
  { id: 'desierto', expansion: 'navegantes', tbGroup: 'base', label: '4. A Través del Desierto', sublabel: 'Navegantes', variants: { '3': 'desierto3', '4': 'desierto4', '6': 'desierto6' } },
  { id: 'pueblo', expansion: 'navegantes', tbGroup: 'base', label: '5. El Pueblo Perdido', sublabel: 'Navegantes', variants: { '4': 'puebloPerdido4', '6': 'puebloPerdido6' } },
  { id: 'telas', expansion: 'navegantes', tbGroup: 'base', label: '6. Telas para Catán', sublabel: 'Navegantes', variants: { '4': 'telasCatan4', '6': 'telasCatan6' } },
  { id: 'piratas', expansion: 'navegantes', tbGroup: 'base', label: '7. Las Islas Piratas', sublabel: 'Navegantes', variants: { '4': 'islasPiratas4', '6': 'islasPiratas6' } },
  { id: 'maravillas', expansion: 'navegantes', tbGroup: 'base', label: '8. Las Maravillas Catanas', sublabel: 'Navegantes', variants: { '4': 'maravillas4', '6': 'maravillas6' } },
  { id: 'nuevomundo', expansion: 'navegantes', tbGroup: 'base', label: '9. Un Nuevo Mundo', sublabel: 'Navegantes · libre', variants: { '4': 'unNuevoMundo4', '6': 'unNuevoMundo6' } },

  // Mercaderes & Bárbaros (1 al 5) + combinaciones internas (3–4j)
  { id: 'pescadores', expansion: 'barbaros', tbSubGroup: 'base', label: '1. Los Pescadores de Catán', sublabel: 'M&B · Lago y Caladeros', variants: { '4': 'pescadores4', '6': 'pescadores6' } },
  { id: 'rios', expansion: 'barbaros', tbSubGroup: 'base', label: '2. Los Ríos de Catán', sublabel: 'M&B · Pantanos y Oro', variants: { '4': 'riosCatan4', '6': 'riosCatan6' } },
  { id: 'caravanas', expansion: 'barbaros', tbSubGroup: 'base', label: '3. La Ruta de las Caravanas', sublabel: 'M&B · Oasis y Camellos', variants: { '4': 'caravanas4', '6': 'caravanas6' } },
  { id: 'ataquebarbaros', expansion: 'barbaros', tbSubGroup: 'base', label: '4. El Ataque de los Bárbaros', sublabel: 'M&B · Castillo e Invasión', variants: { '4': 'ataqueBarbaros4', '6': 'ataqueBarbaros6' } },
  { id: 'mercaderes', expansion: 'barbaros', tbSubGroup: 'base', label: '5. Mercaderes y Bárbaros', sublabel: 'M&B · Carromatos y Destinos', variants: { '4': 'mercaderesBarbaros4', '6': 'mercaderesBarbaros6' } },
  { id: 'tb_rios_caravanas', expansion: 'barbaros', tbSubGroup: 'combos', label: 'Ríos + Caravanas', sublabel: 'M&B · 12 PV', variants: { '4': 'riosCaravanas4' } },
  { id: 'tb_rios_barbaros', expansion: 'barbaros', tbSubGroup: 'combos', label: 'Ríos + Ataque Bárbaro', sublabel: 'M&B · 12 PV', variants: { '4': 'riosBarbaros4' } },
  { id: 'tb_rios_mercaderes', expansion: 'barbaros', tbSubGroup: 'combos', label: 'Ríos + Mercaderes', sublabel: 'M&B · 13 PV', variants: { '4': 'riosMercaderes4' } },
  { id: 'tb_caravanas_barbaros', expansion: 'barbaros', tbSubGroup: 'combos', label: 'Caravanas + At. Bárbaro', sublabel: 'M&B · 12 PV', variants: { '4': 'caravanasBarbaros4' } },
  { id: 'tb_caravanas_mercaderes', expansion: 'barbaros', tbSubGroup: 'combos', label: 'Caravanas + Mercaderes', sublabel: 'M&B · 15 PV', variants: { '4': 'caravanasMercaderes4' } },
  { id: 'tb_barbaros_mercaderes', expansion: 'barbaros', tbSubGroup: 'combos', label: 'At. Bárbaro + Mercaderes', sublabel: 'M&B · 14 PV', variants: { '4': 'barbarosMercaderes4' } },

  // Exploradores y Piratas (1 al 5, 6.ª ed. 2025)
  { id: 'ep_landho', expansion: 'exploradores', label: '1. ¡Tierra a la Vista!', sublabel: 'E&P · Introducción (2–4j)', variants: { '4': 'epLandHo4' } },
  { id: 'ep_lairs', expansion: 'exploradores', label: '2. Guaridas Piratas', sublabel: 'E&P · Oro y Guaridas', variants: { '4': 'epPirateLairs4', '6': 'epPirateLairs6' } },
  { id: 'ep_fish', expansion: 'exploradores', label: '3. Peces para Catán', sublabel: 'E&P · Cardúmenes y Consejo', variants: { '4': 'epFish4', '6': 'epFish6' } },
  { id: 'ep_spices', expansion: 'exploradores', label: '4. Especias para Catán', sublabel: 'E&P · Aldeas y Especias', variants: { '4': 'epSpices4', '6': 'epSpices6' } },
  { id: 'ep_full', expansion: 'exploradores', label: '5. Exploradores y Piratas', sublabel: 'E&P · Campaña completa', variants: { '4': 'epFull4', '6': 'epFull6' } },

  // Navegantes + Mercaderes y Bárbaros (17 combinaciones oficiales 3–4j, integradas bajo Navegantes)
  { id: 'nav_rios_rumbo', expansion: 'navegantes', tbGroup: 'rios', baseFamily: 'rumbo', label: '1. Rumbo a Nuevas Orillas', sublabel: 'Ríos · 14 PV', variants: { '3': 'riosRumbo3', '4': 'riosRumbo4' } },
  { id: 'nav_rios_oceania', expansion: 'navegantes', tbGroup: 'rios', baseFamily: 'oceania', label: '3. Oceanía', sublabel: 'Ríos · 12 PV', variants: { '3': 'riosOceania3', '4': 'riosOceania4' } },
  { id: 'nav_rios_desierto', expansion: 'navegantes', tbGroup: 'rios', baseFamily: 'desierto', label: '4. A Través del Desierto', sublabel: 'Ríos · 2 variantes · 14 PV', variants: { '3': 'riosDesierto3', '4': 'riosDesierto4' } },
  { id: 'nav_rios_pueblo', expansion: 'navegantes', tbGroup: 'rios', baseFamily: 'pueblo', label: '5. El Pueblo Perdido', sublabel: 'Ríos · 13 PV', variants: { '4': 'riosPueblo4' } },
  { id: 'nav_rios_nuevomundo', expansion: 'navegantes', tbGroup: 'rios', baseFamily: 'nuevomundo', label: '9. Un Nuevo Mundo', sublabel: 'Ríos · libre · 12 PV', variants: { '4': 'riosNuevoMundo4' } },

  { id: 'nav_caravanas_rumbo', expansion: 'navegantes', tbGroup: 'caravanas', baseFamily: 'rumbo', label: '1. Rumbo a Nuevas Orillas', sublabel: 'Caravanas · 16 PV', variants: { '3': 'caravanasRumbo3', '4': 'caravanasRumbo4' } },
  { id: 'nav_caravanas_islas', expansion: 'navegantes', tbGroup: 'caravanas', baseFamily: 'islas', label: '2. Las Cuatro Islas', sublabel: 'Caravanas · Oasis central · 15 PV', variants: { '3': 'caravanasIslas3', '4': 'caravanasIslas4' } },
  { id: 'nav_caravanas_desierto', expansion: 'navegantes', tbGroup: 'caravanas', baseFamily: 'desierto', label: '4. A Través del Desierto', sublabel: 'Caravanas · 16 PV', variants: { '3': 'caravanasDesierto3', '4': 'caravanasDesierto4' } },
  { id: 'nav_caravanas_pueblo', expansion: 'navegantes', tbGroup: 'caravanas', baseFamily: 'pueblo', label: '5. El Pueblo Perdido', sublabel: 'Caravanas · 15 PV', variants: { '4': 'caravanasPueblo4' } },
  { id: 'nav_caravanas_nuevomundo', expansion: 'navegantes', tbGroup: 'caravanas', baseFamily: 'nuevomundo', label: '9. Un Nuevo Mundo', sublabel: 'Caravanas · libre · 14 PV', variants: { '4': 'caravanasNuevoMundo4' } },

  { id: 'nav_barbaros_rumbo', expansion: 'navegantes', tbGroup: 'ataquebarbaros', baseFamily: 'rumbo', label: '1. Rumbo a Nuevas Orillas', sublabel: 'At. Bárbaro · 14 PV', variants: { '3': 'barbarosRumbo3', '4': 'barbarosRumbo4' } },
  { id: 'nav_barbaros_desierto', expansion: 'navegantes', tbGroup: 'ataquebarbaros', baseFamily: 'desierto', label: '4. A Través del Desierto', sublabel: 'At. Bárbaro · 14 PV', variants: { '3': 'barbarosDesierto3', '4': 'barbarosDesierto4' } },
  { id: 'nav_barbaros_pueblo', expansion: 'navegantes', tbGroup: 'ataquebarbaros', baseFamily: 'pueblo', label: '5. El Pueblo Perdido', sublabel: 'At. Bárbaro · 13 PV', variants: { '4': 'barbarosPueblo4' } },
  { id: 'nav_barbaros_piratas', expansion: 'navegantes', tbGroup: 'ataquebarbaros', baseFamily: 'piratas', label: '7. Las Islas Piratas', sublabel: 'At. Bárbaro · 12 PV', variants: { '4': 'barbarosPiratas4' } },
  { id: 'nav_barbaros_maravillas', expansion: 'navegantes', tbGroup: 'ataquebarbaros', baseFamily: 'maravillas', label: '8. Las Maravillas Catanas', sublabel: 'At. Bárbaro · 12 PV', variants: { '4': 'barbarosMaravillas4' } },

  { id: 'nav_mb_rumbo', expansion: 'navegantes', tbGroup: 'mercaderes', baseFamily: 'rumbo', label: '1. Rumbo a Nuevas Orillas', sublabel: 'M&B · 17 PV', variants: { '3': 'mbRumbo3', '4': 'mbRumbo4' } },
  { id: 'nav_mb_desierto', expansion: 'navegantes', tbGroup: 'mercaderes', baseFamily: 'desierto', label: '4. A Través del Desierto', sublabel: 'M&B · 17 PV', variants: { '3': 'mbDesierto3', '4': 'mbDesierto4' } }
];

const RESOURCE_META = {
  wood: { terrain: 'Bosque', icon: '🌲' }, brick: { terrain: 'Colinas', icon: '🧱' },
  sheep: { terrain: 'Pastos', icon: '🐑' }, wheat: { terrain: 'Campos', icon: '🌾' },
  ore: { terrain: 'Montañas', icon: '⛰️' }, desert: { terrain: 'Desierto', icon: '🏜️' },
  gold: { terrain: 'Río Aurífero', icon: '🪙' }, castle: { terrain: 'Castillo', icon: '🏰' },
  lake: { terrain: 'Lago', icon: '🐟' }, lake2: { terrain: 'Lago (4/10)', icon: '🐟' },
  swamp: { terrain: 'Pantano', icon: '🌿' }, oasis: { terrain: 'Oasis', icon: '🌴' },
  quarry: { terrain: 'Cantera Mármol', icon: '⛏️' }, glassworks: { terrain: 'Fábrica Vidrio', icon: '🧪' },
  fog: { terrain: 'Tierra Ignota (Niebla)', icon: '🌫️' },
  fogParrot: { terrain: 'Región Loro', icon: '🦜' },
  fogGoose: { terrain: 'Región Ganso', icon: '🪿' },
  council: { terrain: 'Consejo Catán', icon: '🏛️' },
  water: { terrain: 'Mar', icon: '' }
};

const HEX_FILL_HEX = { wood: '#2F5233', brick: '#A6541D', sheep: '#8FAE68', wheat: '#D9A62E', ore: '#6B7280', desert: '#DCC898', gold: '#B8860B', castle: '#6E6875', lake: '#185A74', lake2: '#185A74', swamp: '#5E6B4E', oasis: '#B3984C', quarry: '#8A7E72', glassworks: '#507A7E', fog: '#4A5568', fogParrot: '#2D6A4F', fogGoose: '#9A5B13', council: '#1B6B7A', water: '#1B5A70' };
const HEX_FILL_LIGHT = { wood: '#4A7350', brick: '#C97A3E', sheep: '#ABC989', wheat: '#EFC658', ore: '#9298A2', desert: '#EEDFB8', gold: '#D4AF37', castle: '#8F8894', lake: '#2A7A9E', lake2: '#2A7A9E', swamp: '#7A8C66', oasis: '#CFB56E', quarry: '#A4998E', glassworks: '#6E9BA0', fog: '#718096', fogParrot: '#52B788', fogGoose: '#E69F4E', council: '#38A3B5', water: '#2C7A94' };

const ZOOM_MIN = 0.65;
const ZOOM_MAX = 2.5;

const RESTRICTION_PRESETS = {
  official: {
    optNoSameAdjacent: false,
    optNoRedAdjacent: true,
    optNoSameNumber: false,
    optNoSameResourceNumber: false,
    optNoTwoTwelveAdjacent: false,
    optPipBalance: false,
    optResourcePipBalance: false,
    optCenterDesert: false,
    optCapVertexPips: false,
    optNoMatchingPort: false
  },
  balanced: {
    optNoSameAdjacent: true,
    optNoRedAdjacent: true,
    optNoSameNumber: false,
    optNoSameResourceNumber: false,
    optNoTwoTwelveAdjacent: true,
    optPipBalance: true,
    optResourcePipBalance: false,
    optCenterDesert: false,
    optCapVertexPips: false,
    optNoMatchingPort: false
  },
  chaotic: {
    optNoSameAdjacent: false,
    optNoRedAdjacent: false,
    optNoSameNumber: false,
    optNoSameResourceNumber: false,
    optNoTwoTwelveAdjacent: false,
    optPipBalance: false,
    optResourcePipBalance: false,
    optCenterDesert: false,
    optCapVertexPips: false,
    optNoMatchingPort: false
  }
};

const CATAN_PIECE_COLORS = [
  { id: 'red',    name: 'Rojo',    abbr: 'Ro', abbrEn: 'Rd', hex: '#B33A3A' },
  { id: 'blue',   name: 'Azul',    abbr: 'Az', abbrEn: 'Bl', hex: '#2E5C8A' },
  { id: 'white',  name: 'Blanco',  abbr: 'Bl', abbrEn: 'Wh', hex: '#E8DCC0' },
  { id: 'orange', name: 'Naranja', abbr: 'Na', abbrEn: 'Or', hex: '#D97B29' },
  { id: 'green',  name: 'Verde',   abbr: 'Ve', abbrEn: 'Gr', hex: '#3E7A45' },
  { id: 'brown',  name: 'Café',    abbr: 'Ca', abbrEn: 'Br', hex: '#6B4226' },
  { id: 'purple', name: 'Morado',  abbr: 'Mo', abbrEn: 'Pu', hex: '#7A4B8A' },
  { id: 'black',  name: 'Negro',   abbr: 'Ne', abbrEn: 'Bk', hex: '#33323A' }
];
const PLAYER_COLORS = CATAN_PIECE_COLORS.map(c => c.hex);
function getPieceColorMeta(idOrHex) {
  if (!idOrHex || typeof idOrHex !== 'string') return null;
  const key = idOrHex.trim().toLowerCase();
  return CATAN_PIECE_COLORS.find(c => c.id === key || c.hex.toLowerCase() === key) || null;
}
const SCHEMA_VERSION = 4;
const ENTRY_NUM_FIELDS = ['points', 'extraVp', 'settlements', 'cities', 'metropolis', 'campeador', 'entreAmigos', 'foreignIslands',
  'missionVp', 'missionBonuses', 'devCards', 'knights', 'monopolies', 'inventions', 'roadCards', 'vpDev'];
const ENTRY_BOOL_FIELDS = ['botaVieja', 'merchant', 'imprenta', 'constitucion', 'longestRoad', 'largestArmy', 'portCaptain', 'winner'];
const OPT_CHECKBOXES = {
  optNoSameAdjacent: 'noSameAdjacent', optNoRedAdjacent: 'noRedAdjacent', optNoSameNumber: 'noSameNumberAdjacent',
  optNoSameResourceNumber: 'noSameResourceNumber', optNoTwoTwelveAdjacent: 'noTwoTwelveAdjacent',
  optPipBalance: 'pipBalance', optResourcePipBalance: 'resourcePipBalance',
  optCenterDesert: 'centerDesert', optCapVertexPips: 'capVertexPips', optNoMatchingPort: 'noMatchingPort',
  optRandomPorts: 'randomPorts',
  optEntreAmigos: 'entreAmigos', optHarbormaster: 'harbormaster',
  optEventCards: 'eventCards', optCatanForTwo: 'catanForTwo', optHelpersOfCatan: 'helpersOfCatan'
};

const HELPERS_OF_CATAN = [
  { name: 'Candamir', slot: 'Expositor', desc: 'Al comprar carta de desarrollo, sustituye 1 recurso por cualquiera, roba 3 y elige 1 (devuelve y baraja 2).' },
  { name: 'Hilde', slot: 'A1–A6', desc: 'Tras resolver tu tirada, mira la mano de un rival con más PV visibles que tú y toma 1 recurso a elección.' },
  { name: 'Jean', slot: 'A1–A6', desc: 'Elige 1 tipo de recurso: durante este turno lo cambias 2:1 con la banca todas las veces que quieras.' },
  { name: 'Lin', slot: 'A1–A6', desc: 'Antes o después de tu producción, devuelve el ladrón al desierto y cobra 1 recurso del hexágono que liberó.' },
  { name: 'Louis', slot: 'A1–A6', desc: 'Retira 1 carretera tuya con un extremo libre y reconstrúyela gratis (en Navegantes aplica también junto a barcos no conectados por poblado).' },
  { name: 'Marianne', slot: 'A1–A6', desc: 'En cualquier turno (tirada ≠ 7) donde no recibas recursos, toma 1 recurso a tu elección antes que otros ayudantes.' },
  { name: 'Nassir', slot: 'Expositor', desc: 'Declara 1 recurso y elige 1–2 rivales: te dan 1 de ese recurso (si tienen) y devuelves 1 carta a elección a cada uno.' },
  { name: 'Sean', slot: 'Expositor', desc: 'En cualquier 7: si tienes >7 cartas no descartas; si tienes ≤7 cartas tomas 1 recurso de la banca.' },
  { name: 'Vincent', slot: 'Expositor', desc: 'Descarta 1 Caballero ya jugado para construir poblado por 1 Madera+1 Ladrillo o ciudad por 2 Mineral+1 Trigo.' },
  { name: 'William', slot: 'A1–A6', desc: 'Al construir una carretera, sustituye la madera o el ladrillo por cualquier otro recurso.' }
];

// >>> MODULE: src/engine/geometry.js
// ============================================================
// GEOMETRÍA HEXAGONAL, ADYACENCIA Y CONSTRUCTORES DE GRILLA
// ============================================================

function buildHexes(rows) {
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

function axialToPixel(q, r) { return { x: HEX_WIDTH * (q + r / 2), y: ROW_SPACING * r }; }
function hexCorner(cx, cy, i) { const a = (60 * i - 30) * Math.PI / 180; return { x: cx + SIZE * Math.cos(a), y: cy + SIZE * Math.sin(a) }; }
function hexCorners(h) { return [0, 1, 2, 3, 4, 5].map(i => hexCorner(h.x, h.y, i)); }
function roundPt(p) { return Math.round(p.x * 10) / 10 + ',' + Math.round(p.y * 10) / 10; }
function edgeKey(p1, p2) {
  const k1 = roundPt(p1), k2 = roundPt(p2);
  return k1 < k2 ? k1 + '|' + k2 : k2 + '|' + k1;
}
function edgeKeyOf(e) { return edgeKey(e.p1, e.p2); }

function buildAdjacency(hexes) {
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

function buildBoundaryLoops(hexes) {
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
function buildFixedArcIslands(template, rng = Math.random) {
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

function rowsToAxial(rows) {
  const maxLen = Math.max(...rows);
  const centerRow = (rows.length - 1) / 2;
  const cells = [];
  rows.forEach((len, rIdx) => {
    const rAxial = rIdx - centerRow;
    for (let c = 0; c < len; c++) cells.push({ q: (maxLen - len) / 2 + c - rAxial / 2, r: rAxial });
  });
  return cells;
}

function getTemplateAllCells(templateKey, templates = null) {
  const t = templates ? templates[templateKey] : null;
  if (!t) return [];
  return [...(t.mainCells || []), ...(t.isloteCells || []), ...(t.waterCells || [])];
}

function buildSeafarersGridMap(template, rng = Math.random) {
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

function buildTemplateHexes(template, rng = Math.random, templates = null) {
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

function detectDuplicateCells(hexes) {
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
function computeBoardFrame(hexes, template = {}) {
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
function getFramePiratePos(frame, anchor) {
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

// >>> MODULE: src/templates/base.js
// ============================================================
// PLANTILLAS: CATÁN BÁSICO (3–4 Y 5–6 JUGADORES)
// ============================================================

// Las 6 piezas físicas del marco de Catán Básico 6.ª ed. (CN3081, págs. 4–5 y 11)
// Cada pieza cubre exactamente 5 aristas costeras en sentido horario y tiene puertos impresos inseparables.
const BASE_FRAME_PIECES = [
  { id: 'B1', ports: [{ offset: 0, type: 'generic' }, { offset: 3, type: 'sheep' }] },
  { id: 'B2', ports: [{ offset: 2, type: 'generic' }] },
  { id: 'B3', ports: [{ offset: 0, type: 'generic' }, { offset: 3, type: 'brick' }] },
  { id: 'B4', ports: [{ offset: 2, type: 'wood' }] },
  { id: 'B5', ports: [{ offset: 0, type: 'generic' }, { offset: 3, type: 'wheat' }] },
  { id: 'B6', ports: [{ offset: 2, type: 'ore' }] }
];

// Las 4 piezas pequeñas de extensión de Catán 5–6 Jugadores 6.ª ed. (CN3082, págs. 2 y 4 · 2 aristas c/u)
const EXT56_FRAME_PIECES = [
  { id: 'X_blank1',  ports: [] },
  { id: 'X_sheep',   ports: [{ offset: 0, type: 'sheep' }] },
  { id: 'X_generic', ports: [{ offset: 1, type: 'generic' }] },
  { id: 'X_blank2',  ports: [] }
];

// Las 2 piezas pequeñas adicionales sin puerto de Mercaderes y Bárbaros 5–6j (CN3090, pág. 10–11 · 2 aristas c/u)
const TB6_EXTRA_FRAME_PIECES = [
  { id: 'TB_blank1', ports: [] },
  { id: 'TB_blank2', ports: [] }
];

const FRAME_LAYOUT_BASE4 = {
  startEdge: { r: 0, c: 0, dir: 'NW' },
  slots: ['base', 'base', 'base', 'base', 'base', 'base'],
  basePieces: BASE_FRAME_PIECES,
  extPieces: [],
  fixedOrder: ['B1', 'B2', 'B3', 'B4', 'B5', 'B6']
};

const FRAME_LAYOUT_BASE6 = {
  startEdge: { r: 0, c: 0, dir: 'NW' },
  slots: ['base', 'base', 'ext', 'base', 'ext', 'base', 'base', 'ext', 'base', 'ext'],
  basePieces: BASE_FRAME_PIECES,
  extPieces: EXT56_FRAME_PIECES,
  fixedOrder: ['B1', 'B2', 'X_blank1', 'B3', 'X_sheep', 'B4', 'B5', 'X_generic', 'B6', 'X_blank2']
};

const FRAME_LAYOUT_TB6_37 = {
  startEdge: { r: 0, c: 0, dir: 'NW' },
  slots: ['base', 'ext', 'base', 'ext', 'base', 'ext', 'base', 'ext', 'base', 'ext', 'base', 'ext'],
  basePieces: BASE_FRAME_PIECES,
  extPieces: [...EXT56_FRAME_PIECES, ...TB6_EXTRA_FRAME_PIECES],
  fixedOrder: ['B6', 'TB_blank1', 'B1', 'X_blank1', 'B2', 'X_sheep', 'B4', 'TB_blank2', 'B3', 'X_blank2', 'B5', 'X_generic']
};

const BASE_TEMPLATES = {
  base: {
    id: 'base', family: 'clasico', playerCount: '4', label: 'Catán Básico (3–4 jugadores)', targetVp: 10,
    rows: [3, 4, 5, 4, 3],
    resourceCounts: { wood: 4, brick: 3, sheep: 4, wheat: 4, ore: 3, desert: 1 },
    numberCounts: { 2: 1, 3: 2, 4: 2, 5: 2, 6: 2, 8: 2, 9: 2, 10: 2, 11: 2, 12: 1 },
    framePortLayout: FRAME_LAYOUT_BASE4,
    ports: { generic: 4, wood: 1, brick: 1, sheep: 1, wheat: 1, ore: 1 }
  },
  extension56: {
    id: 'extension56', family: 'clasico', playerCount: '6', label: 'Extensión 5–6 Jugadores', targetVp: 10,
    rows: [3, 4, 5, 6, 5, 4, 3],
    resourceCounts: { wood: 6, brick: 5, sheep: 6, wheat: 6, ore: 5, desert: 2 },
    numberCounts: { 2: 2, 3: 3, 4: 3, 5: 3, 6: 3, 8: 3, 9: 3, 10: 3, 11: 3, 12: 2 },
    framePortLayout: FRAME_LAYOUT_BASE6,
    ports: { generic: 5, wood: 1, brick: 1, sheep: 2, wheat: 1, ore: 1 }
  }
};

// >>> MODULE: src/templates/seafarers.js
// ============================================================
// PLANTILLAS: NAVEGANTES 6.ª ED. (ESCENARIOS 1–9, 3/4/5–6 JUG.)
// ============================================================
const SEAFARERS_TEMPLATES = {
  // ---------- ESCENARIO 1: RUMBO A NUEVAS ORILLAS (6.ª ED. 2025: 35 / 42 / 56 HEX) ----------
  rumboNuevasOrillas3: {
    id: 'rumboNuevasOrillas3', family: 'rumbo', playerCount: '3', seafarers: true, targetVp: 14,
    pirateOnFrame: 'E',
    label: '1. Rumbo a Nuevas Orillas (3 jugadores)',
    rulesNote: 'Marco oficial 6.ª ed. de 35 hexágonos (14 isla principal, 8 islotes con formas variables en el arco exterior, 13 mar). El pirata inicia en el marco este. Meta: 14 PV (+2 PV por primer poblado en cada isla pequeña). El ladrón inicia en el 12.',
    gridMap: [
      'I I I I',
      '. . . I I',
      '. M M . I I',
      'M M M . I',
      'M M M M . I',
      'M M M . I',
      'M M . I'
    ],
    regionGroups2: [
      { region: 'main', resourceCounts: { wood: 3, brick: 2, sheep: 4, wheat: 3, ore: 2 }, numberCounts: { 2: 1, 3: 1, 4: 1, 5: 2, 6: 2, 8: 2, 9: 1, 10: 2, 11: 2 } },
      { region: 'islote', resourceCounts: { gold: 2, wheat: 1, brick: 2, ore: 2, sheep: 1, water: 4 }, numberCounts: { 3: 1, 4: 2, 5: 1, 8: 1, 9: 1, 10: 1, 12: 1 } }
    ],
    portRegions: ['main'],
    portPattern: { style: 'perimeter', minGap: 1, preferredGaps: [2, 3] },
    officialPorts: [
      { r: 2, c: 1, dir: 'W',  type: 'wheat' },
      { r: 2, c: 2, dir: 'E',  type: 'generic' },
      { r: 4, c: 3, dir: 'NE', type: 'sheep' },
      { r: 6, c: 1, dir: 'E',  type: 'generic' },
      { r: 6, c: 1, dir: 'SW', type: 'wood' },
      { r: 6, c: 0, dir: 'W',  type: 'brick' },
      { r: 4, c: 0, dir: 'SW', type: 'generic' },
      { r: 4, c: 0, dir: 'NW', type: 'ore' }
    ],
    ports: { generic: 3, wood: 1, brick: 1, sheep: 1, wheat: 1, ore: 1 }
  },
  rumboNuevasOrillas4: {
    id: 'rumboNuevasOrillas4', family: 'rumbo', playerCount: '4', seafarers: true, targetVp: 14,
    pirateOnFrame: 'E',
    label: '1. Rumbo a Nuevas Orillas (4 jugadores)',
    rulesNote: 'Marco oficial 6.ª ed. de 42 hexágonos (19 isla principal, 9 islotes con formas variables en el arco exterior, 14 mar). El pirata inicia en el marco este. Meta: 14 PV (+2 PV por primer poblado en cada isla pequeña). El ladrón inicia en el desierto.',
    gridMap: [
      'I I I I I',
      '. . . . I I',
      '. M M M . I I',
      'M M M M . I',
      'M M M M M . I',
      'M M M M . I',
      'M M M . I'
    ],
    regionGroups2: [
      { region: 'main', resourceCounts: { wood: 4, brick: 3, sheep: 4, wheat: 4, ore: 3, desert: 1 }, numberCounts: { 2: 1, 3: 2, 4: 2, 5: 2, 6: 2, 8: 2, 9: 2, 10: 2, 11: 2, 12: 1 } },
      { region: 'islote', resourceCounts: { gold: 2, wheat: 1, brick: 2, ore: 2, sheep: 1, wood: 1, water: 4 }, numberCounts: { 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 8: 1, 9: 1, 10: 1, 11: 1 } }
    ],
    portRegions: ['main'],
    portPattern: { style: 'perimeter', minGap: 1, preferredGaps: [2, 3] },
    officialPorts: [
      { r: 2, c: 1, dir: 'W',  type: 'generic' },
      { r: 2, c: 3, dir: 'NW', type: 'ore' },
      { r: 3, c: 3, dir: 'NE', type: 'generic' },
      { r: 4, c: 4, dir: 'SE', type: 'wheat' },
      { r: 6, c: 2, dir: 'E',  type: 'generic' },
      { r: 6, c: 1, dir: 'SW', type: 'wood' },
      { r: 6, c: 0, dir: 'W',  type: 'generic' },
      { r: 4, c: 0, dir: 'SW', type: 'brick' },
      { r: 4, c: 0, dir: 'NW', type: 'sheep' }
    ],
    ports: { generic: 4, wood: 1, brick: 1, sheep: 1, wheat: 1, ore: 1 }
  },
  rumboNuevasOrillas6: {
    id: 'rumboNuevasOrillas6', family: 'rumbo', playerCount: '6', seafarers: true, targetVp: 14,
    pirateOnFrame: 'E',
    label: '1. Rumbo a Nuevas Orillas (5–6 jugadores)',
    rulesNote: 'Marco oficial 6.ª ed. de 56 hexágonos (30 isla principal, 10 islotes con formas variables a ambos lados, 16 mar). El pirata inicia en el marco este. Meta: 14 PV (+2 PV por primer poblado en cada isla pequeña).',
    gridMap: [
      'I . M M M . I',
      'I . M M M M . I',
      'I . M M M M M . I',
      '. M M M M M M .',
      'I . M M M M M . I',
      'I . M M M M . I',
      'I . M M M . I'
    ],
    regionGroups2: [
      { region: 'main', resourceCounts: { wood: 6, brick: 5, sheep: 6, wheat: 6, ore: 5, desert: 2 }, numberCounts: { 2: 2, 3: 3, 4: 3, 5: 3, 6: 3, 8: 3, 9: 3, 10: 3, 11: 3, 12: 2 } },
      { region: 'islote', resourceCounts: { gold: 3, wheat: 1, brick: 2, ore: 2, sheep: 1, wood: 1, water: 2 }, numberCounts: { 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 8: 1, 9: 1, 10: 1, 11: 1, 12: 1 } }
    ],
    portRegions: ['main'],
    portPattern: { style: 'perimeter', minGap: 1, preferredGaps: [2, 3] },
    officialPorts: [
      { r: 0, c: 3, dir: 'NE' },
      { r: 1, c: 5, dir: 'NE' },
      { r: 2, c: 6, dir: 'E' },
      { r: 3, c: 6, dir: 'SE' },
      { r: 5, c: 5, dir: 'E' },
      { r: 6, c: 4, dir: 'SE' },
      { r: 6, c: 3, dir: 'SW' },
      { r: 5, c: 2, dir: 'SW' },
      { r: 3, c: 1, dir: 'SW' },
      { r: 2, c: 2, dir: 'W' },
      { r: 1, c: 2, dir: 'NW' }
    ],
    ports: { generic: 5, wood: 1, brick: 1, sheep: 2, wheat: 1, ore: 1 }
  },

  // ---------- ESCENARIO 2: LAS ISLAS (6.ª ED. 2025: 35 / 35 / 56 HEX) ----------
  tresIslas: {
    id: 'tresIslas', family: 'islas', playerCount: '3', seafarers: true, noDesert: true, noLowOnWoodSheep: true, targetVp: 13,
    pirateOnFrame: 'S',
    label: '2. Las Cuatro Islas (3 jugadores)',
    rulesNote: 'Marco oficial 6.ª ed. de 35 hexágonos (20 tierra en 4 islas, 15 mar). El pirata inicia en el marco sur. Meta: 13 PV (+2 PV por isla inexplorada). Regla variable 6.ª ed.: Bosques y Pastos no reciben 2, 3, 11 ni 12. El ladrón inicia en el 12.',
    gridVariants: [
      {
        variantName: 'Reglamento Oficial (6/4/6/4)',
        gridMap: [
          '. . L L',
          'L L . L L',
          'L L . L L .',
          '. . . . .',
          'L L L . L L',
          'L L . L L',
          'L . . .'
        ],
        officialPorts: [
          { r: 2, c: 0, dir: 'NW', type: 'generic' },
          { r: 1, c: 1, dir: 'SE', type: 'ore' },
          { r: 1, c: 4, dir: 'NE', type: 'generic' },
          { r: 2, c: 4, dir: 'SW', type: 'brick' },
          { r: 4, c: 5, dir: 'SE', type: 'wheat' },
          { r: 5, c: 3, dir: 'NW', type: 'generic' },
          { r: 4, c: 0, dir: 'NE', type: 'wood' },
          { r: 4, c: 0, dir: 'SW', type: 'generic' },
          { r: 5, c: 1, dir: 'SE', type: 'sheep' }
        ]
      },
      {
        variantName: 'Variante Simétrica (5/5/5/5)',
        gridMap: [
          'L . . L',
          'L L . L L',
          'L L . L L .',
          '. . . . .',
          'L L . . L L',
          'L L . L L',
          'L . . L'
        ]
      },
      {
        variantName: 'Variante Alternativa (5/5/5/5)',
        gridMap: [
          'L L . L',
          'L L . L L',
          'L . . L L .',
          '. . . . .',
          'L L . . L L',
          'L L . L L',
          'L . . L'
        ]
      },
      {
        variantName: 'Variante Diagonal (6/4/4/6)',
        gridMap: [
          'L L . L',
          'L L . L L',
          'L L . . L .',
          '. . . . .',
          'L . . L L L',
          'L L . L L',
          'L . . L'
        ]
      },
      {
        variantName: 'Variante Norte-Sur (5/6/5/4)',
        gridMap: [
          'L . . L',
          'L L . L L',
          'L L . L L L',
          '. . . . .',
          'L L . . L L',
          'L L . . L',
          'L . . L'
        ]
      },
      {
        variantName: 'Variante Asimétrica B (6/4/6/4)',
        gridMap: [
          '. . L L',
          'L L . L L',
          'L L . L L .',
          '. . . . .',
          'L L L . L L',
          'L L . . L',
          'L . . L'
        ]
      }
    ],
    regionGroups2: [
      { region: 'land', resourceCounts: { wood: 4, brick: 4, sheep: 4, wheat: 4, ore: 4 }, numberCounts: { 2: 1, 3: 2, 4: 2, 5: 3, 6: 2, 8: 2, 9: 3, 10: 2, 11: 2, 12: 1 } }
    ],
    portPattern: { style: 'per_island', minPerIsland: 2, minGap: 2 },
    ports: { generic: 4, wood: 1, brick: 1, sheep: 1, wheat: 1, ore: 1 }
  },
  cuatroIslas: {
    id: 'cuatroIslas', family: 'islas', playerCount: '4', seafarers: true, noDesert: true, noLowOnWoodSheep: true, targetVp: 13,
    pirateOnFrame: 'S',
    label: '2. Las Cuatro Islas (4 jugadores)',
    rulesNote: 'Marco oficial 6.ª ed. de 35 hexágonos (23 tierra en 4 islas, 12 mar). El pirata inicia en el marco sur. Meta: 13 PV (+2 PV por isla inexplorada). Regla variable 6.ª ed.: Bosques y Pastos no reciben 2, 3, 11 ni 12. El ladrón inicia en el 12.',
    gridVariants: [
      {
        variantName: 'Reglamento Oficial (4/8/7/4)',
        gridMap: [
          'L . L L',
          'L . L L L',
          'L L . L L .',
          '. . L . .',
          'L L . . L L',
          'L L L . L',
          'L L . L'
        ],
        officialPorts: [
          { r: 1, c: 0, dir: 'W',  type: 'wheat' },
          { r: 2, c: 0, dir: 'SE', type: 'generic' },
          { r: 1, c: 4, dir: 'SE', type: 'wood' },
          { r: 3, c: 2, dir: 'NW', type: 'generic' },
          { r: 4, c: 4, dir: 'NE', type: 'ore' },
          { r: 4, c: 5, dir: 'SE', type: 'generic' },
          { r: 5, c: 1, dir: 'NE', type: 'generic' },
          { r: 6, c: 0, dir: 'W',  type: 'sheep' },
          { r: 4, c: 0, dir: 'SW', type: 'brick' }
        ]
      },
      {
        variantName: 'Variante Equilibrada (6/5/7/5)',
        gridMap: [
          'L L . L',
          'L L . L L',
          'L L . L L .',
          '. . . . .',
          'L L L . L L',
          'L L . L L',
          'L L . L'
        ]
      },
      {
        variantName: 'Variante Alternativa (5/6/7/5)',
        gridMap: [
          'L . L L',
          'L L . L L',
          'L L . L L .',
          '. . . . .',
          'L L L . L L',
          'L L . L L',
          'L L . L'
        ]
      },
      {
        variantName: 'Variante A (6/6/6/5)',
        gridMap: [
          'L L . L',
          'L L . L L',
          'L L . L L L',
          '. . . . .',
          'L L . . L L',
          'L L . L L',
          'L L . L'
        ]
      },
      {
        variantName: 'Variante B (5/7/6/5)',
        gridMap: [
          'L . L L',
          'L L . L L',
          'L L . L L L',
          '. . . . .',
          'L L . . L L',
          'L L . L L',
          'L L . L'
        ]
      },
      {
        variantName: 'Variante Asimétrica (4/7/7/5)',
        gridMap: [
          'L . L L',
          'L . L L L',
          'L L . L L .',
          '. . . . .',
          'L L L . L L',
          'L L . L L',
          'L L . L'
        ]
      },
      {
        variantName: 'Variante Cruzada (6/6/5/6)',
        gridMap: [
          'L L . L',
          'L L . L L',
          'L L . L L L',
          '. . . . .',
          'L L . L L L',
          'L L . L L',
          'L . . L'
        ]
      }
    ],
    regionGroups2: [
      { region: 'land', resourceCounts: { wood: 5, brick: 4, sheep: 5, wheat: 5, ore: 4 }, numberCounts: { 2: 1, 3: 2, 4: 3, 5: 3, 6: 2, 8: 2, 9: 3, 10: 3, 11: 3, 12: 1 } }
    ],
    portPattern: { style: 'per_island', minPerIsland: 2, minGap: 2 },
    ports: { generic: 4, wood: 1, brick: 1, sheep: 1, wheat: 1, ore: 1 }
  },
  seisIslas: {
    id: 'seisIslas', family: 'islas', playerCount: '6', seafarers: true, noDesert: true, targetVp: 13,
    pirateOnFrame: 'W',
    label: '2. Las Seis Islas (5–6 jugadores)',
    rulesNote: 'Marco oficial 6.ª ed. de 56 hexágonos (32 tierra en 6 islas independientes, 24 mar). El pirata inicia en el marco oeste y el ladrón en un 12. Meta: 13 PV (+2 PV por isla inexplorada).',
    gridVariants: [
      {
        variantName: 'Reglamento Oficial (6/5/5/5/5/6)',
        gridMap: [
          'L L . L . L L',
          'L L . L L . L L',
          'L L . L L . . L .',
          '. . . . . . . .',
          '. L . . L L . L L',
          'L L . L L . L L',
          'L L . L . L L'
        ],
        officialPorts: [
          { r: 0, c: 0, dir: 'NE' },
          { r: 1, c: 1, dir: 'SE' },
          { r: 2, c: 1, dir: 'SW' },
          { r: 0, c: 3, dir: 'NE' },
          { r: 0, c: 6, dir: 'NE' },
          { r: 1, c: 6, dir: 'SW' },
          { r: 5, c: 7, dir: 'E' },
          { r: 6, c: 5, dir: 'SW' },
          { r: 5, c: 3, dir: 'SW' },
          { r: 6, c: 1, dir: 'NE' },
          { r: 5, c: 0, dir: 'W' }
        ]
      },
      {
        variantName: 'Variante B (5/5/6/6/5/5)',
        gridMap: [
          'L L . L . L L',
          'L L . L L . L L',
          'L . . L L . L L .',
          '. . . . . . . .',
          'L L . . L L . L L',
          'L L . L L . L L',
          'L L . L . L .'
        ]
      },
      {
        variantName: 'Variante C (5/5/5/6/6/5)',
        gridMap: [
          'L L . L L . L',
          'L L . L L . L L',
          'L . . L . . L L .',
          '. . . . . . . .',
          'L L . . L L . L L',
          'L L . L L . L L',
          'L L . L L . L'
        ]
      },
      {
        variantName: 'Variante D (6/6/4/6/4/6)',
        gridMap: [
          'L L . L L . L',
          'L L . L L . L L',
          'L L . L L . . L .',
          '. . . . . . . .',
          'L L . . L . . L L',
          'L L . L L . L L',
          'L L . L . L L'
        ]
      },
      {
        variantName: 'Variante E (5/6/5/6/5/5)',
        gridMap: [
          'L L . L L . L',
          'L L . L L . L L',
          'L . . L L . L L .',
          '. . . . . . . .',
          'L L . . L L . L L',
          'L L . L L . L L',
          'L L . L . L .'
        ]
      },
      {
        variantName: 'Variante F (6/4/6/5/6/5)',
        gridMap: [
          'L L . L . L L',
          'L L . L L . L L',
          'L L . L . . L L .',
          '. . . . . . . .',
          '. L . . L L . L L',
          'L L . L L . L L',
          'L L . L L . L'
        ]
      },
      {
        variantName: 'Variante G (5/6/5/6/6/4)',
        gridMap: [
          '. L . L L . L',
          'L L . L L . L L',
          'L L . L L . L L .',
          '. . . . . . . .',
          'L L . . L L . L L',
          'L L . L L . L L',
          'L L . L L . .'
        ]
      },
      {
        variantName: 'Variante H (5/5/6/5/5/6)',
        gridMap: [
          'L L . L . L L',
          'L L . L L . L L',
          'L . . L L . L L .',
          '. . . . . . . .',
          '. L . . L L . L L',
          'L L . L L . L L',
          'L L . L . L L'
        ]
      }
    ],
    regionGroups2: [
      { region: 'land', resourceCounts: { wood: 7, brick: 6, sheep: 7, wheat: 6, ore: 6 }, numberCounts: { 2: 2, 3: 3, 4: 4, 5: 4, 6: 4, 8: 3, 9: 4, 10: 4, 11: 2, 12: 2 } }
    ],
    portRegions: ['land'],
    portPattern: { style: 'per_island', minPerIsland: 1, minGap: 2 },
    ports: { generic: 5, wood: 1, brick: 1, sheep: 2, wheat: 1, ore: 1 }
  },

  // ---------- ESCENARIO 3: OCEANÍA / THE FOG ISLANDS (6.ª ED. 2025: 42 / 42 / 56 HEX) ----------
  oceania3: {
    id: 'oceania3', family: 'oceania', playerCount: '3', seafarers: true, targetVp: 12,
    pirateOnFrame: 'SE_CORNER',
    label: '3. Oceanía (3 jugadores)',
    rulesNote: 'Marco oficial 6.ª ed. de 42 hexágonos (14 tierra, 12 niebla, 16 mar). El pirata inicia en el marco sureste. Fin: 12 PV. Al alcanzar niebla con barco/carretera, se revela 1 hexágono boca abajo y (si es tierra) 1 ficha numérica + 1 recurso inmediato. El ladrón inicia en el 12.',
    fogStackNote: '12 hexes (2 mar, 2 oro, 2 colinas, 1 bosque, 1 pasto, 2 campos, 2 montañas) + 10 fichas (3×2, 4, 5, 6, 8, 9, 10, 11, 12)',
    gridMap: [
      'F F . M M',
      'F F F . M M',
      '. . . F . M M',
      'M M . F . M',
      '. M M . F . .',
      '. M M . F F',
      '. M . F F'
    ],
    regionGroups2: [
      { region: 'main', resourceCounts: { wood: 4, sheep: 4, wheat: 2, brick: 2, ore: 2 }, numberCounts: { 3: 1, 4: 1, 5: 2, 6: 2, 8: 2, 9: 2, 10: 1, 11: 2, 12: 1 } }
    ],
    portRegions: ['main'],
    portPattern: { style: 'per_island', minPerIsland: 3, preferOuterFrame: true, minGap: 1 },
    officialPorts: [
      { r: 0, c: 3, dir: 'NE', type: 'generic' },
      { r: 0, c: 4, dir: 'E',  type: 'sheep' },
      { r: 2, c: 6, dir: 'NE', type: 'wheat' },
      { r: 3, c: 5, dir: 'E',  type: 'generic' },
      { r: 5, c: 2, dir: 'SE', type: 'brick' },
      { r: 6, c: 1, dir: 'W',  type: 'generic' },
      { r: 4, c: 1, dir: 'SW', type: 'wood' },
      { r: 3, c: 0, dir: 'SW', type: 'ore' }
    ],
    ports: { generic: 3, wood: 1, brick: 1, sheep: 1, wheat: 1, ore: 1 }
  },
  oceania4: {
    id: 'oceania4', family: 'oceania', playerCount: '4', seafarers: true, targetVp: 12,
    pirateOnFrame: 'S_RIGHT',
    label: '3. Oceanía (4 jugadores)',
    rulesNote: 'Marco oficial 6.ª ed. de 42 hexágonos (17 tierra, 12 niebla, 13 mar). El pirata inicia en el marco sur. Fin: 12 PV. El ladrón inicia en el 12.',
    fogStackNote: '12 hexes (2 mar, 2 oro, 2 colinas, 1 bosque, 1 pasto, 2 campos, 2 montañas) + 10 fichas (3, 4, 5, 6, 8, 9, 10, 11×2, 12)',
    gridMap: [
      'F . M M M',
      'F F . M M M',
      '. . F . . M M',
      'M . F F . M',
      'M M . F F . M',
      'M M . F F .',
      'M M . F F'
    ],
    regionGroups2: [
      { region: 'main', resourceCounts: { wood: 4, sheep: 4, wheat: 3, brick: 3, ore: 3 }, numberCounts: { 2: 1, 3: 2, 4: 2, 5: 2, 6: 2, 8: 2, 9: 2, 10: 2, 11: 1, 12: 1 } }
    ],
    portRegions: ['main'],
    portPattern: { style: 'per_island', minPerIsland: 4, preferOuterFrame: true, minGap: 1 },
    officialPorts: [
      { r: 0, c: 2, dir: 'NE', type: 'sheep' },
      { r: 0, c: 4, dir: 'NW', type: 'wheat' },
      { r: 0, c: 4, dir: 'E',  type: 'generic' },
      { r: 2, c: 6, dir: 'NE', type: 'brick' },
      { r: 4, c: 6, dir: 'NE', type: 'generic' },
      { r: 6, c: 0, dir: 'SE', type: 'generic' },
      { r: 6, c: 0, dir: 'W',  type: 'generic' },
      { r: 4, c: 0, dir: 'SW', type: 'ore' },
      { r: 3, c: 0, dir: 'W',  type: 'wood' }
    ],
    ports: { generic: 4, wood: 1, brick: 1, sheep: 1, wheat: 1, ore: 1 }
  },
  oceania6: {
    id: 'oceania6', family: 'oceania', playerCount: '6', seafarers: true, targetVp: 12,
    pirateOnFrame: 'S',
    label: '3. Oceanía (5–6 jugadores)',
    rulesNote: 'Marco oficial 6.ª ed. de 56 hexágonos (24 tierra, 18 niebla, 14 mar). El pirata inicia en el marco sur. Fin: 12 PV. La pila boca abajo incluye 1 desierto. El ladrón inicia en un 12.',
    fogStackNote: '18 hexes (3 mar, 3 oro, 2 colinas, 2 bosques, 2 pastos, 2 campos, 3 montañas, 1 desierto) + 14 fichas (2×2, 3×2, 4, 5×2, 6, 8, 9, 10, 11×2, 12)',
    gridMap: [
      'M . F F . M M',
      'M . F F F . M M',
      'M M . F F F . M M',
      'M M . F F . M M',
      'M M . F F F . M M',
      'M M . F F F . M',
      'M M . F F . M'
    ],
    regionGroups2: [
      { region: 'main', resourceCounts: { wood: 5, sheep: 5, wheat: 5, brick: 5, ore: 4 }, numberCounts: { 2: 1, 3: 2, 4: 3, 5: 2, 6: 3, 8: 3, 9: 3, 10: 3, 11: 2, 12: 2 } }
    ],
    portRegions: ['main'],
    portPattern: { style: 'per_island', minPerIsland: 5, preferOuterFrame: true, minGap: 1 },
    officialPorts: [
      { r: 1, c: 0, dir: 'NW', type: 'generic' },
      { r: 2, c: 1, dir: 'E',  type: 'sheep' },
      { r: 6, c: 1, dir: 'NE', type: 'generic' },
      { r: 5, c: 0, dir: 'W',  type: 'generic' },
      { r: 3, c: 0, dir: 'W',  type: 'ore' },
      { r: 0, c: 5, dir: 'NE', type: 'wood' },
      { r: 2, c: 8, dir: 'NE', type: 'generic' },
      { r: 4, c: 8, dir: 'NE', type: 'brick' },
      { r: 4, c: 8, dir: 'SE', type: 'wheat' },
      { r: 5, c: 7, dir: 'W',  type: 'generic' },
      { r: 1, c: 6, dir: 'SW', type: 'sheep' }
    ],
    ports: { generic: 5, wood: 1, brick: 1, sheep: 2, wheat: 1, ore: 1 }
  },

  // ---------- ESCENARIO 4: A TRAVÉS DEL DESIERTO (6.ª ED. 2025: 35 / 42 / 63 HEX) ----------
  desierto3: {
    id: 'desierto3', family: 'desierto', playerCount: '3', seafarers: true, targetVp: 14,
    pirateOnFrame: 'N_LEFT',
    label: '4. A Través del Desierto (3 jugadores)',
    rulesNote: 'Marco oficial 6.ª ed. de 35 hexágonos (14 isla principal, 3 desiertos fijos, 8 regiones inexploradas con formas variables tras el desierto y en islotes, 10 mar). El pirata inicia en el marco norte. Sin 6/8 en ríos auríferos. +2 PV por cada región inexplorada. Fin: 14 PV.',
    gridMap: [
      'I D . I',
      'I DR M . I',
      'I D M M . I',
      '. M M . I',
      'M M M M . I',
      'M M M . I',
      'M M . I'
    ],
    regionGroups2: [
      { region: 'main', resourceCounts: { wood: 4, brick: 3, sheep: 3, wheat: 2, ore: 2 }, numberCounts: { 2: 1, 3: 1, 4: 2, 5: 1, 6: 2, 8: 2, 9: 2, 10: 2, 11: 1 } },
      { region: 'islote', resourceCounts: { gold: 2, wheat: 2, ore: 2, wood: 1, sheep: 1, water: 2 }, numberCounts: { 3: 1, 4: 1, 5: 2, 6: 1, 8: 1, 9: 1, 12: 1 } }
    ],
    portRegions: ['main'],
    portPattern: { style: 'perimeter', minGap: 1, preferredGaps: [1, 2, 3] },
    officialPorts: [
      { r: 1, c: 2, dir: 'NE', type: 'wood' },
      { r: 4, c: 3, dir: 'NE', type: 'generic' },
      { r: 4, c: 3, dir: 'SE', type: 'generic' },
      { r: 6, c: 1, dir: 'E',  type: 'generic' },
      { r: 6, c: 0, dir: 'SE', type: 'brick' },
      { r: 6, c: 0, dir: 'W',  type: 'ore' },
      { r: 4, c: 0, dir: 'SW', type: 'sheep' },
      { r: 4, c: 1, dir: 'NW', type: 'wheat' }
    ],
    ports: { generic: 3, wood: 1, brick: 1, sheep: 1, wheat: 1, ore: 1 }
  },
  desierto4: {
    id: 'desierto4', family: 'desierto', playerCount: '4', seafarers: true, targetVp: 14,
    pirateOnFrame: 'N_LEFT',
    label: '4. A Través del Desierto (4 jugadores)',
    rulesNote: 'Marco oficial 6.ª ed. de 42 hexágonos (17 isla principal, 3 desiertos fijos, 10 regiones inexploradas con formas variables tras el desierto y en islotes, 12 mar). El pirata inicia en el marco norte. Sin 6/8 en ríos auríferos. +2 PV por región inexplorada. Fin: 14 PV.',
    gridMap: [
      'I D M . I',
      'I DR M M . I',
      'I D M M M . I',
      '. M M M . I',
      'M M M M . I I',
      'M M M . . I',
      '. M . I I'
    ],
    regionGroups2: [
      { region: 'main', resourceCounts: { wood: 5, brick: 4, sheep: 4, wheat: 2, ore: 2 }, numberCounts: { 3: 2, 4: 2, 5: 2, 6: 2, 8: 2, 9: 2, 10: 2, 11: 2, 12: 1 } },
      { region: 'islote', resourceCounts: { gold: 2, wheat: 3, brick: 1, ore: 3, sheep: 1, water: 2 }, numberCounts: { 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 8: 1, 9: 1, 10: 1, 11: 1, 12: 1 } }
    ],
    portRegions: ['main'],
    portPattern: { style: 'perimeter', minGap: 1, preferredGaps: [1, 2, 3] },
    officialPorts: [
      { r: 0, c: 2, dir: 'E',  type: 'brick' },
      { r: 2, c: 4, dir: 'NE', type: 'generic' },
      { r: 2, c: 4, dir: 'SE', type: 'generic' },
      { r: 4, c: 3, dir: 'SE', type: 'generic' },
      { r: 6, c: 1, dir: 'E',  type: 'wood' },
      { r: 6, c: 1, dir: 'SW', type: 'generic' },
      { r: 5, c: 0, dir: 'SE', type: 'ore' },
      { r: 5, c: 0, dir: 'W',  type: 'wheat' },
      { r: 3, c: 1, dir: 'W',  type: 'sheep' }
    ],
    ports: { generic: 4, wood: 1, brick: 1, sheep: 1, wheat: 1, ore: 1 }
  },
  desierto6: {
    id: 'desierto6', family: 'desierto', playerCount: '6', seafarers: true, targetVp: 14,
    pirateOnFrame: 'S_RIGHT',
    label: '4. A Través del Desierto (5–6 jugadores)',
    rulesNote: 'Marco oficial 6.ª ed. de 63 hexágonos (21 isla principal, cinturón de 5 desiertos, 17 regiones inexploradas con formas variables tras el desierto y en islotes, 20 mar). El pirata inicia en el marco sur. Sin 6/8 en ríos auríferos. Fin: 14 PV.',
    gridMap: [
      'I I I I I I I I',
      'I I D D DR D D . I',
      '. . . M M M M . . I',
      'M M M M M M M . I',
      'M M M M M M M . . I',
      'M M . . . . . I I',
      'M . I I I I I I'
    ],
    regionGroups2: [
      { region: 'main', resourceCounts: { wood: 4, brick: 5, sheep: 4, wheat: 4, ore: 4 }, numberCounts: { 2: 1, 3: 2, 4: 2, 5: 2, 6: 2, 8: 2, 9: 3, 10: 3, 11: 2, 12: 2 } },
      { region: 'islote', resourceCounts: { wood: 3, brick: 2, sheep: 3, wheat: 3, ore: 3, gold: 3, water: 5 }, numberCounts: { 2: 2, 3: 2, 4: 2, 5: 2, 6: 2, 8: 2, 9: 1, 10: 1, 11: 2, 12: 1 } }
    ],
    portRegions: ['main'],
    portPattern: { style: 'perimeter', minGap: 1, preferredGaps: [1, 2, 3] },
    officialPorts: [
      { r: 2, c: 6, dir: 'E' },
      { r: 3, c: 6, dir: 'SE' },
      { r: 4, c: 6, dir: 'SW' },
      { r: 4, c: 4, dir: 'SW' },
      { r: 4, c: 2, dir: 'SE' },
      { r: 5, c: 1, dir: 'SE' },
      { r: 6, c: 0, dir: 'SW' },
      { r: 5, c: 0, dir: 'W' },
      { r: 4, c: 0, dir: 'NW' },
      { r: 3, c: 0, dir: 'NW' },
      { r: 3, c: 2, dir: 'NW' }
    ],
    ports: { generic: 5, wood: 1, brick: 1, sheep: 2, wheat: 1, ore: 1 }
  },

  // ---------- ESCENARIOS 5 AL 9 DE NAVEGANTES (6.ª ED. 2025 EXACTOS) ----------
  puebloPerdido4: {
    id: 'puebloPerdido4', family: 'pueblo', playerCount: '4', seafarers: true, targetVp: 13,
    label: '5. El Pueblo Perdido (3–4 jugadores)',
    rulesNote: 'Marco oficial 6.ª ed. de 49 hexágonos (18 isla principal, 12 islotes sin número, 19 mar). Los 3 hexágonos bordeados en azul al este no reciben 5, 6, 8 ni 9. Al llegar con barcos a los islotes se recogen 8 fichas PV, 4 cartas de desarrollo y 6 puertos. Fin: 13 PV.',
    gridMap: [
      'g! o! .P D! o! h!',
      '. . . . . . .',
      'M M M M M E . s!',
      'M M M M M E .',
      'M M M M M E . w!',
      '. . . . . . .',
      'D! b! . b! DR! g!'
    ],
    tribalRewards: [
      { r: 0, c: 0, icon: '🃏', label: 'Dev' },
      { r: 0, c: 1, icon: '🏆', label: '1 PV' },
      { r: 0, c: 3, icon: '🏆', label: '1 PV' },
      { r: 0, c: 5, icon: '🃏', label: 'Dev' },
      { r: 2, c: 7, icon: '🏆', label: '1 PV' },
      { r: 4, c: 7, icon: '🏆', label: '1 PV' },
      { r: 6, c: 0, icon: '🃏', label: 'Dev' },
      { r: 6, c: 1, icon: '🏆', label: '1 PV' },
      { r: 6, c: 3, icon: '🏆', label: '1 PV' },
      { r: 6, c: 5, icon: '🃏', label: 'Dev' }
    ],
    regionGroups2: [
      { region: 'main', resourceCounts: { wood: 4, brick: 3, sheep: 4, wheat: 4, ore: 3 }, numberCounts: { 2: 1, 3: 2, 4: 2, 5: 2, 6: 2, 8: 2, 9: 2, 10: 2, 11: 2, 12: 1 } }
    ],
    portRegions: ['islote'],
    portPattern: { style: 'per_island', minPerIsland: 1, preferOuterFrame: true, minGap: 1 },
    officialPorts: [
      { r: 0, c: 0, dir: 'NW' },
      { r: 0, c: 3, dir: 'NW' },
      { r: 2, c: 7, dir: 'NE' },
      { r: 4, c: 7, dir: 'SE' },
      { r: 6, c: 3, dir: 'SE' },
      { r: 6, c: 0, dir: 'SW' }
    ],
    ports: { generic: 1, wood: 1, brick: 1, sheep: 1, wheat: 1, ore: 1 }
  },

  puebloPerdido6: {
    id: 'puebloPerdido6', family: 'pueblo', playerCount: '6', seafarers: true, targetVp: 13,
    label: '5. El Pueblo Perdido (5–6 jugadores)',
    rulesNote: 'Marco oficial 6.ª ed. de 63 hexágonos (29 isla principal, 12 islotes sin número, 22 mar). Recompensas en los islotes: 10 fichas PV, 6 cartas de desarrollo y 8 puertos capturables. Fin 6.ª ed.: 13 PV.',
    gridMap: [
      'D! D! . g! g! . s! s!',
      '. . . . . . . . .',
      'M M M M M M M M M M',
      'M M M M M M M M M',
      'M M M M M M M M M M',
      '. . . . . . . . .',
      'DR! D! .P o! b! . h! g!'
    ],
    tribalRewards: [
      { r: 0, c: 0, icon: '🃏', label: 'Dev' },
      { r: 0, c: 1, icon: '🏆', label: '1 PV' },
      { r: 0, c: 3, icon: '🏆', label: '1 PV' },
      { r: 0, c: 4, icon: '🃏', label: 'Dev' },
      { r: 0, c: 6, icon: '🏆', label: '1 PV' },
      { r: 0, c: 7, icon: '🃏', label: 'Dev' },
      { r: 6, c: 0, icon: '🃏', label: 'Dev' },
      { r: 6, c: 1, icon: '🏆', label: '1 PV' },
      { r: 6, c: 3, icon: '🃏', label: 'Dev' },
      { r: 6, c: 4, icon: '🏆', label: '1 PV' },
      { r: 6, c: 6, icon: '🏆', label: '1 PV' },
      { r: 6, c: 7, icon: '🃏', label: 'Dev' }
    ],
    regionGroups2: [
      { region: 'main', resourceCounts: { wood: 7, brick: 6, sheep: 5, wheat: 6, ore: 5 }, numberCounts: { 2: 1, 3: 4, 4: 4, 5: 4, 6: 3, 8: 3, 9: 3, 10: 3, 11: 3, 12: 1 } }
    ],
    portRegions: ['islote'],
    portPattern: { style: 'per_island', minPerIsland: 1, preferOuterFrame: true, minGap: 1 },
    officialPorts: [
      { r: 0, c: 1, dir: 'NE', type: 'wheat' },
      { r: 0, c: 3, dir: 'NW', type: 'generic' },
      { r: 0, c: 6, dir: 'NE', type: 'wood' },
      { r: 0, c: 7, dir: 'NE', type: 'generic' },
      { r: 6, c: 6, dir: 'SW', type: 'generic' },
      { r: 6, c: 4, dir: 'SE', type: 'ore' },
      { r: 6, c: 1, dir: 'SE', type: 'sheep' },
      { r: 6, c: 0, dir: 'SW', type: 'brick' }
    ],
    ports: { generic: 3, wood: 1, brick: 1, sheep: 1, wheat: 1, ore: 1 }
  },

  telasCatan4: {
    id: 'telasCatan4', family: 'telas', playerCount: '4', seafarers: true, targetVp: 14,
    label: '6. Telas para Catán (3–4 jugadores)',
    rulesNote: 'Marco oficial 6.ª ed. de 42 hexágonos (20 en 2 islas grandes, 4 islotes centrales con 8 aldeas de tela, 18 mar). Se inicia con 3 poblados (recursos del 3.º). 5 telas por aldea (2 telas = 1 PV). Sin Gran Ruta. Fin: 14 PV o 5+ aldeas vacías.',
    gridMap: [
      'M M M M M',
      'M M . . M M',
      'M . . g . . .',
      '. D . . D .P',
      '. . . g . . M',
      'M M . . M M',
      'M M M M M'
    ],
    clothVillages: [
      { r: 2, c: 3, nums: [11, 8] },
      { r: 3, c: 1, nums: [10, 9] },
      { r: 3, c: 4, nums: [4, 5] },
      { r: 4, c: 3, nums: [6, 3] }
    ],
    regionGroups2: [
      { region: 'main', resourceCounts: { wood: 4, brick: 3, sheep: 4, wheat: 5, ore: 4 }, numberCounts: { 2: 2, 3: 2, 4: 2, 5: 2, 6: 2, 8: 2, 9: 2, 10: 2, 11: 2, 12: 2 } }
    ],
    portRegions: ['main'],
    portPattern: { style: 'per_island', minPerIsland: 4, preferOuterFrame: true, minGap: 2 },
    officialPorts: [
      { r: 0, c: 0, dir: 'NE' },
      { r: 0, c: 2, dir: 'NE' },
      { r: 1, c: 5, dir: 'E' },
      { r: 4, c: 6, dir: 'E' },
      { r: 5, c: 5, dir: 'SE' },
      { r: 6, c: 3, dir: 'SE' },
      { r: 6, c: 1, dir: 'SW' },
      { r: 5, c: 0, dir: 'W' },
      { r: 1, c: 0, dir: 'W' }
    ],
    ports: { generic: 4, wood: 1, brick: 1, sheep: 1, wheat: 1, ore: 1 }
  },

  telasCatan6: {
    id: 'telasCatan6', family: 'telas', playerCount: '6', seafarers: true, targetVp: 14,
    label: '6. Telas para Catán (5–6 jugadores)',
    rulesNote: 'Marco oficial 6.ª ed. de 56 hexágonos (26 en 2 grandes islas, 6 islotes centrales con 12 aldeas de tela, 24 mar). Se inicia con 3 poblados. 5 telas por aldea + 10 reserva (2 telas = 1 PV). Sin Gran Ruta. Fin: 14 PV.',
    gridMap: [
      'M M M M M M M',
      'M M . . . . M M',
      'M . . D . D . . M',
      '. g . . . . g .P',
      'M . . D . D . . M',
      'M M . . . . M M',
      'M M M M M M M'
    ],
    clothVillages: [
      { r: 2, c: 3, nums: [2, 5] },
      { r: 2, c: 5, nums: [10, 8] },
      { r: 3, c: 1, nums: [4, 9] },
      { r: 3, c: 6, nums: [4, 5] },
      { r: 4, c: 3, nums: [6, 12] },
      { r: 4, c: 5, nums: [9, 10] }
    ],
    regionGroups2: [
      { region: 'main', resourceCounts: { wood: 6, brick: 4, sheep: 5, wheat: 6, ore: 5 }, numberCounts: { 2: 2, 3: 4, 4: 2, 5: 2, 6: 3, 8: 3, 9: 2, 10: 2, 11: 4, 12: 2 } }
    ],
    portRegions: ['main'],
    portPattern: { style: 'per_island', minPerIsland: 5, preferOuterFrame: true, minGap: 2 },
    officialPorts: [
      { r: 0, c: 0, dir: 'NE' },
      { r: 0, c: 3, dir: 'NW' },
      { r: 0, c: 5, dir: 'NW' },
      { r: 1, c: 7, dir: 'E' },
      { r: 4, c: 8, dir: 'E' },
      { r: 5, c: 7, dir: 'SE' },
      { r: 6, c: 5, dir: 'SE' },
      { r: 6, c: 2, dir: 'SE' },
      { r: 6, c: 1, dir: 'SW' },
      { r: 5, c: 0, dir: 'W' },
      { r: 1, c: 0, dir: 'W' }
    ],
    ports: { generic: 5, wood: 1, brick: 1, sheep: 2, wheat: 1, ore: 1 }
  },

  islasPiratas4: {
    id: 'islasPiratas4', family: 'piratas', playerCount: '4', seafarers: true, noRobber: true, targetVp: 10,
    label: '7. Las Islas Piratas (3–4 jugadores)',
    rulesNote: 'Marco oficial 6.ª ed. de 49 hexágonos (17 isla natal este, 7 hexes piratas numerados oeste, 6 hexes sin número, 19 mar). Ruta circular de la flota pirata en el canal central. Sin Ladrón, Gran Ruta ni Gran Ejército. Fin: 10 PV y fortaleza conquistada.',
    gridMap: [
      'I I . . M M',
      'b . . D . M M',
      'I . I D . M M M',
      '. . . . M M M',
      'I . . D . M M M',
      'b . . s . M M',
      'I I . .P M M'
    ],
    pirateFortresses: [{ r: 0, c: 0 }, { r: 2, c: 0 }, { r: 4, c: 0 }, { r: 6, c: 0 }],
    piratePath: [[6, 3], [5, 4], [4, 4], [3, 3], [2, 4], [1, 4], [0, 3], [0, 2], [1, 2], [2, 1], [3, 2], [4, 2], [5, 2], [6, 2]],
    regionGroups2: [
      { region: 'main', resourceCounts: { wood: 5, brick: 3, sheep: 3, wheat: 3, ore: 3 }, numberCounts: { 2: 1, 3: 1, 4: 2, 5: 3, 6: 1, 8: 2, 9: 3, 10: 2, 11: 1, 12: 1 } },
      { region: 'islote', resourceCounts: { gold: 2, ore: 2, wheat: 2, sheep: 1 }, numberCounts: { 3: 1, 4: 1, 6: 2, 8: 1, 10: 1, 11: 1 } }
    ],
    portRegions: ['main'],
    portPattern: { style: 'outer_frame', minGap: 1, preferredGaps: [1, 2, 3] },
    officialPorts: [
      { r: 0, c: 4, dir: 'NW' },
      { r: 0, c: 5, dir: 'NW' },
      { r: 0, c: 5, dir: 'E' },
      { r: 1, c: 6, dir: 'E' },
      { r: 3, c: 6, dir: 'E' },
      { r: 4, c: 7, dir: 'SE' },
      { r: 5, c: 6, dir: 'SE' },
      { r: 6, c: 4, dir: 'SE' }
    ],
    ports: { generic: 3, wood: 1, brick: 1, sheep: 1, wheat: 1, ore: 1 }
  },

  islasPiratas6: {
    id: 'islasPiratas6', family: 'piratas', playerCount: '6', seafarers: true, noRobber: true, targetVp: 10,
    label: '7. Las Islas Piratas (5–6 jugadores)',
    rulesNote: 'Marco oficial 6.ª ed. de 63 hexágonos (24 isla natal este, 8 hexes piratas oeste: 4 oro + 4 montaña, 5 desiertos sin número, 26 mar). Cuando el pirata está en "!", se omite el ataque pirata. Fin: 10 PV y fortaleza conquistada.',
    gridMap: [
      'I . I . . M M M',
      '. . . . D . M M M',
      'I D I . . . M M M M',
      '. . . . D M M M M',
      'I D I . . . M M M M',
      '. . . . D . M M M',
      'I . I .P . M M M'
    ],
    pirateFortresses: [{ r: 0, c: 0 }, { r: 2, c: 0 }, { r: 4, c: 0 }, { r: 6, c: 0 }],
    piratePath: [[6, 3], [5, 3], [4, 3], [3, 3], [2, 3], [1, 3], [0, 3], [0, 4], [1, 5], [2, 5], [3, 4], [4, 5], [5, 5], [6, 4]],
    regionGroups2: [
      { region: 'main', resourceCounts: { wood: 6, brick: 4, sheep: 6, wheat: 5, ore: 3 }, numberCounts: { 2: 1, 3: 2, 4: 4, 5: 4, 6: 2, 8: 2, 9: 3, 10: 3, 11: 2, 12: 1 } },
      { region: 'islote', resourceCounts: { gold: 4, ore: 4 }, numberCounts: { 3: 2, 6: 2, 8: 2, 11: 2 } }
    ],
    portRegions: ['main'],
    portPattern: { style: 'outer_frame', minGap: 1, preferredGaps: [1, 2, 3] },
    officialPorts: [
      { r: 0, c: 6, dir: 'NW' },
      { r: 0, c: 7, dir: 'NW' },
      { r: 0, c: 7, dir: 'E' },
      { r: 1, c: 8, dir: 'E' },
      { r: 3, c: 8, dir: 'E' },
      { r: 5, c: 8, dir: 'E' },
      { r: 6, c: 7, dir: 'E' },
      { r: 6, c: 7, dir: 'SW' },
      { r: 6, c: 6, dir: 'SW' }
    ],
    ports: { generic: 4, wood: 1, brick: 1, sheep: 1, wheat: 1, ore: 1 }
  },

  maravillas4: {
    id: 'maravillas4', family: 'maravillas', playerCount: '4', seafarers: true, noPirate: true, noRedAdjacentToDesert: true, targetVp: 10,
    label: '8. Las Maravillas Catanas (3–4 jugadores)',
    rulesNote: 'Marco oficial 6.ª ed. de 49 hexágonos (21 isla principal, 6 islotes, 3 desiertos, 19 mar). Regla 6.ª ed.: los hexágonos junto al desierto no reciben 6 ni 8. Sin barco pirata. +1 PV por primer poblado en cada isla pequeña. Fin: Maravilla nivel 4 o 10 PV con nivel superior.',
    gridMap: [
      'I I . I . .',
      '. . . M . D .',
      'M M M M M M DR .',
      'M M M M M D .',
      'M M . . M . . I',
      '. M . M M . I',
      'M . M M . I'
    ],
    wonderMarkers: [
      { r: 2, c: 5, icon: '🧱', label: 'Muralla' },
      { r: 3, c: 4, icon: '🧱', label: 'Muralla' },
      { r: 5, c: 2, icon: '🌉', label: 'Puente' }
    ],
    regionGroups2: [
      { region: 'main', resourceCounts: { wood: 4, brick: 4, sheep: 5, wheat: 4, ore: 4 }, numberCounts: { 2: 1, 3: 3, 4: 2, 5: 2, 6: 2, 8: 2, 9: 3, 10: 2, 11: 3, 12: 1 } },
      { region: 'islote', allowRedOnGold: true, resourceCounts: { gold: 2, brick: 1, ore: 1, wood: 1, wheat: 1 }, numberCounts: { 2: 1, 4: 1, 5: 1, 6: 1, 8: 1, 10: 1 } }
    ],
    portRegions: ['main'],
    portPattern: { style: 'perimeter', minGap: 1, preferredGaps: [2, 3, 4] },
    officialPorts: [
      { r: 2, c: 1, dir: 'NW' },
      { r: 2, c: 3, dir: 'NW' },
      { r: 2, c: 4, dir: 'NE' },
      { r: 5, c: 4, dir: 'NE' },
      { r: 5, c: 4, dir: 'SE' },
      { r: 6, c: 2, dir: 'SE' },
      { r: 3, c: 1, dir: 'SE' },
      { r: 5, c: 1, dir: 'W' },
      { r: 3, c: 0, dir: 'W' }
    ],
    ports: { generic: 4, wood: 1, brick: 1, sheep: 1, wheat: 1, ore: 1 }
  },

  maravillas6: {
    id: 'maravillas6', family: 'maravillas', playerCount: '6', seafarers: true, noPirate: true, noRedAdjacentToDesert: true, targetVp: 10,
    label: '8. Las Maravillas Catanas (5–6 jugadores)',
    rulesNote: 'Marco oficial 6.ª ed. de 63 hexágonos (31 isla principal, 4 islotes, 4 desiertos, 24 mar). 7 maravillas (incluye Faro y Gran Biblioteca). Los hexágonos junto al desierto no reciben 6 ni 8. Sin barco pirata. +1 PV por isla pequeña. Fin: Maravilla nivel 4 o 10 PV con nivel superior.',
    gridMap: [
      'I . M . M . . .',
      '. . M . M . . D D',
      '. M M M M M M M DR .',
      '. M M M M M M M D',
      '. . M M . M M M . .',
      'I . M M . M M . I',
      '. M M . M M . I'
    ],
    wonderMarkers: [
      { r: 1, c: 3, icon: '🗼', label: 'Faro' },
      { r: 2, c: 7, icon: '🧱', label: 'Muralla' },
      { r: 3, c: 7, icon: '🧱', label: 'Muralla' },
      { r: 5, c: 4, icon: '🌉', label: 'Puente' }
    ],
    regionGroups2: [
      { region: 'main', resourceCounts: { wood: 6, brick: 6, sheep: 7, wheat: 6, ore: 6 }, numberCounts: { 2: 2, 3: 3, 4: 3, 5: 4, 6: 2, 8: 3, 9: 4, 10: 4, 11: 4, 12: 2 } },
      { region: 'islote', allowRedOnGold: true, resourceCounts: { gold: 3, wood: 1 }, numberCounts: { 4: 1, 6: 2, 8: 1 } }
    ],
    portRegions: ['main'],
    portPattern: { style: 'perimeter', minGap: 1, preferredGaps: [2, 3, 4] },
    officialPorts: [
      { r: 2, c: 1, dir: 'W' },
      { r: 2, c: 2, dir: 'NW' },
      { r: 2, c: 4, dir: 'NW' },
      { r: 2, c: 6, dir: 'NW' },
      { r: 4, c: 7, dir: 'SE' },
      { r: 5, c: 6, dir: 'SE' },
      { r: 6, c: 4, dir: 'SE' },
      { r: 6, c: 1, dir: 'SE' },
      { r: 5, c: 2, dir: 'W' },
      { r: 4, c: 2, dir: 'W' },
      { r: 3, c: 3, dir: 'SE' }
    ],
    ports: { generic: 5, wood: 1, brick: 1, sheep: 2, wheat: 1, ore: 1 }
  },

  unNuevoMundo4: {
    id: 'unNuevoMundo4', family: 'nuevomundo', playerCount: '4', seafarers: true, noDesert: true, targetVp: 12,
    pirateOnFrame: 'W',
    label: '9. Un Nuevo Mundo (3–4 jugadores)',
    rulesNote: 'Marco oficial 6.ª ed. de 42 hexágonos (23 tierra, 19 mar, sin desierto). Todos los hexágonos y fichas se mezclan al azar; 10 puertos (5 genéricos + 5 específicos). +1 PV por primer poblado en isla inexplorada. Fin: 12 PV.',
    gridMap: [
      'L L L L L',
      'L L L L L L',
      'L L L L L L L',
      'L L L L L L',
      'L L L L L L L',
      'L L L L L L',
      'L L L L L'
    ],
    regionGroups2: [
      { region: 'land', resourceCounts: { wood: 5, brick: 4, sheep: 5, wheat: 5, ore: 4, water: 19 }, numberCounts: { 2: 1, 3: 3, 4: 3, 5: 3, 6: 2, 8: 2, 9: 3, 10: 3, 11: 2, 12: 1 } }
    ],
    portPattern: { style: 'any_coast', minGap: 1 },
    ports: { generic: 5, wood: 1, brick: 1, sheep: 1, wheat: 1, ore: 1 }
  },

  unNuevoMundo6: {
    id: 'unNuevoMundo6', family: 'nuevomundo', playerCount: '6', seafarers: true, targetVp: 12,
    pirateOnFrame: 'W',
    label: '9. Un Nuevo Mundo (5–6 jugadores)',
    rulesNote: 'Marco oficial 6.ª ed. de 63 hexágonos (35 recursos, 4 ríos auríferos, 3 desiertos, 21 mar). Mezcla libre de todo el archipiélago; 11 puertos. Sin 6/8 en ríos auríferos. +1 PV por isla inexplorada. Fin: 12 PV.',
    gridMap: [
      'L L L L L L L L',
      'L L L L L L L L L',
      'L L L L L L L L L L',
      'L L L L L L L L L',
      'L L L L L L L L L L',
      'L L L L L L L L L',
      'L L L L L L L L'
    ],
    regionGroups2: [
      { region: 'land', resourceCounts: { wood: 7, brick: 7, sheep: 7, wheat: 7, ore: 7, desert: 3, gold: 4, water: 21 }, numberCounts: { 2: 2, 3: 3, 4: 4, 5: 5, 6: 5, 8: 5, 9: 5, 10: 4, 11: 4, 12: 2 } }
    ],
    portPattern: { style: 'any_coast', minGap: 1 },
    ports: { generic: 5, wood: 1, brick: 1, sheep: 2, wheat: 1, ore: 1 }
  }
};

// >>> MODULE: src/templates/traders_barbarians.js
// ============================================================
// PLANTILLAS: MERCADERES Y BÁRBAROS (ESCENARIOS 1–5)
// ============================================================

const TB_TEMPLATES = {
  // ---------- ESCENARIOS DE MERCADERES Y BÁRBAROS (1 AL 5) ----------
  pescadores4: {
    id: 'pescadores4', family: 'pescadores', playerCount: '4', targetVp: 10, ckTargetVp: 13, autoFishermen: 'full',
    label: '1. Los Pescadores de Catán (3–4 jugadores)',
    rulesNote: 'El desierto/lago se coloca aleatoriamente (montaje variable del reglamento sección 4). 6 caladeros de pesca en costas (4, 5, 6, 8, 9, 10). El ladrón empieza fuera del tablero. Fin: 10 PV (11 con Bota Vieja).',
    rows: [3, 4, 5, 4, 3],
    fixedHexes: {},
    resourceCounts: { wood: 4, brick: 3, sheep: 4, wheat: 4, ore: 3, desert: 1 },
    numberCounts: { 2: 1, 3: 2, 4: 2, 5: 2, 6: 2, 8: 2, 9: 2, 10: 2, 11: 2, 12: 1 },
    framePortLayout: FRAME_LAYOUT_BASE4,
    ports: { generic: 4, wood: 1, brick: 1, sheep: 1, wheat: 1, ore: 1 }
  },

  pescadores6: {
    id: 'pescadores6', family: 'pescadores', playerCount: '6', targetVp: 10, ckTargetVp: 13, autoFishermen: 'full',
    label: '1. Los Pescadores de Catán (5–6 jugadores)',
    rulesNote: 'Dos lagos interiores (el 1° produce con 2, 3, 11, 12; el 2° con 4 y 10). 8 caladeros costeros (4, 5, 6, 8, 9, 10, 5, 9). El ladrón empieza fuera del tablero. Fin: 10 PV (11 con Bota Vieja).',
    rows: [3, 4, 5, 6, 5, 4, 3],
    fixedHexes: {},
    resourceCounts: { wood: 6, brick: 5, sheep: 6, wheat: 6, ore: 5, desert: 2 },
    numberCounts: { 2: 2, 3: 3, 4: 3, 5: 3, 6: 3, 8: 3, 9: 3, 10: 3, 11: 3, 12: 2 },
    framePortLayout: FRAME_LAYOUT_BASE6,
    ports: { generic: 5, wood: 1, brick: 1, sheep: 2, wheat: 1, ore: 1 }
  },

  riosCatan4: {
    id: 'riosCatan4', family: 'rios', playerCount: '4', targetVp: 10, ckTargetVp: 13, dualTwoTwelve: true,
    label: '2. Los Ríos de Catán (3–4 jugadores)',
    rulesNote: '2 losetas fijas de río (4 hex: Montaña→Colina→Pasto→Pantano y 3 hex: Montaña→Colina→Pantano) con pasos de puente. 18 fichas en 17 hexágonos: el 2 y el 12 se apilan en el mismo hexágono (2/12). El ladrón inicia en un pantano. Colono más rico (+1 PV) y pobre (-2 PV). Fin: 10 PV.',
    rows: [3, 4, 5, 4, 3],
    rivers: [[3, 8, 13, 17], [5, 10, 15]],
    fixedHexes: { 3: 'ore', 8: 'brick', 13: 'sheep', 17: 'swamp', 5: 'ore', 10: 'brick', 15: 'swamp' },
    resourceCounts: { wood: 4, brick: 3, sheep: 3, wheat: 4, ore: 3 },
    numberCounts: { 3: 2, 4: 2, 5: 2, 6: 2, 8: 2, 9: 2, 10: 2, 11: 2, 12: 1 },
    framePortLayout: FRAME_LAYOUT_BASE4,
    ports: { generic: 4, wood: 1, brick: 1, sheep: 1, wheat: 1, ore: 1 }
  },

  riosCatan6: {
    id: 'riosCatan6', family: 'rios', playerCount: '6', targetVp: 10, ckTargetVp: 13,
    label: '2. Los Ríos de Catán (5–6 jugadores)',
    rulesNote: '3 losetas de río (4-hex, 3-hex y 3-hex sin pantano) con 2 pantanos y 0 desiertos (28 hexágonos numerables con las 28 fichas completas de 5–6j, sin apilar 2/12). El ladrón inicia en un pantano. Fin: 10 PV.',
    rows: [3, 4, 5, 6, 5, 4, 3],
    rivers: [[13, 19, 24, 28], [8, 4, 1], [15, 16, 17]],
    fixedHexes: { 13: 'ore', 19: 'brick', 24: 'sheep', 28: 'swamp', 8: 'ore', 4: 'brick', 1: 'swamp', 15: 'ore', 16: 'sheep', 17: 'sheep' },
    resourceCounts: { wood: 6, brick: 5, sheep: 6, wheat: 6, ore: 5 },
    numberCounts: { 2: 2, 3: 3, 4: 3, 5: 3, 6: 3, 8: 3, 9: 3, 10: 3, 11: 3, 12: 2 },
    framePortLayout: FRAME_LAYOUT_BASE6,
    ports: { generic: 5, wood: 1, brick: 1, sheep: 2, wheat: 1, ore: 1 }
  },

  caravanas4: {
    id: 'caravanas4', family: 'caravanas', playerCount: '4', targetVp: 12, ckTargetVp: 15, robberOffBoard: true,
    label: '3. La Ruta de las Caravanas (3–4 jugadores)',
    rulesNote: 'Oasis / Abrevadero en el centro exacto (hex 9). El ladrón inicia fuera del tablero (entra con un 7 o Caballero). Al construir poblados/ciudades se vota con lana y trigo para colocar camellos/vagones. Edificios entre dos vagones valen +1 PV; carreteras con vagón valen doble para Gran Ruta. Fin: 12 PV.',
    rows: [3, 4, 5, 4, 3],
    fixedHexes: { 9: 'oasis' },
    resourceCounts: { wood: 4, brick: 3, sheep: 4, wheat: 4, ore: 3 },
    numberCounts: { 2: 1, 3: 2, 4: 2, 5: 2, 6: 2, 8: 2, 9: 2, 10: 2, 11: 2, 12: 1 },
    framePortLayout: FRAME_LAYOUT_BASE4,
    ports: { generic: 4, wood: 1, brick: 1, sheep: 1, wheat: 1, ore: 1 }
  },

  caravanas6: {
    id: 'caravanas6', family: 'caravanas', playerCount: '6', targetVp: 12, ckTargetVp: 15, robberOffBoard: true,
    label: '3. La Ruta de las Caravanas (5–6 jugadores)',
    rulesNote: 'Dos Oasis / Abrevaderos interiores simétricos (hex 8 y 21) con hasta 6 rutas de caravanas. El ladrón inicia fuera del tablero. Edificios entre vagones valen +1 PV. Fin: 12 PV.',
    rows: [3, 4, 5, 6, 5, 4, 3],
    fixedHexes: { 8: 'oasis', 21: 'oasis' },
    resourceCounts: { wood: 6, brick: 5, sheep: 6, wheat: 6, ore: 5 },
    numberCounts: { 2: 2, 3: 3, 4: 3, 5: 3, 6: 3, 8: 3, 9: 3, 10: 3, 11: 3, 12: 2 },
    framePortLayout: FRAME_LAYOUT_BASE6,
    ports: { generic: 5, wood: 1, brick: 1, sheep: 2, wheat: 1, ore: 1 }
  },

  ataqueBarbaros4: {
    id: 'ataqueBarbaros4', family: 'ataquebarbaros', playerCount: '4', noRobber: true, targetVp: 12, ckTargetVp: 13, ckNoBarbarianTrack: true,
    label: '4. El Ataque de los Bárbaros (3–4 jugadores)',
    rulesNote: 'Castillo (esq. SO) y Desierto (esq. NE) fijos. 2 zonas de terreno (costa e interior) y 17 fichas (se retira un 11): la costa tiene los 10 números únicos 2–12 para el desembarco bárbaro (inician con 1 bárbaro en 2 y 12). Se empieza con 1 poblado y 1 ciudad. Sin ladrón ni Gran Ejército. Cada 2 prisioneros = 1 PV. Fin: 12 PV.',
    rows: [3, 4, 5, 4, 3],
    fixedHexes: { 2: 'desert', 16: 'castle' },
    regionIds: {
      coastal: [0, 1, 3, 6, 7, 11, 12, 15, 17, 18],
      inner: [4, 5, 8, 9, 10, 13, 14]
    },
    regionGroups2: [
      { region: 'coastal', resourceCounts: { brick: 2, wood: 2, sheep: 3, wheat: 2, ore: 1 }, numberCounts: { 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 8: 1, 9: 1, 10: 1, 11: 1, 12: 1 } },
      { region: 'inner', priority: 1, resourceCounts: { brick: 1, wood: 1, sheep: 1, wheat: 2, ore: 2 }, numberCounts: { 3: 1, 4: 1, 5: 1, 6: 1, 8: 1, 9: 1, 10: 1 } }
    ],
    framePortLayout: FRAME_LAYOUT_BASE4,
    ports: { generic: 4, wood: 1, brick: 1, sheep: 1, wheat: 1, ore: 1 }
  },

  ataqueBarbaros6: {
    id: 'ataqueBarbaros6', family: 'ataquebarbaros', playerCount: '6', noRobber: true, targetVp: 12, ckTargetVp: 13, ckNoBarbarianTrack: true,
    label: '4. El Ataque de los Bárbaros (5–6 jugadores)',
    rulesNote: '2 Castillos (extremos O y E) y 2 Desiertos costeros fijos. 2 zonas de terreno y 26 fichas (se retiran un 2 y un 12): la costa tiene los 10 números 2–12 más un 5 y un 9 extra (al salir 5 o 9 desembarcan en ambos). Se empieza con 1 poblado y 1 ciudad. Sin ladrón ni Gran Ejército. Fin: 12 PV.',
    rows: [3, 4, 5, 6, 5, 4, 3],
    fixedHexes: { 11: 'desert', 12: 'castle', 17: 'castle', 18: 'desert' },
    regionIds: {
      coastal: [0, 1, 2, 3, 6, 7, 22, 23, 26, 27, 28, 29],
      inner: [4, 5, 8, 9, 10, 13, 14, 15, 16, 19, 20, 21, 24, 25]
    },
    regionGroups2: [
      { region: 'coastal', resourceCounts: { brick: 3, wood: 3, sheep: 2, wheat: 2, ore: 2 }, numberCounts: { 2: 1, 3: 1, 4: 1, 5: 2, 6: 1, 8: 1, 9: 2, 10: 1, 11: 1, 12: 1 } },
      { region: 'inner', priority: 1, resourceCounts: { brick: 2, wood: 2, sheep: 3, wheat: 4, ore: 3 }, numberCounts: { 3: 2, 4: 2, 5: 1, 6: 2, 8: 2, 9: 1, 10: 2, 11: 2 } }
    ],
    framePortLayout: FRAME_LAYOUT_BASE6,
    ports: { generic: 5, wood: 1, brick: 1, sheep: 2, wheat: 1, ore: 1 }
  },

  mercaderesBarbaros4: {
    id: 'mercaderesBarbaros4', family: 'mercaderes', playerCount: '4', noRobber: true, targetVp: 13, ckTargetVp: 15, noLongestRoad: true,
    label: '5. Mercaderes y Bárbaros (3–4 jugadores)',
    rulesNote: '3 Hexágonos de destino en triángulo equilátero (Cantera NE, Castillo O, Fábrica SE). Se retiran 1 pasto, 1 campo, 1 desierto y las fichas 2 y 12 (si sale 2 o 12 se vuelve a tirar). Se empieza con 1 poblado y 1 ciudad. Cada entrega = oro + 1 PV; carromato nivel 5 = +1 PV. Sin ladrón ni Gran Ruta. Fin: 13 PV.',
    rows: [3, 4, 5, 4, 3],
    fixedHexes: { 2: 'quarry', 7: 'castle', 18: 'glassworks' },
    resourceCounts: { wood: 4, brick: 3, sheep: 3, wheat: 3, ore: 3 },
    ckResourceCounts: { wood: 3, brick: 3, sheep: 3, wheat: 4, ore: 3 },
    numberCounts: { 3: 2, 4: 2, 5: 2, 6: 2, 8: 2, 9: 2, 10: 2, 11: 2 },
    framePortLayout: FRAME_LAYOUT_BASE4,
    ports: { generic: 4, wood: 1, brick: 1, sheep: 1, wheat: 1, ore: 1 }
  },

  mercaderesBarbaros6: {
    id: 'mercaderesBarbaros6', family: 'mercaderes', playerCount: '6', noRobber: true, targetVp: 13, ckTargetVp: 15, noLongestRoad: true,
    label: '5. Mercaderes y Bárbaros (5–6 jugadores)',
    rulesNote: 'Tablero ampliado de 37 hexágonos (+2 piezas de marco): 1 Castillo central, 3 Canteras, 3 Fábricas de Vidrio, 2 Desiertos y los 28 terrenos + 28 fichas completas (en 5–6j SÍ se usan el 2 y el 12). Se empieza con 1 poblado y 1 ciudad. Sin ladrón ni Gran Ruta. Fin: 13 PV.',
    rows: [4, 5, 6, 7, 6, 5, 4],
    fixedHexes: { 0: 'quarry', 3: 'glassworks', 5: 'desert', 15: 'glassworks', 18: 'castle', 21: 'quarry', 31: 'desert', 33: 'quarry', 36: 'glassworks' },
    resourceCounts: { wood: 6, brick: 5, sheep: 6, wheat: 6, ore: 5 },
    numberCounts: { 2: 2, 3: 3, 4: 3, 5: 3, 6: 3, 8: 3, 9: 3, 10: 3, 11: 3, 12: 2 },
    framePortLayout: FRAME_LAYOUT_TB6_37,
    ports: { generic: 5, wood: 1, brick: 1, sheep: 2, wheat: 1, ore: 1 }
  },

  // ---------- COMBINACIONES INTERNAS M&B (3–4 JUGADORES, 6.ª ED.) ----------
  riosCaravanas4: {
    id: 'riosCaravanas4', family: 'tb_rios_caravanas', tbCombo: true, playerCount: '4', targetVp: 12,
    label: 'Ríos + Caravanas (3–4 jugadores)',
    rulesNote: '2 losetas fijas de río (4-hex y 3-hex) y Oasis en el centro (hex 9). Se apilan el 2 sobre un 3 (2/3) y el 12 sobre el otro 3 (3/12). Los carromatos cruzan los emplazamientos de puente haya o no puente construido. Meta: 12 PV.',
    rows: [3, 4, 5, 4, 3],
    rivers: [[3, 8, 13, 17], [5, 10, 15]],
    fixedHexes: { 3: 'ore', 8: 'brick', 13: 'sheep', 17: 'swamp', 5: 'ore', 10: 'brick', 15: 'swamp', 9: 'oasis' },
    resourceCounts: { wood: 4, brick: 3, sheep: 3, wheat: 3, ore: 3 },
    numberCounts: { '2/3': 1, '3/12': 1, 4: 2, 5: 2, 6: 2, 8: 2, 9: 2, 10: 2, 11: 2 },
    framePortLayout: FRAME_LAYOUT_BASE4,
    ports: { generic: 4, wood: 1, brick: 1, sheep: 1, wheat: 1, ore: 1 }
  },

  riosBarbaros4: {
    id: 'riosBarbaros4', family: 'tb_rios_barbaros', tbCombo: true, playerCount: '4', noRobber: true, noLargestArmy: true, targetVp: 12,
    label: 'Ríos + Ataque Bárbaro (3–4 jugadores)',
    rulesNote: 'Castillo fijo (esq. SO) y 2 losetas de río con pantanos costeros (sin desierto). 9 hexágonos costeros con ficha doble 2/12 (al salir 2 o 12 desembarca un bárbaro allí y produce). Pobre Colono no resta PV. Sin ladrón ni Gran Ejército. Meta: 12 PV.',
    rows: [3, 4, 5, 4, 3],
    rivers: [[13, 9, 5, 2], [11, 15, 18]],
    fixedHexes: { 2: 'swamp', 5: 'sheep', 9: 'brick', 13: 'ore', 11: 'ore', 15: 'brick', 18: 'swamp', 16: 'castle' },
    regionIds: {
      coastal: [0, 1, 3, 6, 7, 11, 12, 15, 17],
      inner: [4, 5, 8, 9, 10, 13, 14]
    },
    regionGroups2: [
      { region: 'coastal', resourceCounts: { brick: 2, wood: 2, sheep: 2, wheat: 2, ore: 1 }, numberCounts: { '2/12': 1, 3: 1, 4: 1, 5: 1, 6: 1, 8: 1, 9: 1, 10: 1, 11: 1 } },
      { region: 'inner', priority: 1, resourceCounts: { brick: 1, wood: 1, sheep: 1, wheat: 2, ore: 2 }, numberCounts: { 3: 1, 4: 1, 5: 1, 6: 1, 8: 1, 9: 1, 10: 1 } }
    ],
    framePortLayout: FRAME_LAYOUT_BASE4,
    ports: { generic: 4, wood: 1, brick: 1, sheep: 1, wheat: 1, ore: 1 }
  },

  riosMercaderes4: {
    id: 'riosMercaderes4', family: 'tb_rios_mercaderes', tbCombo: true, playerCount: '4', noRobber: true, noLongestRoad: true, targetVp: 13,
    allowNumbersOnTypes: ['quarry', 'castle', 'glassworks'],
    dynamicRivers: { lengths: [4, 3], region: '__all', allowInteriorSwamp: true },
    label: 'Ríos + Mercaderes y Bárbaros (3–4 jugadores)',
    rulesNote: '3 hexágonos de destino fijos + 2 losetas de río sin tocarse (los pantanos no requieren tocar el marco). Los destinos SÍ llevan ficha numérica (Cantera=ladrillo, Fábrica=madera, Castillo=lana) y hay ficha doble 2/12. Pobre Colono no resta PV; cruzar río sin puente cuesta 3 PM (+2 oro por puente). Meta: 13 PV.',
    rows: [3, 4, 5, 4, 3],
    fixedHexes: { 2: 'quarry', 7: 'castle', 18: 'glassworks' },
    resourceCounts: { wood: 3, brick: 3, sheep: 2, wheat: 3, ore: 3, swamp: 2 },
    numberCounts: { '2/12': 1, 3: 2, 4: 2, 5: 2, 6: 2, 8: 2, 9: 2, 10: 2, 11: 2 },
    framePortLayout: FRAME_LAYOUT_BASE4,
    ports: { generic: 4, wood: 1, brick: 1, sheep: 1, wheat: 1, ore: 1 }
  },

  caravanasBarbaros4: {
    id: 'caravanasBarbaros4', family: 'tb_caravanas_barbaros', tbCombo: true, playerCount: '4', noRobber: true, noLargestArmy: true, targetVp: 12,
    label: 'Caravanas + Ataque Bárbaro (3–4 jugadores)',
    rulesNote: 'Montaje de Ataque Bárbaro con el Oasis reemplazando al desierto costero (solo 2 direcciones iniciales para las caravanas). Los bárbaros no bloquean los camellos/carromatos. Sin ladrón ni Gran Ejército. Meta: 12 PV.',
    rows: [3, 4, 5, 4, 3],
    fixedHexes: { 2: 'oasis', 16: 'castle' },
    regionIds: {
      coastal: [0, 1, 3, 6, 7, 11, 12, 15, 17, 18],
      inner: [4, 5, 8, 9, 10, 13, 14]
    },
    regionGroups2: [
      { region: 'coastal', resourceCounts: { brick: 2, wood: 2, sheep: 3, wheat: 2, ore: 1 }, numberCounts: { 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 8: 1, 9: 1, 10: 1, 11: 1, 12: 1 } },
      { region: 'inner', priority: 1, resourceCounts: { brick: 1, wood: 1, sheep: 1, wheat: 2, ore: 2 }, numberCounts: { 3: 1, 4: 1, 5: 1, 6: 1, 8: 1, 9: 1, 10: 1 } }
    ],
    framePortLayout: FRAME_LAYOUT_BASE4,
    ports: { generic: 4, wood: 1, brick: 1, sheep: 1, wheat: 1, ore: 1 }
  },

  caravanasMercaderes4: {
    id: 'caravanasMercaderes4', family: 'tb_caravanas_mercaderes', tbCombo: true, playerCount: '4', noRobber: true, noLongestRoad: true, targetVp: 15,
    allowNumbersOnTypes: ['quarry', 'castle', 'glassworks'],
    label: 'Caravanas + Mercaderes y Bárbaros (3–4 jugadores)',
    rulesNote: '3 hexágonos de destino en triángulo + Oasis en el centro (hex 9). Las 18 casillas (incluidos los destinos: Cantera=ladrillo, Fábrica=madera, Castillo=lana) reciben fichas numéricas completas (2–12). Sin ladrón ni Gran Ruta. Meta (+2 PV): 15 PV.',
    rows: [3, 4, 5, 4, 3],
    fixedHexes: { 2: 'quarry', 7: 'castle', 18: 'glassworks', 9: 'oasis' },
    resourceCounts: { wood: 3, brick: 2, sheep: 3, wheat: 4, ore: 3 },
    numberCounts: { 2: 1, 3: 2, 4: 2, 5: 2, 6: 2, 8: 2, 9: 2, 10: 2, 11: 2, 12: 1 },
    framePortLayout: FRAME_LAYOUT_BASE4,
    ports: { generic: 4, wood: 1, brick: 1, sheep: 1, wheat: 1, ore: 1 }
  },

  barbarosMercaderes4: {
    id: 'barbarosMercaderes4', family: 'tb_barbaros_mercaderes', tbCombo: true, playerCount: '4', noRobber: true, noLongestRoad: true, noLargestArmy: true, targetVp: 14,
    label: 'Ataque Bárbaro + Mercaderes y Bárbaros (3–4 jugadores)',
    rulesNote: 'Castillo de defensa (SO, hex 16) + 3 hexágonos de destino (Cantera NE, Castillo O con 12 fijo y 1 bárbaro, Fábrica SE con 2 fijo y 1 bárbaro). Mazo de desarrollo de Ataque Bárbaro; al salir 7 se roba carta al azar sin mover bárbaro; al expulsar bárbaros se reubican en casillas no conquistadas. Sin ladrón, Gran Ruta ni Gran Ejército. Meta: 14 PV.',
    rows: [3, 4, 5, 4, 3],
    fixedHexes: { 2: 'quarry', 7: 'castle', 16: 'castle', 18: 'glassworks' },
    fixedNumbers: { 7: 12, 18: 2 },
    regionIds: {
      coastal: [0, 1, 3, 6, 11, 12, 15, 17],
      inner: [4, 5, 8, 9, 10, 13, 14]
    },
    regionGroups2: [
      { region: 'coastal', resourceCounts: { brick: 2, wood: 1, sheep: 2, wheat: 2, ore: 1 }, numberCounts: { 3: 1, 4: 1, 5: 1, 6: 1, 8: 1, 9: 1, 10: 1, 11: 1 } },
      { region: 'inner', priority: 1, resourceCounts: { brick: 1, wood: 1, sheep: 1, wheat: 2, ore: 2 }, numberCounts: { 3: 1, 4: 1, 5: 1, 6: 1, 8: 1, 9: 1, 10: 1 } }
    ],
    framePortLayout: FRAME_LAYOUT_BASE4,
    ports: { generic: 4, wood: 1, brick: 1, sheep: 1, wheat: 1, ore: 1 }
  }
};

// >>> MODULE: src/templates/explorers_pirates.js
// ============================================================
// PLANTILLAS: EXPLORADORES Y PIRATAS 6.ª ED. (2025) — ESCENARIOS 1–5
// Códigos gridMap:
//   M = isla inicial aleatoria (14 hex en 2–4j; 21 hex en 5–6j)
//   s = pasto impreso fijo del marco oeste (siempre ficha 6)
//   . = mar abierto (incluye el hexágono de mar del extremo este del marco)
//   C = hexágono Consejo de Catán (Escenarios 3, 4 y 5)
//   P = loseta inexplorada Región Loro (dorso verde)
//   G = loseta inexplorada Región Ganso (dorso naranja)
// ============================================================

const EP_FIXED_NUMS_4 = {
  '0,0': 11, '0,1': 9,
  '1,0': 3,  '1,1': 8,
  '2,0': 4,  '2,1': 10,
  '3,0': 6,  '3,1': 12, '3,2': 8,
  '4,0': 10, '4,1': 4,
  '5,0': 11, '5,1': 6,
  '6,0': 3,  '6,1': 5
};

const EP_FIXED_NUMS_6 = {
  '0,0': 2,  '0,1': 9,
  '1,0': 11, '1,1': 8,
  '2,0': 4,  '2,1': 10,
  '3,0': 10, '3,1': 3,  '3,2': 8,
  '4,0': 6,  '4,1': 5,  '4,2': 4,  '4,3': 5,
  '5,0': 3,  '5,1': 10, '5,2': 6,
  '6,0': 8,  '6,1': 4,
  '7,0': 11, '7,1': 6,
  '8,0': 12, '8,1': 9
};

const EP_RES_4 = { wood: 4, brick: 2, sheep: 3, wheat: 2, ore: 3 };
const EP_NUM_4 = { 3: 2, 4: 2, 5: 1, 6: 1, 8: 2, 9: 1, 10: 2, 11: 2, 12: 1 };

const EP_RES_6 = { wood: 5, brick: 3, sheep: 5, wheat: 3, ore: 5 };
const EP_NUM_6 = { 2: 1, 3: 2, 4: 3, 5: 2, 6: 2, 8: 3, 9: 2, 10: 3, 11: 2, 12: 1 };

const EP_TEMPLATES = {
  // ---------- ESCENARIO 1: ¡TIERRA A LA VISTA! (2–4 JUGADORES · 51 HEX) ----------
  epLandHo4: {
    id: 'epLandHo4', family: 'ep_landho', playerCount: '4', explorersPirates: true,
    noRobber: true, noPirate: true, epStartingCoast: true, targetVp: 8,
    missions: [],
    label: '1. ¡Tierra a la Vista! (2–4 jugadores)',
    rulesNote: 'Escenario introductorio 6.ª ed. (51 hex: 15 isla inicial + 8 Loro + 8 Ganso + 19 mar + 1 mar de marco). Sin ladrón, sin pirata ni puertos clásicos (comercio 3:1 con banca y 2 oro = 1 recurso). En 2 jugadores usa piezas neutrales en la isla inicial. Meta: 8 PV.',
    fogStackNote: '🦜 Pila Loro (8 boca abajo): 2 Mar, 1 Colina, 1 Bosque, 1 Pasto, 1 Campo, 2 Montañas · Fichas Loro (6): 3, 4, 5, 6, 9, 10.\n🪿 Pila Ganso (8 boca abajo): 2 Mar, 1 Colina, 1 Bosque, 1 Pasto, 2 Campos, 1 Montaña · Fichas Ganso (6): 4, 5, 8, 9, 10, 11.',
    gridMap: [
      'M M . . P P',
      'M M . . P P P',
      'M M . . P . P P',
      's M M . . . . . .',
      'M M . . G . G G',
      'M M . . G G G',
      'M M . . G G'
    ],
    fixedNumbers: EP_FIXED_NUMS_4,
    regionGroups2: [
      { region: 'main', resourceCounts: EP_RES_4, numberCounts: EP_NUM_4 }
    ],
    ports: {}
  },

  // ---------- ESCENARIO 2: GUARIDAS PIRATAS (2–4 Y 5–6 JUGADORES · 58 / 79 HEX) ----------
  epPirateLairs4: {
    id: 'epPirateLairs4', family: 'ep_lairs', playerCount: '4', explorersPirates: true,
    noRobber: true, noPirate: true, epStartingCoast: true, targetVp: 12,
    missions: ['lairs'],
    label: '2. Guaridas Piratas (2–4 jugadores)',
    rulesNote: 'Marco 6.ª ed. de 58 hex (15 isla inicial + 11 Loro + 11 Ganso + 20 mar + 1 marco). Añade barcos piratas (en suministro hasta sacar 7), tripulaciones y pista de misión Guaridas Piratas (+1 PV al Azote de Piratas). Meta: 12 PV.',
    fogStackNote: '🦜 Pila Loro (11 boca abajo): 2 Mar, 1 Colina, 1 Bosque, 1 Pasto, 1 Campo, 2 Montañas, 3 Ríos de Oro · Fichas Loro (6): 3, 4, 5, 6, 9, 10.\n🪿 Pila Ganso (11 boca abajo): 2 Mar, 1 Colina, 1 Bosque, 1 Pasto, 2 Campos, 1 Montaña, 3 Ríos de Oro · Fichas Ganso (6): 4, 5, 8, 9, 10, 11.\n🏴‍☠️ Adicionales: 6 fichas de Guarida Pirata boca abajo.',
    gridMap: [
      'M M . . P P P',
      'M M . . P P P P',
      'M M . . P P . P P',
      's M M . . . . . . .',
      'M M . . G G . G G',
      'M M . . G G G G',
      'M M . . G G G'
    ],
    fixedNumbers: EP_FIXED_NUMS_4,
    regionGroups2: [
      { region: 'main', resourceCounts: EP_RES_4, numberCounts: EP_NUM_4 }
    ],
    ports: {}
  },
  epPirateLairs6: {
    id: 'epPirateLairs6', family: 'ep_lairs', playerCount: '6', explorersPirates: true,
    noRobber: true, noPirate: true, epStartingCoast: true, targetVp: 12,
    missions: ['lairs'],
    label: '2. Guaridas Piratas (5–6 jugadores)',
    rulesNote: 'Marco 6.ª ed. 5–6j de 79 hex (22 isla inicial + 14 Loro + 14 Ganso + 28 mar + 1 marco). Usa reglas de Jugadores Emparejados (Jugador 1 + Jugador 2). Misión activa: Guaridas Piratas. Meta: 12 PV.',
    fogStackNote: '🦜 Pila Loro (14 boca abajo): 1 Mar, 1 Colina, 2 Bosques, 1 Pasto, 2 Campos, 3 Montañas, 4 Ríos de Oro · Fichas Loro (9): 2, 3, 4, 5×2, 6, 9×2, 10.\n🪿 Pila Ganso (14 boca abajo): 1 Mar, 2 Colinas, 1 Bosque, 2 Pastos, 2 Campos, 2 Montañas, 4 Ríos de Oro · Fichas Ganso (9): 3, 4×2, 5, 8, 9, 10×2, 11.\n🏴‍☠️ Adicionales: 8 fichas de Guarida Pirata boca abajo.',
    gridMap: [
      'M M . . P . P',
      'M M . . P P P P',
      'M M . . P P P P P',
      'M M M . . P . P . P',
      's M M M . . . . . . .',
      'M M M . . G . G . G',
      'M M . . G G G G G',
      'M M . . G G G G',
      'M M . . G . G'
    ],
    fixedNumbers: EP_FIXED_NUMS_6,
    regionGroups2: [
      { region: 'main', resourceCounts: EP_RES_6, numberCounts: EP_NUM_6 }
    ],
    ports: {}
  },

  // ---------- ESCENARIO 3: PECES PARA CATÁN (2–4 Y 5–6 JUGADORES · 58 / 88 HEX) ----------
  epFish4: {
    id: 'epFish4', family: 'ep_fish', playerCount: '4', explorersPirates: true,
    noRobber: true, noPirate: true, epStartingCoast: true, targetVp: 15,
    missions: ['lairs', 'fish'],
    label: '3. Peces para Catán (2–4 jugadores)',
    rulesNote: 'Marco 6.ª ed. de 58 hex (15 isla inicial + 1 Consejo de Catán + 11 Loro + 11 Ganso + 19 mar + 1 marco). Misiones activas: Guaridas Piratas y Peces para Catán (entrega cardúmenes en los anclajes del Consejo). Meta: 15 PV.',
    fogStackNote: '🦜 Pila Loro (11 boca abajo): 1 Colina, 1 Bosque, 1 Pasto, 1 Campo, 2 Montañas, 3 Ríos de Oro, 2 Bancos de Peces* · Fichas Loro (6): 3, 4, 5, 6, 9, 10.\n🪿 Pila Ganso (11 boca abajo): 1 Colina, 1 Bosque, 1 Pasto, 2 Campos, 1 Montaña, 2 Ríos de Oro, 3 Bancos de Peces · Fichas Ganso (6): 4, 5, 8, 9, 10, 11.\n🏛️ Adicionales: Consejo de Catán, 6 fichas de Guarida Pirata y 6 cardúmenes de peces (*elige 2 de los 3 bancos Loro al azar).',
    gridMap: [
      'M M . . P P P',
      'M M . . P P P P',
      'M M . . P P . P P',
      's M M C . . . . . .',
      'M M . . G G . G G',
      'M M . . G G G G',
      'M M . . G G G'
    ],
    fixedNumbers: EP_FIXED_NUMS_4,
    regionGroups2: [
      { region: 'main', resourceCounts: EP_RES_4, numberCounts: EP_NUM_4 }
    ],
    ports: {}
  },
  epFish6: {
    id: 'epFish6', family: 'ep_fish', playerCount: '6', explorersPirates: true,
    noRobber: true, noPirate: true, epStartingCoast: true, targetVp: 15,
    missions: ['lairs', 'fish'],
    label: '3. Peces para Catán (5–6 jugadores)',
    rulesNote: 'Marco 6.ª ed. 5–6j de 88 hex (22 isla inicial + 1 Consejo de Catán + 16 Loro + 16 Ganso + 32 mar + 1 marco). Misiones activas: Guaridas Piratas y Peces para Catán. Meta: 15 PV.',
    fogStackNote: '🦜 Pila Loro (16 boca abajo): 1 Colina, 2 Bosques, 1 Pasto, 2 Campos, 3 Montañas, 4 Ríos de Oro, 3 Bancos de Peces · Fichas Loro (9): 2, 3, 4, 5×2, 6, 9×2, 10.\n🪿 Pila Ganso (16 boca abajo): 2 Colinas, 1 Bosque, 2 Pastos, 2 Campos, 2 Montañas, 4 Ríos de Oro, 3 Bancos de Peces · Fichas Ganso (9): 3, 4×2, 5, 8, 9, 10×2, 11.\n🏛️ Adicionales: Consejo de Catán, 8 fichas de Guarida Pirata y 8 cardúmenes de peces.',
    gridMap: [
      'M M . . P . P P',
      'M M . . P P P P P',
      'M M . . P P P . . P',
      'M M M . . P . P P . P',
      's M M M C . . . . . . .',
      'M M M . . G . G G . G',
      'M M . . G G G . . G',
      'M M . . G G G G G',
      'M M . . G . G G'
    ],
    fixedNumbers: EP_FIXED_NUMS_6,
    regionGroups2: [
      { region: 'main', resourceCounts: EP_RES_6, numberCounts: EP_NUM_6 }
    ],
    ports: {}
  },

  // ---------- ESCENARIO 4: ESPECIAS PARA CATÁN (2–4 Y 5–6 JUGADORES · 65 / 88 HEX) ----------
  epSpices4: {
    id: 'epSpices4', family: 'ep_spices', playerCount: '4', explorersPirates: true,
    noRobber: true, noPirate: true, epStartingCoast: true, targetVp: 15,
    missions: ['fish', 'spices'],
    label: '4. Especias para Catán (2–4 jugadores)',
    rulesNote: 'Marco 6.ª ed. de 65 hex (15 isla inicial + 1 Consejo de Catán + 13 Loro + 13 Ganso + 22 mar + 1 marco). Misiones activas: Peces para Catán y Especias para Catán (sin Guaridas Piratas; los poblados de especias otorgan habilidades permanentes). Meta: 15 PV.',
    fogStackNote: '🦜 Pila Loro (13 boca abajo): 1 Mar, 1 Colina, 1 Bosque, 1 Pasto, 1 Campo, 2 Montañas, 3 Bancos de Peces, 3 Granjas de Especias · Fichas Loro (6): 3, 4, 5, 6, 9, 10.\n🪿 Pila Ganso (13 boca abajo): 1 Mar, 1 Colina, 1 Bosque, 1 Pasto, 2 Campos, 1 Montaña, 3 Bancos de Peces, 3 Granjas de Especias · Fichas Ganso (6): 4, 5, 8, 9, 10, 11.\n🌶️ Adicionales: Consejo de Catán, 6 cardúmenes de peces y 24 sacos de especias.',
    gridMap: [
      'M M . . P P P P',
      'M M . . P P P P P',
      'M M . . P P . . P P',
      's M M C . . . . . . .',
      'M M . . G G . . G G',
      'M M . . G G G G G',
      'M M . . G G G G'
    ],
    fixedNumbers: EP_FIXED_NUMS_4,
    regionGroups2: [
      { region: 'main', resourceCounts: EP_RES_4, numberCounts: EP_NUM_4 }
    ],
    ports: {}
  },
  epSpices6: {
    id: 'epSpices6', family: 'ep_spices', playerCount: '6', explorersPirates: true,
    noRobber: true, noPirate: true, epStartingCoast: true, targetVp: 15,
    missions: ['fish', 'spices'],
    label: '4. Especias para Catán (5–6 jugadores)',
    rulesNote: 'Marco 6.ª ed. 5–6j de 88 hex (22 isla inicial + 1 Consejo de Catán + 16 Loro + 16 Ganso + 32 mar + 1 marco). Misiones activas: Peces para Catán y Especias para Catán (sin Guaridas Piratas). Meta: 15 PV.',
    fogStackNote: '🦜 Pila Loro (16 boca abajo): 1 Mar, 1 Colina, 2 Bosques, 1 Pasto, 2 Campos, 3 Montañas, 3 Bancos de Peces, 3 Granjas de Especias · Fichas Loro (9): 2, 3, 4, 5×2, 6, 9×2, 10.\n🪿 Pila Ganso (16 boca abajo): 1 Mar, 2 Colinas, 1 Bosque, 2 Pastos, 2 Campos, 2 Montañas, 3 Bancos de Peces, 3 Granjas de Especias · Fichas Ganso (9): 3, 4×2, 5, 8, 9, 10×2, 11.\n🌶️ Adicionales: Consejo de Catán, 8 cardúmenes de peces y 36 sacos de especias.',
    gridMap: [
      'M M . . P . P P',
      'M M . . P P P P P',
      'M M . . P P P . . P',
      'M M M . . P . P P . P',
      's M M M C . . . . . . .',
      'M M M . . G . G G . G',
      'M M . . G G G . . G',
      'M M . . G G G G G',
      'M M . . G . G G'
    ],
    fixedNumbers: EP_FIXED_NUMS_6,
    regionGroups2: [
      { region: 'main', resourceCounts: EP_RES_6, numberCounts: EP_NUM_6 }
    ],
    ports: {}
  },

  // ---------- ESCENARIO 5: EXPLORADORES Y PIRATAS (2–4 Y 5–6 JUGADORES · 72 / 97 HEX) ----------
  epFull4: {
    id: 'epFull4', family: 'ep_full', playerCount: '4', explorersPirates: true,
    noRobber: true, noPirate: true, epStartingCoast: true, targetVp: 17,
    missions: ['lairs', 'fish', 'spices'],
    label: '5. Exploradores y Piratas (2–4 jugadores)',
    rulesNote: 'Campaña completa 6.ª ed. de 72 hex (15 isla inicial + 1 Consejo de Catán + 16 Loro + 16 Ganso + 23 mar + 1 marco). Las 3 misiones activas simultáneamente (Guaridas Piratas, Peces y Especias) con sus 3 losetas de bono +1 PV. Meta: 17 PV.',
    fogStackNote: '🦜 Pila Loro (16 boca abajo, devuelve 1 mar): 1 Mar, 1 Colina, 1 Bosque, 1 Pasto, 1 Campo, 2 Montañas, 3 Ríos de Oro, 3 Bancos de Peces, 3 Granjas de Especias · Fichas Loro (6): 3, 4, 5, 6, 9, 10.\n🪿 Pila Ganso (16 boca abajo, devuelve 1 mar): 1 Mar, 1 Colina, 1 Bosque, 1 Pasto, 2 Campos, 1 Montaña, 3 Ríos de Oro, 3 Bancos de Peces, 3 Granjas de Especias · Fichas Ganso (6): 4, 5, 8, 9, 10, 11.\n🧭 Adicionales: Consejo de Catán, 6 Guaridas Piratas, 6 cardúmenes y 24 sacos de especias.',
    gridMap: [
      'M M . . P P P P P',
      'M M . . P P P P P P',
      'M M . . P P . P . P P',
      's M M C . . . . . . . .',
      'M M . . G G . G . G G',
      'M M . . G G G G G G',
      'M M . . G G G G G'
    ],
    fixedNumbers: EP_FIXED_NUMS_4,
    regionGroups2: [
      { region: 'main', resourceCounts: EP_RES_4, numberCounts: EP_NUM_4 }
    ],
    ports: {}
  },
  epFull6: {
    id: 'epFull6', family: 'ep_full', playerCount: '6', explorersPirates: true,
    noRobber: true, noPirate: true, epStartingCoast: true, targetVp: 17,
    missions: ['lairs', 'fish', 'spices'],
    label: '5. Exploradores y Piratas (5–6 jugadores)',
    rulesNote: 'Campaña completa 6.ª ed. 5–6j de 97 hex (22 isla inicial + 1 Consejo de Catán + 20 Loro + 20 Ganso + 33 mar* + 1 marco). Las 3 misiones activas y reglas de Jugadores Emparejados. Meta: 17 PV.',
    fogStackNote: '🦜 Pila Loro (20 boca abajo): 1 Mar, 1 Colina, 2 Bosques, 1 Pasto, 2 Campos, 3 Montañas, 4 Ríos de Oro, 3 Bancos de Peces, 3 Granjas de Especias · Fichas Loro (9): 2, 3, 4, 5×2, 6, 9×2, 10.\n🪿 Pila Ganso (20 boca abajo): 1 Mar, 2 Colinas, 1 Bosque, 2 Pastos, 2 Campos, 2 Montañas, 4 Ríos de Oro, 3 Bancos de Peces, 3 Granjas de Especias · Fichas Ganso (9): 3, 4×2, 5, 8, 9, 10×2, 11.\n🧭 Adicionales: Consejo de Catán, 8 Guaridas Piratas, 8 cardúmenes y 36 sacos de especias (*usa 1 mar Loro o Ganso como 33.º mar visible).',
    gridMap: [
      'M M . . P . P . P',
      'M M . . P P P P P P',
      'M M . . P P P P P P P',
      'M M M . . P . P . P . P',
      's M M M C . . . . . . . .',
      'M M M . . G . G . G . G',
      'M M . . G G G G G G G',
      'M M . . G G G G G G',
      'M M . . G . G . G'
    ],
    fixedNumbers: EP_FIXED_NUMS_6,
    regionGroups2: [
      { region: 'main', resourceCounts: EP_RES_6, numberCounts: EP_NUM_6 }
    ],
    ports: {}
  }
};

// >>> MODULE: src/templates/seafarers_tb.js
// ============================================================
// PLANTILLAS: NAVEGANTES + MERCADERES Y BÁRBAROS (6.ª ED. 2025)
// 17 combinaciones oficiales (27 plantillas 3–4 jugadores)
// ============================================================
const SEAFARERS_TB_TEMPLATES = {
  // ---------- 1. RÍOS DE CATÁN + NAVEGANTES ----------
  riosRumbo3: {
    id: 'riosRumbo3', family: 'nav_rios_rumbo', baseSeafarersFamily: 'rumbo', playerCount: '3',
    seafarers: true, seafarersTb: true, tbScenario: 'rios', targetVp: 14, pirateOnFrame: 'E',
    label: 'Ríos + 1. Rumbo a Nuevas Orillas (3 jugadores)',
    rulesNote: '2 losetas de río en la isla principal (4 hex: Montaña→Colina→Pasto→Pantano y 3 hex: Montaña→Colina→Pantano) con pantanos en la costa. 12 hexágonos numerados en isla principal + 8 islotes con ficha doble 2/12. Los ríos auríferos producen cartas de recurso (no monedas de oro). Meta: 14 PV.',
    gridMap: [
      'I I I I',
      '. . . I I',
      '. M M . I I',
      'M M M . I',
      'M M M S . I',
      'M M M . I',
      'M S . I'
    ],
    riverCoords: [[[3, 0], [4, 1], [5, 1], [6, 1]], [[2, 2], [3, 2], [4, 3]]],
    fixedHexCoords: { '3,0': 'ore', '4,1': 'brick', '5,1': 'sheep', '2,2': 'ore', '3,2': 'brick' },
    regionGroups2: [
      { region: 'main', resourceCounts: { wood: 3, brick: 2, sheep: 2, wheat: 3, ore: 2 }, numberCounts: { '2/12': 1, 3: 1, 4: 1, 5: 1, 6: 2, 8: 2, 9: 1, 10: 2, 11: 1 } },
      { region: 'islote', resourceCounts: { gold: 2, wheat: 1, brick: 2, ore: 2, sheep: 1, water: 4 }, numberCounts: { 3: 1, 4: 2, 5: 1, 8: 1, 9: 1, 10: 1, 12: 1 } }
    ],
    portRegions: ['main'],
    portPattern: { style: 'perimeter', minGap: 1, preferredGaps: [2, 3] },
    officialPorts: [
      { r: 2, c: 1, dir: 'W',  type: 'wheat' },
      { r: 2, c: 2, dir: 'E',  type: 'generic' },
      { r: 4, c: 3, dir: 'NE', type: 'sheep' },
      { r: 6, c: 1, dir: 'E',  type: 'generic' },
      { r: 6, c: 1, dir: 'SW', type: 'wood' },
      { r: 6, c: 0, dir: 'W',  type: 'brick' },
      { r: 4, c: 0, dir: 'SW', type: 'generic' },
      { r: 4, c: 0, dir: 'NW', type: 'ore' }
    ],
    ports: { generic: 3, wood: 1, brick: 1, sheep: 1, wheat: 1, ore: 1 }
  },

  riosRumbo4: {
    id: 'riosRumbo4', family: 'nav_rios_rumbo', baseSeafarersFamily: 'rumbo', playerCount: '4',
    seafarers: true, seafarersTb: true, tbScenario: 'rios', targetVp: 14, pirateOnFrame: 'E',
    label: 'Ríos + 1. Rumbo a Nuevas Orillas (4 jugadores)',
    rulesNote: '2 losetas de río en la isla principal de 19 hexágonos (sin desierto). Ficha doble 2/12 en isla principal. El ladrón inicia en un pantano. Los ríos auríferos dan cartas de recurso (no oro). Meta: 14 PV.',
    gridMap: [
      'I I I I I',
      '. . . . I I',
      '. M M M . I I',
      'S M M M . I',
      'M M M M M . I',
      'S M M M . I',
      'M M M . I'
    ],
    riverCoords: [[[3, 3], [3, 2], [3, 1], [3, 0]], [[5, 2], [5, 1], [5, 0]]],
    fixedHexCoords: { '3,3': 'ore', '3,2': 'brick', '3,1': 'sheep', '5,2': 'ore', '5,1': 'brick' },
    regionGroups2: [
      { region: 'main', resourceCounts: { wood: 4, brick: 3, sheep: 3, wheat: 4, ore: 3 }, numberCounts: { 3: 2, 4: 2, 5: 2, 6: 2, 8: 2, 9: 2, 10: 2, 11: 2, '2/12': 1 } },
      { region: 'islote', resourceCounts: { gold: 2, wheat: 1, brick: 2, ore: 2, sheep: 1, wood: 1, water: 4 }, numberCounts: { 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 8: 1, 9: 1, 10: 1, 11: 1 } }
    ],
    portRegions: ['main'],
    portPattern: { style: 'perimeter', minGap: 1, preferredGaps: [2, 3] },
    officialPorts: [
      { r: 2, c: 1, dir: 'W',  type: 'generic' },
      { r: 2, c: 3, dir: 'NW', type: 'ore' },
      { r: 3, c: 3, dir: 'NE', type: 'generic' },
      { r: 4, c: 4, dir: 'SE', type: 'wheat' },
      { r: 6, c: 2, dir: 'E',  type: 'generic' },
      { r: 6, c: 1, dir: 'SW', type: 'wood' },
      { r: 6, c: 0, dir: 'W',  type: 'generic' },
      { r: 4, c: 0, dir: 'SW', type: 'brick' },
      { r: 4, c: 0, dir: 'NW', type: 'sheep' }
    ],
    ports: { generic: 4, wood: 1, brick: 1, sheep: 1, wheat: 1, ore: 1 }
  },

  riosOceania3: {
    id: 'riosOceania3', family: 'nav_rios_oceania', baseSeafarersFamily: 'oceania', playerCount: '3',
    seafarers: true, seafarersTb: true, tbScenario: 'rios', targetVp: 12, pirateOnFrame: 'SE_CORNER',
    label: 'Ríos + 3. Oceanía (3 jugadores)',
    rulesNote: 'Río de 3 hexágonos en isla NE y río de 4 hexágonos en isla SO. 12 hexágonos numerados boca arriba con 2 fichas dobles (3/12 en NE y 2/11 en SO). Zona de niebla intacta (oros dan cartas de recurso). Meta: 12 PV.',
    fogStackNote: '12 hexes (2 mar, 2 oro, 2 colinas, 1 bosque, 1 pasto, 2 campos, 2 montañas) + 10 fichas (3×2, 4, 5, 6, 8, 9, 10, 11, 12)',
    gridMap: [
      'F F . M M',
      'F F F . M M',
      '. . . F . M S',
      'M M . F . M',
      '. M M . F . .',
      '. M M . F F',
      '. S . F F'
    ],
    riverCoords: [[[0, 4], [1, 5], [2, 6]], [[3, 0], [4, 1], [5, 1], [6, 1]]],
    fixedHexCoords: { '0,4': 'ore', '1,5': 'brick', '3,0': 'ore', '4,1': 'brick', '5,1': 'sheep' },
    regionGroups2: [
      { region: 'main', resourceCounts: { wood: 3, sheep: 3, wheat: 2, brick: 2, ore: 2 }, numberCounts: { '3/12': 1, '2/11': 1, 4: 1, 5: 2, 6: 2, 8: 2, 9: 2, 10: 1 } }
    ],
    portRegions: ['main'],
    portPattern: { style: 'per_island', minPerIsland: 3, preferOuterFrame: true, minGap: 1 },
    officialPorts: [
      { r: 0, c: 3, dir: 'NE', type: 'generic' },
      { r: 0, c: 4, dir: 'E',  type: 'sheep' },
      { r: 2, c: 6, dir: 'NE', type: 'wheat' },
      { r: 3, c: 5, dir: 'E',  type: 'generic' },
      { r: 5, c: 2, dir: 'SE', type: 'brick' },
      { r: 6, c: 1, dir: 'W',  type: 'generic' },
      { r: 4, c: 1, dir: 'SW', type: 'wood' },
      { r: 3, c: 0, dir: 'SW', type: 'ore' }
    ],
    ports: { generic: 3, wood: 1, brick: 1, sheep: 1, wheat: 1, ore: 1 }
  },

  riosOceania4: {
    id: 'riosOceania4', family: 'nav_rios_oceania', baseSeafarersFamily: 'oceania', playerCount: '4',
    seafarers: true, seafarersTb: true, tbScenario: 'rios', targetVp: 12, pirateOnFrame: 'S_RIGHT',
    label: 'Ríos + 3. Oceanía (4 jugadores)',
    rulesNote: 'Río de 4 hexágonos en isla NE y río de 3 hexágonos en isla SO. 15 hexágonos numerados boca arriba con 1 ficha doble (2/12). El ladrón inicia en un pantano. Zona de niebla intacta. Meta: 12 PV.',
    fogStackNote: '12 hexes (2 mar, 2 oro, 2 colinas, 1 bosque, 1 pasto, 2 campos, 2 montañas) + 10 fichas (3, 4, 5, 6, 8, 9, 10, 11×2, 12)',
    gridMap: [
      'F . M M M',
      'F F . M M M',
      '. . F . . M M',
      'M . F F . S',
      'M M . F F . M',
      'M M . F F .',
      'M S . F F'
    ],
    riverCoords: [[[0, 3], [1, 4], [2, 5], [3, 5]], [[4, 1], [5, 1], [6, 1]]],
    fixedHexCoords: { '0,3': 'ore', '1,4': 'brick', '2,5': 'sheep', '4,1': 'ore', '5,1': 'brick' },
    regionGroups2: [
      { region: 'main', resourceCounts: { wood: 4, sheep: 3, wheat: 2, brick: 3, ore: 3 }, numberCounts: { '2/12': 1, 3: 1, 4: 2, 5: 2, 6: 2, 8: 2, 9: 2, 10: 2, 11: 1 } }
    ],
    portRegions: ['main'],
    portPattern: { style: 'per_island', minPerIsland: 4, preferOuterFrame: true, minGap: 1 },
    officialPorts: [
      { r: 0, c: 2, dir: 'NE', type: 'sheep' },
      { r: 0, c: 4, dir: 'NW', type: 'wheat' },
      { r: 0, c: 4, dir: 'E',  type: 'generic' },
      { r: 2, c: 6, dir: 'NE', type: 'brick' },
      { r: 4, c: 6, dir: 'NE', type: 'generic' },
      { r: 6, c: 0, dir: 'SE', type: 'generic' },
      { r: 6, c: 0, dir: 'W',  type: 'generic' },
      { r: 4, c: 0, dir: 'SW', type: 'ore' },
      { r: 3, c: 0, dir: 'W',  type: 'wood' }
    ],
    ports: { generic: 4, wood: 1, brick: 1, sheep: 1, wheat: 1, ore: 1 }
  },

  riosDesierto3: {
    id: 'riosDesierto3', family: 'nav_rios_desierto', baseSeafarersFamily: 'desierto', playerCount: '3',
    seafarers: true, seafarersTb: true, tbScenario: 'rios', targetVp: 14, pirateOnFrame: 'N_LEFT',
    label: 'Ríos + 4. A Través del Desierto (3 jugadores)',
    rulesNote: '2 variantes oficiales: Versión #1 (los dos pantanos reemplazan 2 desiertos, queda 1 desierto con el ladrón, sin ficha doble) y Versión #2 (cinturón de 3 desiertos intacto, río de 3 hex en la franja NO y ficha doble 2/12). Meta: 14 PV.',
    gridVariants: [
      {
        variantName: 'Versión #1 (ríos reemplazan 2 desiertos · 1 desierto)',
        gridMap: [
          'I S . I',
          'I DR M . I',
          'I S M M . I',
          '. M M . I',
          'M M M M . I',
          'M M M . I',
          'M M . I'
        ],
        riverCoords: [[[5, 2], [4, 2], [3, 1], [2, 1]], [[2, 3], [1, 2], [0, 1]]],
        fixedHexCoords: { '5,2': 'ore', '4,2': 'brick', '3,1': 'sheep', '2,3': 'ore', '1,2': 'brick' },
        regionGroups2: [
          { region: 'main', resourceCounts: { wood: 4, brick: 4, sheep: 3, wheat: 1, ore: 2 }, numberCounts: { 2: 1, 3: 1, 4: 2, 5: 1, 6: 2, 8: 2, 9: 2, 10: 2, 11: 1 } },
          { region: 'islote', resourceCounts: { gold: 2, wheat: 2, ore: 2, wood: 1, sheep: 1, water: 2 }, numberCounts: { 3: 1, 4: 1, 5: 2, 6: 1, 8: 1, 9: 1, 12: 1 } }
        ]
      },
      {
        variantName: 'Versión #2 (3 desiertos intactos · ficha 2/12)',
        gridMap: [
          'I D . I',
          'I DR S . I',
          'S D M M . I',
          '. M M . I',
          'M M M M . I',
          'M M M . I',
          'M M . I'
        ],
        riverCoords: [[[4, 1], [3, 1], [2, 2], [1, 2]], [[0, 0], [1, 0], [2, 0]]],
        fixedHexCoords: { '4,1': 'ore', '3,1': 'brick', '2,2': 'sheep', '0,0': 'ore', '1,0': 'brick' },
        regionGroups2: [
          { region: 'main', resourceCounts: { wood: 3, brick: 3, sheep: 3, wheat: 2, ore: 2 }, numberCounts: { '2/12': 1, 3: 1, 4: 1, 5: 1, 6: 2, 8: 2, 9: 2, 10: 2, 11: 1 } },
          { region: 'islote', resourceCounts: { gold: 1, wheat: 1, ore: 3, brick: 1, sheep: 1, water: 2 }, numberCounts: { 3: 1, 4: 1, 5: 2, 8: 1, 9: 1, 12: 1 } }
        ]
      }
    ],
    portRegions: ['main'],
    portPattern: { style: 'perimeter', minGap: 1, preferredGaps: [1, 2, 3] },
    officialPorts: [
      { r: 1, c: 2, dir: 'NE', type: 'wood' },
      { r: 4, c: 3, dir: 'NE', type: 'generic' },
      { r: 4, c: 3, dir: 'SE', type: 'generic' },
      { r: 6, c: 1, dir: 'E',  type: 'generic' },
      { r: 6, c: 0, dir: 'SE', type: 'brick' },
      { r: 6, c: 0, dir: 'W',  type: 'ore' },
      { r: 4, c: 0, dir: 'SW', type: 'sheep' },
      { r: 4, c: 1, dir: 'NW', type: 'wheat' }
    ],
    ports: { generic: 3, wood: 1, brick: 1, sheep: 1, wheat: 1, ore: 1 }
  },

  riosDesierto4: {
    id: 'riosDesierto4', family: 'nav_rios_desierto', baseSeafarersFamily: 'desierto', playerCount: '4',
    seafarers: true, seafarersTb: true, tbScenario: 'rios', targetVp: 14, pirateOnFrame: 'N_LEFT',
    label: 'Ríos + 4. A Través del Desierto (4 jugadores)',
    rulesNote: '2 variantes oficiales: Versión #1 (los dos pantanos reemplazan 2 desiertos, queda 1 desierto con el ladrón, sin ficha doble) y Versión #2 (cinturón de 3 desiertos intacto, río de 3 hex en la franja NO y ficha doble 2/12). Meta: 14 PV.',
    gridVariants: [
      {
        variantName: 'Versión #1 (ríos reemplazan 2 desiertos · 1 desierto)',
        gridMap: [
          'I S M . I',
          'I DR M M . I',
          'I S M M M . I',
          '. M M M . I',
          'M M M M . I I',
          'M M M . . I',
          '. M . I I'
        ],
        riverCoords: [[[5, 2], [4, 2], [3, 1], [2, 1]], [[2, 3], [1, 2], [0, 1]]],
        fixedHexCoords: { '5,2': 'ore', '4,2': 'brick', '3,1': 'sheep', '2,3': 'ore', '1,2': 'brick' },
        regionGroups2: [
          { region: 'main', resourceCounts: { wood: 5, brick: 4, sheep: 4, wheat: 2, ore: 2 }, numberCounts: { 3: 2, 4: 2, 5: 2, 6: 2, 8: 2, 9: 2, 10: 2, 11: 2, 12: 1 } },
          { region: 'islote', resourceCounts: { gold: 2, wheat: 3, brick: 1, ore: 3, sheep: 1, water: 2 }, numberCounts: { 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 8: 1, 9: 1, 10: 1, 11: 1, 12: 1 } }
        ]
      },
      {
        variantName: 'Versión #2 (3 desiertos intactos · ficha 2/12)',
        gridMap: [
          'I D M . I',
          'I DR M S . I',
          'S D M M M . I',
          '. M M M . I',
          'M M M M . I I',
          'M M M . . I',
          '. M . I I'
        ],
        riverCoords: [[[4, 2], [3, 2], [2, 3], [1, 3]], [[0, 0], [1, 0], [2, 0]]],
        fixedHexCoords: { '4,2': 'ore', '3,2': 'brick', '2,3': 'sheep', '0,0': 'ore', '1,0': 'brick' },
        regionGroups2: [
          { region: 'main', resourceCounts: { wood: 4, brick: 3, sheep: 4, wheat: 2, ore: 3 }, numberCounts: { '2/12': 1, 3: 2, 4: 2, 5: 2, 6: 2, 8: 2, 9: 2, 10: 2, 11: 1 } },
          { region: 'islote', resourceCounts: { gold: 1, wheat: 2, brick: 2, ore: 3, sheep: 1, water: 2 }, numberCounts: { 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 9: 1, 10: 1, 11: 1, 12: 1 } }
        ]
      }
    ],
    portRegions: ['main'],
    portPattern: { style: 'perimeter', minGap: 1, preferredGaps: [1, 2, 3] },
    officialPorts: [
      { r: 0, c: 2, dir: 'E',  type: 'brick' },
      { r: 2, c: 4, dir: 'NE', type: 'generic' },
      { r: 2, c: 4, dir: 'SE', type: 'generic' },
      { r: 4, c: 3, dir: 'SE', type: 'generic' },
      { r: 6, c: 1, dir: 'E',  type: 'wood' },
      { r: 6, c: 1, dir: 'SW', type: 'generic' },
      { r: 5, c: 0, dir: 'SE', type: 'ore' },
      { r: 5, c: 0, dir: 'W',  type: 'wheat' },
      { r: 3, c: 1, dir: 'W',  type: 'sheep' }
    ],
    ports: { generic: 4, wood: 1, brick: 1, sheep: 1, wheat: 1, ore: 1 }
  },

  riosPueblo4: {
    id: 'riosPueblo4', family: 'nav_rios_pueblo', baseSeafarersFamily: 'pueblo', playerCount: '4',
    seafarers: true, seafarersTb: true, tbScenario: 'rios', targetVp: 13,
    dynamicRivers: { lengths: [4, 3], region: 'main' },
    label: 'Ríos + 5. El Pueblo Perdido (3–4 jugadores)',
    rulesNote: '2 losetas de río colocadas dinámicamente sin tocarse y con pantanos al mar. 16 hexágonos numerados con las fichas 2 y 12 apiladas en los números más bajos (2/11 y 11/12). El ladrón inicia en el desierto/pantano. Meta: 13 PV.',
    gridMap: [
      'g! o! .P D! o! h!',
      '. . . . . . .',
      'M M M M M E . s!',
      'M M M M M E .',
      'M M M M M E . w!',
      '. . . . . . .',
      'D! b! . b! DR! g!'
    ],
    tribalRewards: [
      { r: 0, c: 0, icon: '🃏', label: 'Dev' },
      { r: 0, c: 1, icon: '🏆', label: '1 PV' },
      { r: 0, c: 3, icon: '🏆', label: '1 PV' },
      { r: 0, c: 5, icon: '🃏', label: 'Dev' },
      { r: 2, c: 7, icon: '🏆', label: '1 PV' },
      { r: 4, c: 7, icon: '🏆', label: '1 PV' },
      { r: 6, c: 0, icon: '🃏', label: 'Dev' },
      { r: 6, c: 1, icon: '🏆', label: '1 PV' },
      { r: 6, c: 3, icon: '🏆', label: '1 PV' },
      { r: 6, c: 5, icon: '🃏', label: 'Dev' }
    ],
    regionGroups2: [
      { region: 'main', resourceCounts: { wood: 4, brick: 3, sheep: 3, wheat: 3, ore: 3, swamp: 2 }, numberCounts: { 3: 2, 4: 2, 5: 2, 6: 2, 8: 2, 9: 2, 10: 2, '2/11': 1, '11/12': 1 } }
    ],
    portRegions: ['islote'],
    portPattern: { style: 'per_island', minPerIsland: 1, preferOuterFrame: true, minGap: 1 },
    officialPorts: [
      { r: 0, c: 0, dir: 'NW' },
      { r: 0, c: 3, dir: 'NW' },
      { r: 2, c: 7, dir: 'NE' },
      { r: 4, c: 7, dir: 'SE' },
      { r: 6, c: 3, dir: 'SE' },
      { r: 6, c: 0, dir: 'SW' }
    ],
    ports: { generic: 1, wood: 1, brick: 1, sheep: 1, wheat: 1, ore: 1 }
  },

  riosNuevoMundo4: {
    id: 'riosNuevoMundo4', family: 'nav_rios_nuevomundo', baseSeafarersFamily: 'nuevomundo', playerCount: '4',
    seafarers: true, seafarersTb: true, tbScenario: 'rios', targetVp: 12, pirateOnFrame: 'W',
    dynamicRivers: { lengths: [4, 3], region: 'land' },
    label: 'Ríos + 9. Un Nuevo Mundo (3–4 jugadores)',
    rulesNote: 'Archipiélago libre con 2 losetas de río sin tocarse y pantanos hacia el marco/mar. Conserva 23 hexágonos numerables con las 23 fichas completas (sin ficha doble). El ladrón inicia en un pantano. Meta: 12 PV.',
    gridMap: [
      'L L L L L',
      'L L L L L L',
      'L L L L L L L',
      'L L L L L L',
      'L L L L L L L',
      'L L L L L L',
      'L L L L L'
    ],
    regionGroups2: [
      { region: 'land', resourceCounts: { wood: 5, brick: 4, sheep: 5, wheat: 5, ore: 4, swamp: 2, water: 17 }, numberCounts: { 2: 1, 3: 3, 4: 3, 5: 3, 6: 2, 8: 2, 9: 3, 10: 3, 11: 2, 12: 1 } }
    ],
    portPattern: { style: 'any_coast', minGap: 1 },
    ports: { generic: 5, wood: 1, brick: 1, sheep: 1, wheat: 1, ore: 1 }
  },

  // ---------- 2. LA RUTA DE LAS CARAVANAS + NAVEGANTES (+2 PV) ----------
  caravanasRumbo3: {
    id: 'caravanasRumbo3', family: 'nav_caravanas_rumbo', baseSeafarersFamily: 'rumbo', playerCount: '3',
    seafarers: true, seafarersTb: true, tbScenario: 'caravanas', targetVp: 16, robberOffBoard: true, pirateOnFrame: 'E',
    label: 'Caravanas + 1. Rumbo a Nuevas Orillas (3 jugadores)',
    rulesNote: 'Oasis / Abrevadero en el centro de la isla principal; ficha doble 2/12 en el islote. El ladrón inicia fuera del tablero. Las caravanas no cruzan el mar. Meta ampliada (+2 PV): 16 PV.',
    gridMap: [
      'I I I I',
      '. . . I I',
      '. M M . I I',
      'M M M . I',
      'M O M M . I',
      'M M M . I',
      'M M . I'
    ],
    regionGroups2: [
      { region: 'main', resourceCounts: { wood: 3, brick: 2, sheep: 3, wheat: 3, ore: 2 }, numberCounts: { 3: 1, 4: 1, 5: 2, 6: 2, 8: 2, 9: 1, 10: 2, 11: 2 } },
      { region: 'islote', resourceCounts: { gold: 2, wheat: 1, brick: 2, ore: 2, sheep: 1, water: 4 }, numberCounts: { '2/12': 1, 3: 1, 4: 2, 5: 1, 8: 1, 9: 1, 10: 1 } }
    ],
    portRegions: ['main'],
    portPattern: { style: 'perimeter', minGap: 1, preferredGaps: [2, 3] },
    officialPorts: [
      { r: 2, c: 1, dir: 'W',  type: 'wheat' },
      { r: 2, c: 2, dir: 'E',  type: 'generic' },
      { r: 4, c: 3, dir: 'NE', type: 'sheep' },
      { r: 6, c: 1, dir: 'E',  type: 'generic' },
      { r: 6, c: 1, dir: 'SW', type: 'wood' },
      { r: 6, c: 0, dir: 'W',  type: 'brick' },
      { r: 4, c: 0, dir: 'SW', type: 'generic' },
      { r: 4, c: 0, dir: 'NW', type: 'ore' }
    ],
    ports: { generic: 3, wood: 1, brick: 1, sheep: 1, wheat: 1, ore: 1 }
  },

  caravanasRumbo4: {
    id: 'caravanasRumbo4', family: 'nav_caravanas_rumbo', baseSeafarersFamily: 'rumbo', playerCount: '4',
    seafarers: true, seafarersTb: true, tbScenario: 'caravanas', targetVp: 16, robberOffBoard: true, pirateOnFrame: 'E',
    label: 'Caravanas + 1. Rumbo a Nuevas Orillas (4 jugadores)',
    rulesNote: 'El Oasis reemplaza el desierto en la isla principal. El ladrón inicia fuera del tablero. Meta ampliada (+2 PV): 16 PV.',
    gridMap: [
      'I I I I I',
      '. . . . I I',
      '. M M M . I I',
      'M M M M . I',
      'M M O M M . I',
      'M M M M . I',
      'M M M . I'
    ],
    regionGroups2: [
      { region: 'main', resourceCounts: { wood: 4, brick: 3, sheep: 4, wheat: 4, ore: 3 }, numberCounts: { 2: 1, 3: 2, 4: 2, 5: 2, 6: 2, 8: 2, 9: 2, 10: 2, 11: 2, 12: 1 } },
      { region: 'islote', resourceCounts: { gold: 2, wheat: 1, brick: 2, ore: 2, sheep: 1, wood: 1, water: 4 }, numberCounts: { 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 8: 1, 9: 1, 10: 1, 11: 1 } }
    ],
    portRegions: ['main'],
    portPattern: { style: 'perimeter', minGap: 1, preferredGaps: [2, 3] },
    officialPorts: [
      { r: 2, c: 1, dir: 'W',  type: 'generic' },
      { r: 2, c: 3, dir: 'NW', type: 'ore' },
      { r: 3, c: 3, dir: 'NE', type: 'generic' },
      { r: 4, c: 4, dir: 'SE', type: 'wheat' },
      { r: 6, c: 2, dir: 'E',  type: 'generic' },
      { r: 6, c: 1, dir: 'SW', type: 'wood' },
      { r: 6, c: 0, dir: 'W',  type: 'generic' },
      { r: 4, c: 0, dir: 'SW', type: 'brick' },
      { r: 4, c: 0, dir: 'NW', type: 'sheep' }
    ],
    ports: { generic: 4, wood: 1, brick: 1, sheep: 1, wheat: 1, ore: 1 }
  },

  caravanasIslas3: {
    id: 'caravanasIslas3', family: 'nav_caravanas_islas', baseSeafarersFamily: 'islas', playerCount: '3',
    seafarers: true, seafarersTb: true, tbScenario: 'caravanas', noDesert: true, noLowOnWoodSheep: true,
    noPirate: true, robberOffBoard: true, targetVp: 15,
    label: 'Caravanas + 2. Las Cuatro Islas (3 jugadores)',
    rulesNote: 'El Oasis ocupa la casilla central de mar rodeado por las 4 islas. Se retira el barco pirata y el ladrón inicia fuera del tablero. Bosques y Pastos no reciben 2, 3, 11 ni 12. Meta (+2 PV): 15 PV.',
    gridMap: [
      '. . L L',
      'L L . L L',
      'L L . L L .',
      '. . O . .',
      'L L L . L L',
      'L L . L L',
      'L . . .'
    ],
    regionGroups2: [
      { region: 'land', resourceCounts: { wood: 4, brick: 4, sheep: 4, wheat: 4, ore: 4 }, numberCounts: { 2: 1, 3: 2, 4: 2, 5: 3, 6: 2, 8: 2, 9: 3, 10: 2, 11: 2, 12: 1 } }
    ],
    portRegions: ['land'],
    portPattern: { style: 'per_island', minPerIsland: 2, minGap: 2 },
    officialPorts: [
      { r: 2, c: 0, dir: 'NW', type: 'generic' },
      { r: 1, c: 1, dir: 'SE', type: 'ore' },
      { r: 1, c: 4, dir: 'NE', type: 'generic' },
      { r: 2, c: 4, dir: 'SW', type: 'brick' },
      { r: 4, c: 5, dir: 'SE', type: 'wheat' },
      { r: 5, c: 3, dir: 'NW', type: 'generic' },
      { r: 4, c: 0, dir: 'NE', type: 'wood' },
      { r: 4, c: 0, dir: 'SW', type: 'generic' },
      { r: 5, c: 1, dir: 'SE', type: 'sheep' }
    ],
    ports: { generic: 4, wood: 1, brick: 1, sheep: 1, wheat: 1, ore: 1 }
  },

  caravanasIslas4: {
    id: 'caravanasIslas4', family: 'nav_caravanas_islas', baseSeafarersFamily: 'islas', playerCount: '4',
    seafarers: true, seafarersTb: true, tbScenario: 'caravanas', noDesert: true, noLowOnWoodSheep: true,
    noPirate: true, robberOffBoard: true, targetVp: 15,
    label: 'Caravanas + 2. Las Cuatro Islas (4 jugadores)',
    rulesNote: 'El Oasis ocupa la casilla central de mar entre las 4 islas (6/5/7/5). Se retira el barco pirata y el ladrón inicia fuera del tablero. Meta (+2 PV): 15 PV.',
    gridMap: [
      'L L . L',
      'L L . L L',
      'L L . L L .',
      '. . O . .',
      'L L L . L L',
      'L L . L L',
      'L L . L'
    ],
    regionGroups2: [
      { region: 'land', resourceCounts: { wood: 5, brick: 4, sheep: 5, wheat: 5, ore: 4 }, numberCounts: { 2: 1, 3: 2, 4: 3, 5: 3, 6: 2, 8: 2, 9: 3, 10: 3, 11: 3, 12: 1 } }
    ],
    portRegions: ['land'],
    portPattern: { style: 'per_island', minPerIsland: 2, minGap: 2 },
    ports: { generic: 4, wood: 1, brick: 1, sheep: 1, wheat: 1, ore: 1 }
  },

  caravanasDesierto3: {
    id: 'caravanasDesierto3', family: 'nav_caravanas_desierto', baseSeafarersFamily: 'desierto', playerCount: '3',
    seafarers: true, seafarersTb: true, tbScenario: 'caravanas', targetVp: 16, robberOffBoard: true, pirateOnFrame: 'N_LEFT',
    label: 'Caravanas + 4. A Través del Desierto (3 jugadores)',
    rulesNote: 'El Oasis reemplaza 1 campo en la isla principal y apila el 2 sobre el 12 (2/12 en islote). El ladrón inicia fuera del tablero. Meta (+2 PV): 16 PV.',
    gridMap: [
      'I D . I',
      'I DR M . I',
      'I D M M . I',
      '. M M . I',
      'M M O M . I',
      'M M M . I',
      'M M . I'
    ],
    regionGroups2: [
      { region: 'main', resourceCounts: { wood: 4, brick: 3, sheep: 3, wheat: 1, ore: 2 }, numberCounts: { 3: 1, 4: 2, 5: 1, 6: 2, 8: 2, 9: 2, 10: 2, 11: 1 } },
      { region: 'islote', resourceCounts: { gold: 2, wheat: 2, ore: 2, wood: 1, sheep: 1, water: 2 }, numberCounts: { '2/12': 1, 3: 1, 4: 1, 5: 2, 6: 1, 8: 1, 9: 1 } }
    ],
    portRegions: ['main'],
    portPattern: { style: 'perimeter', minGap: 1, preferredGaps: [1, 2, 3] },
    officialPorts: [
      { r: 1, c: 2, dir: 'NE', type: 'wood' },
      { r: 4, c: 3, dir: 'NE', type: 'generic' },
      { r: 4, c: 3, dir: 'SE', type: 'generic' },
      { r: 6, c: 1, dir: 'E',  type: 'generic' },
      { r: 6, c: 0, dir: 'SE', type: 'brick' },
      { r: 6, c: 0, dir: 'W',  type: 'ore' },
      { r: 4, c: 0, dir: 'SW', type: 'sheep' },
      { r: 4, c: 1, dir: 'NW', type: 'wheat' }
    ],
    ports: { generic: 3, wood: 1, brick: 1, sheep: 1, wheat: 1, ore: 1 }
  },

  caravanasDesierto4: {
    id: 'caravanasDesierto4', family: 'nav_caravanas_desierto', baseSeafarersFamily: 'desierto', playerCount: '4',
    seafarers: true, seafarersTb: true, tbScenario: 'caravanas', targetVp: 16, robberOffBoard: true, pirateOnFrame: 'N_LEFT',
    label: 'Caravanas + 4. A Través del Desierto (4 jugadores)',
    rulesNote: 'El Oasis reemplaza 1 colina en la isla principal y apila el 11 sobre el 2 (2/11 en islote). El ladrón inicia fuera del tablero. Meta (+2 PV): 16 PV.',
    gridMap: [
      'I D M . I',
      'I DR M M . I',
      'I D M M M . I',
      '. M O M . I',
      'M M M M . I I',
      'M M M . . I',
      '. M . I I'
    ],
    regionGroups2: [
      { region: 'main', resourceCounts: { wood: 5, brick: 3, sheep: 4, wheat: 2, ore: 2 }, numberCounts: { 3: 2, 4: 2, 5: 2, 6: 2, 8: 2, 9: 2, 10: 2, 11: 1, 12: 1 } },
      { region: 'islote', resourceCounts: { gold: 2, wheat: 3, brick: 1, ore: 3, sheep: 1, water: 2 }, numberCounts: { '2/11': 1, 3: 1, 4: 1, 5: 1, 6: 1, 8: 1, 9: 1, 10: 1, 11: 1, 12: 1 } }
    ],
    portRegions: ['main'],
    portPattern: { style: 'perimeter', minGap: 1, preferredGaps: [1, 2, 3] },
    officialPorts: [
      { r: 0, c: 2, dir: 'E',  type: 'brick' },
      { r: 2, c: 4, dir: 'NE', type: 'generic' },
      { r: 2, c: 4, dir: 'SE', type: 'generic' },
      { r: 4, c: 3, dir: 'SE', type: 'generic' },
      { r: 6, c: 1, dir: 'E',  type: 'wood' },
      { r: 6, c: 1, dir: 'SW', type: 'generic' },
      { r: 5, c: 0, dir: 'SE', type: 'ore' },
      { r: 5, c: 0, dir: 'W',  type: 'wheat' },
      { r: 3, c: 1, dir: 'W',  type: 'sheep' }
    ],
    ports: { generic: 4, wood: 1, brick: 1, sheep: 1, wheat: 1, ore: 1 }
  },

  caravanasPueblo4: {
    id: 'caravanasPueblo4', family: 'nav_caravanas_pueblo', baseSeafarersFamily: 'pueblo', playerCount: '4',
    seafarers: true, seafarersTb: true, tbScenario: 'caravanas', targetVp: 15,
    label: 'Caravanas + 5. El Pueblo Perdido (3–4 jugadores)',
    rulesNote: 'El Oasis reemplaza 1 campo en la isla principal con ficha doble 2/12. El ladrón inicia SOBRE el Oasis. Meta (+2 PV): 15 PV.',
    gridMap: [
      'g! o! .P D! o! h!',
      '. . . . . . .',
      'M M M M M E . s!',
      'M M OR M M E .',
      'M M M M M E . w!',
      '. . . . . . .',
      'D! b! . b! D! g!'
    ],
    tribalRewards: [
      { r: 0, c: 0, icon: '🃏', label: 'Dev' },
      { r: 0, c: 1, icon: '🏆', label: '1 PV' },
      { r: 0, c: 3, icon: '🏆', label: '1 PV' },
      { r: 0, c: 5, icon: '🃏', label: 'Dev' },
      { r: 2, c: 7, icon: '🏆', label: '1 PV' },
      { r: 4, c: 7, icon: '🏆', label: '1 PV' },
      { r: 6, c: 0, icon: '🃏', label: 'Dev' },
      { r: 6, c: 1, icon: '🏆', label: '1 PV' },
      { r: 6, c: 3, icon: '🏆', label: '1 PV' },
      { r: 6, c: 5, icon: '🃏', label: 'Dev' }
    ],
    regionGroups2: [
      { region: 'main', resourceCounts: { wood: 4, brick: 3, sheep: 4, wheat: 3, ore: 3 }, numberCounts: { '2/12': 1, 3: 2, 4: 2, 5: 2, 6: 2, 8: 2, 9: 2, 10: 2, 11: 2 } }
    ],
    portRegions: ['islote'],
    portPattern: { style: 'per_island', minPerIsland: 1, preferOuterFrame: true, minGap: 1 },
    officialPorts: [
      { r: 0, c: 0, dir: 'NW' },
      { r: 0, c: 3, dir: 'NW' },
      { r: 2, c: 7, dir: 'NE' },
      { r: 4, c: 7, dir: 'SE' },
      { r: 6, c: 3, dir: 'SE' },
      { r: 6, c: 0, dir: 'SW' }
    ],
    ports: { generic: 1, wood: 1, brick: 1, sheep: 1, wheat: 1, ore: 1 }
  },

  caravanasNuevoMundo4: {
    id: 'caravanasNuevoMundo4', family: 'nav_caravanas_nuevomundo', baseSeafarersFamily: 'nuevomundo', playerCount: '4',
    seafarers: true, seafarersTb: true, tbScenario: 'caravanas', noDesert: true,
    robberOffBoard: true, targetVp: 14, pirateOnFrame: 'W',
    label: 'Caravanas + 9. Un Nuevo Mundo (3–4 jugadores)',
    rulesNote: 'Archipiélago libre con el Oasis en el centro (en lugar de 1 casilla de mar). El ladrón inicia fuera del tablero. Meta (+2 PV): 14 PV.',
    gridMap: [
      'L L L L L',
      'L L L L L L',
      'L L L L L L L',
      'L L L O L L',
      'L L L L L L L',
      'L L L L L L',
      'L L L L L'
    ],
    regionGroups2: [
      { region: 'land', resourceCounts: { wood: 5, brick: 4, sheep: 5, wheat: 5, ore: 4, water: 18 }, numberCounts: { 2: 1, 3: 3, 4: 3, 5: 3, 6: 2, 8: 2, 9: 3, 10: 3, 11: 2, 12: 1 } }
    ],
    portRegions: ['land'],
    portPattern: { style: 'any_coast', minGap: 1 },
    ports: { generic: 5, wood: 1, brick: 1, sheep: 1, wheat: 1, ore: 1 }
  },

  // ---------- 3. EL ATAQUE DE LOS BÁRBAROS + NAVEGANTES ----------
  barbarosRumbo3: {
    id: 'barbarosRumbo3', family: 'nav_barbaros_rumbo', baseSeafarersFamily: 'rumbo', playerCount: '3',
    seafarers: true, seafarersTb: true, tbScenario: 'ataquebarbaros', noRobber: true, noPirate: true, targetVp: 14,
    label: 'Ataque Bárbaro + 1. Rumbo a Nuevas Orillas (3 jugadores)',
    rulesNote: 'Castillo fijo en esquina SO de la isla principal. 9 hexágonos costeros con números únicos (incl. 2/12) para el desembarco bárbaro + 4 interiores (4, 5, 9, 10). Sin ladrón ni pirata; bárbaros y caballeros permanecen en la isla principal. Meta: 14 PV.',
    gridMap: [
      'I I I I',
      '. . . I I',
      '. A A . I I',
      'A N A . I',
      'A N N A . I',
      'A N A . I',
      'K A . I'
    ],
    regionGroups2: [
      { region: 'coastal', resourceCounts: { brick: 2, wood: 2, sheep: 2, wheat: 2, ore: 1 }, numberCounts: { 3: 1, 4: 1, 5: 1, 6: 1, 8: 1, 9: 1, 10: 1, 11: 1, '2/12': 1 } },
      { region: 'inner', priority: 1, resourceCounts: { wood: 1, sheep: 1, wheat: 1, ore: 1 }, numberCounts: { 4: 1, 5: 1, 9: 1, 10: 1 } },
      { region: 'islote', resourceCounts: { gold: 2, wheat: 1, brick: 2, ore: 2, sheep: 1, water: 4 }, numberCounts: { 3: 1, 4: 2, 5: 1, 8: 1, 9: 1, 10: 1, 12: 1 } }
    ],
    portRegions: ['coastal'],
    portPattern: { style: 'perimeter', minGap: 1, preferredGaps: [2, 3] },
    officialPorts: [
      { r: 2, c: 1, dir: 'W',  type: 'wheat' },
      { r: 2, c: 2, dir: 'E',  type: 'generic' },
      { r: 4, c: 3, dir: 'NE', type: 'sheep' },
      { r: 6, c: 1, dir: 'E',  type: 'generic' },
      { r: 6, c: 1, dir: 'SW', type: 'wood' },
      { r: 6, c: 0, dir: 'W',  type: 'brick' },
      { r: 4, c: 0, dir: 'SW', type: 'generic' },
      { r: 4, c: 0, dir: 'NW', type: 'ore' }
    ],
    ports: { generic: 3, wood: 1, brick: 1, sheep: 1, wheat: 1, ore: 1 }
  },

  barbarosRumbo4: {
    id: 'barbarosRumbo4', family: 'nav_barbaros_rumbo', baseSeafarersFamily: 'rumbo', playerCount: '4',
    seafarers: true, seafarersTb: true, tbScenario: 'ataquebarbaros', noRobber: true, noPirate: true, targetVp: 14,
    label: 'Ataque Bárbaro + 1. Rumbo a Nuevas Orillas (4 jugadores)',
    rulesNote: 'La isla principal sigue el montaje oficial de Ataque Bárbaro (Castillo en esquina SO, Desierto en NE, 10 costeros con 2–12 únicos + 7 interiores). Sin ladrón ni pirata. Meta: 14 PV.',
    gridMap: [
      'I I I I I',
      '. . . . I I',
      '. A A D . I I',
      'A N N A . I',
      'A N N N A . I',
      'A N N A . I',
      'K A A . I'
    ],
    regionGroups2: [
      { region: 'coastal', resourceCounts: { brick: 2, wood: 2, sheep: 3, wheat: 2, ore: 1 }, numberCounts: { 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 8: 1, 9: 1, 10: 1, 11: 1, 12: 1 } },
      { region: 'inner', priority: 1, resourceCounts: { brick: 1, wood: 1, sheep: 1, wheat: 2, ore: 2 }, numberCounts: { 3: 1, 4: 1, 5: 1, 6: 1, 8: 1, 9: 1, 10: 1 } },
      { region: 'islote', resourceCounts: { gold: 2, wheat: 1, brick: 2, ore: 2, sheep: 1, wood: 1, water: 4 }, numberCounts: { 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 8: 1, 9: 1, 10: 1, 11: 1 } }
    ],
    portRegions: ['coastal'],
    portPattern: { style: 'perimeter', minGap: 1, preferredGaps: [2, 3] },
    officialPorts: [
      { r: 2, c: 1, dir: 'W',  type: 'generic' },
      { r: 2, c: 3, dir: 'NW', type: 'ore' },
      { r: 3, c: 3, dir: 'NE', type: 'generic' },
      { r: 4, c: 4, dir: 'SE', type: 'wheat' },
      { r: 6, c: 2, dir: 'E',  type: 'generic' },
      { r: 6, c: 1, dir: 'SW', type: 'wood' },
      { r: 6, c: 0, dir: 'W',  type: 'generic' },
      { r: 4, c: 0, dir: 'SW', type: 'brick' },
      { r: 4, c: 0, dir: 'NW', type: 'sheep' }
    ],
    ports: { generic: 4, wood: 1, brick: 1, sheep: 1, wheat: 1, ore: 1 }
  },

  barbarosDesierto3: {
    id: 'barbarosDesierto3', family: 'nav_barbaros_desierto', baseSeafarersFamily: 'desierto', playerCount: '3',
    seafarers: true, seafarersTb: true, tbScenario: 'ataquebarbaros', noRobber: true, noPirate: true, targetVp: 14,
    label: 'Ataque Bárbaro + 4. A Través del Desierto (3 jugadores)',
    rulesNote: 'Castillo fijo en la costa oeste; 9 hexágonos costeros con números únicos (2–5, 8–12; inician bárbaros en 2 y 12) + 4 interiores (6, 8, 9, 11) + 3 desiertos. Sin ladrón ni pirata. Meta: 14 PV.',
    gridMap: [
      'I D . I',
      'I D A . I',
      'I D N A . I',
      '. A A . I',
      'K N N A . I',
      'A N A . I',
      'A A . I'
    ],
    regionGroups2: [
      { region: 'coastal', resourceCounts: { wood: 3, brick: 2, sheep: 2, wheat: 1, ore: 1 }, numberCounts: { 2: 1, 3: 1, 4: 1, 5: 1, 8: 1, 9: 1, 10: 1, 11: 1, 12: 1 } },
      { region: 'inner', priority: 1, resourceCounts: { wood: 1, brick: 1, sheep: 1, ore: 1 }, numberCounts: { 6: 1, 8: 1, 9: 1, 11: 1 } },
      { region: 'islote', resourceCounts: { gold: 2, wheat: 2, ore: 2, wood: 1, sheep: 1, water: 2 }, numberCounts: { 3: 1, 4: 1, 5: 2, 6: 1, 8: 1, 9: 1, 12: 1 } }
    ],
    portRegions: ['coastal'],
    portPattern: { style: 'perimeter', minGap: 1, preferredGaps: [1, 2, 3] },
    officialPorts: [
      { r: 1, c: 2, dir: 'NE', type: 'wood' },
      { r: 4, c: 3, dir: 'NE', type: 'generic' },
      { r: 4, c: 3, dir: 'SE', type: 'generic' },
      { r: 6, c: 1, dir: 'E',  type: 'generic' },
      { r: 6, c: 0, dir: 'SE', type: 'brick' },
      { r: 6, c: 0, dir: 'W',  type: 'ore' },
      { r: 4, c: 0, dir: 'SW', type: 'sheep' },
      { r: 4, c: 1, dir: 'NW', type: 'wheat' }
    ],
    ports: { generic: 3, wood: 1, brick: 1, sheep: 1, wheat: 1, ore: 1 }
  },

  barbarosDesierto4: {
    id: 'barbarosDesierto4', family: 'nav_barbaros_desierto', baseSeafarersFamily: 'desierto', playerCount: '4',
    seafarers: true, seafarersTb: true, tbScenario: 'ataquebarbaros', noRobber: true, noPirate: true, targetVp: 14,
    label: 'Ataque Bárbaro + 4. A Través del Desierto (4 jugadores)',
    rulesNote: 'Castillo fijo en la bahía centro-oeste de la isla principal; 11 hexágonos costeros + 5 interiores + 3 desiertos. Sin ladrón ni pirata. Meta: 14 PV.',
    gridMap: [
      'I D A . I',
      'I D A A . I',
      'I D N N A . I',
      '. K N A . I',
      'A N N A . I I',
      'A A A . . I',
      '. A . I I'
    ],
    regionGroups2: [
      { region: 'coastal', resourceCounts: { wood: 3, brick: 3, sheep: 3, wheat: 1, ore: 1 }, numberCounts: { 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 8: 1, 9: 1, 10: 1, 11: 2, 12: 1 } },
      { region: 'inner', priority: 1, resourceCounts: { wood: 1, brick: 1, sheep: 1, wheat: 1, ore: 1 }, numberCounts: { 3: 1, 5: 1, 8: 1, 9: 1, 10: 1 } },
      { region: 'islote', resourceCounts: { gold: 2, wheat: 3, brick: 1, ore: 3, sheep: 1, water: 2 }, numberCounts: { 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 8: 1, 9: 1, 10: 1, 11: 1, 12: 1 } }
    ],
    portRegions: ['coastal'],
    portPattern: { style: 'perimeter', minGap: 1, preferredGaps: [1, 2, 3] },
    officialPorts: [
      { r: 0, c: 2, dir: 'E',  type: 'brick' },
      { r: 2, c: 4, dir: 'NE', type: 'generic' },
      { r: 2, c: 4, dir: 'SE', type: 'generic' },
      { r: 4, c: 3, dir: 'SE', type: 'generic' },
      { r: 6, c: 1, dir: 'E',  type: 'wood' },
      { r: 6, c: 1, dir: 'SW', type: 'generic' },
      { r: 5, c: 0, dir: 'SE', type: 'ore' },
      { r: 5, c: 0, dir: 'W',  type: 'wheat' },
      { r: 3, c: 1, dir: 'W',  type: 'sheep' }
    ],
    ports: { generic: 4, wood: 1, brick: 1, sheep: 1, wheat: 1, ore: 1 }
  },

  barbarosPueblo4: {
    id: 'barbarosPueblo4', family: 'nav_barbaros_pueblo', baseSeafarersFamily: 'pueblo', playerCount: '4',
    seafarers: true, seafarersTb: true, tbScenario: 'ataquebarbaros', noRobber: true, noPirate: true, targetVp: 13,
    label: 'Ataque Bárbaro + 5. El Pueblo Perdido (3–4 jugadores)',
    rulesNote: 'Castillo en el extremo oeste y Desierto en el extremo este de la isla principal; 12 hexágonos costeros con dos 2 y dos 12 (donde inician 4 bárbaros) + 4 interiores. Recompensas tribales intactas. Sin ladrón ni pirata. Meta: 13 PV.',
    gridMap: [
      'g! o! . D! o! h!',
      '. . . . . . .',
      'A A A A A A . s!',
      'K N N N N D .',
      'A A A A A A . w!',
      '. . . . . . .',
      'D! b! . b! D! g!'
    ],
    tribalRewards: [
      { r: 0, c: 0, icon: '🃏', label: 'Dev' },
      { r: 0, c: 1, icon: '🏆', label: '1 PV' },
      { r: 0, c: 3, icon: '🏆', label: '1 PV' },
      { r: 0, c: 5, icon: '🃏', label: 'Dev' },
      { r: 2, c: 7, icon: '🏆', label: '1 PV' },
      { r: 4, c: 7, icon: '🏆', label: '1 PV' },
      { r: 6, c: 0, icon: '🃏', label: 'Dev' },
      { r: 6, c: 1, icon: '🏆', label: '1 PV' },
      { r: 6, c: 3, icon: '🏆', label: '1 PV' },
      { r: 6, c: 5, icon: '🃏', label: 'Dev' }
    ],
    regionGroups2: [
      { region: 'coastal', resourceCounts: { wood: 3, brick: 2, sheep: 2, wheat: 2, ore: 3 }, numberCounts: { 2: 2, 3: 1, 4: 1, 5: 1, 6: 1, 8: 1, 9: 1, 10: 1, 11: 1, 12: 2 } },
      { region: 'inner', priority: 1, resourceCounts: { wood: 1, brick: 1, sheep: 1, wheat: 1 }, numberCounts: { 4: 1, 5: 1, 6: 1, 8: 1 } }
    ],
    portRegions: ['islote'],
    portPattern: { style: 'per_island', minPerIsland: 1, preferOuterFrame: true, minGap: 1 },
    officialPorts: [
      { r: 0, c: 0, dir: 'NW' },
      { r: 0, c: 3, dir: 'NW' },
      { r: 2, c: 7, dir: 'NE' },
      { r: 4, c: 7, dir: 'SE' },
      { r: 6, c: 3, dir: 'SE' },
      { r: 6, c: 0, dir: 'SW' }
    ],
    ports: { generic: 1, wood: 1, brick: 1, sheep: 1, wheat: 1, ore: 1 }
  },

  barbarosPiratas4: {
    id: 'barbarosPiratas4', family: 'nav_barbaros_piratas', baseSeafarersFamily: 'piratas', playerCount: '4',
    seafarers: true, seafarersTb: true, tbScenario: 'ataquebarbaros', noRobber: true, noPirate: true, targetVp: 12,
    label: 'Ataque Bárbaro + 7. Las Islas Piratas (3–4 jugadores)',
    rulesNote: 'Se usan las cartas de desarrollo de Ataque Bárbaro sin bárbaros ni Castillo inicial; ambos poblados iniciales son poblados normales. 16 hexágonos en isla este con ficha doble 2/12. Sin ladrón ni pirata (regla general Ataque Bárbaro + Navegantes). Meta: 12 PV + fortaleza.',
    gridMap: [
      'I I . . M M',
      'b . . D . M M',
      'I . I D . M M M',
      '. . . . . M M',
      'I . . D . M M M',
      'b . . s . M M',
      'I I . . M M'
    ],
    pirateFortresses: [{ r: 0, c: 0 }, { r: 2, c: 0 }, { r: 4, c: 0 }, { r: 6, c: 0 }],
    piratePath: [[6, 3], [5, 4], [4, 4], [3, 3], [2, 4], [1, 4], [0, 3], [0, 2], [1, 2], [2, 1], [3, 2], [4, 2], [5, 2], [6, 2]],
    regionGroups2: [
      { region: 'main', resourceCounts: { wood: 4, brick: 3, sheep: 3, wheat: 3, ore: 3 }, numberCounts: { '2/12': 1, 3: 1, 4: 2, 5: 3, 6: 1, 8: 2, 9: 3, 10: 2, 11: 1 } },
      { region: 'islote', resourceCounts: { gold: 2, ore: 2, wheat: 2, sheep: 1 }, numberCounts: { 3: 1, 4: 1, 6: 2, 8: 1, 10: 1, 11: 1 } }
    ],
    portRegions: ['main'],
    portPattern: { style: 'outer_frame', minGap: 1, preferredGaps: [1, 2, 3] },
    officialPorts: [
      { r: 0, c: 4, dir: 'NW' },
      { r: 0, c: 5, dir: 'NW' },
      { r: 0, c: 5, dir: 'E' },
      { r: 1, c: 6, dir: 'E' },
      { r: 3, c: 6, dir: 'E' },
      { r: 4, c: 7, dir: 'SE' },
      { r: 5, c: 6, dir: 'SE' },
      { r: 6, c: 4, dir: 'SE' }
    ],
    ports: { generic: 3, wood: 1, brick: 1, sheep: 1, wheat: 1, ore: 1 }
  },

  barbarosMaravillas4: {
    id: 'barbarosMaravillas4', family: 'nav_barbaros_maravillas', baseSeafarersFamily: 'maravillas', playerCount: '4',
    seafarers: true, seafarersTb: true, tbScenario: 'ataquebarbaros', noRobber: true, noPirate: true,
    noRedAdjacentToDesert: true, targetVp: 12,
    label: 'Ataque Bárbaro + 8. Las Maravillas de Catán (3–4 jugadores)',
    rulesNote: 'Castillo fijo en el centro de la isla principal; 20 hexágonos en isla principal con ficha doble 2/12. Los 3 desiertos inician conquistados con 12 bárbaros cada uno (se toman de allí en lugar de la reserva). Sin ladrón ni pirata. Meta: 12 PV o Maravilla.',
    gridMap: [
      'I I . I . .',
      '. . . M . D .',
      'M M M M M M D .',
      'M M K M M D .',
      'M M . . M . . I',
      '. M . M M . I',
      'M . M M . I'
    ],
    wonderMarkers: [
      { r: 2, c: 5, icon: '🧱', label: 'Muralla' },
      { r: 3, c: 4, icon: '🧱', label: 'Muralla' },
      { r: 5, c: 2, icon: '🌉', label: 'Puente' }
    ],
    regionGroups2: [
      { region: 'main', resourceCounts: { wood: 4, brick: 4, sheep: 4, wheat: 4, ore: 4 }, numberCounts: { '2/12': 1, 3: 3, 4: 2, 5: 2, 6: 2, 8: 2, 9: 3, 10: 2, 11: 3 } },
      { region: 'islote', allowRedOnGold: true, resourceCounts: { gold: 2, brick: 1, ore: 1, wood: 1, wheat: 1 }, numberCounts: { 2: 1, 4: 1, 5: 1, 6: 1, 8: 1, 10: 1 } }
    ],
    portRegions: ['main'],
    portPattern: { style: 'perimeter', minGap: 1, preferredGaps: [2, 3, 4] },
    officialPorts: [
      { r: 2, c: 1, dir: 'NW' },
      { r: 2, c: 3, dir: 'NW' },
      { r: 2, c: 4, dir: 'NE' },
      { r: 5, c: 4, dir: 'NE' },
      { r: 5, c: 4, dir: 'SE' },
      { r: 6, c: 2, dir: 'SE' },
      { r: 3, c: 1, dir: 'SE' },
      { r: 5, c: 1, dir: 'W' },
      { r: 3, c: 0, dir: 'W' }
    ],
    ports: { generic: 4, wood: 1, brick: 1, sheep: 1, wheat: 1, ore: 1 }
  },

  // ---------- 4. MERCADERES Y BÁRBAROS + NAVEGANTES (+3 PV) ----------
  mbRumbo3: {
    id: 'mbRumbo3', family: 'nav_mb_rumbo', baseSeafarersFamily: 'rumbo', playerCount: '3',
    seafarers: true, seafarersTb: true, tbScenario: 'mercaderes', noRobber: true, noPirate: true,
    noLongestRoad: true, targetVp: 17,
    label: 'Mercaderes y Bárbaros + 1. Rumbo a Nuevas Orillas (3 jugadores)',
    rulesNote: 'Cuadrícula completa de 42 hexágonos: Cantera (NE), Castillo (O), Fábrica de Vidrio (SE) y 4 desiertos en la isla principal (el Oasis/Abrevadero en SO actúa como 4.º desierto; 12 hexágonos numerados) + 8 islotes con 2/12. Carromatos cruzan aristas de mar (2 PM sin barco, 1 PM con barco propio). Sin ladrón, pirata ni Gran Ruta. Meta (+3 PV): 17 PV.',
    gridMap: [
      'I I I I I',
      '. . . . I I',
      '. M M Q . I I',
      'M M D M . I',
      'K M D M M . I',
      'M D M M . I',
      'O M V . I'
    ],
    regionGroups2: [
      { region: 'main', resourceCounts: { wood: 3, brick: 2, sheep: 3, wheat: 2, ore: 2 }, numberCounts: { 3: 1, 4: 2, 5: 2, 6: 1, 8: 2, 9: 2, 10: 1, 11: 1 } },
      { region: 'islote', resourceCounts: { gold: 1, wheat: 1, brick: 2, ore: 2, sheep: 1, wood: 1, water: 5 }, numberCounts: { '2/12': 1, 3: 1, 4: 1, 5: 1, 6: 1, 8: 1, 9: 1, 10: 1 } }
    ],
    portRegions: ['main'],
    portPattern: { style: 'perimeter', minGap: 1, preferredGaps: [2, 3] },
    officialPorts: [
      { r: 2, c: 1, dir: 'W',  type: 'generic' },
      { r: 2, c: 3, dir: 'NW', type: 'ore' },
      { r: 3, c: 3, dir: 'NE', type: 'generic' },
      { r: 4, c: 4, dir: 'SE', type: 'wheat' },
      { r: 6, c: 2, dir: 'E',  type: 'generic' },
      { r: 6, c: 1, dir: 'SW', type: 'wood' },
      { r: 6, c: 0, dir: 'W',  type: 'generic' },
      { r: 4, c: 0, dir: 'SW', type: 'brick' },
      { r: 4, c: 0, dir: 'NW', type: 'sheep' }
    ],
    ports: { generic: 4, wood: 1, brick: 1, sheep: 1, wheat: 1, ore: 1 }
  },

  mbRumbo4: {
    id: 'mbRumbo4', family: 'nav_mb_rumbo', baseSeafarersFamily: 'rumbo', playerCount: '4',
    seafarers: true, seafarersTb: true, tbScenario: 'mercaderes', noRobber: true, noPirate: true,
    noLongestRoad: true, targetVp: 17,
    label: 'Mercaderes y Bárbaros + 1. Rumbo a Nuevas Orillas (4 jugadores)',
    rulesNote: 'Cantera (NE), Castillo (O) y Fábrica de Vidrio (SE) en la isla principal (16 hexágonos numerados sin 2/12) + 9 islotes con ficha doble 2/12. Sin ladrón, pirata ni Gran Ruta. Meta (+3 PV): 17 PV.',
    gridMap: [
      'I I I I I',
      '. . . . I I',
      '. M M Q . I I',
      'M M M M . I',
      'K M M M M . I',
      'M M M M . I',
      'M M V . I'
    ],
    regionGroups2: [
      { region: 'main', resourceCounts: { wood: 4, brick: 3, sheep: 3, wheat: 3, ore: 3 }, numberCounts: { 3: 2, 4: 2, 5: 2, 6: 2, 8: 2, 9: 2, 10: 2, 11: 2 } },
      { region: 'islote', resourceCounts: { gold: 2, wheat: 1, brick: 2, ore: 2, sheep: 1, wood: 1, water: 4 }, numberCounts: { '2/12': 1, 3: 1, 4: 1, 5: 1, 6: 1, 8: 1, 9: 1, 10: 1, 11: 1 } }
    ],
    portRegions: ['main'],
    portPattern: { style: 'perimeter', minGap: 1, preferredGaps: [2, 3] },
    officialPorts: [
      { r: 2, c: 1, dir: 'W',  type: 'generic' },
      { r: 2, c: 3, dir: 'NW', type: 'ore' },
      { r: 3, c: 3, dir: 'NE', type: 'generic' },
      { r: 4, c: 4, dir: 'SE', type: 'wheat' },
      { r: 6, c: 2, dir: 'E',  type: 'generic' },
      { r: 6, c: 1, dir: 'SW', type: 'wood' },
      { r: 6, c: 0, dir: 'W',  type: 'generic' },
      { r: 4, c: 0, dir: 'SW', type: 'brick' },
      { r: 4, c: 0, dir: 'NW', type: 'sheep' }
    ],
    ports: { generic: 4, wood: 1, brick: 1, sheep: 1, wheat: 1, ore: 1 }
  },

  mbDesierto3: {
    id: 'mbDesierto3', family: 'nav_mb_desierto', baseSeafarersFamily: 'desierto', playerCount: '3',
    seafarers: true, seafarersTb: true, tbScenario: 'mercaderes', noRobber: true, noPirate: true,
    noLongestRoad: true, targetVp: 17,
    label: 'Mercaderes y Bárbaros + 4. A Través del Desierto (3 jugadores)',
    rulesNote: 'Cantera en la franja NO (al oeste del desierto), Castillo en costa este y Fábrica de Vidrio en SO (12 hexágonos numerados en isla principal) + 3 desiertos + 7 islotes. Sin ladrón, pirata ni Gran Ruta. Meta (+3 PV): 17 PV.',
    gridMap: [
      'I D . I',
      'Q D M . I',
      'I D M M . I',
      '. M M . I',
      'M M M K . I',
      'V M M . I',
      'M M . I'
    ],
    regionGroups2: [
      { region: 'main', resourceCounts: { wood: 3, brick: 2, sheep: 3, wheat: 2, ore: 2 }, numberCounts: { 2: 1, 3: 1, 4: 2, 5: 1, 6: 2, 8: 2, 9: 1, 10: 1, 11: 1 } },
      { region: 'islote', resourceCounts: { gold: 2, wheat: 1, ore: 2, wood: 1, sheep: 1, water: 2 }, numberCounts: { 4: 1, 5: 2, 6: 1, 8: 1, 9: 1, 12: 1 } }
    ],
    portRegions: ['main'],
    portPattern: { style: 'perimeter', minGap: 1, preferredGaps: [1, 2, 3] },
    officialPorts: [
      { r: 1, c: 2, dir: 'NE', type: 'wood' },
      { r: 4, c: 3, dir: 'NE', type: 'generic' },
      { r: 4, c: 3, dir: 'SE', type: 'generic' },
      { r: 6, c: 1, dir: 'E',  type: 'generic' },
      { r: 6, c: 0, dir: 'SE', type: 'brick' },
      { r: 6, c: 0, dir: 'W',  type: 'ore' },
      { r: 4, c: 0, dir: 'SW', type: 'sheep' },
      { r: 4, c: 1, dir: 'NW', type: 'wheat' }
    ],
    ports: { generic: 3, wood: 1, brick: 1, sheep: 1, wheat: 1, ore: 1 }
  },

  mbDesierto4: {
    id: 'mbDesierto4', family: 'nav_mb_desierto', baseSeafarersFamily: 'desierto', playerCount: '4',
    seafarers: true, seafarersTb: true, tbScenario: 'mercaderes', noRobber: true, noPirate: true,
    noLongestRoad: true, targetVp: 17,
    label: 'Mercaderes y Bárbaros + 4. A Través del Desierto (4 jugadores)',
    rulesNote: 'Cantera en la franja NO (al oeste del desierto), Castillo en costa este y Fábrica de Vidrio en SO (15 hexágonos numerados en isla principal) + 3 desiertos + 9 islotes. Sin ladrón, pirata ni Gran Ruta. Meta (+3 PV): 17 PV.',
    gridMap: [
      'I D M . I',
      'Q D M M . I',
      'I D M M M . I',
      '. M M K . I',
      'M M M M . I I',
      'V M M . . I',
      '. M . I I'
    ],
    regionGroups2: [
      { region: 'main', resourceCounts: { wood: 4, brick: 3, sheep: 3, wheat: 3, ore: 2 }, numberCounts: { 3: 1, 4: 2, 5: 2, 6: 2, 8: 2, 9: 1, 10: 2, 11: 2, 12: 1 } },
      { region: 'islote', resourceCounts: { gold: 2, wheat: 3, brick: 1, ore: 2, sheep: 1, water: 2 }, numberCounts: { 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 8: 1, 9: 1, 10: 1, 12: 1 } }
    ],
    portRegions: ['main'],
    portPattern: { style: 'perimeter', minGap: 1, preferredGaps: [1, 2, 3] },
    officialPorts: [
      { r: 0, c: 2, dir: 'E',  type: 'brick' },
      { r: 2, c: 4, dir: 'NE', type: 'generic' },
      { r: 2, c: 4, dir: 'SE', type: 'generic' },
      { r: 4, c: 3, dir: 'SE', type: 'generic' },
      { r: 6, c: 1, dir: 'E',  type: 'wood' },
      { r: 6, c: 1, dir: 'SW', type: 'generic' },
      { r: 5, c: 0, dir: 'SE', type: 'ore' },
      { r: 5, c: 0, dir: 'W',  type: 'wheat' },
      { r: 3, c: 1, dir: 'W',  type: 'sheep' }
    ],
    ports: { generic: 4, wood: 1, brick: 1, sheep: 1, wheat: 1, ore: 1 }
  }
};

// >>> MODULE: src/templates/normalize.js
// ============================================================
// NORMALIZACIÓN AUTOMÁTICA DE PLANTILLAS (regionGroups2)
// ============================================================

function autoNumberCounts(m) {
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
function normalizeTemplate(t) {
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

// >>> MODULE: src/templates/index.js
// ============================================================
// REGISTRO UNIFICADO DE PLANTILLAS OFICIALES
// ============================================================

const BOARD_TEMPLATES = {
  ...BASE_TEMPLATES,
  ...SEAFARERS_TEMPLATES,
  ...TB_TEMPLATES,
  ...EP_TEMPLATES,
  ...SEAFARERS_TB_TEMPLATES
};

Object.keys(BOARD_TEMPLATES).forEach(id => {
  const original = BOARD_TEMPLATES[id];
  if (!original.regionGroups2) return;
  const clone = JSON.parse(JSON.stringify(original));
  normalizeTemplate(clone);
  BOARD_TEMPLATES[id] = clone;
});

// >>> MODULE: src/engine/ports.js
// ============================================================
// MOTOR DE PUERTOS (OFICIALES, PIEZAS IMPRESAS DEL MARCO Y PATRONES)
// ============================================================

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

function findTargetWaterHex(edge, hexes, resourceAssignment) {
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

function isOuterFrameEdge(edge, hexes, resourceAssignment) {
  const midX = (edge.p1.x + edge.p2.x) / 2, midY = (edge.p1.y + edge.p2.y) / 2;
  const h = hexes[edge.hexIds[0]];
  const dirX = midX - h.x, dirY = midY - h.y;
  const targetX = midX + dirX * 0.9, targetY = midY + dirY * 0.9;
  return !hexes.some(hx => resourceAssignment[hx.id] === 'water' && Math.hypot(hx.x - targetX, hx.y - targetY) < 36);
}

function assignPrintedFramePorts(hexes, resourceAssignment, frameLayout, rng = Math.random, opts = {}) {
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

function assignOfficialPorts(hexes, resourceAssignment, officialPortsDef, portCounts, rng = Math.random, opts = {}) {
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

function assignPorts(hexes, resourceAssignment, portCounts, allowedHexIds, rng = Math.random, opts = {}) {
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

// >>> MODULE: src/engine/fisheries.js
// ============================================================
// MOTOR DE CALADEROS DE PESCA (LOS PESCADORES DE CATÁN)
// ============================================================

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

function assignFisheries(hexes, resourceAssignment, playerCount, rng, ports = [], allowedHexIds = null, opts = {}) {
  const allowed = allowedHexIds ? new Set(allowedHexIds) : null;
  const allLandHexes = hexes.filter(h => resourceAssignment[h.id] && resourceAssignment[h.id] !== 'water');
  const boundaryLoops = buildBoundaryLoops(allLandHexes);
  const portEdgeKeys = new Set(ports.map(p => edgeKeyOf(p)));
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
      if (portEdgeKeys.has(edgeKeyOf(e1)) || portEdgeKeys.has(edgeKeyOf(e2))) continue;
      if (ports.some(p => Math.hypot(p.p1.x - V.x, p.p1.y - V.y) < 2 || Math.hypot(p.p2.x - V.x, p.p2.y - V.y) < 2)) continue;
      if (portBadges.some(pb => Math.hypot(pb.x - fx, pb.y - fy) < 34)) continue;

      const spot = {
        e1, e2, V, outerP1, outerP2, outX, outY, fx, fy,
        ek1: edgeKeyOf(e1), ek2: edgeKeyOf(e2),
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

// >>> MODULE: src/engine/solver.js
// ============================================================
// MOTOR CSP DE GENERACIÓN Y VALIDACIÓN DE TABLEROS
// ============================================================

// ---------- Utilidades de Fichas y Pips ----------
const PIP_MAP = { 2: 1, 3: 2, 4: 3, 5: 4, 6: 5, 8: 5, 9: 4, 10: 3, 11: 2, 12: 1 };
function isDualToken(n, template = null) {
  if (typeof n === 'string' && n.includes('/')) return true;
  return !!(template && template.dualTwoTwelve && n === 12);
}
function parseTokenNumbers(n, template = null) {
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
function isRedNumber(n) {
  if (typeof n === 'number') return n === 6 || n === 8;
  if (typeof n === 'string' && n.includes('/')) return n.split('/').some(p => p === '6' || p === '8');
  return false;
}
function pipCount(n) {
  if (typeof n === 'string' && n.includes('/')) {
    return n.split('/').reduce((s, p) => s + (PIP_MAP[Number(p)] || 0), 0);
  }
  return PIP_MAP[n] || 0;
}
// Lago (2/3/11/12 = 1+2+2+1) y Lago 5-6j (4/10 = 3+3) producen en 6/36 tiradas
function lakePipCount(res) {
  return (res === 'lake' || res === 'lake2') ? 6 : 0;
}
function effectivePipCount(n, template) {
  if (template && template.dualTwoTwelve && n === 12) return 2;
  return pipCount(n);
}
function formatNumberToken(n, template) {
  if (typeof n === 'string') return n;
  if (template && template.dualTwoTwelve && n === 12) return '2/12';
  return String(n);
}
function getForeignIslandVp(boardId) {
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
function assignResourcesRegionOnce(hexIds, adjacency, resourceCounts, fixedHexes, opts, rng, stepBudget, priorAssignments) {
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

function assignResourcesRegion(hexIds, adjacency, resourceCounts, fixedHexes, opts = {}, rng = Math.random, priorAssignments = null) {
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

function assignNumbersRegionOnce(hexIds, adjacency, resourceAssignment, numberCounts, opts, rng, stepBudget, priorNumbers = null) {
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

function assignNumbersRegion(hexIds, adjacency, resourceAssignment, numberCounts, opts = {}, rng = Math.random, priorNumbers = null) {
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

function pipBadness(vertexMap, numberAssignment, template = null) {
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

function computeResourcePipVariance(hexes, resourceAssignment, numberAssignment, template = null) {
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
function computeBoardFairness(board) {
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
function evaluateBoardRules(board) {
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
function computeRobberHexId(board) {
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
function validateIslands(hexes, adjacency, resourceAssignment, expectedIslands, minSize) {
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
function generateBoard(templateId, opts = {}, seedStr = generateRandomSeed()) {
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

function validateTemplates() {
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

function getEffectiveTargetVp(boardId, expansion, useEntreAmigos = false, usePortCaptain = false, useFishermen = false) {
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

self.onmessage = function (event) {
  const data = event && event.data ? event.data : {};
  const { reqId, templateId, opts, seedStr } = data;
  try {
    const board = generateBoard(templateId, opts, seedStr);
    self.postMessage({ reqId, board });
  } catch (err) {
    self.postMessage({ reqId, error: err && err.message ? String(err.message) : 'Solver error' });
  }
};
