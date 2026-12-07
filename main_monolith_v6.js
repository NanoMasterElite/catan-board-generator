    // ============================================================
    // ARCHIVO AUTOGENERADO POR scripts/build.js — NO EDITAR DIRECTAMENTE
    // Edita los módulos en src/ y ejecuta: node scripts/build.js
    // ============================================================

    // >>> MODULE: src/config/constants.js
    // ============================================================
    // CONSTANTES, REGLAS DE EXPANSIONES, METADATOS Y PRNG
    // ============================================================
    const SIZE = 50;
    const HEX_WIDTH = Math.sqrt(3) * SIZE;
    const ROW_SPACING = 1.5 * SIZE;
    const NO_NUMBER_TYPES = new Set(['desert', 'castle', 'water', 'fog', 'fogParrot', 'fogGoose', 'council', 'lake', 'lake2', 'swamp', 'oasis', 'quarry', 'glassworks']);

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
    const GENERATOR_VERSION = '58';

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
      return { baseSeed, templateId, opts, isShareCode: true };
    }

    // Distribución base (18 fichas) para escalar a cualquier cantidad de hex numerables
    const BASE_NUM_WEIGHTS = {2:1,3:2,4:2,5:2,6:2,8:2,9:2,10:2,11:2,12:1};

    const EXPANSIONS = [
      { id: 'clasico', label: '🏠 Catán Básico', desc: 'Juego base original' },
      { id: 'navegantes', label: '⛵ Navegantes', desc: 'Escenarios marítimos 1–9' },
      { id: 'barbaros', label: '🏰 Mercaderes & Bárbaros', desc: '5 Escenarios de campaña' },
      { id: 'exploradores', label: '🧭 Exploradores & Piratas', desc: '5 Escenarios de exploración (2–6j)' }
    ];

    const FAMILIES = [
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

    const RESOURCE_META = {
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
        optRandomPorts: true
      },
      balanced: {
        optNoSameAdjacent: true,
        optNoRedAdjacent: true,
        optNoSameNumber: false,
        optNoSameResourceNumber: false,
        optNoTwoTwelveAdjacent: true,
        optPipBalance: true,
        optRandomPorts: true
      },
      chaotic: {
        optNoSameAdjacent: false,
        optNoRedAdjacent: false,
        optNoSameNumber: false,
        optNoSameResourceNumber: false,
        optNoTwoTwelveAdjacent: false,
        optPipBalance: false,
        optRandomPorts: true
      }
    };

    const CATAN_PIECE_COLORS = [
      { id: 'red',    name: 'Rojo',    hex: '#B33A3A' },
      { id: 'blue',   name: 'Azul',    hex: '#2E5C8A' },
      { id: 'white',  name: 'Blanco',  hex: '#E8DCC0' },
      { id: 'orange', name: 'Naranja', hex: '#D97B29' },
      { id: 'green',  name: 'Verde',   hex: '#3E7A45' },
      { id: 'brown',  name: 'Café',    hex: '#6B4226' },
      { id: 'purple', name: 'Morado',  hex: '#7A4B8A' },
      { id: 'black',  name: 'Negro',   hex: '#33323A' }
    ];
    const PLAYER_COLORS = CATAN_PIECE_COLORS.map(c => c.hex);
    function getPieceColorMeta(idOrHex) {
      if (!idOrHex || typeof idOrHex !== 'string') return null;
      const key = idOrHex.trim().toLowerCase();
      return CATAN_PIECE_COLORS.find(c => c.id === key || c.hex.toLowerCase() === key) || null;
    }
    const SCHEMA_VERSION = 3;
    const ENTRY_NUM_FIELDS = ['points', 'settlements', 'cities', 'metropolis', 'campeador', 'entreAmigos', 'foreignIslands',
      'missionVp', 'missionBonuses', 'devCards', 'knights', 'monopolies', 'inventions', 'roadCards', 'vpDev'];
    const ENTRY_BOOL_FIELDS = ['botaVieja', 'merchant', 'imprenta', 'constitucion', 'longestRoad', 'largestArmy', 'portCaptain', 'winner'];
    const OPT_CHECKBOXES = {
      optNoSameAdjacent: 'noSameAdjacent', optNoRedAdjacent: 'noRedAdjacent', optNoSameNumber: 'noSameNumberAdjacent',
      optNoSameResourceNumber: 'noSameResourceNumber', optNoTwoTwelveAdjacent: 'noTwoTwelveAdjacent',
      optPipBalance: 'pipBalance', optRandomPorts: 'randomPorts', optCitiesAndKnights: 'citiesAndKnights',
      optEntreAmigos: 'entreAmigos', optHarbormaster: 'harbormaster', optFriendlyRobber: 'friendlyRobber',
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

    // >>> MODULE: src/state/appState.js
    // ============================================================
    // ESTADO COMPARTIDO DE LA APLICACIÓN (UI + SESIÓN)
    // ============================================================
    const appState = {
      // Generador de mapas y vista previa SVG
      currentExpansion: 'clasico',
      currentFamilyIdx: 0,
      currentPlayerCount: '4',
      currentFishermenMode: 'none',
      currentPortPlacementMode: 'official',
      currentBoard: null,
      viewState: { panX: 0, panY: 0, zoom: 1, isDragging: false, startX: 0, startY: 0 },
      activeHeatmap: false,
      activePipsOverlay: false,
      activeEditMode: false,
      selectedHexId: null,
      focusedHexId: null,
      swapHexId: null,
      highlightedTerrain: null,
      editUndoStack: [],
      editRedoStack: [],
      editShowAllTerrains: false,
      recentMaps: [],

      // Sistema de jugadores, grupos, partidas y respaldos
      players: [],
      groups: [],
      games: [],
      editingGameId: null,
      editingPlayerId: null,
      editingGroupId: null,
      lastBackup: null,            // { date, gameIds }
      pendingBoardSnapshot: null,  // mapa capturado al pulsar "Registrar partida con este mapa"
      statsSortKey: 'gamesPlayed',
      statsSortDir: 'desc',
      statsFilters: { groupId: '', expansion: '', dateFrom: '', dateTo: '' },
      statsH2H: { a: '', b: '' }
    };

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

    function buildAdjacency(hexes) {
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

    function buildBoundaryLoops(hexes) {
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
        label: '4. A Través del Desierto (5–6 jugadores)',
        rulesNote: 'Marco oficial 6.ª ed. de 63 hexágonos (21 isla principal, cinturón de 5 desiertos, 17 regiones inexploradas con formas variables tras el desierto y en islotes, 20 mar). Sin 6/8 en ríos auríferos. Fin: 14 PV.',
        gridMap: [
          'I I I I I I I I',
          'I I D D DR D D . I',
          '. . . M M M M . . I',
          'M M M M M M M . I',
          'M M M M M M M . . I',
          'M M . . . . . I I',
          'M . I I I I .P I'
        ],
        regionGroups2: [
          { region: 'main', resourceCounts: { wood: 4, brick: 5, sheep: 4, wheat: 4, ore: 4 }, numberCounts: { 2: 1, 3: 2, 4: 2, 5: 2, 6: 2, 8: 2, 9: 3, 10: 3, 11: 2, 12: 2 } },
          { region: 'islote', resourceCounts: { wood: 3, brick: 2, sheep: 3, wheat: 3, ore: 3, gold: 3, water: 4 }, numberCounts: { 2: 2, 3: 2, 4: 2, 5: 2, 6: 2, 8: 2, 9: 1, 10: 1, 11: 2, 12: 1 } }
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
        id: 'pescadores4', family: 'pescadores', playerCount: '4', targetVp: 10, autoFishermen: 'full',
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
        id: 'pescadores6', family: 'pescadores', playerCount: '6', targetVp: 10, autoFishermen: 'full',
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
        id: 'riosCatan4', family: 'rios', playerCount: '4', targetVp: 10, dualTwoTwelve: true,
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
        id: 'riosCatan6', family: 'rios', playerCount: '6', targetVp: 10,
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
        id: 'caravanas4', family: 'caravanas', playerCount: '4', targetVp: 12, robberOffBoard: true,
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
        id: 'caravanas6', family: 'caravanas', playerCount: '6', targetVp: 12, robberOffBoard: true,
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
        id: 'ataqueBarbaros4', family: 'ataquebarbaros', playerCount: '4', noRobber: true, targetVp: 12,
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
        id: 'ataqueBarbaros6', family: 'ataquebarbaros', playerCount: '6', noRobber: true, targetVp: 12,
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
        id: 'mercaderesBarbaros4', family: 'mercaderes', playerCount: '4', noRobber: true, targetVp: 13,
        label: '5. Mercaderes y Bárbaros (3–4 jugadores)',
        rulesNote: '3 Hexágonos de destino en triángulo equilátero (Cantera NE, Castillo O, Fábrica SE). Se retiran 1 pasto, 1 campo, 1 desierto y las fichas 2 y 12 (si sale 2 o 12 se vuelve a tirar). Se empieza con 1 poblado y 1 ciudad. Cada entrega = oro + 1 PV; carromato nivel 5 = +1 PV. Sin ladrón ni Gran Ruta. Fin: 13 PV.',
        rows: [3, 4, 5, 4, 3],
        fixedHexes: { 2: 'quarry', 7: 'castle', 18: 'glassworks' },
        resourceCounts: { wood: 4, brick: 3, sheep: 3, wheat: 3, ore: 3 },
        numberCounts: { 3: 2, 4: 2, 5: 2, 6: 2, 8: 2, 9: 2, 10: 2, 11: 2 },
        framePortLayout: FRAME_LAYOUT_BASE4,
        ports: { generic: 4, wood: 1, brick: 1, sheep: 1, wheat: 1, ore: 1 }
      },

      mercaderesBarbaros6: {
        id: 'mercaderesBarbaros6', family: 'mercaderes', playerCount: '6', noRobber: true, targetVp: 13,
        label: '5. Mercaderes y Bárbaros (5–6 jugadores)',
        rulesNote: 'Tablero ampliado de 37 hexágonos (+2 piezas de marco): 1 Castillo central, 3 Canteras, 3 Fábricas de Vidrio, 2 Desiertos y los 28 terrenos + 28 fichas completas (en 5–6j SÍ se usan el 2 y el 12). Se empieza con 1 poblado y 1 ciudad. Sin ladrón ni Gran Ruta. Fin: 13 PV.',
        rows: [4, 5, 6, 7, 6, 5, 4],
        fixedHexes: { 0: 'quarry', 3: 'glassworks', 5: 'desert', 15: 'glassworks', 18: 'castle', 21: 'quarry', 31: 'desert', 33: 'quarry', 36: 'glassworks' },
        resourceCounts: { wood: 6, brick: 5, sheep: 6, wheat: 6, ore: 5 },
        numberCounts: { 2: 2, 3: 3, 4: 3, 5: 3, 6: 3, 8: 3, 9: 3, 10: 3, 11: 3, 12: 2 },
        framePortLayout: FRAME_LAYOUT_TB6_37,
        ports: { generic: 5, wood: 1, brick: 1, sheep: 2, wheat: 1, ore: 1 }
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
      ...EP_TEMPLATES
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

    function assignOfficialPorts(hexes, resourceAssignment, officialPortsDef, portCounts, rng = Math.random, opts = {}) {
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

    // >>> MODULE: src/engine/fisheries.js
    // ============================================================
    // MOTOR DE CALADEROS DE PESCA (LOS PESCADORES DE CATÁN)
    // ============================================================

    // Físicamente, cada loseta de caladero tiene forma de "V" (chevron) que encaja
    // ÚNICAMENTE en una muesca costera entre 2 hexágonos adyacentes (nunca en puntas de 1 hex).
    function assignFisheries(hexes, resourceAssignment, playerCount, rng, ports = [], allowedHexIds = null, opts = {}) {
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

    // >>> MODULE: src/engine/solver.js
    // ============================================================
    // MOTOR CSP DE GENERACIÓN Y VALIDACIÓN DE TABLEROS
    // ============================================================

    // ---------- Utilidades de Fichas y Pips ----------
    function isRedNumber(n) { return n === 6 || n === 8; }
    function pipCount(n) { const m = { 2: 1, 3: 2, 4: 3, 5: 4, 6: 5, 8: 5, 9: 4, 10: 3, 11: 2, 12: 1 }; return m[n] || 0; }
    function effectivePipCount(n, template) {
      if (template && template.dualTwoTwelve && n === 12) return 2;
      return pipCount(n);
    }
    function formatNumberToken(n, template) {
      if (template && template.dualTwoTwelve && n === 12) return '2/12';
      return String(n);
    }
    function getForeignIslandVp(boardId) {
      if (!boardId) return 2;
      const tpl = BOARD_TEMPLATES[boardId];
      if (!tpl) return 2;
      if (tpl.family === 'rumbo' || tpl.family === 'islas' || tpl.family === 'desierto') return 2;
      if (tpl.family === 'maravillas' || tpl.family === 'nuevomundo') return 1;
      if (tpl.family === 'oceania' || tpl.family === 'pueblo' || tpl.family === 'telas' || tpl.family === 'piratas') return 0;
      return 2;
    }

    // ---------- MRV Backtracking ----------
    function assignResourcesRegionOnce(hexIds, adjacency, resourceCounts, fixedHexes, opts, rng, stepBudget, priorAssignments) {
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

    function assignResourcesRegion(hexIds, adjacency, resourceCounts, fixedHexes, opts = {}, rng = Math.random, priorAssignments = null) {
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

    function assignNumbersRegionOnce(hexIds, adjacency, resourceAssignment, numberCounts, opts, rng, stepBudget, priorNumbers = null) {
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

    function assignNumbersRegion(hexIds, adjacency, resourceAssignment, numberCounts, opts = {}, rng = Math.random, priorNumbers = null) {
      const stepBudget = opts.stepBudget || 5000, maxRestarts = opts.maxRestarts || 100;
      for (let r = 0; r < maxRestarts; r++) {
        const result = assignNumbersRegionOnce(hexIds, adjacency, resourceAssignment, numberCounts, opts, rng, stepBudget, priorNumbers);
        if (result) return result;
      }
      const fallback = assignNumbersRegionOnce(hexIds, adjacency, resourceAssignment, numberCounts, { ...opts, noSameNumberAdjacent: false, noSameResourceNumber: false }, rng, stepBudget * 2, priorNumbers);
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

    function getEffectiveTargetVp(boardId, expansion, useEntreAmigos = false, usePortCaptain = false) {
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

    // >>> MODULE: src/renderer/svg.js
    // ============================================================
    // RENDERIZADO SVG POR CAPAS E INTERACTIVIDAD DE VISTA PREVIA
    // ============================================================

    function templateHasResource(template, key) {
      if (template.resourceCounts && template.resourceCounts[key]) return true;
      if (template.regionGroups2 && template.regionGroups2.some(rd => rd.resourceCounts && rd.resourceCounts[key])) return true;
      if (template.fixedHexes && Object.values(template.fixedHexes).includes(key)) return true;
      return false;
    }

    function pickPirateWaterHex(hexes, resourceAssignment, template, pirateCoord = null) {
      const target = pirateCoord || (template && template.fixedPirate);
      if (target) {
        const h = hexes.find(hx => hx.q === target.q && hx.r === target.r);
        if (h) return h;
        return { ...axialToPixel(target.q, target.r), q: target.q, r: target.r };
      }
      const waterHexes = hexes.filter(h => resourceAssignment[h.id] === 'water');
      const landHexes = hexes.filter(h => resourceAssignment[h.id] !== 'water');
      if (waterHexes.length === 0 || landHexes.length === 0) return null;
      let best = waterHexes[0], bestMinDist = -1;
      waterHexes.forEach(w => {
        let minDist = Infinity;
        landHexes.forEach(l => { const d = Math.hypot(w.x - l.x, w.y - l.y); if (d < minDist) minDist = d; });
        if (minDist > bestMinDist) { bestMinDist = minDist; best = w; }
      });
      return best;
    }

    function buildPuzzleSeamPath(pOut, pIn, flip = 1) {
      const dx = pIn.x - pOut.x, dy = pIn.y - pOut.y;
      const len = Math.hypot(dx, dy);
      if (len < 12) return `M ${pOut.x.toFixed(1)},${pOut.y.toFixed(1)} L ${pIn.x.toFixed(1)},${pIn.y.toFixed(1)}`;
      const ux = dx / len, uy = dy / len;
      // Vector perpendicular para la pestaña del rompecabezas
      const px = -uy * flip, py = ux * flip;
      const tabStart = Math.max(8, len * 0.34);
      const tabEnd = Math.min(len - 8, len * 0.66);
      const tabMid = (tabStart + tabEnd) / 2;
      const tabDepth = Math.min(11, Math.max(7, len * 0.16));
      const neck = (tabEnd - tabStart) * 0.18;

      const pt = (along, perp = 0) => `${(pOut.x + ux * along + px * perp).toFixed(1)},${(pOut.y + uy * along + py * perp).toFixed(1)}`;
      return [
        `M ${pt(0)}`,
        `L ${pt(tabStart)}`,
        `C ${pt(tabStart + neck, 0)} ${pt(tabStart - neck * 0.6, tabDepth)} ${pt(tabMid, tabDepth)}`,
        `C ${pt(tabEnd + neck * 0.6, tabDepth)} ${pt(tabEnd - neck, 0)} ${pt(tabEnd)}`,
        `L ${pt(len)}`
      ].join(' ');
    }

    function renderMissionTrackOnSide(side, label, icon, color, startT, endT, dots) {
      if (!side) return '';
      const x1 = side.a.x + (side.b.x - side.a.x) * startT;
      const y1 = side.a.y + (side.b.y - side.a.y) * startT;
      const x2 = side.a.x + (side.b.x - side.a.x) * endT;
      const y2 = side.a.y + (side.b.y - side.a.y) * endT;
      const cx = (x1 + x2) / 2 - side.nx * 24;
      const cy = (y1 + y2) / 2 - side.ny * 24;
      const segLen = Math.hypot(x2 - x1, y2 - y1);
      let angle = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
      if (angle > 90 || angle < -90) angle += 180;
      const trackW = Math.min(segLen - 26, Math.max(130, segLen * 0.82));
      const halfW = trackW / 2;
      let dotsSvg = '';
      for (let i = 0; i < dots; i++) {
        const dx = -halfW + 34 + ((trackW - 48) * i) / Math.max(1, dots - 1);
        dotsSvg += `<circle cx="${dx.toFixed(1)}" cy="4.5" r="4.2" fill="#FBF3DC" stroke="${color}" stroke-width="1.2"/>`;
      }
      return `<g transform="translate(${cx.toFixed(1)},${cy.toFixed(1)}) rotate(${angle.toFixed(1)})" pointer-events="none">
        <rect x="${(-halfW).toFixed(1)}" y="-13" width="${trackW.toFixed(1)}" height="26" rx="7" fill="rgba(10,36,52,0.82)" stroke="${color}" stroke-width="1.6"/>
        <text x="${(-halfW + 14).toFixed(1)}" y="4.5" text-anchor="middle" font-size="12">${icon}</text>
        <text x="${(-halfW + 30).toFixed(1)}" y="-4" font-family="Inter,sans-serif" font-size="6.8" font-weight="800" letter-spacing="0.5" fill="#F6EFDA">${label}</text>
        ${dotsSvg}
      </g>`;
    }

    function renderBoardFrameSVG(board, frame) {
      if (!frame || !frame.outerVertices.length) return '';
      const outerPath = 'M ' + frame.outerVertices.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' L ') + ' Z';
      const innerPath = frame.innerPoints.length
        ? 'M ' + frame.innerPoints.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' L ') + ' Z'
        : '';
      const ringPath = innerPath ? `${outerPath} ${innerPath}` : outerPath;

      let svg = '';
      // Base del marco con sombra exterior y degradado marino oficial
      svg += `<path d="${ringPath}" fill="url(#grad-frame-sea)" fill-rule="evenodd" filter="url(#frameShadow)"/>`;
      svg += `<path d="${ringPath}" fill="url(#frameWavePattern)" fill-rule="evenodd" opacity="0.28" pointer-events="none"/>`;

      // Costa arenosa impresa en el marco frontal (Catán Básico, 5–6j y Mercaderes y Bárbaros)
      if (frame.coastline && innerPath) {
        svg += `<g clip-path="url(#clip-frame-ring)" pointer-events="none">
          <path d="${innerPath}" fill="none" stroke="#B7E4F4" stroke-width="20" stroke-linejoin="round" opacity="0.48"/>
          <path d="${innerPath}" fill="none" stroke="#E8D6A2" stroke-width="11.5" stroke-linejoin="round" opacity="0.95"/>
          <path d="${innerPath}" fill="none" stroke="#C5A96A" stroke-width="3.2" stroke-linejoin="round" opacity="0.9"/>
        </g>`;
      } else if (innerPath) {
        // Borde interior limpio del marco de mar abierto (Navegantes y E&P)
        svg += `<path d="${innerPath}" fill="none" stroke="#093852" stroke-width="2" stroke-linejoin="round" opacity="0.7" pointer-events="none"/>`;
      }

      // Uniones de piezas tipo rompecabezas
      frame.seams.forEach(s => {
        const d = buildPuzzleSeamPath(s.pOut, s.pIn, s.flip);
        svg += `<path d="${d}" fill="none" stroke="#7AD2F4" stroke-width="2.2" opacity="0.22" stroke-linecap="round" pointer-events="none"/>`;
        svg += `<path d="${d}" fill="none" stroke="#06293E" stroke-width="1.35" opacity="0.65" stroke-linecap="round" pointer-events="none"/>`;
      });

      // Pistas de misión integradas en el marco de Exploradores y Piratas
      if (frame.kind === 'ep' && board.template && Array.isArray(board.template.missions)) {
        const is56 = board.template.playerCount === '6';
        const dots = is56 ? 8 : 6;
        if (board.template.missions.includes('lairs')) {
          svg += renderMissionTrackOnSide(frame.sides.N, 'GUARIDAS PIRATAS', '🏴‍☠️', '#E0B65A', 0.56, 0.96, dots);
        }
        if (board.template.missions.includes('fish')) {
          svg += renderMissionTrackOnSide(frame.sides.NE, 'PECES PARA CATÁN', '🐟', '#38BDF8', 0.16, 0.84, dots);
        }
        if (board.template.missions.includes('spices')) {
          svg += renderMissionTrackOnSide(frame.sides.SE, 'ESPECIAS PARA CATÁN', '🌶️', '#4ADE80', 0.16, 0.84, dots);
        }
      }

      // Bisel y contorno exterior del marco
      svg += `<path d="${outerPath}" fill="none" stroke="#62C2E8" stroke-width="1.6" opacity="0.35" stroke-linejoin="round" pointer-events="none"/>`;
      svg += `<path d="${outerPath}" fill="none" stroke="#052130" stroke-width="2.8" stroke-linejoin="round" pointer-events="none"/>`;
      return svg;
    }

    function renderBoardSVG(board) {
      const { hexes, resourceAssignment, numberAssignment, ports } = board;
      const frame = computeBoardFrame(hexes, board.template);
      const xs = hexes.map(h => h.x), ys = hexes.map(h => h.y);
      if (frame && frame.outerVertices.length) {
        frame.outerVertices.forEach(p => { xs.push(p.x); ys.push(p.y); });
      }
      const margin = SIZE * 0.9;
      const minX = Math.min(...xs) - margin, maxX = Math.max(...xs) + margin;
      const minY = Math.min(...ys) - margin, maxY = Math.max(...ys) + margin;
      const w = maxX - minX, h = maxY - minY;

      const frameOuterPath = frame && frame.outerVertices.length
        ? 'M ' + frame.outerVertices.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' L ') + ' Z'
        : '';
      const frameInnerPath = frame && frame.innerPoints.length
        ? 'M ' + frame.innerPoints.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' L ') + ' Z'
        : '';

      let defs = '<defs>';
      Object.keys(HEX_FILL_HEX).forEach(res => {
        defs += `<radialGradient id="grad-${res}" cx="35%" cy="30%" r="75%"><stop offset="0%" stop-color="${HEX_FILL_LIGHT[res]}"/><stop offset="100%" stop-color="${HEX_FILL_HEX[res]}"/></radialGradient>`;
      });
      defs += `<linearGradient id="grad-frame-sea" x1="15%" y1="0%" x2="85%" y2="100%"><stop offset="0%" stop-color="#1E82B5"/><stop offset="50%" stop-color="#146797"/><stop offset="100%" stop-color="#0E4E76"/></linearGradient>`;
      defs += `<pattern id="frameWavePattern" width="44" height="22" patternUnits="userSpaceOnUse"><path d="M 0 11 Q 11 6 22 11 T 44 11" fill="none" stroke="#8AD8F8" stroke-width="1.1" opacity="0.55"/></pattern>`;
      if (frameOuterPath && frameInnerPath) {
        defs += `<clipPath id="clip-frame-ring"><path d="${frameOuterPath} ${frameInnerPath}" clip-rule="evenodd"/></clipPath>`;
      }
      defs += `<radialGradient id="grad-token" cx="35%" cy="30%" r="75%"><stop offset="0%" stop-color="#FBF3DC"/><stop offset="100%" stop-color="#E7D6A8"/></radialGradient>`;
      defs += `<filter id="frameShadow" x="-15%" y="-15%" width="130%" height="130%"><feDropShadow dx="0" dy="5" stdDeviation="6" flood-color="#000" flood-opacity="0.48"/></filter>`;
      defs += `<filter id="hexShadow" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="2" stdDeviation="2.5" flood-color="#000" flood-opacity="0.35"/></filter>`;
      defs += `<filter id="glowSelect" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="0" stdDeviation="4" flood-color="#E0B65A" flood-opacity="0.9"/></filter>`;
      defs += '</defs>';
      const frameSvg = renderBoardFrameSVG(board, frame);

      // Precalcular segmentos de río y sitios de puente para Los Ríos de Catán
      const riverSegmentsByHex = new Map();
      let bridgesSvg = '';
      if (board.template && Array.isArray(board.template.rivers)) {
        board.template.rivers.forEach(path => {
          for (let i = 0; i < path.length; i++) {
            const cur = hexes[path[i]];
            if (!cur) continue;
            const prev = i > 0 ? hexes[path[i - 1]] : null;
            const next = i < path.length - 1 ? hexes[path[i + 1]] : null;
            let d = '';
            if (!prev && next) {
              const mx = (cur.x + next.x) / 2, my = (cur.y + next.y) / 2;
              d = `M ${cur.x.toFixed(1)},${(cur.y - 4).toFixed(1)} Q ${cur.x.toFixed(1)},${cur.y.toFixed(1)} ${mx.toFixed(1)},${my.toFixed(1)}`;
            } else if (prev && next) {
              const pMx = (prev.x + cur.x) / 2, pMy = (prev.y + cur.y) / 2;
              const nMx = (cur.x + next.x) / 2, nMy = (cur.y + next.y) / 2;
              d = `M ${pMx.toFixed(1)},${pMy.toFixed(1)} Q ${cur.x.toFixed(1)},${cur.y.toFixed(1)} ${nMx.toFixed(1)},${nMy.toFixed(1)}`;
            } else if (prev && !next) {
              const pMx = (prev.x + cur.x) / 2, pMy = (prev.y + cur.y) / 2;
              if (resourceAssignment[cur.id] === 'swamp') {
                d = `M ${pMx.toFixed(1)},${pMy.toFixed(1)} L ${cur.x.toFixed(1)},${(cur.y + 4).toFixed(1)}`;
              } else {
                const dx = cur.x - prev.x, dy = cur.y - prev.y;
                const ex = cur.x + dx * 0.5, ey = cur.y + dy * 0.5;
                d = `M ${pMx.toFixed(1)},${pMy.toFixed(1)} Q ${cur.x.toFixed(1)},${cur.y.toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)}`;
              }
            }
            if (d) {
              if (!riverSegmentsByHex.has(cur.id)) riverSegmentsByHex.set(cur.id, []);
              riverSegmentsByHex.get(cur.id).push(d);
            }
            if (next) {
              const mx = (cur.x + next.x) / 2, my = (cur.y + next.y) / 2;
              const angle = Math.atan2(next.y - cur.y, next.x - cur.x) * 180 / Math.PI;
              bridgesSvg += `<g transform="translate(${mx.toFixed(1)},${my.toFixed(1)}) rotate(${angle.toFixed(1)})" pointer-events="none">
                <rect x="-4" y="-11" width="8" height="22" rx="2" fill="#8B5A2B" stroke="#2A1B05" stroke-width="1"/>
                <line x1="-2" y1="-8" x2="2" y2="-8" stroke="#E0B65A" stroke-width="1.2"/>
                <line x1="-2" y1="0" x2="2" y2="0" stroke="#E0B65A" stroke-width="1.2"/>
                <line x1="-2" y1="8" x2="2" y2="8" stroke="#E0B65A" stroke-width="1.2"/>
              </g>`;
            }
          }
        });
      }

      const forbidMidSet = new Set(board.forbidMidHexIds || []);
      const violatedSet = new Set((board.ruleViolations && board.ruleViolations.violatedHexIds) || []);
      const firstLandHex = hexes.find(h => resourceAssignment[h.id] !== 'water') || hexes[0];
      const activeTabHexId = (appState.focusedHexId !== null && hexes[appState.focusedHexId])
        ? appState.focusedHexId
        : ((appState.selectedHexId !== null && hexes[appState.selectedHexId]) ? appState.selectedHexId : (firstLandHex ? firstLandHex.id : 0));

      function buildHexAriaLabel(hex, res, num) {
        const meta = RESOURCE_META[res] || { terrain: res || 'Hexágono' };
        const parts = [meta.terrain];
        if (num && !NO_NUMBER_TYPES.has(res)) parts.push(`número ${formatNumberToken(num, board.template)}`);
        if (board.robberHexId === hex.id) parts.push('Ladrón aquí');
        parts.push(`axial ${hex.q}, ${hex.r}`);
        return parts.join(', ');
      }

      let waterSvg = '', hexesSvg = '', heatmapSvg = '';
      hexes.forEach(hex => {
        const res = resourceAssignment[hex.id];
        const corners = hexCorners(hex);
        const points = corners.map(c => c.x.toFixed(1) + ',' + c.y.toFixed(1)).join(' ');
        const isSelected = appState.selectedHexId === hex.id || appState.swapHexId === hex.id;
        const isForbidMid = forbidMidSet.has(hex.id);
        const isViolated = violatedSet.has(hex.id);
        const isDimmed = appState.highlightedTerrain && appState.highlightedTerrain !== res;
        const tabIdxAttr = hex.id === activeTabHexId ? '0' : '-1';

        if (res === 'water') {
          const wStroke = isSelected ? '#E0B65A' : '#0A2A35';
          const wStrokeW = isSelected ? '3.2' : '1';
          const wLabel = buildHexAriaLabel(hex, res, null);
          waterSvg += `<polygon class="hex-water" points="${points}" fill="url(#grad-water)" stroke="${wStroke}" stroke-width="${wStrokeW}" stroke-linejoin="round" opacity="${isDimmed ? .25 : .9}" data-hex-id="${hex.id}" role="button" tabindex="${tabIdxAttr}" aria-label="${wLabel}"/>`;
          return;
        }

        const num = numberAssignment[hex.id];
        const filterAttr = isSelected ? 'filter="url(#glowSelect)"' : 'filter="url(#hexShadow)"';
        const opacityAttr = isDimmed ? 'opacity="0.25"' : 'opacity="1"';

        const strokeColor = isSelected ? '#E0B65A' : (isForbidMid ? '#38BDF8' : (res === 'fogParrot' ? '#22C55E' : (res === 'fogGoose' ? '#F97316' : (res === 'council' ? '#38BDF8' : '#1c1712'))));
        const strokeWidth = isSelected ? '3.5' : (isForbidMid ? '3' : ((res === 'fogParrot' || res === 'fogGoose') ? '2.8' : (res === 'council' ? '2.4' : '2.2')));
        const ariaLabel = buildHexAriaLabel(hex, res, num);
        hexesSvg += `<g ${filterAttr} ${opacityAttr} class="hex-group" data-hex-id="${hex.id}" role="button" tabindex="${tabIdxAttr}" aria-label="${ariaLabel}">`;
        hexesSvg += `<polygon points="${points}" fill="url(#grad-${res})" stroke="${strokeColor}" stroke-width="${strokeWidth}" stroke-linejoin="round"/>`;

        if (res === 'gold') {
          hexesSvg += `<path d="M ${hex.x - 28},${hex.y - 25} Q ${hex.x},${hex.y + 5} ${hex.x + 28},${hex.y + 25}" stroke="#00B4D8" stroke-width="10" fill="none" opacity="0.85" stroke-linecap="round" pointer-events="none"/>`;
          hexesSvg += `<path d="M ${hex.x - 28},${hex.y - 25} Q ${hex.x},${hex.y + 5} ${hex.x + 28},${hex.y + 25}" stroke="#90E0EF" stroke-width="4" fill="none" opacity="0.95" stroke-linecap="round" pointer-events="none"/>`;
        }

        if (riverSegmentsByHex.has(hex.id)) {
          riverSegmentsByHex.get(hex.id).forEach(d => {
            hexesSvg += `<path d="${d}" stroke="#0B7FA8" stroke-width="13" fill="none" opacity="0.88" stroke-linecap="round" pointer-events="none"/>`;
            hexesSvg += `<path d="${d}" stroke="#7DD3FC" stroke-width="5.5" fill="none" opacity="0.92" stroke-linecap="round" pointer-events="none"/>`;
          });
        }

        if (num && !NO_NUMBER_TYPES.has(res)) {
          const p = effectivePipCount(num, board.template);
          const heatmapColor = p >= 5 ? 'rgba(230,50,40,0.36)' : p >= 3 ? 'rgba(230,160,30,0.28)' : 'rgba(80,180,220,0.22)';
          heatmapSvg += `<polygon points="${points}" fill="${heatmapColor}" pointer-events="none"/>`;
        }

        const labelFill = (res === 'gold' || res === 'fogParrot' || res === 'fogGoose' || res === 'council' || res === 'fog') ? '#F6EFDA' : '#1c1712';
        hexesSvg += `<text x="${hex.x}" y="${hex.y - 16}" text-anchor="middle" font-size="24" pointer-events="none">${RESOURCE_META[res].icon}</text>`;
        hexesSvg += `<text x="${hex.x}" y="${hex.y - 1}" text-anchor="middle" font-family="Inter,sans-serif" font-size="8.5" font-weight="700" letter-spacing="0.5" fill="${labelFill}" opacity="0.92" pointer-events="none">${RESOURCE_META[res].terrain}</text>`;

        if (res === 'council') {
          hexesSvg += `<circle cx="${hex.x}" cy="${(hex.y - 35).toFixed(1)}" r="7.5" fill="#0D3542" stroke="#E0B65A" stroke-width="1.2" pointer-events="none"/>`;
          hexesSvg += `<text x="${hex.x}" y="${(hex.y - 31.8).toFixed(1)}" text-anchor="middle" font-size="9" pointer-events="none">⚓</text>`;
          hexesSvg += `<circle cx="${hex.x}" cy="${(hex.y + 35).toFixed(1)}" r="7.5" fill="#0D3542" stroke="#E0B65A" stroke-width="1.2" pointer-events="none"/>`;
          hexesSvg += `<text x="${hex.x}" y="${(hex.y + 38.2).toFixed(1)}" text-anchor="middle" font-size="9" pointer-events="none">⚓</text>`;
        }

        if (NO_NUMBER_TYPES.has(res) || num === null || num === undefined) {
          if (res === 'lake') {
            const lakeNums = [
              { num: 2, ox: -16, oy: 15 },
              { num: 12, ox: 16, oy: 15 },
              { num: 3, ox: -16, oy: 28 },
              { num: 11, ox: 16, oy: 28 }
            ];
            lakeNums.forEach(({ num, ox, oy }) => {
              hexesSvg += `<circle cx="${hex.x + ox}" cy="${hex.y + oy}" r="7.5" fill="#FAF6EC" stroke="#8A7539" stroke-width="1" pointer-events="none"/>`;
              hexesSvg += `<text x="${hex.x + ox}" y="${hex.y + oy + 3.2}" text-anchor="middle" font-family="Inter,sans-serif" font-size="8.5" font-weight="800" fill="#2A2620" pointer-events="none">${num}</text>`;
            });
          } else if (res === 'lake2') {
            const lakeNums = [
              { num: 4, ox: -13, oy: 22 },
              { num: 10, ox: 13, oy: 22 }
            ];
            lakeNums.forEach(({ num, ox, oy }) => {
              hexesSvg += `<circle cx="${hex.x + ox}" cy="${hex.y + oy}" r="8.5" fill="#FAF6EC" stroke="#8A7539" stroke-width="1.1" pointer-events="none"/>`;
              hexesSvg += `<text x="${hex.x + ox}" y="${hex.y + oy + 3.5}" text-anchor="middle" font-family="Inter,sans-serif" font-size="9.5" font-weight="800" fill="#2A2620" pointer-events="none">${num}</text>`;
            });
          }

          if (board.robberHexId === hex.id) {
            hexesSvg += `<g transform="translate(${hex.x},${hex.y + 21})" pointer-events="none">
          <ellipse cx="0" cy="9" rx="12" ry="4" fill="#000" opacity="0.3"/>
          <path d="M0,-13 C7,-13 9,-5 8,3 C11,5 11,10 6,11 L-6,11 C-11,10 -11,5 -8,3 C-9,-5 -7,-13 0,-13 Z" fill="#2A2620" stroke="#000" stroke-width="0.6"/>
          <circle cx="0" cy="-15" r="5.2" fill="#2A2620" stroke="#000" stroke-width="0.6"/>
        </g>`;
          }
        } else {
          const isDual = !!(board.template && board.template.dualTwoTwelve && num === 12);
          const isRed = (num === 6 || num === 8);
          const cy = hex.y + 22;
          const labelTxt = formatNumberToken(num, board.template);
          hexesSvg += `<circle cx="${hex.x}" cy="${cy}" r="16" fill="url(#grad-token)" stroke="${isRed ? '#9E2B1F' : '#8a7539'}" stroke-width="${isRed ? '2' : '1.3'}" pointer-events="none"/>`;
          hexesSvg += `<text x="${hex.x}" y="${cy + (isDual ? 4.5 : 6.5)}" text-anchor="middle" font-family="Inter,sans-serif" font-size="${isDual ? '12' : '17'}" font-weight="800" fill="${isRed ? '#9E2B1F' : '#2A2620'}" pointer-events="none">${labelTxt}</text>`;
          const pips = effectivePipCount(num, board.template);
          const dotSpacing = 4.3, startX = hex.x - (dotSpacing * (pips - 1)) / 2;
          for (let i = 0; i < pips; i++) hexesSvg += `<circle cx="${(startX + i * dotSpacing).toFixed(1)}" cy="${cy + 11.5}" r="1.15" fill="${isRed ? '#9E2B1F' : '#2A2620'}" pointer-events="none"/>`;
        }
        
        if (isViolated && !isSelected) {
          hexesSvg += `<polygon points="${points}" fill="none" stroke="#EF4444" stroke-width="3.6" stroke-dasharray="7,4" stroke-linejoin="round" pointer-events="none"/>`;
        }
        if (window.DEBUG_COORDS) {
          hexesSvg += `<text x="${hex.x}" y="${hex.y + 42}" text-anchor="middle" font-size="9" font-family="monospace" fill="#FFD700" pointer-events="none">${hex.q},${hex.r}</text>`;
        }
        if (window.DEBUG_REGIONS) {
          const regionColors = { main: '#FF6B6B', islote: '#4ECDC4', water: '#1B5A70', fog: '#718096', land: '#FFD700' };
          const region = Object.entries(board.regionHexIds).find(([k, ids]) => ids.includes(hex.id))?.[0];
          if (region) hexesSvg += `<polygon points="${points}" fill="${regionColors[region]}" opacity="0.35" pointer-events="none"/>`;
        }
        hexesSvg += `</g>`;
      });

      if (board.robberHexId === null && board.template && board.template.fixedRobber && !board.template.noRobber && !board.template.robberOffBoard && !(board.opts && board.opts.citiesAndKnights)) {
        const { x, y } = axialToPixel(board.template.fixedRobber.q, board.template.fixedRobber.r);
        hexesSvg += `<g transform="translate(${x},${y})" pointer-events="none">
          <ellipse cx="0" cy="9" rx="12" ry="4" fill="#000" opacity="0.3"/>
          <path d="M0,-13 C7,-13 9,-5 8,3 C11,5 11,10 6,11 L-6,11 C-11,10 -11,5 -8,3 C-9,-5 -7,-13 0,-13 Z" fill="#2A2620" stroke="#000" stroke-width="0.6"/>
          <circle cx="0" cy="-15" r="5.2" fill="#2A2620" stroke="#000" stroke-width="0.6"/>
        </g>`;
      }

      // Renderizado de Caladeros de Pesca (Los Pescadores de Catán — atenuables y resaltables desde la leyenda)
      let fisheriesSvg = '';
      const hl = appState.highlightedTerrain;
      if (board.fisheries && board.fisheries.length) {
        const isFishMatch = hl === 'fishery';
        const isFishDimmed = !!hl && !isFishMatch;
        const fishOpacity = isFishDimmed ? '0.22' : '1';
        const fishFilter = isFishMatch ? 'url(#glowSelect)' : 'url(#hexShadow)';
        const fishStroke = isFishMatch ? '#E0B65A' : '#DCE7EA';
        const fishStrokeW = isFishMatch ? '2.4' : '1.5';
        board.fisheries.forEach(f => {
          const dist = 44;
          const fx = typeof f.fx === 'number' ? f.fx : (f.x + f.outX * dist);
          const fy = typeof f.fy === 'number' ? f.fy : (f.y + f.outY * dist);
          const isRed = (f.num === 6 || f.num === 8);

          fisheriesSvg += `<g opacity="${fishOpacity}" class="fishery-group">`;
          if (f.p1 && f.p2 && f.v) {
            fisheriesSvg += `<line x1="${f.p1.x.toFixed(1)}" y1="${f.p1.y.toFixed(1)}" x2="${fx.toFixed(1)}" y2="${fy.toFixed(1)}" stroke="#3A889F" stroke-width="2" stroke-linecap="round" stroke-dasharray="3,2" opacity="0.85"/>`;
            fisheriesSvg += `<line x1="${f.v.x.toFixed(1)}" y1="${f.v.y.toFixed(1)}" x2="${fx.toFixed(1)}" y2="${fy.toFixed(1)}" stroke="#3A889F" stroke-width="2" stroke-linecap="round" stroke-dasharray="3,2" opacity="0.85"/>`;
            fisheriesSvg += `<line x1="${f.p2.x.toFixed(1)}" y1="${f.p2.y.toFixed(1)}" x2="${fx.toFixed(1)}" y2="${fy.toFixed(1)}" stroke="#3A889F" stroke-width="2" stroke-linecap="round" stroke-dasharray="3,2" opacity="0.85"/>`;
          }

          fisheriesSvg += `<g transform="translate(${fx.toFixed(1)},${fy.toFixed(1)})" pointer-events="none">
            <rect x="-18" y="-18" width="36" height="36" rx="8" fill="#185A74" stroke="${fishStroke}" stroke-width="${fishStrokeW}" filter="${fishFilter}"/>
            <text x="0" y="-4" text-anchor="middle" font-size="12">🐟</text>
            <circle cx="0" cy="8" r="9.5" fill="#FAF6EC" stroke="${isRed ? '#9E2B1F' : '#8A7539'}" stroke-width="1.2"/>
            <text x="0" y="12" text-anchor="middle" font-family="Inter,sans-serif" font-size="10.5" font-weight="800" fill="${isRed ? '#9E2B1F' : '#2A2620'}">${f.num}</text>
          </g></g>`;
        });
      }

      // Renderizado de Puertos con Muelles Dobles (resaltables desde la leyenda)
      let portsSvg = '';
      const PORT_ICONS = { generic: '⚓', wood: '🌲', brick: '🧱', sheep: '🐑', wheat: '🌾', ore: '⛰️' };
      ports.forEach(p => {
        const dist = typeof p.badgeDist === 'number' ? p.badgeDist : 34;
        const bx = p.x + p.outX * dist, by = p.y + p.outY * dist;
        const fillColor = p.type === 'generic' ? '#C0912E' : HEX_FILL_HEX[p.type];
        const isPortMatch = !hl
          ? false
          : (hl === 'port-generic' ? p.type === 'generic'
            : hl === 'port-specific' ? p.type !== 'generic'
            : p.type === hl);
        const isPortDimmed = !!hl && !isPortMatch;
        const portOpacity = isPortDimmed ? '0.22' : '1';
        const badgeFilter = isPortMatch ? 'url(#glowSelect)' : 'url(#hexShadow)';
        const badgeStroke = isPortMatch ? '#E0B65A' : '#1c1712';
        const badgeStrokeW = isPortMatch ? '2.6' : '1.6';

        portsSvg += `<g opacity="${portOpacity}" class="port-group" data-port-type="${p.type}">`;
        if (p.p1 && p.p2) {
          portsSvg += `<line x1="${p.p1.x.toFixed(1)}" y1="${p.p1.y.toFixed(1)}" x2="${bx.toFixed(1)}" y2="${by.toFixed(1)}" stroke="#E0B65A" stroke-width="${isPortMatch ? '2.8' : '2.2'}" stroke-linecap="round" opacity="0.9"/>`;
          portsSvg += `<line x1="${p.p2.x.toFixed(1)}" y1="${p.p2.y.toFixed(1)}" x2="${bx.toFixed(1)}" y2="${by.toFixed(1)}" stroke="#E0B65A" stroke-width="${isPortMatch ? '2.8' : '2.2'}" stroke-linecap="round" opacity="0.9"/>`;
        }
        portsSvg += `<circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="16" fill="${fillColor}" stroke="${badgeStroke}" stroke-width="${badgeStrokeW}" filter="${badgeFilter}"/>`;
        portsSvg += `<text x="${bx.toFixed(1)}" y="${(by - 3).toFixed(1)}" text-anchor="middle" font-size="13">${PORT_ICONS[p.type]}</text>`;
        portsSvg += `<text x="${bx.toFixed(1)}" y="${(by + 10).toFixed(1)}" text-anchor="middle" font-family="Inter,sans-serif" font-size="8" font-weight="800" fill="#1c1712">${p.type === 'generic' ? '3:1' : '2:1'}</text>`;
        portsSvg += `</g>`;
      });

      // Capas especiales de escenarios de Navegantes 5–8 (Aldeas de Tela, Pueblo Perdido, Ruta Pirata, Maravillas)
      let scenarioOverlaySvg = '';
      const hexByRc = new Map();
      hexes.forEach(hx => { if (hx._rc) hexByRc.set(`${hx._rc[0]},${hx._rc[1]}`, hx); });

      if (board.template && Array.isArray(board.template.clothVillages)) {
        board.template.clothVillages.forEach(v => {
          const hx = hexByRc.get(`${v.r},${v.c}`);
          if (!hx) return;
          const positions = [{ n: v.nums[0], dy: -27 }, { n: v.nums[1], dy: 27 }];
          positions.forEach(({ n, dy }) => {
            const isRed = (n === 6 || n === 8);
            scenarioOverlaySvg += `<g transform="translate(${hx.x.toFixed(1)},${(hx.y + dy).toFixed(1)})" pointer-events="none">
              <circle cx="0" cy="0" r="12.5" fill="#FBF3DC" stroke="${isRed ? '#9E2B1F' : '#8a7539'}" stroke-width="${isRed ? '2' : '1.4'}" filter="url(#hexShadow)"/>
              <text x="0" y="4.2" text-anchor="middle" font-family="Inter,sans-serif" font-size="11.5" font-weight="800" fill="${isRed ? '#9E2B1F' : '#2A2620'}">${n}</text>
              <text x="14" y="3.5" text-anchor="middle" font-size="10">🧵</text>
            </g>`;
          });
        });
      }

      if (board.template && Array.isArray(board.template.tribalRewards)) {
        board.template.tribalRewards.forEach(rw => {
          const hx = hexByRc.get(`${rw.r},${rw.c}`);
          if (!hx) return;
          scenarioOverlaySvg += `<g transform="translate(${hx.x.toFixed(1)},${(hx.y + 22).toFixed(1)})" pointer-events="none">
            <rect x="-19" y="-9" width="38" height="18" rx="9" fill="rgba(42,38,32,0.88)" stroke="#E0B65A" stroke-width="1.2"/>
            <text x="0" y="3.5" text-anchor="middle" font-family="Inter,sans-serif" font-size="9.5" font-weight="700" fill="#F6EFDA">${rw.icon} ${rw.label}</text>
          </g>`;
        });
      }

      if (board.template && Array.isArray(board.template.piratePath) && board.template.piratePath.length > 1) {
        const pts = board.template.piratePath.map(([r, c]) => hexByRc.get(`${r},${c}`)).filter(Boolean);
        if (pts.length > 1) {
          const d = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ') + ' Z';
          scenarioOverlaySvg += `<path d="${d}" fill="none" stroke="#FCA5A5" stroke-width="2.5" stroke-dasharray="6,5" opacity="0.72" pointer-events="none"/>`;
          pts.forEach((p, i) => {
            const nxt = pts[(i + 1) % pts.length];
            const mx = (p.x + nxt.x) / 2, my = (p.y + nxt.y) / 2;
            const ang = Math.atan2(nxt.y - p.y, nxt.x - p.x) * 180 / Math.PI;
            scenarioOverlaySvg += `<g transform="translate(${mx.toFixed(1)},${my.toFixed(1)}) rotate(${ang.toFixed(1)})" pointer-events="none"><polygon points="5,0 -4,-4 -2,0 -4,4" fill="#FCA5A5" opacity="0.88"/></g>`;
          });
        }
      }

      if (board.template && Array.isArray(board.template.pirateFortresses)) {
        board.template.pirateFortresses.forEach(pf => {
          const hx = hexByRc.get(`${pf.r},${pf.c}`);
          if (!hx) return;
          scenarioOverlaySvg += `<g transform="translate(${(hx.x - 24).toFixed(1)},${(hx.y - 24).toFixed(1)})" pointer-events="none">
            <circle cx="0" cy="0" r="11" fill="#2A2620" stroke="#EF4444" stroke-width="1.5"/>
            <text x="0" y="4" text-anchor="middle" font-size="11">🏴‍☠️</text>
          </g>`;
        });
      }

      if (board.template && Array.isArray(board.template.wonderMarkers)) {
        board.template.wonderMarkers.forEach(wm => {
          const hx = hexByRc.get(`${wm.r},${wm.c}`);
          if (!hx) return;
          scenarioOverlaySvg += `<g transform="translate(${(hx.x + 24).toFixed(1)},${(hx.y - 22).toFixed(1)})" pointer-events="none">
            <circle cx="0" cy="0" r="11" fill="#FBF3DC" stroke="#8F6A1E" stroke-width="1.5" filter="url(#hexShadow)"/>
            <text x="0" y="4" text-anchor="middle" font-size="11">${wm.icon}</text>
          </g>`;
        });
      }

      // Marcadores costeros de Asentamiento Portuario inicial en Exploradores y Piratas
      if (board.template && board.template.epStartingCoast) {
        const vMap = new Map();
        hexes.forEach(hx => {
          const r = resourceAssignment[hx.id];
          hexCorners(hx).forEach(c => {
            const k = roundPt(c);
            if (!vMap.has(k)) vMap.set(k, { pt: c, land: false, sea: false });
            const entry = vMap.get(k);
            if (r === 'water' || r === 'council') entry.sea = true;
            else if (!NO_NUMBER_TYPES.has(r)) entry.land = true;
          });
        });
        vMap.forEach(v => {
          if (v.land && v.sea) {
            scenarioOverlaySvg += `<g transform="translate(${v.pt.x.toFixed(1)},${v.pt.y.toFixed(1)})" pointer-events="none">
              <circle cx="0" cy="0" r="6.5" fill="#16A34A" stroke="#FAF6EC" stroke-width="1.4"/>
              <circle cx="0" cy="0" r="2.2" fill="#FAF6EC"/>
            </g>`;
          }
        });
      }

      // Renderizado del Ladrón / Pirata
      let pirateSvg = '';
      if (board.template.seafarers && !board.template.noPirate && !(board.opts && board.opts.citiesAndKnights)) {
        const framePirate = board.template.pirateOnFrame ? getFramePiratePos(frame, board.template.pirateOnFrame) : null;
        const pirateHex = framePirate ? null : pickPirateWaterHex(hexes, resourceAssignment, board.template, board.pirateHexCoord);
        const cx = framePirate ? framePirate.x : (pirateHex ? pirateHex.x : hexes.reduce((a, h) => a + h.x, 0) / hexes.length);
        const cy = framePirate ? framePirate.y : (pirateHex ? pirateHex.y : hexes.reduce((a, h) => a + h.y, 0) / hexes.length);
        pirateSvg = `<g transform="translate(${cx.toFixed(1)},${cy.toFixed(1)})" pointer-events="none">
      <ellipse cx="0" cy="7" rx="16" ry="3.2" fill="#000" opacity="0.3"/>
      <path d="M-14,4 L14,4 L9,11 L-9,11 Z" fill="#2A2620" stroke="#000" stroke-width="0.6"/>
      <line x1="0" y1="4" x2="0" y2="-14" stroke="#2A2620" stroke-width="1.6"/>
      <path d="M0,-13 L11,-3 L0,-3 Z" fill="#9E2B1F" stroke="#000" stroke-width="0.5"/>
      <text x="0" y="23" text-anchor="middle" font-family="Inter,sans-serif" font-size="8" font-weight="700" fill="#DCE7EA">PIRATA</text>
    </g>`;
      }

      // Pips Overlay en Vértices / Intersecciones (siempre precalculado en su capa para alternar en 0 ms)
      let pipsOverlaySvg = '';
      {
        const vertexMap = new Map();
        hexes.forEach(h => {
          if (resourceAssignment[h.id] === 'water') return;
          hexCorners(h).forEach(c => {
            const k = roundPt(c);
            if (!vertexMap.has(k)) vertexMap.set(k, { pt: c, hexIds: [] });
            vertexMap.get(k).hexIds.push(h.id);
          });
        });
        vertexMap.forEach(v => {
          let sumPips = 0;
          v.hexIds.forEach(id => {
            const num = numberAssignment[id];
            if (num) sumPips += effectivePipCount(num, board.template);
          });
          if (sumPips > 0) {
            const color = sumPips >= 11 ? '#9E2B1F' : sumPips >= 8 ? '#C0912E' : '#2A2620';
            pipsOverlaySvg += `<circle cx="${v.pt.x.toFixed(1)}" cy="${v.pt.y.toFixed(1)}" r="10" fill="#FBF3DC" stroke="${color}" stroke-width="1.5" pointer-events="none"/>`;
            pipsOverlaySvg += `<text x="${v.pt.x.toFixed(1)}" y="${(v.pt.y + 3.5).toFixed(1)}" text-anchor="middle" font-family="Inter,sans-serif" font-size="10" font-weight="800" fill="${color}" pointer-events="none">${sumPips}</text>`;
          }
        });
      }

      return `<svg id="catanSvg" viewBox="${minX} ${minY} ${w} ${h}" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
    ${defs}
    <g id="viewportGroup" transform="translate(${appState.viewState.panX},${appState.viewState.panY}) scale(${appState.viewState.zoom})">
      <rect x="${minX - 500}" y="${minY - 500}" width="${w + 1000}" height="${h + 1000}" fill="#0d3542"/>
      <g id="layer-frame">${frameSvg}</g>
      <g id="layer-water">${waterSvg}</g>
      <g id="layer-ports">${portsSvg}</g>
      <g id="layer-fisheries">${fisheriesSvg}</g>
      <g id="layer-hexes">${hexesSvg}</g>
      <g id="layer-bridges">${bridgesSvg}</g>
      <g id="layer-heatmap" pointer-events="none" style="display:${appState.activeHeatmap ? '' : 'none'}">${heatmapSvg}</g>
      <g id="layer-scenario">${scenarioOverlaySvg}</g>
      <g id="layer-pirate">${pirateSvg}</g>
      <g id="layer-pips" pointer-events="none" style="display:${appState.activePipsOverlay ? '' : 'none'}">${pipsOverlaySvg}</g>
    </g>
      </svg>`;
    }

    function clampZoom(z) { return Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, z)); }

    function setupInteractiveControls({ onHexClick } = {}) {
      const viewport = document.getElementById('svgViewport');
      const tooltip = document.getElementById('hexTooltip');

      function clientToSvgPoint(clientX, clientY) {
        const svg = document.getElementById('catanSvg');
        if (!svg || !svg.getScreenCTM) return null;
        const ctm = svg.getScreenCTM();
        if (!ctm) return null;
        const pt = svg.createSVGPoint();
        pt.x = clientX;
        pt.y = clientY;
        return pt.matrixTransform(ctm.inverse());
      }

      function getSvgPixelsPerUnit() {
        const svg = document.getElementById('catanSvg');
        const ctm = svg && svg.getScreenCTM ? svg.getScreenCTM() : null;
        return (ctm && ctm.a > 0) ? ctm.a : 1;
      }

      function zoomAtClientPoint(targetZoom, clientX, clientY) {
        const oldZoom = appState.viewState.zoom;
        const newZoom = clampZoom(targetZoom);
        if (newZoom === oldZoom) return;
        const pt = clientToSvgPoint(clientX, clientY);
        if (pt) {
          const ratio = newZoom / oldZoom;
          appState.viewState.panX = pt.x - (pt.x - appState.viewState.panX) * ratio;
          appState.viewState.panY = pt.y - (pt.y - appState.viewState.panY) * ratio;
        }
        appState.viewState.zoom = newZoom;
        updateViewportTransform();
      }

      function showHexTooltip(hexId, clientX, clientY) {
        if (!appState.currentBoard) return;
        const hex = appState.currentBoard.hexes[hexId];
        if (!hex) return;
        const res = appState.currentBoard.resourceAssignment[hexId];
        const num = appState.currentBoard.numberAssignment[hexId];
        const isRobber = appState.currentBoard.robberHexId === hexId;

        const pips = num ? effectivePipCount(num, appState.currentBoard.template) : 0;
        const hexViolations = (appState.currentBoard.ruleViolations && appState.currentBoard.ruleViolations.violations || [])
          .filter(v => v.hexIds.includes(hexId));
        let html = `<b>${RESOURCE_META[res].icon} ${RESOURCE_META[res].terrain}</b><br>`;
        if (num) html += `Ficha: <b>${formatNumberToken(num, appState.currentBoard.template)}</b> (${pips} pips)<br>`;
        if (isRobber) html += `🥷 <b>El Ladrón está aquí</b><br>`;
        if (hexViolations.length) html += `<span class="tooltip-violation">⚠️ ${hexViolations.map(v => v.label).join(' · ')}</span><br>`;
        html += `<span class="tooltip-axial">Axial: (${hex.q}, ${hex.r})</span>`;

        tooltip.innerHTML = html;
        tooltip.style.display = 'block';
        const rect = viewport.getBoundingClientRect();
        const tw = tooltip.offsetWidth || 160;
        const th = tooltip.offsetHeight || 70;
        let left = clientX - rect.left + 14;
        let top = clientY - rect.top + 14;
        if (left + tw + 16 > rect.width) left = Math.max(8, clientX - rect.left - tw - 18);
        if (top + th + 16 > rect.height) top = Math.max(8, clientY - rect.top - th - 18);
        tooltip.style.left = left + 'px';
        tooltip.style.top = top + 'px';
      }

      // Pointer Events: un mismo código para ratón, lápiz y pantallas táctiles.
      // 1 dedo/ratón = arrastrar (1:1 en unidades SVG) · 2 dedos = pellizcar centrado + pan.
      const activePointers = new Map();
      let dragStartClient = { x: 0, y: 0 };
      let dragStartPan = { x: 0, y: 0 };
      let dragMoved = false;
      let pinchStartDist = 0;
      let pinchStartZoom = 1;
      let pinchStartMidSvg = null;
      let pinchStartPan = { x: 0, y: 0 };
      let longPressTimer = null;
      let longPressTriggered = false;

      function clearLongPress() {
        if (longPressTimer) { clearTimeout(longPressTimer); longPressTimer = null; }
      }

      function beginDrag(x, y) {
        appState.viewState.isDragging = true;
        dragStartClient = { x, y };
        dragStartPan = { x: appState.viewState.panX, y: appState.viewState.panY };
        dragMoved = false;
      }

      function pointerDistance() {
        const [a, b] = [...activePointers.values()];
        return Math.hypot(a.x - b.x, a.y - b.y);
      }

      function pointerMidpoint() {
        const [a, b] = [...activePointers.values()];
        return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      }

      viewport.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (activePointers.size === 1) {
          longPressTriggered = false;
          clearLongPress();
          const hexGroup = e.target.closest('[data-hex-id]');
          if (e.pointerType !== 'mouse' && hexGroup && !appState.activeEditMode && appState.swapHexId === null) {
            const hexId = parseInt(hexGroup.dataset.hexId, 10);
            const cx = e.clientX, cy = e.clientY;
            longPressTimer = setTimeout(() => {
              longPressTriggered = true;
              appState.viewState.isDragging = false;
              showHexTooltip(hexId, cx, cy);
            }, 320);
          }
          beginDrag(e.clientX, e.clientY);
        } else if (activePointers.size === 2) {
          clearLongPress();
          appState.viewState.isDragging = false;
          pinchStartDist = pointerDistance();
          pinchStartZoom = appState.viewState.zoom;
          const mid = pointerMidpoint();
          pinchStartMidSvg = clientToSvgPoint(mid.x, mid.y);
          pinchStartPan = { x: appState.viewState.panX, y: appState.viewState.panY };
          tooltip.style.display = 'none';
        }
      });

      window.addEventListener('pointermove', (e) => {
        if (!activePointers.has(e.pointerId)) return;
        activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (activePointers.size >= 2 && pinchStartDist > 0) {
          const newZoom = clampZoom(pinchStartZoom * (pointerDistance() / pinchStartDist));
          const mid = pointerMidpoint();
          const curMidSvg = clientToSvgPoint(mid.x, mid.y);
          if (pinchStartMidSvg && curMidSvg) {
            const ratio = newZoom / pinchStartZoom;
            appState.viewState.panX = curMidSvg.x - (pinchStartMidSvg.x - pinchStartPan.x) * ratio;
            appState.viewState.panY = curMidSvg.y - (pinchStartMidSvg.y - pinchStartPan.y) * ratio;
          }
          appState.viewState.zoom = newZoom;
          updateViewportTransform();
        } else if (appState.viewState.isDragging) {
          const dxPx = e.clientX - dragStartClient.x;
          const dyPx = e.clientY - dragStartClient.y;
          if (Math.hypot(dxPx, dyPx) > 6) {
            dragMoved = true;
            clearLongPress();
            tooltip.style.display = 'none';
          }
          const scale = getSvgPixelsPerUnit();
          appState.viewState.panX = dragStartPan.x + dxPx / scale;
          appState.viewState.panY = dragStartPan.y + dyPx / scale;
          updateViewportTransform();
        }
      });

      function endPointer(e) {
        if (!activePointers.has(e.pointerId)) return;
        clearLongPress();
        activePointers.delete(e.pointerId);
        if (activePointers.size === 1) {
          // Al soltar un dedo del pellizco, se continúa arrastrando con el otro sin saltos.
          pinchStartDist = 0;
          const p = [...activePointers.values()][0];
          beginDrag(p.x, p.y);
        } else if (activePointers.size === 0) {
          pinchStartDist = 0;
          appState.viewState.isDragging = false;
          if (e.pointerType !== 'mouse' && !dragMoved && !longPressTriggered && !appState.activeEditMode && appState.swapHexId === null) {
            const hexGroup = e.target.closest ? e.target.closest('[data-hex-id]') : null;
            if (hexGroup) {
              showHexTooltip(parseInt(hexGroup.dataset.hexId, 10), e.clientX, e.clientY);
            } else {
              tooltip.style.display = 'none';
            }
          }
        }
      }
      window.addEventListener('pointerup', endPointer);
      window.addEventListener('pointercancel', endPointer);

      // Zoom con rueda centrado en el cursor (rango 0.65x a 2.5x)
      viewport.addEventListener('wheel', (e) => {
        e.preventDefault();
        const zoomFactor = e.deltaY < 0 ? 1.1 : 0.91;
        zoomAtClientPoint(appState.viewState.zoom * zoomFactor, e.clientX, e.clientY);
      }, { passive: false });

      // Hover & Tooltip (ratón)
      viewport.addEventListener('mousemove', (e) => {
        if (appState.viewState.isDragging) return;
        const hexGroup = e.target.closest('[data-hex-id]');
        if (hexGroup && appState.currentBoard) {
          showHexTooltip(parseInt(hexGroup.dataset.hexId, 10), e.clientX, e.clientY);
        } else {
          tooltip.style.display = 'none';
        }
      });

      viewport.addEventListener('mouseleave', () => { tooltip.style.display = 'none'; });

      viewport.addEventListener('click', (e) => {
        if (dragMoved) return;
        const hexGroup = e.target.closest('[data-hex-id]');
        if (!hexGroup || !appState.currentBoard) return;
        const hexId = parseInt(hexGroup.dataset.hexId, 10);
        appState.focusedHexId = hexId;
        if (onHexClick) onHexClick(hexId);
      });

      // Navegación accesible por teclado en hexágonos (tabindex itinerante + flechas + Enter/Espacio)
      viewport.addEventListener('focusin', (e) => {
        const hexEl = e.target && e.target.closest ? e.target.closest('[data-hex-id]') : null;
        if (!hexEl || !appState.currentBoard) return;
        const hexId = parseInt(hexEl.dataset.hexId, 10);
        appState.focusedHexId = hexId;
        viewport.querySelectorAll('[data-hex-id]').forEach(el => {
          el.setAttribute('tabindex', el === hexEl ? '0' : '-1');
        });
        if (typeof hexEl.getBoundingClientRect === 'function') {
          const r = hexEl.getBoundingClientRect();
          showHexTooltip(hexId, r.left + r.width / 2, r.top + r.height / 2);
        }
      });

      viewport.addEventListener('focusout', (e) => {
        if (!e.relatedTarget || !viewport.contains(e.relatedTarget)) {
          tooltip.style.display = 'none';
        }
      });

      viewport.addEventListener('keydown', (e) => {
        const hexEl = e.target && e.target.closest ? e.target.closest('[data-hex-id]') : null;
        if (!hexEl || !appState.currentBoard) return;
        const hexId = parseInt(hexEl.dataset.hexId, 10);
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (appState.activeEditMode || appState.swapHexId !== null) {
            if (onHexClick) onHexClick(hexId);
          } else if (typeof hexEl.getBoundingClientRect === 'function') {
            const r = hexEl.getBoundingClientRect();
            showHexTooltip(hexId, r.left + r.width / 2, r.top + r.height / 2);
          }
          return;
        }
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowDown') {
          e.preventDefault();
          const curHex = appState.currentBoard.hexes[hexId];
          const nextHex = findDirectionalHex(appState.currentBoard.hexes, curHex, e.key);
          if (nextHex) {
            const nextEl = viewport.querySelector(`[data-hex-id="${nextHex.id}"]`);
            if (nextEl && typeof nextEl.focus === 'function') {
              nextEl.focus({ preventScroll: true });
            }
          }
        }
      });

      function zoomAtViewportCenter(factor) {
        const rect = viewport.getBoundingClientRect();
        zoomAtClientPoint(appState.viewState.zoom * factor, rect.left + rect.width / 2, rect.top + rect.height / 2);
      }

      document.getElementById('btnZoomIn').addEventListener('click', () => zoomAtViewportCenter(1.18));
      document.getElementById('btnZoomOut').addEventListener('click', () => zoomAtViewportCenter(0.85));
      document.getElementById('btnResetView').addEventListener('click', () => { appState.viewState.zoom = 1; appState.viewState.panX = 0; appState.viewState.panY = 0; updateViewportTransform(); });

      document.getElementById('btnToggleHeatmap').addEventListener('click', (e) => {
        appState.activeHeatmap = !appState.activeHeatmap;
        e.target.classList.toggle('active', appState.activeHeatmap);
        const layer = document.getElementById('layer-heatmap');
        if (layer) layer.style.display = appState.activeHeatmap ? '' : 'none';
        else renderCurrentBoard();
      });

      document.getElementById('btnTogglePips').addEventListener('click', (e) => {
        appState.activePipsOverlay = !appState.activePipsOverlay;
        e.target.classList.toggle('active', appState.activePipsOverlay);
        const layer = document.getElementById('layer-pips');
        if (layer) layer.style.display = appState.activePipsOverlay ? '' : 'none';
        else renderCurrentBoard();
      });
    }

    function findDirectionalHex(hexes, currentHex, directionKey) {
      if (!hexes || !currentHex) return null;
      let best = null;
      let bestScore = Infinity;
      for (const h of hexes) {
        if (h.id === currentHex.id) continue;
        const dx = h.x - currentHex.x;
        const dy = h.y - currentHex.y;
        let score = Infinity;
        if (directionKey === 'ArrowRight' && dx > 12) {
          score = dx + Math.abs(dy) * 2.5;
        } else if (directionKey === 'ArrowLeft' && dx < -12) {
          score = -dx + Math.abs(dy) * 2.5;
        } else if (directionKey === 'ArrowDown' && dy > 12) {
          score = dy + Math.abs(dx) * 1.4;
        } else if (directionKey === 'ArrowUp' && dy < -12) {
          score = -dy + Math.abs(dx) * 1.4;
        }
        if (score < bestScore) {
          bestScore = score;
          best = h;
        }
      }
      return best;
    }

    function updateViewportTransform() {
      const g = document.getElementById('viewportGroup');
      if (g) g.setAttribute('transform', `translate(${appState.viewState.panX},${appState.viewState.panY}) scale(${appState.viewState.zoom})`);
    }

    function renderCurrentBoard() {
      if (typeof document === 'undefined' || !appState.currentBoard) return;
      const vp = document.getElementById('svgViewport');
      if (!vp) return;
      const active = document.activeElement;
      const focusedHexId = (active && typeof vp.contains === 'function' && vp.contains(active) && active.dataset && active.dataset.hexId !== undefined)
        ? active.dataset.hexId
        : null;
      vp.innerHTML = renderBoardSVG(appState.currentBoard);
      if (focusedHexId !== null && typeof vp.querySelector === 'function') {
        const nextEl = vp.querySelector(`[data-hex-id="${focusedHexId}"]`);
        if (nextEl && typeof nextEl.focus === 'function') nextEl.focus({ preventScroll: true });
      }
    }

    // >>> MODULE: src/storage/persistence.js
    // ============================================================
    // UTILIDADES, PERSISTENCIA, MIGRACIONES Y RESPALDOS JSON
    // ============================================================

    function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }

    function wireConfirmDelete(btn, onConfirm) {
      let armed = false;
      let timer = null;
      const original = btn.innerHTML;
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        if (!armed) {
          armed = true;
          btn.innerHTML = '¿Seguro?';
          btn.classList.add('btn-icon-confirm');
          timer = setTimeout(() => { armed = false; btn.innerHTML = original; btn.classList.remove('btn-icon-confirm'); }, 3000);
          return;
        }
        clearTimeout(timer);
        await onConfirm();
      });
    }

    function showInlineMessage(containerId, text) {
      const el = document.getElementById(containerId);
      if (!el) return;
      el.textContent = text;
      el.style.display = 'block';
      clearTimeout(el._hideTimer);
      el._hideTimer = setTimeout(() => { el.style.display = 'none'; }, 4000);
    }
    function escapeHtml(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
    // Sanea colores de jugador antes de interpolarlos en atributos style="background:...".
    // Solo se acepta hexadecimal de 6 dígitos para evitar rupturas de atributos HTML.
    function sanitizeColor(c) {
      return typeof c === 'string' && /^#[0-9A-Fa-f]{6}$/.test(c) ? c : '#D97706';
    }

    function showToast(text, type = 'info', ms = 4500) {
      const host = document.getElementById('toastHost');
      if (!host) { console.warn(text); return; }
      const el = document.createElement('div');
      el.className = `toast toast-${type}`;
      el.setAttribute('role', type === 'error' ? 'alert' : 'status');
      el.textContent = text;
      let closed = false;
      const close = () => {
        if (closed) return;
        closed = true;
        el.classList.add('toast-out');
        setTimeout(() => el.remove(), 260);
      };
      el.addEventListener('click', close);
      host.appendChild(el);
      setTimeout(close, ms);
    }

    const IDB_NAME = 'catan_board_gen_db';
    const IDB_STORE = 'kv';
    let _idbPromise = null;

    function openPersistenceDb() {
      if (_idbPromise !== null) return _idbPromise;
      if (typeof indexedDB === 'undefined') {
        _idbPromise = Promise.resolve(null);
        return _idbPromise;
      }
      _idbPromise = new Promise((resolve) => {
        try {
          const req = indexedDB.open(IDB_NAME, 1);
          req.onupgradeneeded = () => {
            const db = req.result;
            if (!db.objectStoreNames.contains(IDB_STORE)) db.createObjectStore(IDB_STORE);
          };
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => resolve(null);
        } catch (_) {
          resolve(null);
        }
      });
      return _idbPromise;
    }

    async function idbGet(key) {
      const db = await openPersistenceDb();
      if (!db) return undefined;
      return new Promise((resolve) => {
        try {
          const tx = db.transaction(IDB_STORE, 'readonly');
          const req = tx.objectStore(IDB_STORE).get(key);
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => resolve(undefined);
        } catch (_) {
          resolve(undefined);
        }
      });
    }

    async function idbSet(key, val) {
      const db = await openPersistenceDb();
      if (!db) return false;
      return new Promise((resolve) => {
        try {
          const tx = db.transaction(IDB_STORE, 'readwrite');
          tx.objectStore(IDB_STORE).put(val, key);
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
        } catch (_) {
          resolve(false);
        }
      });
    }

    function getStorageBackendLabel() {
      return typeof indexedDB !== 'undefined' ? 'IndexedDB + localStorage (persistente)' : 'localStorage';
    }

    async function loadKey(key, fallback) {
      try {
        if (window.storage && window.storage.get) {
          const r = await window.storage.get(key, false);
          return r ? JSON.parse(r.value) : fallback;
        }
        const idbVal = await idbGet(key);
        if (idbVal !== undefined) return idbVal;
        const val = typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null;
        if (val !== null) {
          const parsed = JSON.parse(val);
          // Migración transparente desde localStorage hacia IndexedDB en la primera lectura
          idbSet(key, parsed).catch(() => {});
          return parsed;
        }
        return fallback;
      } catch (e) { return fallback; }
    }

    /** Guarda un valor en IndexedDB (primario) y espejo en localStorage. Devuelve true/false. */
    async function saveKey(key, val, { silent = false } = {}) {
      try {
        if (window.storage && window.storage.set) {
          await window.storage.set(key, JSON.stringify(val), false);
          return true;
        }
        const savedIdb = await idbSet(key, val);
        let savedLs = false;
        let lsErr = null;
        try {
          if (typeof localStorage !== 'undefined') {
            localStorage.setItem(key, JSON.stringify(val));
            savedLs = true;
          }
        } catch (e) {
          lsErr = e;
        }
        if (savedIdb || savedLs) return true;
        throw lsErr || new Error('Sin almacenamiento disponible');
      } catch (e) {
        console.error('Error guardando ' + key, e);
        if (!silent) {
          const quota = e && (e.name === 'QuotaExceededError' || e.code === 22);
          showToast(quota
            ? '⚠️ El almacenamiento del navegador está lleno y no se pudo guardar. Exporta un respaldo desde 💾 Respaldo.'
            : '⚠️ No se pudieron guardar los cambios. Exporta un respaldo desde 💾 Respaldo para no perder datos.', 'error', 10000);
        }
        return false;
      }
    }


    function toInt(v) {
      if (typeof v === 'boolean') return v ? 1 : 0;
      const n = parseInt(v, 10);
      return Number.isFinite(n) ? n : 0;
    }

    function migrateEntry(e) {
      const out = { ...(e || {}) };
      out.playerId = out.playerId || null;
      out.name = out.name || 'Jugador';
      const colorMeta = out.pieceColor ? getPieceColorMeta(out.pieceColor) : null;
      out.pieceColor = colorMeta ? colorMeta.id : null;
      ENTRY_NUM_FIELDS.forEach(f => { out[f] = toInt(out[f]); });
      ENTRY_BOOL_FIELDS.forEach(f => { out[f] = !!out[f]; });
      return out;
    }

    function migrateGame(g) {
      if (!g || typeof g !== 'object') return null;
      const out = { ...g };
      out.id = out.id || uid();
      out.date = out.date || '';
      out.groupId = out.groupId || null;
      out.boardId = out.boardId || null;
      if (out.boardLabel === undefined) out.boardLabel = out.boardId ? (BOARD_TEMPLATES[out.boardId]?.label || null) : null;
      out.expansion = out.expansion || 'Catán Estándar';
      out.entreAmigos = !!out.entreAmigos;
      out.botaVieja = !!out.botaVieja;
      out.portCaptain = !!out.portCaptain;
      out.seed = out.seed || null;
      out.targetVp = toInt(out.targetVp) || getEffectiveTargetVp(out.boardId, out.expansion, out.entreAmigos, out.portCaptain);
      out.entries = Array.isArray(out.entries) ? out.entries.map(migrateEntry) : [];
      out.boardSnapshot = out.boardSnapshot || null;
      out.schemaVersion = SCHEMA_VERSION;
      return out;
    }

    function migratePlayer(p) {
      if (!p || typeof p !== 'object') return null;
      return { ...p, id: p.id || uid(), name: String(p.name || 'Jugador'), color: sanitizeColor(p.color) };
    }

    function migrateGroup(g) {
      if (!g || typeof g !== 'object') return null;
      return { ...g, id: g.id || uid(), name: String(g.name || 'Grupo'), playerIds: Array.isArray(g.playerIds) ? g.playerIds : [] };
    }

    function migrateCollection(list, fn) {
      const src = Array.isArray(list) ? list : [];
      let changed = !Array.isArray(list);
      const out = [];
      src.forEach(item => {
        const m = fn(item);
        if (!m) { changed = true; return; }
        if (JSON.stringify(m) !== JSON.stringify(item)) changed = true;
        out.push(m);
      });
      return { out, changed };
    }

    async function loadAllData() {
      const rawPlayers = await loadKey('catan_players', []);
      const rawGroups = await loadKey('catan_groups', []);
      const rawGames = await loadKey('catan_games', []);
      appState.lastBackup = await loadKey('catan_last_backup', null);

      const p = migrateCollection(rawPlayers, migratePlayer);
      const gr = migrateCollection(rawGroups, migrateGroup);
      const ga = migrateCollection(rawGames, migrateGame);
      appState.players = p.out; appState.groups = gr.out; appState.games = ga.out;

      if (p.changed || gr.changed || ga.changed) {
        // Copia de seguridad única de los datos tal como estaban antes de la primera migración.
        const safety = await loadKey('catan_premigration_backup', null);
        if (!safety) {
          await saveKey('catan_premigration_backup', { date: new Date().toISOString(), players: rawPlayers, groups: rawGroups, games: rawGames }, { silent: true });
        }
        if (p.changed) await saveKey('catan_players', appState.players);
        if (gr.changed) await saveKey('catan_groups', appState.groups);
        if (ga.changed) await saveKey('catan_games', appState.games);
      }
    }


    function makeBoardSnapshot(board, inputSeed) {
      if (!board) return null;
      return {
        v: GENERATOR_VERSION,
        templateId: board.templateId,
        seed: board.seed,
        shareSeed: board.shareSeed || null,
        inputSeed: inputSeed || board.shareSeed || board.seed,
        opts: board.opts || null,
        res: [...board.resourceAssignment],
        num: [...board.numberAssignment],
        ports: (board.ports || []).map(pt => pt.type),
        robberHexId: board.robberHexId ?? null,
        edited: !!board.isEdited
      };
    }

    // ---------- Exportar / importar respaldo ----------
    function gamesSinceBackup() {
      const ids = new Set(appState.lastBackup?.gameIds || []);
      return appState.games.filter(g => !ids.has(g.id)).length;
    }

    async function exportBackup() {
      const payload = {
        app: 'Generador CATAN', appVersion: '6', generatorVersion: GENERATOR_VERSION, schemaVersion: SCHEMA_VERSION,
        exportedAt: new Date().toISOString(), players: appState.players, groups: appState.groups, games: appState.games
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const d = new Date();
      const stamp = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const a = document.createElement('a');
      a.download = `catan-respaldo-${stamp}.json`;
      a.href = URL.createObjectURL(blob);
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1500);
      appState.lastBackup = { date: payload.exportedAt, gameIds: appState.games.map(g => g.id) };
      await saveKey('catan_last_backup', appState.lastBackup);
      showToast(`✅ Respaldo exportado: ${appState.players.length} jugadores, ${appState.groups.length} grupos y ${appState.games.length} partidas.`, 'ok');
    }

    async function importBackup(file, mode) {
      let data;
      try { data = JSON.parse(await file.text()); }
      catch (e) { showToast('❌ El archivo no es un JSON válido.', 'error'); return; }
      if (!data || !Array.isArray(data.players) || !Array.isArray(data.games)) {
        showToast('❌ El archivo no parece un respaldo del Generador CATAN.', 'error');
        return;
      }
      if (data.schemaVersion && data.schemaVersion > SCHEMA_VERSION) {
        showToast('⚠️ El respaldo viene de una versión más nueva del generador; algunos datos podrían no mostrarse.', 'warn', 8000);
      }
      const inPlayers = migrateCollection(data.players, migratePlayer).out;
      const inGroups = migrateCollection(data.groups || [], migrateGroup).out;
      const inGames = migrateCollection(data.games, migrateGame).out;

      let summary;
      if (mode === 'replace') {
        if (!confirm(`Se reemplazarán TODOS los datos actuales (${appState.players.length} jugadores, ${appState.games.length} partidas) por los del archivo (${inPlayers.length} jugadores, ${inGames.length} partidas). ¿Continuar?`)) return;
        await saveKey('catan_autobackup_before_import', { date: new Date().toISOString(), players: appState.players, groups: appState.groups, games: appState.games }, { silent: true });
        appState.players = inPlayers; appState.groups = inGroups; appState.games = inGames;
        summary = `✅ Datos reemplazados: ${appState.players.length} jugadores, ${appState.groups.length} grupos y ${appState.games.length} partidas.`;
      } else {
        // Combinar: los jugadores con el mismo id o el mismo nombre se unifican.
        const idMap = {};
        const newPlayers = [];
        inPlayers.forEach(p => {
          const byId = appState.players.find(x => x.id === p.id);
          const byName = appState.players.find(x => x.name.trim().toLowerCase() === p.name.trim().toLowerCase());
          const match = byId || byName;
          idMap[p.id] = match ? match.id : p.id;
          if (!match) newPlayers.push(p);
        });
        const remap = id => idMap[id] || id;
        const groupIds = new Set(appState.groups.map(g => g.id));
        const newGroups = inGroups.filter(g => !groupIds.has(g.id)).map(g => ({ ...g, playerIds: [...new Set(g.playerIds.map(remap))] }));
        const gameIds = new Set(appState.games.map(g => g.id));
        const newGames = inGames.filter(g => !gameIds.has(g.id)).map(g => ({ ...g, entries: g.entries.map(e => ({ ...e, playerId: remap(e.playerId) })) }));
        appState.players = [...appState.players, ...newPlayers];
        appState.groups = [...appState.groups, ...newGroups];
        appState.games = [...appState.games, ...newGames];
        const skipped = inGames.length - newGames.length;
        summary = `✅ Importado: ${newPlayers.length} jugadores, ${newGroups.length} grupos y ${newGames.length} partidas nuevas` + (skipped ? ` (${skipped} ya existían).` : '.');
      }
      const ok = (await saveKey('catan_players', appState.players)) & (await saveKey('catan_groups', appState.groups)) & (await saveKey('catan_games', appState.games));
      if (ok) showToast(summary, 'ok', 7000);
      renderBackupView();
    }

    function renderBackupView() {
      const el = document.getElementById('sub-backup');
      if (!el) return;
      const since = gamesSinceBackup();
      const last = appState.lastBackup?.date ? new Date(appState.lastBackup.date).toLocaleString('es-MX') : 'Nunca';
      el.innerHTML = `
        <div class="game-card backup-card">
          <h2 class="backup-title">💾 Respaldo de datos</h2>
          <p class="backup-text">Tus jugadores, grupos y partidas se guardan solo en este navegador. Si se borra la caché o cambias de equipo, se pierden. Exporta un respaldo de vez en cuando y guárdalo en la nube o en tu correo.</p>
          <div class="backup-stats">
            <div><b>${appState.players.length}</b><span>Jugadores</span></div>
            <div><b>${appState.groups.length}</b><span>Grupos</span></div>
            <div><b>${appState.games.length}</b><span>Partidas</span></div>
            <div class="${since > 0 ? 'warn' : ''}"><b>${since}</b><span>Sin respaldar</span></div>
          </div>
          <p class="backup-text">Último respaldo: <b>${escapeHtml(last)}</b> · Motor local: <b>${escapeHtml(getStorageBackendLabel())}</b></p>
          <button class="btn btn-primary" id="btnExportData">⤓ Exportar respaldo (JSON)</button>
        </div>
        <div class="game-card backup-card">
          <h3 class="backup-title">⤒ Importar respaldo</h3>
          <div class="backup-modes">
            <label><input type="radio" name="importMode" value="merge" checked> <span><b>Combinar</b> — añade lo que no exista. Los jugadores con el mismo nombre se unifican.</span></label>
            <label><input type="radio" name="importMode" value="replace"> <span><b>Reemplazar todo</b> — sustituye los datos actuales por los del archivo (se guarda una copia automática antes).</span></label>
          </div>
          <input type="file" id="importFile" accept=".json,application/json" hidden>
          <button class="btn btn-secondary" id="btnImportData">📂 Elegir archivo de respaldo…</button>
        </div>`;
      document.getElementById('btnExportData').addEventListener('click', async () => { await exportBackup(); renderBackupView(); });
      const fileInput = document.getElementById('importFile');
      document.getElementById('btnImportData').addEventListener('click', () => fileInput.click());
      fileInput.addEventListener('change', async () => {
        const file = fileInput.files && fileInput.files[0];
        if (!file) return;
        const mode = el.querySelector('input[name="importMode"]:checked')?.value || 'merge';
        await importBackup(file, mode);
        fileInput.value = '';
      });
    }

    // >>> MODULE: src/ui/boardEditor.js
    // ============================================================
    // EDITOR INTERACTIVO DE TABLERO (HISTORIAL, MODAL, INTERCAMBIO)
    // ============================================================

    let _onBoardEdited = null;
    const MAX_EDIT_HISTORY = 40;

    const ALL_EDIT_TERRAINS = [
      'wood', 'brick', 'sheep', 'wheat', 'ore', 'desert',
      'gold', 'lake', 'swamp', 'oasis', 'quarry', 'glassworks',
      'castle', 'fog', 'fogParrot', 'fogGoose', 'council', 'water'
    ];

    function getTemplateTerrains(board) {
      const base = ['wood', 'brick', 'sheep', 'wheat', 'ore'];
      const allowed = new Set(base);
      const tpl = board && board.template;
      if (tpl) {
        ALL_EDIT_TERRAINS.forEach(t => {
          if (templateHasResource(tpl, t)) allowed.add(t);
        });
        if (tpl.family === 'oceania' || tpl.fogCells) allowed.add('fog');
        if (tpl.fogStackNote && /\boro\b/i.test(tpl.fogStackNote)) allowed.add('gold');
        if (tpl.fogStackNote && /\bdesierto/i.test(tpl.fogStackNote)) allowed.add('desert');
        if (tpl.proceduralIslands || tpl.islands || tpl.waterInPool || tpl.proceduralFixedSizeIslands || tpl.officialArcLayout || tpl.gridMap || tpl.gridVariants) {
          allowed.add('water');
        }
      }
      if (board && Array.isArray(board.resourceAssignment)) {
        board.resourceAssignment.forEach(r => {
          if (r === 'lake2') allowed.add('lake');
          else if (ALL_EDIT_TERRAINS.includes(r)) allowed.add(r);
        });
      }
      return ALL_EDIT_TERRAINS.filter(t => allowed.has(t));
    }

    function captureEditSnapshot(board) {
      return {
        res: [...board.resourceAssignment],
        num: [...board.numberAssignment],
        robberHexId: board.robberHexId,
        isEdited: !!board.isEdited
      };
    }

    function restoreEditSnapshot(board, snap) {
      board.resourceAssignment = [...snap.res];
      board.numberAssignment = [...snap.num];
      board.robberHexId = snap.robberHexId;
      board.isEdited = !!snap.isEdited;
    }

    function recomputeBoardAfterEdit(board) {
      const evalRes = evaluateBoardRules(board);
      board.ruleViolations = evalRes;
      board.pipScore = evalRes.pipScore;
    }

    function updateEditToolbarUI() {
      if (typeof document === 'undefined') return;
      const undoBtn = document.getElementById('btnUndoEdit');
      const redoBtn = document.getElementById('btnRedoEdit');
      if (undoBtn) {
        undoBtn.disabled = appState.editUndoStack.length === 0;
        undoBtn.title = appState.editUndoStack.length > 0
          ? `Deshacer edición (${appState.editUndoStack.length}) · Ctrl+Z`
          : 'Nada que deshacer (Ctrl+Z)';
      }
      if (redoBtn) {
        redoBtn.disabled = appState.editRedoStack.length === 0;
        redoBtn.title = appState.editRedoStack.length > 0
          ? `Rehacer edición (${appState.editRedoStack.length}) · Ctrl+Y`
          : 'Nada que rehacer (Ctrl+Y)';
      }
    }

    function clearEditHistory() {
      appState.editUndoStack = [];
      appState.editRedoStack = [];
      appState.editShowAllTerrains = false;
      updateEditToolbarUI();
    }

    function updateSwapBanner() {
      if (typeof document === 'undefined') return;
      const banner = document.getElementById('swapBanner');
      const textEl = document.getElementById('swapBannerText');
      if (!banner) return;
      if (appState.swapHexId === null || !appState.currentBoard) {
        banner.style.display = 'none';
        return;
      }
      const board = appState.currentBoard;
      const hex = board.hexes[appState.swapHexId];
      const res = board.resourceAssignment[appState.swapHexId];
      const num = board.numberAssignment[appState.swapHexId];
      const meta = RESOURCE_META[res] || { icon: '⬡', terrain: res || 'Hex' };
      const numPart = num ? ` (${formatNumberToken(num, board.template)})` : '';
      const coordPart = hex ? ` [${hex.q}, ${hex.r}]` : '';
      if (textEl) {
        textEl.textContent = `🔀 Modo Intercambiar: toca o haz clic en otro hexágono para intercambiarlo con ${meta.icon} ${meta.terrain}${numPart}${coordPart}.`;
      }
      banner.style.display = 'flex';
    }

    function cancelSwapMode() {
      const wasSwapping = appState.swapHexId !== null;
      appState.swapHexId = null;
      if (wasSwapping) {
        appState.selectedHexId = null;
        updateSwapBanner();
        renderCurrentBoard();
      } else {
        updateSwapBanner();
      }
      return wasSwapping;
    }

    function refreshEditModalIfOpen() {
      if (typeof document === 'undefined') return;
      const modal = document.getElementById('editModal');
      if (modal && modal.style.display === 'block' && appState.selectedHexId !== null && appState.currentBoard) {
        openEditModal(appState.selectedHexId, { focus: false });
      }
    }

    function applyBoardMutation(mutatorFn) {
      const board = appState.currentBoard;
      if (!board) return false;
      const before = captureEditSnapshot(board);
      const res = mutatorFn(board);
      if (res === false) return false;
      const sameRes = before.res.length === board.resourceAssignment.length && before.res.every((v, i) => v === board.resourceAssignment[i]);
      const sameNum = before.num.length === board.numberAssignment.length && before.num.every((v, i) => v === board.numberAssignment[i]);
      const sameRobber = before.robberHexId === board.robberHexId;
      if (sameRes && sameNum && sameRobber) return false;

      appState.editUndoStack.push(before);
      if (appState.editUndoStack.length > MAX_EDIT_HISTORY) appState.editUndoStack.shift();
      appState.editRedoStack = [];
      board.isEdited = true;
      recomputeBoardAfterEdit(board);
      updateEditToolbarUI();
      renderCurrentBoard();
      if (_onBoardEdited) _onBoardEdited(board);
      return true;
    }

    function undoBoardEdit() {
      const board = appState.currentBoard;
      if (!board || appState.editUndoStack.length === 0) return false;
      appState.editRedoStack.push(captureEditSnapshot(board));
      const prev = appState.editUndoStack.pop();
      restoreEditSnapshot(board, prev);
      recomputeBoardAfterEdit(board);
      updateEditToolbarUI();
      renderCurrentBoard();
      refreshEditModalIfOpen();
      if (_onBoardEdited) _onBoardEdited(board);
      return true;
    }

    function redoBoardEdit() {
      const board = appState.currentBoard;
      if (!board || appState.editRedoStack.length === 0) return false;
      appState.editUndoStack.push(captureEditSnapshot(board));
      const next = appState.editRedoStack.pop();
      restoreEditSnapshot(board, next);
      recomputeBoardAfterEdit(board);
      updateEditToolbarUI();
      renderCurrentBoard();
      refreshEditModalIfOpen();
      if (_onBoardEdited) _onBoardEdited(board);
      return true;
    }

    function handleBoardHexClick(hexId) {
      if (!appState.currentBoard) return;

      if (appState.swapHexId !== null) {
        if (appState.swapHexId === hexId) {
          cancelSwapMode();
          showToast('Intercambio cancelado.', 'info', 1800);
          return;
        }
        const fromId = appState.swapHexId;
        appState.swapHexId = null;
        appState.selectedHexId = null;
        updateSwapBanner();
        const swapped = applyBoardMutation(b => {
          const r1 = b.resourceAssignment[fromId];
          const n1 = b.numberAssignment[fromId];
          b.resourceAssignment[fromId] = b.resourceAssignment[hexId];
          b.numberAssignment[fromId] = b.numberAssignment[hexId];
          b.resourceAssignment[hexId] = r1;
          b.numberAssignment[hexId] = n1;
          if (b.robberHexId === fromId) b.robberHexId = hexId;
          else if (b.robberHexId === hexId) b.robberHexId = fromId;
        });
        if (swapped) showToast('🔀 Hexágonos intercambiados.', 'ok', 2000);
        return;
      }

      if (appState.activeEditMode) {
        appState.selectedHexId = hexId;
        openEditModal(hexId);
        renderCurrentBoard();
      }
    }

    function openEditModal(hexId, { focus = true } = {}) {
      if (typeof document === 'undefined' || !appState.currentBoard) return;
      const board = appState.currentBoard;
      const hex = board.hexes[hexId];
      if (!hex) return;

      const modal = document.getElementById('editModal');
      const titleEl = document.getElementById('editModalTitle');
      const terrainGrid = document.getElementById('terrainEditGrid');
      const numberGrid = document.getElementById('numberEditGrid');
      const toggleAllBtn = document.getElementById('btnToggleAllTerrains');

      const curRes = board.resourceAssignment[hexId];
      const curNum = board.numberAssignment[hexId];
      const isNoNumTerrain = NO_NUMBER_TYPES.has(curRes);

      if (titleEl) {
        titleEl.textContent = `Editar Hex (${hex.q}, ${hex.r})`;
      }

      const filteredTerrains = getTemplateTerrains(board);
      const terrainsToShow = appState.editShowAllTerrains ? ALL_EDIT_TERRAINS : filteredTerrains;
      const curResMatch = curRes === 'lake2' ? 'lake' : curRes;

      terrainGrid.innerHTML = terrainsToShow.map(t => {
        const activeCls = t === curResMatch ? ' class="active"' : '';
        return `<button type="button" data-edit-res="${t}"${activeCls}>${RESOURCE_META[t].icon} ${RESOURCE_META[t].terrain}</button>`;
      }).join('');

      if (toggleAllBtn) {
        if (filteredTerrains.length >= ALL_EDIT_TERRAINS.length) {
          toggleAllBtn.style.display = 'none';
        } else {
          toggleAllBtn.style.display = 'block';
          toggleAllBtn.textContent = appState.editShowAllTerrains
            ? `Mostrar solo del escenario (${filteredTerrains.length})`
            : `Mostrar todos los terrenos (${ALL_EDIT_TERRAINS.length})`;
          toggleAllBtn.onclick = () => {
            appState.editShowAllTerrains = !appState.editShowAllTerrains;
            openEditModal(hexId, { focus: false });
          };
        }
      }

      const numbers = [2, 3, 4, 5, 6, 8, 9, 10, 11, 12, null];
      numberGrid.innerHTML = numbers.map(n => {
        const key = n === null ? 'none' : String(n);
        const isActive = (n === null && (curNum === null || curNum === undefined)) || (n !== null && curNum === n);
        const disabledAttr = (isNoNumTerrain && n !== null) ? ' disabled title="Este terreno no lleva ficha numérica"' : '';
        const classes = [isActive ? 'active' : '', (n === 6 || n === 8) ? 'num-red' : ''].filter(Boolean).join(' ');
        const classAttr = classes ? ` class="${classes}"` : '';
        const label = n === null ? 'Sin n°' : formatNumberToken(n, board.template);
        return `<button type="button" data-edit-num="${key}"${classAttr}${disabledAttr}>${label}</button>`;
      }).join('');

      modal.style.display = 'block';

      terrainGrid.querySelectorAll('[data-edit-res]').forEach(btn => {
        btn.addEventListener('click', () => {
          const nextRes = btn.dataset.editRes;
          applyBoardMutation(b => {
            b.resourceAssignment[hexId] = nextRes;
            if (NO_NUMBER_TYPES.has(nextRes)) b.numberAssignment[hexId] = null;
          });
          openEditModal(hexId, { focus: false });
        });
      });

      numberGrid.querySelectorAll('[data-edit-num]:not([disabled])').forEach(btn => {
        btn.addEventListener('click', () => {
          const val = btn.dataset.editNum;
          applyBoardMutation(b => {
            b.numberAssignment[hexId] = val === 'none' ? null : parseInt(val, 10);
          });
          openEditModal(hexId, { focus: false });
        });
      });

      const robberBtn = document.getElementById('btnMoveRobber');
      if (robberBtn) {
        const isHere = board.robberHexId === hexId;
        robberBtn.textContent = isHere ? '🥷 Ladrón aquí ✓' : '🥷 Mover Ladrón';
        robberBtn.onclick = () => {
          applyBoardMutation(b => { b.robberHexId = hexId; });
          openEditModal(hexId, { focus: false });
        };
      }

      const swapBtn = document.getElementById('btnStartSwap');
      if (swapBtn) {
        swapBtn.onclick = () => {
          appState.swapHexId = hexId;
          closeEditModal();
          updateSwapBanner();
          renderCurrentBoard();
        };
      }

      if (focus) {
        const focusTarget = terrainGrid.querySelector('button.active') || terrainGrid.querySelector('button') || modal;
        if (focusTarget && typeof focusTarget.focus === 'function') {
          focusTarget.focus({ preventScroll: true });
        }
      }
    }

    function closeEditModal({ restoreFocus = false, hexId = null } = {}) {
      if (typeof document === 'undefined') return;
      const modal = document.getElementById('editModal');
      const wasOpen = modal && modal.style.display === 'block';
      const lastHexId = hexId !== null ? hexId : (appState.selectedHexId !== null ? appState.selectedHexId : appState.focusedHexId);
      if (modal) modal.style.display = 'none';
      if (restoreFocus && wasOpen) {
        const vp = document.getElementById('svgViewport');
        const hexEl = (appState.activeEditMode && lastHexId !== null && vp && typeof vp.querySelector === 'function')
          ? vp.querySelector(`[data-hex-id="${lastHexId}"]`)
          : null;
        const fallback = hexEl || document.getElementById('btnToggleEdit');
        if (fallback && typeof fallback.focus === 'function') {
          fallback.focus({ preventScroll: true });
        }
      }
    }

    function initBoardEditor({ onBoardEdited } = {}) {
      _onBoardEdited = onBoardEdited || null;

      document.getElementById('btnCloseEditModal')?.addEventListener('click', () => {
        const lastHexId = appState.selectedHexId;
        appState.selectedHexId = null;
        renderCurrentBoard();
        closeEditModal({ restoreFocus: true, hexId: lastHexId });
      });

      document.getElementById('btnUndoEdit')?.addEventListener('click', () => {
        undoBoardEdit();
      });

      document.getElementById('btnRedoEdit')?.addEventListener('click', () => {
        redoBoardEdit();
      });

      document.getElementById('btnCancelSwap')?.addEventListener('click', () => {
        cancelSwapMode();
        showToast('Intercambio cancelado.', 'info', 1800);
      });

      document.getElementById('btnToggleEdit')?.addEventListener('click', (e) => {
        appState.activeEditMode = !appState.activeEditMode;
        e.currentTarget.classList.toggle('active', appState.activeEditMode);
        if (!appState.activeEditMode) {
          appState.selectedHexId = null;
          cancelSwapMode();
          closeEditModal();
        }
        renderCurrentBoard();
      });

      // Cerrar el modal al hacer clic fuera (excepto sobre otro hexágono o botones Deshacer/Rehacer)
      document.getElementById('editModal')?.addEventListener('click', (e) => e.stopPropagation());
      document.addEventListener('click', (e) => {
        const modal = document.getElementById('editModal');
        if (!modal || modal.style.display !== 'block') return;
        if (e.target && typeof document.contains === 'function' && !document.contains(e.target)) return;
        if (e.target.closest && e.target.closest('#editModal')) return;
        if (e.target.closest && e.target.closest('[data-hex-id]')) return;
        if (e.target.closest && (e.target.closest('#btnUndoEdit') || e.target.closest('#btnRedoEdit') || e.target.closest('#btnToggleEdit'))) return;
        closeEditModal();
        appState.selectedHexId = null;
        renderCurrentBoard();
      });

      // Atajos de teclado: Esc (cerrar modal / cancelar intercambio / salir de edición) y Ctrl+Z / Ctrl+Y
      window.addEventListener('keydown', (e) => {
        const mapgenView = document.getElementById('view-mapgen');
        if (mapgenView && mapgenView.style.display === 'none') return;

        const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : '';
        const isEditable = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || !!(e.target && e.target.isContentEditable);

        if (e.key === 'Escape') {
          const modal = document.getElementById('editModal');
          if (modal && modal.style.display === 'block') {
            e.preventDefault();
            const lastHexId = appState.selectedHexId;
            appState.selectedHexId = null;
            renderCurrentBoard();
            closeEditModal({ restoreFocus: true, hexId: lastHexId });
          } else if (appState.swapHexId !== null) {
            e.preventDefault();
            cancelSwapMode();
            showToast('Intercambio cancelado.', 'info', 1800);
          } else if (appState.activeEditMode) {
            e.preventDefault();
            appState.activeEditMode = false;
            appState.selectedHexId = null;
            document.getElementById('btnToggleEdit')?.classList.remove('active');
            renderCurrentBoard();
          }
          return;
        }

        if (isEditable) return;

        const mod = e.ctrlKey || e.metaKey;
        const key = e.key ? e.key.toLowerCase() : '';
        if (mod && key === 'z' && !e.shiftKey) {
          if (appState.editUndoStack.length > 0) {
            e.preventDefault();
            undoBoardEdit();
          }
        } else if (mod && (key === 'y' || (key === 'z' && e.shiftKey))) {
          if (appState.editRedoStack.length > 0) {
            e.preventDefault();
            redoBoardEdit();
          }
        }
      });

      updateEditToolbarUI();
    }

    // >>> MODULE: src/ui/mapgen.js
    // ============================================================
    // INTERFAZ DEL GENERADOR DE MAPAS Y CONTROLES DE ESCENARIO
    // ============================================================

    const GEN_PREFS_KEY = 'catan_gen_prefs';
    const RECENT_MAPS_KEY = 'catan_recent_maps';
    const MAX_RECENT_MAPS = 12;

    async function loadRecentMaps() {
      const saved = await loadKey(RECENT_MAPS_KEY, []);
      if (Array.isArray(saved)) {
        appState.recentMaps = saved
          .filter(it => it && typeof it.shareSeed === 'string' && it.shareSeed.trim())
          .slice(0, MAX_RECENT_MAPS);
      } else {
        appState.recentMaps = [];
      }
      renderRecentMaps();
    }

    function recordRecentMap(board) {
      if (!board || !board.shareSeed) return;
      const entry = {
        shareSeed: board.shareSeed,
        baseSeed: board.seed || extractBaseSeed(board.shareSeed),
        templateId: board.templateId || (board.template && board.template.id) || '',
        label: (board.template && board.template.label) || board.templateId || 'Mapa',
        ts: Date.now()
      };
      appState.recentMaps = [
        entry,
        ...appState.recentMaps.filter(it => it.shareSeed !== entry.shareSeed)
      ].slice(0, MAX_RECENT_MAPS);
      saveKey(RECENT_MAPS_KEY, appState.recentMaps, { silent: true });
      renderRecentMaps();
    }

    function clearRecentMaps() {
      appState.recentMaps = [];
      saveKey(RECENT_MAPS_KEY, [], { silent: true });
      renderRecentMaps();
    }

    function formatRecentTime(ts) {
      if (!ts) return '';
      try {
        const d = new Date(ts);
        const now = new Date();
        const hh = String(d.getHours()).padStart(2, '0');
        const mm = String(d.getMinutes()).padStart(2, '0');
        const sameDay = d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
        if (sameDay) return `${hh}:${mm}`;
        return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')} ${hh}:${mm}`;
      } catch (e) {
        return '';
      }
    }

    function renderRecentMaps() {
      if (typeof document === 'undefined') return;
      const countEl = document.getElementById('recentMapsCount');
      const listEl = document.getElementById('recentMapsList');
      const clearBtn = document.getElementById('btnClearRecentMaps');
      const list = appState.recentMaps || [];
      if (countEl) countEl.textContent = String(list.length);
      if (clearBtn) clearBtn.style.display = list.length > 0 ? 'inline-block' : 'none';
      if (!listEl) return;

      if (list.length === 0) {
        listEl.innerHTML = '<div class="recent-empty">Aún no hay mapas en el historial.</div>';
        return;
      }
      const curShare = appState.currentBoard?.shareSeed || '';
      listEl.innerHTML = list.map((it, idx) => {
        const isCur = it.shareSeed === curShare;
        const shortSeed = it.baseSeed || extractBaseSeed(it.shareSeed);
        const timeStr = formatRecentTime(it.ts);
        return `<button type="button" class="recent-item${isCur ? ' active' : ''}" data-recent-idx="${idx}" title="Cargar ${escapeHtml(it.shareSeed)}">
          <span class="recent-label">${escapeHtml(it.label)}</span>
          <span class="recent-meta"><code>${escapeHtml(shortSeed)}</code>${timeStr ? ` · ${escapeHtml(timeStr)}` : ''}</span>
        </button>`;
      }).join('');

      listEl.querySelectorAll('[data-recent-idx]').forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = parseInt(btn.dataset.recentIdx, 10);
          const item = appState.recentMaps[idx];
          if (item && item.shareSeed) applySeedInput(item.shareSeed);
        });
      });
    }

    function updateSidebarSummaries() {
      if (typeof document === 'undefined') return;
      const opts = getOpts();

      // Resumen dinámico de Módulos y Puertos
      const ckVis = document.getElementById('ckModuleContainer')?.style.display !== 'none';
      const fishVis = document.getElementById('fishermenModuleContainer')?.style.display !== 'none';
      const portVis = document.getElementById('portPlacementContainer')?.style.display !== 'none';
      const modulesDetails = document.getElementById('modulesDetails');
      if (modulesDetails) {
        modulesDetails.style.display = (ckVis || fishVis || portVis) ? 'block' : 'none';
      }
      const modulesMeta = document.getElementById('modulesSummaryMeta');
      if (modulesMeta) {
        const parts = [];
        if (ckVis && opts.citiesAndKnights) parts.push('C&K');
        if (fishVis && opts.fishermenMode && opts.fishermenMode !== 'none') parts.push('Pescadores');
        if (portVis) {
          const tpl = BOARD_TEMPLATES[currentTemplateId()];
          const isFree = tpl && tpl.family === 'nuevomundo';
          const pMode = isFree ? 'random' : (opts.portPlacementMode || 'official');
          parts.push(pMode === 'random' ? (tpl && tpl.framePortLayout ? 'Piezas barajadas' : 'Puertos aleatorios') : 'Puertos oficiales');
        }
        modulesMeta.textContent = parts.join(' · ');
      }

      // Resumen dinámico de Variantes M&B y Mini-expansiones
      const variantsMeta = document.getElementById('variantsSummaryMeta');
      if (variantsMeta) {
        const activeVariants = [
          opts.entreAmigos,
          opts.harbormaster,
          opts.friendlyRobber,
          opts.eventCards,
          opts.catanForTwo,
          opts.helpersOfCatan
        ].filter(Boolean).length;
        variantsMeta.textContent = activeVariants > 0 ? `${activeVariants} activa${activeVariants === 1 ? '' : 's'}` : '';
      }

      // Resumen dinámico de Restricciones avanzadas
      const restrMeta = document.getElementById('restrictionsSummaryMeta');
      if (restrMeta) {
        const activePreset = (typeof document.querySelector === 'function')
          ? document.querySelector('#presetSeg button.active')
          : null;
        const presetTxt = activePreset && typeof activePreset.textContent === 'string' ? activePreset.textContent.trim() : '';
        restrMeta.textContent = presetTxt || 'Personalizado';
      }
    }

    function setActiveTopTab(tab) {
      if (typeof document === 'undefined') return;
      document.querySelectorAll('#topTabs button').forEach(b => {
        const isActive = b.dataset.tab === tab;
        b.classList.toggle('active', isActive);
        b.setAttribute('aria-selected', isActive ? 'true' : 'false');
      });
      const mapgenEl = document.getElementById('view-mapgen');
      const statsEl = document.getElementById('view-stats');
      if (mapgenEl) mapgenEl.style.display = tab === 'mapgen' ? '' : 'none';
      if (statsEl) statsEl.style.display = tab === 'stats' ? '' : 'none';
    }

    async function copyTextToClipboard(text) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return;
      }
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }

    function saveGeneratorPrefs() {
      const fam = FAMILIES[appState.currentFamilyIdx];
      const opts = {};
      Object.entries(OPT_CHECKBOXES).forEach(([elId, key]) => {
        const el = document.getElementById(elId);
        if (el) opts[key] = !!el.checked;
      });
      saveKey(GEN_PREFS_KEY, {
        v: 1,
        expansion: appState.currentExpansion,
        familyId: fam ? fam.id : 'clasico',
        playerCount: appState.currentPlayerCount,
        fishermenMode: appState.currentFishermenMode,
        portPlacementMode: appState.currentPortPlacementMode,
        opts
      }, { silent: true });
    }

    async function loadGeneratorPrefs() {
      const prefs = await loadKey(GEN_PREFS_KEY, null);
      if (!prefs || typeof prefs !== 'object') return false;
      if (prefs.expansion && EXPANSIONS.some(e => e.id === prefs.expansion)) {
        appState.currentExpansion = prefs.expansion;
      }
      if (prefs.familyId) {
        const idx = FAMILIES.findIndex(f => f.id === prefs.familyId && f.expansion === appState.currentExpansion);
        if (idx !== -1) appState.currentFamilyIdx = idx;
      }
      const fam = FAMILIES[appState.currentFamilyIdx];
      if (prefs.playerCount && fam && fam.variants[prefs.playerCount]) {
        appState.currentPlayerCount = prefs.playerCount;
      }
      if (FISHERMEN_MODES.includes(prefs.fishermenMode)) {
        appState.currentFishermenMode = prefs.fishermenMode;
      }
      if (prefs.portPlacementMode === 'official' || prefs.portPlacementMode === 'random') {
        appState.currentPortPlacementMode = prefs.portPlacementMode;
      }
      if (prefs.opts && typeof prefs.opts === 'object') {
        Object.entries(OPT_CHECKBOXES).forEach(([elId, key]) => {
          const el = document.getElementById(elId);
          if (el && key in prefs.opts) el.checked = !!prefs.opts[key];
        });
      }
      return true;
    }

    function showBoardError(message) {
      const banner = document.getElementById('boardErrorBanner');
      if (!banner) return;
      banner.textContent = '⚠️ ' + message;
      banner.style.display = 'block';
    }

    function hideBoardError() {
      const banner = document.getElementById('boardErrorBanner');
      if (!banner) return;
      banner.style.display = 'none';
      banner.textContent = '';
    }

    function currentTemplateId() {
      const fam = FAMILIES[appState.currentFamilyIdx];
      return fam.variants[appState.currentPlayerCount] || fam.variants['4'] || Object.values(fam.variants)[0];
    }

    function renderExpansionSeg() {
      const el = document.getElementById('expansionSeg');
      if (!el) return;
      // La visibilidad de fishermenModuleContainer se maneja en renderFishermenSeg
      el.innerHTML = EXPANSIONS.map(exp => `
        <button data-exp="${exp.id}" class="${appState.currentExpansion === exp.id ? 'active' : ''}">
          <div>
            <span>${exp.label}</span>
            <span class="exp-desc">${exp.desc}</span>
          </div>
        </button>
      `).join('');

      el.querySelectorAll('button').forEach(btn => {
        btn.addEventListener('click', () => {
          if (appState.currentExpansion === btn.dataset.exp) return;
          appState.currentExpansion = btn.dataset.exp;
          const firstIdx = FAMILIES.findIndex(f => f.expansion === appState.currentExpansion);
          if (firstIdx !== -1) {
            appState.currentFamilyIdx = firstIdx;
          }
          renderExpansionSeg();
          renderFamilySeg();
          renderPlayerCountSeg();
          renderFishermenSeg();
          renderPortPlacementSeg();
          renderCkModule();
          renderVariantsModule();
          saveGeneratorPrefs();
          doGenerate();
        });
      });
    }

    function renderFamilySeg() {
      const el = document.getElementById('familySeg');
      if (!el) return;
      const filtered = FAMILIES.map((f, idx) => ({ ...f, globalIdx: idx })).filter(f => f.expansion === appState.currentExpansion);

      el.innerHTML = filtered.map(f => `
        <button data-idx="${f.globalIdx}" class="${appState.currentFamilyIdx === f.globalIdx ? 'active' : ''}">
          ${f.label}
          <span class="scenario-sublabel">${f.sublabel}</span>
        </button>
      `).join('');

      el.querySelectorAll('button').forEach(btn => {
        btn.addEventListener('click', () => {
          appState.currentFamilyIdx = parseInt(btn.dataset.idx, 10);
          renderFamilySeg();
          renderPlayerCountSeg();
          renderFishermenSeg();
          renderPortPlacementSeg();
          renderCkModule();
          renderVariantsModule();
          saveGeneratorPrefs();
          doGenerate();
        });
      });
    }

    function renderFishermenSeg() {
      const el = document.getElementById('fishermenSeg');
      if (!el) return;
      
      const fishContainer = document.getElementById('fishermenModuleContainer');
      const fam = FAMILIES[appState.currentFamilyIdx];
      const isClasico = appState.currentExpansion === 'clasico';
      const isExploradores = appState.currentExpansion === 'exploradores';
      const isPescadores = fam && fam.id === 'pescadores';

      if (fishContainer) {
        fishContainer.style.display = (isClasico || isExploradores || isPescadores) ? 'none' : 'block';
      }

      if (isClasico || isExploradores) {
        appState.currentFishermenMode = 'none';
      } else if (isPescadores) {
        appState.currentFishermenMode = 'full';
      }

      const modes = [
        { id: 'none', label: '⚪ Desactivado' },
        { id: 'full', label: '🐟 Lagos y Caladeros' },
        { id: 'fisheries_only', label: '🎣 Solo Caladeros' },
        { id: 'lakes_only', label: '🌊 Solo Lagos' }
      ];
      el.innerHTML = modes.map(m => `
        <button data-mode="${m.id}" class="${appState.currentFishermenMode === m.id ? 'active' : ''}">
          ${m.label}
        </button>
      `).join('');

      el.querySelectorAll('button').forEach(btn => {
        btn.addEventListener('click', () => {
          appState.currentFishermenMode = btn.dataset.mode;
          renderFishermenSeg();
          saveGeneratorPrefs();
          doGenerate();
        });
      });
    }

    function renderPortPlacementSeg() {
      const container = document.getElementById('portPlacementContainer');
      const el = document.getElementById('portPlacementSeg');
      const hint = document.getElementById('portPlacementHint');
      if (!el) return;

      const tpl = BOARD_TEMPLATES[currentTemplateId()];
      const expectedPorts = Object.values((tpl && tpl.ports) || {}).reduce((a, b) => a + b, 0);
      if (container) container.style.display = expectedPorts > 0 ? 'block' : 'none';
      if (expectedPorts === 0) return;

      const hasPrintedFrame = !!(tpl && tpl.framePortLayout);
      const hasOfficial = hasPrintedFrame || !!(tpl && (tpl.officialPorts || (tpl.gridVariants && tpl.gridVariants.some(v => v.officialPorts))));
      const isFreeNewWorld = !!(tpl && tpl.family === 'nuevomundo');
      const mode = (isFreeNewWorld) ? 'random' : (appState.currentPortPlacementMode || 'official');

      const officialLabel = hasPrintedFrame ? '📜 Marco oficial' : '📜 Oficial';
      const randomLabel = hasPrintedFrame ? '🎲 Barajar piezas' : '🎲 Aleatorios (Patrones)';
      const officialTitle = hasPrintedFrame
        ? 'Orden fijo de las piezas físicas del marco según el reglamento 6.ª ed.'
        : (hasOfficial ? 'Posiciones exactas del reglamento oficial 6.ª edición' : 'Posiciones fijas estándar del marco');
      const randomTitle = hasPrintedFrame
        ? 'Montaje variable 6.ª ed.: baraja las piezas completas del marco sin separar sus puertos impresos'
        : 'Randomiza ubicaciones respetando patrones de distancia, islas y marco exterior';

      el.innerHTML = `
        <button data-pm="official" class="${mode === 'official' ? 'active' : ''}" ${isFreeNewWorld ? 'disabled' : ''} title="${officialTitle}">${officialLabel}</button>
        <button data-pm="random" class="${mode === 'random' ? 'active' : ''}" title="${randomTitle}">${randomLabel}</button>
      `;

      if (hint) {
        if (isFreeNewWorld) {
          hint.textContent = 'Reglamento 6.ª ed. (Un Nuevo Mundo): archipiélago libre, siempre coloca puertos aleatorios con ≥1 arista de separación.';
        } else if (hasPrintedFrame && mode === 'official') {
          hint.textContent = 'Montaje fijo 6.ª ed.: piezas del marco en su orden oficial con los puertos impresos intactos.';
        } else if (hasPrintedFrame && mode === 'random') {
          hint.textContent = 'Montaje variable 6.ª ed.: baraja las piezas físicas del marco manteniendo inseparables los puertos impresos en cada pieza (p. ej. Arcilla 2:1 + 3:1).';
        } else if (mode === 'official' && hasOfficial) {
          hint.textContent = 'Posiciones exactas del reglamento oficial 6.ª ed. · Puedes mezclar o fijar los tipos 2:1 / 3:1 en Restricciones avanzadas.';
        } else if (mode === 'official') {
          hint.textContent = 'Posiciones fijas estándar del marco (sin desplazamiento aleatorio entre semillas).';
        } else if (tpl && tpl.portPattern) {
          const styleDesc = {
            per_island: 'reparto proporcional por isla + separación ≥1 arista',
            outer_frame: 'preferencia de costa exterior + separación 1–3 aristas',
            perimeter: 'perímetro costero con espaciado orgánico de 1–3 aristas',
            any_coast: 'cualquier costa válida con separación ≥1 arista'
          }[tpl.portPattern.style] || 'patrones costeros oficiales';
          const outerExtra = tpl.portPattern.preferOuterFrame ? ' (priorizando marco exterior)' : '';
          hint.textContent = `Ubicaciones aleatorias por semilla: ${styleDesc}${outerExtra}.`;
        } else {
          hint.textContent = 'Ubicaciones rotadas aleatoriamente en cada semilla respetando separación mínima.';
        }
      }

      el.querySelectorAll('button:not([disabled])').forEach(btn => {
        btn.addEventListener('click', () => {
          appState.currentPortPlacementMode = btn.dataset.pm;
          renderPortPlacementSeg();
          saveGeneratorPrefs();
          doGenerate();
        });
      });
    }

    function renderPlayerCountSeg() {
      const fam = FAMILIES[appState.currentFamilyIdx];
      const el = document.getElementById('playerCountSeg');
      if (!fam.variants[appState.currentPlayerCount]) {
        appState.currentPlayerCount = fam.variants['4'] ? '4' : Object.keys(fam.variants)[0];
      }
      const isEP = appState.currentExpansion === 'exploradores';
      el.innerHTML = `
        <button data-pc="3" class="${appState.currentPlayerCount === '3' ? 'active' : ''}" ${!fam.variants['3'] ? 'disabled' : ''}>3 jugadores</button>
        <button data-pc="4" class="${appState.currentPlayerCount === '4' ? 'active' : ''}" ${!fam.variants['4'] ? 'disabled' : ''}>${isEP ? '2–4 jugadores' : '4 jugadores'}</button>
        <button data-pc="6" class="${appState.currentPlayerCount === '6' ? 'active' : ''}" ${!fam.variants['6'] ? 'disabled' : ''}>5–6 jugadores</button>
      `;
      el.querySelectorAll('button:not([disabled])').forEach(btn => {
        btn.addEventListener('click', () => { appState.currentPlayerCount = btn.dataset.pc; renderPlayerCountSeg(); renderPortPlacementSeg(); renderVariantsModule(); saveGeneratorPrefs(); doGenerate(); });
      });

      const noteBox = document.getElementById('scenarioNote');
      const tpl = BOARD_TEMPLATES[currentTemplateId()];
      if (tpl && tpl.rulesNote) {
        noteBox.style.display = 'block';
        noteBox.innerHTML = '<b class="scenario-note-lead">📜 Notas del escenario:</b> ' + tpl.rulesNote;
      } else {
        noteBox.style.display = 'none';
      }
    }

    function isCkCompatibleFamily(famId) {
      return famId !== 'ataquebarbaros' && famId !== 'mercaderes' && !String(famId || '').startsWith('ep_');
    }

    function renderCkModule() {
      const container = document.getElementById('ckModuleContainer');
      const cb = document.getElementById('optCitiesAndKnights');
      const hint = container ? container.querySelector('.hint') : null;
      const fam = FAMILIES[appState.currentFamilyIdx];
      const compatible = !fam || isCkCompatibleFamily(fam.id);
      if (container) container.style.display = compatible ? 'block' : 'none';
      if (cb && !compatible) cb.checked = false;
      if (hint && fam) {
        if (fam.id === 'rumbo' || fam.id === 'desierto') {
          hint.textContent = '✅ Recomendado con C&K (6.ª ed. p. 12) · Ladrón/Pirata en pista bárbara · +2 PV';
        } else if (fam.id === 'oceania' || fam.id === 'islas') {
          hint.textContent = '⚠ No recomendado por 6.ª ed. (p. 12): niebla o muchas islas potencian a los bárbaros';
        } else {
          hint.textContent = '6.ª ed.: Ladrón/Pirata inician fuera del tablero (pista bárbara) · +2 PV en Navegantes';
        }
      }
    }

    function renderVariantsModule() {
      const tpl = BOARD_TEMPLATES[currentTemplateId()];
      const isEP = !!(tpl && tpl.explorersPirates);
      const is56p = appState.currentPlayerCount === '6';
      const hasRobber = !(tpl && (tpl.noRobber || tpl.explorersPirates));

      const rules = [
        ['rowOptEntreAmigos', 'optEntreAmigos', true],
        ['rowOptHarbormaster', 'optHarbormaster', !isEP],
        ['rowOptFriendlyRobber', 'optFriendlyRobber', hasRobber],
        ['rowOptEventCards', 'optEventCards', !isEP],
        ['rowOptCatanForTwo', 'optCatanForTwo', !isEP && !is56p],
        ['rowOptHelpersOfCatan', 'optHelpersOfCatan', true]
      ];
      rules.forEach(([rowId, cbId, show]) => {
        const row = document.getElementById(rowId);
        const cb = document.getElementById(cbId);
        if (row) row.style.display = show ? 'flex' : 'none';
        if (cb && !show) cb.checked = false;
      });
    }

    function getOpts() {
      const fam = FAMILIES[appState.currentFamilyIdx];
      const tpl = BOARD_TEMPLATES[currentTemplateId()];
      const isEP = !!(tpl && tpl.explorersPirates);
      const is56p = appState.currentPlayerCount === '6';
      const hasRobber = !(tpl && (tpl.noRobber || tpl.explorersPirates));
      const ckCompatible = !fam || isCkCompatibleFamily(fam.id);
      const ckEl = document.getElementById('optCitiesAndKnights');
      const checked = id => !!(document.getElementById(id) && document.getElementById(id).checked);
      return {
        noSameAdjacent: document.getElementById('optNoSameAdjacent').checked,
        noRedAdjacent: document.getElementById('optNoRedAdjacent').checked,
        noSameNumberAdjacent: document.getElementById('optNoSameNumber').checked,
        noSameResourceNumber: document.getElementById('optNoSameResourceNumber').checked,
        noTwoTwelveAdjacent: document.getElementById('optNoTwoTwelveAdjacent').checked,
        pipBalance: document.getElementById('optPipBalance').checked,
        randomPorts: document.getElementById('optRandomPorts') ? document.getElementById('optRandomPorts').checked : true,
        portPlacementMode: appState.currentPortPlacementMode || 'official',
        citiesAndKnights: !!(ckCompatible && ckEl && ckEl.checked),
        entreAmigos: checked('optEntreAmigos'),
        harbormaster: !isEP && checked('optHarbormaster'),
        friendlyRobber: hasRobber && checked('optFriendlyRobber'),
        eventCards: !isEP && checked('optEventCards'),
        catanForTwo: !isEP && !is56p && checked('optCatanForTwo'),
        helpersOfCatan: checked('optHelpersOfCatan'),
        fishermenMode: appState.currentFishermenMode,
        pipAttempts: 30
      };
    }

    function qualityBadge(score, hasWater) {
      const good = hasWater ? 6 : 4, mid = hasWater ? 10 : 7;
      if (score < good) return '<span class="badge good">Excelente</span>';
      if (score < mid) return '<span class="badge mid">Buena</span>';
      return '<span class="badge low">Irregular</span>';
    }

    function countConnectedGroups(hexIds, adjacency) {
      const idSet = new Set(hexIds);
      const visited = new Set();
      let groups = 0;
      hexIds.forEach(id => {
        if (visited.has(id)) return;
        groups++;
        const stack = [id]; visited.add(id);
        while (stack.length) {
          const cur = stack.pop();
          adjacency[cur].forEach(nb => { if (idSet.has(nb) && !visited.has(nb)) { visited.add(nb); stack.push(nb); } });
        }
      });
      return groups;
    }

    function renderBoardStats(board) {
      if (!board) return;
      const opts = board.opts || getOpts();
      const tplId = board.templateId || currentTemplateId();
      const shareSeed = board.shareSeed || board.seed || '';

      const editedTag = document.getElementById('editedSeedTag');
      if (editedTag) editedTag.style.display = board.isEdited ? 'inline-block' : 'none';

      const fogs = board.hexes.filter(h => board.resourceAssignment[h.id] === 'fog').length;
      const fogsParrot = board.hexes.filter(h => board.resourceAssignment[h.id] === 'fogParrot').length;
      const fogsGoose = board.hexes.filter(h => board.resourceAssignment[h.id] === 'fogGoose').length;
      const councilCount = board.hexes.filter(h => board.resourceAssignment[h.id] === 'council').length;
      const waterCount = board.hexes.filter(h => board.resourceAssignment[h.id] === 'water').length;
      const landHexes = board.hexes.length - waterCount - fogs - fogsParrot - fogsGoose - councilCount;
      const totalNumbers = board.numberAssignment.filter(n => n !== null && n !== undefined).length + (board.template.dualTwoTwelve ? 1 : 0);
      const numbersLabel = board.template.dualTwoTwelve ? `${totalNumbers} fichas numéricas (2/12 apiladas)` : `${totalNumbers} fichas numéricas`;
      const scoreDisplay = (opts.pipBalance || board.isEdited) ? qualityBadge(board.pipScore, waterCount > 0) : '<span class="badge mid">No evaluado</span>';

      let islandLine = '';
      if (board.template.family === 'islas') {
        const landHexesList = board.hexes.filter(h => board.resourceAssignment[h.id] && board.resourceAssignment[h.id] !== 'water');
        const landIds = new Set(landHexesList.map(h => h.id));
        const visited = new Set();
        const sizes = [];

        landHexesList.forEach(h => {
          if (visited.has(h.id)) return;
          let sz = 0;
          const q = [h.id]; visited.add(h.id);
          while (q.length) {
            const curr = q.shift(); sz++;
            (board.adjacency[curr] || []).forEach(nid => {
              if (landIds.has(nid) && !visited.has(nid)) {
                visited.add(nid); q.push(nid);
              }
            });
          }
          sizes.push(sz);
        });

        let varStr = '';
        if (board.selectedVariant && board.selectedVariant.variantName) {
          varStr = ` (${board.selectedVariant.variantName}: tamaños ${sizes.join(' / ')})`;
        } else if (sizes.length) {
          varStr = ` (tamaños ${sizes.join(' / ')})`;
        }

        islandLine = `${sizes.length} islas separadas por mar${varStr} · `;
      } else if (board.template.family === 'rumbo') {
        const landIslotes = (board.regionHexIds.islote || []).filter(id => board.resourceAssignment[id] && board.resourceAssignment[id] !== 'water');
        const n = landIslotes.length ? countConnectedGroups(landIslotes, board.adjacency) : 0;
        islandLine = `Isla principal + ${n} islote${n === 1 ? '' : 's'} · `;
      } else if (board.template.family === 'desierto') {
        const landIslotes = (board.regionHexIds.islote || []).filter(id => board.resourceAssignment[id] && board.resourceAssignment[id] !== 'water');
        const n = landIslotes.length ? countConnectedGroups(landIslotes, board.adjacency) : 0;
        islandLine = `Isla principal + desierto + ${n} región${n === 1 ? '' : 'es'} inexplorada${n === 1 ? '' : 's'} · `;
      } else if (board.template.family === 'oceania') {
        islandLine = `2 islas principales + ${fogs} niebla (tierra ignota) · `;
      } else if (board.template.explorersPirates) {
        const MISSION_LABELS = { lairs: '🏴‍☠️ Guaridas', fish: '🐟 Peces', spices: '🌶️ Especias' };
        const mBadges = (board.template.missions || []).map(m => MISSION_LABELS[m]).filter(Boolean).join(' + ');
        islandLine = (mBadges ? `Misiones: ${mBadges} · ` : 'Escenario introductorio · ') + `Isla inicial: `;
      }

      const epFogLine = (fogsParrot > 0 || fogsGoose > 0) ? ` · 🦜 ${fogsParrot} Loro · 🪿 ${fogsGoose} Ganso` : '';
      const councilLine = councilCount > 0 ? ' · 🏛️ Consejo de Catán' : '';
      const fogLine = (fogs > 0 ? ` · ${fogs} niebla (tierra ignota)` : '') + epFogLine + councilLine;
      const waterLine = waterCount > 0 ? ` · ${waterCount} hex. de mar` : '';
      const fishLine = (board.fisheries && board.fisheries.length > 0) ? ` · ${board.fisheries.length} caladeros 🐟` : '';
      const activeExpForVp = board.template.explorersPirates
        ? 'Exploradores y Piratas'
        : (opts.citiesAndKnights
          ? (board.template.seafarers ? 'Ciudades y Caballeros + Navegantes' : 'Ciudades y Caballeros')
          : (board.template.seafarers ? 'Navegantes' : 'Catán Estándar'));
      const effectiveVp = getEffectiveTargetVp(tplId, activeExpForVp, !!opts.entreAmigos, !!opts.harbormaster);
      const targetVpBadge = `<span class="badge badge-vp" title="Meta de Puntos de Victoria">🎯 Meta: ${effectiveVp} PV</span>`;

      const expectedPorts = Object.values(board.template.ports).reduce((a, b) => a + b, 0);
      const portsShortfall = expectedPorts - board.ports.length;

      let warningsHtml = '';
      if (board.isEdited) {
        warningsHtml += ` <span class="badge edited" title="Mapa modificado manualmente; la semilla regenera el mapa original sin estas ediciones">✏️ Editado</span>`;
      }
      const ruleViolations = (board.ruleViolations && board.ruleViolations.violations) || [];
      ruleViolations.forEach(v => {
        const cnt = v.count > 1 ? ` (${v.count})` : '';
        warningsHtml += ` <span class="badge low" title="Regla infringida en el tablero actual (hexágonos marcados con borde rojo discontinuo)">⚠️ ${escapeHtml(v.label)}${cnt}</span>`;
      });
      if (opts.citiesAndKnights) {
        const pieceNote = (board.template.seafarers && !board.template.noPirate) ? 'Ladrón y Pirata' : 'Ladrón';
        warningsHtml += ` <span class="badge badge-ck" title="Regla 6.ª ed. C&K: entran en juego tras el primer ataque bárbaro">⚔️ C&K (${pieceNote} en pista bárbara)</span>`;
        if (board.template.family === 'rumbo' || board.template.family === 'desierto') {
          warningsHtml += ` <span class="badge good" title="El reglamento 6.ª ed. de Ciudades y Caballeros (pág. 12) recomienda especialmente Rumbo a Nuevas Orillas y A Través del Desierto">✅ Recomendado para C&K</span>`;
        } else if (board.template.family === 'oceania' || board.template.family === 'islas') {
          warningsHtml += ` <span class="badge mid" title="El reglamento 6.ª ed. de Ciudades y Caballeros (pág. 12) desaconseja Oceanía (niebla) y Las Islas (muchas islas pequeñas) porque potencian en exceso a los bárbaros">⚠ C&K no recomendado aquí</span>`;
        }
      }
      if (opts.entreAmigos) {
        warningsHtml += ` <span class="badge badge-green" title="Mini-expansión Entre Amigos (Frenemies): +1 PV a la meta; fichas de favor por buenas acciones">🤝 Entre Amigos (+1 PV)</span>`;
      }
      if (opts.harbormaster) {
        warningsHtml += ` <span class="badge badge-blue" title="Capitán de Puerto (Harbors of Catan): +1 PV a la meta; +2 PV al tener ≥3 PV en puertos">⚓ Capitán (+1 PV)</span>`;
      }
      if (opts.friendlyRobber) {
        warningsHtml += ` <span class="badge badge-green" title="El ladrón no puede afectar a jugadores con 2 PV o menos">🤝 Ladrón Amigable</span>`;
      }
      if (opts.eventCards) {
        warningsHtml += ` <span class="badge badge-purple" title="Mazo de 37 cartas de evento reemplaza los dados (5 cartas bajo Año Nuevo)">🃏 Cartas de Evento</span>`;
      }
      if (opts.catanForTwo) {
        warningsHtml += ` <span class="badge badge-amber" title="2 jugadores + 2 neutrales + 20 fichas de comercio + 2 tiradas distintas/turno">👥 Catán para Dos</span>`;
      }
      if (opts.helpersOfCatan) {
        warningsHtml += ` <span class="badge badge-teal" title="10 cartas reversibles A/B (A1–A6 inicial + 4 en expositor)">🧑‍🤝‍🧑 Ayudantes</span>`;
        if (opts.citiesAndKnights || board.template.explorersPirates) {
          warningsHtml += ` <span class="badge mid" title="Candamir y Vincent usan cartas de desarrollo/caballeros del juego base; retíralos o adáptalos con C&K o E&P">⚠ Ayudantes: revisar Candamir/Vincent</span>`;
        }
      }
      if (portsShortfall > 0) {
        warningsHtml += ` <span class="badge low" title="Algunas aristas no eran válidas para colocar puertos">⚠ ${board.ports.length}/${expectedPorts} puertos</span>`;
      }
      if (board.ports && board.ports._relaxLevel > 0) {
        warningsHtml += ` <span class="badge mid" title="Algunos puertos se colocaron relajando la separación visual para no perder ninguno">⚠ Puertos con separación reducida</span>`;
      }
      if (board.relaxed) warningsHtml += ' <span class="badge low">⚠ Restricciones relajadas</span>';
      if (board.template.approximate) {
        warningsHtml += ' <span class="badge low">⚠ Diseño aproximado, no es el mapa oficial</span>';
      }

      const extraNotes = [];
      if (opts.entreAmigos) {
        extraNotes.push('🤝 <b>Entre Amigos (Frenemies):</b> Recibe fichas de favor al regalar recursos, conectar carreteras ajenas o colocar el ladrón sin perjudicar (+1 PV a la meta).');
      }
      if (opts.eventCards) {
        extraNotes.push(opts.citiesAndKnights
          ? '🃏 <b>Cartas de Evento + C&K:</b> Baraja 36 cartas, pon 5 bajo Año Nuevo; tira además el dado de eventos y el dado rojo.'
          : '🃏 <b>Cartas de Evento:</b> Baraja 36 cartas, coloca 5 bajo Año Nuevo y usa el mazo en lugar de los dados.');
      }
      if (opts.catanForTwo) {
        extraNotes.push('👥 <b>Catán para Dos:</b> 5 fichas de comercio por jugador (10 en reserva), 2 poblados neutrales iniciales y 2 tiradas de producción distintas por turno.');
      }
      let helpersBox = '';
      if (opts.helpersOfCatan) {
        const helperRows = HELPERS_OF_CATAN.map(h =>
          `<div class="helper-row"><b>${escapeHtml(h.name)}</b> <span class="helper-slot">(${escapeHtml(h.slot)})</span>: ${escapeHtml(h.desc)}</div>`
        ).join('');
        helpersBox = `<div class="stats-helpers-block"><div class="helpers-title">🧑‍🤝‍🧑 Los 10 Ayudantes de Catán (pila A1–A6 + 4 expositor)</div>${helperRows}</div>`;
      }
      const prepParts = [];
      if (board.template.fogStackNote) {
        prepParts.push(`<div>🌫️ <b>Pilas boca abajo:</b> ${escapeHtml(board.template.fogStackNote).replace(/\n/g, '<br>')}</div>`);
      }
      if (extraNotes.length) {
        prepParts.push(extraNotes.map(n => `<div>${n}</div>`).join(''));
      }
      if (helpersBox) prepParts.push(helpersBox);

      const prepSectionHtml = prepParts.length
        ? `<details class="stats-prep"><summary>📜 Preparación y notas del escenario (${prepParts.length})</summary><div class="stats-prep-body">${prepParts.join('')}</div></details>`
        : '';

      const portModeSuffix = board.ports && board.ports._isPrintedFrame
        ? (board.ports._isOfficialLayout ? ' (marco oficial)' : ' (piezas barajadas)')
        : (board.ports && board.ports._isOfficialLayout
          ? ' (oficiales)'
          : (opts.portPlacementMode === 'random' ? ' (aleatorios)' : ''));
      const portsText = board.template.explorersPirates ? 'Comercio 3:1 (sin puertos)' : `${board.ports.length} puertos${portModeSuffix}`;
      const seedNote = board.isEdited ? ' <span class="seed-edited-note">(semilla base, sin ediciones manuales)</span>' : '';
      const statsEl = document.getElementById('statsBox');
      if (statsEl) {
        statsEl.innerHTML =
          `<div class="stats-summary"><b>${escapeHtml(board.template.label)}</b> ${targetVpBadge}${warningsHtml}<br>${islandLine}${landHexes} hexágonos de tierra${fogLine}${waterLine}${fishLine} · ${numbersLabel} · ${portsText}<br>Equilibrio: ${scoreDisplay} · Semilla: <code>${escapeHtml(shareSeed)}</code>${seedNote}</div>${prepSectionHtml}`;
      }
      const printHead = document.getElementById('printSheetHeader');
      if (printHead) {
        const editedLbl = board.isEdited ? ' · ✏️ Editado' : '';
        printHead.innerHTML =
          `<div class="print-sheet-title">${escapeHtml(board.template.label)}</div>` +
          `<div class="print-sheet-meta"><b>Meta: ${effectiveVp} PV</b> · Semilla: <code>${escapeHtml(shareSeed)}</code>${editedLbl}</div>`;
      }
      const printFoot = document.getElementById('printSheetFooter');
      if (printFoot) {
        const footLines = [];
        footLines.push(`<div><b>Resumen:</b> ${islandLine}${landHexes} hexágonos de tierra${fogLine}${waterLine}${fishLine} · ${numbersLabel} · ${portsText}</div>`);
        if (board.template.rulesNote) {
          footLines.push(`<div><b>Reglas del escenario:</b> ${escapeHtml(board.template.rulesNote)}</div>`);
        }
        if (board.template.fogStackNote) {
          footLines.push(`<div><b>Pilas boca abajo:</b> ${escapeHtml(board.template.fogStackNote).replace(/\n/g, ' · ')}</div>`);
        }
        if (extraNotes.length) {
          extraNotes.forEach(n => footLines.push(`<div>${n}</div>`));
        }
        if (opts.helpersOfCatan) {
          const hNames = HELPERS_OF_CATAN.map(h => `${h.name} (${h.slot})`).join(' · ');
          footLines.push(`<div><b>Los 10 Ayudantes:</b> ${escapeHtml(hNames)}</div>`);
        }
        printFoot.innerHTML = footLines.join('');
      }
      updateSidebarSummaries();
    }

    function buildStandaloneBoardSvg(svgEl) {
      if (!svgEl) return null;
      let raw = '';
      if (typeof svgEl.cloneNode === 'function' && typeof XMLSerializer !== 'undefined') {
        const clone = svgEl.cloneNode(true);
        clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
        const vg = clone.querySelector ? clone.querySelector('#viewportGroup') : null;
        if (vg) vg.setAttribute('transform', 'translate(0,0) scale(1)');
        if (clone.querySelectorAll) {
          clone.querySelectorAll('[tabindex]').forEach(el => el.removeAttribute('tabindex'));
          clone.querySelectorAll('[role="button"]').forEach(el => el.removeAttribute('role'));
        }
        raw = new XMLSerializer().serializeToString(clone);
      } else if (typeof svgEl === 'string') {
        raw = svgEl;
      } else {
        return null;
      }
      if (!raw.includes('xmlns="http://www.w3.org/2000/svg"')) {
        raw = raw.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');
      }
      raw = raw.replace(/transform="translate\([^)]*\)\s*scale\([^)]*\)"/, 'transform="translate(0,0) scale(1)"');
      const vbMatch = raw.match(/viewBox="([^"]+)"/);
      if (vbMatch) {
        const [vx, vy, vw, vh] = vbMatch[1].trim().split(/\s+/);
        const bgRect = `<rect x="${vx}" y="${vy}" width="${vw}" height="${vh}" fill="#0d3542"/>`;
        if (raw.includes('</defs>')) {
          raw = raw.replace('</defs>', `</defs>${bgRect}`);
        } else {
          raw = raw.replace(/<svg[^>]*>/, m => `${m}${bgRect}`);
        }
      }
      return `<?xml version="1.0" encoding="UTF-8"?>\n${raw}`;
    }

    function onBoardEdited(board) {
      renderBoardStats(board);
      renderLegend(board);
    }

    function doGenerate(customSeed, { skipHistory = false } = {}) {
      const opts = getOpts();
      const tplId = currentTemplateId();
      const baseSeed = customSeed ? extractBaseSeed(customSeed) : generateRandomSeed();
      hideBoardError();
      clearEditHistory();
      cancelSwapMode();
      closeEditModal();
      appState.selectedHexId = null;

      let board;
      try { board = generateBoard(tplId, opts, baseSeed); }
      catch (e) {
        const errMsg = e.message || 'No se pudo generar un tablero válido.';
        document.getElementById('statsBox').innerHTML = '⚠️ ' + escapeHtml(errMsg);
        showBoardError(errMsg);
        showToast('⚠️ ' + errMsg, 'error', 6500);
        return false;
      }

      const shareSeed = encodeShareSeed(baseSeed, tplId, opts);
      board.templateId = tplId;
      board.opts = opts;
      board.shareSeed = shareSeed;
      board.robberHexId = computeRobberHexId(board);
      board.isEdited = false;
      board.ruleViolations = evaluateBoardRules(board);
      board.pipScore = board.ruleViolations.pipScore;
      appState.currentBoard = board;
      const seedInputEl = document.getElementById('seedInput');
      if (seedInputEl) seedInputEl.value = shareSeed;

      renderCurrentBoard();
      renderBoardStats(board);
      renderLegend(board);
      if (!skipHistory) recordRecentMap(board);
      return true;
    }

    function renderLegend(board) {
      const template = board ? board.template : BOARD_TEMPLATES[currentTemplateId()];
      const items = [['wood', 'Bosque'], ['brick', 'Colinas'], ['sheep', 'Pastos'], ['wheat', 'Campos'], ['ore', 'Montañas']];
      if (templateHasResource(template, 'desert') || (board && board.hexes.some(h => board.resourceAssignment[h.id] === 'desert'))) items.push(['desert', 'Desierto']);
      if (templateHasResource(template, 'gold') || (board && board.hexes.some(h => board.resourceAssignment[h.id] === 'gold'))) items.push(['gold', 'Río Aurífero (río azul en fondo dorado)']);
      if (templateHasResource(template, 'castle') || (board && board.hexes.some(h => board.resourceAssignment[h.id] === 'castle'))) items.push(['castle', 'Castillo']);
      if (templateHasResource(template, 'lake') || (board && board.hexes.some(h => board.resourceAssignment[h.id] === 'lake' || board.resourceAssignment[h.id] === 'lake2'))) items.push(['lake', 'Lago de Pesca']);
      if (templateHasResource(template, 'swamp') || (board && board.hexes.some(h => board.resourceAssignment[h.id] === 'swamp'))) items.push(['swamp', 'Pantano']);
      if (templateHasResource(template, 'oasis') || (board && board.hexes.some(h => board.resourceAssignment[h.id] === 'oasis'))) items.push(['oasis', 'Oasis']);
      if (templateHasResource(template, 'quarry') || (board && board.hexes.some(h => board.resourceAssignment[h.id] === 'quarry'))) items.push(['quarry', 'Cantera Mármol']);
      if (templateHasResource(template, 'glassworks') || (board && board.hexes.some(h => board.resourceAssignment[h.id] === 'glassworks'))) items.push(['glassworks', 'Fábrica Vidrio']);
      if (template.family === 'oceania' || template.fogCells || templateHasResource(template, 'fog') || (board && board.hexes.some(h => board.resourceAssignment[h.id] === 'fog'))) items.push(['fog', 'Tierra Ignota (Niebla)']);
      if (board && board.hexes.some(h => board.resourceAssignment[h.id] === 'fogParrot')) items.push(['fogParrot', '🦜 Región Loro (boca abajo)']);
      if (board && board.hexes.some(h => board.resourceAssignment[h.id] === 'fogGoose')) items.push(['fogGoose', '🪿 Región Ganso (boca abajo)']);
      if (board && board.hexes.some(h => board.resourceAssignment[h.id] === 'council')) items.push(['council', '🏛️ Consejo de Catán']);
      if (template.proceduralIslands || template.islands || template.waterInPool || template.proceduralFixedSizeIslands || template.officialArcLayout || template.gridMap || template.gridVariants) items.push(['water', 'Mar']);

      let html = items.map(([k, label]) => `<div class="legend-item" data-terrain="${k}"><span class="legend-swatch" style="background:${HEX_FILL_HEX[k]}"></span>${label}</div>`).join('');
      if (template && template.explorersPirates) {
        html += `<div class="legend-item">🟢 Costa inicial de Asentamiento Portuario</div>`;
      } else {
        html += `<div class="legend-item" data-terrain="port-generic">⚓ Puerto genérico 3:1</div><div class="legend-item" data-terrain="port-specific">🎯 Puerto específico 2:1</div>`;
      }
      if (board && board.fisheries && board.fisheries.length > 0) {
        html += `<div class="legend-item" data-terrain="fishery">🐟 Caladero de pesca</div>`;
      }
      if (template && Array.isArray(template.rivers) && template.rivers.length > 0) {
        html += `<div class="legend-item">🌉 Río y sitio de puente</div>`;
      }
      if (template && Array.isArray(template.clothVillages) && template.clothVillages.length > 0) {
        html += `<div class="legend-item">🧵 Aldea de tela (2 telas = 1 PV)</div>`;
      }
      if (template && Array.isArray(template.tribalRewards) && template.tribalRewards.length > 0) {
        html += `<div class="legend-item">🏆/🃏 Recompensa del Pueblo Perdido</div>`;
      }
      if (template && Array.isArray(template.pirateFortresses) && template.pirateFortresses.length > 0) {
        html += `<div class="legend-item">🏴‍☠️ Fortaleza y ruta pirata</div>`;
      }
      if (template && Array.isArray(template.wonderMarkers) && template.wonderMarkers.length > 0) {
        html += `<div class="legend-item">🧱/🌉/🗼 Sitio de Maravilla</div>`;
      }

      const legendEl = document.getElementById('legend');
      legendEl.innerHTML = html;

      legendEl.querySelectorAll('[data-terrain]').forEach(item => {
        item.addEventListener('click', () => {
          const terrain = item.dataset.terrain;
          if (appState.highlightedTerrain === terrain) {
            appState.highlightedTerrain = null;
            legendEl.querySelectorAll('[data-terrain]').forEach(i => i.classList.remove('dimmed'));
          } else {
            appState.highlightedTerrain = terrain;
            legendEl.querySelectorAll('[data-terrain]').forEach(i => i.classList.toggle('dimmed', i.dataset.terrain !== terrain));
          }
          renderCurrentBoard();
        });
      });
    }

    function applyTemplateAndOpts(templateId, opts) {
      const famIdx = FAMILIES.findIndex(f => Object.values(f.variants).includes(templateId));
      if (famIdx === -1) return false;
      const fam = FAMILIES[famIdx];
      appState.currentExpansion = fam.expansion;
      appState.currentFamilyIdx = famIdx;
      appState.currentPlayerCount = Object.keys(fam.variants).find(k => fam.variants[k] === templateId) || appState.currentPlayerCount;
      if (opts) {
        Object.entries(OPT_CHECKBOXES).forEach(([elId, key]) => {
          const el = document.getElementById(elId);
          if (el && key in opts) el.checked = !!opts[key];
        });
        const tpl = BOARD_TEMPLATES[templateId];
        appState.currentPortPlacementMode = opts.portPlacementMode === 'random' ? 'random' : 'official';
        appState.currentFishermenMode = FISHERMEN_MODES.includes(opts.fishermenMode)
          ? opts.fishermenMode
          : (tpl && tpl.autoFishermen ? tpl.autoFishermen : 'none');
      }
      renderExpansionSeg();
      renderFamilySeg();
      renderPlayerCountSeg();
      renderFishermenSeg();
      renderPortPlacementSeg();
      renderCkModule();
      renderVariantsModule();
      syncPresetButtons();
      return true;
    }

    function getSeedFromUrlHash() {
      const hash = (window.location && window.location.hash) || '';
      if (!hash || hash.length < 2) return null;
      const params = new URLSearchParams(hash.slice(1));
      if (params.get('seed') || params.get('s')) return hash;
      return null;
    }

    function applySeedInput(rawInput, { fromUrl = false } = {}) {
      const decoded = decodeShareSeed(rawInput);
      if (!decoded.baseSeed) return false;
      if (decoded.templateId) {
        const applied = applyTemplateAndOpts(decoded.templateId, decoded.opts);
        if (!applied) {
          showToast(`⚠️ El escenario "${decoded.templateId}" de esta semilla no existe en el generador.`, 'warn', 6000);
        }
      }
      const ok = doGenerate(decoded.baseSeed);
      const v = parseSeedVersion(decoded.baseSeed);
      if (v && v !== GENERATOR_VERSION) {
        showToast(`⚠️ Esta semilla se creó con la versión ${v} del generador (actual: ${GENERATOR_VERSION}). El mapa puede no ser idéntico al original.`, 'warn', 8000);
      } else if (ok && decoded.isShareCode && !fromUrl) {
        showToast('🗺️ Escenario, opciones y semilla cargados.', 'ok', 3000);
      }
      return ok;
    }

    function restoreBoardSnapshot(snap, label) {
      if (!applyTemplateAndOpts(snap.templateId, snap.opts)) {
        showToast('❌ El escenario de esta partida ya no existe en el generador.', 'error');
        return;
      }

      setActiveTopTab('mapgen');

      doGenerate(snap.seed, { skipHistory: true });
      const title = label ? ` (${label})` : '';
      if (!appState.currentBoard || appState.currentBoard.templateId !== snap.templateId) {
        showToast('❌ No se pudo regenerar el mapa de esta partida.', 'error');
        return;
      }
      if (snap.approx || !Array.isArray(snap.res)) {
        showToast(`🗺️ Mapa regenerado desde la semilla${title}. Si se usaron otras restricciones o se editó a mano, puede diferir.`, 'warn', 7000);
        return;
      }
      if (appState.currentBoard.hexes.length !== snap.res.length) {
        showToast(`⚠️ El generador cambió de geometría desde que se registró esta partida${title}; se muestra el mapa regenerado desde la semilla.`, 'warn', 8000);
        return;
      }
      appState.currentBoard.resourceAssignment = [...snap.res];
      appState.currentBoard.numberAssignment = [...snap.num];
      if (Array.isArray(snap.ports) && snap.ports.length === appState.currentBoard.ports.length) {
        appState.currentBoard.ports.forEach((pt, i) => { pt.type = snap.ports[i]; });
      }
      appState.currentBoard.robberHexId = snap.robberHexId;
      appState.currentBoard.isEdited = !!snap.edited;
      appState.currentBoard.ruleViolations = evaluateBoardRules(appState.currentBoard);
      appState.currentBoard.pipScore = appState.currentBoard.ruleViolations.pipScore;
      clearEditHistory();
      renderCurrentBoard();
      renderBoardStats(appState.currentBoard);
      renderLegend(appState.currentBoard);
      if (snap.v !== GENERATOR_VERSION) {
        showToast(`🗺️ Terrenos y números restaurados exactamente${title} (versión ${snap.v || '?'} → ${GENERATOR_VERSION}; puertos o caladeros podrían variar).`, 'warn', 8000);
      } else {
        showToast(`🗺️ Mapa exacto restaurado${title}.`, 'ok');
      }
    }

    function syncPresetButtons() {
      const seg = document.getElementById('presetSeg');
      if (!seg) return;
      seg.querySelectorAll('button[data-preset]').forEach(btn => {
        const preset = RESTRICTION_PRESETS[btn.dataset.preset];
        if (!preset) return;
        const matches = Object.entries(preset).every(([id, expected]) => {
          const el = document.getElementById(id);
          return el ? !!el.checked === !!expected : true;
        });
        btn.classList.toggle('active', matches);
      });
      updateSidebarSummaries();
    }

    function initMapgenListeners({ onSwitchStatsSub } = {}) {
      const triggerRandomGenerate = () => {
        const newSeed = generateRandomSeed();
        doGenerate(newSeed);
      };
      document.getElementById('btnGenerate')?.addEventListener('click', triggerRandomGenerate);
      document.getElementById('btnGenerateTop')?.addEventListener('click', triggerRandomGenerate);

      document.getElementById('btnCopySeed')?.addEventListener('click', async () => {
        const seed = document.getElementById('seedInput')?.value.trim() || appState.currentBoard?.shareSeed || appState.currentBoard?.seed || '';
        if (!seed) return;
        try {
          await copyTextToClipboard(seed);
          if (appState.currentBoard && appState.currentBoard.isEdited) {
            showToast(`📋 Semilla copiada: ${seed} · ⚠️ Mapa editado a mano: la semilla regenera el mapa original sin tus ediciones.`, 'warn', 5500);
          } else {
            showToast(`📋 Semilla copiada: ${seed}`, 'ok', 2800);
          }
        } catch (err) {
          showToast(`No se pudo copiar automáticamente. Semilla: ${seed}`, 'warn', 4000);
        }
      });

      document.getElementById('btnCopyLink')?.addEventListener('click', async () => {
        const seed = document.getElementById('seedInput')?.value.trim() || appState.currentBoard?.shareSeed || appState.currentBoard?.seed || '';
        if (!seed) return;
        const baseHref = (window.location && window.location.href ? window.location.href.split('#')[0] : '');
        const shareUrl = `${baseHref}#seed=${encodeURIComponent(seed)}`;
        try {
          await copyTextToClipboard(shareUrl);
          if (appState.currentBoard && appState.currentBoard.isEdited) {
            showToast('🔗 Enlace copiado · ⚠️ Mapa editado a mano: el enlace regenera el mapa base sin tus ediciones.', 'warn', 5500);
          } else {
            showToast('🔗 Enlace directo copiado (incluye escenario y opciones).', 'ok', 2800);
          }
        } catch (err) {
          showToast(`No se pudo copiar el enlace. Usa #seed=${seed}`, 'warn', 4000);
        }
      });

      document.getElementById('btnClearRecentMaps')?.addEventListener('click', () => {
        clearRecentMaps();
        showToast('🕘 Historial de mapas recientes limpiado.', 'info', 2200);
      });

      // Atajos de teclado del generador y capas (G, H, P, E, +, -, 0)
      window.addEventListener('keydown', (e) => {
        const mapgenView = document.getElementById('view-mapgen');
        if (mapgenView && mapgenView.style.display === 'none') return;
        if (e.ctrlKey || e.metaKey || e.altKey) return;

        const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : '';
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || !!(e.target && e.target.isContentEditable)) return;

        const k = e.key ? e.key.toLowerCase() : '';
        if (k === 'g') {
          e.preventDefault();
          triggerRandomGenerate();
        } else if (k === 'h') {
          e.preventDefault();
          document.getElementById('btnToggleHeatmap')?.click();
        } else if (k === 'p') {
          e.preventDefault();
          document.getElementById('btnTogglePips')?.click();
        } else if (k === 'e') {
          e.preventDefault();
          document.getElementById('btnToggleEdit')?.click();
        } else if (k === '+' || k === '=') {
          e.preventDefault();
          document.getElementById('btnZoomIn')?.click();
        } else if (k === '-' || k === '_') {
          e.preventDefault();
          document.getElementById('btnZoomOut')?.click();
        } else if (k === '0') {
          e.preventDefault();
          document.getElementById('btnResetView')?.click();
        }
      });

      document.getElementById('presetSeg')?.querySelectorAll('button[data-preset]').forEach(btn => {
        btn.addEventListener('click', () => {
          const preset = RESTRICTION_PRESETS[btn.dataset.preset];
          if (!preset) return;
          Object.entries(preset).forEach(([id, val]) => {
            const el = document.getElementById(id);
            if (el) el.checked = !!val;
          });
          syncPresetButtons();
          saveGeneratorPrefs();
          doGenerate();
        });
      });

      const handleApplySeed = () => {
        const s = document.getElementById('seedInput').value.trim();
        if (!s) return;
        applySeedInput(s);
      };
      document.getElementById('btnApplySeed')?.addEventListener('click', handleApplySeed);
      document.getElementById('seedInput')?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleApplySeed();
        }
      });

      document.getElementById('btnDownload').addEventListener('click', () => {
        const svgEl = document.getElementById('catanSvg');
        if (!svgEl) return;
        const svgData = new XMLSerializer().serializeToString(svgEl);
        const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(svgBlob);
        const img = new Image();
        img.onload = function () {
          const canvas = document.createElement('canvas');
          canvas.width = 1600; canvas.height = 1200;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#0d3542'; ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          canvas.toBlob(function (blob) {
            const link = document.createElement('a');
            link.download = `mapa-catan-${appState.currentBoard?.seed || 'custom'}.png`;
            link.href = URL.createObjectURL(blob);
            link.click();
          });
          URL.revokeObjectURL(url);
        };
        img.src = url;
      });

      document.getElementById('btnDownloadSvg')?.addEventListener('click', () => {
        const svgEl = document.getElementById('catanSvg');
        const standalone = buildStandaloneBoardSvg(svgEl);
        if (!standalone) return;
        const blob = new Blob([standalone], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.download = `mapa-catan-${appState.currentBoard?.seed || 'custom'}.svg`;
        link.href = url;
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        showToast('⤓ Mapa vectorial SVG descargado.', 'ok', 2200);
      });

      document.getElementById('btnPrintBoard')?.addEventListener('click', () => {
        if (typeof window.print === 'function') window.print();
      });

      document.getElementById('btnRegisterFromSeed')?.addEventListener('click', () => {
        const seed = document.getElementById('seedInput').value.trim() || appState.currentBoard?.seed || '';
        const tplId = currentTemplateId();
        const tpl = BOARD_TEMPLATES[tplId];

        setActiveTopTab('stats');

        appState.pendingBoardSnapshot = makeBoardSnapshot(appState.currentBoard, seed);
        appState.editingGameId = null;
        if (onSwitchStatsSub) onSwitchStatsSub('newgame');

        if (tplId) {
          const boardEl = document.getElementById('ngBoard');
          if (boardEl) boardEl.value = tplId;
        }
        if (seed) {
          const seedEl = document.getElementById('ngSeed');
          if (seedEl) seedEl.value = seed;
        }

        const boardEl = document.getElementById('ngBoard');
        if (boardEl && tplId) {
          boardEl.value = tplId;
          boardEl.dispatchEvent(new Event('change'));
        }

        const expEl = document.getElementById('ngExpansion');
        if (expEl && appState.currentBoard?.opts?.citiesAndKnights) {
          const preferredCk = tpl?.seafarers ? 'Ciudades y Caballeros + Navegantes' : 'Ciudades y Caballeros';
          if ([...expEl.options].some(o => o.value === preferredCk)) {
            expEl.value = preferredCk;
            expEl.dispatchEvent(new Event('change'));
          }
        }
        const boardOpts = appState.currentBoard?.opts || {};
        const syncCb = (id, val) => {
          const el = document.getElementById(id);
          if (el && val !== undefined) {
            el.checked = !!val;
            el.dispatchEvent(new Event('change'));
          }
        };
        syncCb('ngOptEntreAmigos', boardOpts.entreAmigos);
        syncCb('ngOptPortCaptain', boardOpts.harbormaster);
        syncCb('ngOptFriendlyRobber', boardOpts.friendlyRobber);
        syncCb('ngOptEventCards', boardOpts.eventCards);
        syncCb('ngOptCatanForTwo', boardOpts.catanForTwo);
        syncCb('ngOptHelpers', boardOpts.helpersOfCatan);

        const vpInput = document.getElementById('ngTargetVp');
        if (vpInput) {
          vpInput._userCustomized = false;
          vpInput.value = getEffectiveTargetVp(tplId, expEl ? expEl.value : 'Catán Estándar', !!boardOpts.entreAmigos, !!boardOpts.harbormaster);
          const badge = document.getElementById('targetVpBadge');
          if (badge) badge.textContent = `Oficial (${vpInput.value} PV)`;
        }
      });

      Object.keys(OPT_CHECKBOXES).forEach(id => {
        document.getElementById(id)?.addEventListener('change', () => {
          syncPresetButtons();
          saveGeneratorPrefs();
          doGenerate();
        });
      });
      syncPresetButtons();

      document.querySelectorAll('#topTabs button').forEach(btn => {
        btn.addEventListener('click', () => {
          setActiveTopTab(btn.dataset.tab);
        });
      });
    }

    // >>> MODULE: src/ui/stats.js
    // ============================================================
    // INTERFAZ DE JUGADORES, GRUPOS, PARTIDAS Y ESTADÍSTICAS
    // ============================================================

    function renderPlayersView() {
      const el = document.getElementById('sub-players');
      const editPlayer = appState.editingPlayerId ? appState.players.find(p => p.id === appState.editingPlayerId) : null;
      if (appState.editingPlayerId && !editPlayer) appState.editingPlayerId = null;

      const editBanner = editPlayer ? `
        <div class="edit-banner">
          <span class="edit-banner-title">✏️ Editando jugador</span>
          <button type="button" id="btnCancelEditPlayer" class="edit-banner-cancel">✕ Cancelar</button>
        </div>` : '';

      el.innerHTML = `
    <div class="panel panel-narrow">
      ${editBanner}
      <div class="section-title">${editPlayer ? 'Editar jugador' : 'Añadir jugador'}</div>
      <div class="form-row"><input type="text" id="newPlayerName" placeholder="Nombre del jugador" maxlength="40"></div>
      <div class="section-title section-title-compact">Color habitual (opcional · sugerido al registrar partidas)</div>
      <div class="color-picker mb-14" id="colorPicker"></div>
      <button class="btn btn-primary" id="btnAddPlayer">${editPlayer ? '💾 Guardar cambios' : '+ Añadir jugador'}</button>
    </div>
    <div class="list-cards" id="playersList"></div>`;

      const input = document.getElementById('newPlayerName');
      if (editPlayer) input.value = editPlayer.name;

      let selectedColor = editPlayer ? sanitizeColor(editPlayer.color) : PLAYER_COLORS[0];
      const colorPicker = document.getElementById('colorPicker');
      colorPicker.innerHTML = CATAN_PIECE_COLORS.map(c => `<span class="color-dot ${c.hex === selectedColor ? 'selected' : ''}" data-color="${c.hex}" title="${c.name}" style="background:${c.hex}"></span>`).join('');

      colorPicker.querySelectorAll('.color-dot').forEach(dot => {
        dot.addEventListener('click', () => {
          colorPicker.querySelectorAll('.color-dot').forEach(d => d.classList.remove('selected'));
          dot.classList.add('selected'); selectedColor = dot.dataset.color;
        });
      });

      if (editPlayer) {
        document.getElementById('btnCancelEditPlayer')?.addEventListener('click', () => {
          appState.editingPlayerId = null;
          renderPlayersView();
        });
      }

      document.getElementById('btnAddPlayer').addEventListener('click', async () => {
        const name = input.value.trim();
        if (!name) return;
        if (appState.editingPlayerId) {
          const idx = appState.players.findIndex(p => p.id === appState.editingPlayerId);
          if (idx !== -1) {
            appState.players[idx].name = name;
            appState.players[idx].color = selectedColor;
          }
          appState.editingPlayerId = null;
        } else {
          appState.players.push({ id: uid(), name, color: selectedColor });
        }
        await saveKey('catan_players', appState.players);
        renderPlayersView();
      });

      const listEl = document.getElementById('playersList');
      if (appState.players.length === 0) { listEl.innerHTML = '<div class="empty-state">Todavía no has añadido jugadores.</div>'; return; }
      listEl.innerHTML = appState.players.map(p => `
    <div class="list-card">
      <span class="color-dot" style="background:${sanitizeColor(p.color)}"></span>
      <span class="list-card-name flex-1">${escapeHtml(p.name)}</span>
      <div class="inline-actions">
        <button class="btn-icon btn-icon-sm" data-edit-player="${escapeHtml(p.id)}" title="Editar jugador">✏️</button>
        <button class="btn-icon" data-del-player="${escapeHtml(p.id)}" title="Eliminar">✕</button>
      </div>
    </div>`).join('');

      listEl.querySelectorAll('[data-edit-player]').forEach(btn => {
        btn.addEventListener('click', () => {
          appState.editingPlayerId = btn.dataset.editPlayer;
          renderPlayersView();
        });
      });

      listEl.querySelectorAll('[data-del-player]').forEach(btn => {
        wireConfirmDelete(btn, async () => {
          if (appState.editingPlayerId === btn.dataset.delPlayer) appState.editingPlayerId = null;
          appState.players = appState.players.filter(p => p.id !== btn.dataset.delPlayer);
          await saveKey('catan_players', appState.players);
          renderPlayersView();
        });
      });
    }

    function renderGroupsView() {
      const el = document.getElementById('sub-groups');
      const editGroup = appState.editingGroupId ? appState.groups.find(g => g.id === appState.editingGroupId) : null;
      if (appState.editingGroupId && !editGroup) appState.editingGroupId = null;

      const editBanner = editGroup ? `
        <div class="edit-banner">
          <span class="edit-banner-title">✏️ Editando grupo</span>
          <button type="button" id="btnCancelEditGroup" class="edit-banner-cancel">✕ Cancelar</button>
        </div>` : '';

      const memberOptions = appState.players.length === 0
        ? '<div class="empty-state">Añade jugadores primero.</div>'
        : appState.players.map(p => {
          const checked = editGroup ? editGroup.playerIds.includes(p.id) : false;
          return `<label class="checkbox-row"><input type="checkbox" value="${escapeHtml(p.id)}" ${checked ? 'checked' : ''}><span class="color-dot" style="background:${sanitizeColor(p.color)}"></span>${escapeHtml(p.name)}</label>`;
        }).join('');

      el.innerHTML = `
    <div class="panel panel-narrow">
      ${editBanner}
      <div class="section-title">${editGroup ? 'Editar grupo' : 'Crear grupo'}</div>
      <input type="text" id="newGroupName" class="mb-12" placeholder="Nombre del grupo (ej. Noches de juego)" maxlength="60" value="${editGroup ? escapeHtml(editGroup.name) : ''}">
      <div class="section-title section-title-compact">Miembros</div>
      <div id="groupMembersPicker" class="checkbox-list">${memberOptions}</div>
      <button class="btn btn-primary mt-10" id="btnAddGroup">${editGroup ? '💾 Guardar cambios' : '+ Crear grupo'}</button>
      <div class="inline-message" id="groupFormMsg"></div>
    </div>
    <div class="list-cards" id="groupsList"></div>`;

      if (editGroup) {
        document.getElementById('btnCancelEditGroup')?.addEventListener('click', () => {
          appState.editingGroupId = null;
          renderGroupsView();
        });
      }

      document.getElementById('btnAddGroup').addEventListener('click', async () => {
        const name = document.getElementById('newGroupName').value.trim();
        const checked = [...document.querySelectorAll('#groupMembersPicker input:checked')].map(cb => cb.value);
        if (!name || checked.length === 0) { showInlineMessage('groupFormMsg', 'Ponle un nombre al grupo y selecciona al menos un jugador.'); return; }
        if (appState.editingGroupId) {
          const idx = appState.groups.findIndex(g => g.id === appState.editingGroupId);
          if (idx !== -1) {
            appState.groups[idx].name = name;
            appState.groups[idx].playerIds = checked;
          }
          appState.editingGroupId = null;
        } else {
          appState.groups.push({ id: uid(), name, playerIds: checked });
        }
        await saveKey('catan_groups', appState.groups);
        renderGroupsView();
      });

      const listEl = document.getElementById('groupsList');
      if (appState.groups.length === 0) { listEl.innerHTML = '<div class="empty-state">Todavía no has creado grupos.</div>'; return; }
      listEl.innerHTML = appState.groups.map(g => {
        const names = g.playerIds.map(id => { const p = appState.players.find(pl => pl.id === id); return p ? p.name : '(eliminado)'; }).join(', ');
        return `<div class="list-card">
      <div class="flex-1"><div class="list-card-name">${escapeHtml(g.name)}</div><div class="list-card-sub">${escapeHtml(names)}</div></div>
      <div class="inline-actions">
        <button class="btn-icon btn-icon-sm" data-edit-group="${escapeHtml(g.id)}" title="Editar grupo">✏️</button>
        <button class="btn-icon" data-del-group="${escapeHtml(g.id)}" title="Eliminar">✕</button>
      </div>
    </div>`;
      }).join('');

      listEl.querySelectorAll('[data-edit-group]').forEach(btn => {
        btn.addEventListener('click', () => {
          appState.editingGroupId = btn.dataset.editGroup;
          renderGroupsView();
        });
      });

      listEl.querySelectorAll('[data-del-group]').forEach(btn => {
        wireConfirmDelete(btn, async () => {
          if (appState.editingGroupId === btn.dataset.delGroup) appState.editingGroupId = null;
          appState.groups = appState.groups.filter(g => g.id !== btn.dataset.delGroup);
          await saveKey('catan_groups', appState.groups);
          renderGroupsView();
        });
      });
    }

    function startEditGame(id) {
      appState.editingGameId = id;
      switchStatsSub('newgame');
    }

    function renderNewGameView() {
      let recalcPoints = () => {};
      const el = document.getElementById('sub-newgame');
      if (appState.players.length === 0) { el.innerHTML = '<div class="empty-state">Añade al menos un jugador antes de registrar una partida.</div>'; return; }

      const editGame = appState.editingGameId ? appState.games.find(g => g.id === appState.editingGameId) : null;
      if (appState.editingGameId && !editGame) appState.editingGameId = null;

      const boardOptions = Object.values(BOARD_TEMPLATES).map(t => `<option value="${t.id}">${t.label}</option>`).join('');
      function getAvailableExpansions(boardId) {
        if (!boardId) {
          return [
            'Catán Estándar',
            'Ciudades y Caballeros',
            'Navegantes',
            'Ciudades y Caballeros + Navegantes',
            'Mercaderes y Bárbaros',
            'Exploradores y Piratas',
            'Personalizado'
          ];
        }
        const tpl = BOARD_TEMPLATES[boardId];
        const fam = FAMILIES.find(f => f.id === tpl?.family);
        const isEP = tpl?.explorersPirates || fam?.expansion === 'exploradores';
        const isSeafarers = tpl?.seafarers || fam?.expansion === 'navegantes';
        const isBarbaros = fam?.expansion === 'barbaros';
        const isClasico = fam?.expansion === 'clasico' || boardId === 'base' || boardId === 'extension56';

        if (isEP) {
          return [
            'Exploradores y Piratas',
            'Personalizado'
          ];
        } else if (isSeafarers) {
          return [
            'Navegantes',
            'Ciudades y Caballeros + Navegantes',
            'Personalizado'
          ];
        } else if (isBarbaros) {
          const ckCompat = !tpl || (tpl.family !== 'ataquebarbaros' && tpl.family !== 'mercaderes');
          return ckCompat
            ? ['Mercaderes y Bárbaros', 'Catán Estándar', 'Ciudades y Caballeros', 'Personalizado']
            : ['Mercaderes y Bárbaros', 'Catán Estándar', 'Personalizado'];
        } else if (isClasico) {
          return [
            'Catán Estándar',
            'Ciudades y Caballeros',
            'Mercaderes y Bárbaros',
            'Personalizado'
          ];
        }
        return [
          'Catán Estándar',
          'Ciudades y Caballeros',
          'Navegantes',
          'Ciudades y Caballeros + Navegantes',
          'Mercaderes y Bárbaros',
          'Exploradores y Piratas',
          'Personalizado'
        ];
      }

      function syncExpansionOptions(boardId, preferredValue) {
        const expSelect = document.getElementById('ngExpansion');
        if (!expSelect) return;
        const available = getAvailableExpansions(boardId);
        const currentVal = preferredValue !== undefined ? preferredValue : expSelect.value;
        expSelect.innerHTML = available.map(e => `<option value="${e}">${e}</option>`).join('');
        if (available.includes(currentVal)) {
          expSelect.value = currentVal;
        } else {
          expSelect.value = available[0];
        }
      }

      const initialBoardId = editGame?.boardId || '';
      const initialAvailableExp = getAvailableExpansions(initialBoardId);
      const expansionOptions = initialAvailableExp.map(e => `<option value="${e}">${e}</option>`).join('');
      const groupOptions = appState.groups.map(g => `<option value="${escapeHtml(g.id)}">${escapeHtml(g.name)}</option>`).join('');

      const editBanner = editGame ? `
        <div class="edit-banner edit-banner--game">
          <span class="edit-banner-title">✏️ Editando partida registrada (${escapeHtml(editGame.date || 'Sin fecha')})</span>
          <button type="button" id="btnCancelEdit" class="edit-banner-cancel">✕ Cancelar edición</button>
        </div>` : '';

      el.innerHTML = `
    <div class="panel panel-wide">
      ${editBanner}
      <div class="section-title">Datos de la partida</div>
      <div class="form-grid-2">
        <div><label>Fecha</label><input type="date" id="ngDate"></div>
        <div><label>Tablero usado</label><select id="ngBoard"><option value="">(sin especificar)</option>${boardOptions}</select></div>
      </div>
      <div class="form-grid-2 mt-12">
        <div><label>Escenario / Reglas Jugadas</label><select id="ngExpansion">${expansionOptions}</select></div>
        <div><label>Semilla de Mapa / Seed (opcional)</label><input type="text" id="ngSeed" placeholder="Ej. CATAN-58-XXXX"></div>
      </div>
      <div class="form-grid-2 mt-12">
        <div><label>Grupo (opcional)</label><select id="ngGroup"><option value="">— Elegir jugadores manualmente —</option>${groupOptions}</select></div>
        <div>
          <label class="label-row">
            <span>🎯 Meta de Puntos de Victoria</span>
            <span id="targetVpBadge" class="vp-inline-badge"></span>
          </label>
          <input type="number" id="ngTargetVp" min="5" max="30" value="10">
        </div>
      </div>

      <div class="section-title mt-16">Jugadores en esta partida</div>
      <div id="ngPlayerPicker" class="checkbox-list"></div>

      <div class="section-title mt-16" id="ngRulesTitle">Reglas, Variantes y Mini-expansiones</div>
      <div class="checkbox-list rules-grid-2" id="ngRulesList">
        <label class="checkbox-row" id="ngOptPortCaptainRow"><input type="checkbox" id="ngOptPortCaptain">⚓ Capitán de Puerto (+1 PV a la meta, vale 2 PV)</label>
        <label class="checkbox-row" id="ngOptEntreAmigosRow"><input type="checkbox" id="ngOptEntreAmigos">🤝 Miniexpansión Entre amigos (+1 PV)</label>
        <label class="checkbox-row" id="ngOptBotaViejaRow"><input type="checkbox" id="ngOptBotaVieja">🐟 Pescadores de Catán (incluye Bota Vieja)</label>
        <label class="checkbox-row" id="ngOptFriendlyRobberRow"><input type="checkbox" id="ngOptFriendlyRobber">🤝 Ladrón Amigable (M&amp;B)</label>
        <label class="checkbox-row" id="ngOptEventCardsRow"><input type="checkbox" id="ngOptEventCards">🃏 Cartas de Evento (M&amp;B)</label>
        <label class="checkbox-row" id="ngOptCatanForTwoRow"><input type="checkbox" id="ngOptCatanForTwo">👥 Catán para Dos (M&amp;B)</label>
        <label class="checkbox-row" id="ngOptHelpersRow"><input type="checkbox" id="ngOptHelpers">🧑‍🤝‍🧑 Los Ayudantes de Catán</label>
      </div>

      <div class="section-title mt-16">Estadísticas por jugador</div>
      <div id="ngStatsTable"></div>
      <div class="form-actions">
        <button class="btn btn-primary btn-save-game" id="btnSaveGame">${editGame ? '💾 Actualizar partida' : '💾 Guardar partida'}</button>
      </div>
      <div class="inline-message" id="newGameMsg"></div>
    </div>`;

      document.getElementById('ngDate').value = editGame?.date || new Date().toISOString().slice(0, 10);
      if (editGame?.boardId) document.getElementById('ngBoard').value = editGame.boardId;
      syncExpansionOptions(document.getElementById('ngBoard')?.value || '', editGame?.expansion);
      if (editGame?.groupId) document.getElementById('ngGroup').value = editGame.groupId;
      if (editGame?.seed) document.getElementById('ngSeed').value = editGame.seed;
      if (editGame) {
        const hasPC = !!editGame.portCaptain || editGame.entries.some(e => e.portCaptain);
        document.getElementById('ngOptPortCaptain').checked = hasPC;
        const hasEA = !!editGame.entreAmigos || editGame.entries.some(e => e.entreAmigos);
        document.getElementById('ngOptEntreAmigos').checked = hasEA;
        const hasBV = !!editGame.botaVieja || editGame.entries.some(e => e.botaVieja);
        document.getElementById('ngOptBotaVieja').checked = hasBV;
        if (document.getElementById('ngOptFriendlyRobber')) document.getElementById('ngOptFriendlyRobber').checked = !!editGame.friendlyRobber;
        if (document.getElementById('ngOptEventCards')) document.getElementById('ngOptEventCards').checked = !!editGame.eventCards;
        if (document.getElementById('ngOptCatanForTwo')) document.getElementById('ngOptCatanForTwo').checked = !!editGame.catanForTwo;
        if (document.getElementById('ngOptHelpers')) document.getElementById('ngOptHelpers').checked = !!editGame.helpersOfCatan;
      }

      function updateTargetVp(force = false) {
        const boardId = document.getElementById('ngBoard')?.value;
        const exp = document.getElementById('ngExpansion')?.value;
        const useEA = document.getElementById('ngOptEntreAmigos')?.checked;
        const useBV = document.getElementById('ngOptBotaVieja')?.checked;
        const usePC = document.getElementById('ngOptPortCaptain')?.checked;
        const vpInput = document.getElementById('ngTargetVp');
        const badge = document.getElementById('targetVpBadge');
        if (!vpInput) return;
        const defVp = getEffectiveTargetVp(boardId, exp, useEA, usePC);
        if (force || !vpInput._userCustomized) {
          vpInput.value = defVp;
        }
        if (badge) {
          const isCyC = exp && exp.includes('Ciudades');
          const extras = [];
          if (isCyC) extras.push('CyC +2');
          if (useEA) extras.push('Entre amigos +1');
          if (usePC) extras.push('Capitán +1');
          if (useBV) extras.push('Pescadores');
          badge.textContent = extras.length ? `Oficial (${defVp} PV · ${extras.join(', ')})` : `Oficial (${defVp} PV)`;
        }
        recalcPoints();
      }

      const vpInput = document.getElementById('ngTargetVp');
      if (editGame?.targetVp && vpInput) {
        vpInput.value = editGame.targetVp;
        vpInput._userCustomized = true;
      }
      updateTargetVp(false);

      if (editGame) {
        document.getElementById('btnCancelEdit')?.addEventListener('click', () => {
          appState.editingGameId = null;
          renderNewGameView();
        });
      }

      const pickerEl = document.getElementById('ngPlayerPicker');
      function renderPicker(selectedIds) {
        pickerEl.innerHTML = appState.players.map(p => `<label class="checkbox-row"><input type="checkbox" value="${escapeHtml(p.id)}" ${selectedIds.includes(p.id) ? 'checked' : ''}><span class="color-dot" style="background:${sanitizeColor(p.color)}"></span>${escapeHtml(p.name)}</label>`).join('');
        pickerEl.querySelectorAll('input').forEach(cb => cb.addEventListener('change', () => renderStatsTable()));
      }

      const initialSelectedIds = editGame ? editGame.entries.map(e => e.playerId) : [];
      renderPicker(initialSelectedIds);

      document.getElementById('ngGroup').addEventListener('change', (e) => {
        const g = appState.groups.find(g => g.id === e.target.value);
        renderPicker(g ? g.playerIds : []);
        renderStatsTable();
      });

      document.getElementById('ngBoard').addEventListener('change', (e) => {
        syncExpansionOptions(e.target.value);
        updateTargetVp();
        renderStatsTable();
      });

      document.getElementById('ngExpansion').addEventListener('change', () => {
        updateTargetVp();
        renderStatsTable();
      });

      document.getElementById('ngTargetVp').addEventListener('input', (e) => {
        e.target._userCustomized = true;
        recalcPoints();
      });

      document.getElementById('ngOptPortCaptain').addEventListener('change', (e) => {
        updateTargetVp();
        renderStatsTable();
      });

      document.getElementById('ngOptEntreAmigos').addEventListener('change', (e) => {
        updateTargetVp();
        renderStatsTable();
      });

      document.getElementById('ngOptBotaVieja')?.addEventListener('change', (e) => {
        updateTargetVp();
        renderStatsTable();
      });

      function getSelectedIds() { return [...pickerEl.querySelectorAll('input:checked')].map(cb => cb.value); }

      function renderStatsTable() {
        const ids = getSelectedIds();
        const tableEl = document.getElementById('ngStatsTable');
        if (ids.length === 0) { tableEl.innerHTML = '<div class="empty-state">Selecciona los jugadores de la partida.</div>'; return; }

        const exp = document.getElementById('ngExpansion').value;
        const isCyC = (exp === 'Ciudades y Caballeros' || exp === 'Ciudades y Caballeros + Navegantes');
        const isNav = (exp === 'Navegantes' || exp === 'Ciudades y Caballeros + Navegantes');
        const isEP = (exp === 'Exploradores y Piratas');
        const isNavOnly = (exp === 'Navegantes');
        const isCyCNav = (exp === 'Ciudades y Caballeros + Navegantes');

        const pcRow = document.getElementById('ngOptPortCaptainRow');
        const bvRow = document.getElementById('ngOptBotaViejaRow');
        const frRow = document.getElementById('ngOptFriendlyRobberRow');
        const evRow = document.getElementById('ngOptEventCardsRow');
        const c2Row = document.getElementById('ngOptCatanForTwoRow');
        if (pcRow) pcRow.style.display = isEP ? 'none' : '';
        if (bvRow) bvRow.style.display = isEP ? 'none' : '';
        if (frRow) frRow.style.display = isEP ? 'none' : '';
        if (evRow) evRow.style.display = isEP ? 'none' : '';
        if (c2Row) c2Row.style.display = isEP ? 'none' : '';
        if (isEP) {
          ['ngOptPortCaptain', 'ngOptBotaVieja', 'ngOptFriendlyRobber', 'ngOptEventCards', 'ngOptCatanForTwo'].forEach(id => {
            const cb = document.getElementById(id);
            if (cb && cb.checked) cb.checked = false;
          });
        }

        const boardId = document.getElementById('ngBoard')?.value;
        const isOceania = (boardId === 'oceania3' || boardId === 'oceania4' || boardId === 'oceania6' || BOARD_TEMPLATES[boardId]?.family === 'oceania');
        const foreignIslandVp = getForeignIslandVp(boardId);

        const is56p = ids.length >= 5 || (boardId && (boardId.includes('6') || boardId.includes('5') || BOARD_TEMPLATES[boardId]?.maxPlayers === 6));
        const maxKnights = is56p ? 20 : 14;
        const maxMonopolies = is56p ? 3 : 2;
        const maxInventions = is56p ? 3 : 2;
        const maxRoads = is56p ? 3 : 2;
        const maxVpDev = 5;
        const maxDevCards = is56p ? 34 : 25;

        const defaultSettlements = (isCyC || isEP) ? 1 : 2;
        const defaultCities = (isCyC || isEP) ? 1 : 0;

        const usePC = !isEP && document.getElementById('ngOptPortCaptain').checked;
        const useEA = document.getElementById('ngOptEntreAmigos').checked;
        const useBV = !isEP && (document.getElementById('ngOptBotaVieja')?.checked || false);

        const usedPreselectedColors = new Set();

        const COLUMNS = [
          { key: 'player', label: 'Jugador', type: 'readonly',
            renderTh: () => `<th>Jugador</th>`,
            renderTd: (p, id, eData) => `<td><span class="color-dot" style="background:${sanitizeColor(p.color)}"></span>${escapeHtml(p.name)}</td>`
          },
          { key: 'pieceColor', label: '🎨 Color', type: 'readonly', title: 'Color de fichas usado en esta partida (prellenado con el color habitual si está libre)',
            renderTh: (col) => `<th title="${col.title}">${col.label}</th>`,
            renderTd: (p, id, eData) => {
              let chosen = '';
              if (eData) {
                chosen = eData.pieceColor || '';
              } else {
                const pref = getPieceColorMeta(p.color)?.id || '';
                if (pref && !usedPreselectedColors.has(pref)) {
                  chosen = pref;
                  usedPreselectedColors.add(pref);
                }
              }
              const chosenMeta = getPieceColorMeta(chosen);
              const dotClass = chosenMeta ? 'color-dot piece-color-dot' : 'color-dot piece-color-dot piece-color-dot--empty';
              const dotStyle = chosenMeta ? ` style="background:${chosenMeta.hex}"` : '';
              const optsHtml = `<option value="">— Sin color —</option>` + CATAN_PIECE_COLORS.map(c =>
                `<option value="${c.id}" ${c.id === chosen ? 'selected' : ''}>${c.name}</option>`
              ).join('');
              return `<td><div class="piece-color-cell"><span class="${dotClass}"${dotStyle}></span><select class="ng-piececolor" aria-label="Color de fichas de ${escapeHtml(p.name)}">${optsHtml}</select></div></td>`;
            }
          },
          { key: 'settlements', label: 'Poblados', type: 'number', def: defaultSettlements, min: 0, title: 'Poblados restantes en mesa al finalizar (los poblados totales construidos se calculan automáticamente)' },
          { key: 'cities', label: (typeof isEP !== 'undefined' && isEP) ? '⚓ Asent. Portuarios' : (isCyC ? 'Ciudades (sin metrópoli)' : 'Ciudades'), type: 'number', def: defaultCities, min: 0, max: 4, title: (typeof isEP !== 'undefined' && isEP) ? 'Asentamientos portuarios en mesa (2 PV c/u, máx. 4)' : (isCyC ? 'Ciudades normales SIN metrópoli (2 PV c/u; máx. 4 sumando metrópolis)' : 'Ciudades construidas (máx. 4)') },
          { key: 'missionVp', label: '🧭 PV Misiones', type: 'number', def: 0, min: 0, max: 9, title: 'Puntos ganados en las pistas de misión (Guaridas Piratas, Peces, Especias)', when: () => typeof isEP !== 'undefined' && isEP, inputClass: 'ng-missionvp', inputStyle: 'text-align:center;' },
          { key: 'missionBonuses', label: '🏅 Bonos Misión', type: 'number', def: 0, min: 0, max: 3, title: 'Losetas de bono +1 PV (Azote de Piratas, Mejor Pescador, Mayor Mercader de Especias)', when: () => typeof isEP !== 'undefined' && isEP, inputClass: 'ng-missionbonuses', inputStyle: 'text-align:center;' },
          { key: 'metropolis', label: '🏛️ Metrópolis', type: 'number', def: 0, min: 0, max: 3, title: 'Metrópolis (4 VP c/u: 2 ciudad + 2 metrópoli)', when: () => isCyC },
          { key: 'campeador', label: '🛡️ Campeador', type: 'number', def: 0, min: 0, title: 'Puntos de Campeador de Catán (1 VP c/u)', when: () => isCyC,
            valueGetter: (eData) => {
              if (!eData || eData.campeador === undefined || eData.campeador === null) return 0;
              return typeof eData.campeador === 'number' ? eData.campeador : (eData.campeador ? 1 : 0);
            }
          },
          { key: 'foreignIslands', label: '🏝️ Islas Foráneas', type: 'number', def: 0, min: 0, title: `Islas foráneas alcanzadas (${(typeof foreignIslandVp !== 'undefined' ? foreignIslandVp : 2)} PV c/u)`, when: () => isNav && !isOceania && (typeof foreignIslandVp === 'undefined' || foreignIslandVp > 0), inputClass: 'ng-foreign-islands' },
          { key: 'entreAmigos', label: '🤝 Entre amigos', type: 'number', def: 0, min: 0, title: 'Fichas de Miniexpansión Entre amigos (1 VP c/u)', className: 'col-entreamigos', when: () => useEA, inputClass: 'ng-entreamigos' },
          { key: 'botaVieja', label: '👢 Bota', type: 'checkbox', def: false, title: 'Bota Vieja: Quien la posee necesita +1 PV por encima de la meta para ganar', className: 'col-botavieja', when: () => useBV, tdStyle: 'text-align:center;', inputClass: 'ng-botavieja' },
          { key: 'merchant', label: '💼 Comerciante', type: 'checkbox', def: false, title: 'Comerciante / Mercader (1 VP)', when: () => isCyC, tdStyle: 'text-align:center', inputClass: 'ng-merchant' },
          { key: 'imprenta', label: '📜 Imprenta', type: 'checkbox', def: false, title: 'Carta de progreso: Imprenta (Ciencia, 1 VP)', when: () => isCyC, tdStyle: 'text-align:center', inputClass: 'ng-imprenta' },
          { key: 'constitucion', label: '📜 Constitución', type: 'checkbox', def: false, title: 'Carta de progreso: Constitución (Política, 1 VP)', when: () => isCyC, tdStyle: 'text-align:center', inputClass: 'ng-constitucion' },
          { key: 'knights', label: '⚔️ Caballeros', type: 'number', def: 0, min: 0, max: maxKnights, title: 'Caballeros jugados (con 3 o más y la mayoría se obtiene Gran Ejército: 2 VP)', when: () => !isCyC && !(typeof isEP !== 'undefined' && isEP), inputClass: 'ng-knights', inputStyle: 'text-align:center;' },
          { key: 'monopolies', label: '💰 Monopolios', type: 'number', def: 0, min: 0, max: maxMonopolies, title: 'Monopolios jugados (máx ' + maxMonopolies + ')', when: () => !isCyC && !(typeof isEP !== 'undefined' && isEP), inputStyle: 'text-align:center;' },
          { key: 'inventions', label: '📜 Invención', type: 'number', def: 0, min: 0, max: maxInventions, title: 'Invenciones/Progresos (máx ' + maxInventions + ')', when: () => !isCyC && !(typeof isEP !== 'undefined' && isEP), inputStyle: 'text-align:center;' },
          { key: 'roadCards', label: '🛣️ Carreteras', type: 'number', def: 0, min: 0, max: maxRoads, title: 'Carreteras / Construcción de carreteras (máx ' + maxRoads + ')', when: () => !isCyC && !(typeof isEP !== 'undefined' && isEP), inputClass: 'ng-roadcards', inputStyle: 'text-align:center;' },
          { key: 'vpDev', label: '🏛️ Puntos Dev', type: 'number', def: 0, min: 0, max: maxVpDev, title: 'Puntos de victoria en cartas (máx ' + maxVpDev + ')', when: () => !isCyC && !(typeof isEP !== 'undefined' && isEP), inputClass: 'ng-vpdev', inputStyle: 'text-align:center;' },
          { key: 'devCards', label: 'Dev. Totales', type: 'number', def: 0, min: 0, max: maxDevCards, title: 'Cartas totales compradas/usadas (máx ' + maxDevCards + ')', when: () => !isCyC && !(typeof isEP !== 'undefined' && isEP), inputClass: 'ng-devcards', inputStyle: 'text-align:center;font-weight:600;' },
          { key: 'longestRoad', label: '🛣️ Gran Ruta', type: 'checkbox', def: false, title: 'Gran Ruta comercial (2 VP)', when: () => !(typeof isEP !== 'undefined' && isEP), inputClass: 'ng-longestroad', tdStyle: 'text-align:center' },
          { key: 'largestArmy', label: '⚔️ Gran Ejército', type: 'checkbox', def: false, title: 'Gran Ejército de Caballería (2 VP - automático al tener más caballeros, mín. 3)', when: () => !isCyC && !(typeof isEP !== 'undefined' && isEP), inputClass: 'ng-largestarmy', tdStyle: 'text-align:center' },
          { key: 'portCaptain', label: '⚓ Capitán', type: 'checkbox', def: false, title: 'Capitán de Puerto (2 VP)', className: 'col-portcaptain', when: () => usePC, tdStyle: 'text-align:center;', inputClass: 'ng-portcaptain' },
          { key: 'points', label: 'Puntos Totales', type: 'number', def: 0, min: 0, inputStyle: 'font-weight:700;color:var(--brass-dark);text-align:center;' },
          { key: 'goalPct', label: '% Meta', type: 'readonly', title: 'Porcentaje de puntos alcanzados respecto a la meta de victoria',
            renderTh: (col) => `<th title="${col.title}" class="cell-center">${col.label}</th>`,
            renderTd: () => `<td class="cell-center-bold ng-goal-pct">0%</td>`
          },
          { key: 'winner', label: '🏆 Ganador', type: 'checkbox', def: false, tdStyle: 'text-align:center' }
        ];

        const activeColumns = COLUMNS.filter(c => !c.when || c.when());

        const theadHtml = '<tr>' + activeColumns.map(col => {
          if (col.renderTh) return col.renderTh(col);
          const isCentered = col.type === 'checkbox' || col.tdStyle?.includes('center');
          const alignClass = isCentered ? ' text-center' : '';
          const classAttr = col.className ? ` class="${col.className}${alignClass}"` : (alignClass ? ` class="${alignClass.trim()}"` : '');
          const centerStyle = isCentered ? 'text-align:center;' : '';
          const combinedStyle = [col.style, centerStyle].filter(Boolean).join(' ');
          const styleAttr = combinedStyle ? ` style="${combinedStyle}"` : '';
          const titleAttr = col.title ? ` title="${col.title}"` : '';
          return `<th${classAttr}${styleAttr}${titleAttr}>${col.label}</th>`;
        }).join('') + '</tr>';

        const rowsHtml = ids.map(id => {
          const p = appState.players.find(pl => pl.id === id);
          // Fix bug E (preloadEntries removed):
          const eData = editGame ? editGame.entries.find(e => e.playerId === id) : null;
          
          let rowStr = `<tr data-player-row="${escapeHtml(id)}">`;
          activeColumns.forEach(col => {
            if (col.renderTd) {
              rowStr += col.renderTd(p, id, eData);
              return;
            }
            const val = col.valueGetter ? col.valueGetter(eData) : (eData && eData[col.key] !== undefined && eData[col.key] !== null ? eData[col.key] : col.def);
            const inputClass = col.inputClass || `ng-${col.key.toLowerCase()}`;
            const isCentered = col.type === 'checkbox' || col.tdStyle?.includes('center');
            const alignClass = isCentered ? ' text-center' : '';
            const combinedClass = [col.className, alignClass.trim()].filter(Boolean).join(' ');
            const classAttr = combinedClass ? ` class="${combinedClass}"` : '';
            const combinedStyle = [col.style, col.tdStyle].filter(Boolean).join('; ');
            const tdStyle = combinedStyle ? ` style="${combinedStyle}"` : '';
            const inStyle = col.inputStyle ? ` style="${col.inputStyle}"` : '';
            const titleAttr = col.title ? ` title="${col.title}"` : '';

            if (col.type === 'number') {
              const maxAttr = col.max !== undefined ? ` max="${col.max}"` : '';
              rowStr += `<td${classAttr}${tdStyle}><input type="number" min="${col.min || 0}"${maxAttr} class="${inputClass}" value="${val}"${titleAttr}${inStyle}></td>`;
            } else if (col.type === 'checkbox') {
              rowStr += `<td${classAttr}${tdStyle}><input type="checkbox" class="${inputClass}" ${val ? 'checked' : ''}${titleAttr}${inStyle}></td>`;
            }
          });
          rowStr += '</tr>';
          return rowStr;
        }).join('');

        tableEl.innerHTML = `<div class="stats-table-wrap"><table class="data-table">
          <thead>${theadHtml}</thead>
          <tbody>${rowsHtml}</tbody>
        </table></div>`;

        // Auto-reduce poblados al aumentar ciudades (salvo Ciudades y Caballeros)
        if (!isCyC) {
          tableEl.querySelectorAll('.ng-cities').forEach(input => {
            input._prevVal = parseInt(input.value, 10) || 0;
            input.addEventListener('input', (e) => {
              const row = e.target.closest('tr');
              const newCities = parseInt(e.target.value, 10) || 0;
              const oldCities = e.target._prevVal !== undefined ? e.target._prevVal : newCities;
              if (newCities > oldCities && row) {
                const diff = newCities - oldCities;
                const settInput = row.querySelector('.ng-settlements');
                if (settInput) {
                  const curSett = parseInt(settInput.value, 10) || 0;
                  settInput.value = Math.max(0, curSett - diff);
                }
              }
              e.target._prevVal = newCities;
            });
          });
        }

        // Auto-sumar Dev Totales (caballeros + monopolios + invención + carreteras + puntos dev)
        if (!isCyC) {
          tableEl.querySelectorAll('.ng-knights, .ng-monopolies, .ng-inventions, .ng-roadcards, .ng-vpdev').forEach(input => {
            input.addEventListener('input', (e) => {
              const row = e.target.closest('tr');
              if (row) {
                const k = parseInt(row.querySelector('.ng-knights')?.value, 10) || 0;
                const m = parseInt(row.querySelector('.ng-monopolies')?.value, 10) || 0;
                const inv = parseInt(row.querySelector('.ng-inventions')?.value, 10) || 0;
                const r = parseInt(row.querySelector('.ng-roadcards')?.value, 10) || 0;
                const vp = parseInt(row.querySelector('.ng-vpdev')?.value, 10) || 0;
                const devInput = row.querySelector('.ng-devcards');
                if (devInput) devInput.value = k + m + inv + r + vp;
              }
            });
          });
        }

        if (isCyC) {
          ['.ng-merchant', '.ng-imprenta', '.ng-constitucion'].forEach(selector => {
            tableEl.querySelectorAll(selector).forEach(cb => {
              cb.addEventListener('change', (e) => {
                if (e.target.checked) {
                  tableEl.querySelectorAll(selector).forEach(other => {
                    if (other !== e.target) other.checked = false;
                  });
                }
                recalcPoints();
              });
            });
          });
        }

        // Exclusividad para Gran Ruta, Gran Ejército, Capitán de Puerto y Bota Vieja
        ['.ng-longestroad', '.ng-largestarmy', '.ng-portcaptain', '.ng-botavieja'].forEach(selector => {
          tableEl.querySelectorAll(selector).forEach(cb => {
            cb.addEventListener('change', (e) => {
              if (e.target.checked) {
                tableEl.querySelectorAll(selector).forEach(other => {
                  if (other !== e.target) other.checked = false;
                });
              }
              recalcPoints();
            });
          });
        });

        if (!isCyC) {
          tableEl.querySelectorAll('.ng-knights').forEach(input => {
            input.addEventListener('input', () => {
              let maxK = -1;
              const knightVals = ids.map(id => {
                const row = tableEl.querySelector(`[data-player-row="${CSS.escape(String(id))}"]`);
                const v = row ? (parseInt(row.querySelector('.ng-knights')?.value, 10) || 0) : 0;
                if (v > maxK) maxK = v;
                return { id, v };
              });

              if (maxK >= 3) {
                const topPlayers = knightVals.filter(k => k.v === maxK);
                if (topPlayers.length === 1) {
                  ids.forEach(id => {
                    const row = tableEl.querySelector(`[data-player-row="${CSS.escape(String(id))}"]`);
                    if (row) {
                      const cb = row.querySelector('.ng-largestarmy');
                      if (cb && cb.checked !== (id === topPlayers[0].id)) {
                        cb.checked = (id === topPlayers[0].id);
                      }
                    }
                  });
                }
              } else {
                // Si nadie llega a 3 caballeros, se desmarca Gran Ejército
                ids.forEach(id => {
                  const row = tableEl.querySelector(`[data-player-row="${CSS.escape(String(id))}"]`);
                  if (row) {
                    const cb = row.querySelector('.ng-largestarmy');
                    if (cb) cb.checked = false;
                  }
                });
              }
              recalcPoints();
            });
          });
        }

        recalcPoints = () => {
          const currentExp = document.getElementById('ngExpansion').value;
          const currentCyC = (currentExp === 'Ciudades y Caballeros' || currentExp === 'Ciudades y Caballeros + Navegantes');
          const currentNav = (currentExp === 'Navegantes' || currentExp === 'Ciudades y Caballeros + Navegantes');
          const currentEP = (currentExp === 'Exploradores y Piratas');
          const currentBoardId = document.getElementById('ngBoard')?.value;
          const currentIsOceania = (currentBoardId === 'oceania3' || currentBoardId === 'oceania4' || currentBoardId === 'oceania6' || BOARD_TEMPLATES[currentBoardId]?.family === 'oceania');
          const currentForeignVp = getForeignIslandVp(currentBoardId);
          const useEA = document.getElementById('ngOptEntreAmigos')?.checked;
          const targetVp = parseInt(document.getElementById('ngTargetVp')?.value, 10) || 10;

          let maxPts = -1;
          const playerTotals = [];

          ids.forEach(id => {
            const row = tableEl.querySelector(`[data-player-row="${CSS.escape(String(id))}"]`);
            if (!row) return;
            const num = sel => {
              const el = row.querySelector(sel);
              return el ? (parseInt(el.value, 10) || 0) : 0;
            };
            const bool = sel => {
              const el = row.querySelector(sel);
              return el ? el.checked : false;
            };

            let pts = (num('.ng-settlements') * 1) +
              (num('.ng-cities') * 2) +
              (!currentEP && bool('.ng-longestroad') ? 2 : 0) +
              (!currentEP && bool('.ng-portcaptain') ? 2 : 0);

            if (useEA) {
              pts += (num('.ng-entreamigos') * 1);
            }
            if (currentEP) {
              pts += (num('.ng-missionvp') * 1) + (num('.ng-missionbonuses') * 1);
            }
            if (currentCyC) {
              pts += (num('.ng-metropolis') * 4) +
                (num('.ng-campeador') * 1) +
                (bool('.ng-merchant') ? 1 : 0) +
                (bool('.ng-imprenta') ? 1 : 0) +
                (bool('.ng-constitucion') ? 1 : 0);
            }
            if (currentNav && !currentIsOceania && currentForeignVp > 0) {
              pts += (num('.ng-foreign-islands') * currentForeignVp);
            }
            if (!currentCyC && !currentEP) {
              pts += (num('.ng-vpdev') * 1) +
                (bool('.ng-largestarmy') ? 2 : 0);
            }

            const ptsInput = row.querySelector('.ng-points');
            if (ptsInput) ptsInput.value = pts;

            const settInput = row.querySelector('.ng-settlements');
            if (settInput) {
              const pob = num('.ng-settlements');
              const ciu = num('.ng-cities');
              const met = num('.ng-metropolis');
              const built = currentCyC ? (pob + Math.max(0, (ciu + met) - 1)) : (pob + ciu);
              settInput.title = `${pob} poblados en mesa (${built} fundados en total a lo largo de la partida)`;
            }

            const hasBoot = bool('.ng-botavieja');
            const personalTarget = hasBoot ? (targetVp + 1) : targetVp;
            const reached = (pts >= personalTarget);
            row.classList.toggle('target-reached', reached);

            if (ptsInput) {
              const bootNote = hasBoot ? ' · Bota Vieja +1 PV' : '';
              ptsInput.title = reached ? `🎯 Meta alcanzada (${pts}/${personalTarget} PV${bootNote})` : `${pts}/${personalTarget} PV (Meta: ${personalTarget} PV${bootNote})`;
            }

            const pct = personalTarget > 0 ? Math.round((pts / personalTarget) * 100) : 0;
            const pctEl = row.querySelector('.ng-goal-pct');
            if (pctEl) {
              pctEl.textContent = `${pct}%`;
              pctEl.style.color = reached ? '#2e7d32' : (pct >= 80 ? 'var(--brass-dark)' : 'var(--ink)');
              pctEl.title = `${pts} de ${personalTarget} PV necesarios (${pct}%)`;
            }

            if (reached && pts > maxPts) maxPts = pts;
            playerTotals.push({ id, pts, personalTarget, reached, row });
          });

          const winners = playerTotals.filter(p => p.reached && p.pts === maxPts);
          if (winners.length === 1) {
            const anyChecked = [...tableEl.querySelectorAll('.ng-winner')].some(cb => cb.checked);
            if (!anyChecked) {
              const winRow = tableEl.querySelector(`[data-player-row="${CSS.escape(String(winners[0].id))}"]`);
              const winCb = winRow?.querySelector('.ng-winner');
              if (winCb) winCb.checked = true;
            }
          }
        }

        function syncPieceColorUi() {
          const selects = [...tableEl.querySelectorAll('.ng-piececolor')];
          const chosenByRow = selects.map(sel => sel.value);
          selects.forEach((sel, idx) => {
            const myVal = chosenByRow[idx];
            const takenByOthers = new Set(chosenByRow.filter((v, i) => i !== idx && v));
            const available = CATAN_PIECE_COLORS.filter(c => c.id === myVal || !takenByOthers.has(c.id));
            sel.innerHTML = `<option value="">— Sin color —</option>` + available.map(c =>
              `<option value="${c.id}" ${c.id === myVal ? 'selected' : ''}>${c.name}</option>`
            ).join('');
            sel.value = myVal;
            const dot = sel.parentElement?.querySelector('.piece-color-dot');
            const meta = getPieceColorMeta(myVal);
            if (dot) {
              dot.classList.toggle('piece-color-dot--empty', !meta);
              dot.style.background = meta ? meta.hex : '';
            }
            sel.classList.remove('is-dup-color');
            sel.title = 'Color de fichas usado en esta partida (solo muestra colores disponibles)';
          });
        }

        tableEl.addEventListener('change', (ev) => {
          if (ev.target && ev.target.classList && ev.target.classList.contains('ng-piececolor')) {
            syncPieceColorUi();
          }
          recalcPoints();
        });
        tableEl.addEventListener('input', recalcPoints);
        syncPieceColorUi();
        recalcPoints();
      }

      renderStatsTable();

      document.getElementById('btnSaveGame').addEventListener('click', async () => {
        const ids = getSelectedIds();
        if (ids.length === 0) { showInlineMessage('newGameMsg', 'Selecciona al menos un jugador.'); return; }
        const entries = ids.map(id => {
          const row = document.querySelector(`[data-player-row="${CSS.escape(String(id))}"]`);
          const num = sel => {
            const el = row.querySelector(sel);
            return el ? (parseInt(el.value, 10) || 0) : 0;
          };
          const bool = sel => {
            const el = row.querySelector(sel);
            return el ? el.checked : false;
          };
          return {
            playerId: id,
            name: appState.players.find(p => p.id === id).name,
            pieceColor: row.querySelector('.ng-piececolor')?.value || null,
            points: num('.ng-points'),
            settlements: num('.ng-settlements'),
            cities: num('.ng-cities'),
            missionVp: num('.ng-missionvp'),
            missionBonuses: num('.ng-missionbonuses'),
            metropolis: num('.ng-metropolis'),
            campeador: num('.ng-campeador'),
            entreAmigos: num('.ng-entreamigos'),
            botaVieja: bool('.ng-botavieja'),
            merchant: bool('.ng-merchant'),
            imprenta: bool('.ng-imprenta'),
            constitucion: bool('.ng-constitucion'),
            foreignIslands: num('.ng-foreign-islands'),
            devCards: num('.ng-devcards'),
            knights: num('.ng-knights'),
            monopolies: num('.ng-monopolies'),
            inventions: num('.ng-inventions'),
            roadCards: num('.ng-roadcards'),
            vpDev: num('.ng-vpdev'),
            longestRoad: bool('.ng-longestroad'),
            largestArmy: bool('.ng-largestarmy'),
            portCaptain: bool('.ng-portcaptain'),
            winner: bool('.ng-winner')
          };
        });

        // Validar que no haya dos jugadores con el mismo color de ficha en la misma partida
        const seenColors = new Set();
        for (const entry of entries) {
          if (!entry.pieceColor) continue;
          if (seenColors.has(entry.pieceColor)) {
            const meta = getPieceColorMeta(entry.pieceColor);
            showInlineMessage('newGameMsg', `Dos jugadores no pueden usar el mismo color de fichas (${meta ? meta.name : entry.pieceColor}) en la misma partida.`);
            return;
          }
          seenColors.add(entry.pieceColor);
        }

        entries.sort((a, b) => {
          if (b.winner !== a.winner) return (b.winner ? 1 : 0) - (a.winner ? 1 : 0);
          return b.points - a.points;
        });

        const boardId = document.getElementById('ngBoard').value;
        const expansion = document.getElementById('ngExpansion').value;
        const seed = document.getElementById('ngSeed').value.trim() || null;
        const useEA = document.getElementById('ngOptEntreAmigos')?.checked || false;
        const useBV = document.getElementById('ngOptBotaVieja')?.checked || false;
        const usePC = document.getElementById('ngOptPortCaptain')?.checked || false;
        const useFR = document.getElementById('ngOptFriendlyRobber')?.checked || false;
        const useEV = document.getElementById('ngOptEventCards')?.checked || false;
        const useC2 = document.getElementById('ngOptCatanForTwo')?.checked || false;
        const useHC = document.getElementById('ngOptHelpers')?.checked || false;
        const targetVp = parseInt(document.getElementById('ngTargetVp')?.value, 10) || getEffectiveTargetVp(boardId, expansion, useEA, usePC);

        // Instantánea del mapa: se conserva al editar (si no cambió la semilla) o se toma del mapa
        // con el que se pulsó "Registrar partida con este mapa".
        let boardSnapshot = null;
        const isNewGame = !appState.editingGameId;
        if (appState.editingGameId) {
          const prev = appState.games.find(g => g.id === appState.editingGameId);
          if (prev?.boardSnapshot && prev.seed === seed) boardSnapshot = prev.boardSnapshot;
        }
        if (!boardSnapshot && appState.pendingBoardSnapshot && seed &&
          (appState.pendingBoardSnapshot.inputSeed === seed || appState.pendingBoardSnapshot.seed === seed)) {
          boardSnapshot = appState.pendingBoardSnapshot;
        }

        if (appState.editingGameId) {
          const idx = appState.games.findIndex(g => g.id === appState.editingGameId);
          if (idx !== -1) {
            appState.games[idx] = {
              schemaVersion: SCHEMA_VERSION,
              id: appState.editingGameId,
              date: document.getElementById('ngDate').value,
              groupId: document.getElementById('ngGroup').value || null,
              boardId: boardId || null,
              boardLabel: boardId ? BOARD_TEMPLATES[boardId]?.label : null,
              expansion: expansion || 'Catán Estándar',
              entreAmigos: useEA,
              botaVieja: useBV,
              portCaptain: usePC,
              friendlyRobber: useFR,
              eventCards: useEV,
              catanForTwo: useC2,
              helpersOfCatan: useHC,
              seed,
              targetVp,
              boardSnapshot,
              entries
            };
          }
          appState.editingGameId = null;
        } else {
          appState.games.push({
            schemaVersion: SCHEMA_VERSION,
            id: uid(),
            date: document.getElementById('ngDate').value,
            groupId: document.getElementById('ngGroup').value || null,
            boardId: boardId || null,
            boardLabel: boardId ? BOARD_TEMPLATES[boardId]?.label : null,
            expansion: expansion || 'Catán Estándar',
            entreAmigos: useEA,
            botaVieja: useBV,
            portCaptain: usePC,
            friendlyRobber: useFR,
            eventCards: useEV,
            catanForTwo: useC2,
            helpersOfCatan: useHC,
            seed,
            targetVp,
            boardSnapshot,
            entries
          });
        }

        appState.pendingBoardSnapshot = null;
        await saveKey('catan_games', appState.games);
        switchStatsSub('history');

        // Recordatorio de respaldo cada 5 partidas nuevas sin exportar.
        const unsaved = gamesSinceBackup();
        if (isNewGame && unsaved >= 5 && unsaved % 5 === 0) {
          showToast(`💾 Llevas ${unsaved} partidas sin respaldar. Exporta un respaldo en la pestaña 💾 Respaldo.`, 'warn', 9000);
        }
      });
    }

    function renderHistoryView() {
      const el = document.getElementById('sub-history');
      if (appState.games.length === 0) { el.innerHTML = '<div class="empty-state">Todavía no hay partidas registradas.</div>'; return; }
      const sorted = [...appState.games].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
      el.innerHTML = sorted.map(g => `
    <div class="game-card">
      <div class="game-card-head">
        <div class="inline-badges">
          <b>${escapeHtml(g.date || 'Sin fecha')}</b>
          ${g.expansion ? ` <span class="badge good">${escapeHtml(g.expansion)}</span>` : ''}
          ${g.boardLabel ? ` <span class="badge mid">${escapeHtml(g.boardLabel)}</span>` : ''}
          ${g.entreAmigos ? ` <span class="badge badge-green">🤝 Entre amigos</span>` : ''}
          ${g.botaVieja ? ` <span class="badge badge-fish">🐟 Pescadores</span>` : ''}
          ${g.friendlyRobber ? ` <span class="badge badge-green">🤝 Ladrón Amigable</span>` : ''}
          ${g.eventCards ? ` <span class="badge badge-purple">🃏 Eventos</span>` : ''}
          ${g.catanForTwo ? ` <span class="badge badge-amber">👥 Para Dos</span>` : ''}
          ${g.helpersOfCatan ? ` <span class="badge badge-teal">🧑‍🤝‍🧑 Ayudantes</span>` : ''}
          <span class="badge badge-blue" title="Meta de victoria">🎯 ${g.targetVp || 10} PV</span>
          ${g.seed ? ` <span class="badge badge-seed" title="Semilla de mapa">🎲 ${escapeHtml(g.seed)}</span>` : ''}
        </div>
        <div class="inline-actions">
          ${(g.boardSnapshot || (g.seed && g.boardId)) ? `<button class="btn-icon btn-icon-sm" data-view-map="${escapeHtml(g.id)}" title="${g.boardSnapshot ? 'Ver el mapa exacto de esta partida' : 'Regenerar el mapa desde la semilla (aproximado)'}">🗺️</button>` : ''}
          <button class="btn-icon btn-icon-sm" data-edit-game="${escapeHtml(g.id)}" title="Editar partida">✏️</button>
          <button class="btn-icon" data-del-game="${escapeHtml(g.id)}" title="Eliminar">✕</button>
        </div>
      </div>
      <div class="game-card-body">
        ${g.entries.map(e => {
        const isCyC = (g.expansion === 'Ciudades y Caballeros' || g.expansion === 'Ciudades y Caballeros + Navegantes');
        const isEP = (g.expansion === 'Exploradores y Piratas');
        const personalTarget = (g.targetVp || 10) + (e.botaVieja ? 1 : 0);
        const pts = e.points || 0;
        const pct = personalTarget ? Math.round((pts / personalTarget) * 100) : 0;
        const pob = e.settlements || 0;
        const ciu = e.cities || 0;
        const met = e.metropolis || 0;
        const built = isCyC ? (pob + Math.max(0, (ciu + met) - 1)) : (pob + ciu);
        let details = `${pts} PV <span class="stat-sub-pct" title="Meta de victoria: ${personalTarget} PV ${e.botaVieja ? '(con Bota Vieja +1)' : ''} (${pct}%)">(${pct}%)</span> · ${pob} <span class="stat-sub-built" title="${pob} en mesa (${built} construidos en total)">(${built})</span> pob · ${ciu} ${isEP ? 'asent. port.' : 'ciu'}`;
        if (e.missionVp) details += ` · 🧭 ${e.missionVp} PV mis.`;
        if (e.missionBonuses) details += ` · 🏅 ${e.missionBonuses} bono${e.missionBonuses === 1 ? '' : 's'}`;
        if (e.metropolis) details += ` · 🏛️ ${e.metropolis} met.`;
        if (e.campeador) details += ` · 🛡️ ${typeof e.campeador === 'number' ? e.campeador : 1} camp.`;
        if (e.botaVieja) details += ` · 👢 Bota Vieja`;
        if (e.entreAmigos) details += ` · 🤝 ${e.entreAmigos} amigos`;
        if (e.foreignIslands) details += ` · 🏝️ ${e.foreignIslands} islas for.`;
        if (e.merchant) details += ` · 💼 Comerciante`;
        if (e.imprenta) details += ` · 📜 Imprenta`;
        if (e.constitucion) details += ` · 📜 Constitución`;
        if (e.devCards || e.knights || e.monopolies || e.inventions || e.roadCards || e.vpDev) {
          details += ` · ⚔️${e.knights || 0} 💰${e.monopolies || 0} 📜${e.inventions || 0} 🛣️${e.roadCards || 0} 🏛️${e.vpDev || 0} (${e.devCards || 0} dev. tot.)`;
        }
        if (e.longestRoad) details += ` · 🛣️`;
        if (e.largestArmy) details += ` · ⚔️`;
        if (e.portCaptain) details += ` · ⚓`;
        const pcMeta = getPieceColorMeta(e.pieceColor);
        const colorPill = pcMeta
          ? `<span class="history-color-pill" title="Jugó con fichas ${pcMeta.name}"><span class="color-dot" style="background:${pcMeta.hex}"></span>${pcMeta.name}</span>`
          : '';
        return `<div class="game-entry ${e.winner ? 'is-winner' : ''}">
            <span>${e.winner ? '🏆 ' : ''}${escapeHtml(e.name)}${colorPill}</span>
            <span>${details}</span>
          </div>`;
      }).join('')}
      </div>
    </div>`).join('');

      el.querySelectorAll('[data-view-map]').forEach(btn => {
        btn.addEventListener('click', () => {
          const g = appState.games.find(x => x.id === btn.dataset.viewMap);
          if (!g) return;
          const snap = g.boardSnapshot || { templateId: g.boardId, seed: g.seed, opts: null, approx: true };
          restoreBoardSnapshot(snap, g.date || null);
        });
      });

      el.querySelectorAll('[data-edit-game]').forEach(btn => {
        btn.addEventListener('click', () => {
          startEditGame(btn.dataset.editGame);
        });
      });

      el.querySelectorAll('[data-del-game]').forEach(btn => {
        wireConfirmDelete(btn, async () => {
          if (appState.editingGameId === btn.dataset.delGame) appState.editingGameId = null;
          appState.games = appState.games.filter(g => g.id !== btn.dataset.delGame);
          await saveKey('catan_games', appState.games);
          renderHistoryView();
        });
      });
    }

    function filterGamesForStats(games = [], filters = {}) {
      const { groupId = '', expansion = '', dateFrom = '', dateTo = '' } = filters || {};
      return (games || []).filter(g => {
        if (groupId === '__none__' && g.groupId) return false;
        if (groupId && groupId !== '__none__' && g.groupId !== groupId) return false;
        if (expansion && (g.expansion || 'Catán Estándar') !== expansion) return false;
        if (dateFrom && (!g.date || g.date < dateFrom)) return false;
        if (dateTo && (!g.date || g.date > dateTo)) return false;
        return true;
      });
    }

    function computePlayerStats(playerId, gamesSource = null) {
      const games = gamesSource || appState.games;
      const entries = games.flatMap(g => g.entries.filter(e => e.playerId === playerId));
      const gamesPlayed = entries.length;
      const wins = entries.filter(e => e.winner).length;
      const sum = k => entries.reduce((a, e) => a + (e[k] || 0), 0);
      const sumCamp = entries.reduce((a, e) => a + (typeof e.campeador === 'number' ? e.campeador : (e.campeador ? 1 : 0)), 0);

      let totalSettlementsBuilt = 0;
      let sumGoalPct = 0;
      const colorMap = new Map();
      games.forEach(g => {
        const isCyC = (g.expansion === 'Ciudades y Caballeros' || g.expansion === 'Ciudades y Caballeros + Navegantes');
        const baseTargetVp = g.targetVp || 10;
        g.entries.forEach(e => {
          if (e.playerId === playerId) {
            const pob = e.settlements || 0;
            const ciu = e.cities || 0;
            const met = e.metropolis || 0;
            if (isCyC) {
              totalSettlementsBuilt += pob + Math.max(0, (ciu + met) - 1);
            } else {
              totalSettlementsBuilt += pob + ciu;
            }
            const personalTarget = e.botaVieja ? (baseTargetVp + 1) : baseTargetVp;
            if (personalTarget > 0) {
              sumGoalPct += ((e.points || 0) / personalTarget) * 100;
            }
            const cMeta = getPieceColorMeta(e.pieceColor);
            if (cMeta) {
              const cur = colorMap.get(cMeta.id) || { ...cMeta, games: 0, wins: 0 };
              cur.games++;
              if (e.winner) cur.wins++;
              colorMap.set(cMeta.id, cur);
            }
          }
        });
      });

      const colorList = [...colorMap.values()].map(c => ({ ...c, winPct: c.games ? (c.wins / c.games) * 100 : 0 }));
      const favoriteColor = colorList.length
        ? [...colorList].sort((a, b) => (b.games - a.games) || (b.wins - a.wins))[0]
        : null;
      const bestColor = colorList.filter(c => c.wins > 0).length
        ? [...colorList].filter(c => c.wins > 0).sort((a, b) => (b.winPct - a.winPct) || (b.wins - a.wins) || (b.games - a.games))[0]
        : null;

      const goalPct = gamesPlayed ? (sumGoalPct / gamesPlayed) : 0;

      return {
        gamesPlayed, wins, winPct: gamesPlayed ? wins / gamesPlayed * 100 : 0,
        goalPct,
        avgPoints: gamesPlayed ? sum('points') / gamesPlayed : 0,
        favoriteColor,
        bestColor,
        colorBreakdown: colorList,
        totalCities: sum('cities'), totalSettlements: sum('settlements'),
        totalSettlementsBuilt,
        totalMetropolis: sum('metropolis'), totalCampeador: sumCamp,
        totalEntreAmigos: sum('entreAmigos'),
        totalMerchants: entries.filter(e => e.merchant).length,
        totalImprenta: entries.filter(e => e.imprenta).length, totalConstitucion: entries.filter(e => e.constitucion).length,
        totalForeignIslands: sum('foreignIslands'),
        totalDev: sum('devCards'), totalKnights: sum('knights'), totalMonopolies: sum('monopolies'), totalInventions: sum('inventions'), totalRoadCards: sum('roadCards'), totalVpDev: sum('vpDev'),
        longestRoads: entries.filter(e => e.longestRoad).length, largestArmies: entries.filter(e => e.largestArmy).length, portCaptains: entries.filter(e => e.portCaptain).length,
        totalBotaVieja: entries.filter(e => e.botaVieja).length
      };
    }

    function computeColorStats(games = []) {
      const byColor = new Map();
      let taggedEntries = 0;
      let untaggedEntries = 0;
      (games || []).forEach(g => {
        const baseTargetVp = g.targetVp || 10;
        (g.entries || []).forEach(e => {
          const meta = getPieceColorMeta(e.pieceColor);
          if (!meta) {
            untaggedEntries++;
            return;
          }
          taggedEntries++;
          const cur = byColor.get(meta.id) || {
            ...meta,
            gamesPlayed: 0,
            wins: 0,
            sumPoints: 0,
            sumGoalPct: 0,
            byPlayer: new Map()
          };
          cur.gamesPlayed++;
          if (e.winner) cur.wins++;
          cur.sumPoints += (e.points || 0);
          const personalTarget = e.botaVieja ? (baseTargetVp + 1) : baseTargetVp;
          if (personalTarget > 0) cur.sumGoalPct += ((e.points || 0) / personalTarget) * 100;
          const pName = e.name || e.playerName || 'Jugador';
          cur.byPlayer.set(pName, (cur.byPlayer.get(pName) || 0) + 1);
          byColor.set(meta.id, cur);
        });
      });

      const colors = [...byColor.values()].map(c => {
        const topP = [...c.byPlayer.entries()].sort((a, b) => b[1] - a[1])[0];
        return {
          id: c.id,
          name: c.name,
          hex: c.hex,
          gamesPlayed: c.gamesPlayed,
          wins: c.wins,
          winPct: c.gamesPlayed ? (c.wins / c.gamesPlayed) * 100 : 0,
          avgPoints: c.gamesPlayed ? (c.sumPoints / c.gamesPlayed) : 0,
          goalPct: c.gamesPlayed ? (c.sumGoalPct / c.gamesPlayed) : 0,
          topPlayerName: topP ? topP[0] : null,
          topPlayerGames: topP ? topP[1] : 0
        };
      }).sort((a, b) => (b.winPct - a.winPct) || (b.wins - a.wins) || (b.gamesPlayed - a.gamesPlayed));

      return { colors, taggedEntries, untaggedEntries };
    }

    function buildStatsChartsHtml(playerStats, games = []) {
      const active = playerStats.filter(item => item.stats.gamesPlayed > 0);
      if (!active.length || !games.length) return '';

      const totalGames = games.length;
      const byWins = [...active].sort((a, b) => (b.stats.wins - a.stats.wins) || (b.stats.winPct - a.stats.winPct));
      const byWinPct = [...active].sort((a, b) => (b.stats.winPct - a.stats.winPct) || (b.stats.wins - a.stats.wins));
      const byGoal = [...active].sort((a, b) => (b.stats.goalPct - a.stats.goalPct) || (b.stats.avgPoints - a.stats.avgPoints));

      const expCounts = new Map();
      games.forEach(g => {
        const label = g.expansion || 'Catán Estándar';
        expCounts.set(label, (expCounts.get(label) || 0) + 1);
      });
      const topExp = [...expCounts.entries()].sort((a, b) => b[1] - a[1])[0];
      const avgGoalAll = active.reduce((acc, x) => acc + x.stats.goalPct, 0) / active.length;
      const topLeader = byWins[0];

      const kpiHtml = `<div class="stats-kpi-strip">
        <div class="stats-kpi-card"><span class="stats-kpi-label">Partidas</span><b class="stats-kpi-value">${totalGames}</b></div>
        <div class="stats-kpi-card"><span class="stats-kpi-label">Líder en victorias</span><b class="stats-kpi-value">${escapeHtml(topLeader.player.name)} (${topLeader.stats.wins})</b></div>
        <div class="stats-kpi-card"><span class="stats-kpi-label">% Meta promedio</span><b class="stats-kpi-value">${avgGoalAll.toFixed(1)}%</b></div>
        <div class="stats-kpi-card"><span class="stats-kpi-label">Modo favorito</span><b class="stats-kpi-value">${escapeHtml(topExp ? topExp[0] : '—')}</b></div>
      </div>`;

      // 1. Gráfica horizontal: % de victorias
      const barRowH = 28;
      const barPadTop = 10;
      const labelW = 104;
      const trackW = 180;
      const valW = 108;
      const barW = labelW + trackW + valW;
      const buildBarSvg = (rows, getPct, getValText, maxPct = 100, refLinePct = null) => {
        const h = barPadTop + rows.length * barRowH + 8;
        let body = '';
        if (refLinePct !== null && maxPct > 0) {
          const rx = labelW + (refLinePct / maxPct) * trackW;
          body += `<line x1="${rx.toFixed(1)}" y1="${barPadTop - 4}" x2="${rx.toFixed(1)}" y2="${h - 4}" stroke="#8F6A1E" stroke-width="1" stroke-dasharray="3,3" opacity="0.6"/>`;
        }
        rows.forEach((item, idx) => {
          const y = barPadTop + idx * barRowH;
          const pct = Math.max(0, Math.min(maxPct, getPct(item)));
          const fillW = Math.max(pct > 0 ? 4 : 0, (pct / maxPct) * trackW);
          const color = sanitizeColor(item.player.color);
          const shortName = item.player.name.length > 13 ? item.player.name.slice(0, 12) + '…' : item.player.name;
          body += `<text x="${labelW - 8}" y="${y + 15}" text-anchor="end" font-size="11.5" font-weight="600" fill="#2A2620">${escapeHtml(shortName)}</text>`;
          body += `<rect x="${labelW}" y="${y + 4}" width="${trackW}" height="15" rx="4" fill="rgba(42,38,32,0.09)"/>`;
          if (fillW > 0) {
            const strokeAttr = color.toLowerCase() === '#e8dcc0' ? ' stroke="rgba(42,38,32,0.45)" stroke-width="1"' : '';
            body += `<rect x="${labelW}" y="${y + 4}" width="${fillW.toFixed(1)}" height="15" rx="4" fill="${color}" opacity="0.92"${strokeAttr}/>`;
          }
          body += `<text x="${labelW + trackW + 8}" y="${y + 15}" font-size="11" font-weight="700" fill="#2A2620">${escapeHtml(getValText(item))}</text>`;
        });
        return `<svg class="stats-svg-chart" viewBox="0 0 ${barW} ${h}" role="img" aria-label="Gráfica de barras">${body}</svg>`;
      };

      const winChartSvg = buildBarSvg(
        byWinPct,
        x => x.stats.winPct,
        x => `${x.stats.winPct.toFixed(0)}% (${x.stats.wins}/${x.stats.gamesPlayed})`,
        100,
        null
      );

      const maxGoal = Math.max(110, ...byGoal.map(x => Math.ceil(x.stats.goalPct / 10) * 10));
      const goalChartSvg = buildBarSvg(
        byGoal,
        x => x.stats.goalPct,
        x => `${x.stats.goalPct.toFixed(0)}% · ${x.stats.avgPoints.toFixed(1)} PV`,
        maxGoal,
        100
      );

      // 2. Gráfica de tendencia: evolución de % Meta PV por partida (últimas 15 partidas)
      let trendCardHtml = '';
      if (games.length >= 2) {
        const chrono = [...games]
          .sort((a, b) => (a.date || '').localeCompare(b.date || ''))
          .slice(-15);
        const padL = 44, padR = 20, padT = 16, padB = 26;
        const plotW = 740, plotH = 158;
        const svgW = padL + plotW + padR;
        const svgH = padT + plotH + padB;

        const series = active.map(({ player }) => {
          const pts = [];
          chrono.forEach((g, idx) => {
            const entry = g.entries.find(e => e.playerId === player.id);
            if (!entry) return;
            const target = (g.targetVp || 10) + (entry.botaVieja ? 1 : 0);
            const pct = target > 0 ? ((entry.points || 0) / target) * 100 : 0;
            pts.push({ idx, pct, points: entry.points || 0, date: g.date || `#${idx + 1}`, winner: !!entry.winner });
          });
          return { player, pts };
        }).filter(s => s.pts.length > 0);

        const maxY = Math.max(110, ...series.flatMap(s => s.pts.map(p => Math.ceil(p.pct / 10) * 10)));
        const xAt = (idx) => padL + (chrono.length === 1 ? plotW / 2 : (idx / (chrono.length - 1)) * plotW);
        const yAt = (val) => padT + plotH - (Math.max(0, Math.min(maxY, val)) / maxY) * plotH;

        let grid = '';
        [0, 50, 100].forEach(tick => {
          if (tick > maxY) return;
          const y = yAt(tick);
          const isGoal = tick === 100;
          grid += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${padL + plotW}" y2="${y.toFixed(1)}" stroke="${isGoal ? '#8F6A1E' : 'rgba(42,38,32,0.14)'}" stroke-width="${isGoal ? '1.3' : '1'}" ${isGoal ? 'stroke-dasharray="4,3"' : ''}/>`;
          grid += `<text x="${padL - 6}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" font-size="10" fill="${isGoal ? '#8F6A1E' : '#5B5240'}" font-weight="${isGoal ? '700' : '500'}">${tick}%</text>`;
        });

        chrono.forEach((g, idx) => {
          if (chrono.length > 8 && idx !== 0 && idx !== chrono.length - 1 && idx % 2 !== 0) return;
          const x = xAt(idx);
          const lbl = g.date ? g.date.slice(5) : `#${idx + 1}`;
          grid += `<text x="${x.toFixed(1)}" y="${svgH - 6}" text-anchor="middle" font-size="9.5" fill="#5B5240">${escapeHtml(lbl)}</text>`;
        });

        let lines = '';
        series.forEach(({ player, pts }) => {
          const color = sanitizeColor(player.color);
          if (pts.length >= 2) {
            const d = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xAt(p.idx).toFixed(1)},${yAt(p.pct).toFixed(1)}`).join(' ');
            lines += `<path d="${d}" fill="none" stroke="${color}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" opacity="0.9"/>`;
          }
          pts.forEach(p => {
            lines += `<circle cx="${xAt(p.idx).toFixed(1)}" cy="${yAt(p.pct).toFixed(1)}" r="${p.winner ? '4.4' : '3.2'}" fill="${color}" stroke="${p.winner ? '#FFFDF5' : 'none'}" stroke-width="1.4"><title>${escapeHtml(player.name)} (${escapeHtml(p.date)}): ${p.points} PV (${p.pct.toFixed(0)}%)${p.winner ? ' 🏆' : ''}</title></circle>`;
          });
        });

        const legendHtml = series.map(({ player }) =>
          `<span class="stats-chart-legend-item"><span class="color-dot" style="background:${sanitizeColor(player.color)}"></span>${escapeHtml(player.name)}</span>`
        ).join('');

        trendCardHtml = `<div class="stats-chart-card stats-chart-card--wide">
          <div class="stats-chart-title">📈 Evolución de % Meta PV (últimas ${chrono.length} partidas)</div>
          <svg class="stats-svg-chart" viewBox="0 0 ${svgW} ${svgH}" role="img" aria-label="Evolución de porcentaje de meta por partida">${grid}${lines}</svg>
          <div class="stats-chart-legend">${legendHtml}</div>
        </div>`;
      }

      // 3. Estadísticas globales por color de ficha (independiente del jugador)
      const colorStatsData = computeColorStats(games);
      let colorCardsHtml = '';
      if (colorStatsData.colors.length > 0) {
        const cRowsWin = colorStatsData.colors.map(c => ({ player: { name: c.name, color: c.hex }, stats: c }));
        const cRowsUsage = [...colorStatsData.colors]
          .sort((a, b) => (b.gamesPlayed - a.gamesPlayed) || (b.wins - a.wins))
          .map(c => ({ player: { name: c.name, color: c.hex }, stats: c }));
        const maxUses = Math.max(1, ...colorStatsData.colors.map(c => c.gamesPlayed));
        const colorWinSvg = buildBarSvg(
          cRowsWin,
          x => x.stats.winPct,
          x => `${x.stats.winPct.toFixed(0)}% (${x.stats.wins}/${x.stats.gamesPlayed})`,
          100,
          null
        );
        const colorUsageSvg = buildBarSvg(
          cRowsUsage,
          x => x.stats.gamesPlayed,
          x => `${x.stats.gamesPlayed}× · ${x.stats.goalPct.toFixed(0)}% meta`,
          maxUses,
          null
        );
        const untaggedHint = colorStatsData.untaggedEntries > 0
          ? ` · ${colorStatsData.untaggedEntries} sin color`
          : '';
        const topWinnerColor = colorStatsData.colors[0];
        colorCardsHtml = `
        <div class="stats-chart-card">
          <div class="stats-chart-title">🎨 Victorias por Color de Ficha</div>
          <div class="stats-chart-sub">Líder: <b>${escapeHtml(topWinnerColor.name)}</b> (${topWinnerColor.winPct.toFixed(0)}%)${untaggedHint}</div>
          ${colorWinSvg}
        </div>
        <div class="stats-chart-card">
          <div class="stats-chart-title">🎨 Uso y Rendimiento por Color</div>
          <div class="stats-chart-sub">${colorStatsData.colors.map(c => `${escapeHtml(c.name)}: ${escapeHtml(c.topPlayerName || '—')} (${c.topPlayerGames})`).slice(0, 4).join(' · ')}</div>
          ${colorUsageSvg}
        </div>`;
      }

      return `${kpiHtml}<div class="stats-charts-grid">
        <div class="stats-chart-card">
          <div class="stats-chart-title">🏆 Tasa de Victoria</div>
          ${winChartSvg}
        </div>
        <div class="stats-chart-card">
          <div class="stats-chart-title">🎯 Rendimiento Promedio (% Meta · PV)</div>
          ${goalChartSvg}
        </div>
        ${colorCardsHtml}
        ${trendCardHtml}
      </div>`;
    }

    function computePlayerColorMatrix(players = [], games = []) {
      const usedColorIds = new Set();
      const byPlayer = new Map();
      (games || []).forEach(g => {
        (g.entries || []).forEach(e => {
          const meta = getPieceColorMeta(e.pieceColor);
          if (!meta || !e.playerId) return;
          usedColorIds.add(meta.id);
          if (!byPlayer.has(e.playerId)) byPlayer.set(e.playerId, new Map());
          const pMap = byPlayer.get(e.playerId);
          const cell = pMap.get(meta.id) || { games: 0, wins: 0, sumPoints: 0 };
          cell.games++;
          if (e.winner) cell.wins++;
          cell.sumPoints += (e.points || 0);
          pMap.set(meta.id, cell);
        });
      });

      const colors = CATAN_PIECE_COLORS.filter(c => usedColorIds.has(c.id));
      const rows = (players || [])
        .filter(p => byPlayer.has(p.id))
        .map(p => {
          const raw = byPlayer.get(p.id);
          const cells = {};
          colors.forEach(c => {
            const d = raw.get(c.id);
            cells[c.id] = d
              ? { games: d.games, wins: d.wins, winPct: (d.wins / d.games) * 100, avgPoints: d.sumPoints / d.games }
              : null;
          });
          return { player: p, cells };
        });

      return { colors, rows };
    }

    function computeHeadToHead(playerAId, playerBId, games = []) {
      const res = {
        sharedGames: 0,
        aAhead: 0, bAhead: 0, ties: 0,
        aWins: 0, bWins: 0, otherWins: 0,
        aAvgPts: 0, bAvgPts: 0,
        aGoalPct: 0, bGoalPct: 0
      };
      if (!playerAId || !playerBId || playerAId === playerBId) return res;
      let sumAPts = 0, sumBPts = 0, sumAGoal = 0, sumBGoal = 0;
      (games || []).forEach(g => {
        const eA = (g.entries || []).find(e => e.playerId === playerAId);
        const eB = (g.entries || []).find(e => e.playerId === playerBId);
        if (!eA || !eB) return;
        res.sharedGames++;
        const baseVp = g.targetVp || 10;
        const ptsA = eA.points || 0;
        const ptsB = eB.points || 0;
        sumAPts += ptsA;
        sumBPts += ptsB;
        const tgtA = baseVp + (eA.botaVieja ? 1 : 0);
        const tgtB = baseVp + (eB.botaVieja ? 1 : 0);
        if (tgtA > 0) sumAGoal += (ptsA / tgtA) * 100;
        if (tgtB > 0) sumBGoal += (ptsB / tgtB) * 100;

        if (eA.winner) res.aWins++;
        else if (eB.winner) res.bWins++;
        else res.otherWins++;

        if (eA.winner && !eB.winner) res.aAhead++;
        else if (eB.winner && !eA.winner) res.bAhead++;
        else if (ptsA > ptsB) res.aAhead++;
        else if (ptsB > ptsA) res.bAhead++;
        else res.ties++;
      });
      if (res.sharedGames > 0) {
        res.aAvgPts = sumAPts / res.sharedGames;
        res.bAvgPts = sumBPts / res.sharedGames;
        res.aGoalPct = sumAGoal / res.sharedGames;
        res.bGoalPct = sumBGoal / res.sharedGames;
      }
      return res;
    }

    function buildPlayerColorMatrixHtml(players, games) {
      const { colors, rows } = computePlayerColorMatrix(players, games);
      if (!colors.length || !rows.length) return '';

      const headCols = colors.map(c =>
        `<th class="cell-center" title="Fichas ${escapeHtml(c.name)}"><span class="color-dot piece-color-dot" style="background:${c.hex}"></span><span>${escapeHtml(c.name)}</span></th>`
      ).join('');

      const bodyRows = rows.map(({ player, cells }) => {
        const tds = colors.map(c => {
          const d = cells[c.id];
          if (!d) return `<td class="cell-center matrix-cell-empty">—</td>`;
          const strong = d.wins > 0 && d.winPct >= 50 ? ' matrix-cell-strong' : '';
          const tip = `${player.name} con ${c.name}: ${d.wins} vict. en ${d.games} part. (${d.winPct.toFixed(0)}%) · ${d.avgPoints.toFixed(1)} PV prom.`;
          return `<td class="cell-center${strong}" title="${escapeHtml(tip)}"><b>${d.wins}/${d.games}</b><span class="matrix-pct">${d.winPct.toFixed(0)}%</span></td>`;
        }).join('');
        return `<tr><td><span class="color-dot" style="background:${sanitizeColor(player.color)}"></span>${escapeHtml(player.name)}</td>${tds}</tr>`;
      }).join('');

      return `<div class="stats-chart-card">
        <div class="stats-chart-title">🧩 Matriz Jugador × Color</div>
        <div class="stats-chart-sub">Victorias / partidas y % con cada color de ficha</div>
        <div class="matrix-wrap"><table class="data-table matrix-table"><thead><tr><th>Jugador</th>${headCols}</tr></thead><tbody>${bodyRows}</tbody></table></div>
      </div>`;
    }

    function buildHeadToHeadHtml(players, games, h2hState) {
      if (!players || players.length < 2 || !games || !games.length) return '';
      const ids = players.map(p => p.id);
      let aId = ids.includes(h2hState.a) ? h2hState.a : ids[0];
      let bId = (ids.includes(h2hState.b) && h2hState.b !== aId) ? h2hState.b : (ids.find(id => id !== aId) || '');
      h2hState.a = aId;
      h2hState.b = bId;

      const pA = players.find(p => p.id === aId);
      const pB = players.find(p => p.id === bId);
      const h = computeHeadToHead(aId, bId, games);

      const optsFor = (selectedId, excludeId) => players.map(p =>
        `<option value="${escapeHtml(p.id)}" ${p.id === selectedId ? 'selected' : ''} ${p.id === excludeId ? 'disabled' : ''}>${escapeHtml(p.name)}</option>`
      ).join('');

      let bodyHtml = '';
      if (h.sharedGames === 0) {
        bodyHtml = `<div class="h2h-empty"><b>${escapeHtml(pA.name)}</b> y <b>${escapeHtml(pB.name)}</b> aún no han coincidido en partidas con los filtros actuales.</div>`;
      } else {
        const colA = sanitizeColor(pA.color);
        const colB = sanitizeColor(pB.color);
        const total = h.sharedGames;
        const wA = (h.aAhead / total) * 320;
        const wTie = (h.ties / total) * 320;
        const wB = (h.bAhead / total) * 320;
        const barSvg = `<svg class="h2h-bar-svg" viewBox="0 0 320 18" preserveAspectRatio="none" role="img" aria-label="Balance cara a cara">
          <rect x="0" y="2" width="320" height="14" rx="7" fill="rgba(42,38,32,0.12)"/>
          ${wA > 0 ? `<rect x="0" y="2" width="${wA.toFixed(1)}" height="14" rx="4" fill="${colA}"/>` : ''}
          ${wTie > 0 ? `<rect x="${wA.toFixed(1)}" y="2" width="${wTie.toFixed(1)}" height="14" fill="#9A8F7A"/>` : ''}
          ${wB > 0 ? `<rect x="${(wA + wTie).toFixed(1)}" y="2" width="${wB.toFixed(1)}" height="14" rx="4" fill="${colB}"/>` : ''}
        </svg>`;

        bodyHtml = `
          <div class="h2h-headline">
            <span><span class="color-dot" style="background:${colA}"></span><b>${escapeHtml(pA.name)}</b> (${h.aAhead})</span>
            <span class="h2h-vs-count">${h.sharedGames} ${h.sharedGames === 1 ? 'duelo' : 'duelos'}${h.ties ? ` · ${h.ties} emp.` : ''}</span>
            <span>(${h.bAhead}) <b>${escapeHtml(pB.name)}</b><span class="color-dot h2h-dot-right" style="background:${colB}"></span></span>
          </div>
          ${barSvg}
          <div class="h2h-summary-grid">
            <div class="h2h-stat-box"><span>Victorias directas</span><b>${h.aWins} – ${h.bWins}</b>${h.otherWins ? `<small>${h.otherWins} otro jugador</small>` : ''}</div>
            <div class="h2h-stat-box"><span>PV promedio juntos</span><b>${h.aAvgPts.toFixed(1)} – ${h.bAvgPts.toFixed(1)}</b></div>
            <div class="h2h-stat-box"><span>% Meta PV juntos</span><b>${h.aGoalPct.toFixed(0)}% – ${h.bGoalPct.toFixed(0)}%</b></div>
          </div>`;
      }

      return `<div class="stats-chart-card">
        <div class="stats-chart-title">⚔️ Cara a Cara (Head-to-Head)</div>
        <div class="stats-chart-sub">Partidas en las que coincidieron ambos jugadores</div>
        <div class="h2h-pickers">
          <select id="h2hSelectA" aria-label="Jugador A">${optsFor(aId, bId)}</select>
          <span class="h2h-vs">vs</span>
          <select id="h2hSelectB" aria-label="Jugador B">${optsFor(bId, aId)}</select>
        </div>
        ${bodyHtml}
      </div>`;
    }

    function getVisibleStatsColumns(filteredGames = [], filters = {}) {
      const exp = (filters && filters.expansion) || '';
      const exps = new Set((filteredGames || []).map(g => g.expansion || 'Catán Estándar'));
      const isCycExp = e => e === 'Ciudades y Caballeros' || e === 'Ciudades y Caballeros + Navegantes' || e === 'Personalizado';
      const isNavExp = e => e === 'Navegantes' || e === 'Ciudades y Caballeros + Navegantes' || e === 'Personalizado';

      const isEpOnly = exp === 'Exploradores y Piratas' || (filteredGames.length > 0 && [...exps].every(e => e === 'Exploradores y Piratas'));
      const isCycOnly = exp === 'Ciudades y Caballeros' || exp === 'Ciudades y Caballeros + Navegantes'
        || (filteredGames.length > 0 && [...exps].every(e => e === 'Ciudades y Caballeros' || e === 'Ciudades y Caballeros + Navegantes'));

      const showCyC = exp ? isCycExp(exp) : (filteredGames.length === 0 || [...exps].some(isCycExp));
      const showNav = exp ? isNavExp(exp) : (filteredGames.length === 0 || [...exps].some(isNavExp));
      const showDevCards = !isCycOnly && !isEpOnly;
      const showLongestRoad = !isEpOnly;
      const showPortCaptain = !isEpOnly;
      const showBotaVieja = !isEpOnly;

      const cols = [
        { key: 'name', label: 'Jugador', sortable: true, render: (p) => `<td><span class="color-dot" style="background:${sanitizeColor(p.color)}"></span>${escapeHtml(p.name)}</td>` },
        { key: 'favoriteColor', label: '🎨 Color fav.', sortable: false, title: 'Color de ficha más usado por el jugador (pasa el cursor para ver su color talismán)',
          render: (p, s) => {
            const fav = s.favoriteColor;
            const best = s.bestColor;
            const tip = fav
              ? `Más usado: ${fav.name} (${fav.games} partidas, ${fav.wins} vict.)${best ? ` · Talismán: ${best.name} (${best.winPct.toFixed(0)}%, ${best.wins}/${best.games})` : ''}`
              : 'Sin colores registrados aún en partidas';
            return fav
              ? `<td class="fav-color-cell" title="${escapeHtml(tip)}"><span class="color-dot" style="background:${fav.hex}"></span>${escapeHtml(fav.name)} <span class="stat-sub-pct">(${fav.games})</span></td>`
              : `<td class="fav-color-cell" title="${escapeHtml(tip)}">—</td>`;
          }
        },
        { key: 'gamesPlayed', label: 'Partidas', sortable: true, render: (p, s) => `<td>${s.gamesPlayed}</td>` },
        { key: 'wins', label: 'Victorias', sortable: true, render: (p, s) => `<td>${s.wins}</td>` },
        { key: 'winPct', label: '% Vict.', sortable: true, render: (p, s) => `<td>${s.winPct.toFixed(0)}%</td>` },
        { key: 'goalPct', label: '% Meta PV', sortable: true, title: 'Porcentaje promedio de puntos alcanzados respecto a la meta de victoria de cada partida', render: (p, s) => `<td><b>${s.goalPct.toFixed(1)}%</b></td>` },
        { key: 'avgPoints', label: 'Puntos prom.', sortable: true, render: (p, s) => `<td>${s.avgPoints.toFixed(1)}</td>` },
        { key: 'totalCities', label: isEpOnly ? '⚓ Asent. Port.' : 'Ciudades', sortable: true, render: (p, s) => `<td>${s.totalCities}</td>` },
        { key: 'totalSettlements', label: 'Poblados', sortable: true, title: 'Poblados finales en mesa (Total de poblados fundados a lo largo de las partidas)',
          render: (p, s) => `<td>${s.totalSettlements} <span class="stat-sub-built" title="${s.totalSettlements} en mesa (${s.totalSettlementsBuilt} construidos en total)">(${s.totalSettlementsBuilt})</span></td>`
        }
      ];

      if (showCyC) {
        cols.push(
          { key: 'totalMetropolis', label: '🏛️ Metróp.', sortable: true, title: 'Metrópolis', render: (p, s) => `<td>${s.totalMetropolis}</td>` },
          { key: 'totalCampeador', label: '🛡️ Camp.', sortable: true, title: 'Campeador de Catán', render: (p, s) => `<td>${s.totalCampeador}</td>` }
        );
      }
      cols.push({ key: 'totalEntreAmigos', label: '🤝 E. Amigos', sortable: true, title: 'Fichas de Miniexpansión Entre amigos', render: (p, s) => `<td>${s.totalEntreAmigos || 0}</td>` });
      if (showNav) {
        cols.push({ key: 'totalForeignIslands', label: '🏝️ Islas For.', sortable: true, title: 'Islas Foráneas', render: (p, s) => `<td>${s.totalForeignIslands}</td>` });
      }
      if (showCyC) {
        cols.push(
          { key: 'totalMerchants', label: '💼 Com.', sortable: true, title: 'Comerciante', render: (p, s) => `<td>${s.totalMerchants}</td>` },
          { key: 'totalImprenta', label: '📜 Impr.', sortable: true, title: 'Imprenta', render: (p, s) => `<td>${s.totalImprenta}</td>` },
          { key: 'totalConstitucion', label: '📜 Const.', sortable: true, title: 'Constitución', render: (p, s) => `<td>${s.totalConstitucion}</td>` }
        );
      }
      if (showDevCards) {
        cols.push(
          { key: 'totalKnights', label: '⚔️ Caballeros', sortable: true, render: (p, s) => `<td>${s.totalKnights}</td>` },
          { key: 'totalMonopolies', label: '💰 Monopolios', sortable: true, render: (p, s) => `<td>${s.totalMonopolies}</td>` },
          { key: 'totalInventions', label: '📜 Invención', sortable: true, render: (p, s) => `<td>${s.totalInventions}</td>` },
          { key: 'totalRoadCards', label: '🛣️ Carreteras', sortable: true, title: 'Cartas de Carreteras / Construcción de carreteras', render: (p, s) => `<td>${s.totalRoadCards || 0}</td>` },
          { key: 'totalVpDev', label: '🏛️ Puntos Dev', sortable: true, render: (p, s) => `<td>${s.totalVpDev}</td>` },
          { key: 'totalDev', label: 'Dev. Totales', sortable: true, render: (p, s) => `<td>${s.totalDev}</td>` }
        );
      }
      if (showLongestRoad) {
        cols.push({ key: 'longestRoads', label: '🛣️', sortable: true, title: 'Gran Ruta comercial', render: (p, s) => `<td>${s.longestRoads}</td>` });
      }
      if (showDevCards) {
        cols.push({ key: 'largestArmies', label: '⚔️', sortable: true, title: 'Gran Ejército', render: (p, s) => `<td>${s.largestArmies}</td>` });
      }
      if (showPortCaptain) {
        cols.push({ key: 'portCaptains', label: '⚓', sortable: true, title: 'Capitán de Puerto', render: (p, s) => `<td>${s.portCaptains}</td>` });
      }
      if (showBotaVieja) {
        cols.push({ key: 'totalBotaVieja', label: '👢', sortable: true, title: 'Veces que terminó con la Bota Vieja (Pescadores de Catán)', render: (p, s) => `<td>${s.totalBotaVieja || 0}</td>` });
      }
      return cols;
    }

    function renderStatsAggView() {
      const el = document.getElementById('sub-stats');
      if (appState.players.length === 0) { el.innerHTML = '<div class="empty-state">Añade jugadores y registra partidas para ver estadísticas.</div>'; return; }

      const filters = appState.statsFilters || (appState.statsFilters = { groupId: '', expansion: '', dateFrom: '', dateTo: '' });
      const h2hState = appState.statsH2H || (appState.statsH2H = { a: '', b: '' });
      const allGames = appState.games || [];
      const filteredGames = filterGamesForStats(allGames, filters);
      const hasActiveFilters = Boolean(filters.groupId || filters.expansion || filters.dateFrom || filters.dateTo);

      const visibleCols = getVisibleStatsColumns(filteredGames, filters);
      const sortableKeys = new Set(visibleCols.filter(c => c.sortable).map(c => c.key));
      if (!sortableKeys.has(appState.statsSortKey)) {
        appState.statsSortKey = 'gamesPlayed';
        appState.statsSortDir = 'desc';
      }

      const expansionsPresent = [...new Set(allGames.map(g => g.expansion || 'Catán Estándar'))].sort();
      const hasUngrouped = allGames.some(g => !g.groupId);
      const groupOptionsHtml = `<option value="">Todos los grupos</option>`
        + appState.groups.map(g => `<option value="${escapeHtml(g.id)}" ${filters.groupId === g.id ? 'selected' : ''}>${escapeHtml(g.name)}</option>`).join('')
        + (hasUngrouped && appState.groups.length > 0 ? `<option value="__none__" ${filters.groupId === '__none__' ? 'selected' : ''}>(Sin grupo)</option>` : '');
      const expOptionsHtml = `<option value="">Todas las expansiones</option>`
        + expansionsPresent.map(exp => `<option value="${escapeHtml(exp)}" ${filters.expansion === exp ? 'selected' : ''}>${escapeHtml(exp)}</option>`).join('');

      const filterBarHtml = allGames.length > 0 ? `
        <div class="stats-filter-bar" id="statsFilterBar">
          <div class="stats-filter-field">
            <label for="statsFilterGroup">Grupo</label>
            <select id="statsFilterGroup">${groupOptionsHtml}</select>
          </div>
          <div class="stats-filter-field">
            <label for="statsFilterExp">Expansión</label>
            <select id="statsFilterExp">${expOptionsHtml}</select>
          </div>
          <div class="stats-filter-field">
            <label for="statsFilterFrom">Desde</label>
            <input type="date" id="statsFilterFrom" value="${escapeHtml(filters.dateFrom)}">
          </div>
          <div class="stats-filter-field">
            <label for="statsFilterTo">Hasta</label>
            <input type="date" id="statsFilterTo" value="${escapeHtml(filters.dateTo)}">
          </div>
          <div class="stats-filter-meta">
            <span class="stats-filter-count" id="statsFilterCount">Mostrando <b>${filteredGames.length}</b> de ${allGames.length} ${allGames.length === 1 ? 'partida' : 'partidas'}</span>
            ${hasActiveFilters ? `<button type="button" class="edit-banner-cancel" id="btnClearStatsFilters">✕ Limpiar</button>` : ''}
          </div>
        </div>` : '';

      const playerStats = appState.players.map(p => {
        const s = computePlayerStats(p.id, filteredGames);
        return { player: p, stats: s };
      });

      const visiblePlayerStats = hasActiveFilters
        ? playerStats.filter(item => item.stats.gamesPlayed > 0)
        : playerStats;

      visiblePlayerStats.sort((a, b) => {
        let valA, valB;
        if (appState.statsSortKey === 'name') {
          valA = a.player.name.toLowerCase();
          valB = b.player.name.toLowerCase();
          return appState.statsSortDir === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA);
        } else if (appState.statsSortKey === 'totalSettlements') {
          valA = (a.stats.totalSettlementsBuilt * 1000) + a.stats.totalSettlements;
          valB = (b.stats.totalSettlementsBuilt * 1000) + b.stats.totalSettlements;
          return appState.statsSortDir === 'asc' ? valA - valB : valB - valA;
        } else {
          valA = a.stats[appState.statsSortKey] ?? 0;
          valB = b.stats[appState.statsSortKey] ?? 0;
          return appState.statsSortDir === 'asc' ? valA - valB : valB - valA;
        }
      });

      const thSort = (key, label, title = '') => {
        const isActive = appState.statsSortKey === key;
        const arrow = isActive ? (appState.statsSortDir === 'asc' ? ' ▲' : ' ▼') : '';
        const activeClass = isActive ? ' class="sort-th-active"' : '';
        return `<th data-sort-key="${key}" title="${title || 'Haz clic para ordenar'}"${activeClass}>${label}${arrow}</th>`;
      };

      if (allGames.length > 0 && filteredGames.length === 0) {
        el.innerHTML = `${filterBarHtml}<div class="empty-state">No hay partidas que coincidan con los filtros seleccionados.</div>`;
      } else {
        const chartsHtml = buildStatsChartsHtml(visiblePlayerStats, filteredGames);
        const activePlayers = visiblePlayerStats.filter(x => x.stats.gamesPlayed > 0).map(x => x.player);
        const matrixHtml = buildPlayerColorMatrixHtml(activePlayers, filteredGames);
        const h2hHtml = buildHeadToHeadHtml(activePlayers, filteredGames, h2hState);
        const depthGridHtml = (matrixHtml || h2hHtml)
          ? `<div class="stats-depth-grid">${matrixHtml}${h2hHtml}</div>`
          : '';

        const theadCells = visibleCols.map(c =>
          c.sortable ? thSort(c.key, c.label, c.title || '') : `<th${c.title ? ` title="${escapeHtml(c.title)}"` : ''}>${c.label}</th>`
        ).join('');
        const tbodyRows = visiblePlayerStats.map(({ player: p, stats: s }) =>
          `<tr>${visibleCols.map(c => c.render(p, s)).join('')}</tr>`
        ).join('');

        el.innerHTML = `${filterBarHtml}${chartsHtml}${depthGridHtml}<div class="stats-table-wrap"><table class="data-table stats-sortable-table">
    <thead><tr>${theadCells}</tr></thead>
    <tbody>${tbodyRows}</tbody></table></div>`;
      }

      document.getElementById('statsFilterGroup')?.addEventListener('change', (ev) => {
        filters.groupId = ev.target.value;
        renderStatsAggView();
      });
      document.getElementById('statsFilterExp')?.addEventListener('change', (ev) => {
        filters.expansion = ev.target.value;
        renderStatsAggView();
      });
      document.getElementById('statsFilterFrom')?.addEventListener('change', (ev) => {
        filters.dateFrom = ev.target.value;
        renderStatsAggView();
      });
      document.getElementById('statsFilterTo')?.addEventListener('change', (ev) => {
        filters.dateTo = ev.target.value;
        renderStatsAggView();
      });
      document.getElementById('btnClearStatsFilters')?.addEventListener('click', () => {
        filters.groupId = '';
        filters.expansion = '';
        filters.dateFrom = '';
        filters.dateTo = '';
        renderStatsAggView();
      });

      document.getElementById('h2hSelectA')?.addEventListener('change', (ev) => {
        h2hState.a = ev.target.value;
        renderStatsAggView();
      });
      document.getElementById('h2hSelectB')?.addEventListener('change', (ev) => {
        h2hState.b = ev.target.value;
        renderStatsAggView();
      });

      el.querySelectorAll('th[data-sort-key]').forEach(th => {
        th.addEventListener('click', () => {
          const key = th.dataset.sortKey;
          if (appState.statsSortKey === key) {
            appState.statsSortDir = appState.statsSortDir === 'desc' ? 'asc' : 'desc';
          } else {
            appState.statsSortKey = key;
            appState.statsSortDir = (key === 'name') ? 'asc' : 'desc';
          }
          renderStatsAggView();
        });
      });
    }

    function switchStatsSub(sub) {
      document.querySelectorAll('#statsSubnav button').forEach(b => {
        const active = b.dataset.sub === sub;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      ['players', 'groups', 'newgame', 'history', 'stats', 'backup'].forEach(s => {
        document.getElementById('sub-' + s).style.display = s === sub ? '' : 'none';
      });
      if (sub === 'backup') renderBackupView();
      if (sub === 'players') { appState.editingPlayerId = null; renderPlayersView(); }
      if (sub === 'groups') { appState.editingGroupId = null; renderGroupsView(); }
      if (sub === 'newgame') renderNewGameView();
      if (sub === 'history') renderHistoryView();
      if (sub === 'stats') renderStatsAggView();
    }

    function initStatsListeners() {
      document.querySelectorAll('#statsSubnav button').forEach(btn => btn.addEventListener('click', () => {
        if (btn.dataset.sub === 'newgame') appState.editingGameId = null;
        switchStatsSub(btn.dataset.sub);
      }));
    }

    // >>> MODULE: src/main.js
    // ============================================================
    // PUNTO DE ENTRADA Y AUTODIAGNÓSTICO
    // ============================================================

    async function runSelftest() {
      console.log('--- RUNNING SELFTEST ---');
      const results = [];
      const templates = Object.keys(BOARD_TEMPLATES);
      for (const id of templates) {
        let successes = 0;
        let fails = 0;
        let portDeficit = 0;
        let totalTime = 0;
        for (let i = 0; i < 20; i++) {
          const t0 = performance.now();
          try {
            const b = generateBoard(id, { pipBalance: true }, 'TEST-' + i);
            if (b) {
              successes++;
              const expected = Object.values(b.template.ports).reduce((a, c) => a + c, 0);
              const deficit = typeof b.portDeficit === 'number' ? b.portDeficit : Math.max(0, expected - b.ports.length);
              if (deficit > 0) portDeficit++;
            } else fails++;
          } catch (e) {
            fails++;
          }
          totalTime += (performance.now() - t0);
        }
        results.push({ id, successes, fails, port_deficit: portDeficit, avg_ms: (totalTime / 20).toFixed(1) });
      }
      console.table(results);
    }

    function initPwaSupport() {
      if (typeof window === 'undefined' || !window.location) return;
      const proto = window.location.protocol;
      const host = window.location.hostname;
      const isPwaOrigin = proto === 'https:' || host === 'localhost' || host === '127.0.0.1';

      if (isPwaOrigin && typeof navigator !== 'undefined' && navigator.storage && typeof navigator.storage.persist === 'function') {
        navigator.storage.persist().catch(() => {});
      }

      if (isPwaOrigin && typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
        let hadController = Boolean(navigator.serviceWorker.controller);
        navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
        navigator.serviceWorker.addEventListener('controllerchange', () => {
          if (hadController) {
            showToast('✨ Nueva versión lista — recarga para ver los cambios.', 'ok', 5000);
          }
          hadController = true;
        });
      }

      let deferredInstallPrompt = null;
      const installBtn = typeof document !== 'undefined' ? document.getElementById('btnInstallPwa') : null;

      window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredInstallPrompt = e;
        if (installBtn) installBtn.style.display = 'inline-flex';
      });

      if (installBtn) {
        installBtn.addEventListener('click', async () => {
          if (!deferredInstallPrompt) return;
          deferredInstallPrompt.prompt();
          try { await deferredInstallPrompt.userChoice; } catch (_) {}
          deferredInstallPrompt = null;
          installBtn.style.display = 'none';
        });
      }

      window.addEventListener('appinstalled', () => {
        deferredInstallPrompt = null;
        if (installBtn) installBtn.style.display = 'none';
        showToast('📲 App instalada correctamente en tu dispositivo.', 'ok', 3500);
      });
    }

    // ============================================================
    // INICIALIZACIÓN
    // ============================================================
    (async function init() {
      try {
        initPwaSupport();
        if (window.location.search.includes('debug')) { console.table(validateTemplates()); }
        if (window.location.search.includes('selftest')) { await runSelftest(); }
        await loadGeneratorPrefs();
        await loadRecentMaps();
        renderExpansionSeg();
        renderFamilySeg();
        renderPlayerCountSeg();
        renderFishermenSeg();
        renderPortPlacementSeg();
        renderCkModule();
        renderVariantsModule();
        setupInteractiveControls({ onHexClick: handleBoardHexClick });
        initBoardEditor({ onBoardEdited });
        initMapgenListeners({ onSwitchStatsSub: switchStatsSub });
        initStatsListeners();
        const initialHashSeed = getSeedFromUrlHash();
        if (initialHashSeed) {
          applySeedInput(initialHashSeed, { fromUrl: true });
        } else {
          doGenerate();
        }
        window.addEventListener('hashchange', () => {
          const nextHashSeed = getSeedFromUrlHash();
          if (nextHashSeed) applySeedInput(nextHashSeed, { fromUrl: true });
        });
        await loadAllData();
        switchStatsSub('players');
      } catch (err) {
        console.error('INIT ERROR:', err);
      }
    })();
