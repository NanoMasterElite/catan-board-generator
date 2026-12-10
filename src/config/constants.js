// ============================================================
// CONSTANTES, REGLAS DE EXPANSIONES, METADATOS Y PRNG
// ============================================================
export const SIZE = 50;
export const HEX_WIDTH = Math.sqrt(3) * SIZE;
export const ROW_SPACING = 1.5 * SIZE;
export const NO_NUMBER_TYPES = new Set(['desert', 'castle', 'water', 'fog', 'fogParrot', 'fogGoose', 'council', 'lake', 'lake2', 'swamp', 'oasis', 'quarry', 'glassworks']);

export const EXPANSION_RULES = {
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
export function getExpRules(expName) {
  return EXPANSION_RULES[expName] || EXPANSION_RULES['Catán Estándar'];
}

export function createPRNG(seedStr) {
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

export function shuffle(arr, rng = Math.random) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export function poolFromCounts(counts) { const p = []; for (const k in counts) for (let i = 0; i < counts[k]; i++) p.push(k); return p; }
export function poolFromSequence(sequence) { return sequence.slice(); }

// Versión del motor de generación. Súbela cuando un cambio en plantillas o algoritmos
// haga que una misma semilla produzca un tablero distinto.
export const GENERATOR_VERSION = '59';

export function generateRandomSeed() {
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let s = `CATAN-${GENERATOR_VERSION}-`;
  for (let i = 0; i < 4; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}

/** Devuelve la versión incluida en una semilla (`CATAN-54-XXXX` o `CATAN-54-XXXX:tpl:flags` → '54') o null si es antigua (`CATAN-XXXX`). */
export function parseSeedVersion(seed) {
  const m = /^CATAN-(\d+)-/i.exec(String(seed || '').trim());
  return m ? m[1] : null;
}

export const SHARE_OPT_BITS = [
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
export const FISHERMEN_MODES = ['none', 'full', 'fisheries_only', 'lakes_only'];
// Opciones añadidas en V6.1+: se empaquetan a partir del bit 17 para mantener 100 % compatibilidad con semillas v58 previas
export const SHARE_EXTRA_OPT_BITS = [
  'resourcePipBalance'
];
const SHARE_EXTRA_BIT_OFFSET = SHARE_OPT_BITS.length + 3;

/** Extrae solo la semilla base (sin `:templateId:flags`) para alimentar el PRNG de forma estable. */
export function extractBaseSeed(rawSeed) {
  const s = String(rawSeed || '').trim();
  const m = /^([^:\s]+):([A-Za-z0-9_]+):([0-9a-z]+)$/i.exec(s);
  return m ? m[1] : s;
}

/** Codifica semilla base + escenario + opciones en un código compacto autocontenido (`CATAN-54-XXXX:desierto4:2b`). */
export function encodeShareSeed(baseSeed, templateId, opts = {}) {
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
export function decodeShareSeed(rawInput) {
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
export const BASE_NUM_WEIGHTS = {2:1,3:2,4:2,5:2,6:2,8:2,9:2,10:2,11:2,12:1};

export const EXPANSIONS = [
  { id: 'clasico', label: '🏠 Catán Básico', desc: 'Juego base original' },
  { id: 'navegantes', label: '⛵ Navegantes', desc: 'Escenarios marítimos 1–9' },
  { id: 'barbaros', label: '🏰 Mercaderes & Bárbaros', desc: '5 Escenarios de campaña' },
  { id: 'exploradores', label: '🧭 Exploradores & Piratas', desc: '5 Escenarios de exploración (2–6j)' }
];

export const FAMILIES = [
  // Catán Básico
  { id: 'clasico', expansion: 'clasico', label: 'Catán Básico', sublabel: 'El original', variants: { '4': 'base', '6': 'extension56' } },

  // Navegantes (1 al 9)
  { id: 'rumbo', expansion: 'navegantes', label: '1. Rumbo a Nuevas Orillas', sublabel: 'Navegantes', variants: { '3': 'rumboNuevasOrillas3', '4': 'rumboNuevasOrillas4', '6': 'rumboNuevasOrillas6' } },
  { id: 'islas', expansion: 'navegantes', label: '2. Las Islas', sublabel: 'Navegantes', variants: { '3': 'tresIslas', '4': 'cuatroIslas', '6': 'seisIslas' } },
  { id: 'oceania', expansion: 'navegantes', label: '3. Oceanía', sublabel: 'Navegantes', variants: { '3': 'oceania3', '4': 'oceania4', '6': 'oceania6' } },
  { id: 'desierto', expansion: 'navegantes', label: '4. A Través del Desierto', sublabel: 'Navegantes', variants: { '3': 'desierto3', '4': 'desierto4', '6': 'desierto6' } },
  { id: 'pueblo', expansion: 'navegantes', label: '5. El Pueblo Perdido', sublabel: 'Navegantes', variants: { '4': 'puebloPerdido4', '6': 'puebloPerdido6' } },
  { id: 'telas', expansion: 'navegantes', label: '6. Telas para Catán', sublabel: 'Navegantes', variants: { '4': 'telasCatan4', '6': 'telasCatan6' } },
  { id: 'piratas', expansion: 'navegantes', label: '7. Las Islas Piratas', sublabel: 'Navegantes', variants: { '4': 'islasPiratas4', '6': 'islasPiratas6' } },
  { id: 'maravillas', expansion: 'navegantes', label: '8. Las Maravillas Catanas', sublabel: 'Navegantes', variants: { '4': 'maravillas4', '6': 'maravillas6' } },
  { id: 'nuevomundo', expansion: 'navegantes', label: '9. Un Nuevo Mundo', sublabel: 'Navegantes · libre', variants: { '4': 'unNuevoMundo4', '6': 'unNuevoMundo6' } },

  // Mercaderes & Bárbaros (1 al 5)
  { id: 'pescadores', expansion: 'barbaros', label: '1. Los Pescadores de Catán', sublabel: 'M&B · Lago y Caladeros', variants: { '4': 'pescadores4', '6': 'pescadores6' } },
  { id: 'rios', expansion: 'barbaros', label: '2. Los Ríos de Catán', sublabel: 'M&B · Pantanos y Oro', variants: { '4': 'riosCatan4', '6': 'riosCatan6' } },
  { id: 'caravanas', expansion: 'barbaros', label: '3. La Ruta de las Caravanas', sublabel: 'M&B · Oasis y Camellos', variants: { '4': 'caravanas4', '6': 'caravanas6' } },
  { id: 'ataquebarbaros', expansion: 'barbaros', label: '4. El Ataque de los Bárbaros', sublabel: 'M&B · Castillo e Invasión', variants: { '4': 'ataqueBarbaros4', '6': 'ataqueBarbaros6' } },
  { id: 'mercaderes', expansion: 'barbaros', label: '5. Mercaderes y Bárbaros', sublabel: 'M&B · Carromatos y Destinos', variants: { '4': 'mercaderesBarbaros4', '6': 'mercaderesBarbaros6' } },

  // Exploradores y Piratas (1 al 5, 6.ª ed. 2025)
  { id: 'ep_landho', expansion: 'exploradores', label: '1. ¡Tierra a la Vista!', sublabel: 'E&P · Introducción (2–4j)', variants: { '4': 'epLandHo4' } },
  { id: 'ep_lairs', expansion: 'exploradores', label: '2. Guaridas Piratas', sublabel: 'E&P · Oro y Guaridas', variants: { '4': 'epPirateLairs4', '6': 'epPirateLairs6' } },
  { id: 'ep_fish', expansion: 'exploradores', label: '3. Peces para Catán', sublabel: 'E&P · Cardúmenes y Consejo', variants: { '4': 'epFish4', '6': 'epFish6' } },
  { id: 'ep_spices', expansion: 'exploradores', label: '4. Especias para Catán', sublabel: 'E&P · Aldeas y Especias', variants: { '4': 'epSpices4', '6': 'epSpices6' } },
  { id: 'ep_full', expansion: 'exploradores', label: '5. Exploradores y Piratas', sublabel: 'E&P · Campaña completa', variants: { '4': 'epFull4', '6': 'epFull6' } }
];

export const RESOURCE_META = {
  wood: { terrain: 'Bosque', icon: '🌲' }, brick: { terrain: 'Colinas', icon: '🧱' },
  sheep: { terrain: 'Pastos', icon: '🐑' }, wheat: { terrain: 'Campos', icon: '🌾' },
  ore: { terrain: 'Montañas', icon: '⛰️' }, desert: { terrain: 'Desierto', icon: '🏜️' },
  gold: { terrain: 'Río Aurífero', icon: '🪙' }, castle: { terrain: 'Castillo', icon: '🏰' },
  lake: { terrain: 'Lago', icon: '🐟' }, lake2: { terrain: 'Lago (4/10)', icon: '🐟' },
  swamp: { terrain: 'Pantano', icon: '🌾' }, oasis: { terrain: 'Oasis', icon: '🌴' },
  quarry: { terrain: 'Cantera Mármol', icon: '⛏️' }, glassworks: { terrain: 'Fábrica Vidrio', icon: '🧪' },
  fog: { terrain: 'Tierra Ignota (Niebla)', icon: '🌫️' },
  fogParrot: { terrain: 'Región Loro', icon: '🦜' },
  fogGoose: { terrain: 'Región Ganso', icon: '🪿' },
  council: { terrain: 'Consejo Catán', icon: '🏛️' },
  water: { terrain: 'Mar', icon: '' }
};

export const HEX_FILL_HEX = { wood: '#2F5233', brick: '#A6541D', sheep: '#8FAE68', wheat: '#D9A62E', ore: '#6B7280', desert: '#DCC898', gold: '#B8860B', castle: '#6E6875', lake: '#185A74', lake2: '#185A74', swamp: '#5E6B4E', oasis: '#B3984C', quarry: '#8A7E72', glassworks: '#507A7E', fog: '#4A5568', fogParrot: '#2D6A4F', fogGoose: '#9A5B13', council: '#1B6B7A', water: '#1B5A70' };
export const HEX_FILL_LIGHT = { wood: '#4A7350', brick: '#C97A3E', sheep: '#ABC989', wheat: '#EFC658', ore: '#9298A2', desert: '#EEDFB8', gold: '#D4AF37', castle: '#8F8894', lake: '#2A7A9E', lake2: '#2A7A9E', swamp: '#7A8C66', oasis: '#CFB56E', quarry: '#A4998E', glassworks: '#6E9BA0', fog: '#718096', fogParrot: '#52B788', fogGoose: '#E69F4E', council: '#38A3B5', water: '#2C7A94' };

export const ZOOM_MIN = 0.65;
export const ZOOM_MAX = 2.5;

export const RESTRICTION_PRESETS = {
  official: {
    optNoSameAdjacent: false,
    optNoRedAdjacent: true,
    optNoSameNumber: false,
    optNoSameResourceNumber: false,
    optNoTwoTwelveAdjacent: false,
    optPipBalance: false,
    optResourcePipBalance: false
  },
  balanced: {
    optNoSameAdjacent: true,
    optNoRedAdjacent: true,
    optNoSameNumber: false,
    optNoSameResourceNumber: false,
    optNoTwoTwelveAdjacent: true,
    optPipBalance: true,
    optResourcePipBalance: false
  },
  chaotic: {
    optNoSameAdjacent: false,
    optNoRedAdjacent: false,
    optNoSameNumber: false,
    optNoSameResourceNumber: false,
    optNoTwoTwelveAdjacent: false,
    optPipBalance: false,
    optResourcePipBalance: false
  }
};

export const CATAN_PIECE_COLORS = [
  { id: 'red',    name: 'Rojo',    abbr: 'Ro', abbrEn: 'Rd', hex: '#B33A3A' },
  { id: 'blue',   name: 'Azul',    abbr: 'Az', abbrEn: 'Bl', hex: '#2E5C8A' },
  { id: 'white',  name: 'Blanco',  abbr: 'Bl', abbrEn: 'Wh', hex: '#E8DCC0' },
  { id: 'orange', name: 'Naranja', abbr: 'Na', abbrEn: 'Or', hex: '#D97B29' },
  { id: 'green',  name: 'Verde',   abbr: 'Ve', abbrEn: 'Gr', hex: '#3E7A45' },
  { id: 'brown',  name: 'Café',    abbr: 'Ca', abbrEn: 'Br', hex: '#6B4226' },
  { id: 'purple', name: 'Morado',  abbr: 'Mo', abbrEn: 'Pu', hex: '#7A4B8A' },
  { id: 'black',  name: 'Negro',   abbr: 'Ne', abbrEn: 'Bk', hex: '#33323A' }
];
export const PLAYER_COLORS = CATAN_PIECE_COLORS.map(c => c.hex);
export function getPieceColorMeta(idOrHex) {
  if (!idOrHex || typeof idOrHex !== 'string') return null;
  const key = idOrHex.trim().toLowerCase();
  return CATAN_PIECE_COLORS.find(c => c.id === key || c.hex.toLowerCase() === key) || null;
}
export const SCHEMA_VERSION = 3;
export const ENTRY_NUM_FIELDS = ['points', 'extraVp', 'settlements', 'cities', 'metropolis', 'campeador', 'entreAmigos', 'foreignIslands',
  'missionVp', 'missionBonuses', 'devCards', 'knights', 'monopolies', 'inventions', 'roadCards', 'vpDev'];
export const ENTRY_BOOL_FIELDS = ['botaVieja', 'merchant', 'imprenta', 'constitucion', 'longestRoad', 'largestArmy', 'portCaptain', 'winner'];
export const OPT_CHECKBOXES = {
  optNoSameAdjacent: 'noSameAdjacent', optNoRedAdjacent: 'noRedAdjacent', optNoSameNumber: 'noSameNumberAdjacent',
  optNoSameResourceNumber: 'noSameResourceNumber', optNoTwoTwelveAdjacent: 'noTwoTwelveAdjacent',
  optPipBalance: 'pipBalance', optResourcePipBalance: 'resourcePipBalance', optRandomPorts: 'randomPorts',
  optCitiesAndKnights: 'citiesAndKnights', optEntreAmigos: 'entreAmigos', optHarbormaster: 'harbormaster',
  optEventCards: 'eventCards', optCatanForTwo: 'catanForTwo', optHelpersOfCatan: 'helpersOfCatan'
};

export const HELPERS_OF_CATAN = [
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
