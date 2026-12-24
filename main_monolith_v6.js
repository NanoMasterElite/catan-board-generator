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

    // >>> MODULE: src/state/appState.js
    // ============================================================
    // ESTADO COMPARTIDO DE LA APLICACIÓN (UI + SESIÓN)
    // ============================================================
    const appState = {
      lang: 'es',
      // Generador de mapas y vista previa SVG
      currentExpansion: 'clasico',
      currentNavTbGroup: 'base',
      currentTbSubGroup: 'base',
      currentCkSubGroup: 'clasico',
      currentFamilyIdx: 0,
      currentPlayerCount: '4',
      currentFishermenMode: 'none',
      currentPortPlacementMode: 'official',
      currentBoard: null,
      viewState: { panX: 0, panY: 0, zoom: 1, rotation: 0, isDragging: false, startX: 0, startY: 0 },
      activeHeatmap: false,
      activePipsOverlay: false,
      activeEditMode: false,
      highContrast: false,
      darkTheme: false,
      shortcutsEnabled: true,
      storagePersisted: null,      // true = concedido por el navegador, false = mejor esfuerzo, null = no comprobado
      wakeLockActive: false,
      buildGuideStep: 0,           // 0 = desactivado, 1 = marco/mar, 2 = terrenos, 3 = fichas/ladrón, 4 = puertos/caladeros
      buildGuideRow: null,         // null = todas las filas, 0..N-1 = fila resaltada en pasos 2–3
      selectedHexId: null,
      focusedHexId: null,
      swapHexId: null,
      highlightedTerrain: null,
      highlightedNumber: null,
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
      pendingRematch: null,        // configuración precargada al pulsar "Revancha" en Historial
      pendingTabletopPlayers: null,// jugadores elegidos en Asistente de Mesa al registrar partida
      newGameDraft: null,          // borrador preservado ante cambio de idioma o sincronización entre pestañas
      newGameQuickMode: false,     // true = captura rápida (oculta desglose opcional de desarrollo)
      lastStatsSub: null,          // recuerda la última subpestaña visitada en Jugadores y Partidas
      statsSortKey: 'gamesPlayed',
      statsSortDir: 'desc',
      statsFilters: { groupId: '', expansion: '', dateFrom: '', dateTo: '' },
      historyFilters: { groupId: '', expansion: '', query: '' },
      statsH2H: { a: '', b: '' }
    };

    // >>> MODULE: src/i18n/i18n.js
    // ============================================================
    // INTERNACIONALIZACIÓN (i18n: ES / EN · 0 dependencias)
    // ============================================================

    const SUPPORTED_LANGS = ['es', 'en'];

    const TERRAIN_EN = {
      wood: 'Forest',
      brick: 'Hills',
      sheep: 'Pasture',
      wheat: 'Fields',
      ore: 'Mountains',
      desert: 'Desert',
      gold: 'Gold River',
      castle: 'Castle',
      lake: 'Lake',
      lake2: 'Lake (4/10)',
      swamp: 'Swamp',
      oasis: 'Oasis',
      quarry: 'Marble Quarry',
      glassworks: 'Glassworks',
      fog: 'Fog Island',
      fogParrot: 'Parrot Region',
      fogGoose: 'Goose Region',
      council: 'Council of Catan',
      water: 'Sea'
    };

    const COLOR_EN = {
      red: 'Red',
      blue: 'Blue',
      white: 'White',
      orange: 'Orange',
      green: 'Green',
      brown: 'Brown',
      purple: 'Purple',
      black: 'Black'
    };

    const EXPANSION_NAME_EN = {
      'Catán Estándar': 'Catan Base',
      'Navegantes': 'Seafarers',
      'Mercaderes y Bárbaros': 'Traders & Barbarians',
      'Ciudades y Caballeros': 'Cities & Knights',
      'Ciudades y Caballeros + Navegantes': 'Cities & Knights + Seafarers',
      'Ciudades y Caballeros + Mercaderes y Bárbaros': 'Cities & Knights + Traders & Barbarians',
      'Navegantes + Mercaderes y Bárbaros': 'Seafarers + Traders & Barbarians',
      'Exploradores y Piratas': 'Explorers & Pirates',
      'Personalizado': 'Custom'
    };

    const EXPANSION_TAB_EN = {
      clasico: { label: '🏠 Catan Base', desc: 'Original base game' },
      navegantes: { label: '⛵ Seafarers', desc: 'Scenarios 1–9 (+ T&B combos)' },
      ciudades: { label: '⚔️ Cities & Knights', desc: 'Base + Seafarers + T&B' },
      barbaros: { label: '🏰 Traders & Barbarians', desc: '5 Scenarios (+ combos)' },
      exploradores: { label: '🧭 Explorers & Pirates', desc: '5 Exploration scenarios (2–6p)' }
    };

    const FAMILY_EN = {
      clasico: { label: 'Catan Base', sublabel: 'The original' },
      rumbo: { label: '1. Heading for New Shores', sublabel: 'Seafarers' },
      islas: { label: '2. The Islands', sublabel: 'Seafarers' },
      oceania: { label: '3. The Fog Islands', sublabel: 'Seafarers' },
      desierto: { label: '4. Through the Desert', sublabel: 'Seafarers' },
      pueblo: { label: '5. The Forgotten Tribe', sublabel: 'Seafarers' },
      telas: { label: '6. Cloth for Catan', sublabel: 'Seafarers' },
      piratas: { label: '7. The Pirate Islands', sublabel: 'Seafarers' },
      maravillas: { label: '8. The Wonders of Catan', sublabel: 'Seafarers' },
      nuevomundo: { label: '9. New World', sublabel: 'Seafarers · freeform' },
      pescadores: { label: '1. Fishing on Catan', sublabel: 'T&B · Lake & Fisheries' },
      rios: { label: '2. The Rivers of Catan', sublabel: 'T&B · Swamps & Gold' },
      caravanas: { label: '3. Merchant Trains', sublabel: 'T&B · Oasis & Camels' },
      ataquebarbaros: { label: '4. Barbarian Attack', sublabel: 'T&B · Castle & Invasion' },
      mercaderes: { label: '5. Traders & Barbarians', sublabel: 'T&B · Wagons & Destinations' },
      ep_landho: { label: '1. Land Ho!', sublabel: 'E&P · Intro (2–4p)' },
      ep_lairs: { label: '2. Pirate Lairs', sublabel: 'E&P · Gold & Lairs' },
      ep_fish: { label: '3. Fish for Catan', sublabel: 'E&P · Fish Shoals & Council' },
      ep_spices: { label: '4. Spices for Catan', sublabel: 'E&P · Villages & Spices' },
      ep_full: { label: '5. Explorers & Pirates', sublabel: 'E&P · Full campaign' },
      nav_rios_rumbo: { label: '1. Heading for New Shores', sublabel: 'Rivers · 14 VP' },
      nav_rios_oceania: { label: '3. The Fog Islands', sublabel: 'Rivers · 12 VP' },
      nav_rios_desierto: { label: '4. Through the Desert', sublabel: 'Rivers · 2 variants · 14 VP' },
      nav_rios_pueblo: { label: '5. The Forgotten Tribe', sublabel: 'Rivers · 13 VP' },
      nav_rios_nuevomundo: { label: '9. New World', sublabel: 'Rivers · freeform · 12 VP' },
      nav_caravanas_rumbo: { label: '1. Heading for New Shores', sublabel: 'Merchant Trains · 16 VP' },
      nav_caravanas_islas: { label: '2. The Four Islands', sublabel: 'Merchant Trains · Central Oasis · 15 VP' },
      nav_caravanas_desierto: { label: '4. Through the Desert', sublabel: 'Merchant Trains · 16 VP' },
      nav_caravanas_pueblo: { label: '5. The Forgotten Tribe', sublabel: 'Merchant Trains · 15 VP' },
      nav_caravanas_nuevomundo: { label: '9. New World', sublabel: 'Merchant Trains · freeform · 14 VP' },
      nav_barbaros_rumbo: { label: '1. Heading for New Shores', sublabel: 'Barbarian Attack · 14 VP' },
      nav_barbaros_desierto: { label: '4. Through the Desert', sublabel: 'Barbarian Attack · 14 VP' },
      nav_barbaros_pueblo: { label: '5. The Forgotten Tribe', sublabel: 'Barbarian Attack · 13 VP' },
      nav_barbaros_piratas: { label: '7. The Pirate Islands', sublabel: 'Barbarian Attack · 12 VP' },
      nav_barbaros_maravillas: { label: '8. The Wonders of Catan', sublabel: 'Barbarian Attack · 12 VP' },
      nav_mb_rumbo: { label: '1. Heading for New Shores', sublabel: 'T&B · 17 VP' },
      nav_mb_desierto: { label: '4. Through the Desert', sublabel: 'T&B · 17 VP' },
      tb_rios_caravanas: { label: 'Rivers + Merchant Trains', sublabel: 'T&B · 12 VP' },
      tb_rios_barbaros: { label: 'Rivers + Barbarian Attack', sublabel: 'T&B · 12 VP' },
      tb_rios_mercaderes: { label: 'Rivers + Traders', sublabel: 'T&B · 13 VP' },
      tb_caravanas_barbaros: { label: 'Trains + Barbarian Attack', sublabel: 'T&B · 12 VP' },
      tb_caravanas_mercaderes: { label: 'Trains + Traders', sublabel: 'T&B · 15 VP' },
      tb_barbaros_mercaderes: { label: 'Barbarian Attack + Traders', sublabel: 'T&B · 14 VP' }
    };

    const TEMPLATE_LABEL_EN = {
      base: 'Catan Base (3–4 players)',
      extension56: '5–6 Player Extension',
      rumboNuevasOrillas3: '1. Heading for New Shores (3 players)',
      rumboNuevasOrillas4: '1. Heading for New Shores (4 players)',
      rumboNuevasOrillas6: '1. Heading for New Shores (5–6 players)',
      tresIslas: '2. The Four Islands (3 players)',
      cuatroIslas: '2. The Four Islands (4 players)',
      seisIslas: '2. The Six Islands (5–6 players)',
      oceania3: '3. The Fog Islands (3 players)',
      oceania4: '3. The Fog Islands (4 players)',
      oceania6: '3. The Fog Islands (5–6 players)',
      desierto3: '4. Through the Desert (3 players)',
      desierto4: '4. Through the Desert (4 players)',
      desierto6: '4. Through the Desert (5–6 players)',
      puebloPerdido4: '5. The Forgotten Tribe (3–4 players)',
      puebloPerdido6: '5. The Forgotten Tribe (5–6 players)',
      telasCatan4: '6. Cloth for Catan (3–4 players)',
      telasCatan6: '6. Cloth for Catan (5–6 players)',
      islasPiratas4: '7. The Pirate Islands (3–4 players)',
      islasPiratas6: '7. The Pirate Islands (5–6 players)',
      maravillas4: '8. The Wonders of Catan (3–4 players)',
      maravillas6: '8. The Wonders of Catan (5–6 players)',
      unNuevoMundo4: '9. New World (3–4 players)',
      unNuevoMundo6: '9. New World (5–6 players)',
      pescadores4: '1. Fishing on Catan (3–4 players)',
      pescadores6: '1. Fishing on Catan (5–6 players)',
      riosCatan4: '2. The Rivers of Catan (3–4 players)',
      riosCatan6: '2. The Rivers of Catan (5–6 players)',
      caravanas4: '3. Merchant Trains (3–4 players)',
      caravanas6: '3. Merchant Trains (5–6 players)',
      ataqueBarbaros4: '4. Barbarian Attack (3–4 players)',
      ataqueBarbaros6: '4. Barbarian Attack (5–6 players)',
      mercaderesBarbaros4: '5. Traders & Barbarians (3–4 players)',
      mercaderesBarbaros6: '5. Traders & Barbarians (5–6 players)',
      epLandHo4: '1. Land Ho! (2–4 players)',
      epPirateLairs4: '2. Pirate Lairs (2–4 players)',
      epPirateLairs6: '2. Pirate Lairs (5–6 players)',
      epFish4: '3. Fish for Catan (2–4 players)',
      epFish6: '3. Fish for Catan (5–6 players)',
      epSpices4: '4. Spices for Catan (2–4 players)',
      epSpices6: '4. Spices for Catan (5–6 players)',
      epFull4: '5. Explorers & Pirates (2–4 players)',
      epFull6: '5. Explorers & Pirates (5–6 players)',
      riosRumbo3: 'Rivers + 1. Heading for New Shores (3 players)',
      riosRumbo4: 'Rivers + 1. Heading for New Shores (4 players)',
      riosOceania3: 'Rivers + 3. The Fog Islands (3 players)',
      riosOceania4: 'Rivers + 3. The Fog Islands (4 players)',
      riosDesierto3: 'Rivers + 4. Through the Desert (3 players)',
      riosDesierto4: 'Rivers + 4. Through the Desert (4 players)',
      riosPueblo4: 'Rivers + 5. The Forgotten Tribe (3–4 players)',
      riosNuevoMundo4: 'Rivers + 9. New World (3–4 players)',
      caravanasRumbo3: 'Merchant Trains + 1. Heading for New Shores (3 players)',
      caravanasRumbo4: 'Merchant Trains + 1. Heading for New Shores (4 players)',
      caravanasIslas3: 'Merchant Trains + 2. The Four Islands (3 players)',
      caravanasIslas4: 'Merchant Trains + 2. The Four Islands (4 players)',
      caravanasDesierto3: 'Merchant Trains + 4. Through the Desert (3 players)',
      caravanasDesierto4: 'Merchant Trains + 4. Through the Desert (4 players)',
      caravanasPueblo4: 'Merchant Trains + 5. The Forgotten Tribe (3–4 players)',
      caravanasNuevoMundo4: 'Merchant Trains + 9. New World (3–4 players)',
      barbarosRumbo3: 'Barbarian Attack + 1. Heading for New Shores (3 players)',
      barbarosRumbo4: 'Barbarian Attack + 1. Heading for New Shores (4 players)',
      barbarosDesierto3: 'Barbarian Attack + 4. Through the Desert (3 players)',
      barbarosDesierto4: 'Barbarian Attack + 4. Through the Desert (4 players)',
      barbarosPueblo4: 'Barbarian Attack + 5. The Forgotten Tribe (3–4 players)',
      barbarosPiratas4: 'Barbarian Attack + 7. The Pirate Islands (3–4 players)',
      barbarosMaravillas4: 'Barbarian Attack + 8. The Wonders of Catan (3–4 players)',
      mbRumbo3: 'Traders & Barbarians + 1. Heading for New Shores (3 players)',
      mbRumbo4: 'Traders & Barbarians + 1. Heading for New Shores (4 players)',
      mbDesierto3: 'Traders & Barbarians + 4. Through the Desert (3 players)',
      mbDesierto4: 'Traders & Barbarians + 4. Through the Desert (4 players)',
      riosCaravanas4: 'Rivers + Merchant Trains (3–4 players)',
      riosBarbaros4: 'Rivers + Barbarian Attack (3–4 players)',
      riosMercaderes4: 'Rivers + Traders & Barbarians (3–4 players)',
      caravanasBarbaros4: 'Merchant Trains + Barbarian Attack (3–4 players)',
      caravanasMercaderes4: 'Merchant Trains + Traders & Barbarians (3–4 players)',
      barbarosMercaderes4: 'Barbarian Attack + Traders & Barbarians (3–4 players)'
    };

    const TEMPLATE_NOTE_EN = {
      rumboNuevasOrillas3: 'Official 6th ed. 35-hex frame (14 main island, 8 outer islets, 13 sea). Pirate starts on the east frame. Goal: 14 VP (+2 VP per foreign island).',
      rumboNuevasOrillas4: 'Official 6th ed. 42-hex frame (19 main island, 9 outer islets, 14 sea). Pirate starts on the east frame. Goal: 14 VP (+2 VP per foreign island).',
      rumboNuevasOrillas6: 'Official 6th ed. 56-hex frame (30 main island, 10 outer islets, 16 sea). Pirate starts on the east frame. Goal: 14 VP (+2 VP per foreign island).',
      tresIslas: 'Official 6th ed. 35-hex frame (20 land across 4 islands, 15 sea). Pirate starts on south frame. Goal: 13 VP (+2 VP per foreign island). Robber starts on 12.',
      cuatroIslas: 'Official 6th ed. 35-hex frame (23 land across 4 islands, 12 sea). Pirate starts on south frame. Goal: 13 VP (+2 VP per foreign island). Robber starts on 12.',
      seisIslas: 'Official 6th ed. 56-hex frame (32 land across 6 islands, 24 sea). Pirate starts on south frame. Goal: 13 VP (+2 VP per foreign island). Robber starts on 12.',
      oceania3: 'Official 6th ed. 42-hex frame (14 land, 12 fog, 16 sea). Pirate starts on SE frame. Goal: 12 VP. Reaching fog reveals 1 face-down hex + number token + 1 free resource. Robber starts on 12.',
      oceania4: 'Official 6th ed. 42-hex frame (17 land, 12 fog, 13 sea). Pirate starts on SE frame. Goal: 12 VP. Reaching fog reveals 1 face-down hex + number token + 1 free resource. Robber starts on 12.',
      oceania6: 'Official 6th ed. 56-hex frame (24 land, 18 fog, 14 sea). Pirate starts on SE frame. Goal: 12 VP. Reaching fog reveals 1 face-down hex + number token + 1 free resource. Robber starts on 12.',
      desierto3: 'Official 6th ed. 35-hex frame (14 main island, 3 deserts, 8 outer/strip hexes). Goal: 14 VP (+2 VP per foreign island / beyond the desert).',
      desierto4: 'Official 6th ed. 42-hex frame (17 main island, 3 deserts, 10 outer/strip hexes). Goal: 14 VP (+2 VP per foreign island / beyond the desert).',
      desierto6: 'Official 6th ed. 63-hex frame (21 main island, 5-desert belt, 17 outer/strip hexes with variable shapes, 20 sea). Pirate starts on the south frame. Goal: 14 VP (+2 VP per foreign island / beyond the desert).',
      puebloPerdido4: 'Official 6th ed. 49-hex frame (18 main island, 12 unnumbered tribe islets, 19 sea). Goal: 13 VP. Discover Catan chits, development cards, and tribe harbors.',
      puebloPerdido6: 'Official 6th ed. 63-hex frame (29 main island, 12 unnumbered tribe islets, 22 sea). Goal: 13 VP. Discover Catan chits, development cards, and tribe harbors.',
      telasCatan4: 'Official 6th ed. 42-hex frame (20 across 2 large islands, 4 central islets, 2 deserts with cloth villages). Goal: 14 VP. Every 2 cloth = 1 VP.',
      telasCatan6: 'Official 6th ed. 56-hex frame (26 across 2 large islands, 6 central islets, 2 deserts with cloth villages). Goal: 14 VP. Every 2 cloth = 1 VP.',
      islasPiratas4: 'Official 6th ed. 49-hex frame (17 east home island, 7 numbered pirate island hexes + 3 pirate fortresses). Capture your fortress with warships to win (10 VP).',
      islasPiratas6: 'Official 6th ed. 63-hex frame (24 east home island, 8 west pirate hexes + 5–6 pirate fortresses). Capture your fortress with warships to win (10 VP).',
      maravillas4: 'Official 6th ed. 49-hex frame (21 main island, 6 islets, 3 deserts). Goal: 10 VP or complete a 4-stage Wonder of Catan.',
      maravillas6: 'Official 6th ed. 63-hex frame (31 main island, 4 islets, 4 deserts). Goal: 10 VP or complete a 4-stage Wonder of Catan.',
      unNuevoMundo4: 'Official 6th ed. 42-hex freeform frame (23 land, 19 sea, no desert). All terrain hexes, numbers, and ports are randomized freely. Goal: 12 VP.',
      unNuevoMundo6: 'Official 6th ed. 63-hex freeform frame (35 resource, 4 gold rivers, 3 deserts, 21 sea). Freeform archipelago with randomized ports. Goal: 12 VP.',
      pescadores4: 'Variable setup: the Lake (2, 3, 11, 12) replaces the desert and 6 coastal fisheries occupy V-notches. Old Boot adds +1 VP needed to win. Robber starts off-board.',
      pescadores6: 'Two interior Lakes (first: 2, 3, 11, 12; second: 4, 10) + 8 coastal fisheries in V-notches. Old Boot adds +1 VP needed to win. Robber starts off-board.',
      riosCatan4: '2 fixed river tiles (4-hex & 3-hex) ending in Swamps. Build bridges/settlements along rivers for gold coins. Wealthiest Settler (+1 VP) / Poor Settler (-2 VP).',
      riosCatan6: '3 fixed river tiles (4-hex, 3-hex, 3-hex) with 2 Swamps and 0 deserts. Build along rivers for gold coins. Wealthiest Settler (+1 VP) / Poor Settler (-2 VP).',
      caravanas4: 'Oasis centered at hex 9. Robber starts off-board. Every settlement/city triggers a wool/grain auction to extend up to 3 camel caravans (+2 VP per bordered settlement).',
      caravanas6: 'Two symmetric interior Oases (hexes 8 & 21) with up to 6 camel caravan routes. Robber starts off-board.',
      ataqueBarbaros4: 'Fixed Castle (SW) and Desert (NE) with coastal and interior zones. Defend coastal hexes with knights against barbarian landings. Goal: 12 VP.',
      ataqueBarbaros6: 'Two fixed Castles (W & E) and two coastal Deserts. Defend coastal hexes with knights against barbarian landings. Goal: 12 VP.',
      mercaderesBarbaros4: '3 destination hexes in an equilateral triangle (Quarry NE, Castle W, Glassworks SE) with 0 deserts. Deliver commodities with wagons. Goal: 13 VP.',
      mercaderesBarbaros6: 'Expanded 37-hex board (+2 frame pieces): 1 central Castle, 3 Quarries, and 3 Glassworks. Deliver commodities with wagons. Goal: 13 VP.',
      epLandHo4: '6th ed. intro scenario (51 hexes: 15 starting island + 8 Parrot + 8 Goose + 19 sea + 1 east frame). Goal: 8 VP. Explore unknown islands and settle harbors.',
      epPirateLairs4: '6th ed. 58-hex frame (15 starting island + 11 Parrot + 11 Goose + 20 sea). Goal: 12 VP. Capture pirate lairs with crews for gold & VP on the Pirate Lairs track.',
      epPirateLairs6: '6th ed. 5–6p 79-hex frame (22 starting island + 14 Parrot + 14 Goose + 28 sea). Goal: 12 VP. Pirate Lairs mission track.',
      epFish4: '6th ed. 58-hex frame (15 starting island + Council of Catan + 11 Parrot + 11 Goose). Goal: 15 VP. Pirate Lairs + Fish for Catan mission tracks.',
      epFish6: '6th ed. 5–6p 88-hex frame (22 starting island + Council of Catan + 16 Parrot + 16 Goose). Goal: 15 VP. Pirate Lairs + Fish for Catan mission tracks.',
      epSpices4: '6th ed. 65-hex frame (15 starting island + Council of Catan + 13 Parrot + 13 Goose). Goal: 15 VP. Pirate Lairs + Spices for Catan mission tracks.',
      epSpices6: '6th ed. 5–6p 88-hex frame (22 starting island + Council of Catan + 16 Parrot + 16 Goose). Goal: 15 VP. Pirate Lairs + Spices for Catan mission tracks.',
      epFull4: '6th ed. full campaign 72-hex frame (15 starting island + Council of Catan + 16 Parrot + 16 Goose). Goal: 17 VP. All 3 mission tracks active.',
      epFull6: '6th ed. 5–6p full campaign 97-hex frame (22 starting island + Council of Catan + 18 Parrot + 18 Goose). Goal: 17 VP. All 3 mission tracks active.',
      riosRumbo3: '2 river tiles on the main island with coastal swamps. Stacked 2/12 on main island. Gold hexes yield resource cards instead of gold coins. Goal: 14 VP.',
      riosRumbo4: '2 river tiles on the 19-hex main island (no desert). Stacked 2/12 on main island; robber starts on a swamp. Gold yields resource cards. Goal: 14 VP.',
      riosOceania3: '3-hex river on NE island, 4-hex river on SW island. 12 face-up hexes with two dual tokens (3/12 & 2/11). Fog zone intact. Goal: 12 VP.',
      riosOceania4: '4-hex river on NE island, 3-hex river on SW island. 15 face-up hexes with 2/12 dual token; robber on swamp. Fog zone intact. Goal: 12 VP.',
      riosDesierto3: '2 official variants: Variant #1 (river cuts desert belt · 2 deserts, no dual token) and Variant #2 (3 deserts intact · stacked 2/12). Goal: 14 VP.',
      riosDesierto4: '2 official variants: Variant #1 (2 deserts, no dual token) and Variant #2 (3 deserts intact · stacked 2/12). Goal: 14 VP.',
      riosPueblo4: '2 non-adjacent river tiles draining to sea on main island; 2 and 12 stacked (2/11 & 11/12). Robber starts on desert/swamp. Goal: 13 VP.',
      riosNuevoMundo4: 'Freeform archipelago with 2 non-adjacent river tiles draining to frame/sea. All 23 number tokens kept without stacking. Goal: 12 VP.',
      caravanasRumbo3: 'Oasis centered on main island; stacked 2/12 on the outer islet. Robber starts off-board. Caravans do not cross sea. Goal (+2 VP): 16 VP.',
      caravanasRumbo4: 'Oasis replaces the main island desert. Robber starts off-board. Caravans do not cross sea. Goal (+2 VP): 16 VP.',
      caravanasIslas3: 'Oasis occupies the central sea hex between all 4 islands. Pirate removed; robber starts off-board. Goal (+2 VP): 15 VP.',
      caravanasIslas4: 'Oasis occupies the central sea hex between all 4 islands. Pirate removed; robber starts off-board. Goal (+2 VP): 15 VP.',
      caravanasDesierto3: 'Oasis replaces 1 field on main island; 2 stacked onto 12 (2/12 on islet). Robber starts off-board. Goal (+2 VP): 16 VP.',
      caravanasDesierto4: 'Oasis replaces 1 hill on main island; 11 stacked onto 2 (2/11 on islet). Robber starts off-board. Goal (+2 VP): 16 VP.',
      caravanasPueblo4: 'Oasis replaces 1 field on main island with stacked 2/12. Robber starts ON the Oasis. Goal (+2 VP): 15 VP.',
      caravanasNuevoMundo4: 'Freeform archipelago with Oasis in the center instead of 1 sea hex. Robber starts off-board. Goal (+2 VP): 14 VP.',
      barbarosRumbo3: 'Fixed Castle (SW); 9 coastal main hexes with unique landing numbers (incl. 2/12) + 4 interior (4, 5, 9, 10). No robber or pirate. Goal: 14 VP.',
      barbarosRumbo4: 'Main island uses Barbarian Attack layout (NE Castle, opposite Desert, unique coastal 2–12). No robber or pirate. Goal: 14 VP.',
      barbarosDesierto3: 'Fixed Castle on west bay; 9 unique coastal hexes (2–11) + 4 interior + 3 deserts. No robber or pirate. Goal: 14 VP.',
      barbarosDesierto4: 'Fixed Castle on north coast of main island; 11 coastal + 5 interior + 3 deserts. No robber or pirate. Goal: 14 VP.',
      barbarosPueblo4: 'No Castle hex: 14 coastal hexes include two 2s and two 12s (starting with 4 barbarians) + 4 interior hexes. No robber or pirate. Goal: 13 VP.',
      barbarosPiratas4: 'Uses Barbarian Attack dev cards with no barbarians or Castle; all starting pieces are settlements. 16 east hexes w/ 2/12; pirate patrols. Goal: 12 VP + fortress.',
      barbarosMaravillas4: 'Fixed Castle (north); 20 main hexes w/ 2/12. All 3 deserts start conquered holding 12 barbarians each. No robber or pirate. Goal: 12 VP or Wonder.',
      mbRumbo3: 'Quarry, Glassworks, Castle & 1 desert on main island (10 numbered) + 8 islets w/ 2/12. Wagons cross sea edges. No robber, pirate or Longest Road. Goal (+3 VP): 17 VP.',
      mbRumbo4: 'Quarry, Glassworks & Castle on main island (16 numbered, no 2/12) + 9 islets w/ 2/12. No robber, pirate or Longest Road. Goal (+3 VP): 17 VP.',
      mbDesierto3: 'Quarry, Glassworks & Castle triangle on main island (11 numbered) + 3 deserts + 8 islets. No robber, pirate or Longest Road. Goal (+3 VP): 17 VP.',
      mbDesierto4: 'Quarry, Glassworks & Castle triangle on main island (14 numbered) + 3 deserts + 10 islets. No robber, pirate or Longest Road. Goal (+3 VP): 17 VP.',
      riosCaravanas4: '2 fixed river tiles + Oasis at center (hex 9). 2 stacked on a 3 (2/3) and 12 on the other 3 (3/12). Wagons cross bridge sites with or without a bridge. Goal: 12 VP.',
      riosBarbaros4: 'Fixed Castle (SW) + 2 river tiles with coastal swamps (0 deserts). 9 coastal hexes with stacked 2/12 (both roll a barbarian & produce). Poor Settler has no -VP; no robber/Largest Army. Goal: 12 VP.',
      riosMercaderes4: '3 commodity hexes + 2 dynamic non-adjacent river tiles (swamps do not need to touch frame). Commodity hexes receive number tokens & produce resources, w/ stacked 2/12. No robber/Longest Road. Goal: 13 VP.',
      caravanasBarbaros4: 'Barbarian Attack setup with Oasis replacing coastal desert (only 2 starting caravan spots). Barbarians do not block wagons/camels. No robber/Largest Army. Goal: 12 VP.',
      caravanasMercaderes4: '3 commodity hexes + Oasis at center (hex 9). All 18 non-oasis hexes (including Quarry, Glassworks, Castle) receive full number tokens 2–12. No robber or Longest Road. Goal: 15 VP.',
      barbarosMercaderes4: 'Defense Castle (SW) + Quarry NE + Castle W (fixed 12, 1 barbarian) + Glassworks SE (fixed 2, 1 barbarian). Barbarian Attack dev deck; 7 steals 1 random card. No robber, Longest Road or Largest Army. Goal: 14 VP.'
    };

    const TEMPLATE_FOG_EN = {
      oceania3: '12 hexes (2 sea, 2 gold, 2 hills, 1 forest, 1 pasture, 2 fields, 2 mountains) + 10 tokens (3×2, 4, 5, 6, 8, 9, 10, 11, 12)',
      oceania4: '12 hexes (2 sea, 2 gold, 2 hills, 1 forest, 1 pasture, 2 fields, 2 mountains) + 10 tokens (3×2, 4, 5, 6, 8, 9, 10, 11, 12)',
      oceania6: '18 hexes (3 sea, 3 gold, 3 hills, 2 forest, 2 pasture, 2 fields, 3 mountains) + 15 tokens (2, 3×2, 4, 5×2, 6, 8×2, 9, 10×2, 11×2, 12)',
      epLandHo4: 'Parrot stack (8): 2 forest, 2 hills, 2 pasture, 1 fields, 1 mountains + tokens [3,4,5,6,8,9,10,11] | Goose stack (8): 1 forest, 1 hills, 1 pasture, 2 fields, 2 mountains, 1 gold + tokens [3,4,5,6,8,9,10,11]',
      epPirateLairs4: 'Parrot stack (11): 3 pirate lairs + 8 land hexes | Goose stack (11): 3 pirate lairs + 8 land hexes (shuffled face-down with matching green/orange number tokens).',
      epPirateLairs6: 'Parrot stack (14): 4 pirate lairs + 10 land hexes | Goose stack (14): 4 pirate lairs + 10 land hexes (shuffled face-down with green/orange tokens).',
      epFish4: 'Parrot stack (11): 3 lairs + 3 fish shoals + 5 land | Goose stack (11): 3 lairs + 3 fish shoals + 5 land (green/orange tokens).',
      epFish6: 'Parrot stack (16): 4 lairs + 4 fish shoals + 8 land | Goose stack (16): 4 lairs + 4 fish shoals + 8 land (green/orange tokens).',
      epSpices4: 'Parrot stack (13): 3 lairs + 3 spice villages + 7 land | Goose stack (13): 3 lairs + 3 spice villages + 7 land (green/orange tokens).',
      epSpices6: 'Parrot stack (16): 4 lairs + 3 spice villages + 9 land | Goose stack (16): 4 lairs + 3 spice villages + 9 land (green/orange tokens).',
      epFull4: 'Parrot stack (16): 3 lairs + 3 fish shoals + 3 spice villages + 7 land | Goose stack (16): 3 lairs + 3 fish shoals + 3 spice villages + 7 land.',
      epFull6: 'Parrot stack (18): 4 lairs + 4 fish shoals + 3 spice villages + 7 land | Goose stack (18): 4 lairs + 4 fish shoals + 3 spice villages + 7 land.'
    };

    const HELPERS_EN = {
      Candamir: { slot: 'Display', desc: 'When buying a development card, substitute 1 resource for any other, draw 3 and keep 1 (return and shuffle 2).' },
      Hilde: { slot: 'A1–A6', desc: 'After resolving your roll, look at a rival\'s hand with more visible VP than you and take 1 resource of your choice.' },
      Jean: { slot: 'A1–A6', desc: 'Choose 1 resource type: trade it 2:1 with the supply as many times as you want this turn.' },
      Lin: { slot: 'A1–A6', desc: 'Before or after production, return the robber to the desert and take 1 resource from the hex it left.' },
      Louis: { slot: 'A1–A6', desc: 'Remove 1 of your roads with an open end and rebuild it for free (in Seafarers, also applies to open ships).' },
      Marianne: { slot: 'A1–A6', desc: 'On any turn (roll ≠ 7) where you receive no resources, take 1 resource of your choice before other helpers.' },
      Nassir: { slot: 'Display', desc: 'Name 1 resource and pick 1–2 rivals: each gives you 1 of that resource (if they have it) and you return 1 card of your choice.' },
      Sean: { slot: 'Display', desc: 'On any 7: if you hold >7 cards you don\'t discard; if you hold ≤7 cards take 1 resource from the supply.' },
      Vincent: { slot: 'Display', desc: 'Discard 1 played Knight to build a settlement for 1 Wood + 1 Brick or a city for 2 Ore + 1 Wheat.' },
      William: { slot: 'A1–A6', desc: 'When building a road, substitute either Wood or Brick with any other resource.' }
    };

    const RULE_VIOLATION_EN = {
      redAdjacent: '6 and 8 adjacent',
      sameAdjacent: 'Same resource adjacent',
      sameNumberAdjacent: 'Same number adjacent',
      twoTwelveAdjacent: '2 and 12 adjacent',
      sameResourceNumber: 'Same number on same resource',
      goldRed: '6 or 8 on Gold River',
      redOnGold: '6 or 8 on Gold River',
      vertexPipCap: 'Vertex exceeds 12 pips',
      matchingPort: '2:1 harbor next to its resource',
      fisherySameNum: 'Fishery shares number with adjacent hex'
    };

    const I18N = {
      es: {
        pageTitle: 'Generador de Mapas de Catán (6.ª Ed.) — Vista Previa Interactiva',
        appTitle: 'Generador de Mapas de Catán',
        appSubtitle: '5 expansiones oficiales 6.ª edición (76 plantillas exactas: Base, Navegantes 1–9, Ciudades y Caballeros, Mercaderes y Bárbaros + combinaciones, Navegantes + M&B y Exploradores y Piratas + Ayudantes), semillas reproducibles y registro de partidas.',
        btnInstallPwa: '📲 Instalar App',
        btnInstallPwaTitle: 'Instalar como aplicación offline en este dispositivo',
        tabMapgen: '🗺️ Generador & Mapa Interactivo',
        tabStats: '👥 Jugadores y Partidas',
        secExpansion: 'Expansión / Modo',
        secScenario: 'Escenario / Variante',
        secPlayers: 'Jugadores',
        secModules: '🎛️ Módulos y Puertos',
        secCk: '⚔️ Módulo Ciudades y Caballeros',
        optCkLabel: 'Combinar con Ciudades y Caballeros',
        optCkHint: '6.ª ed.: Ladrón/Pirata inician fuera del tablero (pista bárbara) · +2 PV en Navegantes',
        secFishermen: '🐟 Módulo Pescadores de Catán',
        secPorts: '⚓ Ubicación de Puertos',
        secVariants: '🧩 Variantes M&B y Mini-expansiones',
        variantsNoRegenHint: 'Solo reglas de mesa y meta PV — activarlas conserva tu mapa actual.',
        optEntreAmigos: '🤝 Entre Amigos (Frenemies)',
        optEntreAmigosHint: '+1 PV a la meta · fichas de favor por acciones amistosas (0–2 PV / ventajas)',
        optHarbormaster: '⚓ Capitán de Puerto (Harbors)',
        optHarbormasterHint: '+1 PV a la meta · loseta de +2 PV al sumar ≥3 PV en puertos',
        optFriendlyRobber: '🤝 Ladrón Amigable',
        optFriendlyRobberHint: 'No puede moverse junto a jugadores con 2 PV o menos',
        optEventCards: '🃏 Cartas de Evento (M&B)',
        optEventCardsHint: 'Mazo de 37 cartas reemplaza a los dados (5 cartas bajo Año Nuevo)',
        optCatanForTwo: '👥 Catán para Dos (M&B)',
        optCatanForTwoHint: '2 jugadores + 2 neutrales + 20 fichas de comercio (solo tableros 3–4j)',
        optHelpers: '🧑‍🤝‍🧑 Los Ayudantes de Catán',
        optHelpersHint: '10 cartas reversibles A/B (A1–A6 inicial + 4 expositor) con guía rápida',
        secRestrictions: 'Restricciones',
        presetOfficial: 'Oficial',
        presetOfficialTitle: 'Solo evita 6 y 8 adyacentes (reglas base)',
        presetBalanced: 'Equilibrado',
        presetBalancedTitle: 'Sin recursos iguales juntos, sin 6/8 ni 2/12 adyacentes y balanceo de pips',
        presetChaotic: 'Caótico',
        presetChaoticTitle: 'Sin restricciones de adyacencia ni balanceo (azar total)',
        presetCustom: 'Personalizado',
        secAdvRestrictions: '⚙️ Restricciones avanzadas',
        restrGroupAdjacency: 'Adyacencia (Reglas del mapa)',
        restrGroupBalance: 'Equilibrio (Puntuación)',
        optNoSameAdj: 'Sin recursos iguales adyacentes',
        optNoSameAdjHint: 'Ningún hexágono toca a otro del mismo tipo',
        optNoRedAdj: 'Sin 6 y 8 adyacentes',
        optNoRedAdjHint: 'Evita concentrar las fichas de mayor probabilidad',
        optNoSameNum: 'Sin números iguales adyacentes',
        optNoSameNumHint: 'Impide que dos fichas idénticas (ej. dos 5) compartan lado (complementa a 6 y 8)',
        optNoSameResNum: 'Sin números iguales en el mismo recurso',
        optNoSameResNumHint: 'Evita que dos hexágonos del mismo tipo compartan número',
        optNoTwoTwelve: 'Evitar 2 y 12 adyacentes',
        optNoTwoTwelveHint: 'Impide que un hexágono con 2 y uno con 12 compartan lado',
        optPipBalance: 'Distribución equilibrada (pips)',
        optPipBalanceHint: 'Reparte los puntos de intersección de forma justa',
        optResourcePipBalance: 'Equilibrar pips por recurso',
        optResourcePipBalanceHint: 'Evita escasez severa repartiendo pips de forma pareja entre madera, arcilla, oveja, trigo y mineral',
        optResourcePipBalanceAutoHint: 'Incluido automáticamente en Exploradores y Piratas cuando el equilibrio de pips está activo',
        restrGroupHouse: '🏠 Reglas caseras (opcionales)',
        optCenterDesert: '🏜️ Desierto al centro',
        optCenterDesertHint: 'Fija el desierto en el hexágono más cercano al centro de la isla principal',
        optCapVertexPips: '⚖️ Tope de pips por vértice (≤ 12)',
        optCapVertexPipsHint: 'Prioriza tableros sin intersecciones de 13–15 pips (ej. 6-5-9 o 6-8-5)',
        optNoMatchingPort: '⚓ Sin puerto 2:1 junto a su recurso',
        optNoMatchingPortHint: 'Evita puertos 2:1 tocando su mismo recurso (y avisa al editar manualmente)',
        tbDarkTheme: '🌙 Oscuro',
        tbLightTheme: '☀️ Claro',
        tbDarkThemeTitle: 'Alternar tema nocturno oscuro para partidas con poca luz',
        toastDarkThemeOn: '🌙 Tema nocturno activado.',
        toastDarkThemeOff: '☀️ Tema pergamino clásico activado.',
        optRandomPorts: 'Mezclar tipos de puertos (2:1 / 3:1)',
        optRandomPortsHint: 'Desactívalo para respetar exactamente qué recurso marca el diagrama oficial en cada arista',
        secSeed: 'Semilla de Mapa (Seed)',
        editedTag: '✏️ Editado',
        editedTagTitle: 'Este mapa fue editado manualmente; la semilla regenera el mapa original',
        btnCopySeedTitle: 'Copiar semilla con escenario y opciones al portapapeles',
        btnCopyLinkTitle: 'Copiar enlace directo (#seed=...) con escenario y opciones',
        btnShowQrTitle: 'Mostrar código QR para escanear este mapa en la mesa',
        qrModalTitle: '📱 Código QR del Mapa',
        qrAriaLabel: 'Código QR de la semilla del mapa',
        qrHintUrl: 'Escanea desde otro celular para abrir exactamente este mapa y sus reglas.',
        qrHintFile: 'En modo archivo local el QR contiene la semilla exacta (cárgala en "Semilla de Mapa"). En GitHub Pages abre el mapa directo.',
        qrTooLongErr: '⚠️ La URL es demasiado larga para codificarla en QR.',
        tbTabletop: '🎲 Mesa',
        tbTabletopTitle: 'Asistente de mesa: sorteo serpiente de turnos, dados, cartas de evento y temporizador',
        ttModalTitle: '🎲 Asistente de Mesa',
        ttTabTurn: '🐍 Orden de turno',
        ttTabDice: '🎲 Dados y Eventos',
        ttTabTimer: '⏱️ Temporizador',
        ttTimerStart: '▶️ Iniciar',
        ttTimerPause: '⏸️ Pausar',
        ttTimerReset: 'Reiniciar temporizador',
        ttTimerNextTurn: '⏭️ Siguiente turno',
        ttTimerDurationLabel: 'Duración:',
        ttTimerCustomLabel: 'Seg.:',
        ttTimerSoundOpt: '🔔 Aviso sonoro suave (últimos 15 s y al terminar)',
        ttTimerReady: 'Listo para iniciar el turno.',
        ttTimerRunning: 'Turno en curso…',
        ttTimerWarningSoon: '⏳ Quedan menos de 15 segundos',
        ttTimerTimeUp: '🔔 ¡Tiempo cumplido!',
        ttTimerTurnNum: 'Turno #{n}',
        ttTimerNextUp: 'Siguiente: {name}',
        ttTimerNoOrderHint: 'Opcional: sortea o define jugadores en Orden de turno para seguir el turno activo.',
        ttPickGroup: 'Cargar grupo',
        ttPickGroupNone: '— Elegir jugadores —',
        ttCustomNamesOpt: 'O escribe nombres separados por coma (si no usas la lista):',
        ttCustomNamesReq: 'Escribe los nombres de los jugadores separados por coma:',
        ttCustomNamesPh: 'Ej.: Ana, Luis, Carlos, Sofía',
        ttDrawBtn: '🎲 Sortear orden serpiente (1→N→1)',
        ttManualOrderBtn: '✋ Orden manual',
        ttReorderHint: 'usa ‹ › para reordenar',
        ttMovePrev: 'Mover antes',
        ttMoveNext: 'Mover después',
        ttNeedTwoPlayers: '⚠️ Selecciona o escribe al menos 2 jugadores.',
        ttRound1: 'Ronda 1 · 1.er poblado',
        ttRound2Std: 'Ronda 2 · 2.º poblado (orden inverso)',
        ttRound2Ck: 'Ronda 2 · Ciudad inicial CyC (orden inverso)',
        ttCopyOrder: '📋 Copiar orden',
        ttOrderCopied: '✅ Orden de turno copiado al portapapeles.',
        ttModeDice: '🎲 2 Dados',
        ttModeEvents: '🃏 Eventos M&B',
        ttModeManual: '✋ Manual (físicos)',
        ttRollPrompt: 'Pulsa para tirar los dados o sacar la siguiente carta.',
        ttManualPrompt: 'Toca el número que salió en tus dados físicos (2–12).',
        ttManualRecorded: 'Tirada física registrada manualmente',
        ttManualCkLabel: 'Dado CyC (opcional):',
        ttUndoRollBtn: 'Deshacer última',
        ttRollBtn: '🎲 Tirar dados',
        ttDrawCardBtn: '🃏 Sacar carta',
        ttResetTitle: 'Reiniciar tiradas y barajar mazo',
        ttHighlightMap: 'Resaltar número en el mapa',
        ttTotalRolls: '{n} tiradas',
        ttDeckRemaining: 'Quedan {n} cartas en el mazo (Año Nuevo a 5 del fondo)',
        ttNewYearShuffled: '🎉 ¡Año Nuevo! Mazo barajado',
        ttBarbarianPos: 'Barco Bárbaro: {n}/7',
        ttBarbarianRaid: '¡ATAQUE BÁRBARO!',
        ttDistTitle: 'Distribución real vs. teórica (2–12)',
        ttDistLegend: 'Barras = real · línea = esperada',
        ttDistAria: 'Distribución de tiradas de 2 a 12',
        ngDiceSectionTitle: '🎲 Tiradas de dados de la partida (opcional)',
        ngTimerSectionTitle: '⏱️ Temporizador por turno (opcional)',
        ngTimerSelectPlayersHint: 'Selecciona jugadores arriba para seguir el turno activo.',
        ngAttachDiceSession: 'Adjuntar las {n} tiradas registradas en el Asistente de Mesa',
        ngDiceNumAria: 'Cantidad de veces que salió el {n}',
        ngDiceTotalLabel: 'Total: {n} tiradas',
        ngDiceClear: '↺ Limpiar',
        wdModeKeypad: '✋ Teclado visual',
        wdModeInputs: '⌨️ Editar totales',
        ttRegisterNewGameBtn: '📝 Registrar nueva partida con estas {n} tiradas',
        ttSaveExistingSummary: '📌 Guardar en una partida ya registrada',
        ttSaveExistingBtn: '💾 Guardar',
        ttSavedToExistingOk: '✅ Registro de tiradas guardado en la partida.',
        ttSavedToExistingErr: '⚠️ No se pudieron guardar las tiradas en la partida.',
        histRollsWord: 'tiradas',
        histDiceSummary: 'Ver distribución de dados ({n} tiradas · moda: {top})',
        statsDiceTitle: '🎲 Distribución Acumulada de Dados (Real vs. Teórica)',
        statsDiceSub: '{total} tiradas en {games} partida(s) · Más frecuente: {hot} ({hotCount}×) · Menos frecuente: {cold} ({coldCount}×) · Sietes: {sevensPct}% (teórico 16.7%)',
        histShareCardTitle: 'Generar tarjeta PNG de resultado para compartir',
        toastCardExported: '🖼️ Tarjeta PNG de resultado generada.',
        toastCardError: '⚠️ No se pudo generar la tarjeta PNG.',
        cardTitlePrefix: 'Resultado de Partida · Catán',
        cardFooter: 'Generador de Mapas de Catán (6.ª Ed.) · 100 % Offline',
        btnApplySeed: 'Cargar',
        btnApplySeedTitle: 'Cargar semilla (o enlace #seed=...)',
        recentMapsTitle: '🕘 Mapas recientes',
        btnClearRecent: 'Limpiar historial',
        recentEmpty: 'Los mapas que generes aparecerán aquí.',
        btnGenerate: '🎲 Generar nuevo mapa',
        btnDownloadPng: '⤓ PNG',
        btnDownloadPngTitle: 'Descargar imagen PNG en alta resolución (1600×1200)',
        btnDownloadSvg: '⤓ SVG',
        btnDownloadSvgTitle: 'Descargar mapa vectorial limpio en formato SVG',
        btnPrintBoard: '🖨️ Imprimir',
        btnPrintBoardTitle: 'Imprimir hoja de mesa o guardar como PDF',
        btnRegisterFromSeed: '📝 Registrar partida con este mapa',
        btnRegisterFromSeedTitle: 'Registrar partida usando este escenario y semilla',
        generating: 'Generando…',
        tbNew: '🎲 Nuevo',
        tbZoomInTitle: 'Acercar (+)',
        tbZoomOutTitle: 'Alejar (-)',
        tbReset: '⟲ Ajustar',
        tbResetTitle: 'Restablecer vista (0)',
        tbRotate: '↻ Rotar',
        tbRotateTitle: 'Rotar tablero 60° manteniendo números derechos (Atajo: R)',
        tbHeatmap: '🔥 Calor',
        tbHeatmapTitle: 'Mapa de calor de probabilidad (Atajo: H)',
        tbPips: '🎯 Pips',
        tbPipsTitle: 'Pips en intersecciones y Top 4 (Atajo: P)',
        tbBuildGuide: '🧩 Armar',
        tbBuildGuideTitle: 'Modo armado físico paso a paso en mesa',
        tbWakeLock: '☀️ Pantalla',
        tbWakeLockTitle: 'Mantener la pantalla encendida mientras armas el tablero',
        tbHighContrast: '◐ Contraste',
        tbHighContrastTitle: 'Modo alto contraste y paleta segura para daltonismo (Atajo: C)',
        tbEdit: '✏️ Editar',
        tbEditTitle: 'Modo edición manual (Atajo: E · Esc)',
        editCloseTitle: 'Cerrar (Esc)',
        diceStripLabel: '🎲 Resaltar tirada:',
        diceStripClear: 'Limpiar',
        ctaGoPlayers: '➕ Añadir jugador',
        ctaGoNewGame: '📝 Registrar partida',
        buildGuideStep1: 'Paso 1/4 · Marco y mar',
        buildGuideStep1Dyn: 'Paso 1/{max} · Marco y mar',
        buildGuideStep1Printed: 'Paso 1/{max} · Marco y puertos impresos',
        buildGuideStep2: 'Paso 2/4 · Terrenos',
        buildGuideStep2Dyn: 'Paso 2/{max} · Terrenos',
        buildGuideStep3: 'Paso 3/4 · Fichas y ladrón',
        buildGuideStep3Dyn: 'Paso 3/{max} · Fichas y ladrón',
        buildGuideStep4: 'Paso 4/4 · Puertos y caladeros',
        buildGuideStep4Fish: 'Paso 4/4 · Caladeros de pesca',
        buildGuidePrev: '← Anterior',
        buildGuideNext: 'Siguiente →',
        buildGuideClose: 'Salir',
        buildGuideAllRows: 'Todas las filas',
        buildGuideRowLabel: 'Fila {cur}/{total}',
        fairnessLabel: 'Equilibrio',
        fairnessOptimal: 'Óptimo',
        fairnessGood: 'Bueno',
        fairnessUneven: 'Desigual',
        fairnessTitle: 'Fairness Score {score}/100 · Varianza vértices: {pip} · Máx. vértice: {max} pips',
        resPipsLabel: 'Pips por recurso',
        resPipChipTitle: '{terrain}: {pips} pips en {n} hex (prom. {avg}/hex)',
        fishPipChipTitle: 'Pesca: {pips} pips ({lakes} lago(s) + {fisheries} caladeros)',
        resPipLowSuffix: ' · escaso',
        resPipHighSuffix: ' · abundante',
        printFairnessLead: 'Equilibrio y pips por recurso:',
        toastWakeLockOn: '☀️ Pantalla siempre encendida activada para armar el tablero.',
        toastWakeLockOff: '🌙 Pantalla siempre encendida desactivada.',
        toastWakeLockUnsupported: 'ℹ️ Tu navegador no soporta mantener la pantalla activa automáticamente.',
        toastHighContrastOn: '◐ Modo alto contraste / daltonismo activado (paleta Okabe-Ito).',
        toastHighContrastOff: '◐ Modo alto contraste desactivado.',
        toastRotated: '↻ Tablero rotado a {deg}° (números derechos).',
        edCompatSummary: 'ℹ️ Compatibilidad 5.ª vs. 6.ª Edición',
        edCompatHtml: '<b>¿Tienes la 5.ª edición (2015–2024)?</b> Este generador sigue las 76 plantillas exactas de la <b>6.ª edición (2025)</b>, pero es ~95 % compatible con cajas anteriores:<ul class="compat-list"><li><b>Catán Básico / 5–6j:</b> En 6.ª ed. los puertos vienen impresos en las piezas del marco: usa <i>Marco oficial</i> o <i>Barajar piezas</i>. Si tu caja antigua trae fichas de puerto sueltas, puedes mezclarlas a mano sobre las posiciones indicadas.</li><li><b>Navegantes:</b> En 6.ª ed. el barco pirata inicia sobre el marco en varios escenarios; en 5.ª ed. colócalo en una casilla de mar y usa <i>Mezclar tipos de puertos</i> / <i>Puertos aleatorios</i> si tus fichas son sueltas.</li><li><b>Mercaderes y Bárbaros:</b> Los componentes son equivalentes (carromatos grises en 6.ª ed. = camellos/caravanas de 5.ª ed.).</li><li><b>Ciudades y Caballeros / E&amp;P:</b> La geometría del mapa y las metas de PV funcionan igual en mesa.</li></ul>',
        btnCancelSwap: 'Cancelar (Esc)',
        editModalDefaultTitle: 'Editar Hexágono',
        editModalTerrain: 'CAMBIAR TERRENO',
        editModalNumber: 'CAMBIAR NÚMERO',
        btnMoveRobber: '🥷 Mover Ladrón',
        btnRobberHere: '🥷 Ladrón aquí ✓',
        btnStartSwap: '🔀 Intercambiar',
        editShowAll: 'Mostrar todos los terrenos ({n})',
        editShowOnlyTpl: 'Mostrar solo del escenario ({n})',
        editNoNum: 'Sin n°',
        editNoNumTitle: 'Este terreno no lleva ficha numérica',
        editHexTitle: 'Editar Hex ({q}, {r})',
        undoTitle: 'Deshacer edición ({n}) · Ctrl+Z',
        undoEmptyTitle: 'Nada que deshacer (Ctrl+Z)',
        redoTitle: 'Rehacer edición ({n}) · Ctrl+Y',
        redoEmptyTitle: 'Nada que rehacer (Ctrl+Y)',
        swapBanner: '🔀 Modo Intercambiar: toca o haz clic en otro hexágono para intercambiarlo con {icon} {terrain}{num}{coord}.',
        swapCancelled: 'Intercambio cancelado.',
        swapDone: '🔀 Hexágonos intercambiados.',
        footerHtml: 'Generador de mapas de Catán con vista previa interactiva (V6.1 · 6.ª Edición 2025).<br>Atajos de teclado: <b>G</b> nuevo mapa · <b>H</b> calor · <b>P</b> pips · <b>R</b> rotar · <b>C</b> contraste · <b>E</b> editar · <b>Flechas</b>/<b>Enter</b> hexágonos · <b>+</b>/<b>-</b>/<b>0</b> zoom · <b>Ctrl+Z</b>/<b>Y</b> deshacer/rehacer · <b>Esc</b> cerrar.<br>76 plantillas oficiales: Catán Básico, Navegantes (1–9), Ciudades y Caballeros, Mercaderes y Bárbaros (1–5 + combinaciones internas y con Navegantes), Exploradores y Piratas (1–5) y Los Ayudantes de Catán.<br>Generador no oficial, hecho como herramienta de aficionados — Catán es marca registrada de CATAN GmbH.',
        subPlayers: 'Jugadores',
        subGroups: 'Grupos',
        subNewGame: 'Registrar Partida',
        subHistory: 'Historial',
        subStats: 'Estadísticas',
        subBackup: '💾 Respaldo',
        players3: '3 jugadores',
        players4: '4 jugadores',
        players34: '3–4 jugadores',
        players24: '2–4 jugadores',
        players56: '5–6 jugadores',
        fishNone: '⚪ Desactivado',
        fishFull: '🐟 Lagos y Caladeros',
        fishOnly: '🎣 Solo Caladeros',
        fishLakes: '🌊 Solo Lagos',
        portOfficialFrame: '📋 Marco oficial',
        portShuffleFrame: '🔀 Barajar piezas',
        portOfficial: '📋 Oficiales',
        portRandom: '🎲 Aleatorios',
        portHintPrintedOff: 'Orden oficial de las piezas físicas del marco (puertos impresos).',
        portHintPrintedRnd: 'Baraja el orden de las piezas físicas del marco conservando los puertos impresos en cada pieza.',
        portHintOff: 'Colocación exacta del reglamento 6.ª edición.',
        portHintRnd: 'Colocación aleatoria respetando separación y balance por islas.',
        portHintOnlyRnd: 'Este escenario usa colocación aleatoria oficial en el reglamento.',
        summaryOfficialFrame: 'Marco oficial',
        summaryShuffleFrame: 'Piezas barajadas',
        summaryOfficialPorts: 'Puertos oficiales',
        summaryRandomPorts: 'Puertos aleatorios',
        summaryNoPorts: 'Comercio 3:1',
        summaryActiveCount: '{n} activas',
        summaryActiveOne: '1 activa',
        summaryNone: 'Ninguna',
        scenarioNoteLead: '📜 Notas del escenario:',
        tooltipToken: 'Ficha',
        tooltipPips: 'pips',
        tooltipRobber: 'El Ladrón está aquí',
        tooltipAxial: 'Axial',
        ariaNumber: 'número {n}',
        ariaRobber: 'Ladrón aquí',
        ariaAxial: 'axial {q}, {r}',
        pirateLabel: 'PIRATA',
        trackLairs: 'GUARIDAS PIRATAS',
        trackFish: 'PECES',
        trackSpices: 'ESPECIAS',
        ckBarbarianTrackTitle: 'LLEGADA DE LOS BÁRBAROS',
        ckMerchantLabel: 'COMERCIANTE',
        ckMerchantVp: '+1 PV',
        legendCkBarbarians: '⚔️ Pista Bárbaros (CyC)',
        legendCkMerchant: '🟣 Comerciante (+1 PV · CyC)',
        legendPort31: 'Puerto genérico 3:1',
        legendPort21: 'Puerto específico 2:1',
        legendFishery: 'Caladero de Pesca',
        legendRiver: 'Río (Oro)',
        statsGoalBadge: '🎯 Meta: {vp} PV',
        statsCkBadge: '⚔️ C&K ({pieces} en pista bárbara)',
        statsCkNoTrackBadge: '⚔️ C&K (sin pista bárbara)',
        statsCkTrackOnlyBadge: '⚔️ C&K (pista bárbara, sin ladrón)',
        statsRobberPirate: 'Ladrón y Pirata',
        statsRobberOnly: 'Ladrón',
        statsCkRec: '✅ Recomendado para C&K',
        statsCkNotRec: '⚠ C&K no recomendado aquí',
        statsEntreAmigosBadge: '🤝 Entre Amigos (+1 PV)',
        statsHarborBadge: '⚓ Capitán (+1 PV)',
        statsFriendlyRobberBadge: '🤝 Ladrón Amigable',
        statsEventCardsBadge: '🃏 Cartas de Evento',
        statsCatanForTwoBadge: '👥 Catán para Dos',
        statsHelpersBadge: '🧑‍🤝‍🧑 Ayudantes',
        statsHelpersWarn: '⚠ Ayudantes: revisar Candamir/Vincent',
        statsPortsShort: '⚠ {actual}/{expected} puertos',
        statsPortsRelaxed: '⚠ Puertos con separación reducida',
        statsRelaxed: '⚠ Restricciones relajadas',
        statsApprox: '⚠ Diseño aproximado, no es el mapa oficial',
        statsPrepSummary: '📜 Preparación y notas del escenario ({n})',
        statsFogLabel: '🌫️ <b>Pilas boca abajo:</b>',
        statsHelpersTitle: '🧑‍🤝‍🧑 Los 10 Ayudantes de Catán (pila A1–A6 + 4 expositor)',
        statsSeedEditedNote: '(semilla base, sin ediciones manuales)',
        statsLandHexes: '{n} hexágonos de tierra',
        statsFogHexes: ' · {n} niebla',
        statsWaterHexes: ' · {n} hex. de mar',
        statsFisheries: ' · {n} caladeros',
        statsNumbersLabel: '{n} fichas numéricas',
        statsNoPortsTrade: 'Comercio 3:1 (sin puertos)',
        statsPortsCount: '{n} puertos{suffix}',
        statsPortSuffixFrameOff: ' (marco oficial)',
        statsPortSuffixFrameRnd: ' (piezas barajadas)',
        statsPortSuffixOff: ' (oficiales)',
        statsPortSuffixRnd: ' (aleatorios)',
        statsBalance: 'Equilibrio',
        statsSeedLabel: 'Semilla',
        statsScoreGood: 'Excelente ({n})',
        statsScoreMid: 'Bueno ({n})',
        statsScoreLow: 'Irregular ({n})',
        printGoal: 'Meta: {vp} PV',
        printSummaryLead: 'Resumen:',
        printRulesLead: 'Reglas del escenario:',
        printFogLead: 'Pilas boca abajo:',
        printHelpersLead: 'Los 10 Ayudantes:',
        toastSvgDownloaded: '⤓ Mapa vectorial SVG descargado.',
        toastRecentCleared: '🕘 Historial de mapas recientes limpiado.',
        toastSeedCopied: '📋 Semilla copiada (incluye escenario y opciones).',
        toastSeedCopiedEdited: '📋 Semilla copiada · ⚠️ Mapa editado a mano: esta semilla regenera el mapa base sin tus ediciones.',
        toastLinkCopied: '🔗 Enlace directo copiado (incluye escenario y opciones).',
        toastLinkCopiedEdited: '🔗 Enlace copiado · ⚠️ Mapa editado a mano: el enlace regenera el mapa base sin tus ediciones.',
        toastSwUpdated: '✨ Nueva versión lista — recarga para ver los cambios.',
        toastPwaInstalled: '📲 App instalada correctamente en tu dispositivo.',
        // Estadísticas / Registro / Respaldo
        editingPlayer: '✏️ Editando jugador',
        editPlayerTitle: 'Editar jugador',
        addPlayerTitle: 'Añadir jugador',
        playerNamePlaceholder: 'Nombre del jugador',
        habitualColorLabel: 'Color habitual (opcional · sugerido al registrar partidas)',
        btnSaveChanges: '💾 Guardar cambios',
        btnAddPlayer: '+ Añadir jugador',
        noPlayersYet: 'Todavía no has añadido jugadores.',
        btnCancel: '✕ Cancelar',
        btnCancelEdit: '✕ Cancelar edición',
        btnDelete: 'Eliminar',
        editingGroup: '✏️ Editando grupo',
        editGroupTitle: 'Editar grupo',
        createGroupTitle: 'Crear grupo',
        groupNamePlaceholder: 'Nombre del grupo (ej. Noches de juego)',
        membersLabel: 'Miembros',
        btnCreateGroup: '+ Crear grupo',
        addPlayersFirst: 'Añade jugadores primero.',
        noGroupsYet: 'Todavía no has creado grupos.',
        groupValidationMsg: 'Ponle un nombre al grupo y selecciona al menos un jugador.',
        deletedPlayer: '(eliminado)',
        editingGameBanner: '✏️ Editando partida registrada ({date})',
        noDate: 'Sin fecha',
        gameDataTitle: 'Datos de la partida',
        dateLabel: 'Fecha',
        boardUsedLabel: 'Tablero usado',
        unspecifiedOpt: '(sin especificar)',
        expansionRulesLabel: 'Escenario / Reglas Jugadas',
        seedOptionalLabel: 'Semilla de Mapa / Seed (opcional)',
        groupOptionalLabel: 'Grupo (opcional)',
        chooseManualOpt: '— Elegir jugadores manualmente —',
        targetVpLabel: '🎯 Meta de Puntos de Victoria',
        playersInGameTitle: 'Jugadores en esta partida',
        rulesVariantsTitle: 'Reglas, Variantes y Mini-expansiones',
        statsByPlayerTitle: 'Estadísticas por jugador',
        btnUpdateGame: '💾 Actualizar partida',
        btnSaveGame: '💾 Guardar partida',
        selectPlayersHint: 'Selecciona los jugadores de la partida.',
        selectAtLeastOne: 'Selecciona al menos un jugador.',
        noColorOpt: '— Sin color —',
        dupColorMsg: 'Dos jugadores no pueden usar el mismo color de fichas ({color}) en la misma partida.',
        noGamesYet: 'Todavía no hay partidas registradas.',
        noStatsPlayers: 'Añade jugadores y registra partidas para ver estadísticas.',
        filterGroup: 'Grupo',
        allGroups: 'Todos los grupos',
        noGroupOpt: '(Sin grupo)',
        filterExpansion: 'Expansión',
        allExpansions: 'Todas las expansiones',
        filterFrom: 'Desde',
        filterTo: 'Hasta',
        showingGames: 'Mostrando <b>{shown}</b> de {total} {unit}',
        gameSingular: 'partida',
        gamePlural: 'partidas',
        btnClearFilters: '✕ Limpiar',
        noFilteredGames: 'No hay partidas que coincidan con los filtros seleccionados.',
        kpiGames: 'Partidas',
        kpiLeader: 'Líder en victorias',
        kpiAvgGoal: '% Meta promedio',
        kpiFavMode: 'Modo favorito',
        chartWinRate: '🏆 Tasa de Victoria',
        chartWinRateSubSome: 'Solo jugadores con ≥1 victoria · {n} sin victorias aún',
        chartWinRateSubAll: 'Ordenado por % de victorias (todos con ≥1 victoria)',
        chartWinRateEmpty: 'Ningún jugador tiene victorias registradas con estos filtros.',
        chartAvgGoal: '🎯 Rendimiento Promedio (% Meta · PV)',
        chartColorWins: '🎨 Victorias por Color de Ficha',
        chartColorLeader: 'Ordenado por % victorias · Líder: <b>{name}</b> ({pct}%)',
        chartColorUsage: '🎨 Uso y Rendimiento por Color',
        chartColorUsageSubPrefix: 'Ordenado por partidas usadas · Más frecuente:',
        chartTrend: '📈 Evolución de % Meta PV (últimas {n} partidas)',
        chartMetaWord: 'meta',
        chartUntagged: ' · {n} sin color',
        matrixTitle: '🧩 Matriz Jugador × Color',
        matrixSub: 'Ordenado por partidas · Victorias/Partidas y % por color (dorado = ≥50%)',
        h2hTitle: '⚔️ Cara a Cara (Head-to-Head)',
        h2hSub: 'Partidas en las que coincidieron ambos jugadores',
        h2hEmpty: '<b>{a}</b> y <b>{b}</b> aún no han coincidido en partidas con los filtros actuales.',
        h2hDuelSingular: 'duelo',
        h2hDuelPlural: 'duelos',
        h2hTies: ' · {n} emp.',
        h2hDirectWins: 'Victorias directas',
        h2hOtherWinner: '{n} otro jugador',
        h2hAvgVp: 'PV promedio juntos',
        h2hAvgGoal: '% Meta PV juntos',
        h2hRecentTitle: 'Últimos duelos compartidos',
        colPlayer: 'Jugador',
        colColor: '🎨 Color',
        colFavColor: '🎨 Color fav.',
        colGames: 'Partidas',
        colWins: 'Victorias',
        colWinPct: '% Vict.',
        colGoalPct: '% Meta PV',
        colAvgPts: 'Puntos prom.',
        colCities: 'Ciudades',
        colHarborSett: '⚓ Asent. Port.',
        colSettlements: 'Poblados',
        colMetropolis: '🏛️ Metróp.',
        colCampeador: '🛡️ Camp.',
        colEntreAmigos: '🤝 E. Amigos',
        colForeignIslands: '🏝️ Islas For.',
        colMerchants: '💼 Com.',
        colImprenta: '📜 Impr.',
        colConstitucion: '📜 Const.',
        colKnights: '⚔️ Caballeros',
        colMonopolies: '💰 Monopolios',
        colInventions: '📜 Invención',
        colRoadCards: '🛣️ Carreteras',
        colVpDev: '🏛️ Puntos Dev',
        colDevTotal: 'Dev. Totales',
        colPoints: 'Puntos Totales',
        colWinner: '🏆 Ganador',
        stepDecAria: 'Disminuir valor',
        stepIncAria: 'Aumentar valor',
        tbShortcutsOn: '⌨️ Atajos',
        tbShortcutsOff: '⌨️ Sin atajos',
        tbShortcutsTitle: 'Activar o desactivar atajos de teclado de una tecla (G, H, P, R, C, E)',
        toastShortcutsOn: '⌨️ Atajos de teclado activados',
        toastShortcutsOff: '⌨️ Atajos de una tecla desactivados',
        statsFisheriesShort: 'Caladeros: {actual}/{expected}',
        buildGuidePrevRow: 'Fila anterior',
        buildGuideNextRow: 'Fila siguiente',
        toastCopySeedFallback: 'No se pudo copiar automáticamente. Semilla: {seed}',
        toastCopyLinkFallback: 'No se pudo copiar el enlace. Usa #seed={seed}',
        confirmDiscardEdits: 'Tienes ediciones manuales en este tablero. ¿Generar un mapa nuevo y descartarlas?',
        toastPngExportErr: '⚠️ No se pudo exportar la imagen PNG.',
        toastPngBlobErr: '⚠️ No se pudo generar el archivo PNG.',
        btnReloadNow: '🔄 Recargar',
        confirmReloadWithDraft: 'Tienes un registro de partida abierto. ¿Recargar ahora para aplicar la nueva versión?',
        initErrorMsg: 'Ocurrió un error al inicializar la aplicación. Intenta recargar la página.',
        errSaveDraftPreserved: 'No se pudo guardar la partida. Tu borrador se conserva — reintenta o exporta un respaldo.',
        chartBarFallbackTitle: 'Gráfica de barras',
        backupTitle: '💾 Respaldo de datos',
        backupDesc: 'Tus jugadores, grupos y partidas se guardan solo en este navegador. Si se borra la caché o cambias de equipo, se pierden. Exporta un respaldo de vez en cuando y guárdalo en la nube o en tu correo.',
        backupUnsaved: 'Sin respaldar',
        backupLast: 'Último respaldo',
        backupEngine: 'Motor local',
        backupNever: 'Nunca',
        btnExportBackup: '⤓ Exportar respaldo (JSON)',
        importTitle: '⤒ Importar respaldo',
        importMerge: '<b>Combinar</b> — añade lo que no exista. Los jugadores con el mismo nombre se unifican.',
        importReplace: '<b>Reemplazar todo</b> — sustituye los datos actuales por los del archivo (se guarda una copia automática antes).',
        btnImportBackup: '📂 Elegir archivo de respaldo…',
        cloudTitle: '☁️ Sincronización en la Nube (opcional)',
        cloudDesc: 'Tus datos siempre se guardan localmente primero. Inicia sesión opcionalmente para sincronizar jugadores, grupos y partidas entre PC y celular.',
        cloudUnconfiguredHint: 'Modo 100 % local activo. Cuando conectes tu proyecto Firebase (plan Spark gratuito) en firebaseClient.js, podrás iniciar sesión aquí para sincronizar entre dispositivos.',
        cloudStatusLocal: '💾 Solo local',
        cloudStatusSynced: '☁️ Sincronizado',
        cloudStatusSyncing: '🔄 Sincronizando…',
        cloudStatusPending: '⏳ {n} pendientes',
        cloudStatusError: '⚠️ Error de sync',
        cloudBtnGoogle: '🔵 Continuar con Google',
        cloudBtnEmail: '✉️ Entrar con correo',
        cloudBtnSyncNow: '🔄 Sincronizar ahora',
        cloudBtnSignOut: 'Cerrar sesión',
        cloudBtnDeleteAccount: '🗑️ Eliminar cuenta en nube',
        cloudLastSync: 'Última sincronización',
        cloudSyncPrefsLabel: 'Sincronizar preferencias (idioma, tema nocturno, alto contraste)',
        cloudPrivacyLink: 'Política de privacidad',
        cloudAuthSignInTitle: '✉️ Iniciar sesión con correo',
        cloudAuthSignUpTitle: '✉️ Crear cuenta con correo',
        cloudEmailLabel: 'Correo electrónico',
        cloudPasswordLabel: 'Contraseña (mín. 6 caracteres)',
        cloudBtnSignInEmail: 'Iniciar sesión',
        cloudBtnCreateAccount: 'Crear cuenta',
        cloudSwitchToSignUp: '¿No tienes cuenta? Crear una',
        cloudSwitchToSignIn: '¿Ya tienes cuenta? Iniciar sesión',
        cloudForgotPwd: '¿Olvidaste tu contraseña?',
        cloudErrNeedEmail: 'Escribe primero tu correo electrónico.',
        cloudErrCredentials: 'Ingresa un correo válido y contraseña de al menos 6 caracteres.',
        cloudErrGeneric: 'No se pudo completar la autenticación.',
        cloudToastSignedIn: '✅ Sesión iniciada y datos sincronizados.',
        cloudToastSynced: '✅ Sincronización completada.',
        cloudToastOffline: '⏳ Sin conexión: los cambios se subirán automáticamente al volver online.',
        cloudToastSignedOut: 'Sesión cerrada.',
        cloudToastResetSent: '✉️ Correo de recuperación enviado.',
        cloudToastDeleted: '🗑️ Cuenta y datos en la nube eliminados (tu copia local se conserva).',
        cloudToastAuthErr: '⚠️ Error de cuenta/sincronización: {msg}',
        cloudSignOutClearPrompt: '¿Deseas LIMPIAR también los datos locales de este dispositivo al cerrar sesión?\n\nPulsa Aceptar para borrar los datos locales (PC compartida) o Cancelar para conservar tu copia local offline.',
        cloudDeleteConfirm: '⚠️ Esto eliminará permanentemente tu cuenta y todos tus datos almacenados en la nube (tu copia local se conservará). ¿Continuar?',
        cloudMergeNameCollisionPrompt: 'Se encontraron jugadores con el mismo nombre en local y en la nube ({names}).\n\n¿Deseas unificarlos para evitar duplicados? (Aceptar = Unificar, Cancelar = Mantener separados)',
        cloudConflictsNote: 'Se guardaron {n} respaldo(s) de conflictos de sincronización en este dispositivo.',
        confirmSure: '¿Seguro?',
        ckHintRec: '✅ Recomendado con C&K (6.ª ed. p. 12) · Ladrón/Pirata en pista bárbara · +2 PV',
        ckHintSeafarersOther: '⛵ Isla principal apta con C&K (6.ª ed. p. 12) · Ladrón/Pirata en pista bárbara · +2 PV',
        ckHintNotRec: '⚠ No recomendado por 6.ª ed. (p. 12): niebla o muchas islas potencian a los bárbaros',
        ckHintDefault: '6.ª ed.: Ladrón/Pirata inician fuera del tablero (pista bárbara) · +2 PV en Navegantes',
        ckHintFishermen: '🐟 Pescadores + C&K (PDF oficial): 3 peces roba recurso/mercancía · 4 toma recurso · 7 carta progreso · Meta: 13 PV (14 Bota)',
        ckHintRivers: '🌊 Ríos + C&K (PDF oficial): +1 oro por poblado/ciudad inicial en río · 5 oro evita saqueo · Diplomacia no quita puentes · Meta: 13 PV',
        ckHintBarbarianAttack: 'Sin pista ni barco bárbaro de C&K · Caballeros C&K en castillo · 3 prisioneros = 1 PV · Meta: 13 PV',
        ckHintTradersBarbarians: '3–4j: retira 1 bosque en vez de 1 campo · Con pista bárbara · Sin cartas de desarrollo · Meta: 15 PV',
        ckHintCaravans: 'Votación con ladrillo/madera · Ladrón entra tras 1.er ataque bárbaro · Meta: 15 PV',
        ckHintTbDefault: 'Reglas oficiales M&B + C&K (6.ª ed.) · Ladrón en pista bárbara · Meta: 13 PV',
        qualityGood: 'Excelente',
        qualityMid: 'Buena',
        qualityLow: 'Irregular',
        qualityUneval: 'No evaluado',
        numbersDualLabel: '{n} fichas numéricas (con fichas dobles)',
        navTbGroupBase: '⛵ Solo Navegantes',
        navTbGroupRios: '🏞️ + Ríos',
        navTbGroupCaravanas: '🐪 + Caravanas',
        navTbGroupBarbaros: '⚔️ + At. Bárbaro',
        navTbGroupMercaderes: '🛒 + Mercaderes',
        tbSubGroupBase: '📜 Escenarios base (1–5)',
        tbSubGroupCombos: '🔀 Combinaciones internas (3–4j)',
        tbSubGroupToNav: '⛵ + Navegantes ↗',
        ckSubGroupBase: '🏠 Juego Base (Estándar)',
        ckSubGroupNav: '⛵ + Navegantes (aptos)',
        ckSubGroupTb: '🏰 + Mercaderes (1–5)',
        fishNoLakeHint: 'Regla oficial 3–4j: este escenario solo usa losetas de caladero costero (sin Lago).',
        noteFishCaravanas: '🐟 <b>Pescadores + Caravanas:</b> El Lago reemplaza 1 bosque adyacente al Oasis y la ficha 12 se apila sobre el 2 (2/12). Meta: 12 PV (13 con Bota Vieja).',
        noteFishAtaqueBarbaros: '🐟 <b>Pescadores + Ataque Bárbaro:</b> Sin Lago. Paga 2 peces para mover 1 caballero hasta 5 aristas (no hay ladrón). Prohibido construir en casillas conquistadas con peces. Meta: 12 PV (13 con Bota Vieja).',
        noteFishMercaderes: '🐟 <b>Pescadores + Mercaderes y Bárbaros:</b> Sin Lago. Paga 2 peces para dar +2 PM a tu carromato (como 1 trigo). Meta reducida: 12 PV (13 con Bota Vieja).',
        summaryFishermen: 'Pescadores',
        recentLoadTitle: 'Cargar {seed}',
        legendGold: 'Río Aurífero (río azul en fondo dorado)',
        legendFogParrot: '🦜 Región Loro (boca abajo)',
        legendFogGoose: '🪿 Región Ganso (boca abajo)',
        legendEpCoast: '🟢 Costa inicial de Asentamiento Portuario',
        legendRiverBridge: '🌉 Río y sitio de puente',
        legendClothVillage: '🧵 Aldea de tela (2 telas = 1 PV)',
        legendTribalReward: '🏆/🃏 Recompensa del Pueblo Perdido',
        legendPirateFortress: '🏴‍☠️ Fortaleza y ruta pirata',
        legendWonderSite: '🧱/🌉/🗼 Sitio de Maravilla',
        noteEntreAmigos: '🤝 <b>Entre Amigos (Frenemies):</b> Recibe fichas de favor al regalar recursos, conectar carreteras ajenas o colocar el ladrón sin perjudicar (+1 PV a la meta).',
        noteEventCardsCk: '🃏 <b>Cartas de Evento + C&K:</b> Baraja 36 cartas, pon 5 bajo Año Nuevo; tira además el dado de eventos y el dado rojo.',
        noteEventCards: '🃏 <b>Cartas de Evento:</b> Baraja 36 cartas, coloca 5 bajo Año Nuevo y usa el mazo en lugar de los dados.',
        noteCatanForTwo: '👥 <b>Catán para Dos:</b> 5 fichas de comercio por jugador (10 en reserva), 2 poblados neutrales iniciales y 2 tiradas de producción distintas por turno.',
        noteCatanForTwoCk: '👥 <b>Catán para Dos + C&K:</b> 2 fases completas de tirada+producción (resultados distintos), caballeros neutrales (máx. fuertes, nunca activos), retira caballero propio por 1/2/3 fichas de comercio e intercambio forzado separado (recursos 1× / mercancías 2×).',
        noteCkPescadores: '🐟 <b>Pescadores + C&K:</b> Peces ≠ recursos/mercancías (Ciencia nv. 3 activa si solo cobras peces). 3 peces roba recurso/mercancía · 4 toma recurso (no mercancía) · 7 toma carta de progreso. Meta: 13 PV (14 con Bota Vieja).',
        noteCkRios: '🌊 <b>Ríos + C&K:</b> +1 oro por poblado/ciudad inicial junto a río (solo setup). Oro compra solo recursos (máx. 2/turno); Ciencia nv. 3 activa si solo cobras oro. Caballeros cruzan/desplazan por puentes; 5 oro evita saqueo; Diplomacia no quita puentes.',
        noteCkCaravanas: '🐪 <b>Caravanas + C&K:</b> El ladrón entra tras el 1.er ataque bárbaro. En la votación se puja con <b>ladrillo y/o madera</b> en vez de lana/trigo. Meta: 15 PV.',
        noteCkAtaqueBarbaros: '⚔️ <b>Ataque de los Bárbaros + C&K:</b> Sin marco de pista ni barco bárbaro de C&K, ni caballeros/dev de M&B. Dado barco y mejoras de ciudad desembarcan bárbaros en costa. Metrópolis inconquistable (4 PV). Caballeros C&K actúan al final del turno; <b>3 prisioneros = 1 PV</b>. Meta: 13 PV.',
        noteCkMercaderes4: '🚛 <b>Mercaderes y Bárbaros + C&K (3–4j):</b> Se retira <b>1 bosque en lugar de 1 campo</b> (4 campos, 3 bosques) y se usa la pista bárbara de C&K (coexisten barco bárbaro y 3 bárbaros de camino). Sin cartas de desarrollo; caballeros activos mueven bárbaros de camino. Meta: 15 PV.',
        noteCkMercaderes6: '🚛 <b>Mercaderes y Bárbaros + C&K (5–6j):</b> Se usa la pista bárbara de C&K (coexisten barco bárbaro y 3 bárbaros de camino). Sin cartas de desarrollo; monedas solo compran recursos; caballeros activos mueven bárbaros de camino. Meta: 15 PV.',
        officialVpBadge: 'Oficial ({vp} PV)',
        officialVpBadgeExtras: 'Oficial ({vp} PV · {extras})',
        toastSeedLoaded: '🗺️ Escenario, opciones y semilla cargados.',
        toastUnknownTpl: '⚠️ El escenario "{id}" de esta semilla no existe en el generador.',
        toastOldSeedVer: '⚠️ Esta semilla se creó con la versión {v} del generador (actual: {cur}). El mapa puede no ser idéntico al original.',
        toastExactRestored: '🗺️ Mapa exacto restaurado{title}.',
        addPlayerBeforeGame: 'Añade al menos un jugador antes de registrar una partida.',
        ngOptPortCaptain: '⚓ Capitán de Puerto (+1 PV a la meta, vale 2 PV)',
        ngOptEntreAmigos: '🤝 Miniexpansión Entre amigos (+1 PV)',
        ngOptBotaVieja: '🐟 Pescadores de Catán (incluye Bota Vieja)',
        ngOptFriendlyRobber: '🤝 Ladrón Amigable (M&B)',
        ngOptEventCards: '🃏 Cartas de Evento (M&B)',
        ngOptCatanForTwo: '👥 Catán para Dos (M&B)',
        ngOptHelpers: '🧑‍🤝‍🧑 Los Ayudantes de Catán',
        colCitiesNoMet: 'Ciudades (sin metrópoli)',
        colMissionVp: '🧭 PV Misiones',
        colMissionBonuses: '🏅 Bonos Misión',
        colBoot: '👢 Bota',
        colBootAggTitle: '👢 Bota Vieja: veces que terminó la partida con ella (+1 PV a su meta; 🏆 = victorias con la bota)',
        colBootCellTitle: 'Terminó con la Bota Vieja {n} veces',
        colBootCellWinsTitle: 'Terminó con la Bota Vieja {n} veces ({w} victoria(s) aun teniéndola)',
        colLongestRoad: '🛣️ Gran Ruta',
        colLargestArmy: '⚔️ Gran Ejército',
        colPortCaptain: '⚓ Capitán',
        colGoalPctShort: '% Meta',
        histEditGame: 'Editar partida',
        histViewExactMap: 'Ver el mapa exacto de esta partida',
        histRegenMap: 'Regenerar el mapa desde la semilla (aproximado)',
        histPlayedColor: 'Jugó con fichas {color}',
        histFishermen: '🐟 Pescadores',
        histEvents: '🃏 Eventos',
        histForTwo: '👥 Para Dos',
        histHelpers: '🧑‍🤝‍🧑 Ayudantes',
        histFrenemies: '🤝 Entre amigos',
        histFriendlyRobber: '🤝 Ladrón Amigable',
        statsClickToSort: 'Haz clic para ordenar',
        statsNoColorsYet: 'Sin colores registrados aún en partidas',
        toastBackupReminder: '💾 Llevas {n} partidas sin respaldar. Exporta un respaldo en la pestaña 💾 Respaldo.',
        toastBackupExported: '✅ Respaldo exportado: {p} jugadores, {g} grupos y {m} partidas.',
        toastInvalidJson: '❌ El archivo no es un JSON válido.',
        toastInvalidBackup: '❌ El archivo no parece un respaldo del Generador CATAN.',
        toastNewerBackup: '⚠️ El respaldo viene de una versión más nueva del generador; algunos datos podrían no mostrarse.',
        confirmReplaceBackup: 'Se reemplazarán TODOS los datos actuales ({p0} jugadores, {m0} partidas) por los del archivo ({p1} jugadores, {m1} partidas). ¿Continuar?',
        toastBackupReplaced: '✅ Datos reemplazados: {p} jugadores, {g} grupos y {m} partidas.',
        toastBackupMerged: '✅ Importado: {p} jugadores, {g} grupos y {m} partidas nuevas.',
        toastBackupMergedSkipped: '✅ Importado: {p} jugadores, {g} grupos y {m} partidas nuevas ({s} ya existían).',
        noHabitualColorOpt: 'Sin color habitual',
        noHabitualColorShort: 'Sin color',
        dupPlayerNameMsg: '⚠️ Ya existe un jugador llamado "{name}".',
        playerCardSummary: '{g} partidas · {w} victorias',
        playerCardNoGames: 'Sin partidas registradas aún',
        confirmDeletePlayerWithGames: '¿Borrar? ({n} part.)',
        rematchBanner: '🔁 Revancha: jugadores, escenario y variantes precargados con fecha de hoy.',
        btnQuickAddPlayer: '+ Jugador rápido',
        btnAddShort: 'Añadir',
        captureModeAria: 'Modo de captura de tabla',
        captureQuick: '⚡ Rápida',
        captureDetailed: '📊 Detallada',
        colExtraVp: '± Esc.',
        colExtraVpPos: '+ Esc.',
        colExtraVpTitle: 'PV extra o penalizaciones de escenario (Ríos +1/-2, Personalizado)',
        colExtraVpPosTitle: 'PV extra de escenario (Telas, Pueblo Perdido, Caravanas, Bárbaros, Mercaderes)',
        errMaxSettlements: '⚠️ {name} no puede superar 5 poblados en mesa.',
        errMaxCities: '⚠️ {name} no puede superar 4 piezas de ciudad en mesa (ciudades + metrópolis).',
        errMaxMetropolisTotal: '⚠️ Solo puede haber un máximo de 3 metrópolis en total en toda la partida.',
        errMaxVpDevTotal: '⚠️ Solo hay un máximo de 5 cartas de PV de desarrollo en total en el mazo.',
        errMaxMissionBonusesTotal: '⚠️ Solo puede haber un máximo de {max} bonos de misión en total en este escenario.',
        warnNoWinnerConfirm: '⚠️ No hay ningún ganador marcado. Marca al ganador o pulsa de nuevo Guardar para registrar sin ganador.',
        histSearchLabel: 'Buscar',
        histSearchPlaceholder: 'Jugador, tablero o semilla…',
        histRematchTitle: 'Revancha: precargar estos jugadores y escenario en una nueva partida'
      },
      en: {
        pageTitle: 'Catan Board Generator (6th Ed.) — Interactive Preview',
        appTitle: 'Catan Board Generator',
        appSubtitle: '5 official 6th edition expansions (76 exact templates: Base, Seafarers 1–9, Cities & Knights, Traders & Barbarians + internal combos, Seafarers + T&B, Explorers & Pirates + Helpers), shareable seeds & match tracker.',
        btnInstallPwa: '📲 Install App',
        btnInstallPwaTitle: 'Install as an offline app on this device',
        tabMapgen: '🗺️ Generator & Interactive Board',
        tabStats: '👥 Players & Matches',
        secExpansion: 'Expansion / Mode',
        secScenario: 'Scenario / Variant',
        secPlayers: 'Players',
        secModules: '🎛️ Modules & Harbors',
        secCk: '⚔️ Cities & Knights Module',
        optCkLabel: 'Combine with Cities & Knights',
        optCkHint: '6th ed.: Robber/Pirate start off-board (barbarian track) · +2 VP in Seafarers',
        secFishermen: '🐟 Fishermen of Catan Module',
        secPorts: '⚓ Harbor Placement',
        secVariants: '🧩 T&B Variants & Mini-expansions',
        variantsNoRegenHint: 'Tabletop & VP rules only — toggling these keeps your current board intact.',
        optEntreAmigos: '🤝 Frenemies',
        optEntreAmigosHint: '+1 VP to goal · favor tokens for friendly actions (0–2 VP / perks)',
        optHarbormaster: '⚓ Harbormaster',
        optHarbormasterHint: '+1 VP to goal · +2 VP tile for holding ≥3 harbor VP',
        optFriendlyRobber: '🤝 Friendly Robber',
        optFriendlyRobberHint: 'Cannot be placed next to players with 2 VP or less',
        optEventCards: '🃏 Event Cards (T&B)',
        optEventCardsHint: '37-card deck replaces dice (5 cards under New Year)',
        optCatanForTwo: '👥 Catan for Two (T&B)',
        optCatanForTwoHint: '2 players + 2 neutrals + 20 trade tokens (3–4p boards only)',
        optHelpers: '🧑‍🤝‍🧑 Helpers of Catan',
        optHelpersHint: '10 reversible A/B cards (A1–A6 starting + 4 display) with quick guide',
        secRestrictions: 'Constraints',
        presetOfficial: 'Official',
        presetOfficialTitle: 'Only prevents adjacent 6 and 8 (official rules)',
        presetBalanced: 'Balanced',
        presetBalancedTitle: 'No adjacent matching resources, no adjacent 6/8 or 2/12, and pip balancing',
        presetChaotic: 'Chaotic',
        presetChaoticTitle: 'No adjacency constraints or balancing (pure random)',
        presetCustom: 'Custom',
        secAdvRestrictions: '⚙️ Advanced constraints',
        restrGroupAdjacency: 'Adjacency (Map rules)',
        restrGroupBalance: 'Balance (Scoring)',
        optNoSameAdj: 'No adjacent matching resources',
        optNoSameAdjHint: 'No hex touches another of the same terrain',
        optNoRedAdj: 'No adjacent 6 and 8',
        optNoRedAdjHint: 'Prevents high-probability red tokens from clustering',
        optNoSameNum: 'No adjacent identical numbers',
        optNoSameNumHint: 'Prevents two identical tokens (e.g., two 5s) from touching (complements 6 & 8)',
        optNoSameResNum: 'No duplicate numbers on same resource',
        optNoSameResNumHint: 'Prevents two hexes of the same type sharing a number',
        optNoTwoTwelve: 'Avoid adjacent 2 and 12',
        optNoTwoTwelveHint: 'Prevents a 2 hex and a 12 hex from touching',
        optPipBalance: 'Balanced pip distribution',
        optPipBalanceHint: 'Distributes intersection probability dots fairly',
        optResourcePipBalance: 'Balance pips per resource',
        optResourcePipBalanceHint: 'Prevents resource starvation by evening pip averages across wood, brick, sheep, wheat, and ore',
        optResourcePipBalanceAutoHint: 'Automatically included in Explorers & Pirates when pip balance is enabled',
        restrGroupHouse: '🏠 House Rules (optional)',
        optCenterDesert: '🏜️ Center desert',
        optCenterDesertHint: 'Places the desert on the hex closest to the center of the main island',
        optCapVertexPips: '⚖️ Cap vertex pips (≤ 12)',
        optCapVertexPipsHint: 'Prioritizes boards without 13–15 pip intersections (e.g. 6-5-9 or 6-8-5)',
        optNoMatchingPort: '⚓ No 2:1 harbor on its resource',
        optNoMatchingPortHint: 'Avoids placing a 2:1 harbor next to its matching resource (and warns on manual edits)',
        tbDarkTheme: '🌙 Dark',
        tbLightTheme: '☀️ Light',
        tbDarkThemeTitle: 'Toggle full dark night theme for low-light sessions',
        toastDarkThemeOn: '🌙 Dark night theme enabled.',
        toastDarkThemeOff: '☀️ Classic parchment theme enabled.',
        optRandomPorts: 'Shuffle harbor types (2:1 / 3:1)',
        optRandomPortsHint: 'Turn off to keep the exact resource harbor shown on each edge in the official rulebook diagram',
        secSeed: 'Board Seed',
        editedTag: '✏️ Edited',
        editedTagTitle: 'This board was manually edited; the seed regenerates the original board',
        btnCopySeedTitle: 'Copy seed with scenario & options to clipboard',
        btnCopyLinkTitle: 'Copy direct link (#seed=...) with scenario & options',
        btnShowQrTitle: 'Show QR code to scan this board at the table',
        qrModalTitle: '📱 Board QR Code',
        qrAriaLabel: 'Board seed QR code',
        qrHintUrl: 'Scan from another phone to open this exact board and rules.',
        qrHintFile: 'In local file mode the QR encodes the exact seed (paste it in "Board Seed"). On GitHub Pages it opens the map directly.',
        qrTooLongErr: '⚠️ Payload is too long to encode as a QR code.',
        tbTabletop: '🎲 Table',
        tbTabletopTitle: 'Tabletop assistant: snake turn-order draw, dice roller, event deck & turn timer',
        ttModalTitle: '🎲 Tabletop Assistant',
        ttTabTurn: '🐍 Turn Order',
        ttTabDice: '🎲 Dice & Events',
        ttTabTimer: '⏱️ Turn Timer',
        ttTimerStart: '▶️ Start',
        ttTimerPause: '⏸️ Pause',
        ttTimerReset: 'Reset timer',
        ttTimerNextTurn: '⏭️ Next turn',
        ttTimerDurationLabel: 'Duration:',
        ttTimerCustomLabel: 'Sec:',
        ttTimerSoundOpt: '🔔 Gentle sound alert (last 15s & time up)',
        ttTimerReady: 'Ready to start the turn.',
        ttTimerRunning: 'Turn in progress…',
        ttTimerWarningSoon: '⏳ Less than 15 seconds left',
        ttTimerTimeUp: '🔔 Time is up!',
        ttTimerTurnNum: 'Turn #{n}',
        ttTimerNextUp: 'Up next: {name}',
        ttTimerNoOrderHint: 'Optional: set players in Turn Order to track the active player automatically.',
        ttPickGroup: 'Load group',
        ttPickGroupNone: '— Pick players —',
        ttCustomNamesOpt: 'Or type comma-separated names (if not using the list):',
        ttCustomNamesReq: 'Type player names separated by commas:',
        ttCustomNamesPh: 'e.g. Ana, Luis, Carlos, Sofia',
        ttDrawBtn: '🎲 Draw snake order (1→N→1)',
        ttManualOrderBtn: '✋ Manual order',
        ttReorderHint: 'use ‹ › to reorder',
        ttMovePrev: 'Move earlier',
        ttMoveNext: 'Move later',
        ttNeedTwoPlayers: '⚠️ Select or enter at least 2 players.',
        ttRound1: 'Round 1 · 1st settlement',
        ttRound2Std: 'Round 2 · 2nd settlement (reverse)',
        ttRound2Ck: 'Round 2 · Starting C&K city (reverse)',
        ttCopyOrder: '📋 Copy order',
        ttOrderCopied: '✅ Turn order copied to clipboard.',
        ttModeDice: '🎲 2 Dice',
        ttModeEvents: '🃏 Events T&B',
        ttModeManual: '✋ Manual (physical)',
        ttRollPrompt: 'Press to roll the dice or draw the next event card.',
        ttManualPrompt: 'Tap the number rolled on your physical dice (2–12).',
        ttManualRecorded: 'Physical roll logged manually',
        ttManualCkLabel: 'C&K die (optional):',
        ttUndoRollBtn: 'Undo last',
        ttRollBtn: '🎲 Roll dice',
        ttDrawCardBtn: '🃏 Draw card',
        ttResetTitle: 'Reset session rolls and reshuffle deck',
        ttHighlightMap: 'Highlight rolled number on board',
        ttTotalRolls: '{n} rolls',
        ttDeckRemaining: '{n} cards left in deck (New Year 5th from bottom)',
        ttNewYearShuffled: '🎉 New Year! Deck reshuffled',
        ttBarbarianPos: 'Barbarian Ship: {n}/7',
        ttBarbarianRaid: 'BARBARIAN ATTACK!',
        ttDistTitle: 'Actual vs. expected distribution (2–12)',
        ttDistLegend: 'Bars = actual · line = expected',
        ttDistAria: 'Dice roll distribution from 2 to 12',
        ngDiceSectionTitle: '🎲 Match dice rolls (optional)',
        ngTimerSectionTitle: '⏱️ Turn timer (optional)',
        ngTimerSelectPlayersHint: 'Select players above to track the active turn.',
        ngAttachDiceSession: 'Attach the {n} rolls logged in the Tabletop Assistant',
        ngDiceNumAria: 'Number of times {n} was rolled',
        ngDiceTotalLabel: 'Total: {n} rolls',
        ngDiceClear: '↺ Clear',
        wdModeKeypad: '✋ Visual keypad',
        wdModeInputs: '⌨️ Edit totals',
        ttRegisterNewGameBtn: '📝 Log new match with these {n} rolls',
        ttSaveExistingSummary: '📌 Save to an already logged match',
        ttSaveExistingBtn: '💾 Save',
        ttSavedToExistingOk: '✅ Dice log saved to the selected match.',
        ttSavedToExistingErr: '⚠️ Could not save the dice log to that match.',
        histRollsWord: 'rolls',
        histDiceSummary: 'View dice distribution ({n} rolls · mode: {top})',
        statsDiceTitle: '🎲 Cumulative Dice Distribution (Actual vs. Expected)',
        statsDiceSub: '{total} rolls across {games} match(es) · Most rolled: {hot} ({hotCount}×) · Least rolled: {cold} ({coldCount}×) · Sevens: {sevensPct}% (expected 16.7%)',
        histShareCardTitle: 'Generate shareable PNG result card',
        toastCardExported: '🖼️ Match result PNG card exported.',
        toastCardError: '⚠️ Could not generate the PNG card.',
        cardTitlePrefix: 'Match Result · Catan',
        cardFooter: 'Catan Board Generator (6th Ed.) · 100% Offline',
        btnApplySeed: 'Load',
        btnApplySeedTitle: 'Load seed (or #seed=... link)',
        recentMapsTitle: '🕘 Recent boards',
        btnClearRecent: 'Clear history',
        recentEmpty: 'Boards you generate will appear here.',
        btnGenerate: '🎲 Generate new board',
        btnDownloadPng: '⤓ PNG',
        btnDownloadPngTitle: 'Download high-resolution PNG image (1600×1200)',
        btnDownloadSvg: '⤓ SVG',
        btnDownloadSvgTitle: 'Download clean vector SVG file',
        btnPrintBoard: '🖨️ Print',
        btnPrintBoardTitle: 'Print tabletop sheet or save as PDF',
        btnRegisterFromSeed: '📝 Log match with this board',
        btnRegisterFromSeedTitle: 'Log a match using this scenario and seed',
        generating: 'Generating…',
        tbNew: '🎲 New',
        tbZoomInTitle: 'Zoom in (+)',
        tbZoomOutTitle: 'Zoom out (-)',
        tbReset: '⟲ Fit',
        tbResetTitle: 'Reset view (0)',
        tbRotate: '↻ Rotate',
        tbRotateTitle: 'Rotate board 60° keeping numbers upright (Shortcut: R)',
        tbHeatmap: '🔥 Heat',
        tbHeatmapTitle: 'Probability heatmap (Shortcut: H)',
        tbPips: '🎯 Pips',
        tbPipsTitle: 'Vertex pips & Top 4 spots (Shortcut: P)',
        tbBuildGuide: '🧩 Setup',
        tbBuildGuideTitle: 'Step-by-step tabletop physical setup mode',
        tbWakeLock: '☀️ Awake',
        tbWakeLockTitle: 'Keep screen awake while setting up the physical board',
        tbHighContrast: '◐ Contrast',
        tbHighContrastTitle: 'High-contrast & colorblind-safe mode (Shortcut: C)',
        tbEdit: '✏️ Edit',
        tbEditTitle: 'Manual edit mode (Shortcut: E · Esc)',
        editCloseTitle: 'Close (Esc)',
        diceStripLabel: '🎲 Highlight roll:',
        diceStripClear: 'Clear',
        ctaGoPlayers: '➕ Add player',
        ctaGoNewGame: '📝 Log match',
        buildGuideStep1: 'Step 1/4 · Frame & Sea',
        buildGuideStep1Dyn: 'Step 1/{max} · Frame & Sea',
        buildGuideStep1Printed: 'Step 1/{max} · Frame & Printed Harbors',
        buildGuideStep2: 'Step 2/4 · Terrains',
        buildGuideStep2Dyn: 'Step 2/{max} · Terrains',
        buildGuideStep3: 'Step 3/4 · Tokens & Robber',
        buildGuideStep3Dyn: 'Step 3/{max} · Tokens & Robber',
        buildGuideStep4: 'Step 4/4 · Harbors & Fisheries',
        buildGuideStep4Fish: 'Step 4/4 · Fisheries',
        buildGuidePrev: '← Prev',
        buildGuideNext: 'Next →',
        buildGuideClose: 'Exit',
        buildGuideAllRows: 'All rows',
        buildGuideRowLabel: 'Row {cur}/{total}',
        fairnessLabel: 'Fairness',
        fairnessOptimal: 'Optimal',
        fairnessGood: 'Good',
        fairnessUneven: 'Uneven',
        fairnessTitle: 'Fairness Score {score}/100 · Vertex variance: {pip} · Max vertex: {max} pips',
        resPipsLabel: 'Pips by resource',
        resPipChipTitle: '{terrain}: {pips} pips across {n} hexes (avg {avg}/hex)',
        fishPipChipTitle: 'Fishing: {pips} pips ({lakes} lake(s) + {fisheries} fisheries)',
        resPipLowSuffix: ' · scarce',
        resPipHighSuffix: ' · abundant',
        printFairnessLead: 'Fairness & pips by resource:',
        toastWakeLockOn: '☀️ Keep-screen-awake enabled for physical board setup.',
        toastWakeLockOff: '🌙 Keep-screen-awake disabled.',
        toastWakeLockUnsupported: 'ℹ️ Your browser does not support automatic screen wake lock.',
        toastHighContrastOn: '◐ High-contrast / colorblind-safe mode enabled (Okabe-Ito palette).',
        toastHighContrastOff: '◐ High-contrast mode disabled.',
        toastRotated: '↻ Board rotated to {deg}° (numbers upright).',
        edCompatSummary: 'ℹ️ 5th vs. 6th Edition Compatibility',
        edCompatHtml: '<b>Own the 5th edition (2015–2024)?</b> This generator models all 76 exact <b>6th edition (2025)</b> templates, and remains ~95% compatible with older sets:<ul class="compat-list"><li><b>Base / 5–6p:</b> In 6th ed. harbors are printed on the border frame pieces: use <i>Official frame</i> or <i>Shuffle pieces</i>. If your older set uses loose harbor tokens, shuffle them on the marked coastal spots.</li><li><b>Seafarers:</b> In 6th ed. the Pirate starts on the outer frame in several scenarios; on 5th ed. place it on an open sea hex and use <i>Shuffle harbor types</i> / <i>Random harbors</i> for loose tokens.</li><li><b>Traders &amp; Barbarians:</b> Components are functionally identical (6th ed. grey wagons = 5th ed. camels/caravans).</li><li><b>Cities &amp; Knights / E&amp;P:</b> Board geometry and VP goals play identically on the table.</li></ul>',
        btnCancelSwap: 'Cancel (Esc)',
        editModalDefaultTitle: 'Edit Hex',
        editModalTerrain: 'CHANGE TERRAIN',
        editModalNumber: 'CHANGE NUMBER',
        btnMoveRobber: '🥷 Move Robber',
        btnRobberHere: '🥷 Robber here ✓',
        btnStartSwap: '🔀 Swap',
        editShowAll: 'Show all terrains ({n})',
        editShowOnlyTpl: 'Show scenario terrains only ({n})',
        editNoNum: 'No #',
        editNoNumTitle: 'This terrain has no number token',
        editHexTitle: 'Edit Hex ({q}, {r})',
        undoTitle: 'Undo edit ({n}) · Ctrl+Z',
        undoEmptyTitle: 'Nothing to undo (Ctrl+Z)',
        redoTitle: 'Redo edit ({n}) · Ctrl+Y',
        redoEmptyTitle: 'Nothing to redo (Ctrl+Y)',
        swapBanner: '🔀 Swap Mode: tap or click another hex to swap it with {icon} {terrain}{num}{coord}.',
        swapCancelled: 'Swap cancelled.',
        swapDone: '🔀 Hexes swapped.',
        footerHtml: 'Interactive Catan Board Generator (V6.1 · 6th Edition 2025).<br>Shortcuts: <b>G</b> new board · <b>H</b> heatmap · <b>P</b> pips · <b>R</b> rotate · <b>C</b> contrast · <b>E</b> edit · <b>Arrows</b>/<b>Enter</b> hexes · <b>+</b>/<b>-</b>/<b>0</b> zoom · <b>Ctrl+Z</b>/<b>Y</b> undo/redo · <b>Esc</b> close.<br>76 official templates: Catan Base, Seafarers (1–9), Cities & Knights, Traders & Barbarians (1–5 + internal & Seafarers combos), Explorers & Pirates (1–5) & Helpers of Catan.<br>Unofficial fan-made tool — CATAN is a registered trademark of CATAN GmbH.',
        subPlayers: 'Players',
        subGroups: 'Groups',
        subNewGame: 'Log Match',
        subHistory: 'History',
        subStats: 'Statistics',
        subBackup: '💾 Backup',
        players3: '3 players',
        players4: '4 players',
        players34: '3–4 players',
        players24: '2–4 players',
        players56: '5–6 players',
        fishNone: '⚪ Disabled',
        fishFull: '🐟 Lakes & Fisheries',
        fishOnly: '🎣 Fisheries only',
        fishLakes: '🌊 Lakes only',
        portOfficialFrame: '📋 Official frame',
        portShuffleFrame: '🔀 Shuffle pieces',
        portOfficial: '📋 Official',
        portRandom: '🎲 Random',
        portHintPrintedOff: 'Official order of the physical border frame pieces (printed harbors).',
        portHintPrintedRnd: 'Shuffles physical border frame pieces while keeping printed harbors attached to each piece.',
        portHintOff: 'Exact 6th edition rulebook placement.',
        portHintRnd: 'Random placement respecting spacing and per-island balance.',
        portHintOnlyRnd: 'This scenario officially uses random harbor placement in the rulebook.',
        summaryOfficialFrame: 'Official frame',
        summaryShuffleFrame: 'Shuffled pieces',
        summaryOfficialPorts: 'Official harbors',
        summaryRandomPorts: 'Random harbors',
        summaryNoPorts: '3:1 trade',
        summaryActiveCount: '{n} active',
        summaryActiveOne: '1 active',
        summaryNone: 'None',
        scenarioNoteLead: '📜 Scenario notes:',
        tooltipToken: 'Token',
        tooltipPips: 'pips',
        tooltipRobber: 'The Robber is here',
        tooltipAxial: 'Axial',
        ariaNumber: 'number {n}',
        ariaRobber: 'Robber here',
        ariaAxial: 'axial {q}, {r}',
        pirateLabel: 'PIRATE',
        trackLairs: 'PIRATE LAIRS',
        trackFish: 'FISH',
        trackSpices: 'SPICES',
        ckBarbarianTrackTitle: 'BARBARIAN ATTACK',
        ckMerchantLabel: 'MERCHANT',
        ckMerchantVp: '+1 VP',
        legendCkBarbarians: '⚔️ Barbarian Track (C&K)',
        legendCkMerchant: '🟣 Merchant (+1 VP · C&K)',
        legendPort31: '3:1 Generic Harbor',
        legendPort21: '2:1 Specialty Harbor',
        legendFishery: 'Fishery',
        legendRiver: 'River (Gold)',
        statsGoalBadge: '🎯 Goal: {vp} VP',
        statsCkBadge: '⚔️ C&K ({pieces} on barbarian track)',
        statsCkNoTrackBadge: '⚔️ C&K (no barbarian track)',
        statsCkTrackOnlyBadge: '⚔️ C&K (barbarian track, no robber)',
        statsRobberPirate: 'Robber & Pirate',
        statsRobberOnly: 'Robber',
        statsCkRec: '✅ Recommended for C&K',
        statsCkNotRec: '⚠ C&K not recommended here',
        statsEntreAmigosBadge: '🤝 Frenemies (+1 VP)',
        statsHarborBadge: '⚓ Harbormaster (+1 VP)',
        statsFriendlyRobberBadge: '🤝 Friendly Robber',
        statsEventCardsBadge: '🃏 Event Cards',
        statsCatanForTwoBadge: '👥 Catan for Two',
        statsHelpersBadge: '🧑‍🤝‍🧑 Helpers',
        statsHelpersWarn: '⚠ Helpers: review Candamir/Vincent',
        statsPortsShort: '⚠ {actual}/{expected} harbors',
        statsPortsRelaxed: '⚠ Tight harbor spacing',
        statsRelaxed: '⚠ Constraints relaxed',
        statsApprox: '⚠ Approximate layout',
        statsPrepSummary: '📜 Scenario setup & notes ({n})',
        statsFogLabel: '🌫️ <b>Face-down stacks:</b>',
        statsHelpersTitle: '🧑‍🤝‍🧑 The 10 Helpers of Catan (A1–A6 stack + 4 display)',
        statsSeedEditedNote: '(base seed, without manual edits)',
        statsLandHexes: '{n} land hexes',
        statsFogHexes: ' · {n} fog',
        statsWaterHexes: ' · {n} sea hexes',
        statsFisheries: ' · {n} fisheries',
        statsNumbersLabel: '{n} number tokens',
        statsNoPortsTrade: '3:1 trade (no harbors)',
        statsPortsCount: '{n} harbors{suffix}',
        statsPortSuffixFrameOff: ' (official frame)',
        statsPortSuffixFrameRnd: ' (shuffled pieces)',
        statsPortSuffixOff: ' (official)',
        statsPortSuffixRnd: ' (random)',
        statsBalance: 'Balance',
        statsSeedLabel: 'Seed',
        statsScoreGood: 'Excellent ({n})',
        statsScoreMid: 'Good ({n})',
        statsScoreLow: 'Uneven ({n})',
        printGoal: 'Goal: {vp} VP',
        printSummaryLead: 'Summary:',
        printRulesLead: 'Scenario rules:',
        printFogLead: 'Face-down stacks:',
        printHelpersLead: 'The 10 Helpers:',
        toastSvgDownloaded: '⤓ Vector SVG board downloaded.',
        toastRecentCleared: '🕘 Recent board history cleared.',
        toastSeedCopied: '📋 Seed copied (includes scenario & options).',
        toastSeedCopiedEdited: '📋 Seed copied · ⚠️ Manually edited board: this seed regenerates the original base board.',
        toastLinkCopied: '🔗 Direct link copied (includes scenario & options).',
        toastLinkCopiedEdited: '🔗 Link copied · ⚠️ Manually edited board: this link regenerates the original base board.',
        toastSwUpdated: '✨ New version ready — reload to get the latest updates.',
        toastPwaInstalled: '📲 App installed on your device.',
        // Stats / Logging / Backup
        editingPlayer: '✏️ Editing player',
        editPlayerTitle: 'Edit player',
        addPlayerTitle: 'Add player',
        playerNamePlaceholder: 'Player name',
        habitualColorLabel: 'Default piece color (optional · pre-selected when logging matches)',
        btnSaveChanges: '💾 Save changes',
        btnAddPlayer: '+ Add player',
        noPlayersYet: 'You haven\'t added any players yet.',
        btnCancel: '✕ Cancel',
        btnCancelEdit: '✕ Cancel edit',
        btnDelete: 'Delete',
        editingGroup: '✏️ Editing group',
        editGroupTitle: 'Edit group',
        createGroupTitle: 'Create group',
        groupNamePlaceholder: 'Group name (e.g. Friday Catan)',
        membersLabel: 'Members',
        btnCreateGroup: '+ Create group',
        addPlayersFirst: 'Add players first.',
        noGroupsYet: 'You haven\'t created any groups yet.',
        groupValidationMsg: 'Enter a group name and select at least one player.',
        deletedPlayer: '(deleted)',
        editingGameBanner: '✏️ Editing logged match ({date})',
        noDate: 'No date',
        gameDataTitle: 'Match details',
        dateLabel: 'Date',
        boardUsedLabel: 'Board used',
        unspecifiedOpt: '(unspecified)',
        expansionRulesLabel: 'Scenario / Rules Played',
        seedOptionalLabel: 'Board Seed (optional)',
        groupOptionalLabel: 'Group (optional)',
        chooseManualOpt: '— Pick players manually —',
        targetVpLabel: '🎯 Victory Point Goal',
        playersInGameTitle: 'Players in this match',
        rulesVariantsTitle: 'Rules, Variants & Mini-expansions',
        statsByPlayerTitle: 'Player scores & stats',
        btnUpdateGame: '💾 Update match',
        btnSaveGame: '💾 Save match',
        selectPlayersHint: 'Select the players for this match.',
        selectAtLeastOne: 'Select at least one player.',
        noColorOpt: '— No color —',
        dupColorMsg: 'Two players cannot use the same piece color ({color}) in the same match.',
        noGamesYet: 'No matches logged yet.',
        noStatsPlayers: 'Add players and log matches to view statistics.',
        filterGroup: 'Group',
        allGroups: 'All groups',
        noGroupOpt: '(No group)',
        filterExpansion: 'Expansion',
        allExpansions: 'All expansions',
        filterFrom: 'From',
        filterTo: 'To',
        showingGames: 'Showing <b>{shown}</b> of {total} {unit}',
        gameSingular: 'match',
        gamePlural: 'matches',
        btnClearFilters: '✕ Clear',
        noFilteredGames: 'No matches match the selected filters.',
        kpiGames: 'Matches',
        kpiLeader: 'Wins leader',
        kpiAvgGoal: 'Avg Goal %',
        kpiFavMode: 'Favorite mode',
        chartWinRate: '🏆 Win Rate',
        chartWinRateSubSome: 'Players with ≥1 win only · {n} without wins yet',
        chartWinRateSubAll: 'Sorted by win % (all active players have ≥1 win)',
        chartWinRateEmpty: 'No player has logged a win under the current filters.',
        chartAvgGoal: '🎯 Average Performance (Goal % · VP)',
        chartColorWins: '🎨 Wins by Piece Color',
        chartColorLeader: 'Sorted by win % · Leader: <b>{name}</b> ({pct}%)',
        chartColorUsage: '🎨 Usage & Performance by Color',
        chartColorUsageSubPrefix: 'Sorted by matches used · Most frequent:',
        chartTrend: '📈 Goal % Trend (last {n} matches)',
        chartMetaWord: 'goal',
        chartUntagged: ' · {n} untagged',
        matrixTitle: '🧩 Player × Color Matrix',
        matrixSub: 'Sorted by matches · Wins/Matches and % per color (gold = ≥50%)',
        h2hTitle: '⚔️ Head-to-Head',
        h2hSub: 'Matches where both players played together',
        h2hEmpty: '<b>{a}</b> and <b>{b}</b> haven\'t played together under the current filters.',
        h2hDuelSingular: 'match',
        h2hDuelPlural: 'matches',
        h2hTies: ' · {n} ties',
        h2hDirectWins: 'Direct wins',
        h2hOtherWinner: '{n} other player',
        h2hAvgVp: 'Avg VP together',
        h2hAvgGoal: 'Avg Goal % together',
        h2hRecentTitle: 'Recent shared matches',
        colPlayer: 'Player',
        colColor: '🎨 Color',
        colFavColor: '🎨 Fav. Color',
        colGames: 'Matches',
        colWins: 'Wins',
        colWinPct: 'Win %',
        colGoalPct: 'Goal %',
        colAvgPts: 'Avg VP',
        colCities: 'Cities',
        colHarborSett: '⚓ Harbor Sett.',
        colSettlements: 'Settlements',
        colMetropolis: '🏛️ Metrop.',
        colCampeador: '🛡️ Defender',
        colEntreAmigos: '🤝 Frenemies',
        colForeignIslands: '🏝️ Foreign Isl.',
        colMerchants: '💼 Merch.',
        colImprenta: '📜 Printer',
        colConstitucion: '📜 Const.',
        colKnights: '⚔️ Knights',
        colMonopolies: '💰 Monopolies',
        colInventions: '📜 Year of P.',
        colRoadCards: '🛣️ Road Bldg.',
        colVpDev: '🏛️ VP Cards',
        colDevTotal: 'Total Dev.',
        colPoints: 'Total VP',
        colWinner: '🏆 Winner',
        stepDecAria: 'Decrease value',
        stepIncAria: 'Increase value',
        tbShortcutsOn: '⌨️ Keys',
        tbShortcutsOff: '⌨️ Keys Off',
        tbShortcutsTitle: 'Enable or disable single-key shortcuts (G, H, P, R, C, E)',
        toastShortcutsOn: '⌨️ Keyboard shortcuts enabled',
        toastShortcutsOff: '⌨️ Single-key shortcuts disabled',
        statsFisheriesShort: 'Fisheries: {actual}/{expected}',
        buildGuidePrevRow: 'Previous row',
        buildGuideNextRow: 'Next row',
        toastCopySeedFallback: 'Could not copy automatically. Seed: {seed}',
        toastCopyLinkFallback: 'Could not copy link. Use #seed={seed}',
        confirmDiscardEdits: 'You have manual edits on this board. Generate a new map and discard them?',
        toastPngExportErr: '⚠️ Could not export PNG image.',
        toastPngBlobErr: '⚠️ Could not generate PNG blob.',
        btnReloadNow: '🔄 Reload',
        confirmReloadWithDraft: 'You have an active match draft open. Reload now to apply the new version?',
        initErrorMsg: 'An error occurred while initializing the app. Try reloading the page.',
        errSaveDraftPreserved: 'Could not save the game. Your draft is preserved — retry or export a backup.',
        chartBarFallbackTitle: 'Bar chart',
        backupTitle: '💾 Data Backup',
        backupDesc: 'Your players, groups, and matches are stored locally on this device. Export a JSON backup periodically to keep them safe or transfer them between devices.',
        backupUnsaved: 'Not backed up',
        backupLast: 'Last backup',
        backupEngine: 'Local engine',
        backupNever: 'Never',
        btnExportBackup: '⤓ Export backup (JSON)',
        importTitle: '⤒ Import backup',
        importMerge: '<b>Merge</b> — adds missing entries. Players with the same name are unified.',
        importReplace: '<b>Replace all</b> — replaces current data with the file (auto-saves a safety copy first).',
        btnImportBackup: '📂 Choose backup file…',
        cloudTitle: '☁️ Cloud Sync (optional)',
        cloudDesc: 'Your data is always saved locally first. Optionally sign in to sync players, groups, and matches between PC and mobile.',
        cloudUnconfiguredHint: '100% local mode active. Once you connect your Firebase project (free Spark plan) in firebaseClient.js, you can sign in here to sync across devices.',
        cloudStatusLocal: '💾 Local only',
        cloudStatusSynced: '☁️ Synced',
        cloudStatusSyncing: '🔄 Syncing…',
        cloudStatusPending: '⏳ {n} pending',
        cloudStatusError: '⚠️ Sync error',
        cloudBtnGoogle: '🔵 Continue with Google',
        cloudBtnEmail: '✉️ Sign in with Email',
        cloudBtnSyncNow: '🔄 Sync now',
        cloudBtnSignOut: 'Sign out',
        cloudBtnDeleteAccount: '🗑️ Delete cloud account',
        cloudLastSync: 'Last sync',
        cloudSyncPrefsLabel: 'Sync preferences (language, dark theme, high contrast)',
        cloudPrivacyLink: 'Privacy Policy',
        cloudAuthSignInTitle: '✉️ Sign in with Email',
        cloudAuthSignUpTitle: '✉️ Create account with Email',
        cloudEmailLabel: 'Email address',
        cloudPasswordLabel: 'Password (min. 6 characters)',
        cloudBtnSignInEmail: 'Sign in',
        cloudBtnCreateAccount: 'Create account',
        cloudSwitchToSignUp: "Don't have an account? Create one",
        cloudSwitchToSignIn: 'Already have an account? Sign in',
        cloudForgotPwd: 'Forgot password?',
        cloudErrNeedEmail: 'Enter your email address first.',
        cloudErrCredentials: 'Enter a valid email and a password of at least 6 characters.',
        cloudErrGeneric: 'Authentication could not be completed.',
        cloudToastSignedIn: '✅ Signed in and synced.',
        cloudToastSynced: '✅ Sync complete.',
        cloudToastOffline: '⏳ Offline: changes will upload automatically once back online.',
        cloudToastSignedOut: 'Signed out.',
        cloudToastResetSent: '✉️ Password reset email sent.',
        cloudToastDeleted: '🗑️ Cloud account and cloud data deleted (local copy preserved).',
        cloudToastAuthErr: '⚠️ Account/sync error: {msg}',
        cloudSignOutClearPrompt: 'Do you also want to CLEAR local data on this device on sign out?\n\nPress OK to clear local data (shared PC) or Cancel to keep your offline copy.',
        cloudDeleteConfirm: '⚠️ This permanently deletes your cloud account and all cloud data (your local copy stays intact). Continue?',
        cloudMergeNameCollisionPrompt: 'Players with the same name were found locally and in the cloud ({names}).\n\nMerge them to avoid duplicates? (OK = Merge, Cancel = Keep separate)',
        cloudConflictsNote: '{n} sync conflict backup(s) were saved on this device.',
        confirmSure: 'Sure?',
        ckHintRec: '✅ Recommended with C&K (6th ed. p. 12) · Robber/Pirate on barbarian track · +2 VP',
        ckHintSeafarersOther: '⛵ Main-island scenario suitable with C&K (6th ed. p. 12) · Robber/Pirate on barbarian track · +2 VP',
        ckHintNotRec: '⚠ Not recommended by 6th ed. (p. 12): fog or many small islands empower barbarians',
        ckHintDefault: '6th ed.: Robber/Pirate start off-board (barbarian track) · +2 VP in Seafarers',
        ckHintFishermen: '🐟 Fishing + C&K (official PDF): 3 fish steal resource/commodity · 4 take resource · 7 progress card · Goal: 13 VP (14 Boot)',
        ckHintRivers: '🌊 Rivers + C&K (official PDF): +1 gold per initial river settlement/city · 5 gold prevents pillage · Diplomacy cannot remove bridges · Goal: 13 VP',
        ckHintBarbarianAttack: 'No C&K barbarian track/ship · C&K knights at castle · 3 prisoners = 1 VP · Goal: 13 VP',
        ckHintTradersBarbarians: '3–4p: remove 1 forest instead of 1 field · Uses barbarian track · No dev cards · Goal: 15 VP',
        ckHintCaravans: 'Vote with brick/wood · Robber enters after 1st barbarian attack · Goal: 15 VP',
        ckHintTbDefault: 'Official T&B + C&K (6th ed.) · Robber on barbarian track · Goal: 13 VP',
        qualityGood: 'Excellent',
        qualityMid: 'Good',
        qualityLow: 'Uneven',
        qualityUneval: 'Not evaluated',
        numbersDualLabel: '{n} number tokens (with dual tokens)',
        navTbGroupBase: '⛵ Seafarers only',
        navTbGroupRios: '🏞️ + Rivers',
        navTbGroupCaravanas: '🐪 + Caravans',
        navTbGroupBarbaros: '⚔️ + Barbarian Att.',
        navTbGroupMercaderes: '🛒 + T&B',
        tbSubGroupBase: '📜 Base scenarios (1–5)',
        tbSubGroupCombos: '🔀 Combined T&B scenarios (3–4p)',
        tbSubGroupToNav: '⛵ + Seafarers ↗',
        ckSubGroupBase: '🏠 Base Game (Standard)',
        ckSubGroupNav: '⛵ + Seafarers (suitable)',
        ckSubGroupTb: '🏰 + T&B (1–5)',
        fishNoLakeHint: 'Official 3–4p rule: this scenario uses coastal fishery tiles only (no Lake).',
        noteFishCaravanas: '🐟 <b>Fishing + Merchant Trains:</b> The Lake replaces 1 forest hex next to the Oasis, and 12 stacks on 2 (2/12). Goal: 12 VP (13 with Old Boot).',
        noteFishAtaqueBarbaros: '🐟 <b>Fishing + Barbarian Attack:</b> No Lake. Spend 2 fish to move a knight up to 5 edges (no robber). Cannot spend fish on conquered hex edges. Goal: 12 VP (13 with Old Boot).',
        noteFishMercaderes: '🐟 <b>Fishing + Traders & Barbarians:</b> No Lake. Spend 2 fish to gain +2 wagon MPs (as if 1 grain). Reduced goal: 12 VP (13 with Old Boot).',
        summaryFishermen: 'Fishermen',
        recentLoadTitle: 'Load {seed}',
        legendGold: 'Gold River (blue river on gold hex)',
        legendFogParrot: '🦜 Parrot Region (face-down)',
        legendFogGoose: '🪿 Goose Region (face-down)',
        legendEpCoast: '🟢 Starting Harbor Settlement Coast',
        legendRiverBridge: '🌉 River & bridge site',
        legendClothVillage: '🧵 Cloth village (2 cloth = 1 VP)',
        legendTribalReward: '🏆/🃏 Forgotten Tribe reward',
        legendPirateFortress: '🏴‍☠️ Pirate fortress & route',
        legendWonderSite: '🧱/🌉/🗼 Wonder build site',
        noteEntreAmigos: '🤝 <b>Frenemies:</b> Earn favor tokens by gifting resources, connecting opponents\' roads, or moving the robber kindly (+1 VP to goal).',
        noteEventCardsCk: '🃏 <b>Event Cards + C&K:</b> Shuffle 36 cards, put 5 under New Year; also roll the event die and red die.',
        noteEventCards: '🃏 <b>Event Cards:</b> Shuffle 36 cards, place 5 under New Year, and use the deck instead of dice.',
        noteCatanForTwo: '👥 <b>Catan for Two:</b> 5 trade tokens per player (10 supply), 2 neutral starting settlements, and 2 distinct production rolls per turn.',
        noteCatanForTwoCk: '👥 <b>Catan for Two + C&K:</b> 2 full Roll+Production phases (distinct totals), neutral knights (max strong, never active), remove your knight for 1/2/3 trade tokens, and split Forced Trade (resources 1× / commodities 2×).',
        noteCkPescadores: '🐟 <b>Fishing + C&K:</b> Fish ≠ resources/commodities (Science lvl 3 triggers if only fish gained). 3 fish steal resource/commodity · 4 take resource (no commodity) · 7 take progress card. Goal: 13 VP (14 with Old Boot).',
        noteCkRios: '🌊 <b>Rivers + C&K:</b> +1 gold per starting settlement/city on a river tile (setup only). Gold buys resources only (max 2/turn); Science lvl 3 triggers if only gold gained. Knights cross/displace across bridges; pay 5 gold to prevent pillage; Diplomacy cannot remove bridges.',
        noteCkCaravanas: '🐪 <b>Merchant Trains + C&K:</b> Robber enters after the 1st barbarian attack. Bid <b>brick and/or wood</b> instead of wool/grain during voting. Goal: 15 VP.',
        noteCkAtaqueBarbaros: '⚔️ <b>Barbarian Attack + C&K:</b> Do not use C&K barbarian track/ship or T&B knights/dev cards. Ship die & city improvements land barbarians on coast. Metropolis cannot be conquered (4 VP). C&K knights act at End of Turn; <b>3 prisoners = 1 VP</b>. Goal: 13 VP.',
        noteCkMercaderes4: '🚛 <b>Traders & Barbarians + C&K (3–4p):</b> Remove <b>1 forest instead of 1 field</b> (4 fields, 3 forests) and use the C&K barbarian track (both barbarian ship and 3 path barbarians apply). No dev cards; active knights drive away path barbarians. Goal: 15 VP.',
        noteCkMercaderes6: '🚛 <b>Traders & Barbarians + C&K (5–6p):</b> Uses the C&K barbarian track (both barbarian ship and 3 path barbarians apply). No dev cards; coins buy resources only; active knights drive away path barbarians. Goal: 15 VP.',
        officialVpBadge: 'Official ({vp} VP)',
        officialVpBadgeExtras: 'Official ({vp} VP · {extras})',
        toastSeedLoaded: '🗺️ Scenario, options, and seed loaded.',
        toastUnknownTpl: '⚠️ Scenario "{id}" in this seed does not exist in this generator.',
        toastOldSeedVer: '⚠️ This seed was created with generator version {v} (current: {cur}). The board may differ from the original.',
        toastExactRestored: '🗺️ Exact board restored{title}.',
        addPlayerBeforeGame: 'Add at least one player before logging a match.',
        ngOptPortCaptain: '⚓ Harbormaster (+1 VP to goal, worth 2 VP)',
        ngOptEntreAmigos: '🤝 Frenemies mini-expansion (+1 VP)',
        ngOptBotaVieja: '🐟 Fishermen of Catan (includes Old Boot)',
        ngOptFriendlyRobber: '🤝 Friendly Robber (T&B)',
        ngOptEventCards: '🃏 Event Cards (T&B)',
        ngOptCatanForTwo: '👥 Catan for Two (T&B)',
        ngOptHelpers: '🧑‍🤝‍🧑 Helpers of Catan',
        colCitiesNoMet: 'Cities (no metrop.)',
        colMissionVp: '🧭 Mission VP',
        colMissionBonuses: '🏅 Mission Bonuses',
        colBoot: '👢 Boot',
        colBootAggTitle: '👢 Old Boot: times finished match holding it (+1 VP to goal; 🏆 = wins while holding it)',
        colBootCellTitle: 'Finished with the Old Boot {n} time(s)',
        colBootCellWinsTitle: 'Finished with the Old Boot {n} time(s) ({w} win(s) while holding it)',
        colLongestRoad: '🛣️ Longest Road',
        colLargestArmy: '⚔️ Largest Army',
        colPortCaptain: '⚓ Harbormaster',
        colGoalPctShort: 'Goal %',
        histEditGame: 'Edit match',
        histViewExactMap: 'View the exact board from this match',
        histRegenMap: 'Regenerate board from seed (approximate)',
        histPlayedColor: 'Played with {color} pieces',
        histFishermen: '🐟 Fishermen',
        histEvents: '🃏 Events',
        histForTwo: '👥 For Two',
        histHelpers: '🧑‍🤝‍🧑 Helpers',
        histFrenemies: '🤝 Frenemies',
        histFriendlyRobber: '🤝 Friendly Robber',
        statsClickToSort: 'Click to sort',
        statsNoColorsYet: 'No piece colors logged in matches yet',
        toastBackupReminder: '💾 You have {n} unbacked-up matches. Export a backup in the 💾 Backup tab.',
        toastBackupExported: '✅ Backup exported: {p} players, {g} groups, and {m} matches.',
        toastInvalidJson: '❌ File is not valid JSON.',
        toastInvalidBackup: '❌ File does not look like a Catan Generator backup.',
        toastNewerBackup: '⚠️ Backup comes from a newer generator version; some data may not appear.',
        confirmReplaceBackup: 'ALL current data ({p0} players, {m0} matches) will be replaced by the file ({p1} players, {m1} matches). Continue?',
        toastBackupReplaced: '✅ Data replaced: {p} players, {g} groups, and {m} matches.',
        toastBackupMerged: '✅ Imported: {p} new players, {g} groups, and {m} matches.',
        toastBackupMergedSkipped: '✅ Imported: {p} new players, {g} groups, and {m} matches ({s} already existed).',
        noHabitualColorOpt: 'No default color',
        noHabitualColorShort: 'No color',
        dupPlayerNameMsg: '⚠️ A player named "{name}" already exists.',
        playerCardSummary: '{g} matches · {w} wins',
        playerCardNoGames: 'No matches logged yet',
        confirmDeletePlayerWithGames: 'Delete? ({n} games)',
        rematchBanner: '🔁 Rematch: players, board, and variants prefilled with today\'s date.',
        btnQuickAddPlayer: '+ Quick player',
        btnAddShort: 'Add',
        captureModeAria: 'Score entry mode',
        captureQuick: '⚡ Quick',
        captureDetailed: '📊 Detailed',
        colExtraVp: '± Scen.',
        colExtraVpPos: '+ Scen.',
        colExtraVpTitle: 'Bonus or penalty scenario VP (Rivers +1/-2, Custom)',
        colExtraVpPosTitle: 'Scenario bonus VP (Cloth, Forgotten Tribe, Caravans, Barbarians, Traders)',
        errMaxSettlements: '⚠️ {name} cannot exceed 5 settlements on the board.',
        errMaxCities: '⚠️ {name} cannot exceed 4 city pieces on the board (cities + metropolises).',
        errMaxMetropolisTotal: '⚠️ There can be at most 3 metropolises in total across the whole match.',
        errMaxVpDevTotal: '⚠️ There are at most 5 VP development cards in total in the deck.',
        errMaxMissionBonusesTotal: '⚠️ There can be at most {max} mission bonus tiles in total in this scenario.',
        warnNoWinnerConfirm: '⚠️ No winner selected. Check a winner or click Save again to log without a winner.',
        histSearchLabel: 'Search',
        histSearchPlaceholder: 'Player, board, or seed…',
        histRematchTitle: 'Rematch: prefill these players and board in a new match'
      }
    };

    function getLang() {
      return SUPPORTED_LANGS.includes(appState.lang) ? appState.lang : 'es';
    }

    function detectInitialLang() {
      try {
        const saved = typeof localStorage !== 'undefined' ? localStorage.getItem('catan_lang') : null;
        if (saved && SUPPORTED_LANGS.includes(saved)) return saved;
      } catch (_) {}
      try {
        if (typeof navigator !== 'undefined' && typeof navigator.language === 'string') {
          return navigator.language.toLowerCase().startsWith('en') ? 'en' : 'es';
        }
      } catch (_) {}
      return 'es';
    }

    function setLang(lang) {
      const next = SUPPORTED_LANGS.includes(lang) ? lang : 'es';
      appState.lang = next;
      try {
        if (typeof localStorage !== 'undefined') localStorage.setItem('catan_lang', next);
      } catch (_) {}
      return next;
    }

    function t(key, vars = null) {
      const lang = getLang();
      let str = (I18N[lang] && I18N[lang][key] !== undefined)
        ? I18N[lang][key]
        : (I18N.es[key] !== undefined ? I18N.es[key] : key);
      if (vars && typeof vars === 'object') {
        Object.entries(vars).forEach(([k, v]) => {
          str = str.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
        });
      }
      return str;
    }

    function tTerrain(resKey) {
      if (getLang() === 'en' && TERRAIN_EN[resKey]) return TERRAIN_EN[resKey];
      return (RESOURCE_META[resKey] && RESOURCE_META[resKey].terrain) || resKey || '';
    }

    function tColor(idOrMeta) {
      const meta = (idOrMeta && typeof idOrMeta === 'object') ? idOrMeta : getPieceColorMeta(idOrMeta);
      if (!meta) return '';
      return getLang() === 'en' ? (COLOR_EN[meta.id] || meta.name) : meta.name;
    }

    function tColorAbbr(idOrMeta) {
      const meta = (idOrMeta && typeof idOrMeta === 'object') ? idOrMeta : getPieceColorMeta(idOrMeta);
      if (!meta) return '';
      return getLang() === 'en' ? (meta.abbrEn || meta.abbr || meta.id.slice(0, 2).toUpperCase()) : (meta.abbr || meta.id.slice(0, 2).toUpperCase());
    }

    function tExpansion(expKey) {
      if (!expKey) return '';
      return getLang() === 'en' ? (EXPANSION_NAME_EN[expKey] || expKey) : expKey;
    }

    function tExpansionTab(exp) {
      if (getLang() === 'en' && EXPANSION_TAB_EN[exp.id]) return EXPANSION_TAB_EN[exp.id];
      return { label: exp.label, desc: exp.desc };
    }

    function tFamily(fam) {
      if (getLang() === 'en' && FAMILY_EN[fam.id]) return FAMILY_EN[fam.id];
      return { label: fam.label, sublabel: fam.sublabel };
    }

    function tTemplateLabel(tplOrId) {
      if (!tplOrId) return '';
      const id = typeof tplOrId === 'string' ? tplOrId : tplOrId.id;
      if (getLang() === 'en' && TEMPLATE_LABEL_EN[id]) return TEMPLATE_LABEL_EN[id];
      return typeof tplOrId === 'string' ? tplOrId : (tplOrId.label || id);
    }

    function tTemplateNote(tpl) {
      if (!tpl) return '';
      if (getLang() === 'en' && TEMPLATE_NOTE_EN[tpl.id]) return TEMPLATE_NOTE_EN[tpl.id];
      return tpl.rulesNote || '';
    }

    function tTemplateFog(tpl) {
      if (!tpl) return '';
      if (getLang() === 'en' && TEMPLATE_FOG_EN[tpl.id]) return TEMPLATE_FOG_EN[tpl.id];
      return tpl.fogStackNote || '';
    }

    function tHelper(h) {
      if (getLang() === 'en' && HELPERS_EN[h.name]) {
        return { name: h.name, slot: HELPERS_EN[h.name].slot, desc: HELPERS_EN[h.name].desc };
      }
      return h;
    }

    function tRuleViolation(code, fallbackLabel) {
      if (getLang() === 'en' && RULE_VIOLATION_EN[code]) return RULE_VIOLATION_EN[code];
      return fallbackLabel || code;
    }

    function applyStaticTranslations() {
      if (typeof document === 'undefined') return;
      const lang = getLang();
      if (document.documentElement) document.documentElement.lang = lang;
      document.title = t('pageTitle');

      document.querySelectorAll('[data-i18n]').forEach(el => {
        const k = el.dataset.i18n;
        if (k) el.textContent = t(k);
      });
      document.querySelectorAll('[data-i18n-html]').forEach(el => {
        const k = el.dataset.i18nHtml;
        if (k) el.innerHTML = t(k);
      });
      document.querySelectorAll('[data-i18n-title]').forEach(el => {
        const k = el.dataset.i18nTitle;
        if (k) el.title = t(k);
      });
      document.querySelectorAll('#langSwitcher button[data-lang]').forEach(btn => {
        const active = btn.dataset.lang === lang;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
    }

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

    // >>> MODULE: src/renderer/svg.js
    // ============================================================
    // RENDERIZADO SVG POR CAPAS E INTERACTIVIDAD DE VISTA PREVIA
    // ============================================================

    function getBoardRows(board) {
      if (!board || !Array.isArray(board.hexes)) return [];
      const buckets = new Map();
      board.hexes.forEach(h => {
        if (board.resourceAssignment && board.resourceAssignment[h.id] === 'water') return;
        const key = Math.round(h.y / 12);
        if (!buckets.has(key)) buckets.set(key, { y: h.y, hexIds: [] });
        buckets.get(key).hexIds.push(h.id);
      });
      return Array.from(buckets.values())
        .sort((a, b) => a.y - b.y)
        .map(b => b.hexIds);
    }

    function rotateBoard(deltaDeg) {
      const cur = appState.viewState.rotation || 0;
      appState.viewState.rotation = ((cur + deltaDeg) % 360 + 360) % 360;
      renderCurrentBoard();
      return appState.viewState.rotation;
    }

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

    function renderBoardFrameSVG(board, frame, hc = false, highlightFramePieces = false) {
      if (!frame || !frame.outerVertices.length) return '';
      const outerPath = 'M ' + frame.outerVertices.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' L ') + ' Z';
      const innerPath = frame.innerPoints.length
        ? 'M ' + frame.innerPoints.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' L ') + ' Z'
        : '';
      const ringPath = innerPath ? `${outerPath} ${innerPath}` : outerPath;

      let svg = '';
      // Base del marco con sombra exterior y degradado marino oficial
      svg += `<path d="${ringPath}" fill="url(#grad-frame-sea)" fill-rule="evenodd" filter="url(#frameShadow)"/>`;
      svg += `<path d="${ringPath}" fill="url(#frameWavePattern)" fill-rule="evenodd" opacity="${hc ? '0.18' : '0.28'}" pointer-events="none"/>`;

      // Costa arenosa impresa en el marco frontal (Catán Básico, 5–6j y Mercaderes y Bárbaros)
      if (frame.coastline && innerPath) {
        svg += `<g clip-path="url(#clip-frame-ring)" pointer-events="none">
          <path d="${innerPath}" fill="none" stroke="${hc ? '#E6F7FF' : '#B7E4F4'}" stroke-width="${hc ? '21' : '20'}" stroke-linejoin="round" opacity="${hc ? '0.68' : '0.48'}"/>
          <path d="${innerPath}" fill="none" stroke="${hc ? '#FFF4C2' : '#E8D6A2'}" stroke-width="${hc ? '12.5' : '11.5'}" stroke-linejoin="round" opacity="0.98"/>
          <path d="${innerPath}" fill="none" stroke="${hc ? '#041521' : '#C5A96A'}" stroke-width="${hc ? '2.6' : '3.2'}" stroke-linejoin="round" opacity="0.92"/>
        </g>`;
      } else if (innerPath) {
        // Borde interior limpio del marco de mar abierto (Navegantes y E&P)
        if (hc) {
          svg += `<path d="${innerPath}" fill="none" stroke="#041521" stroke-width="4" stroke-linejoin="round" opacity="0.92" pointer-events="none"/>`;
          svg += `<path d="${innerPath}" fill="none" stroke="#F0E442" stroke-width="1.9" stroke-linejoin="round" opacity="0.88" pointer-events="none"/>`;
        } else {
          svg += `<path d="${innerPath}" fill="none" stroke="#093852" stroke-width="2" stroke-linejoin="round" opacity="0.7" pointer-events="none"/>`;
        }
      }

      // Uniones de piezas tipo rompecabezas (resaltadas en Alto Contraste y en Paso 1 de Armar)
      frame.seams.forEach(s => {
        const d = buildPuzzleSeamPath(s.pOut, s.pIn, s.flip);
        if (hc) {
          svg += `<path class="frame-seam-hc" d="${d}" fill="none" stroke="#041521" stroke-width="5.2" opacity="0.96" stroke-linecap="round" pointer-events="none"/>`;
          svg += `<path class="frame-seam-hc" d="${d}" fill="none" stroke="#F0E442" stroke-width="2.4" opacity="0.98" stroke-linecap="round" pointer-events="none"/>`;
        } else if (highlightFramePieces) {
          svg += `<path d="${d}" fill="none" stroke="#041521" stroke-width="3.6" opacity="0.85" stroke-linecap="round" pointer-events="none"/>`;
          svg += `<path d="${d}" fill="none" stroke="#E0B65A" stroke-width="1.6" opacity="0.9" stroke-linecap="round" pointer-events="none"/>`;
        } else {
          svg += `<path d="${d}" fill="none" stroke="#7AD2F4" stroke-width="2.2" opacity="0.22" stroke-linecap="round" pointer-events="none"/>`;
          svg += `<path d="${d}" fill="none" stroke="#06293E" stroke-width="1.35" opacity="0.65" stroke-linecap="round" pointer-events="none"/>`;
        }
      });

      // Pistas de misión integradas en el marco de Exploradores y Piratas
      if (frame.kind === 'ep' && board.template && Array.isArray(board.template.missions)) {
        const is56 = board.template.playerCount === '6';
        const dots = is56 ? 8 : 6;
        if (board.template.missions.includes('lairs')) {
          svg += renderMissionTrackOnSide(frame.sides.N, t('trackLairs'), '🏴‍☠️', '#E0B65A', 0.56, 0.96, dots);
        }
        if (board.template.missions.includes('fish')) {
          svg += renderMissionTrackOnSide(frame.sides.NE, t('trackFish'), '🐟', '#38BDF8', 0.16, 0.84, dots);
        }
        if (board.template.missions.includes('spices')) {
          svg += renderMissionTrackOnSide(frame.sides.SE, t('trackSpices'), '🌶️', '#4ADE80', 0.16, 0.84, dots);
        }
      }

      // Bisel y contorno exterior del marco
      if (hc) {
        svg += `<path class="frame-outer-hc" d="${outerPath}" fill="none" stroke="#041521" stroke-width="5.4" stroke-linejoin="round" pointer-events="none"/>`;
        svg += `<path class="frame-outer-hc" d="${outerPath}" fill="none" stroke="#F0E442" stroke-width="2.6" opacity="0.96" stroke-linejoin="round" pointer-events="none"/>`;
      } else if (highlightFramePieces) {
        svg += `<path d="${outerPath}" fill="none" stroke="#052130" stroke-width="3.2" stroke-linejoin="round" pointer-events="none"/>`;
        svg += `<path d="${outerPath}" fill="none" stroke="#E0B65A" stroke-width="1.6" opacity="0.72" stroke-linejoin="round" pointer-events="none"/>`;
      } else {
        svg += `<path d="${outerPath}" fill="none" stroke="#62C2E8" stroke-width="1.6" opacity="0.35" stroke-linejoin="round" pointer-events="none"/>`;
        svg += `<path d="${outerPath}" fill="none" stroke="#052130" stroke-width="2.8" stroke-linejoin="round" pointer-events="none"/>`;
      }
      return svg;
    }

    const DARK_LABEL_TERRAINS = new Set(['wood', 'brick', 'ore', 'gold', 'swamp', 'castle', 'fog', 'fogParrot', 'fogGoose', 'council']);
    let _cachedStaticSvgDefs = null;

    function getStaticSvgDefs() {
      if (_cachedStaticSvgDefs !== null) return _cachedStaticSvgDefs;
      let s = '';
      Object.keys(HEX_FILL_HEX).forEach(res => {
        s += `<radialGradient id="grad-${res}" cx="35%" cy="30%" r="75%"><stop offset="0%" stop-color="${HEX_FILL_LIGHT[res]}"/><stop offset="100%" stop-color="${HEX_FILL_HEX[res]}"/></radialGradient>`;
      });
      s += `<linearGradient id="grad-frame-sea" x1="15%" y1="0%" x2="85%" y2="100%"><stop offset="0%" stop-color="#1E82B5"/><stop offset="50%" stop-color="#146797"/><stop offset="100%" stop-color="#0E4E76"/></linearGradient>`;
      s += `<pattern id="frameWavePattern" width="44" height="22" patternUnits="userSpaceOnUse"><path d="M 0 11 Q 11 6 22 11 T 44 11" fill="none" stroke="#8AD8F8" stroke-width="1.1" opacity="0.55"/></pattern>`;
      s += `<radialGradient id="grad-token" cx="35%" cy="30%" r="75%"><stop offset="0%" stop-color="#FBF3DC"/><stop offset="100%" stop-color="#E7D6A8"/></radialGradient>`;
      s += `<filter id="frameShadow" x="-15%" y="-15%" width="130%" height="130%"><feDropShadow dx="0" dy="5" stdDeviation="6" flood-color="#000" flood-opacity="0.48"/></filter>`;
      s += `<filter id="hexShadow" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="2" stdDeviation="2.5" flood-color="#000" flood-opacity="0.35"/></filter>`;
      s += `<filter id="glowSelect" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="0" stdDeviation="4" flood-color="#E0B65A" flood-opacity="0.9"/></filter>`;
      _cachedStaticSvgDefs = s;
      return s;
    }

    function getCachedBoardFrame(board) {
      const variantKey = board.selectedVariant?.variantName || '';
      const key = `${board.template?.id || ''}:${board.hexes?.length || 0}:${variantKey}`;
      if (board._cachedFrame && board._cachedFrameKey === key) return board._cachedFrame;
      const frame = computeBoardFrame(board.hexes, board.template);
      board._cachedFrame = frame;
      board._cachedFrameKey = key;
      return frame;
    }

    function buildHeatmapLayerSvg(board, hc) {
      const { hexes, resourceAssignment, numberAssignment } = board;
      let heatmapSvg = '';
      hexes.forEach(hex => {
        const res = resourceAssignment[hex.id];
        if (res === 'water') return;
        const num = numberAssignment[hex.id];
        if (!num || isNoNumberHex(res, hex.id, board.template)) return;
        const points = hexCorners(hex).map(c => c.x.toFixed(1) + ',' + c.y.toFixed(1)).join(' ');
        const p = effectivePipCount(num, board.template);
        if (hc) {
          const hcFill = p >= 5 ? 'rgba(213,94,0,0.48)' : p >= 3 ? 'rgba(240,228,66,0.40)' : 'rgba(0,114,178,0.42)';
          const hcStroke = p >= 5 ? '#D55E00' : p >= 3 ? '#F0E442' : '#0072B2';
          const hcDash = p >= 5 ? '' : p >= 3 ? ' stroke-dasharray="6,3"' : ' stroke-dasharray="2,3"';
          heatmapSvg += `<polygon points="${points}" fill="${hcFill}" stroke="${hcStroke}" stroke-width="${p >= 5 ? '3' : '2.2'}"${hcDash} pointer-events="none"/>`;
        } else {
          const heatmapColor = p >= 5 ? 'rgba(230,50,40,0.36)' : p >= 3 ? 'rgba(230,160,30,0.28)' : 'rgba(80,180,220,0.22)';
          heatmapSvg += `<polygon points="${points}" fill="${heatmapColor}" pointer-events="none"/>`;
        }
      });
      return heatmapSvg;
    }

    function buildPipsLayerSvg(board, hc, rot) {
      const { hexes, resourceAssignment, numberAssignment } = board;
      const fairness = board.fairness || computeBoardFairness(board);
      const topSet = new Set(fairness.topVertexKeys || []);
      const vertexMap = new Map();
      hexes.forEach(h => {
        if (resourceAssignment[h.id] === 'water') return;
        hexCorners(h).forEach(c => {
          const k = roundPt(c);
          if (!vertexMap.has(k)) vertexMap.set(k, { key: k, pt: c, hexIds: [] });
          vertexMap.get(k).hexIds.push(h.id);
        });
      });
      const fisheryPipsByVertex = new Map();
      (board.fisheries || []).forEach(f => {
        const fp = pipCount(f.num);
        if (fp <= 0) return;
        [f.p1, f.v, f.p2].forEach(pt => {
          if (!pt) return;
          const k = roundPt(pt);
          fisheryPipsByVertex.set(k, (fisheryPipsByVertex.get(k) || 0) + fp);
        });
      });

      let pipsOverlaySvg = '';
      vertexMap.forEach(v => {
        let sumPips = 0;
        v.hexIds.forEach(id => {
          const lp = lakePipCount(resourceAssignment[id]);
          if (lp > 0) {
            sumPips += lp;
          } else {
            const num = numberAssignment[id];
            if (num) sumPips += effectivePipCount(num, board.template);
          }
        });
        sumPips += fisheryPipsByVertex.get(v.key) || 0;
        if (sumPips > 0) {
          const isTop = topSet.has(v.key);
          const color = hc
            ? (sumPips >= 11 ? '#D55E00' : sumPips >= 8 ? '#0072B2' : '#111827')
            : (sumPips >= 11 ? '#9E2B1F' : sumPips >= 8 ? '#C0912E' : '#2A2620');
          const haloColor = hc ? '#0072B2' : '#E0B65A';
          const gStart = rot ? `<g transform="rotate(${-rot} ${v.pt.x.toFixed(1)} ${v.pt.y.toFixed(1)})" pointer-events="none">` : '';
          const gEnd = rot ? '</g>' : '';
          pipsOverlaySvg += gStart;
          if (isTop) {
            pipsOverlaySvg += `<circle class="pip-top-halo" cx="${v.pt.x.toFixed(1)}" cy="${v.pt.y.toFixed(1)}" r="13.5" fill="none" stroke="${haloColor}" stroke-width="2.6" pointer-events="none"/>`;
          }
          pipsOverlaySvg += `<circle cx="${v.pt.x.toFixed(1)}" cy="${v.pt.y.toFixed(1)}" r="${isTop ? '11' : '10'}" fill="${hc ? '#FFFFFF' : '#FBF3DC'}" stroke="${color}" stroke-width="${isTop ? '2.2' : (hc ? '1.9' : '1.5')}" pointer-events="none"/>`;
          pipsOverlaySvg += `<text x="${v.pt.x.toFixed(1)}" y="${(v.pt.y + 3.5).toFixed(1)}" text-anchor="middle" font-family="Inter,sans-serif" font-size="${isTop ? '10.5' : '10'}" font-weight="800" fill="${color}" pointer-events="none">${sumPips}</text>`;
          pipsOverlaySvg += gEnd;
        }
      });
      return pipsOverlaySvg;
    }

    function renderCkAccessoriesSVG(board, cx, trayY, showTrack, hc, rot) {
      const trackW = 248;
      const merchW = 82;
      const gap = 14;
      const h = 48;
      const totalW = showTrack ? (trackW + gap + merchW) : merchW;
      const startX = cx - totalW / 2;
      const borderCol = hc ? '#FFFFFF' : '#E0B65A';
      const bgCol = hc ? '#091B26' : '#0A2939';

      let inner = '';
      if (showTrack) {
        const tx = startX;
        // Placa de la Pista de la Llegada de los Bárbaros (8 casillas: inicio + 6 avance + ataque)
        inner += `<g class="ck-barbarian-track">`;
        inner += `<rect x="${tx.toFixed(1)}" y="${(trayY - h / 2).toFixed(1)}" width="${trackW}" height="${h}" rx="10" fill="${bgCol}" stroke="${borderCol}" stroke-width="${hc ? '2.2' : '1.6'}" filter="url(#hexShadow)"/>`;
        inner += `<rect x="${(tx + 3).toFixed(1)}" y="${(trayY - h / 2 + 3).toFixed(1)}" width="${trackW - 6}" height="${h - 6}" rx="7.5" fill="none" stroke="rgba(224,182,90,0.28)" stroke-width="0.9"/>`;
        inner += `<text x="${(tx + trackW / 2).toFixed(1)}" y="${(trayY - 12.5).toFixed(1)}" text-anchor="middle" font-family="Inter,sans-serif" font-size="7.5" font-weight="800" letter-spacing="0.8" fill="${hc ? '#FFFFFF' : '#F3D683'}">⚔️ ${t('ckBarbarianTrackTitle')}</text>`;

        const spaces = 8;
        const padX = 20;
        const stepX = (trackW - padX * 2) / (spaces - 1);
        const lineY = trayY + 6;
        inner += `<line x1="${(tx + padX).toFixed(1)}" y1="${lineY.toFixed(1)}" x2="${(tx + trackW - padX).toFixed(1)}" y2="${lineY.toFixed(1)}" stroke="${hc ? '#E2E8F0' : '#5EA8C6'}" stroke-width="2" stroke-dasharray="4,3" opacity="0.75"/>`;

        for (let i = 0; i < spaces; i++) {
          const sx = tx + padX + i * stepX;
          const isStart = i === 0;
          const isRaid = i === spaces - 1;
          const r = isRaid ? 11 : (isStart ? 10.5 : 8.2);
          const fill = isRaid ? (hc ? '#D55E00' : '#8E2018') : (isStart ? '#134B66' : '#0F3C54');
          const stroke = isRaid ? '#F6D365' : (isStart ? '#E0B65A' : '#7BC4E2');
          inner += `<circle cx="${sx.toFixed(1)}" cy="${lineY.toFixed(1)}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${isRaid || isStart ? '1.8' : '1.2'}"/>`;
          if (isStart) {
            // Barco Bárbaro vectorial en la casilla de salida
            inner += `<g transform="translate(${sx.toFixed(1)},${lineY.toFixed(1)})">
              <path d="M-7,2 L7,2 L4.8,6 L-4.8,6 Z" fill="#1C1917" stroke="#F6EFDA" stroke-width="0.6"/>
              <line x1="0" y1="2" x2="0" y2="-6.5" stroke="#F6EFDA" stroke-width="1.2"/>
              <path d="M0,-6.2 L5.8,-1.2 L0,0.4 Z" fill="#C92A2A" stroke="#F6EFDA" stroke-width="0.45"/>
              <path d="M0,-6.2 L-4.4,-1.8 L0,0.2 Z" fill="#F8FAFC" opacity="0.9"/>
            </g>`;
          } else if (isRaid) {
            inner += `<text x="${sx.toFixed(1)}" y="${(lineY + 3.6).toFixed(1)}" text-anchor="middle" font-size="10.5">⚔️</text>`;
          } else {
            inner += `<text x="${sx.toFixed(1)}" y="${(lineY + 3).toFixed(1)}" text-anchor="middle" font-family="Inter,sans-serif" font-size="8" font-weight="700" fill="#DCEEF5">${i}</text>`;
          }
        }
        inner += `</g>`;
      }

      // Pieza del Comerciante (cono imperial violeta con ribete dorado en reserva)
      const mx = showTrack ? (startX + trackW + gap) : startX;
      const mcx = mx + merchW / 2;
      const merchFill = hc ? '#0072B2' : '#7C3AED';
      const merchDark = hc ? '#004E7A' : '#4C1D95';
      inner += `<g class="ck-merchant-piece">`;
      inner += `<rect x="${mx.toFixed(1)}" y="${(trayY - h / 2).toFixed(1)}" width="${merchW}" height="${h}" rx="10" fill="${bgCol}" stroke="${hc ? '#FFFFFF' : '#C084FC'}" stroke-width="${hc ? '2.2' : '1.6'}" filter="url(#hexShadow)"/>`;
      inner += `<text x="${mcx.toFixed(1)}" y="${(trayY - 12.5).toFixed(1)}" text-anchor="middle" font-family="Inter,sans-serif" font-size="6.8" font-weight="800" letter-spacing="0.5" fill="${hc ? '#FFFFFF' : '#E9D5FF'}">${t('ckMerchantLabel')}</text>`;
      // Cono 3D estilizado del Comerciante + insignia +1 PV
      inner += `<g transform="translate(${(mcx - 16).toFixed(1)},${(trayY + 6).toFixed(1)})">
        <ellipse cx="0" cy="9.5" rx="9" ry="2.6" fill="#000" opacity="0.35"/>
        <path d="M-8,8 L-3,-6 Q0,-9 3,-6 L8,8 Q0,11 -8,8 Z" fill="${merchFill}" stroke="#F6D365" stroke-width="1.1"/>
        <path d="M0,-8 L3,-6 L8,8 Q4,10 0,9.5 Z" fill="${merchDark}" opacity="0.45"/>
        <circle cx="0" cy="-8.5" r="2.6" fill="#F6D365" stroke="${merchDark}" stroke-width="0.7"/>
        <path d="M-5.5,3 Q0,5.2 5.5,3" fill="none" stroke="#F6D365" stroke-width="1.1" opacity="0.9"/>
      </g>`;
      inner += `<rect x="${(mcx + 1).toFixed(1)}" y="${(trayY - 1.5).toFixed(1)}" width="31" height="15" rx="7.5" fill="${merchDark}" stroke="#F6D365" stroke-width="1"/>`;
      inner += `<text x="${(mcx + 16.5).toFixed(1)}" y="${(trayY + 9).toFixed(1)}" text-anchor="middle" font-family="Inter,sans-serif" font-size="7.8" font-weight="800" fill="#FFF8E1">${t('ckMerchantVp')}</text>`;
      inner += `</g>`;

      const rotAttr = rot ? ` transform="rotate(${-rot} ${cx.toFixed(1)} ${trayY.toFixed(1)})"` : '';
      return `<g id="ck-accessories-inner"${rotAttr} pointer-events="none">${inner}</g>`;
    }

    function renderBoardSVG(board) {
      const { hexes, resourceAssignment, numberAssignment, ports } = board;
      const frame = getCachedBoardFrame(board);
      const xs = hexes.map(h => h.x), ys = hexes.map(h => h.y);
      if (frame && frame.outerVertices.length) {
        frame.outerVertices.forEach(p => { xs.push(p.x); ys.push(p.y); });
      }
      ports.forEach(p => {
        const dist = (typeof p.badgeDist === 'number' ? p.badgeDist : 34) + 18;
        xs.push(p.x + p.outX * dist);
        ys.push(p.y + p.outY * dist);
      });
      if (board.fisheries && board.fisheries.length) {
        board.fisheries.forEach(f => {
          const fx = typeof f.fx === 'number' ? f.fx : (f.x + f.outX * 44);
          const fy = typeof f.fy === 'number' ? f.fy : (f.y + f.outY * 44);
          xs.push(fx - 20, fx + 20);
          ys.push(fy - 20, fy + 20);
        });
      }
      const isCkActive = Boolean(board.opts && board.opts.citiesAndKnights);
      const showCkTrack = isCkActive && !(board.template && (board.template.ckNoBarbarianTrack || board.template.family === 'ataquebarbaros'));
      const rawMinX = Math.min(...xs), rawMaxX = Math.max(...xs);
      const rawMinY = Math.min(...ys), rawMaxY = Math.max(...ys);
      const ckCx = (rawMinX + rawMaxX) / 2;
      const ckTrayY = rawMinY - 40;
      if (isCkActive) {
        const ckHalfW = showCkTrack ? 174 : 44;
        xs.push(ckCx - ckHalfW, ckCx + ckHalfW);
        ys.push(ckTrayY - 28);
      }
      const margin = SIZE * 0.28;
      const minX = Math.min(...xs) - margin, maxX = Math.max(...xs) + margin;
      const minY = Math.min(...ys) - margin, maxY = Math.max(...ys) + margin;
      const w = maxX - minX, h = maxY - minY;
      const cx = minX + w / 2, cy = minY + h / 2;
      const rot = ((appState.viewState.rotation || 0) % 360 + 360) % 360;
      const hc = !!appState.highContrast;
      const guideStep = appState.buildGuideStep || 0;
      const boardRows = (guideStep === 2 || guideStep === 3) ? getBoardRows(board) : [];
      const activeRowSet = (boardRows.length > 0 && appState.buildGuideRow !== null && boardRows[appState.buildGuideRow])
        ? new Set(boardRows[appState.buildGuideRow])
        : null;

      const frameOuterPath = frame && frame.outerVertices.length
        ? 'M ' + frame.outerVertices.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' L ') + ' Z'
        : '';
      const frameInnerPath = frame && frame.innerPoints.length
        ? 'M ' + frame.innerPoints.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' L ') + ' Z'
        : '';

      const clipDef = (frameOuterPath && frameInnerPath)
        ? `<clipPath id="clip-frame-ring"><path d="${frameOuterPath} ${frameInnerPath}" clip-rule="evenodd"/></clipPath>`
        : '';
      const defs = `<defs>${getStaticSvgDefs()}${clipDef}</defs>`;
      const frameSvg = renderBoardFrameSVG(board, frame, hc, guideStep === 1);

      // Precalcular segmentos de río y sitios de puente para Los Ríos de Catán
      const riverSegmentsByHex = new Map();
      let bridgesSvg = '';
      const riverPaths = (board && Array.isArray(board.rivers))
        ? board.rivers
        : (board.template && Array.isArray(board.template.rivers) ? board.template.rivers : null);
      if (riverPaths) {
        riverPaths.forEach(path => {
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
                // Desembocadura del río hacia el estanque del pantano (sin tapar al ladrón ni el texto)
                const ex = cur.x + (pMx - cur.x) * 0.22;
                const ey = cur.y + (pMy - cur.y) * 0.22;
                d = `M ${pMx.toFixed(1)},${pMy.toFixed(1)} L ${ex.toFixed(1)},${ey.toFixed(1)}`;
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
        const parts = [tTerrain(res) || 'Hex'];
        if (num && !isNoNumberHex(res, hex.id, board.template)) parts.push(t('ariaNumber', { n: formatNumberToken(num, board.template) }));
        if (board.robberHexId === hex.id) parts.push(t('ariaRobber'));
        parts.push(t('ariaAxial', { q: hex.q, r: hex.r }));
        return parts.join(', ');
      }

      let waterSvg = '', hexesSvg = '';
      const hlNum = appState.highlightedNumber;
      hexes.forEach(hex => {
        const res = resourceAssignment[hex.id];
        const corners = hexCorners(hex);
        const points = corners.map(c => c.x.toFixed(1) + ',' + c.y.toFixed(1)).join(' ');
        const isSelected = appState.selectedHexId === hex.id || appState.swapHexId === hex.id;
        const isForbidMid = forbidMidSet.has(hex.id);
        const isViolated = violatedSet.has(hex.id);
        const isRowActive = activeRowSet ? activeRowSet.has(hex.id) : false;
        const isRowDimmed = activeRowSet ? !isRowActive : false;
        const tabIdxAttr = hex.id === activeTabHexId ? '0' : '-1';

        if (res === 'water') {
          const wStroke = isSelected ? '#E0B65A' : (hc ? '#E2E8F0' : '#0A2A35');
          const wStrokeW = isSelected ? '3.2' : (hc ? '1.5' : '1');
          const wLabel = buildHexAriaLabel(hex, res, null);
          const wDim = (appState.highlightedTerrain && appState.highlightedTerrain !== 'water') || hlNum !== null;
          waterSvg += `<polygon class="hex-water" points="${points}" fill="url(#grad-water)" stroke="${wStroke}" stroke-width="${wStrokeW}" stroke-linejoin="round" opacity="${wDim ? .25 : .9}" data-hex-id="${hex.id}" data-res="water" role="button" tabindex="${tabIdxAttr}" aria-label="${wLabel}"/>`;
          return;
        }

        const num = numberAssignment[hex.id];
        const tokenNums = (num && !isNoNumberHex(res, hex.id, board.template)) ? parseTokenNumbers(num) : [];
        const numMatch = hlNum === null || tokenNums.includes(hlNum);
        const resMatch = !appState.highlightedTerrain || appState.highlightedTerrain === res;
        const isDimmed = !resMatch || !numMatch || isRowDimmed;
        const filterAttr = (isSelected || isRowActive || (hlNum !== null && numMatch)) ? 'filter="url(#glowSelect)"' : '';
        const opacityAttr = isDimmed ? 'opacity="0.22"' : (guideStep === 4 ? 'opacity="0.55"' : 'opacity="1"');

        const baseStroke = hc ? '#FFFFFF' : '#1c1712';
        const strokeColor = (isSelected || isRowActive) ? '#E0B65A' : (isForbidMid ? '#38BDF8' : (res === 'fogParrot' ? '#22C55E' : (res === 'fogGoose' ? '#F97316' : (res === 'council' ? '#38BDF8' : baseStroke))));
        const strokeWidth = (isSelected || isRowActive) ? '3.5' : (isForbidMid ? '3' : ((res === 'fogParrot' || res === 'fogGoose') ? '2.8' : (res === 'council' ? '2.4' : (hc ? '2.8' : '2.2'))));
        const ariaLabel = buildHexAriaLabel(hex, res, num);
        hexesSvg += `<g ${filterAttr} ${opacityAttr} class="hex-group" data-hex-id="${hex.id}" data-res="${res}" data-nums="${tokenNums.join(',')}" role="button" tabindex="${tabIdxAttr}" aria-label="${ariaLabel}">`;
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

        // Contra-rotación de contenido del hexágono para mantener legibles textos y números (evita 6↔9 al rotar 180°)
        if (rot) hexesSvg += `<g transform="rotate(${-rot} ${hex.x.toFixed(1)} ${hex.y.toFixed(1)})" pointer-events="none">`;
        const isDarkTerrain = DARK_LABEL_TERRAINS.has(res);
        const labelFill = hc ? '#FFFFFF' : (isDarkTerrain ? '#FAF4E2' : '#1C1712');
        const labelHalo = hc
          ? ''
          : (isDarkTerrain
            ? ' paint-order="stroke" stroke="rgba(10,16,20,0.72)" stroke-width="2.2" stroke-linejoin="round"'
            : ' paint-order="stroke" stroke="rgba(255,250,236,0.55)" stroke-width="1.6" stroke-linejoin="round"');
        const hexLabel = res === 'fog' ? (appState.lang === 'en' ? 'Fog' : 'Niebla') : tTerrain(res);
        hexesSvg += `<text x="${hex.x}" y="${hex.y - 16}" text-anchor="middle" font-size="24" pointer-events="none">${RESOURCE_META[res].icon}</text>`;
        if (hc) {
          const badgeW = Math.min(78, Math.max(60, Math.round(hexLabel.length * 5.2 + 12)));
          hexesSvg += `<rect x="${(hex.x - badgeW / 2).toFixed(1)}" y="${(hex.y - 10).toFixed(1)}" width="${badgeW}" height="12" rx="4" fill="rgba(0,0,0,0.78)" pointer-events="none"/>`;
        }
        hexesSvg += `<text x="${hex.x}" y="${hex.y - 1}" text-anchor="middle" font-family="Inter,sans-serif" font-size="8.5" font-weight="700" letter-spacing="0.4" fill="${labelFill}"${labelHalo} pointer-events="none">${hexLabel}</text>`;

        if (res === 'council') {
          hexesSvg += `<circle cx="${hex.x}" cy="${(hex.y - 35).toFixed(1)}" r="7.5" fill="#0D3542" stroke="#E0B65A" stroke-width="1.2" pointer-events="none"/>`;
          hexesSvg += `<text x="${hex.x}" y="${(hex.y - 31.8).toFixed(1)}" text-anchor="middle" font-size="9" pointer-events="none">⚓</text>`;
          hexesSvg += `<circle cx="${hex.x}" cy="${(hex.y + 35).toFixed(1)}" r="7.5" fill="#0D3542" stroke="#E0B65A" stroke-width="1.2" pointer-events="none"/>`;
          hexesSvg += `<text x="${hex.x}" y="${(hex.y + 38.2).toFixed(1)}" text-anchor="middle" font-size="9" pointer-events="none">⚓</text>`;
        }

        const showTokens = guideStep !== 2;
        if (showTokens) {
          if (isNoNumberHex(res, hex.id, board.template) || num === null || num === undefined) {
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
          <path d="M0,-13 C7,-13 9,-5 8,3 C11,5 11,10 6,11 L-6,11 C-11,10 -11,5 -8,3 C-9,-5 -7,-13 0,-13 Z" fill="#2A2620" stroke="${hc ? '#FFF' : '#000'}" stroke-width="${hc ? '1.3' : '0.6'}"/>
          <circle cx="0" cy="-15" r="5.2" fill="#2A2620" stroke="${hc ? '#FFF' : '#000'}" stroke-width="${hc ? '1.3' : '0.6'}"/>
        </g>`;
            }
          } else {
            const isDual = isDualToken(num, board.template);
            const isRed = isRedNumber(num);
            const cyTok = hex.y + 22;
            const labelTxt = formatNumberToken(num, board.template);
            const fontSize = isDual ? (labelTxt.length >= 5 ? '10.5' : '12') : '17';
            const redColor = hc ? '#B91C1C' : '#9E2B1F';
            const tokFill = hc ? '#FFFFFF' : 'url(#grad-token)';
            const tokStroke = isRed ? redColor : (hc ? '#111827' : '#8a7539');
            hexesSvg += `<circle cx="${hex.x}" cy="${cyTok}" r="16" fill="${tokFill}" stroke="${tokStroke}" stroke-width="${isRed ? (hc ? '2.6' : '2') : (hc ? '1.8' : '1.3')}" pointer-events="none"/>`;
            hexesSvg += `<text x="${hex.x}" y="${cyTok + (isDual ? 4.5 : 6.5)}" text-anchor="middle" font-family="Inter,sans-serif" font-size="${fontSize}" font-weight="800" fill="${isRed ? redColor : '#111827'}" pointer-events="none">${labelTxt}</text>`;
            const pips = effectivePipCount(num, board.template);
            const dotSpacing = 4.3, startX = hex.x - (dotSpacing * (pips - 1)) / 2;
            for (let i = 0; i < pips; i++) hexesSvg += `<circle cx="${(startX + i * dotSpacing).toFixed(1)}" cy="${cyTok + 11.5}" r="${hc ? '1.35' : '1.15'}" fill="${isRed ? redColor : '#111827'}" pointer-events="none"/>`;
          }
        }
        if (rot) hexesSvg += `</g>`;
        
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

          const isFishNumMatch = hlNum !== null && f.num === hlNum;
          const fDim = (!!hl && !isFishMatch) || (hlNum !== null && !isFishNumMatch);
          fisheriesSvg += `<g opacity="${fDim ? '0.22' : '1'}" class="fishery-group" data-fish-num="${f.num}">`;
          if (f.p1 && f.p2 && f.v) {
            fisheriesSvg += `<line x1="${f.p1.x.toFixed(1)}" y1="${f.p1.y.toFixed(1)}" x2="${fx.toFixed(1)}" y2="${fy.toFixed(1)}" stroke="#3A889F" stroke-width="2" stroke-linecap="round" stroke-dasharray="3,2" opacity="0.85"/>`;
            fisheriesSvg += `<line x1="${f.v.x.toFixed(1)}" y1="${f.v.y.toFixed(1)}" x2="${fx.toFixed(1)}" y2="${fy.toFixed(1)}" stroke="#3A889F" stroke-width="2" stroke-linecap="round" stroke-dasharray="3,2" opacity="0.85"/>`;
            fisheriesSvg += `<line x1="${f.p2.x.toFixed(1)}" y1="${f.p2.y.toFixed(1)}" x2="${fx.toFixed(1)}" y2="${fy.toFixed(1)}" stroke="#3A889F" stroke-width="2" stroke-linecap="round" stroke-dasharray="3,2" opacity="0.85"/>`;
          }

          fisheriesSvg += `<g transform="translate(${fx.toFixed(1)},${fy.toFixed(1)})${rot ? ` rotate(${-rot})` : ''}" pointer-events="none">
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
        portsSvg += `<g${rot ? ` transform="rotate(${-rot} ${bx.toFixed(1)} ${by.toFixed(1)})"` : ''}>`;
        portsSvg += `<circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="16" fill="${fillColor}" stroke="${hc ? '#FFFFFF' : badgeStroke}" stroke-width="${hc ? '2.2' : badgeStrokeW}" filter="${badgeFilter}"/>`;
        portsSvg += `<text x="${bx.toFixed(1)}" y="${(by - 3).toFixed(1)}" text-anchor="middle" font-size="13">${PORT_ICONS[p.type]}</text>`;
        const portTextFill = (hc || p.type === 'wood' || p.type === 'brick' || p.type === 'ore') ? '#FAF4E2' : '#1c1712';
        portsSvg += `<text x="${bx.toFixed(1)}" y="${(by + 10).toFixed(1)}" text-anchor="middle" font-family="Inter,sans-serif" font-size="8" font-weight="800" fill="${portTextFill}">${p.type === 'generic' ? '3:1' : '2:1'}</text>`;
        portsSvg += `</g></g>`;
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
        const px = framePirate ? framePirate.x : (pirateHex ? pirateHex.x : hexes.reduce((a, h) => a + h.x, 0) / hexes.length);
        const py = framePirate ? framePirate.y : (pirateHex ? pirateHex.y : hexes.reduce((a, h) => a + h.y, 0) / hexes.length);
        pirateSvg = `<g transform="translate(${px.toFixed(1)},${py.toFixed(1)})${rot ? ` rotate(${-rot})` : ''}" pointer-events="none">
      <ellipse cx="0" cy="7" rx="16" ry="3.2" fill="#000" opacity="0.3"/>
      <path d="M-14,4 L14,4 L9,11 L-9,11 Z" fill="#2A2620" stroke="#000" stroke-width="0.6"/>
      <line x1="0" y1="4" x2="0" y2="-14" stroke="#2A2620" stroke-width="1.6"/>
      <path d="M0,-13 L11,-3 L0,-3 Z" fill="#9E2B1F" stroke="#000" stroke-width="0.5"/>
      <text x="0" y="23" text-anchor="middle" font-family="Inter,sans-serif" font-size="8" font-weight="700" fill="#DCE7EA">${t('pirateLabel')}</text>
    </g>`;
      }

      // Capas Heatmap y Pips generadas perezosamente solo cuando están visibles
      const showHeatmap = appState.activeHeatmap && guideStep !== 1 && guideStep !== 2;
      const showPips = appState.activePipsOverlay && guideStep !== 1 && guideStep !== 2;
      const heatmapSvg = showHeatmap ? buildHeatmapLayerSvg(board, hc) : '';
      const pipsOverlaySvg = showPips ? buildPipsLayerSvg(board, hc, rot) : '';

      const hasPrintedPorts = Boolean(board.template && board.template.framePortLayout);
      const hexesLayerStyle = guideStep === 1 ? ' style="display:none"' : '';
      const portsLayerStyle = hasPrintedPorts
        ? ((guideStep === 2 || guideStep === 3) ? ' opacity="0.22"' : '')
        : (guideStep === 1 ? ' style="display:none"' : ((guideStep === 2 || guideStep === 3) ? ' opacity="0.14"' : ''));
      const fisheriesLayerStyle = guideStep === 1 ? ' style="display:none"' : ((guideStep === 2 || guideStep === 3) ? ' opacity="0.14"' : '');
      const bridgesLayerStyle = guideStep === 1 ? ' style="display:none"' : '';
      const scenarioLayerStyle = (guideStep === 1 || guideStep === 2) ? ' style="display:none"' : (guideStep === 3 ? ' opacity="0.35"' : '');
      const vpTransform = `translate(${appState.viewState.panX},${appState.viewState.panY}) scale(${appState.viewState.zoom})${rot ? ` rotate(${rot} ${cx.toFixed(1)} ${cy.toFixed(1)})` : ''}`;

      const ckAccessoriesSvg = isCkActive ? renderCkAccessoriesSVG(board, ckCx, ckTrayY, showCkTrack, hc, rot) : '';
      const ckLayerStyle = guideStep === 2 ? ' opacity="0.35"' : '';

      return `<svg id="catanSvg" viewBox="${minX} ${minY} ${w} ${h}" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
    ${defs}
    <g id="viewportGroup" data-cx="${cx.toFixed(1)}" data-cy="${cy.toFixed(1)}" transform="${vpTransform}">
      <rect x="${minX - 500}" y="${minY - 500}" width="${w + 1000}" height="${h + 1000}" fill="#0d3542"/>
      <g id="layer-frame">${frameSvg}</g>
      <g id="layer-water">${waterSvg}</g>
      <g id="layer-ports"${portsLayerStyle}>${portsSvg}</g>
      <g id="layer-fisheries"${fisheriesLayerStyle}>${fisheriesSvg}</g>
      <g id="layer-hexes"${hexesLayerStyle}>${hexesSvg}</g>
      <g id="layer-bridges"${bridgesLayerStyle}>${bridgesSvg}</g>
      <g id="layer-heatmap" data-built="${showHeatmap ? '1' : '0'}" pointer-events="none" style="display:${showHeatmap ? '' : 'none'}">${heatmapSvg}</g>
      <g id="layer-scenario"${scenarioLayerStyle}>${scenarioOverlaySvg}</g>
      <g id="layer-pirate"${scenarioLayerStyle}>${pirateSvg}</g>
      <g id="layer-ck"${ckLayerStyle}>${ckAccessoriesSvg}</g>
      <g id="layer-pips" data-built="${showPips ? '1' : '0'}" pointer-events="none" style="display:${showPips ? '' : 'none'}">${pipsOverlaySvg}</g>
    </g>
      </svg>`;
    }

    function clampZoom(z) { return Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, z)); }

    let _interactiveControlsInitialized = false;

    function setupInteractiveControls({ onHexClick } = {}) {
      if (_interactiveControlsInitialized) return;
      const viewport = document.getElementById('svgViewport');
      if (!viewport) return;
      _interactiveControlsInitialized = true;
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

      let _lastTipHexId = null;
      let _lastTipBoard = null;
      let _lastTipSig = '';

      function showHexTooltip(hexId, clientX, clientY) {
        if (!appState.currentBoard) return;
        const hex = appState.currentBoard.hexes[hexId];
        if (!hex) return;
        const res = appState.currentBoard.resourceAssignment[hexId];
        const num = appState.currentBoard.numberAssignment[hexId];
        const isRobber = appState.currentBoard.robberHexId === hexId;
        const sig = `${res}|${num}|${isRobber}|${appState.lang}`;

        if (_lastTipHexId !== hexId || _lastTipBoard !== appState.currentBoard || _lastTipSig !== sig) {
          const pips = num ? effectivePipCount(num, appState.currentBoard.template) : 0;
          const hexViolations = (appState.currentBoard.ruleViolations && appState.currentBoard.ruleViolations.violations || [])
            .filter(v => v.hexIds.includes(hexId));
          let html = `<b>${RESOURCE_META[res].icon} ${tTerrain(res)}</b><br>`;
          if (num) html += `${t('tooltipToken')}: <b>${formatNumberToken(num, appState.currentBoard.template)}</b> (${pips} ${t('tooltipPips')})<br>`;
          if (isRobber) html += `🥷 <b>${t('tooltipRobber')}</b><br>`;
          if (hexViolations.length) html += `<span class="tooltip-violation">⚠️ ${hexViolations.map(v => tRuleViolation(v.code, v.label)).join(' · ')}</span><br>`;
          html += `<span class="tooltip-axial">${t('tooltipAxial')}: (${hex.q}, ${hex.r})</span>`;
          tooltip.innerHTML = html;
          _lastTipHexId = hexId;
          _lastTipBoard = appState.currentBoard;
          _lastTipSig = sig;
        }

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
        dragScale = getSvgPixelsPerUnit() || 1;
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

      let dragScale = 1;
      let _rafTransformId = 0;
      function scheduleViewportTransform() {
        if (typeof requestAnimationFrame !== 'function') {
          updateViewportTransform();
          return;
        }
        if (_rafTransformId) return;
        _rafTransformId = requestAnimationFrame(() => {
          _rafTransformId = 0;
          updateViewportTransform();
        });
      }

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
          scheduleViewportTransform();
        } else if (appState.viewState.isDragging) {
          const dxPx = e.clientX - dragStartClient.x;
          const dyPx = e.clientY - dragStartClient.y;
          if (Math.hypot(dxPx, dyPx) > 6) {
            dragMoved = true;
            clearLongPress();
            tooltip.style.display = 'none';
          }
          appState.viewState.panX = dragStartPan.x + dxPx / dragScale;
          appState.viewState.panY = dragStartPan.y + dyPx / dragScale;
          scheduleViewportTransform();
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

      document.getElementById('btnZoomIn')?.addEventListener('click', () => zoomAtViewportCenter(1.18));
      document.getElementById('btnZoomOut')?.addEventListener('click', () => zoomAtViewportCenter(0.85));
      document.getElementById('btnResetView')?.addEventListener('click', () => {
        const hadRot = !!(appState.viewState.rotation || 0);
        appState.viewState.zoom = 1;
        appState.viewState.panX = 0;
        appState.viewState.panY = 0;
        appState.viewState.rotation = 0;
        if (hadRot) renderCurrentBoard();
        else updateViewportTransform();
      });

      document.getElementById('btnToggleHeatmap')?.addEventListener('click', (e) => {
        appState.activeHeatmap = !appState.activeHeatmap;
        e.currentTarget.classList.toggle('active', appState.activeHeatmap);
        e.currentTarget.setAttribute('aria-pressed', appState.activeHeatmap ? 'true' : 'false');
        const layer = document.getElementById('layer-heatmap');
        const guideStep = appState.buildGuideStep || 0;
        const canShow = appState.activeHeatmap && guideStep !== 1 && guideStep !== 2;
        if (layer && appState.currentBoard) {
          if (canShow && layer.dataset.built !== '1') {
            layer.innerHTML = buildHeatmapLayerSvg(appState.currentBoard, !!appState.highContrast);
            layer.dataset.built = '1';
          }
          layer.style.display = canShow ? '' : 'none';
        } else {
          renderCurrentBoard();
        }
      });

      document.getElementById('btnTogglePips')?.addEventListener('click', (e) => {
        appState.activePipsOverlay = !appState.activePipsOverlay;
        e.currentTarget.classList.toggle('active', appState.activePipsOverlay);
        e.currentTarget.setAttribute('aria-pressed', appState.activePipsOverlay ? 'true' : 'false');
        const layer = document.getElementById('layer-pips');
        const guideStep = appState.buildGuideStep || 0;
        const canShow = appState.activePipsOverlay && guideStep !== 1 && guideStep !== 2;
        if (layer && appState.currentBoard) {
          if (canShow && layer.dataset.built !== '1') {
            const rot = ((appState.viewState.rotation || 0) % 360 + 360) % 360;
            layer.innerHTML = buildPipsLayerSvg(appState.currentBoard, !!appState.highContrast, rot);
            layer.dataset.built = '1';
          }
          layer.style.display = canShow ? '' : 'none';
        } else {
          renderCurrentBoard();
        }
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
      if (g) {
        const rot = ((appState.viewState.rotation || 0) % 360 + 360) % 360;
        const cx = g.getAttribute('data-cx') || '0';
        const cy = g.getAttribute('data-cy') || '0';
        g.setAttribute('transform', `translate(${appState.viewState.panX},${appState.viewState.panY}) scale(${appState.viewState.zoom})${rot ? ` rotate(${rot} ${cx} ${cy})` : ''}`);
      }
      const readout = document.getElementById('zoomReadout');
      if (readout) readout.textContent = `${Math.round((appState.viewState.zoom || 1) * 100)}%`;
    }

    /** Aplica resaltado de terreno y/o número de tirada directo sobre el SVG existente sin reconstruir DOM. */
    function applyBoardHighlights() {
      if (typeof document === 'undefined') return false;
      const svg = document.getElementById('catanSvg');
      if (!svg || !appState.currentBoard) return false;
      const hlRes = appState.highlightedTerrain;
      const hlNum = appState.highlightedNumber;
      const guideStep = appState.buildGuideStep || 0;
      const boardRows = (guideStep === 2 || guideStep === 3) ? getBoardRows(appState.currentBoard) : [];
      const activeRowSet = (boardRows.length > 0 && appState.buildGuideRow !== null && boardRows[appState.buildGuideRow])
        ? new Set(boardRows[appState.buildGuideRow])
        : null;

      svg.querySelectorAll('.hex-group[data-hex-id]').forEach(el => {
        const hid = Number(el.dataset.hexId);
        const res = el.dataset.res || '';
        const nums = el.dataset.nums ? el.dataset.nums.split(',').map(Number) : [];
        const resMatch = !hlRes || hlRes === res;
        const numMatch = hlNum === null || nums.includes(hlNum);
        const isRowActive = activeRowSet ? activeRowSet.has(hid) : false;
        const isRowDimmed = activeRowSet ? !isRowActive : false;
        const isDimmed = !resMatch || !numMatch || isRowDimmed;
        const isSelected = appState.selectedHexId === hid || appState.swapHexId === hid;
        el.setAttribute('opacity', isDimmed ? '0.22' : (guideStep === 4 ? '0.55' : '1'));
        if (isSelected || isRowActive || (hlNum !== null && numMatch)) {
          el.setAttribute('filter', 'url(#glowSelect)');
        } else {
          el.removeAttribute('filter');
        }
      });

      svg.querySelectorAll('.hex-water[data-hex-id]').forEach(el => {
        const dim = (hlRes && hlRes !== 'water') || hlNum !== null;
        el.setAttribute('opacity', dim ? '0.25' : '0.9');
      });

      svg.querySelectorAll('.port-group[data-port-type]').forEach(el => {
        const pType = el.dataset.portType;
        const isPortMatch = !hlRes
          ? false
          : (hlRes === 'port-generic' ? pType === 'generic'
            : hlRes === 'port-specific' ? pType !== 'generic'
            : pType === hlRes);
        const dim = (!!hlRes && !isPortMatch) || hlNum !== null;
        el.setAttribute('opacity', dim ? '0.22' : '1');
      });

      svg.querySelectorAll('.fishery-group[data-fish-num]').forEach(el => {
        const fNum = Number(el.dataset.fishNum);
        const resMatch = !hlRes || hlRes === 'fishery';
        const numMatch = hlNum === null || fNum === hlNum;
        el.setAttribute('opacity', (resMatch && numMatch) ? '1' : '0.22');
      });
      return true;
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
      const readout = document.getElementById('zoomReadout');
      if (readout) readout.textContent = `${Math.round((appState.viewState.zoom || 1) * 100)}%`;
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

    /** Trampa de foco Tab/Shift+Tab reutilizable para diálogos modales accesibles. */
    function handleModalFocusTrap(container, e) {
      if (!container || !e || e.key !== 'Tab') return false;
      const focusables = [...container.querySelectorAll(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )].filter(el => el.style.display !== 'none' && el.offsetParent !== null);
      if (focusables.length === 0) return false;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey) {
        if (document.activeElement === first || !container.contains(document.activeElement)) {
          e.preventDefault();
          last.focus({ preventScroll: true });
          return true;
        }
      } else if (document.activeElement === last || !container.contains(document.activeElement)) {
        e.preventDefault();
        first.focus({ preventScroll: true });
        return true;
      }
      return false;
    }

    function wireConfirmDelete(btn, onConfirm, confirmLabel = null) {
      let armed = false;
      let timer = null;
      const original = btn.innerHTML;
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        if (!armed) {
          armed = true;
          btn.innerHTML = confirmLabel || t('confirmSure');
          btn.classList.add('btn-icon-confirm');
          timer = setTimeout(() => { armed = false; btn.innerHTML = original; btn.classList.remove('btn-icon-confirm'); }, 3000);
          return;
        }
        clearTimeout(timer);
        await onConfirm();
      });
    }

    function showInlineMessage(containerId, text, { persist = true } = {}) {
      const el = document.getElementById(containerId);
      if (!el) return;
      el.setAttribute('role', 'alert');
      el.setAttribute('aria-live', 'assertive');
      el.textContent = text;
      el.style.display = 'block';
      clearTimeout(el._hideTimer);
      if (!persist) {
        el._hideTimer = setTimeout(() => { el.style.display = 'none'; }, 4000);
      }
    }

    function clearInlineMessage(containerId) {
      const el = document.getElementById(containerId);
      if (!el) return;
      clearTimeout(el._hideTimer);
      el.textContent = '';
      el.style.display = 'none';
    }
    function escapeHtml(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
    // Sanea colores de jugador antes de interpolarlos en atributos style="background:...".
    // Solo se acepta hexadecimal de 6 dígitos para evitar rupturas de atributos HTML.
    function sanitizeColor(c) {
      return typeof c === 'string' && /^#[0-9A-Fa-f]{6}$/.test(c) ? c : '#94A3B8';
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
    const ENV_MARKER = 1;
    const SYNC_CHANNEL_NAME = 'catan_storage_sync_v1';
    const CORE_DATA_KEYS = new Set(['catan_players', 'catan_groups', 'catan_games']);
    const KEY_TO_SYNC_COL = { catan_players: 'players', catan_groups: 'groups', catan_games: 'games' };
    const SYNC_OUTBOX_KEY = 'catan_sync_outbox';
    const TOMBSTONES_KEY = 'catan_tombstones';
    const DEVICE_ID_LS_KEY = 'catan_device_id';
    const DEFAULT_LEGACY_UPDATED_AT = '1970-01-01T00:00:01.000Z';
    const TOMBSTONE_TTL_MS = 90 * 24 * 60 * 60 * 1000;
    const _keyRevs = new Map();
    const _tabId = Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
    let _deviceId = null;
    let _idbPromise = null;
    let _syncChannel = null;
    let _crossTabSyncInitialized = false;
    let _migrationBackupBlocked = false;
    let _pendingPremigrationBackup = null;
    let _syncOutbox = [];
    let _tombstones = { players: {}, groups: {}, games: {} };
    const _lastSyncedSnapshot = { catan_players: null, catan_groups: null, catan_games: null };
    const _syncOutboxListeners = new Set();

    function getDeviceId() {
      if (_deviceId) return _deviceId;
      try {
        if (typeof localStorage !== 'undefined') {
          const existing = localStorage.getItem(DEVICE_ID_LS_KEY);
          if (existing && typeof existing === 'string') {
            _deviceId = existing;
            return _deviceId;
          }
          _deviceId = 'dev-' + uid();
          localStorage.setItem(DEVICE_ID_LS_KEY, _deviceId);
          return _deviceId;
        }
      } catch (_) {}
      _deviceId = 'dev-' + uid();
      return _deviceId;
    }

    function _normalizeIsoTimestamp(val, fallback = DEFAULT_LEGACY_UPDATED_AT) {
      if (typeof val === 'string' && val.length >= 10 && !Number.isNaN(Date.parse(val))) return val;
      return fallback;
    }

    function _cloneCollectionMap(list) {
      const m = new Map();
      if (!Array.isArray(list)) return m;
      for (let i = 0; i < list.length; i++) {
        const it = list[i];
        if (it && it.id) m.set(it.id, JSON.parse(JSON.stringify(it)));
      }
      return m;
    }

    function _normalizeTombstonesStore(raw) {
      const out = { players: {}, groups: {}, games: {} };
      if (!raw || typeof raw !== 'object') return out;
      ['players', 'groups', 'games'].forEach(col => {
        const src = raw[col];
        if (src && typeof src === 'object') {
          Object.entries(src).forEach(([id, entry]) => {
            if (entry && entry.deletedAt) {
              out[col][id] = {
                id: entry.id || id,
                deletedAt: _normalizeIsoTimestamp(entry.deletedAt),
                updatedAt: _normalizeIsoTimestamp(entry.updatedAt || entry.deletedAt),
                deviceId: entry.deviceId || null
              };
            }
          });
        }
      });
      return out;
    }

    function purgeExpiredTombstones(tombstones = _tombstones, nowMs = Date.now()) {
      const clean = _normalizeTombstonesStore(tombstones);
      let purged = 0;
      ['players', 'groups', 'games'].forEach(col => {
        Object.keys(clean[col]).forEach(id => {
          const ts = Date.parse(clean[col][id].deletedAt);
          if (Number.isFinite(ts) && (nowMs - ts) > TOMBSTONE_TTL_MS) {
            delete clean[col][id];
            purged++;
          }
        });
      });
      return { tombstones: clean, purged };
    }

    function getTombstones() {
      return JSON.parse(JSON.stringify(_tombstones));
    }

    function getSyncOutbox() {
      return _syncOutbox.map(op => ({ ...op }));
    }

    function onLocalSyncOutboxChange(listener) {
      if (typeof listener !== 'function') return () => {};
      _syncOutboxListeners.add(listener);
      return () => _syncOutboxListeners.delete(listener);
    }

    async function clearOutboxEntries(keys) {
      const toRemove = new Set(Array.isArray(keys) ? keys : []);
      if (toRemove.size === 0) return true;
      const next = _syncOutbox.filter(op => !toRemove.has(op.key));
      if (next.length === _syncOutbox.length) return true;
      _syncOutbox = next;
      return saveKeysAtomic([[SYNC_OUTBOX_KEY, _syncOutbox]], {
        silent: true,
        allowDuringMigrationBlock: true,
        suppressSyncTrack: true
      });
    }

    function _prepareSyncEntries(entries, suppressSyncTrack) {
      if (suppressSyncTrack) {
        return { writeEntries: entries, pendingOps: [], tombstoneUpdates: [], nextSnapshots: [], stampBack: [] };
      }
      const nowIso = new Date().toISOString();
      const devId = getDeviceId();
      const writeEntries = [];
      const pendingOps = [];
      const tombstoneUpdates = [];
      const nextSnapshots = [];
      const stampBack = [];

      for (const [key, val] of entries) {
        const col = KEY_TO_SYNC_COL[key];
        if (!col || !Array.isArray(val)) {
          writeEntries.push([key, val]);
          continue;
        }
        const prevMap = _lastSyncedSnapshot[key];
        const nextIds = new Set();
        const stampedList = val.map(orig => {
          if (!orig || typeof orig !== 'object') return orig;
          const itemId = orig.id || uid();
          nextIds.add(itemId);
          const prevItem = prevMap ? prevMap.get(itemId) : null;
          const isNew = !prevItem;
          const changed = !isNew && !_deepEqual(prevItem, orig);
          const needsStamp = isNew || changed || !orig.updatedAt || toInt(orig.schemaVersion) < SCHEMA_VERSION;
          if (!needsStamp) return orig;
          const stamped = {
            ...orig,
            id: itemId,
            updatedAt: (isNew && orig.updatedAt && orig.updatedAt !== DEFAULT_LEGACY_UPDATED_AT) ? orig.updatedAt : nowIso,
            deletedAt: null,
            deviceId: devId,
            schemaVersion: Math.max(toInt(orig.schemaVersion), SCHEMA_VERSION)
          };
          stampBack.push([orig, stamped]);
          if (isNew || changed || !prevMap) {
            pendingOps.push({
              key: `${col}:${itemId}`,
              col,
              docId: itemId,
              op: 'upsert',
              updatedAt: stamped.updatedAt,
              deviceId: devId
            });
          }
          if (_tombstones[col] && _tombstones[col][itemId]) {
            tombstoneUpdates.push({ col, id: itemId, entry: null });
          }
          return stamped;
        });

        if (prevMap) {
          for (const prevId of prevMap.keys()) {
            if (!nextIds.has(prevId)) {
              const tomb = { id: prevId, deletedAt: nowIso, updatedAt: nowIso, deviceId: devId };
              tombstoneUpdates.push({ col, id: prevId, entry: tomb });
              pendingOps.push({
                key: `${col}:${prevId}`,
                col,
                docId: prevId,
                op: 'delete',
                updatedAt: nowIso,
                deviceId: devId
              });
            }
          }
        }

        writeEntries.push([key, stampedList]);
        nextSnapshots.push([key, stampedList]);
      }
      return { writeEntries, pendingOps, tombstoneUpdates, nextSnapshots, stampBack };
    }

    async function _commitSyncTracking({ pendingOps, tombstoneUpdates, nextSnapshots, stampBack }) {
      for (const [orig, stamped] of stampBack) {
        orig.id = stamped.id;
        orig.updatedAt = stamped.updatedAt;
        orig.deletedAt = stamped.deletedAt;
        orig.deviceId = stamped.deviceId;
        orig.schemaVersion = stamped.schemaVersion;
      }
      for (const [key, list] of nextSnapshots) {
        _lastSyncedSnapshot[key] = _cloneCollectionMap(list);
      }
      let tombChanged = false;
      for (const upd of tombstoneUpdates) {
        if (upd.entry) {
          _tombstones[upd.col][upd.id] = upd.entry;
          tombChanged = true;
        } else if (_tombstones[upd.col][upd.id]) {
          delete _tombstones[upd.col][upd.id];
          tombChanged = true;
        }
      }
      let outboxChanged = false;
      if (pendingOps.length > 0) {
        const byKey = new Map(_syncOutbox.map(o => [o.key, o]));
        for (const op of pendingOps) byKey.set(op.key, op);
        _syncOutbox = [...byKey.values()];
        outboxChanged = true;
      }
      const auxWrites = [];
      if (tombChanged) {
        const { tombstones } = purgeExpiredTombstones(_tombstones);
        _tombstones = tombstones;
        auxWrites.push([TOMBSTONES_KEY, _tombstones]);
      }
      if (outboxChanged) {
        auxWrites.push([SYNC_OUTBOX_KEY, _syncOutbox]);
      }
      if (auxWrites.length > 0) {
        await saveKeysAtomic(auxWrites, {
          silent: true,
          allowDuringMigrationBlock: true,
          suppressSyncTrack: true
        });
      }
      if (outboxChanged) {
        _syncOutboxListeners.forEach(fn => {
          try { fn(getSyncOutbox()); } catch (_) {}
        });
      }
    }

    function _getSyncChannel() {
      if (_syncChannel !== null) return _syncChannel;
      if (typeof BroadcastChannel === 'undefined') {
        _syncChannel = false;
        return null;
      }
      try {
        _syncChannel = new BroadcastChannel(SYNC_CHANNEL_NAME);
        return _syncChannel;
      } catch (_) {
        _syncChannel = false;
        return null;
      }
    }

    function _notifyTabs(keys) {
      const ch = _getSyncChannel();
      if (!ch) return;
      try {
        ch.postMessage({ sender: _tabId, keys, ts: Date.now() });
      } catch (_) {}
    }

    function _nextRev(key) {
      const prev = _keyRevs.get(key) || 0;
      const now = Date.now();
      const next = now > prev ? now : prev + 1;
      _keyRevs.set(key, next);
      return next;
    }

    function _wrapEnvelope(key, val) {
      const rev = _nextRev(key);
      return { _catanEnv: ENV_MARKER, rev, updatedAt: new Date().toISOString(), data: val };
    }

    function _unwrapEnvelope(raw) {
      if (raw && typeof raw === 'object' && raw._catanEnv === ENV_MARKER && Object.prototype.hasOwnProperty.call(raw, 'data')) {
        return { rev: Number(raw.rev) || 0, data: raw.data, wrapped: true };
      }
      return { rev: 0, data: raw, wrapped: false };
    }

    function resetPersistenceDbHandle() {
      _idbPromise = null;
    }

    function openPersistenceDb() {
      if (_idbPromise !== null) return _idbPromise;
      if (typeof indexedDB === 'undefined') {
        return Promise.resolve(null);
      }
      _idbPromise = new Promise((resolve) => {
        try {
          const req = indexedDB.open(IDB_NAME, 1);
          req.onupgradeneeded = () => {
            const db = req.result;
            if (!db.objectStoreNames.contains(IDB_STORE)) db.createObjectStore(IDB_STORE);
          };
          req.onsuccess = () => {
            const db = req.result;
            db.onclose = () => { _idbPromise = null; };
            db.onversionchange = () => {
              try { db.close(); } catch (_) {}
              _idbPromise = null;
            };
            resolve(db);
          };
          req.onerror = () => {
            _idbPromise = null;
            resolve(null);
          };
          req.onblocked = () => {
            _idbPromise = null;
            resolve(null);
          };
        } catch (_) {
          _idbPromise = null;
          resolve(null);
        }
      });
      return _idbPromise;
    }

    async function idbGet(key) {
      const db = await openPersistenceDb();
      if (!db) return undefined;
      return new Promise((resolve) => {
        let settled = false;
        const finish = (v) => { if (!settled) { settled = true; resolve(v); } };
        try {
          const tx = db.transaction(IDB_STORE, 'readonly');
          const req = tx.objectStore(IDB_STORE).get(key);
          req.onsuccess = () => finish(req.result);
          req.onerror = () => finish(undefined);
          tx.onabort = () => finish(undefined);
          tx.onerror = () => finish(undefined);
        } catch (_) {
          _idbPromise = null;
          finish(undefined);
        }
      });
    }

    async function idbSetMany(entries) {
      const db = await openPersistenceDb();
      if (!db) return { ok: false, error: null };
      return new Promise((resolve) => {
        let settled = false;
        const finish = (res) => { if (!settled) { settled = true; resolve(res); } };
        try {
          const tx = db.transaction(IDB_STORE, 'readwrite');
          const store = tx.objectStore(IDB_STORE);
          for (const [key, val] of entries) {
            store.put(val, key);
          }
          tx.oncomplete = () => finish({ ok: true, error: null });
          tx.onerror = () => finish({ ok: false, error: tx.error || new Error('IndexedDB write error') });
          tx.onabort = () => finish({ ok: false, error: tx.error || new Error('IndexedDB transaction aborted') });
        } catch (e) {
          _idbPromise = null;
          finish({ ok: false, error: e });
        }
      });
    }

    async function idbSet(key, val) {
      return idbSetMany([[key, val]]);
    }

    function getStorageBackendLabel() {
      const hasIdb = typeof indexedDB !== 'undefined';
      const base = hasIdb ? 'IndexedDB + localStorage' : 'localStorage';
      if (appState.storagePersisted === true) {
        return getLang() === 'en' ? `${base} (persistent granted)` : `${base} (persistencia confirmada)`;
      }
      if (appState.storagePersisted === false) {
        return getLang() === 'en' ? `${base} (best-effort, not guaranteed)` : `${base} (mejor esfuerzo, no garantizada)`;
      }
      return getLang() === 'en' ? `${base} (local)` : `${base} (local)`;
    }

    async function loadKey(key, fallback) {
      try {
        if (window.storage && window.storage.get) {
          const r = await window.storage.get(key, false);
          return r ? _unwrapEnvelope(JSON.parse(r.value)).data : fallback;
        }
        const rawIdb = await idbGet(key);
        let rawLs = undefined;
        try {
          if (typeof localStorage !== 'undefined') {
            const lsStr = localStorage.getItem(key);
            if (lsStr !== null) rawLs = JSON.parse(lsStr);
          }
        } catch (_) {
          rawLs = undefined;
        }

        const hasIdb = rawIdb !== undefined;
        const hasLs = rawLs !== undefined;
        if (!hasIdb && !hasLs) return fallback;

        const envIdb = hasIdb ? _unwrapEnvelope(rawIdb) : null;
        const envLs = hasLs ? _unwrapEnvelope(rawLs) : null;

        let chosen = null;
        if (envIdb && envLs) {
          // Si localStorage tiene una revisión más reciente (p. ej. porque IDB falló en el último guardado), gana localStorage.
          if (envLs.rev > envIdb.rev) {
            chosen = envLs;
            idbSet(key, rawLs).catch(() => {});
          } else {
            chosen = envIdb;
            if (envIdb.rev > envLs.rev && typeof localStorage !== 'undefined') {
              try { localStorage.setItem(key, JSON.stringify(rawIdb)); } catch (_) {}
            }
          }
        } else if (envIdb) {
          chosen = envIdb;
        } else {
          chosen = envLs;
          // Migración transparente desde localStorage hacia IndexedDB en la primera lectura
          idbSet(key, rawLs).catch(() => {});
        }

        if (chosen.rev > (_keyRevs.get(key) || 0)) {
          _keyRevs.set(key, chosen.rev);
        }
        return chosen.data;
      } catch (e) { return fallback; }
    }

    /** Guarda varias claves en una sola transacción IDB y espejo en localStorage con rollback en fallo. */
    async function saveKeysAtomic(entries, { silent = false, allowDuringMigrationBlock = false, suppressSyncTrack = false } = {}) {
      try {
        if (_migrationBackupBlocked && !allowDuringMigrationBlock && entries.some(([k]) => CORE_DATA_KEYS.has(k))) {
          let recovered = false;
          if (_pendingPremigrationBackup) {
            const { attemptKey, canonicalKey, payload } = _pendingPremigrationBackup;
            recovered = await saveKeysAtomic(
              [[attemptKey, payload], [canonicalKey, payload]],
              { silent: true, allowDuringMigrationBlock: true, suppressSyncTrack: true }
            );
            if (recovered) {
              _migrationBackupBlocked = false;
              _pendingPremigrationBackup = null;
            }
          }
          if (!recovered) {
            console.warn('Guardado bloqueado: falta confirmar la copia de seguridad premigración.');
            if (!silent) {
              showToast(getLang() === 'en'
                ? '⚠️ Pre-migration backup could not be confirmed; saving is paused to protect your data. Export a backup from 💾 Backup.'
                : '⚠️ No se pudo confirmar el respaldo premigración; se pausó el guardado para proteger tus datos. Exporta un respaldo desde 💾 Respaldo.', 'error', 10000);
            }
            return false;
          }
        }
        const tracked = _prepareSyncEntries(entries, suppressSyncTrack);
        const wrapped = tracked.writeEntries.map(([key, val]) => [key, _wrapEnvelope(key, val)]);
        if (window.storage && window.storage.set) {
          const prevWin = [];
          try {
            for (const [key, env] of wrapped) {
              let prevRaw = null;
              if (typeof window.storage.get === 'function') {
                try {
                  const cur = await window.storage.get(key, false);
                  prevRaw = cur && cur.value !== undefined ? cur.value : null;
                } catch (_) {
                  prevRaw = null;
                }
              }
              prevWin.push([key, prevRaw]);
              await window.storage.set(key, JSON.stringify(env), false);
            }
          } catch (e) {
            for (let i = prevWin.length - 1; i >= 0; i--) {
              const [k, oldRaw] = prevWin[i];
              try {
                if (oldRaw === null) {
                  if (typeof window.storage.delete === 'function') await window.storage.delete(k, false);
                  else if (typeof window.storage.remove === 'function') await window.storage.remove(k, false);
                } else {
                  await window.storage.set(k, oldRaw, false);
                }
              } catch (_) {}
            }
            throw e;
          }
          await _commitSyncTracking(tracked);
          _notifyTabs(entries.map(([k]) => k));
          return true;
        }
        const idbRes = await idbSetMany(wrapped);
        let savedLs = false;
        let lsErr = null;
        if (typeof localStorage !== 'undefined') {
          const prevLs = [];
          try {
            for (const [key, env] of wrapped) {
              prevLs.push([key, localStorage.getItem(key)]);
              localStorage.setItem(key, JSON.stringify(env));
            }
            savedLs = true;
          } catch (e) {
            lsErr = e;
            // Rollback parcial de localStorage para evitar claves divergentes entre sí
            for (let i = prevLs.length - 1; i >= 0; i--) {
              const [k, oldVal] = prevLs[i];
              try {
                if (oldVal === null) localStorage.removeItem(k);
                else localStorage.setItem(k, oldVal);
              } catch (_) {}
            }
          }
        }
        if (idbRes.ok || savedLs) {
          if (!idbRes.ok && idbRes.error) {
            console.warn('IndexedDB fallback a localStorage en guardado:', idbRes.error);
          }
          await _commitSyncTracking(tracked);
          _notifyTabs(entries.map(([k]) => k));
          return true;
        }
        throw idbRes.error || lsErr || new Error('Sin almacenamiento disponible');
      } catch (e) {
        console.error('Error guardando claves ' + entries.map(([k]) => k).join(', '), e);
        if (!silent) {
          const quota = e && (e.name === 'QuotaExceededError' || e.code === 22);
          showToast(quota
            ? (getLang() === 'en'
              ? '⚠️ Browser storage is full and changes could not be saved. Export a backup from 💾 Backup.'
              : '⚠️ El almacenamiento del navegador está lleno y no se pudo guardar. Exporta un respaldo desde 💾 Respaldo.')
            : (getLang() === 'en'
              ? '⚠️ Changes could not be saved. Export a backup from 💾 Backup to avoid losing data.'
              : '⚠️ No se pudieron guardar los cambios. Exporta un respaldo desde 💾 Respaldo para no perder datos.'), 'error', 10000);
        }
        return false;
      }
    }

    /** Guarda un valor en IndexedDB (primario) y espejo en localStorage con sobre de revisión. Devuelve true/false. */
    async function saveKey(key, val, { silent = false, allowDuringMigrationBlock = false, suppressSyncTrack = false } = {}) {
      return saveKeysAtomic([[key, val]], { silent, allowDuringMigrationBlock, suppressSyncTrack });
    }

    /** Escucha cambios de otras pestañas vía BroadcastChannel o evento storage. */
    function initCrossTabSync(onExternalUpdate) {
      if (_crossTabSyncInitialized) return;
      if (typeof window === 'undefined' || typeof onExternalUpdate !== 'function') return;
      _crossTabSyncInitialized = true;
      const DATA_KEYS = new Set(['catan_players', 'catan_groups', 'catan_games', 'catan_last_backup']);
      let timer = null;
      const scheduleReload = () => {
        clearTimeout(timer);
        timer = setTimeout(async () => {
          await loadAllData();
          onExternalUpdate();
        }, 120);
      };
      const ch = _getSyncChannel();
      if (ch) {
        ch.addEventListener('message', (ev) => {
          const msg = ev && ev.data;
          if (!msg || msg.sender === _tabId || !Array.isArray(msg.keys)) return;
          if (msg.keys.some(k => DATA_KEYS.has(k))) scheduleReload();
        });
      }
      window.addEventListener('storage', (ev) => {
        if (ev && ev.key && DATA_KEYS.has(ev.key)) scheduleReload();
      });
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
      out.targetVp = toInt(out.targetVp) || getEffectiveTargetVp(out.boardId, out.expansion, out.entreAmigos, out.portCaptain, out.botaVieja);
      out.entries = Array.isArray(out.entries) ? out.entries.map(migrateEntry) : [];
      out.boardSnapshot = (out.boardSnapshot && typeof out.boardSnapshot === 'object' && !Array.isArray(out.boardSnapshot)) ? out.boardSnapshot : null;
      if (g.diceLog && typeof g.diceLog === 'object' && g.diceLog.counts && typeof g.diceLog.counts === 'object') {
        const counts = {};
        let total = 0;
        for (let n = 2; n <= 12; n++) {
          const v = Math.max(0, toInt(g.diceLog.counts[n]));
          counts[n] = v;
          total += v;
        }
        if (total > 0) {
          const cleanLog = {
            mode: ['dice', 'events', 'manual'].includes(g.diceLog.mode) ? g.diceLog.mode : 'manual',
            total,
            counts
          };
          if (g.diceLog.ckEvents && typeof g.diceLog.ckEvents === 'object') {
            const ck = {};
            let hasCk = false;
            ['barbarian', 'trade', 'science', 'politics'].forEach(k => {
              const v = Math.max(0, toInt(g.diceLog.ckEvents[k]));
              ck[k] = v;
              if (v > 0) hasCk = true;
            });
            if (hasCk) cleanLog.ckEvents = ck;
          }
          out.diceLog = cleanLog;
        } else {
          delete out.diceLog;
        }
      } else if ('diceLog' in out) {
        delete out.diceLog;
      }
      const fallbackUpdatedAt = /^\d{4}-\d{2}-\d{2}$/.test(out.date)
        ? `${out.date}T00:00:00.000Z`
        : DEFAULT_LEGACY_UPDATED_AT;
      out.updatedAt = _normalizeIsoTimestamp(g.updatedAt, fallbackUpdatedAt);
      out.deletedAt = g.deletedAt ? _normalizeIsoTimestamp(g.deletedAt, null) : null;
      out.deviceId = typeof g.deviceId === 'string' && g.deviceId ? g.deviceId : null;
      const prevSchema = toInt(g.schemaVersion);
      out.schemaVersion = prevSchema > SCHEMA_VERSION ? prevSchema : SCHEMA_VERSION;
      return out;
    }

    function migratePlayer(p) {
      if (!p || typeof p !== 'object') return null;
      const rawColor = p.color;
      const cleanColor = (rawColor === '' || rawColor === null || rawColor === undefined) ? '' : sanitizeColor(rawColor);
      const prevSchema = toInt(p.schemaVersion);
      return {
        ...p,
        id: p.id || uid(),
        name: String(p.name || 'Jugador'),
        color: cleanColor,
        updatedAt: _normalizeIsoTimestamp(p.updatedAt, DEFAULT_LEGACY_UPDATED_AT),
        deletedAt: p.deletedAt ? _normalizeIsoTimestamp(p.deletedAt, null) : null,
        deviceId: typeof p.deviceId === 'string' && p.deviceId ? p.deviceId : null,
        schemaVersion: prevSchema > SCHEMA_VERSION ? prevSchema : SCHEMA_VERSION
      };
    }

    function migrateGroup(g) {
      if (!g || typeof g !== 'object') return null;
      const prevSchema = toInt(g.schemaVersion);
      return {
        ...g,
        id: g.id || uid(),
        name: String(g.name || 'Grupo'),
        playerIds: Array.isArray(g.playerIds) ? g.playerIds : [],
        updatedAt: _normalizeIsoTimestamp(g.updatedAt, DEFAULT_LEGACY_UPDATED_AT),
        deletedAt: g.deletedAt ? _normalizeIsoTimestamp(g.deletedAt, null) : null,
        deviceId: typeof g.deviceId === 'string' && g.deviceId ? g.deviceId : null,
        schemaVersion: prevSchema > SCHEMA_VERSION ? prevSchema : SCHEMA_VERSION
      };
    }

    function _deepEqual(a, b) {
      if (a === b) return true;
      if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false;
      const aArr = Array.isArray(a);
      if (aArr !== Array.isArray(b)) return false;
      if (aArr) {
        if (a.length !== b.length) return false;
        for (let i = 0; i < a.length; i++) {
          if (!_deepEqual(a[i], b[i])) return false;
        }
        return true;
      }
      const keysA = Object.keys(a);
      const keysB = Object.keys(b);
      if (keysA.length !== keysB.length) return false;
      for (let i = 0; i < keysA.length; i++) {
        const k = keysA[i];
        if (!Object.prototype.hasOwnProperty.call(b, k) || !_deepEqual(a[k], b[k])) return false;
      }
      return true;
    }

    function migrateCollection(list, fn) {
      const src = Array.isArray(list) ? list : [];
      let changed = !Array.isArray(list);
      const out = [];
      src.forEach(item => {
        const m = fn(item);
        if (!m) { changed = true; return; }
        if (!_deepEqual(m, item)) changed = true;
        out.push(m);
      });
      return { out, changed };
    }

    async function loadAllData() {
      const rawPlayers = await loadKey('catan_players', []);
      const rawGroups = await loadKey('catan_groups', []);
      const rawGames = await loadKey('catan_games', []);
      appState.lastBackup = await loadKey('catan_last_backup', null);
      const rawTombstones = await loadKey(TOMBSTONES_KEY, null);
      const rawOutbox = await loadKey(SYNC_OUTBOX_KEY, []);
      const { tombstones: cleanTombs, purged } = purgeExpiredTombstones(rawTombstones);
      _tombstones = cleanTombs;
      _syncOutbox = Array.isArray(rawOutbox) ? rawOutbox.filter(o => o && o.key && o.col && o.docId) : [];

      const p = migrateCollection(rawPlayers, migratePlayer);
      const gr = migrateCollection(rawGroups, migrateGroup);
      const ga = migrateCollection(rawGames, migrateGame);

      if (p.changed || gr.changed || ga.changed) {
        // Copia de seguridad versionada por migración; si no se persiste, bloquear guardados destructivos hasta confirmarla.
        const backupKey = `catan_premigration_backup_v${SCHEMA_VERSION}`;
        const existingSafety = await loadKey(backupKey, null);
        let backupReady = !!existingSafety;
        const backupPayload = {
          date: new Date().toISOString(),
          targetSchema: SCHEMA_VERSION,
          players: rawPlayers,
          groups: rawGroups,
          games: rawGames
        };
        const attemptKey = `${backupKey}_${uid()}`;
        if (!backupReady) {
          backupReady = await saveKeysAtomic(
            [[attemptKey, backupPayload], [backupKey, backupPayload]],
            { silent: true, allowDuringMigrationBlock: true, suppressSyncTrack: true }
          );
        }
        if (backupReady) {
          _migrationBackupBlocked = false;
          _pendingPremigrationBackup = null;
          appState.players = p.out; appState.groups = gr.out; appState.games = ga.out;
          const toWrite = [];
          if (p.changed) toWrite.push(['catan_players', appState.players]);
          if (gr.changed) toWrite.push(['catan_groups', appState.groups]);
          if (ga.changed) toWrite.push(['catan_games', appState.games]);
          if (toWrite.length) await saveKeysAtomic(toWrite, { silent: true, suppressSyncTrack: true });
        } else {
          _migrationBackupBlocked = true;
          _pendingPremigrationBackup = { attemptKey, canonicalKey: backupKey, payload: backupPayload };
          appState.players = p.out; appState.groups = gr.out; appState.games = ga.out;
          console.warn('Migración diferida: no se pudo guardar la copia de seguridad premigración. Los guardados permanecerán bloqueados hasta confirmar respaldo.');
        }
      } else {
        _migrationBackupBlocked = false;
        _pendingPremigrationBackup = null;
        appState.players = p.out; appState.groups = gr.out; appState.games = ga.out;
      }

      _lastSyncedSnapshot.catan_players = _cloneCollectionMap(appState.players);
      _lastSyncedSnapshot.catan_groups = _cloneCollectionMap(appState.groups);
      _lastSyncedSnapshot.catan_games = _cloneCollectionMap(appState.games);
      if (purged > 0) {
        await saveKeysAtomic([[TOMBSTONES_KEY, _tombstones]], { silent: true, allowDuringMigrationBlock: true, suppressSyncTrack: true });
      }
    }

    // ---------- Reconciliación Local-First (Schema v4 · LWW + Tombstones) ----------
    function resolveLwwRecord(localRec, remoteRec) {
      if (!localRec) return 'remote';
      if (!remoteRec) return 'local';
      const locTs = _normalizeIsoTimestamp(localRec.updatedAt, DEFAULT_LEGACY_UPDATED_AT);
      const remTs = _normalizeIsoTimestamp(remoteRec.updatedAt, DEFAULT_LEGACY_UPDATED_AT);
      if (remTs > locTs) return 'remote';
      if (locTs > remTs) return 'local';
      const locDev = String(localRec.deviceId || '');
      const remDev = String(remoteRec.deviceId || '');
      return remDev > locDev ? 'remote' : 'local';
    }

    function mergeCollectionsForCloud(localState, remoteState, { mergePlayersByName = true } = {}) {
      const locPlayers = migrateCollection(localState?.players || [], migratePlayer).out;
      const locGroups = migrateCollection(localState?.groups || [], migrateGroup).out;
      const locGames = migrateCollection(localState?.games || [], migrateGame).out;
      const locTombs = _normalizeTombstonesStore(localState?.tombstones);

      const remPlayersAll = (remoteState?.players || []).filter(Boolean);
      const remGroupsAll = (remoteState?.groups || []).filter(Boolean);
      const remGamesAll = (remoteState?.games || []).filter(Boolean);

      // Detectar colisiones de nombre entre jugadores activos locales y remotos con distinto id
      const remPlayerById = new Map(remPlayersAll.map(p => [p.id, p]));
      const remActiveByName = new Map();
      remPlayersAll.forEach(p => {
        if (!p.deletedAt && p.name) remActiveByName.set(p.name.trim().toLowerCase(), p);
      });

      const playerIdRemap = new Map();
      const nameCollisions = [];
      locPlayers.forEach(lp => {
        if (remPlayerById.has(lp.id)) return;
        const match = remActiveByName.get(lp.name.trim().toLowerCase());
        if (match) {
          nameCollisions.push({ localId: lp.id, remoteId: match.id, name: lp.name });
          if (mergePlayersByName) playerIdRemap.set(lp.id, match.id);
        }
      });

      const remapPid = (pid) => playerIdRemap.get(pid) || pid;
      const remappedLocPlayers = locPlayers.filter(p => !playerIdRemap.has(p.id));
      const remappedLocGroups = locGroups.map(g => ({
        ...g,
        playerIds: [...new Set((g.playerIds || []).map(remapPid))]
      }));
      const remappedLocGames = locGames.map(g => ({
        ...g,
        entries: (g.entries || []).map(e => ({ ...e, playerId: remapPid(e.playerId) }))
      }));

      const outTombs = { players: {}, groups: {}, games: {} };
      const toUpload = { players: [], groups: [], games: [] };
      const conflicts = [];

      function reconcile(col, localActiveList, remoteAllList, migrateFn) {
        const locMap = new Map(localActiveList.map(it => [it.id, it]));
        const remMap = new Map(remoteAllList.map(it => [it.id, it.deletedAt ? it : migrateFn(it)]));
        const allIds = new Set([
          ...locMap.keys(),
          ...Object.keys(locTombs[col] || {}),
          ...remMap.keys()
        ]);
        const activeOut = [];

        for (const id of allIds) {
          const locRec = locMap.get(id) || (locTombs[col] && locTombs[col][id]) || null;
          const remRec = remMap.get(id) || null;
          if (locRec && !remRec) {
            if (locRec.deletedAt) outTombs[col][id] = locRec;
            else activeOut.push(locRec);
            toUpload[col].push(locRec);
          } else if (!locRec && remRec) {
            if (remRec.deletedAt) outTombs[col][id] = { id, deletedAt: remRec.deletedAt, updatedAt: remRec.updatedAt || remRec.deletedAt, deviceId: remRec.deviceId || null };
            else activeOut.push(remRec);
          } else if (locRec && remRec) {
            const winner = resolveLwwRecord(locRec, remRec);
            const chosen = winner === 'remote' ? remRec : locRec;
            if (col === 'games' && winner === 'remote' && !locRec.deletedAt && !_deepEqual(locRec, remRec)) {
              conflicts.push({ id, local: locRec, remote: remRec });
            }
            if (chosen.deletedAt) {
              outTombs[col][id] = { id, deletedAt: chosen.deletedAt, updatedAt: chosen.updatedAt || chosen.deletedAt, deviceId: chosen.deviceId || null };
            } else {
              activeOut.push(chosen);
            }
            if (winner === 'local' && !_deepEqual(locRec, remRec)) {
              toUpload[col].push(locRec);
            }
          }
        }
        return activeOut;
      }

      const players = reconcile('players', remappedLocPlayers, remPlayersAll, migratePlayer);
      const groups = reconcile('groups', remappedLocGroups, remGroupsAll, migrateGroup);
      const games = reconcile('games', remappedLocGames, remGamesAll, migrateGame);
      const { tombstones } = purgeExpiredTombstones(outTombs);

      return { players, groups, games, tombstones, toUpload, nameCollisions, conflicts };
    }

    async function applyRemoteSyncSnapshot({ players, groups, games, tombstones }) {
      const nextPlayers = migrateCollection(players || [], migratePlayer).out;
      const nextGroups = migrateCollection(groups || [], migrateGroup).out;
      const nextGames = migrateCollection(games || [], migrateGame).out;
      const { tombstones: nextTombs } = purgeExpiredTombstones(tombstones || _tombstones);

      const ok = await saveKeysAtomic([
        ['catan_players', nextPlayers],
        ['catan_groups', nextGroups],
        ['catan_games', nextGames],
        [TOMBSTONES_KEY, nextTombs]
      ], { silent: true, suppressSyncTrack: true });
      if (!ok) return false;

      appState.players = nextPlayers;
      appState.groups = nextGroups;
      appState.games = nextGames;
      _tombstones = nextTombs;
      _lastSyncedSnapshot.catan_players = _cloneCollectionMap(nextPlayers);
      _lastSyncedSnapshot.catan_groups = _cloneCollectionMap(nextGroups);
      _lastSyncedSnapshot.catan_games = _cloneCollectionMap(nextGames);
      return true;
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
      showToast(t('toastBackupExported', { p: appState.players.length, g: appState.groups.length, m: appState.games.length }), 'ok');
    }

    async function importBackup(file, mode) {
      if (file && typeof file.size === 'number' && file.size > 20 * 1024 * 1024) {
        showToast(t('toastInvalidBackup'), 'error');
        return false;
      }
      let data;
      try { data = JSON.parse(await file.text()); }
      catch (e) { showToast(t('toastInvalidJson'), 'error'); return false; }
      if (!data || !Array.isArray(data.players) || !Array.isArray(data.games)) {
        showToast(t('toastInvalidBackup'), 'error');
        return false;
      }
      if (data.schemaVersion && data.schemaVersion > SCHEMA_VERSION) {
        showToast(t('toastNewerBackup'), 'error', 9000);
        return false;
      }
      const inPlayers = migrateCollection(data.players, migratePlayer).out;
      const inGroups = migrateCollection(data.groups || [], migrateGroup).out;
      const inGames = migrateCollection(data.games, migrateGame).out;

      let nextPlayers, nextGroups, nextGames, summary;
      const extraEntries = [];
      if (mode === 'replace') {
        if (!confirm(t('confirmReplaceBackup', { p0: appState.players.length, m0: appState.games.length, p1: inPlayers.length, m1: inGames.length }))) return false;
        extraEntries.push(['catan_autobackup_before_import', {
          date: new Date().toISOString(),
          players: appState.players,
          groups: appState.groups,
          games: appState.games
        }]);
        nextPlayers = inPlayers;
        nextGroups = inGroups;
        nextGames = inGames;
        summary = t('toastBackupReplaced', { p: nextPlayers.length, g: nextGroups.length, m: nextGames.length });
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
        nextPlayers = [...appState.players, ...newPlayers];
        nextGroups = [...appState.groups, ...newGroups];
        nextGames = [...appState.games, ...newGames];
        const skipped = inGames.length - newGames.length;
        summary = skipped
          ? t('toastBackupMergedSkipped', { p: newPlayers.length, g: newGroups.length, m: newGames.length, s: skipped })
          : t('toastBackupMerged', { p: newPlayers.length, g: newGroups.length, m: newGames.length });
      }

      const ok = await saveKeysAtomic([
        ...extraEntries,
        ['catan_players', nextPlayers],
        ['catan_groups', nextGroups],
        ['catan_games', nextGames]
      ]);
      if (!ok) return false;

      appState.players = nextPlayers;
      appState.groups = nextGroups;
      appState.games = nextGames;
      showToast(summary, 'ok', 7000);
      renderBackupView();
      return true;
    }

    let _backupCloudRenderer = null;

    function registerBackupCloudRenderer(fn) {
      _backupCloudRenderer = typeof fn === 'function' ? fn : null;
    }

    function renderBackupView() {
      const el = document.getElementById('sub-backup');
      if (!el) return;
      const since = gamesSinceBackup();
      const backupSubBtn = document.querySelector('#statsSubnav button[data-sub="backup"]');
      if (backupSubBtn) backupSubBtn.textContent = since > 0 ? `${t('subBackup')} (${since})` : t('subBackup');
      const locale = getLang() === 'en' ? 'en-US' : 'es-MX';
      const last = appState.lastBackup?.date ? new Date(appState.lastBackup.date).toLocaleString(locale) : t('backupNever');
      el.innerHTML = `
        <div id="cloudSyncCardHost"></div>
        <div class="game-card backup-card">
          <h2 class="backup-title">${escapeHtml(t('backupTitle'))}</h2>
          <p class="backup-text">${escapeHtml(t('backupDesc'))}</p>
          <div class="backup-stats">
            <div><b>${appState.players.length}</b><span>${escapeHtml(t('subPlayers'))}</span></div>
            <div><b>${appState.groups.length}</b><span>${escapeHtml(t('subGroups'))}</span></div>
            <div><b>${appState.games.length}</b><span>${escapeHtml(t('kpiGames'))}</span></div>
            <div class="${since > 0 ? 'warn' : ''}"><b>${since}</b><span>${escapeHtml(t('backupUnsaved'))}</span></div>
          </div>
          <p class="backup-text">${escapeHtml(t('backupLast'))}: <b>${escapeHtml(last)}</b> · ${escapeHtml(t('backupEngine'))}: <b>${escapeHtml(getStorageBackendLabel())}</b></p>
          <button class="btn btn-primary" id="btnExportData">${escapeHtml(t('btnExportBackup'))}</button>
        </div>
        <div class="game-card backup-card">
          <h3 class="backup-title">${escapeHtml(t('importTitle'))}</h3>
          <div class="backup-modes">
            <label><input type="radio" name="importMode" value="merge" checked> <span>${t('importMerge')}</span></label>
            <label><input type="radio" name="importMode" value="replace"> <span>${t('importReplace')}</span></label>
          </div>
          <input type="file" id="importFile" accept=".json,application/json" hidden>
          <button class="btn btn-secondary" id="btnImportData">${escapeHtml(t('btnImportBackup'))}</button>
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
      if (_backupCloudRenderer) _backupCloudRenderer();
    }

    // >>> MODULE: src/storage/firebaseClient.js
    // ============================================================
    // ADAPTADOR PEREZOSO DE FIREBASE AUTH + CLOUD FIRESTORE (V7)
    // Carga el SDK modular solo bajo https/localhost y cuando el usuario activa nube.
    // ============================================================

    const FIREBASE_SDK_VERSION = '11.4.0';

    // Configuración web pública del proyecto Firebase (plan Spark gratuito).
    // La seguridad real reside en Firebase Auth + firestore.rules + restricción HTTP Referrer.
    const FIREBASE_WEB_CONFIG = {
      apiKey: 'AIzaSyAbI3mq_xazr4omryU7eLvP5U4kRwt0U3c',
      authDomain: 'catan-board-gensync.firebaseapp.com',
      projectId: 'catan-board-gensync',
      storageBucket: 'catan-board-gensync.firebasestorage.app',
      messagingSenderId: '399542430218',
      appId: '1:399542430218:web:15a439664ab30c8770cdf3'
    };

    let _firebaseAdapterOverride = null;
    let _liveAdapterPromise = null;

    function setFirebaseAdapterOverride(adapter) {
      _firebaseAdapterOverride = adapter || null;
      if (!adapter) _liveAdapterPromise = null;
    }

    function isCloudOriginSupported() {
      if (_firebaseAdapterOverride) return true;
      if (typeof window === 'undefined' || !window.location) return false;
      const proto = window.location.protocol;
      const host = window.location.hostname;
      return proto === 'https:' || host === 'localhost' || host === '127.0.0.1';
    }

    function getEffectiveFirebaseConfig() {
      const fromWin = (typeof window !== 'undefined' && window.CATAN_FIREBASE_CONFIG) ? window.CATAN_FIREBASE_CONFIG : null;
      const cfg = fromWin || FIREBASE_WEB_CONFIG;
      if (cfg && typeof cfg === 'object' && cfg.apiKey && cfg.projectId) return cfg;
      return null;
    }

    function isCloudConfigured() {
      if (_firebaseAdapterOverride) return true;
      return isCloudOriginSupported() && !!getEffectiveFirebaseConfig();
    }

    function _mapAuthUser(u) {
      if (!u) return null;
      return {
        uid: u.uid,
        email: u.email || '',
        displayName: u.displayName || '',
        photoURL: u.photoURL || ''
      };
    }

    async function getFirebaseAdapter() {
      if (_firebaseAdapterOverride) return _firebaseAdapterOverride;
      if (!isCloudConfigured()) {
        throw new Error('Firebase no está configurado en este entorno.');
      }
      if (_liveAdapterPromise) return _liveAdapterPromise;

      _liveAdapterPromise = (async () => {
        const cfg = getEffectiveFirebaseConfig();
        const base = `https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSION}`;
        const [appMod, authMod, fsMod] = await Promise.all([
          import(`${base}/firebase-app.js`),
          import(`${base}/firebase-auth.js`),
          import(`${base}/firebase-firestore.js`)
        ]);

        const app = appMod.getApps().length ? appMod.getApps()[0] : appMod.initializeApp(cfg);
        const auth = authMod.getAuth(app);
        const db = fsMod.getFirestore(app);

        const useEmulator = typeof window !== 'undefined' && (
          window.CATAN_USE_EMULATOR ||
          (window.location && window.location.search && window.location.search.includes('emulator=1'))
        );
        if (useEmulator) {
          try { authMod.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true }); } catch (_) {}
          try { fsMod.connectFirestoreEmulator(db, '127.0.0.1', 8080); } catch (_) {}
        }

        const googleProvider = new authMod.GoogleAuthProvider();
        googleProvider.setCustomParameters({ prompt: 'select_account' });

        const BATCH_LIMIT = 450;

        async function commitOpsInChunks(uid, ops) {
          for (let i = 0; i < ops.length; i += BATCH_LIMIT) {
            const chunk = ops.slice(i, i + BATCH_LIMIT);
            const batch = fsMod.writeBatch(db);
            for (const op of chunk) {
              const ref = op.col === '__profile'
                ? fsMod.doc(db, 'users', uid)
                : fsMod.doc(db, 'users', uid, op.col, op.docId);
              if (op.hardDelete) {
                batch.delete(ref);
              } else {
                batch.set(ref, op.data, { merge: false });
              }
            }
            await batch.commit();
          }
        }

        return {
          onAuthStateChanged(cb) {
            return authMod.onAuthStateChanged(auth, (u) => cb(_mapAuthUser(u)));
          },
          async checkRedirectResult() {
            try {
              const res = await authMod.getRedirectResult(auth);
              return res && res.user ? _mapAuthUser(res.user) : null;
            } catch (_) {
              return null;
            }
          },
          async signInWithGoogle() {
            try {
              const res = await authMod.signInWithPopup(auth, googleProvider);
              return _mapAuthUser(res.user);
            } catch (err) {
              const code = err && err.code;
              if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') {
                try { sessionStorage.setItem('catan_auth_redirect_pending', '1'); } catch (_) {}
                await authMod.signInWithRedirect(auth, googleProvider);
                return null;
              }
              throw err;
            }
          },
          async signInWithEmail(email, password) {
            const res = await authMod.signInWithEmailAndPassword(auth, email, password);
            return _mapAuthUser(res.user);
          },
          async signUpWithEmail(email, password) {
            const res = await authMod.createUserWithEmailAndPassword(auth, email, password);
            return _mapAuthUser(res.user);
          },
          async sendPasswordReset(email) {
            await authMod.sendPasswordResetEmail(auth, email);
          },
          async signOut() {
            await authMod.signOut(auth);
          },
          async fetchProfileDoc(uid) {
            const snap = await fsMod.getDoc(fsMod.doc(db, 'users', uid));
            return snap.exists() ? snap.data() : null;
          },
          async saveProfileDoc(uid, data) {
            await fsMod.setDoc(fsMod.doc(db, 'users', uid), data, { merge: false });
          },
          async fetchCollection(uid, col, sinceIso = null) {
            const colRef = fsMod.collection(db, 'users', uid, col);
            const q = sinceIso
              ? fsMod.query(colRef, fsMod.where('updatedAt', '>', sinceIso), fsMod.orderBy('updatedAt', 'asc'))
              : colRef;
            const snap = await fsMod.getDocs(q);
            const out = [];
            snap.forEach(docSnap => {
              const d = docSnap.data();
              if (d) out.push({ ...d, id: d.id || docSnap.id });
            });
            return out;
          },
          async batchWriteOps(uid, ops) {
            if (!Array.isArray(ops) || ops.length === 0) return;
            await commitOpsInChunks(uid, ops);
          },
          async deleteAllUserDocs(uid) {
            const ops = [];
            for (const col of ['players', 'groups', 'games']) {
              const snap = await fsMod.getDocs(fsMod.collection(db, 'users', uid, col));
              snap.forEach(docSnap => ops.push({ col, docId: docSnap.id, hardDelete: true }));
            }
            ops.push({ col: '__profile', docId: uid, hardDelete: true });
            await commitOpsInChunks(uid, ops);
          },
          async deleteAccount() {
            if (!auth.currentUser) throw new Error('No hay usuario autenticado.');
            await authMod.deleteUser(auth.currentUser);
          }
        };
      })().catch((err) => {
        _liveAdapterPromise = null;
        throw err;
      });

      return _liveAdapterPromise;
    }

    // >>> MODULE: src/storage/cloudSync.js
    // ============================================================
    // MOTOR DE SINCRONIZACIÓN LOCAL-FIRST (V7 · OUTBOX + DELTA PULL + LWW)
    // ============================================================

    const CLOUD_ENABLED_KEY = 'catan_cloud_enabled';
    const SYNC_CURSORS_KEY = 'catan_sync_cursors';
    const SYNC_PREFS_ENABLED_KEY = 'catan_sync_prefs_enabled';
    const SYNC_CONFLICTS_KEY = 'catan_sync_conflicts';
    const PRE_MERGE_BACKUP_KEY = 'catan_autobackup_before_cloud_merge';
    const CLOCK_SKEW_MARGIN_MS = 5000;
    const VISIBILITY_PULL_COOLDOWN_MS = 30000;

    const cloudSyncState = {
      supportedOrigin: false,
      configured: false,
      status: 'local',          // 'local' | 'unconfigured' | 'idle' | 'syncing' | 'pending' | 'error'
      user: null,               // { uid, email, displayName, photoURL } | null
      lastSyncAt: null,
      pendingCount: 0,
      syncPrefs: true,
      lastError: null,
      conflicts: []
    };

    const _cloudListeners = new Set();
    let _cloudInitDone = false;
    let _authUnsub = null;
    let _onDataUpdated = null;
    let _onPrefsUpdated = null;
    let _onCollisionPrompt = null;
    let _pushDebounceTimer = null;
    let _prefsDebounceTimer = null;
    let _retryTimer = null;
    let _retryAttempt = 0;
    let _syncInFlight = null;
    let _lastVisibilityPullAt = 0;
    let _cursors = { uid: null, players: null, groups: null, games: null, lastSyncAt: null };

    function _emitCloudState() {
      const snap = getCloudSyncState();
      _cloudListeners.forEach(fn => {
        try { fn(snap); } catch (_) {}
      });
    }

    function getCloudSyncState() {
      return {
        ...cloudSyncState,
        user: cloudSyncState.user ? { ...cloudSyncState.user } : null,
        conflicts: cloudSyncState.conflicts.slice()
      };
    }

    function onCloudSyncStateChange(fn) {
      if (typeof fn !== 'function') return () => {};
      _cloudListeners.add(fn);
      return () => _cloudListeners.delete(fn);
    }

    function _isOnline() {
      if (typeof navigator === 'undefined') return true;
      return navigator.onLine !== false;
    }

    function _subtractMarginIso(iso) {
      if (!iso) return null;
      const ms = Date.parse(iso);
      if (!Number.isFinite(ms)) return null;
      return new Date(Math.max(0, ms - CLOCK_SKEW_MARGIN_MS)).toISOString();
    }

    function _maxUpdatedAt(records, currentCursor) {
      let maxIso = currentCursor || null;
      for (const r of records || []) {
        const ts = r && (r.updatedAt || r.deletedAt);
        if (ts && (!maxIso || ts > maxIso)) maxIso = ts;
      }
      return maxIso;
    }

    function _sanitizeForFirestore(col, rec) {
      if (!rec) return null;
      if (rec.deletedAt) {
        return {
          id: rec.id,
          deletedAt: rec.deletedAt,
          updatedAt: rec.updatedAt || rec.deletedAt,
          deviceId: rec.deviceId || getDeviceId(),
          schemaVersion: SCHEMA_VERSION
        };
      }
      if (col === 'players') {
        return {
          id: rec.id,
          name: String(rec.name || 'Jugador').slice(0, 40),
          color: String(rec.color || '').slice(0, 16),
          updatedAt: rec.updatedAt,
          deletedAt: null,
          deviceId: rec.deviceId || getDeviceId(),
          schemaVersion: SCHEMA_VERSION
        };
      }
      if (col === 'groups') {
        return {
          id: rec.id,
          name: String(rec.name || 'Grupo').slice(0, 60),
          playerIds: Array.isArray(rec.playerIds) ? rec.playerIds.slice(0, 30) : [],
          updatedAt: rec.updatedAt,
          deletedAt: null,
          deviceId: rec.deviceId || getDeviceId(),
          schemaVersion: SCHEMA_VERSION
        };
      }
      if (col === 'games') {
        const out = {
          id: rec.id,
          date: String(rec.date || '').slice(0, 20),
          groupId: rec.groupId || null,
          boardId: rec.boardId || null,
          boardLabel: rec.boardLabel ? String(rec.boardLabel).slice(0, 120) : null,
          expansion: String(rec.expansion || 'Catán Estándar').slice(0, 80),
          seed: rec.seed ? String(rec.seed).slice(0, 160) : null,
          targetVp: Number.isFinite(rec.targetVp) ? rec.targetVp : 10,
          portCaptain: !!rec.portCaptain,
          entreAmigos: !!rec.entreAmigos,
          botaVieja: !!rec.botaVieja,
          eventCards: !!rec.eventCards,
          catanForTwo: !!rec.catanForTwo,
          helpersOfCatan: !!rec.helpersOfCatan,
          entries: Array.isArray(rec.entries) ? rec.entries.slice(0, 12) : [],
          diceLog: rec.diceLog || null,
          boardSnapshot: rec.boardSnapshot || null,
          updatedAt: rec.updatedAt,
          deletedAt: null,
          deviceId: rec.deviceId || getDeviceId(),
          schemaVersion: SCHEMA_VERSION
        };
        return out;
      }
      return rec;
    }

    function _buildCurrentProfileDoc() {
      const prefs = {
        lang: appState.lang === 'en' ? 'en' : 'es',
        darkTheme: !!appState.darkTheme,
        highContrast: !!appState.highContrast,
        shortcutsEnabled: appState.shortcutsEnabled !== false
      };
      try {
        if (typeof localStorage !== 'undefined') {
          const rawTimer = localStorage.getItem('catan_timer_prefs');
          if (rawTimer) {
            const tp = JSON.parse(rawTimer);
            const dur = parseInt(tp?.durationSec, 10);
            if (Number.isFinite(dur) && dur >= 15 && dur <= 600) prefs.timerDurationSec = dur;
            if (typeof tp?.sound === 'boolean') prefs.timerSound = tp.sound;
          }
        }
      } catch (_) {}
      return {
        schemaVersion: SCHEMA_VERSION,
        updatedAt: new Date().toISOString(),
        deviceId: getDeviceId(),
        prefs,
        recentMaps: Array.isArray(appState.recentMaps) ? appState.recentMaps.slice(0, 12) : []
      };
    }

    function _updateStatusFromOutbox() {
      cloudSyncState.pendingCount = getSyncOutbox().length;
      if (!cloudSyncState.supportedOrigin || !cloudSyncState.configured) {
        cloudSyncState.status = cloudSyncState.supportedOrigin ? 'unconfigured' : 'local';
      } else if (!cloudSyncState.user) {
        cloudSyncState.status = 'local';
      } else if (cloudSyncState.pendingCount > 0 && !_isOnline()) {
        cloudSyncState.status = 'pending';
      } else if (cloudSyncState.status !== 'syncing' && cloudSyncState.status !== 'error') {
        cloudSyncState.status = cloudSyncState.pendingCount > 0 ? 'pending' : 'idle';
      }
      _emitCloudState();
    }

    function _schedulePush(delayMs = 1500) {
      clearTimeout(_pushDebounceTimer);
      if (!cloudSyncState.user || !_isOnline()) return;
      _pushDebounceTimer = setTimeout(() => {
        pushOutboxNow().catch(() => {});
      }, delayMs);
    }

    function _scheduleRetry() {
      clearTimeout(_retryTimer);
      if (!cloudSyncState.user || !_isOnline()) return;
      const base = Math.min(60000, 2000 * Math.pow(2, _retryAttempt));
      const jitter = Math.floor(Math.random() * 600);
      _retryAttempt = Math.min(6, _retryAttempt + 1);
      _retryTimer = setTimeout(() => {
        pushOutboxNow().catch(() => {});
      }, base + jitter);
    }

    async function _persistCursors() {
      await saveKey(SYNC_CURSORS_KEY, _cursors, { silent: true, allowDuringMigrationBlock: true, suppressSyncTrack: true });
    }

    async function _recordConflicts(newConflicts) {
      if (!Array.isArray(newConflicts) || newConflicts.length === 0) return;
      const stamp = new Date().toISOString();
      const tagged = newConflicts.map(c => ({ ...c, detectedAt: stamp }));
      cloudSyncState.conflicts = [...tagged, ...cloudSyncState.conflicts].slice(0, 10);
      await saveKey(SYNC_CONFLICTS_KEY, cloudSyncState.conflicts, { silent: true, allowDuringMigrationBlock: true, suppressSyncTrack: true });
    }

    async function pushOutboxNow() {
      if (!cloudSyncState.user || !isCloudConfigured()) return { ok: false, pushed: 0 };
      if (!_isOnline()) {
        cloudSyncState.pendingCount = getSyncOutbox().length;
        cloudSyncState.status = cloudSyncState.pendingCount > 0 ? 'pending' : 'idle';
        _emitCloudState();
        return { ok: false, pushed: 0, offline: true };
      }
      const outbox = getSyncOutbox();
      if (outbox.length === 0) {
        cloudSyncState.pendingCount = 0;
        cloudSyncState.status = 'idle';
        _emitCloudState();
        return { ok: true, pushed: 0 };
      }

      const uid = cloudSyncState.user.uid;
      const tombs = getTombstones();
      const activeMaps = {
        players: new Map((appState.players || []).map(p => [p.id, p])),
        groups: new Map((appState.groups || []).map(g => [g.id, g])),
        games: new Map((appState.games || []).map(g => [g.id, g]))
      };

      const ops = [];
      const ackKeys = [];
      for (const item of outbox) {
        if (item.op === 'delete') {
          const tomb = (tombs[item.col] && tombs[item.col][item.docId]) || {
            id: item.docId,
            deletedAt: item.updatedAt,
            updatedAt: item.updatedAt,
            deviceId: item.deviceId || getDeviceId()
          };
          ops.push({ col: item.col, docId: item.docId, data: _sanitizeForFirestore(item.col, tomb) });
          ackKeys.push(item.key);
        } else {
          const rec = activeMaps[item.col]?.get(item.docId);
          if (rec) {
            ops.push({ col: item.col, docId: item.docId, data: _sanitizeForFirestore(item.col, rec) });
          }
          ackKeys.push(item.key);
        }
      }

      cloudSyncState.status = 'syncing';
      cloudSyncState.lastError = null;
      _emitCloudState();

      try {
        const adapter = await getFirebaseAdapter();
        if (ops.length > 0) {
          await adapter.batchWriteOps(uid, ops);
        }
        await clearOutboxEntries(ackKeys);
        _retryAttempt = 0;
        clearTimeout(_retryTimer);
        const nowIso = new Date().toISOString();
        _cursors.uid = uid;
        _cursors.lastSyncAt = nowIso;
        ops.forEach(op => {
          if (op.data?.updatedAt && (!_cursors[op.col] || op.data.updatedAt > _cursors[op.col])) {
            _cursors[op.col] = op.data.updatedAt;
          }
        });
        await _persistCursors();
        cloudSyncState.lastSyncAt = nowIso;
        cloudSyncState.pendingCount = getSyncOutbox().length;
        cloudSyncState.status = cloudSyncState.pendingCount > 0 ? 'pending' : 'idle';
        _emitCloudState();
        return { ok: true, pushed: ops.length };
      } catch (err) {
        cloudSyncState.lastError = err?.message || String(err);
        cloudSyncState.status = 'error';
        cloudSyncState.pendingCount = getSyncOutbox().length;
        _emitCloudState();
        _scheduleRetry();
        return { ok: false, pushed: 0, error: cloudSyncState.lastError };
      }
    }

    async function runFirstLoginMerge({ mergePlayersByName = true } = {}) {
      if (!cloudSyncState.user || !isCloudConfigured()) return { ok: false };
      const uid = cloudSyncState.user.uid;
      cloudSyncState.status = 'syncing';
      cloudSyncState.lastError = null;
      _emitCloudState();

      try {
        const adapter = await getFirebaseAdapter();

        // Respaldo preventivo local antes de la primera fusión con la nube
        await saveKey(PRE_MERGE_BACKUP_KEY, {
          date: new Date().toISOString(),
          uid,
          players: appState.players,
          groups: appState.groups,
          games: appState.games,
          tombstones: getTombstones()
        }, { silent: true, allowDuringMigrationBlock: true, suppressSyncTrack: true });

        const [remPlayers, remGroups, remGames, remProfile] = await Promise.all([
          adapter.fetchCollection(uid, 'players', null),
          adapter.fetchCollection(uid, 'groups', null),
          adapter.fetchCollection(uid, 'games', null),
          adapter.fetchProfileDoc(uid).catch(() => null)
        ]);

        const localSnapshot = {
          players: appState.players,
          groups: appState.groups,
          games: appState.games,
          tombstones: getTombstones()
        };
        const remoteSnapshot = { players: remPlayers, groups: remGroups, games: remGames };

        let chosenMergeByName = mergePlayersByName;
        const preview = mergeCollectionsForCloud(localSnapshot, remoteSnapshot, { mergePlayersByName: true });
        if (preview.nameCollisions.length > 0 && typeof _onCollisionPrompt === 'function') {
          chosenMergeByName = await _onCollisionPrompt(preview.nameCollisions);
        }

        const merged = chosenMergeByName
          ? preview
          : mergeCollectionsForCloud(localSnapshot, remoteSnapshot, { mergePlayersByName: false });

        const applied = await applyRemoteSyncSnapshot(merged);
        if (!applied) throw new Error('No se pudo aplicar la fusión local.');

        const uploadOps = [];
        ['players', 'groups', 'games'].forEach(col => {
          (merged.toUpload[col] || []).forEach(rec => {
            uploadOps.push({ col, docId: rec.id, data: _sanitizeForFirestore(col, rec) });
          });
        });
        if (uploadOps.length > 0) {
          await adapter.batchWriteOps(uid, uploadOps);
        }

        if (cloudSyncState.syncPrefs) {
          if (remProfile && remProfile.prefs && typeof _onPrefsUpdated === 'function') {
            _onPrefsUpdated(remProfile.prefs);
          } else {
            await adapter.saveProfileDoc(uid, _buildCurrentProfileDoc()).catch(() => {});
          }
        }

        const allOutboxKeys = getSyncOutbox().map(o => o.key);
        if (allOutboxKeys.length) await clearOutboxEntries(allOutboxKeys);
        await _recordConflicts(merged.conflicts);

        const nowIso = new Date().toISOString();
        _cursors = {
          uid,
          players: _maxUpdatedAt([...merged.players, ...remPlayers], nowIso),
          groups: _maxUpdatedAt([...merged.groups, ...remGroups], nowIso),
          games: _maxUpdatedAt([...merged.games, ...remGames], nowIso),
          lastSyncAt: nowIso
        };
        await _persistCursors();

        cloudSyncState.lastSyncAt = nowIso;
        cloudSyncState.pendingCount = getSyncOutbox().length;
        cloudSyncState.status = 'idle';
        _emitCloudState();
        if (typeof _onDataUpdated === 'function') _onDataUpdated();
        return {
          ok: true,
          uploaded: uploadOps.length,
          players: merged.players.length,
          groups: merged.groups.length,
          games: merged.games.length,
          conflicts: merged.conflicts.length
        };
      } catch (err) {
        cloudSyncState.lastError = err?.message || String(err);
        cloudSyncState.status = 'error';
        _emitCloudState();
        return { ok: false, error: cloudSyncState.lastError };
      }
    }

    async function pullDeltaNow({ force = false } = {}) {
      if (!cloudSyncState.user || !isCloudConfigured() || !_isOnline()) return { ok: false, pulled: 0 };
      const uid = cloudSyncState.user.uid;
      if (_cursors.uid !== uid || (!_cursors.players && !_cursors.groups && !_cursors.games)) {
        return runFirstLoginMerge();
      }
      if (!force && cloudSyncState.status === 'syncing') return { ok: false, pulled: 0 };

      cloudSyncState.status = 'syncing';
      cloudSyncState.lastError = null;
      _emitCloudState();

      try {
        const adapter = await getFirebaseAdapter();
        const [remPlayers, remGroups, remGames] = await Promise.all([
          adapter.fetchCollection(uid, 'players', _subtractMarginIso(_cursors.players)),
          adapter.fetchCollection(uid, 'groups', _subtractMarginIso(_cursors.groups)),
          adapter.fetchCollection(uid, 'games', _subtractMarginIso(_cursors.games))
        ]);

        const pulledCount = remPlayers.length + remGroups.length + remGames.length;
        if (pulledCount > 0) {
          const merged = mergeCollectionsForCloud(
            {
              players: appState.players,
              groups: appState.groups,
              games: appState.games,
              tombstones: getTombstones()
            },
            { players: remPlayers, groups: remGroups, games: remGames },
            { mergePlayersByName: false }
          );
          await applyRemoteSyncSnapshot(merged);
          await _recordConflicts(merged.conflicts);
          if (typeof _onDataUpdated === 'function') _onDataUpdated();
        }

        const nowIso = new Date().toISOString();
        _cursors = {
          uid,
          players: _maxUpdatedAt(remPlayers, _cursors.players || nowIso),
          groups: _maxUpdatedAt(remGroups, _cursors.groups || nowIso),
          games: _maxUpdatedAt(remGames, _cursors.games || nowIso),
          lastSyncAt: nowIso
        };
        await _persistCursors();

        cloudSyncState.lastSyncAt = nowIso;
        cloudSyncState.pendingCount = getSyncOutbox().length;
        cloudSyncState.status = cloudSyncState.pendingCount > 0 ? 'pending' : 'idle';
        _emitCloudState();
        return { ok: true, pulled: pulledCount };
      } catch (err) {
        cloudSyncState.lastError = err?.message || String(err);
        cloudSyncState.status = 'error';
        _emitCloudState();
        return { ok: false, pulled: 0, error: cloudSyncState.lastError };
      }
    }

    async function syncNow() {
      if (_syncInFlight) return _syncInFlight;
      _syncInFlight = (async () => {
        if (!cloudSyncState.user) return { ok: false };
        const uid = cloudSyncState.user.uid;
        if (_cursors.uid !== uid) {
          return runFirstLoginMerge();
        }
        const pushRes = await pushOutboxNow();
        if (!pushRes.ok && pushRes.offline) return pushRes;
        const pullRes = await pullDeltaNow({ force: true });
        return { ok: pushRes.ok && pullRes.ok, pushed: pushRes.pushed || 0, pulled: pullRes.pulled || 0 };
      })().finally(() => {
        _syncInFlight = null;
      });
      return _syncInFlight;
    }

    function schedulePrefsSync(delayMs = 1500) {
      if (!cloudSyncState.user || !cloudSyncState.syncPrefs || !isCloudConfigured() || !_isOnline()) return;
      clearTimeout(_prefsDebounceTimer);
      _prefsDebounceTimer = setTimeout(() => {
        syncPreferencesToCloud().catch(() => {});
      }, delayMs);
    }

    async function syncPreferencesToCloud() {
      if (!cloudSyncState.user || !cloudSyncState.syncPrefs || !isCloudConfigured() || !_isOnline()) return false;
      try {
        const adapter = await getFirebaseAdapter();
        await adapter.saveProfileDoc(cloudSyncState.user.uid, _buildCurrentProfileDoc());
        return true;
      } catch (_) {
        return false;
      }
    }

    async function setCloudSyncPrefsEnabled(enabled) {
      cloudSyncState.syncPrefs = !!enabled;
      await saveKey(SYNC_PREFS_ENABLED_KEY, cloudSyncState.syncPrefs, { silent: true, allowDuringMigrationBlock: true, suppressSyncTrack: true });
      _emitCloudState();
      if (cloudSyncState.syncPrefs && cloudSyncState.user) {
        await syncPreferencesToCloud();
      }
    }

    async function _attachFirebaseAuthListener() {
      if (_authUnsub) return;
      const adapter = await getFirebaseAdapter();
      await adapter.checkRedirectResult().catch(() => null);
      try { sessionStorage.removeItem('catan_auth_redirect_pending'); } catch (_) {}
      _authUnsub = adapter.onAuthStateChanged(async (user) => {
        const prevUid = cloudSyncState.user?.uid || null;
        cloudSyncState.user = user;
        if (user) {
          await saveKey(CLOUD_ENABLED_KEY, true, { silent: true, allowDuringMigrationBlock: true, suppressSyncTrack: true });
          if (prevUid !== user.uid) {
            await syncNow();
          } else {
            _updateStatusFromOutbox();
          }
        } else {
          cloudSyncState.status = isCloudConfigured() ? 'local' : 'unconfigured';
          _emitCloudState();
        }
      });
    }

    async function signInCloudWithGoogle() {
      const adapter = await getFirebaseAdapter();
      await _attachFirebaseAuthListener();
      const user = await adapter.signInWithGoogle();
      if (user) {
        cloudSyncState.user = user;
        await saveKey(CLOUD_ENABLED_KEY, true, { silent: true, allowDuringMigrationBlock: true, suppressSyncTrack: true });
        await syncNow();
      }
      return user;
    }

    async function signInCloudWithEmail(email, password, { createAccount = false } = {}) {
      const adapter = await getFirebaseAdapter();
      await _attachFirebaseAuthListener();
      const user = createAccount
        ? await adapter.signUpWithEmail(email, password)
        : await adapter.signInWithEmail(email, password);
      if (user) {
        cloudSyncState.user = user;
        await saveKey(CLOUD_ENABLED_KEY, true, { silent: true, allowDuringMigrationBlock: true, suppressSyncTrack: true });
        await syncNow();
      }
      return user;
    }

    async function sendCloudPasswordReset(email) {
      const adapter = await getFirebaseAdapter();
      await adapter.sendPasswordReset(email);
    }

    async function signOutCloud({ clearLocalData = false } = {}) {
      clearTimeout(_pushDebounceTimer);
      clearTimeout(_retryTimer);
      if (isCloudConfigured()) {
        try {
          const adapter = await getFirebaseAdapter();
          await adapter.signOut();
        } catch (_) {}
      }
      cloudSyncState.user = null;
      cloudSyncState.lastError = null;
      cloudSyncState.status = isCloudConfigured() ? 'local' : 'unconfigured';
      _cursors = { uid: null, players: null, groups: null, games: null, lastSyncAt: null };
      await saveKeysAtomic([
        [CLOUD_ENABLED_KEY, false],
        [SYNC_CURSORS_KEY, _cursors]
      ], { silent: true, allowDuringMigrationBlock: true, suppressSyncTrack: true });
      const keys = getSyncOutbox().map(o => o.key);
      if (keys.length) await clearOutboxEntries(keys);
      if (clearLocalData) {
        await applyRemoteSyncSnapshot({
          players: [],
          groups: [],
          games: [],
          tombstones: { players: {}, groups: {}, games: {} }
        });
        if (typeof _onDataUpdated === 'function') _onDataUpdated();
      }
      cloudSyncState.pendingCount = 0;
      _emitCloudState();
      return true;
    }

    async function deleteCloudAccountAndData() {
      if (!cloudSyncState.user || !isCloudConfigured()) return false;
      const uid = cloudSyncState.user.uid;
      cloudSyncState.status = 'syncing';
      _emitCloudState();
      try {
        const adapter = await getFirebaseAdapter();
        await adapter.deleteAllUserDocs(uid);
        await adapter.deleteAccount();
        await signOutCloud({ clearLocalData: false });
        return true;
      } catch (err) {
        cloudSyncState.lastError = err?.message || String(err);
        cloudSyncState.status = 'error';
        _emitCloudState();
        throw err;
      }
    }

    async function initCloudSync({ onDataUpdated = null, onPrefsUpdated = null, onCollisionPrompt = null } = {}) {
      _onDataUpdated = onDataUpdated;
      _onPrefsUpdated = onPrefsUpdated;
      _onCollisionPrompt = onCollisionPrompt;

      cloudSyncState.supportedOrigin = isCloudOriginSupported();
      cloudSyncState.configured = isCloudConfigured();
      cloudSyncState.pendingCount = getSyncOutbox().length;

      const savedPrefsFlag = await loadKey(SYNC_PREFS_ENABLED_KEY, true);
      cloudSyncState.syncPrefs = savedPrefsFlag !== false;
      const savedCursors = await loadKey(SYNC_CURSORS_KEY, null);
      if (savedCursors && typeof savedCursors === 'object') {
        _cursors = { uid: null, players: null, groups: null, games: null, lastSyncAt: null, ...savedCursors };
        cloudSyncState.lastSyncAt = _cursors.lastSyncAt || null;
      }
      const savedConflicts = await loadKey(SYNC_CONFLICTS_KEY, []);
      cloudSyncState.conflicts = Array.isArray(savedConflicts) ? savedConflicts.slice(0, 10) : [];

      if (!_cloudInitDone) {
        _cloudInitDone = true;
        onLocalSyncOutboxChange((outbox) => {
          cloudSyncState.pendingCount = outbox.length;
          if (cloudSyncState.user) {
            if (_isOnline()) _schedulePush(1500);
            else {
              cloudSyncState.status = 'pending';
              _emitCloudState();
            }
          } else {
            _emitCloudState();
          }
        });

        if (typeof window !== 'undefined') {
          window.addEventListener('online', () => {
            if (cloudSyncState.user) syncNow().catch(() => {});
          });
          window.addEventListener('offline', () => {
            _updateStatusFromOutbox();
          });
        }
        if (typeof document !== 'undefined') {
          document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'visible' && cloudSyncState.user && _isOnline()) {
              const now = Date.now();
              if (now - _lastVisibilityPullAt >= VISIBILITY_PULL_COOLDOWN_MS) {
                _lastVisibilityPullAt = now;
                pullDeltaNow().catch(() => {});
              }
            }
          });
        }
      }

      _updateStatusFromOutbox();

      if (!cloudSyncState.configured) return;

      const cloudEnabled = await loadKey(CLOUD_ENABLED_KEY, false);
      let redirectPending = false;
      try { redirectPending = sessionStorage.getItem('catan_auth_redirect_pending') === '1'; } catch (_) {}

      if (cloudEnabled || redirectPending) {
        try {
          await _attachFirebaseAuthListener();
        } catch (err) {
          cloudSyncState.lastError = err?.message || String(err);
          cloudSyncState.status = 'error';
          _emitCloudState();
        }
      }
    }

    function resetCloudSyncForTesting() {
      clearTimeout(_pushDebounceTimer);
      clearTimeout(_prefsDebounceTimer);
      clearTimeout(_retryTimer);
      if (_authUnsub) { try { _authUnsub(); } catch (_) {} _authUnsub = null; }
      _cloudInitDone = false;
      _retryAttempt = 0;
      _syncInFlight = null;
      _cursors = { uid: null, players: null, groups: null, games: null, lastSyncAt: null };
      cloudSyncState.user = null;
      cloudSyncState.lastSyncAt = null;
      cloudSyncState.pendingCount = 0;
      cloudSyncState.lastError = null;
      cloudSyncState.conflicts = [];
      cloudSyncState.status = 'local';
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
      const showHistoryBtns = Boolean(
        appState.activeEditMode ||
        appState.editUndoStack.length > 0 ||
        appState.editRedoStack.length > 0
      );
      if (undoBtn) {
        undoBtn.style.display = showHistoryBtns ? '' : 'none';
        undoBtn.disabled = appState.editUndoStack.length === 0;
        undoBtn.title = appState.editUndoStack.length > 0
          ? t('undoTitle', { n: appState.editUndoStack.length })
          : t('undoEmptyTitle');
      }
      if (redoBtn) {
        redoBtn.style.display = showHistoryBtns ? '' : 'none';
        redoBtn.disabled = appState.editRedoStack.length === 0;
        redoBtn.title = appState.editRedoStack.length > 0
          ? t('redoTitle', { n: appState.editRedoStack.length })
          : t('redoEmptyTitle');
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
        textEl.textContent = t('swapBanner', { icon: meta.icon, terrain: tTerrain(res) || meta.terrain, num: numPart, coord: coordPart });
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
          showToast(t('swapCancelled'), 'info', 1800);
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
        if (swapped) showToast(t('swapDone'), 'ok', 2000);
        return;
      }

      if (appState.activeEditMode) {
        appState.selectedHexId = hexId;
        openEditModal(hexId);
        renderCurrentBoard();
      }
    }

    function openEditModal(hexId, { focus = true, focusSelector = null } = {}) {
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
      const isNoNumTerrain = isNoNumberHex(curRes, hexId, board.template);

      if (titleEl) {
        titleEl.textContent = t('editHexTitle', { q: hex.q, r: hex.r });
      }

      const filteredTerrains = getTemplateTerrains(board);
      const terrainsToShow = appState.editShowAllTerrains ? ALL_EDIT_TERRAINS : filteredTerrains;
      const curResMatch = curRes === 'lake2' ? 'lake' : curRes;

      terrainGrid.innerHTML = terrainsToShow.map(tKey => {
        const activeCls = tKey === curResMatch ? ' class="active"' : '';
        return `<button type="button" data-edit-res="${tKey}"${activeCls}>${RESOURCE_META[tKey].icon} ${tTerrain(tKey)}</button>`;
      }).join('');

      if (toggleAllBtn) {
        if (filteredTerrains.length >= ALL_EDIT_TERRAINS.length) {
          toggleAllBtn.style.display = 'none';
        } else {
          toggleAllBtn.style.display = 'block';
          toggleAllBtn.textContent = appState.editShowAllTerrains
            ? t('editShowOnlyTpl', { n: filteredTerrains.length })
            : t('editShowAll', { n: ALL_EDIT_TERRAINS.length });
          toggleAllBtn.onclick = () => {
            appState.editShowAllTerrains = !appState.editShowAllTerrains;
            openEditModal(hexId, { focus: false, focusSelector: '#btnToggleAllTerrains' });
          };
        }
      }

      const dualTokensOnBoard = [...new Set(board.numberAssignment.filter(v => typeof v === 'string' && v.includes('/')))];
      const hasDualMode = !!(board.template && board.template.dualTwoTwelve) || dualTokensOnBoard.length > 0;
      const dualExtras = hasDualMode ? [...new Set([...dualTokensOnBoard, '2/12', '2/3', '2/11', '3/12', '11/12'])] : [];
      const numbers = [2, 3, 4, 5, 6, 8, 9, 10, 11, 12, ...dualExtras, null];
      numberGrid.innerHTML = numbers.map(n => {
        const key = n === null ? 'none' : String(n);
        const isActive = (n === null && (curNum === null || curNum === undefined)) || (n !== null && curNum === n);
        const disabledAttr = (isNoNumTerrain && n !== null) ? ` disabled title="${t('editNoNumTitle')}"` : '';
        const isRedTok = (n === 6 || n === 8 || (typeof n === 'string' && n.split('/').some(x => x === '6' || x === '8')));
        const classes = [isActive ? 'active' : '', isRedTok ? 'num-red' : ''].filter(Boolean).join(' ');
        const classAttr = classes ? ` class="${classes}"` : '';
        const label = n === null ? t('editNoNum') : formatNumberToken(n, board.template);
        return `<button type="button" data-edit-num="${key}"${classAttr}${disabledAttr}>${label}</button>`;
      }).join('');

      modal.style.display = 'block';

      terrainGrid.querySelectorAll('[data-edit-res]').forEach(btn => {
        btn.addEventListener('click', () => {
          const nextRes = btn.dataset.editRes;
          applyBoardMutation(b => {
            b.resourceAssignment[hexId] = nextRes;
            if (isNoNumberHex(nextRes, hexId, b.template)) b.numberAssignment[hexId] = null;
          });
          openEditModal(hexId, { focus: false, focusSelector: `[data-edit-res="${nextRes}"]` });
        });
      });

      numberGrid.querySelectorAll('[data-edit-num]:not([disabled])').forEach(btn => {
        btn.addEventListener('click', () => {
          const val = btn.dataset.editNum;
          applyBoardMutation(b => {
            b.numberAssignment[hexId] = val === 'none' ? null : (val.includes('/') ? val : parseInt(val, 10));
          });
          openEditModal(hexId, { focus: false, focusSelector: `[data-edit-num="${val}"]` });
        });
      });

      const robberBtn = document.getElementById('btnMoveRobber');
      if (robberBtn) {
        const isHere = board.robberHexId === hexId;
        robberBtn.textContent = isHere ? t('btnRobberHere') : t('btnMoveRobber');
        robberBtn.onclick = () => {
          applyBoardMutation(b => { b.robberHexId = hexId; });
          openEditModal(hexId, { focus: false, focusSelector: '#btnMoveRobber' });
        };
      }

      const swapBtn = document.getElementById('btnStartSwap');
      if (swapBtn) {
        swapBtn.onclick = () => {
          appState.swapHexId = hexId;
          closeEditModal({ restoreFocus: false });
          updateSwapBanner();
          renderCurrentBoard();
          document.getElementById('btnCancelSwap')?.focus?.({ preventScroll: true });
        };
      }

      if (focusSelector) {
        const target = modal.querySelector(focusSelector) || terrainGrid.querySelector('button.active') || modal;
        if (target && typeof target.focus === 'function') {
          target.focus({ preventScroll: true });
        }
      } else if (focus) {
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

    let _boardEditorInitialized = false;

    function initBoardEditor({ onBoardEdited } = {}) {
      _onBoardEdited = onBoardEdited || null;
      if (_boardEditorInitialized) return;
      _boardEditorInitialized = true;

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
        showToast(t('swapCancelled'), 'info', 1800);
      });

      document.getElementById('btnToggleEdit')?.addEventListener('click', (e) => {
        appState.activeEditMode = !appState.activeEditMode;
        e.currentTarget.classList.toggle('active', appState.activeEditMode);
        e.currentTarget.setAttribute('aria-pressed', appState.activeEditMode ? 'true' : 'false');
        if (!appState.activeEditMode) {
          appState.selectedHexId = null;
          cancelSwapMode();
          closeEditModal({ restoreFocus: false });
        }
        updateEditToolbarUI();
        renderCurrentBoard();
      });

      // Trampa de foco Tab/Shift+Tab dentro del diálogo modal de edición
      const modalEl = document.getElementById('editModal');
      modalEl?.addEventListener('click', (e) => e.stopPropagation());
      modalEl?.addEventListener('keydown', (e) => {
        if (modalEl.style.display !== 'block') return;
        handleModalFocusTrap(modalEl, e);
      });
      document.addEventListener('click', (e) => {
        const modal = document.getElementById('editModal');
        if (!modal || modal.style.display !== 'block') return;
        if (e.target && typeof document.contains === 'function' && !document.contains(e.target)) return;
        if (e.target.closest && e.target.closest('#editModal')) return;
        if (e.target.closest && e.target.closest('[data-hex-id]')) return;
        if (e.target.closest && (e.target.closest('#btnUndoEdit') || e.target.closest('#btnRedoEdit') || e.target.closest('#btnToggleEdit'))) return;
        const lastHexId = appState.selectedHexId;
        appState.selectedHexId = null;
        renderCurrentBoard();
        closeEditModal({ restoreFocus: true, hexId: lastHexId });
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
            showToast(t('swapCancelled'), 'info', 1800);
          } else if (appState.activeEditMode) {
            e.preventDefault();
            appState.activeEditMode = false;
            appState.selectedHexId = null;
            const toggleBtn = document.getElementById('btnToggleEdit');
            toggleBtn?.classList.remove('active');
            toggleBtn?.setAttribute('aria-pressed', 'false');
            updateEditToolbarUI();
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

    // >>> MODULE: src/ui/qr.js
    // ============================================================
    // GENERADOR DE CÓDIGO QR EN SVG (ISO/IEC 18004 · 0 DEPENDENCIAS)
    // ============================================================

    // GF(256) con polinomio primitivo x^8 + x^4 + x^3 + x^2 + 1 (0x11D)
    const GF_EXP = new Uint8Array(512);
    const GF_LOG = new Uint8Array(256);
    (() => {
      let x = 1;
      for (let i = 0; i < 255; i++) {
        GF_EXP[i] = x;
        GF_LOG[x] = i;
        x <<= 1;
        if (x & 0x100) x ^= 0x11D;
      }
      for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
    })();

    function gfMul(a, b) {
      if (a === 0 || b === 0) return 0;
      return GF_EXP[GF_LOG[a] + GF_LOG[b]];
    }

    function rsGeneratorPoly(degree) {
      let poly = [1];
      for (let i = 0; i < degree; i++) {
        const next = new Array(poly.length + 1).fill(0);
        const factor = GF_EXP[i];
        for (let j = 0; j < poly.length; j++) {
          next[j] ^= poly[j];
          next[j + 1] ^= gfMul(poly[j], factor);
        }
        poly = next;
      }
      return poly;
    }

    function rsComputeEcc(data, ecLen) {
      const gen = rsGeneratorPoly(ecLen);
      const res = new Uint8Array(ecLen);
      for (let i = 0; i < data.length; i++) {
        const factor = data[i] ^ res[0];
        res.copyWithin(0, 1);
        res[ecLen - 1] = 0;
        if (factor !== 0) {
          for (let j = 0; j < ecLen; j++) {
            res[j] ^= gfMul(gen[j + 1], factor);
          }
        }
      }
      return res;
    }

    // Tabla ISO/IEC 18004 Nivel L (Versiones 1–10, hasta 271 bytes UTF-8)
    const QR_LEVEL_L = [
      null,
      { v: 1,  size: 21, total: 26,  ec: 7,  blocks: [[1, 19]],           align: [] },
      { v: 2,  size: 25, total: 44,  ec: 10, blocks: [[1, 34]],           align: [6, 18] },
      { v: 3,  size: 29, total: 70,  ec: 15, blocks: [[1, 55]],           align: [6, 22] },
      { v: 4,  size: 33, total: 100, ec: 20, blocks: [[1, 80]],           align: [6, 26] },
      { v: 5,  size: 37, total: 134, ec: 26, blocks: [[1, 108]],          align: [6, 30] },
      { v: 6,  size: 41, total: 172, ec: 18, blocks: [[2, 68]],           align: [6, 34] },
      { v: 7,  size: 45, total: 196, ec: 20, blocks: [[2, 78]],           align: [6, 22, 38] },
      { v: 8,  size: 49, total: 242, ec: 24, blocks: [[2, 97]],           align: [6, 24, 42] },
      { v: 9,  size: 53, total: 292, ec: 30, blocks: [[2, 116]],          align: [6, 26, 46] },
      { v: 10, size: 57, total: 346, ec: 18, blocks: [[2, 68], [2, 69]],  align: [6, 28, 50] }
    ];

    const QR_VERSION_BITS = {
      7: 0x07C94,
      8: 0x085BC,
      9: 0x09A99,
      10: 0x0A4D3
    };

    function utf8Bytes(str) {
      if (typeof TextEncoder !== 'undefined') {
        return Array.from(new TextEncoder().encode(String(str)));
      }
      const s = unescape(encodeURIComponent(String(str)));
      const out = [];
      for (let i = 0; i < s.length; i++) out.push(s.charCodeAt(i));
      return out;
    }

    function getFormatBitsLevelL(maskIdx) {
      // Nivel L = 01 (2 bits) + máscara (3 bits) -> BCH(15,5) con 0x537, XOR 0x5412
      const data = (0b01 << 3) | (maskIdx & 7);
      let rem = data << 10;
      for (let i = 14; i >= 10; i--) {
        if ((rem >> i) & 1) rem ^= (0x537 << (i - 10));
      }
      return ((data << 10) | rem) ^ 0x5412;
    }

    function selectVersion(byteLen) {
      for (let v = 1; v < QR_LEVEL_L.length; v++) {
        const cfg = QR_LEVEL_L[v];
        const dataCap = cfg.blocks.reduce((acc, [cnt, cw]) => acc + cnt * cw, 0);
        const headerBits = 4 + (v >= 10 ? 16 : 8);
        if (headerBits + byteLen * 8 <= dataCap * 8) return cfg;
      }
      return null;
    }

    function buildCodewords(bytes, cfg) {
      const dataCap = cfg.blocks.reduce((acc, [cnt, cw]) => acc + cnt * cw, 0);
      const bits = [];
      const pushBits = (val, len) => {
        for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
      };
      pushBits(0b0100, 4); // Modo Byte
      pushBits(bytes.length, cfg.v >= 10 ? 16 : 8);
      for (let i = 0; i < bytes.length; i++) pushBits(bytes[i], 8);
      // Terminador (hasta 4 ceros)
      const capBits = dataCap * 8;
      for (let i = 0; i < 4 && bits.length < capBits; i++) bits.push(0);
      while (bits.length % 8 !== 0) bits.push(0);

      const data = [];
      for (let i = 0; i < bits.length; i += 8) {
        let b = 0;
        for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
        data.push(b);
      }
      let padToggle = 0;
      while (data.length < dataCap) {
        data.push(padToggle === 0 ? 0xEC : 0x11);
        padToggle ^= 1;
      }

      // Dividir en bloques y calcular Reed-Solomon
      const dataBlocks = [];
      const ecBlocks = [];
      let offset = 0;
      cfg.blocks.forEach(([cnt, cwLen]) => {
        for (let i = 0; i < cnt; i++) {
          const slice = data.slice(offset, offset + cwLen);
          offset += cwLen;
          dataBlocks.push(slice);
          ecBlocks.push(rsComputeEcc(slice, cfg.ec));
        }
      });

      // Intercalar palabras de datos y luego palabras de corrección
      const out = [];
      const maxDataLen = Math.max(...dataBlocks.map(b => b.length));
      for (let i = 0; i < maxDataLen; i++) {
        for (let b = 0; b < dataBlocks.length; b++) {
          if (i < dataBlocks[b].length) out.push(dataBlocks[b][i]);
        }
      }
      for (let i = 0; i < cfg.ec; i++) {
        for (let b = 0; b < ecBlocks.length; b++) {
          out.push(ecBlocks[b][i]);
        }
      }
      return out;
    }

    function maskCondition(maskIdx, r, c) {
      switch (maskIdx) {
        case 0: return (r + c) % 2 === 0;
        case 1: return r % 2 === 0;
        case 2: return c % 3 === 0;
        case 3: return (r + c) % 3 === 0;
        case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
        case 5: return ((r * c) % 2 + (r * c) % 3) === 0;
        case 6: return (((r * c) % 2 + (r * c) % 3) % 2) === 0;
        case 7: return (((r + c) % 2 + (r * c) % 3) % 2) === 0;
        default: return false;
      }
    }

    function penaltyScore(mat, size) {
      let score = 0;
      // 1. Filas y columnas consecutivas del mismo color
      for (let r = 0; r < size; r++) {
        let runR = 1, runC = 1;
        for (let c = 1; c < size; c++) {
          if (mat[r][c] === mat[r][c - 1]) {
            runR++;
            if (runR === 5) score += 3;
            else if (runR > 5) score += 1;
          } else runR = 1;
          if (mat[c][r] === mat[c - 1][r]) {
            runC++;
            if (runC === 5) score += 3;
            else if (runC > 5) score += 1;
          } else runC = 1;
        }
      }
      // 2. Bloques 2×2
      for (let r = 0; r < size - 1; r++) {
        for (let c = 0; c < size - 1; c++) {
          const v = mat[r][c];
          if (v === mat[r][c + 1] && v === mat[r + 1][c] && v === mat[r + 1][c + 1]) score += 3;
        }
      }
      // 3. Proporción de módulos oscuros
      let dark = 0;
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) if (mat[r][c]) dark++;
      }
      const pct = (dark * 100) / (size * size);
      score += Math.floor(Math.abs(pct - 50) / 5) * 10;
      return score;
    }

    function generateQrMatrix(text) {
      const bytes = utf8Bytes(text);
      const cfg = selectVersion(bytes.length);
      if (!cfg) return null;
      const size = cfg.size;
      const codewords = buildCodewords(bytes, cfg);

      const isFunc = Array.from({ length: size }, () => new Uint8Array(size));
      const base = Array.from({ length: size }, () => new Uint8Array(size));

      const setFunc = (r, c, val) => {
        if (r < 0 || r >= size || c < 0 || c >= size) return;
        isFunc[r][c] = 1;
        base[r][c] = val ? 1 : 0;
      };

      // 3 patrones de búsqueda + separadores
      const placeFinder = (tr, tc) => {
        for (let dr = -1; dr <= 7; dr++) {
          for (let dc = -1; dc <= 7; dc++) {
            const r = tr + dr, c = tc + dc;
            if (r < 0 || r >= size || c < 0 || c >= size) continue;
            const inBorder = dr === 0 || dr === 6 || dc === 0 || dc === 6;
            const inCenter = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
            const inSep = dr === -1 || dr === 7 || dc === -1 || dc === 7;
            setFunc(r, c, !inSep && (inBorder || inCenter));
          }
        }
      };
      placeFinder(0, 0);
      placeFinder(0, size - 7);
      placeFinder(size - 7, 0);

      // Patrones de temporización
      for (let i = 8; i < size - 8; i++) {
        setFunc(6, i, i % 2 === 0);
        setFunc(i, 6, i % 2 === 0);
      }

      // Patrones de alineación
      const aligns = cfg.align;
      for (let i = 0; i < aligns.length; i++) {
        for (let j = 0; j < aligns.length; j++) {
          const cr = aligns[i], cc = aligns[j];
          const overlapsTopLeft = cr <= 8 && cc <= 8;
          const overlapsTopRight = cr <= 8 && cc >= size - 9;
          const overlapsBotLeft = cr >= size - 9 && cc <= 8;
          if (overlapsTopLeft || overlapsTopRight || overlapsBotLeft) continue;
          for (let dr = -2; dr <= 2; dr++) {
            for (let dc = -2; dc <= 2; dc++) {
              const dist = Math.max(Math.abs(dr), Math.abs(dc));
              setFunc(cr + dr, cc + dc, dist !== 1);
            }
          }
        }
      }

      // Módulo oscuro fijo y reserva de información de formato
      setFunc(size - 8, 8, 1);
      for (let i = 0; i < 9; i++) {
        if (!isFunc[8][i]) setFunc(8, i, 0);
        if (!isFunc[i][8]) setFunc(i, 8, 0);
      }
      for (let i = 0; i < 8; i++) {
        setFunc(8, size - 1 - i, 0);
        if (i < 7) setFunc(size - 1 - i, 8, 0);
      }

      // Información de versión (v >= 7)
      if (cfg.v >= 7 && QR_VERSION_BITS[cfg.v]) {
        const vBits = QR_VERSION_BITS[cfg.v];
        for (let i = 0; i < 18; i++) {
          const bit = (vBits >> i) & 1;
          const r = Math.floor(i / 3);
          const c = size - 11 + (i % 3);
          setFunc(r, c, bit);
          setFunc(c, r, bit);
        }
      }

      // Colocación de bits en zigzag (saltando columna 6)
      let bitIdx = 0;
      const totalBits = codewords.length * 8;
      let upward = true;
      for (let col = size - 1; col >= 1; col -= 2) {
        if (col === 6) col--;
        for (let step = 0; step < size; step++) {
          const r = upward ? (size - 1 - step) : step;
          for (let dx = 0; dx < 2; dx++) {
            const c = col - dx;
            if (isFunc[r][c]) continue;
            let bit = 0;
            if (bitIdx < totalBits) {
              bit = (codewords[bitIdx >> 3] >> (7 - (bitIdx & 7))) & 1;
              bitIdx++;
            }
            base[r][c] = bit;
          }
        }
        upward = !upward;
      }

      // Evaluar las 8 máscaras y elegir la de menor penalización
      let bestMat = null;
      let bestScore = Infinity;
      for (let m = 0; m < 8; m++) {
        const mat = base.map((row, r) => row.map((v, c) => (isFunc[r][c] ? v : (maskCondition(m, r, c) ? (v ^ 1) : v))));
        const fmt = getFormatBitsLevelL(m);
        for (let i = 0; i <= 5; i++) mat[8][i] = (fmt >> (14 - i)) & 1;
        mat[8][7] = (fmt >> 8) & 1;
        mat[8][8] = (fmt >> 7) & 1;
        mat[7][8] = (fmt >> 6) & 1;
        for (let i = 9; i < 15; i++) mat[14 - i][8] = (fmt >> (14 - i)) & 1;
        for (let i = 0; i < 8; i++) mat[8][size - 1 - i] = (fmt >> i) & 1;
        for (let i = 0; i < 7; i++) mat[size - 1 - i][8] = (fmt >> (14 - i)) & 1;

        const sc = penaltyScore(mat, size);
        if (sc < bestScore) {
          bestScore = sc;
          bestMat = mat;
        }
      }
      return { version: cfg.v, size, modules: bestMat };
    }

    function renderQrSvg(text, { margin = 4, darkColor = '#1C1712', lightColor = '#FFFFFF' } = {}) {
      const qr = generateQrMatrix(text);
      if (!qr) return '';
      const dim = qr.size + margin * 2;
      let d = '';
      for (let r = 0; r < qr.size; r++) {
        const row = qr.modules[r];
        for (let c = 0; c < qr.size; c++) {
          if (row[c]) d += `M${c + margin},${r + margin}h1v1h-1z`;
        }
      }
      return `<svg class="qr-svg" viewBox="0 0 ${dim} ${dim}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escapeHtml(t('qrAriaLabel'))}"><rect width="${dim}" height="${dim}" rx="2" fill="${lightColor}"/><path d="${d}" fill="${darkColor}"/></svg>`;
    }

    let _qrPrevFocus = null;

    function closeQrModal() {
      if (typeof document === 'undefined') return;
      const overlay = document.getElementById('qrModalOverlay');
      if (!overlay) return;
      overlay.style.display = 'none';
      if (_qrPrevFocus && typeof _qrPrevFocus.focus === 'function') {
        try { _qrPrevFocus.focus({ preventScroll: true }); } catch (_) {}
      }
      _qrPrevFocus = null;
    }

    function openQrModal(payloadText, seedDisplay = '') {
      if (typeof document === 'undefined') return false;
      const overlay = document.getElementById('qrModalOverlay');
      const box = document.getElementById('qrSvgHost');
      const codeEl = document.getElementById('qrSeedText');
      const hintEl = document.getElementById('qrModalHint');
      if (!overlay || !box) return false;

      const svg = renderQrSvg(payloadText);
      if (!svg) {
        showToast(t('qrTooLongErr'), 'error', 3500);
        return false;
      }
      _qrPrevFocus = document.activeElement;
      box.innerHTML = svg;
      if (codeEl) codeEl.textContent = seedDisplay || payloadText;
      if (hintEl) {
        const isFile = typeof window !== 'undefined' && window.location && window.location.protocol === 'file:';
        hintEl.textContent = isFile ? t('qrHintFile') : t('qrHintUrl');
      }
      overlay.style.display = 'flex';
      const closeBtn = document.getElementById('btnCloseQrModal');
      if (closeBtn) closeBtn.focus({ preventScroll: true });
      return true;
    }

    let _qrModalInitialized = false;

    function initQrModal() {
      if (_qrModalInitialized) return;
      if (typeof document === 'undefined') return;
      const overlay = document.getElementById('qrModalOverlay');
      if (!overlay) return;
      _qrModalInitialized = true;
      document.getElementById('btnCloseQrModal')?.addEventListener('click', closeQrModal);
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeQrModal();
      });
      overlay.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          closeQrModal();
          return;
        }
        if (overlay.style.display && overlay.style.display !== 'none') {
          handleModalFocusTrap(overlay, e);
        }
      });
    }

    // >>> MODULE: src/ui/tabletop.js
    // ============================================================
    // ASISTENTE DE MESA (SORTEO SERPIENTE, DADOS, EVENTOS M&B Y CyC)
    // ============================================================

    const DICE_SESSION_LS_KEY = 'catan_dice_session';
    const TIMER_PREFS_LS_KEY = 'catan_timer_prefs';
    const TIMER_PRESETS_SEC = [60, 90, 120, 180];
    const TIMER_WARN_SEC = 15;

    // Distribución exacta de 36 cartas numéricas del mazo de Cartas de Evento (M&B 6.ª ed.) + Año Nuevo (5.ª desde el fondo)
    const TB_EVENT_DECK_SPEC = [
      { num: 2,  es: 'Plaga',              en: 'Plague' },
      { num: 3,  es: 'Año de Abundancia',  en: 'Year of Plenty' },
      { num: 3,  es: 'Torneo',             en: 'Tournament' },
      { num: 4,  es: 'Buen Vecino',        en: 'Good Neighbors' },
      { num: 4,  es: 'Calma',              en: 'Calm Sea' },
      { num: 4,  es: 'Comercio',           en: 'Trade Advantage' },
      { num: 5,  es: 'Terremoto',          en: 'Earthquake' },
      { num: 5,  es: 'Calma',              en: 'Calm Sea' },
      { num: 5,  es: 'Año de Abundancia',  en: 'Year of Plenty' },
      { num: 5,  es: 'Torneo',             en: 'Tournament' },
      { num: 6,  es: 'Epidemia',           en: 'Epidemic' },
      { num: 6,  es: 'Calma',              en: 'Calm Sea' },
      { num: 6,  es: 'Buen Vecino',        en: 'Good Neighbors' },
      { num: 6,  es: 'Conflicto Comercial',en: 'Trade Conflict' },
      { num: 6,  es: 'Progreso',           en: 'Progress' },
      { num: 7,  es: 'Ataque del Ladrón',  en: 'Robber Attacks' },
      { num: 7,  es: 'Ataque del Ladrón',  en: 'Robber Attacks' },
      { num: 7,  es: 'Ataque del Ladrón',  en: 'Robber Attacks' },
      { num: 7,  es: 'Ladrón Huye',        en: 'Robber Flees' },
      { num: 7,  es: 'Ladrón Huye',        en: 'Robber Flees' },
      { num: 7,  es: 'Ladrón Huye',        en: 'Robber Flees' },
      { num: 8,  es: 'Epidemia',           en: 'Epidemic' },
      { num: 8,  es: 'Calma',              en: 'Calm Sea' },
      { num: 8,  es: 'Comercio',           en: 'Trade Advantage' },
      { num: 8,  es: 'Progreso',           en: 'Progress' },
      { num: 8,  es: 'Torneo',             en: 'Tournament' },
      { num: 9,  es: 'Buen Vecino',        en: 'Good Neighbors' },
      { num: 9,  es: 'Calma',              en: 'Calm Sea' },
      { num: 9,  es: 'Conflicto Comercial',en: 'Trade Conflict' },
      { num: 9,  es: 'Calma',              en: 'Calm Sea' },
      { num: 10, es: 'Año de Abundancia',  en: 'Year of Plenty' },
      { num: 10, es: 'Calma',              en: 'Calm Sea' },
      { num: 10, es: 'Progreso',           en: 'Progress' },
      { num: 11, es: 'Terremoto',          en: 'Earthquake' },
      { num: 11, es: 'Calma',              en: 'Calm Sea' },
      { num: 12, es: 'Torneo',             en: 'Tournament' }
    ];

    // 6 caras del dado de eventos de Ciudades y Caballeros
    const CK_EVENT_DIE_FACES = [
      { id: 'barbarian', icon: '⛵', color: '#1F2937', es: 'Barco Bárbaro', en: 'Barbarian Ship' },
      { id: 'barbarian', icon: '⛵', color: '#1F2937', es: 'Barco Bárbaro', en: 'Barbarian Ship' },
      { id: 'barbarian', icon: '⛵', color: '#1F2937', es: 'Barco Bárbaro', en: 'Barbarian Ship' },
      { id: 'trade',     icon: '🟡', color: '#C69214', es: 'Comercio',      en: 'Trade' },
      { id: 'science',   icon: '🟢', color: '#2F7D3E', es: 'Ciencia',       en: 'Science' },
      { id: 'politics',  icon: '🔵', color: '#2563EB', es: 'Política',      en: 'Politics' }
    ];
    const CK_FACE_BY_ID = {
      barbarian: CK_EVENT_DIE_FACES[0],
      trade: CK_EVENT_DIE_FACES[3],
      science: CK_EVENT_DIE_FACES[4],
      politics: CK_EVENT_DIE_FACES[5]
    };

    // Pesos teóricos de 2d6 (sobre 36)
    const TWO_D6_WEIGHTS = { 2: 1, 3: 2, 4: 3, 5: 4, 6: 5, 7: 6, 8: 5, 9: 4, 10: 3, 11: 2, 12: 1 };

    function emptyDiceCounts() {
      return { 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0, 10: 0, 11: 0, 12: 0 };
    }

    function emptyCkEvents() {
      return { barbarian: 0, trade: 0, science: 0, politics: 0 };
    }

    const tabletopState = {
      activeTab: 'turn',        // 'turn' | 'dice' | 'timer'
      selectedPlayerIds: [],
      customNamesText: '',
      lastOrder: null,          // { round1: [{ name, color }], round2: [...] }
      diceMode: 'dice',         // 'dice' | 'events' | 'manual'
      manualCkFaceId: '',       // '' | 'barbarian' | 'trade' | 'science' | 'politics'
      highlightBoard: true,
      counts: emptyDiceCounts(),
      ckEvents: emptyCkEvents(),
      totalRolls: 0,
      history: [],              // hasta 120 lanzamientos para soportar deshacer completo
      lastRoll: null,
      eventDeck: [],
      barbarianPos: 0,          // 0..7 en pista bárbara CyC
      // Temporizador opcional por turno (V6.6)
      timerDurationSec: 90,
      timerRemainingMs: 90000,
      timerRunning: false,
      timerEndAt: null,
      timerSound: true,
      timerWarned15: false,
      timerExpired: false,
      timerPlayerIdx: 0,
      timerTurnCount: 1
    };

    let _ttPrevFocus = null;
    let _onHighlightChange = null;
    let _onRegisterNewGame = null;
    let _onSavedToExistingGame = null;
    let _ttTimerInterval = null;
    let _ttHiddenTimeout = null;
    let _ttAudioCtx = null;
    let _ngTimerPlayersFn = null;

    function getActiveTimerRoster() {
      if (tabletopState.lastOrder?.round1?.length > 0) return tabletopState.lastOrder.round1;
      if (typeof _ngTimerPlayersFn === 'function') {
        const list = _ngTimerPlayersFn() || [];
        if (list.length > 0) return list;
      }
      return [];
    }

    function persistTimerPrefs({ notifyCloud = true } = {}) {
      try {
        if (typeof localStorage === 'undefined') return;
        localStorage.setItem(TIMER_PREFS_LS_KEY, JSON.stringify({
          durationSec: tabletopState.timerDurationSec,
          sound: tabletopState.timerSound
        }));
      } catch (_) {}
      if (notifyCloud) schedulePrefsSync();
    }

    function applyTimerPrefsFromCloud(prefs) {
      if (!prefs || typeof prefs !== 'object') return;
      let changed = false;
      const dur = parseInt(prefs.timerDurationSec, 10);
      if (Number.isFinite(dur) && dur >= 15 && dur <= 600 && dur !== tabletopState.timerDurationSec) {
        tabletopState.timerDurationSec = dur;
        if (!tabletopState.timerRunning) tabletopState.timerRemainingMs = dur * 1000;
        changed = true;
      }
      if (typeof prefs.timerSound === 'boolean' && prefs.timerSound !== tabletopState.timerSound) {
        tabletopState.timerSound = prefs.timerSound;
        changed = true;
      }
      if (changed) {
        persistTimerPrefs({ notifyCloud: false });
        updateTimerDisplayDom();
      }
    }

    function restoreTimerPrefs() {
      try {
        if (typeof localStorage === 'undefined') return;
        const raw = localStorage.getItem(TIMER_PREFS_LS_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object') return;
        const dur = parseInt(parsed.durationSec, 10);
        if (Number.isFinite(dur) && dur >= 15 && dur <= 600) {
          tabletopState.timerDurationSec = dur;
          tabletopState.timerRemainingMs = dur * 1000;
        }
        if (typeof parsed.sound === 'boolean') {
          tabletopState.timerSound = parsed.sound;
        }
      } catch (_) {}
    }

    function playTimerChime(kind = 'warn') {
      if (!tabletopState.timerSound || typeof window === 'undefined') return;
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return;
      try {
        if (!_ttAudioCtx) _ttAudioCtx = new AudioCtor();
        if (_ttAudioCtx.state === 'suspended' && typeof _ttAudioCtx.resume === 'function') {
          _ttAudioCtx.resume().catch(() => {});
        }
        const now = _ttAudioCtx.currentTime;
        const notes = kind === 'done'
          ? [{ f: 523.25, t: 0, d: 0.16 }, { f: 392.0, t: 0.18, d: 0.28 }]
          : [{ f: 659.25, t: 0, d: 0.11 }];
        notes.forEach(({ f, t: off, d }) => {
          const osc = _ttAudioCtx.createOscillator();
          const gain = _ttAudioCtx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f, now + off);
          gain.gain.setValueAtTime(0.001, now + off);
          gain.gain.exponentialRampToValueAtTime(0.11, now + off + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + off + d);
          osc.connect(gain);
          gain.connect(_ttAudioCtx.destination);
          osc.start(now + off);
          osc.stop(now + off + d + 0.02);
        });
      } catch (_) {}
    }

    function formatTimerClock(ms) {
      const totalSec = Math.max(0, Math.ceil((Number(ms) || 0) / 1000));
      const mins = Math.floor(totalSec / 60);
      const secs = totalSec % 60;
      return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }

    function stopTimerInterval() {
      if (_ttTimerInterval !== null) {
        clearInterval(_ttTimerInterval);
        _ttTimerInterval = null;
      }
      if (_ttHiddenTimeout !== null) {
        clearTimeout(_ttHiddenTimeout);
        _ttHiddenTimeout = null;
      }
    }

    function scheduleTimerTickLoop() {
      stopTimerInterval();
      if (!tabletopState.timerRunning || !tabletopState.timerEndAt) return;
      const isHidden = typeof document !== 'undefined' && document.hidden === true;
      if (isHidden) {
        // En segundo plano: 0 % CPU en repintado; solo 1 despertador exacto para aviso 15s o fin
        const rem = Math.max(0, tabletopState.timerEndAt - Date.now());
        const warnMs = Math.min(TIMER_WARN_SEC, Math.floor(tabletopState.timerDurationSec / 2)) * 1000;
        const waitMs = (!tabletopState.timerWarned15 && rem > warnMs) ? Math.max(50, rem - warnMs) : Math.max(50, rem);
        if (typeof setTimeout === 'function') {
          _ttHiddenTimeout = setTimeout(() => {
            tickTabletopTimer(Date.now());
            if (tabletopState.timerRunning) scheduleTimerTickLoop();
          }, waitMs);
        }
        return;
      }
      if (typeof setInterval === 'function') {
        _ttTimerInterval = setInterval(() => tickTabletopTimer(Date.now()), 200);
      }
    }

    function updateTimerDisplayDom() {
      if (typeof document === 'undefined') return;
      const clockStr = formatTimerClock(tabletopState.timerRemainingMs);
      const totalMs = Math.max(1000, tabletopState.timerDurationSec * 1000);
      const pct = Math.max(0, Math.min(100, (tabletopState.timerRemainingMs / totalMs) * 100));
      const remSec = Math.ceil(tabletopState.timerRemainingMs / 1000);
      const isExpired = tabletopState.timerExpired || tabletopState.timerRemainingMs <= 0;
      const isWarn = !isExpired && remSec > 0 && remSec <= Math.min(TIMER_WARN_SEC, Math.floor(tabletopState.timerDurationSec / 2));
      const statusStr = isExpired
        ? t('ttTimerTimeUp')
        : (isWarn ? t('ttTimerWarningSoon') : (tabletopState.timerRunning ? t('ttTimerRunning') : t('ttTimerReady')));
      const toggleStr = tabletopState.timerRunning ? t('ttTimerPause') : t('ttTimerStart');

      const tabBtn = document.querySelector('#tabletopTabs button[data-tt-tab="timer"]');
      if (tabBtn) {
        tabBtn.textContent = tabletopState.timerRunning
          ? `${t('ttTabTimer')} · ${clockStr}`
          : (isExpired ? `${t('ttTabTimer')} · 00:00` : t('ttTabTimer'));
      }

      document.querySelectorAll('[data-timer-readout]').forEach(el => { el.textContent = clockStr; });
      document.querySelectorAll('[data-timer-fill]').forEach(el => { el.style.width = `${pct.toFixed(1)}%`; });
      document.querySelectorAll('[data-timer-stage]').forEach(el => {
        el.classList.toggle('is-warn', isWarn);
        el.classList.toggle('is-expired', isExpired);
        el.classList.toggle('is-running', tabletopState.timerRunning && !isExpired);
      });
      document.querySelectorAll('[data-timer-status]').forEach(el => { el.textContent = statusStr; });
      document.querySelectorAll('[data-timer-toggle]').forEach(el => { el.textContent = toggleStr; });
      document.querySelectorAll('[data-timer-preset]').forEach(btn => {
        btn.classList.toggle('active', parseInt(btn.dataset.timerPreset, 10) === tabletopState.timerDurationSec);
      });

      const roster = getActiveTimerRoster();
      if (roster.length > 0 && tabletopState.timerPlayerIdx >= roster.length) {
        tabletopState.timerPlayerIdx = 0;
      }
      const activePlayer = roster.length > 0 ? roster[tabletopState.timerPlayerIdx] : null;
      const nextPlayer = roster.length > 1 ? roster[(tabletopState.timerPlayerIdx + 1) % roster.length] : null;

      const ngSummaryMeta = document.getElementById('ngTimerSummaryMeta');
      if (ngSummaryMeta) {
        const parts = [];
        if (tabletopState.timerRunning || isExpired || tabletopState.timerRemainingMs !== tabletopState.timerDurationSec * 1000) {
          parts.push(clockStr);
        }
        if (activePlayer) parts.push(activePlayer.name);
        ngSummaryMeta.textContent = parts.join(' · ');
      }
      const ngPlayerSlot = document.getElementById('ngTimerPlayerSlot');
      if (ngPlayerSlot) {
        if (activePlayer) {
          ngPlayerSlot.innerHTML = `<span class="tt-timer-turn-badge">${escapeHtml(t('ttTimerTurnNum', { n: tabletopState.timerTurnCount }))}</span>`
            + `<span class="color-dot" style="background:${sanitizeColor(activePlayer.color)}"></span>`
            + `<strong>${escapeHtml(activePlayer.name)}</strong>`
            + (nextPlayer ? `<span class="tt-timer-next-hint">→ ${escapeHtml(nextPlayer.name)}</span>` : '');
        } else {
          ngPlayerSlot.innerHTML = `<span class="tt-timer-next-hint">${escapeHtml(t('ngTimerSelectPlayersHint'))}</span>`;
        }
      }
    }

    function setTabletopTimerDuration(seconds) {
      const clamped = Math.max(15, Math.min(600, Math.round(Number(seconds) || 90)));
      stopTimerInterval();
      tabletopState.timerDurationSec = clamped;
      tabletopState.timerRemainingMs = clamped * 1000;
      tabletopState.timerRunning = false;
      tabletopState.timerEndAt = null;
      tabletopState.timerWarned15 = false;
      tabletopState.timerExpired = false;
      persistTimerPrefs();
      updateTimerDisplayDom();
      return clamped;
    }

    function tickTabletopTimer(nowMs = Date.now()) {
      if (!tabletopState.timerRunning || !tabletopState.timerEndAt) return tabletopState.timerRemainingMs;
      const rem = Math.max(0, tabletopState.timerEndAt - nowMs);
      tabletopState.timerRemainingMs = rem;
      const warnThresholdSec = Math.min(TIMER_WARN_SEC, Math.floor(tabletopState.timerDurationSec / 2));
      if (rem > 0 && Math.ceil(rem / 1000) <= warnThresholdSec && !tabletopState.timerWarned15) {
        tabletopState.timerWarned15 = true;
        playTimerChime('warn');
      }
      if (rem <= 0) {
        stopTimerInterval();
        tabletopState.timerRunning = false;
        tabletopState.timerEndAt = null;
        if (!tabletopState.timerExpired) {
          tabletopState.timerExpired = true;
          playTimerChime('done');
        }
      }
      updateTimerDisplayDom();
      return rem;
    }

    function startTabletopTimer(nowMs = Date.now()) {
      if (tabletopState.timerRemainingMs <= 0 || tabletopState.timerExpired) {
        tabletopState.timerRemainingMs = tabletopState.timerDurationSec * 1000;
        tabletopState.timerWarned15 = false;
        tabletopState.timerExpired = false;
      }
      tabletopState.timerRunning = true;
      tabletopState.timerEndAt = nowMs + tabletopState.timerRemainingMs;
      scheduleTimerTickLoop();
      updateTimerDisplayDom();
      return true;
    }

    function pauseTabletopTimer(nowMs = Date.now()) {
      if (tabletopState.timerRunning && tabletopState.timerEndAt) {
        tabletopState.timerRemainingMs = Math.max(0, tabletopState.timerEndAt - nowMs);
      }
      stopTimerInterval();
      tabletopState.timerRunning = false;
      tabletopState.timerEndAt = null;
      updateTimerDisplayDom();
      return tabletopState.timerRemainingMs;
    }

    function toggleTabletopTimer(nowMs = Date.now()) {
      if (tabletopState.timerRunning) {
        pauseTabletopTimer(nowMs);
        return false;
      }
      return startTabletopTimer(nowMs);
    }

    function resetTabletopTimer() {
      stopTimerInterval();
      tabletopState.timerRunning = false;
      tabletopState.timerEndAt = null;
      tabletopState.timerRemainingMs = tabletopState.timerDurationSec * 1000;
      tabletopState.timerWarned15 = false;
      tabletopState.timerExpired = false;
      updateTimerDisplayDom();
      return tabletopState.timerRemainingMs;
    }

    function extendTabletopTimer(extraSeconds = 30, nowMs = Date.now()) {
      const addMs = Math.max(5, Math.round(Number(extraSeconds) || 30)) * 1000;
      if (tabletopState.timerRunning && tabletopState.timerEndAt) {
        tabletopState.timerRemainingMs = Math.max(0, tabletopState.timerEndAt - nowMs) + addMs;
        tabletopState.timerEndAt = nowMs + tabletopState.timerRemainingMs;
      } else {
        tabletopState.timerRemainingMs = Math.max(0, tabletopState.timerRemainingMs) + addMs;
      }
      tabletopState.timerExpired = false;
      if (Math.ceil(tabletopState.timerRemainingMs / 1000) > TIMER_WARN_SEC) {
        tabletopState.timerWarned15 = false;
      }
      updateTimerDisplayDom();
      return tabletopState.timerRemainingMs;
    }

    function nextTabletopTurn(nowMs = Date.now()) {
      const wasRunning = tabletopState.timerRunning;
      const order = getActiveTimerRoster();
      if (order.length > 0) {
        tabletopState.timerPlayerIdx = (tabletopState.timerPlayerIdx + 1) % order.length;
      } else {
        tabletopState.timerPlayerIdx = 0;
      }
      tabletopState.timerTurnCount = (tabletopState.timerTurnCount || 1) + 1;
      resetTabletopTimer();
      if (wasRunning) startTabletopTimer(nowMs);
      return {
        playerIdx: tabletopState.timerPlayerIdx,
        turnCount: tabletopState.timerTurnCount,
        player: order[tabletopState.timerPlayerIdx] || null
      };
    }

    /** Monta un temporizador compacto en Registrar Partida sincronizado 1:1 con 🎲 Mesa. */
    function mountTurnTimerWidget(hostEl, { getFallbackPlayers = null } = {}) {
      _ngTimerPlayersFn = typeof getFallbackPlayers === 'function' ? getFallbackPlayers : null;
      if (!hostEl) return null;

      const presetBtnsHtml = TIMER_PRESETS_SEC.map(sec =>
        `<button type="button" data-timer-preset="${sec}" class="${tabletopState.timerDurationSec === sec ? 'active' : ''}">${sec}s</button>`
      ).join('');

      hostEl.innerHTML = `
        <div class="ng-timer-wrap" data-timer-stage>
          <div class="ng-timer-top">
            <div class="ng-timer-player" id="ngTimerPlayerSlot"></div>
            <div class="ng-timer-clock-group">
              <span class="ng-timer-clock" id="ngTimerReadout" data-timer-readout role="timer" aria-live="off">${formatTimerClock(tabletopState.timerRemainingMs)}</span>
              <span class="ng-timer-status" data-timer-status aria-live="polite"></span>
            </div>
          </div>
          <div class="tt-timer-bar" aria-hidden="true">
            <div class="tt-timer-bar-fill" data-timer-fill style="width:100%"></div>
          </div>
          <div class="ng-timer-actions">
            <button type="button" class="btn btn-primary btn-sm" id="btnNgTimerToggle" data-timer-toggle>${escapeHtml(tabletopState.timerRunning ? t('ttTimerPause') : t('ttTimerStart'))}</button>
            <button type="button" class="btn btn-secondary btn-sm" id="btnNgTimerNext">${escapeHtml(t('ttTimerNextTurn'))}</button>
            <button type="button" class="btn btn-secondary btn-sm" id="btnNgTimerExtend">+30 s</button>
            <button type="button" class="btn btn-secondary btn-sm" id="btnNgTimerReset" title="${escapeHtml(t('ttTimerReset'))}">↺</button>
            <div class="seg seg-compact ng-timer-presets" role="group" aria-label="${escapeHtml(t('ttTimerDurationLabel'))}">
              ${presetBtnsHtml}
            </div>
            <label class="ng-timer-sound-toggle" title="${escapeHtml(t('ttTimerSoundOpt'))}">
              <input type="checkbox" id="ngTimerSoundCb" ${tabletopState.timerSound ? 'checked' : ''}>
              <span>🔔</span>
            </label>
          </div>
        </div>`;

      document.getElementById('btnNgTimerToggle')?.addEventListener('click', () => {
        toggleTabletopTimer(Date.now());
      });
      document.getElementById('btnNgTimerNext')?.addEventListener('click', () => {
        nextTabletopTurn(Date.now());
      });
      document.getElementById('btnNgTimerExtend')?.addEventListener('click', () => {
        extendTabletopTimer(30, Date.now());
      });
      document.getElementById('btnNgTimerReset')?.addEventListener('click', () => {
        resetTabletopTimer();
      });
      hostEl.querySelectorAll('button[data-timer-preset]').forEach(btn => {
        btn.addEventListener('click', () => {
          setTabletopTimerDuration(parseInt(btn.dataset.timerPreset, 10));
        });
      });
      document.getElementById('ngTimerSoundCb')?.addEventListener('change', (ev) => {
        tabletopState.timerSound = !!ev.target.checked;
        persistTimerPrefs();
      });

      updateTimerDisplayDom();
      return {
        refreshRoster: () => updateTimerDisplayDom()
      };
    }

    function getTabletopTimerSnapshot() {
      return {
        durationSec: tabletopState.timerDurationSec,
        remainingMs: tabletopState.timerRemainingMs,
        running: tabletopState.timerRunning,
        sound: tabletopState.timerSound,
        playerIdx: tabletopState.timerPlayerIdx,
        turnCount: tabletopState.timerTurnCount,
        warned15: tabletopState.timerWarned15,
        expired: tabletopState.timerExpired
      };
    }

    function persistDiceSession() {
      try {
        if (typeof localStorage === 'undefined') return;
        if (tabletopState.totalRolls <= 0) {
          localStorage.removeItem(DICE_SESSION_LS_KEY);
          return;
        }
        localStorage.setItem(DICE_SESSION_LS_KEY, JSON.stringify({
          v: 1,
          diceMode: tabletopState.diceMode,
          counts: tabletopState.counts,
          ckEvents: tabletopState.ckEvents,
          totalRolls: tabletopState.totalRolls,
          history: tabletopState.history.slice(0, 60),
          lastRoll: tabletopState.lastRoll,
          barbarianPos: tabletopState.barbarianPos
        }));
      } catch (_) {}
    }

    function restoreDiceSession() {
      try {
        if (typeof localStorage === 'undefined') return;
        const raw = localStorage.getItem(DICE_SESSION_LS_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object' || !(parsed.totalRolls > 0)) return;
        if (['dice', 'events', 'manual'].includes(parsed.diceMode)) {
          tabletopState.diceMode = parsed.diceMode;
        }
        const counts = emptyDiceCounts();
        let total = 0;
        for (let n = 2; n <= 12; n++) {
          const v = Math.max(0, parseInt(parsed.counts?.[n], 10) || 0);
          counts[n] = v;
          total += v;
        }
        tabletopState.counts = counts;
        tabletopState.totalRolls = total;
        const ck = emptyCkEvents();
        Object.keys(ck).forEach(k => {
          ck[k] = Math.max(0, parseInt(parsed.ckEvents?.[k], 10) || 0);
        });
        tabletopState.ckEvents = ck;
        tabletopState.history = Array.isArray(parsed.history) ? parsed.history.slice(0, 60) : [];
        tabletopState.lastRoll = parsed.lastRoll || tabletopState.history[0] || null;
        tabletopState.barbarianPos = Math.max(0, Math.min(6, parseInt(parsed.barbarianPos, 10) || 0));
      } catch (_) {}
    }

    function buildShuffledEventDeck(rng = Math.random) {
      const cards = shuffle(TB_EVENT_DECK_SPEC.map(c => ({ ...c, isNewYear: false })), rng);
      // Regla oficial M&B: colocar Año Nuevo con 5 cartas debajo (posición length - 5)
      const insertAt = Math.max(0, cards.length - 5);
      cards.splice(insertAt, 0, { num: 0, isNewYear: true, es: 'Año Nuevo (Barajar mazo)', en: 'New Year (Reshuffle deck)' });
      return cards;
    }

    function drawSnakeTurnOrder(participants, rng = Math.random) {
      const clean = (participants || []).filter(p => p && p.name && String(p.name).trim());
      const round1 = shuffle(clean, rng);
      const round2 = [...round1].reverse();
      return { round1, round2 };
    }

    function setManualTurnOrder(participants) {
      const clean = (participants || []).filter(p => p && p.name && String(p.name).trim()).map(p => ({ ...p }));
      const round1 = clean;
      const round2 = [...round1].reverse();
      return { round1, round2 };
    }

    function moveTurnOrderPlayer(order, index, delta) {
      if (!order || !Array.isArray(order.round1)) return order;
      const target = index + delta;
      if (index < 0 || index >= order.round1.length || target < 0 || target >= order.round1.length) return order;
      const nextR1 = [...order.round1];
      const tmp = nextR1[index];
      nextR1[index] = nextR1[target];
      nextR1[target] = tmp;
      return { round1: nextR1, round2: [...nextR1].reverse() };
    }

    function pushRollRecord(record) {
      if (record.total >= 2 && record.total <= 12) {
        tabletopState.counts[record.total] = (tabletopState.counts[record.total] || 0) + 1;
        tabletopState.totalRolls++;
      }
      if (record.ckFace && record.ckFace.id && record.ckFace.id in tabletopState.ckEvents) {
        tabletopState.ckEvents[record.ckFace.id]++;
      }
      tabletopState.lastRoll = record;
      tabletopState.history.unshift(record);
      if (tabletopState.history.length > 120) tabletopState.history.length = 120;
      persistDiceSession();
      return record;
    }

    function rollTabletopTurn({ mode = 'dice', includeCkDie = false, rng = Math.random } = {}) {
      let d1 = 0, d2 = 0, total = 0, eventCard = null, reshuffled = false;
      if (mode === 'events') {
        if (!tabletopState.eventDeck || tabletopState.eventDeck.length === 0) {
          tabletopState.eventDeck = buildShuffledEventDeck(rng);
        }
        let drawn = tabletopState.eventDeck.shift();
        if (drawn && drawn.isNewYear) {
          reshuffled = true;
          tabletopState.eventDeck = buildShuffledEventDeck(rng);
          drawn = tabletopState.eventDeck.shift();
        }
        eventCard = drawn;
        total = drawn ? drawn.num : 7;
      } else {
        d1 = Math.floor(rng() * 6) + 1;
        d2 = Math.floor(rng() * 6) + 1;
        total = d1 + d2;
      }

      const prevBarbarianPos = tabletopState.barbarianPos || 0;
      let ckFace = null;
      let barbarianRaid = false;
      if (includeCkDie) {
        ckFace = CK_EVENT_DIE_FACES[Math.floor(rng() * 6)];
        if (ckFace.id === 'barbarian') {
          tabletopState.barbarianPos = prevBarbarianPos + 1;
          if (tabletopState.barbarianPos >= 7) {
            barbarianRaid = true;
            tabletopState.barbarianPos = 0;
          }
        }
      }

      return pushRollRecord({
        mode,
        d1,
        d2,
        total,
        eventCard,
        reshuffled,
        ckFace,
        barbarianRaid,
        prevBarbarianPos,
        barbarianPos: tabletopState.barbarianPos
      });
    }

    function recordManualRoll(num, ckFaceId = null) {
      const total = parseInt(num, 10);
      if (!Number.isFinite(total) || total < 2 || total > 12) return null;
      const prevBarbarianPos = tabletopState.barbarianPos || 0;
      const ckFace = ckFaceId && CK_FACE_BY_ID[ckFaceId] ? CK_FACE_BY_ID[ckFaceId] : null;
      let barbarianRaid = false;
      if (ckFace && ckFace.id === 'barbarian') {
        tabletopState.barbarianPos = prevBarbarianPos + 1;
        if (tabletopState.barbarianPos >= 7) {
          barbarianRaid = true;
          tabletopState.barbarianPos = 0;
        }
      }
      return pushRollRecord({
        mode: 'manual',
        d1: 0,
        d2: 0,
        total,
        eventCard: null,
        reshuffled: false,
        ckFace,
        barbarianRaid,
        prevBarbarianPos,
        barbarianPos: tabletopState.barbarianPos
      });
    }

    function undoLastTabletopRoll() {
      if (!tabletopState.history.length) return null;
      const removed = tabletopState.history.shift();
      if (removed.total >= 2 && removed.total <= 12 && tabletopState.counts[removed.total] > 0) {
        tabletopState.counts[removed.total]--;
        tabletopState.totalRolls = Math.max(0, tabletopState.totalRolls - 1);
      }
      if (removed.ckFace && removed.ckFace.id && tabletopState.ckEvents[removed.ckFace.id] > 0) {
        tabletopState.ckEvents[removed.ckFace.id]--;
      }
      if (typeof removed.prevBarbarianPos === 'number') {
        tabletopState.barbarianPos = removed.prevBarbarianPos;
      }
      if (removed.mode === 'events' && removed.eventCard && !removed.reshuffled) {
        tabletopState.eventDeck.unshift(removed.eventCard);
      }
      tabletopState.lastRoll = tabletopState.history[0] || null;
      persistDiceSession();
      return removed;
    }

    function getTabletopDiceSessionSnapshot() {
      if (tabletopState.totalRolls <= 0) return null;
      const counts = {};
      for (let n = 2; n <= 12; n++) counts[n] = tabletopState.counts[n] || 0;
      const hasCk = Object.values(tabletopState.ckEvents).some(v => v > 0);
      return {
        mode: tabletopState.diceMode,
        total: tabletopState.totalRolls,
        counts,
        ...(hasCk ? { ckEvents: { ...tabletopState.ckEvents } } : {})
      };
    }

    function getTabletopSelectedPlayerIds() {
      const valid = new Set((appState.players || []).map(p => p.id));
      return (tabletopState.selectedPlayerIds || []).filter(id => valid.has(id));
    }

    async function saveDiceSessionToExistingGame(gameId) {
      const snap = getTabletopDiceSessionSnapshot();
      if (!snap || !gameId) return false;
      const idx = (appState.games || []).findIndex(g => g.id === gameId);
      if (idx === -1) return false;
      const nextGames = appState.games.slice();
      nextGames[idx] = { ...nextGames[idx], diceLog: snap };
      const ok = await saveKey('catan_games', nextGames);
      if (!ok) return false;
      appState.games = nextGames;
      resetTabletopDiceSession();
      if (_onSavedToExistingGame) _onSavedToExistingGame(nextGames[idx]);
      return true;
    }

    function mountDiceEditorWidget(containerEl, { initialCounts = null, onChange = null } = {}) {
      if (!containerEl) return null;
      const counts = emptyDiceCounts();
      if (initialCounts && typeof initialCounts === 'object') {
        for (let n = 2; n <= 12; n++) counts[n] = Math.max(0, parseInt(initialCounts[n], 10) || 0);
      }
      const undoStack = [];
      let editMode = 'keypad'; // 'keypad' | 'inputs'

      const getTotal = () => {
        let sum = 0;
        for (let n = 2; n <= 12; n++) sum += (counts[n] || 0);
        return sum;
      };
      const notify = () => {
        if (onChange) onChange({ ...counts }, getTotal());
      };

      const render = () => {
        const total = getTotal();
        const bodyHtml = editMode === 'keypad'
          ? `<div class="tt-manual-keypad">${[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(n => {
              const cls = n === 7 ? ' is-seven' : ((n === 6 || n === 8) ? ' is-red' : '');
              const dots = '•'.repeat(TWO_D6_WEIGHTS[n]);
              const cnt = counts[n] || 0;
              return `<button type="button" class="tt-key-btn${cls}" data-wd-num="${n}">
                ${cnt > 0 ? `<span class="tt-key-count">${cnt}</span>` : ''}
                <b>${n}</b><span class="tt-key-pips">${dots}</span>
              </button>`;
            }).join('')}</div>`
          : `<div class="ng-dice-grid">${[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(n => {
              const cls = (n === 6 || n === 8) ? ' is-red' : (n === 7 ? ' is-seven' : '');
              return `<label class="ng-dice-cell${cls}"><span>${n}</span><input type="number" min="0" max="999" value="${counts[n] || 0}" data-wd-input="${n}" aria-label="${escapeHtml(t('ngDiceNumAria', { n }))}"></label>`;
            }).join('')}</div>`;

        containerEl.innerHTML = `
          <div class="tt-widget-head">
            <div class="seg seg-compact" role="group">
              <button type="button" data-wd-mode="keypad" class="${editMode === 'keypad' ? 'active' : ''}">${escapeHtml(t('wdModeKeypad'))}</button>
              <button type="button" data-wd-mode="inputs" class="${editMode === 'inputs' ? 'active' : ''}">${escapeHtml(t('wdModeInputs'))}</button>
            </div>
            <div class="tt-widget-actions">
              <span class="ng-dice-total">${escapeHtml(t('ngDiceTotalLabel', { n: total }))}</span>
              ${editMode === 'keypad' ? `<button type="button" class="edit-banner-cancel" data-wd-undo="1" ${undoStack.length === 0 ? 'disabled' : ''} title="${escapeHtml(t('ttUndoRollBtn'))}">↶</button>` : ''}
              <button type="button" class="edit-banner-cancel" data-wd-clear="1">${escapeHtml(t('ngDiceClear'))}</button>
            </div>
          </div>
          ${bodyHtml}
          <div class="tt-dist-card mt-6">
            <div class="tt-dist-head">
              <span>${escapeHtml(t('ttDistTitle'))}</span>
              <span class="tt-dist-legend">${escapeHtml(t('ttDistLegend'))}</span>
            </div>
            <div class="tt-dist-svg-slot">${buildDiceDistSvg(counts, total)}</div>
          </div>`;

        containerEl.querySelectorAll('button[data-wd-mode]').forEach(btn => {
          btn.addEventListener('click', () => {
            editMode = btn.dataset.wdMode;
            render();
          });
        });
        containerEl.querySelectorAll('button[data-wd-num]').forEach(btn => {
          btn.addEventListener('click', () => {
            const n = parseInt(btn.dataset.wdNum, 10);
            counts[n] = (counts[n] || 0) + 1;
            undoStack.push(n);
            render();
            notify();
          });
        });
        containerEl.querySelectorAll('input[data-wd-input]').forEach(inp => {
          inp.addEventListener('input', () => {
            const n = parseInt(inp.dataset.wdInput, 10);
            counts[n] = Math.max(0, parseInt(inp.value, 10) || 0);
            const tot = getTotal();
            const totEl = containerEl.querySelector('.ng-dice-total');
            if (totEl) totEl.textContent = t('ngDiceTotalLabel', { n: tot });
            const slot = containerEl.querySelector('.tt-dist-svg-slot');
            if (slot) slot.innerHTML = buildDiceDistSvg(counts, tot);
            notify();
          });
        });
        containerEl.querySelector('[data-wd-undo]')?.addEventListener('click', () => {
          if (!undoStack.length) return;
          const n = undoStack.pop();
          if (counts[n] > 0) counts[n]--;
          render();
          notify();
        });
        containerEl.querySelector('[data-wd-clear]')?.addEventListener('click', () => {
          for (let n = 2; n <= 12; n++) counts[n] = 0;
          undoStack.length = 0;
          render();
          notify();
        });
      };

      render();
      return {
        getCounts: () => ({ ...counts }),
        getTotal,
        setCounts: (next) => {
          for (let n = 2; n <= 12; n++) counts[n] = Math.max(0, parseInt(next?.[n], 10) || 0);
          undoStack.length = 0;
          render();
          notify();
        }
      };
    }

    function resetTabletopDiceSession() {
      tabletopState.counts = emptyDiceCounts();
      tabletopState.ckEvents = emptyCkEvents();
      tabletopState.totalRolls = 0;
      tabletopState.history = [];
      tabletopState.lastRoll = null;
      tabletopState.eventDeck = [];
      tabletopState.barbarianPos = 0;
      tabletopState.manualCkFaceId = '';
      persistDiceSession();
    }

    function buildDiceDistSvg(counts, totalRolls) {
      const nums = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
      const w = 440, h = 112;
      const padL = 22, padR = 10, padT = 14, padB = 20;
      const plotW = w - padL - padR;
      const plotH = h - padT - padB;
      const slotW = plotW / nums.length;
      const barW = slotW * 0.62;

      const expectedVals = nums.map(n => totalRolls > 0 ? (totalRolls * TWO_D6_WEIGHTS[n]) / 36 : 0);
      const actualVals = nums.map(n => (counts && counts[n]) || 0);
      const maxY = Math.max(3, ...actualVals, ...expectedVals.map(v => Math.ceil(v)));

      let bars = '';
      const linePts = [];
      nums.forEach((n, idx) => {
        const cx = padL + idx * slotW + slotW / 2;
        const act = actualVals[idx];
        const exp = expectedVals[idx];
        const bh = maxY > 0 ? (act / maxY) * plotH : 0;
        const by = padT + plotH - bh;
        const fill = n === 7 ? '#6E6875' : ((n === 6 || n === 8) ? '#B33A3A' : '#2E5C8A');
        bars += `<rect x="${(cx - barW / 2).toFixed(1)}" y="${by.toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" rx="3" fill="${fill}" opacity="0.88"/>`;
        if (act > 0) {
          bars += `<text x="${cx.toFixed(1)}" y="${Math.max(10, by - 3).toFixed(1)}" text-anchor="middle" font-size="9" font-weight="700" fill="var(--ink)">${act}</text>`;
        }
        bars += `<text x="${cx.toFixed(1)}" y="${h - 5}" text-anchor="middle" font-size="9.5" font-weight="${(n === 6 || n === 8) ? '800' : '600'}" fill="${(n === 6 || n === 8) ? 'var(--red-ink)' : 'var(--ink-soft)'}">${n}</text>`;
        const ey = padT + plotH - (maxY > 0 ? (exp / maxY) * plotH : 0);
        linePts.push(`${cx.toFixed(1)},${ey.toFixed(1)}`);
      });

      const expectedLine = totalRolls > 0
        ? `<polyline points="${linePts.join(' ')}" fill="none" stroke="var(--brass-dark)" stroke-width="1.8" stroke-dasharray="4,3"/>`
        : '';

      return `<svg class="tt-dist-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${escapeHtml(t('ttDistAria'))}">
        <line x1="${padL}" y1="${padT + plotH}" x2="${w - padR}" y2="${padT + plotH}" stroke="var(--chart-grid, rgba(42,38,32,0.2))" stroke-width="1"/>
        ${bars}
        ${expectedLine}
      </svg>`;
    }

    function isCkBoardActive() {
      return Boolean(appState.currentBoard && appState.currentBoard.opts && appState.currentBoard.opts.citiesAndKnights);
    }

    function getParticipantsForDraw() {
      const fromSaved = (appState.players || [])
        .filter(p => tabletopState.selectedPlayerIds.includes(p.id))
        .map(p => ({ name: p.name, color: sanitizeColor(p.color) }));
      if (fromSaved.length >= 2) return fromSaved;
      const rawNames = (tabletopState.customNamesText || '')
        .split(/[\n,;]+/)
        .map(s => s.trim())
        .filter(Boolean);
      if (rawNames.length >= 2) {
        return rawNames.map((name, i) => ({
          name,
          color: CATAN_PIECE_COLORS[i % CATAN_PIECE_COLORS.length].hex
        }));
      }
      return fromSaved;
    }

    function syncBoardHighlightForNumber(num) {
      if (!tabletopState.highlightBoard || !appState.currentBoard) return;
      appState.highlightedNumber = (num && num !== 7) ? num : null;
      if (_onHighlightChange) _onHighlightChange(appState.currentBoard);
      if (!applyBoardHighlights()) renderCurrentBoard();
    }

    function renderTabletopModal() {
      if (typeof document === 'undefined') return;
      const body = document.getElementById('tabletopModalBody');
      const tabBtns = document.querySelectorAll('#tabletopTabs button[data-tt-tab]');
      if (!body) return;

      tabBtns.forEach(b => {
        const active = b.dataset.ttTab === tabletopState.activeTab;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
      });

      const isEn = getLang() === 'en';
      const ckActive = isCkBoardActive();

      if (tabletopState.activeTab === 'turn') {
        const players = appState.players || [];
        const groups = appState.groups || [];
        const groupBar = groups.length > 0
          ? `<div class="tt-group-row">
              <label for="ttGroupPick">${escapeHtml(t('ttPickGroup'))}</label>
              <select id="ttGroupPick">
                <option value="">${escapeHtml(t('ttPickGroupNone'))}</option>
                ${groups.map(g => `<option value="${escapeHtml(g.id)}">${escapeHtml(g.name)} (${(g.playerIds || []).length})</option>`).join('')}
              </select>
            </div>`
          : '';

        const playerChips = players.length > 0
          ? `<div class="tt-player-grid">${players.map(p => {
              const checked = tabletopState.selectedPlayerIds.includes(p.id);
              return `<label class="tt-player-chip${checked ? ' is-selected' : ''}">
                <input type="checkbox" data-tt-pid="${escapeHtml(p.id)}" ${checked ? 'checked' : ''}>
                <span class="color-dot" style="background:${sanitizeColor(p.color)}"></span>
                <span>${escapeHtml(p.name)}</span>
              </label>`;
            }).join('')}</div>`
          : '';

        const customInput = `<div class="tt-custom-wrap">
          <label for="ttCustomNames">${escapeHtml(players.length > 0 ? t('ttCustomNamesOpt') : t('ttCustomNamesReq'))}</label>
          <input type="text" id="ttCustomNames" value="${escapeHtml(tabletopState.customNamesText)}" placeholder="${escapeHtml(t('ttCustomNamesPh'))}">
        </div>`;

        let resultHtml = '';
        if (tabletopState.lastOrder && tabletopState.lastOrder.round1.length >= 2) {
          const { round1, round2 } = tabletopState.lastOrder;
          const r2Note = ckActive ? t('ttRound2Ck') : t('ttRound2Std');
          const renderEditableR1 = (arr) => arr.map((p, i) => `
            <span class="tt-order-pill">
              <button type="button" class="tt-move-btn" data-tt-move="${i}:-1" ${i === 0 ? 'disabled' : ''} aria-label="${escapeHtml(t('ttMovePrev'))}" title="${escapeHtml(t('ttMovePrev'))}">‹</button>
              <span class="tt-order-num">${i + 1}</span>
              <span class="color-dot" style="background:${sanitizeColor(p.color)}"></span>
              <span>${escapeHtml(p.name)}</span>
              <button type="button" class="tt-move-btn" data-tt-move="${i}:1" ${i === arr.length - 1 ? 'disabled' : ''} aria-label="${escapeHtml(t('ttMoveNext'))}" title="${escapeHtml(t('ttMoveNext'))}">›</button>
            </span>`).join('<span class="tt-order-arrow">→</span>');
          const renderListR2 = (arr) => arr.map((p, i) =>
            `<span class="tt-order-pill"><span class="tt-order-num">${i + 1}</span><span class="color-dot" style="background:${sanitizeColor(p.color)}"></span>${escapeHtml(p.name)}</span>`
          ).join('<span class="tt-order-arrow">→</span>');

          resultHtml = `<div class="tt-order-result">
            <div class="tt-order-block">
              <div class="tt-order-label">${escapeHtml(t('ttRound1'))} <span class="tt-order-hint">(${escapeHtml(t('ttReorderHint'))})</span></div>
              <div class="tt-order-flow">${renderEditableR1(round1)}</div>
            </div>
            <div class="tt-order-block">
              <div class="tt-order-label">${escapeHtml(r2Note)}</div>
              <div class="tt-order-flow">${renderListR2(round2)}</div>
            </div>
            <div class="tt-order-actions">
              <button type="button" class="btn btn-secondary" id="btnTtCopyOrder">${escapeHtml(t('ttCopyOrder'))}</button>
            </div>
          </div>`;
        }

        body.innerHTML = `${groupBar}${playerChips}${customInput}
          <div class="tt-turn-btns">
            <button type="button" class="btn btn-primary" id="btnTtDrawOrder">${escapeHtml(t('ttDrawBtn'))}</button>
            <button type="button" class="btn btn-secondary" id="btnTtManualOrder">${escapeHtml(t('ttManualOrderBtn'))}</button>
          </div>
          ${resultHtml}`;

        document.getElementById('ttGroupPick')?.addEventListener('change', (ev) => {
          const grp = groups.find(g => g.id === ev.target.value);
          if (grp) {
            tabletopState.selectedPlayerIds = [...(grp.playerIds || [])];
            renderTabletopModal();
          }
        });
        body.querySelectorAll('input[data-tt-pid]').forEach(cb => {
          cb.addEventListener('change', () => {
            const id = cb.dataset.ttPid;
            if (cb.checked) {
              if (!tabletopState.selectedPlayerIds.includes(id)) tabletopState.selectedPlayerIds.push(id);
            } else {
              tabletopState.selectedPlayerIds = tabletopState.selectedPlayerIds.filter(x => x !== id);
            }
            cb.closest('.tt-player-chip')?.classList.toggle('is-selected', cb.checked);
          });
        });
        document.getElementById('ttCustomNames')?.addEventListener('input', (ev) => {
          tabletopState.customNamesText = ev.target.value;
        });
        document.getElementById('btnTtDrawOrder')?.addEventListener('click', () => {
          const list = getParticipantsForDraw();
          if (list.length < 2) {
            showToast(t('ttNeedTwoPlayers'), 'warn', 3000);
            return;
          }
          tabletopState.lastOrder = drawSnakeTurnOrder(list);
          tabletopState.timerPlayerIdx = 0;
          tabletopState.timerTurnCount = 1;
          renderTabletopModal();
        });
        document.getElementById('btnTtManualOrder')?.addEventListener('click', () => {
          const list = getParticipantsForDraw();
          if (list.length < 2) {
            showToast(t('ttNeedTwoPlayers'), 'warn', 3000);
            return;
          }
          tabletopState.lastOrder = setManualTurnOrder(list);
          tabletopState.timerPlayerIdx = 0;
          tabletopState.timerTurnCount = 1;
          renderTabletopModal();
        });
        body.querySelectorAll('button[data-tt-move]').forEach(btn => {
          btn.addEventListener('click', () => {
            const [idxStr, deltaStr] = btn.dataset.ttMove.split(':');
            tabletopState.lastOrder = moveTurnOrderPlayer(tabletopState.lastOrder, parseInt(idxStr, 10), parseInt(deltaStr, 10));
            renderTabletopModal();
          });
        });
        document.getElementById('btnTtCopyOrder')?.addEventListener('click', async () => {
          if (!tabletopState.lastOrder) return;
          const r1 = tabletopState.lastOrder.round1.map((p, i) => `${i + 1}. ${p.name}`).join(' → ');
          const r2 = tabletopState.lastOrder.round2.map((p, i) => `${i + 1}. ${p.name}`).join(' → ');
          const txt = `${t('ttRound1')}: ${r1}\n${ckActive ? t('ttRound2Ck') : t('ttRound2Std')}: ${r2}`;
          try {
            await navigator.clipboard.writeText(txt);
            showToast(t('ttOrderCopied'), 'ok', 2200);
          } catch (_) {
            showToast(txt, 'info', 5000);
          }
        });
        return;
      }

      // Tab 3: Temporizador opcional por turno (V6.6)
      if (tabletopState.activeTab === 'timer') {
        const order = tabletopState.lastOrder?.round1 || [];
        if (order.length > 0 && tabletopState.timerPlayerIdx >= order.length) {
          tabletopState.timerPlayerIdx = 0;
        }
        const activePlayer = order.length > 0 ? order[tabletopState.timerPlayerIdx] : null;
        const nextPlayer = order.length > 1 ? order[(tabletopState.timerPlayerIdx + 1) % order.length] : null;
        const clockStr = formatTimerClock(tabletopState.timerRemainingMs);
        const totalMs = Math.max(1000, tabletopState.timerDurationSec * 1000);
        const pct = Math.max(0, Math.min(100, (tabletopState.timerRemainingMs / totalMs) * 100));
        const remSec = Math.ceil(tabletopState.timerRemainingMs / 1000);
        const isExpired = tabletopState.timerExpired || tabletopState.timerRemainingMs <= 0;
        const isWarn = !isExpired && remSec > 0 && remSec <= Math.min(TIMER_WARN_SEC, Math.floor(tabletopState.timerDurationSec / 2));
        const stageCls = `tt-timer-stage${isExpired ? ' is-expired' : (isWarn ? ' is-warn' : '')}${tabletopState.timerRunning && !isExpired ? ' is-running' : ''}`;
        const statusText = isExpired
          ? t('ttTimerTimeUp')
          : (isWarn ? t('ttTimerWarningSoon') : (tabletopState.timerRunning ? t('ttTimerRunning') : t('ttTimerReady')));

        const playerBannerHtml = activePlayer
          ? `<div class="tt-timer-player-bar">
              <div class="tt-timer-player-now">
                <span class="tt-timer-turn-badge">${escapeHtml(t('ttTimerTurnNum', { n: tabletopState.timerTurnCount }))}</span>
                <span class="color-dot" style="background:${sanitizeColor(activePlayer.color)}"></span>
                <strong>${escapeHtml(activePlayer.name)}</strong>
              </div>
              ${nextPlayer ? `<span class="tt-timer-next-hint">${escapeHtml(t('ttTimerNextUp', { name: nextPlayer.name }))}</span>` : ''}
            </div>`
          : `<div class="tt-timer-player-bar tt-timer-player-bar--empty">
              <span>${escapeHtml(t('ttTimerNoOrderHint'))}</span>
              <button type="button" class="btn-small-secondary" id="btnTtTimerGoOrder">${escapeHtml(t('ttTabTurn'))}</button>
            </div>`;

        const presetBtnsHtml = TIMER_PRESETS_SEC.map(sec =>
          `<button type="button" data-tt-preset="${sec}" data-timer-preset="${sec}" class="${tabletopState.timerDurationSec === sec ? 'active' : ''}">${sec} s</button>`
        ).join('');

        body.innerHTML = `
          ${playerBannerHtml}
          <div class="${stageCls}" id="ttTimerStage" data-timer-stage>
            <div class="tt-timer-clock" id="ttTimerReadout" data-timer-readout role="timer" aria-live="off">${clockStr}</div>
            <div class="tt-timer-bar" aria-hidden="true">
              <div class="tt-timer-bar-fill" id="ttTimerProgressFill" data-timer-fill style="width:${pct.toFixed(1)}%"></div>
            </div>
            <div class="tt-timer-status" id="ttTimerStatus" data-timer-status aria-live="polite">${escapeHtml(statusText)}</div>
          </div>
          <div class="tt-timer-controls">
            <button type="button" class="btn btn-primary" id="btnTtTimerToggle" data-timer-toggle>${escapeHtml(tabletopState.timerRunning ? t('ttTimerPause') : t('ttTimerStart'))}</button>
            <button type="button" class="btn btn-secondary" id="btnTtTimerNext">${escapeHtml(t('ttTimerNextTurn'))}</button>
            <button type="button" class="btn btn-secondary" id="btnTtTimerExtend">+30 s</button>
            <button type="button" class="btn btn-secondary" id="btnTtTimerReset" title="${escapeHtml(t('ttTimerReset'))}">↺</button>
          </div>
          <div class="tt-timer-config">
            <div class="tt-timer-presets-row">
              <span class="tt-timer-cfg-label">${escapeHtml(t('ttTimerDurationLabel'))}</span>
              <div class="seg seg-compact" id="ttTimerPresetSeg" role="group" aria-label="${escapeHtml(t('ttTimerDurationLabel'))}">
                ${presetBtnsHtml}
              </div>
              <label class="tt-timer-custom-label">
                <span>${escapeHtml(t('ttTimerCustomLabel'))}</span>
                <input type="number" id="ttTimerCustomSec" min="15" max="600" step="5" value="${tabletopState.timerDurationSec}">
              </label>
            </div>
            <label class="checkbox-row tt-timer-sound-row">
              <input type="checkbox" id="ttTimerSoundCb" ${tabletopState.timerSound ? 'checked' : ''}>
              <span>${escapeHtml(t('ttTimerSoundOpt'))}</span>
            </label>
          </div>`;

        document.getElementById('btnTtTimerGoOrder')?.addEventListener('click', () => {
          tabletopState.activeTab = 'turn';
          renderTabletopModal();
        });
        document.getElementById('btnTtTimerToggle')?.addEventListener('click', () => {
          toggleTabletopTimer(Date.now());
          updateTimerDisplayDom();
        });
        document.getElementById('btnTtTimerNext')?.addEventListener('click', () => {
          nextTabletopTurn(Date.now());
          renderTabletopModal();
        });
        document.getElementById('btnTtTimerExtend')?.addEventListener('click', () => {
          extendTabletopTimer(30, Date.now());
        });
        document.getElementById('btnTtTimerReset')?.addEventListener('click', () => {
          resetTabletopTimer();
        });
        body.querySelectorAll('#ttTimerPresetSeg button[data-tt-preset]').forEach(btn => {
          btn.addEventListener('click', () => {
            setTabletopTimerDuration(parseInt(btn.dataset.ttPreset, 10));
            renderTabletopModal();
          });
        });
        document.getElementById('ttTimerCustomSec')?.addEventListener('change', (ev) => {
          const val = parseInt(ev.target.value, 10);
          if (Number.isFinite(val)) {
            setTabletopTimerDuration(val);
            renderTabletopModal();
          }
        });
        document.getElementById('ttTimerSoundCb')?.addEventListener('change', (ev) => {
          tabletopState.timerSound = !!ev.target.checked;
          persistTimerPrefs();
        });
        updateTimerDisplayDom();
        return;
      }

      // Tab 2: Lanzador de Dados / Cartas de Evento (M&B) / Registro Manual (dados físicos)
      const last = tabletopState.lastRoll;
      const remaining = tabletopState.eventDeck.length;
      const isManual = tabletopState.diceMode === 'manual';

      let rollDisplayHtml = `<div class="tt-roll-empty">${escapeHtml(isManual ? t('ttManualPrompt') : t('ttRollPrompt'))}</div>`;
      if (last) {
        const isRed = last.total === 6 || last.total === 8;
        const isSeven = last.total === 7;
        const badgeCls = isSeven ? ' is-seven' : (isRed ? ' is-red' : '');
        let diceDetail = '';
        if (last.mode === 'events' && last.eventCard) {
          diceDetail = `<div class="tt-event-card-name">🃏 ${escapeHtml(isEn ? last.eventCard.en : last.eventCard.es)}${last.reshuffled ? ` · <b>${escapeHtml(t('ttNewYearShuffled'))}</b>` : ''}</div>`;
        } else if (last.mode === 'manual') {
          diceDetail = `<div class="tt-event-card-name">✋ ${escapeHtml(t('ttManualRecorded'))}</div>`;
        } else {
          diceDetail = `<div class="tt-dice-pair"><span class="tt-die">${last.d1}</span> + <span class="tt-die tt-die-red">${last.d2}</span></div>`;
        }
        const ckBadge = last.ckFace
          ? `<div class="tt-ck-die-badge">${last.ckFace.icon} ${escapeHtml(isEn ? last.ckFace.en : last.ckFace.es)}${last.barbarianRaid ? ` · <b>⚔️ ${escapeHtml(t('ttBarbarianRaid'))}</b>` : (last.ckFace.id === 'barbarian' ? ` (${last.barbarianPos}/7)` : '')}</div>`
          : '';
        rollDisplayHtml = `<div class="tt-roll-stage">
          <div class="tt-roll-total${badgeCls}">${last.total}</div>
          <div class="tt-roll-meta">
            ${diceDetail}
            ${ckBadge}
          </div>
        </div>`;
      }

      let controlsHtml = '';
      if (isManual) {
        const keyBtns = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(n => {
          const cls = n === 7 ? ' is-seven' : ((n === 6 || n === 8) ? ' is-red' : '');
          const dots = '•'.repeat(TWO_D6_WEIGHTS[n]);
          const cnt = tabletopState.counts[n] || 0;
          return `<button type="button" class="tt-key-btn${cls}" data-tt-manual-num="${n}">${cnt > 0 ? `<span class="tt-key-count">${cnt}</span>` : ''}<b>${n}</b><span class="tt-key-pips">${dots}</span></button>`;
        }).join('');
        const ckPickRow = ckActive ? `<div class="tt-ck-pick-row">
          <span class="tt-ck-pick-label">${escapeHtml(t('ttManualCkLabel'))}</span>
          ${[
            { id: '', label: '—' },
            { id: 'barbarian', label: '⛵' },
            { id: 'trade', label: '🟡' },
            { id: 'science', label: '🟢' },
            { id: 'politics', label: '🔵' }
          ].map(f => `<button type="button" class="tt-ck-pick-btn${tabletopState.manualCkFaceId === f.id ? ' active' : ''}" data-tt-ckface="${f.id}">${f.label}</button>`).join('')}
        </div>` : '';
        controlsHtml = `
          ${ckPickRow}
          <div class="tt-manual-keypad">${keyBtns}</div>
          <div class="tt-roll-controls">
            <button type="button" class="btn btn-secondary tt-btn-undo-wide" id="btnTtUndoRoll" ${tabletopState.history.length === 0 ? 'disabled' : ''}>↶ ${escapeHtml(t('ttUndoRollBtn'))}</button>
            <button type="button" class="btn btn-secondary" id="btnTtResetDice" title="${escapeHtml(t('ttResetTitle'))}">↺</button>
          </div>`;
      } else {
        controlsHtml = `
          <div class="tt-roll-controls">
            <button type="button" class="btn btn-primary" id="btnTtRoll">${escapeHtml(tabletopState.diceMode === 'events' ? t('ttDrawCardBtn') : t('ttRollBtn'))}</button>
            <button type="button" class="btn btn-secondary" id="btnTtUndoRoll" ${tabletopState.history.length === 0 ? 'disabled' : ''} title="${escapeHtml(t('ttUndoRollBtn'))}">↶</button>
            <button type="button" class="btn btn-secondary" id="btnTtResetDice" title="${escapeHtml(t('ttResetTitle'))}">↺</button>
          </div>`;
      }

      const recentSlice = tabletopState.history.slice(0, 14);
      const recentHtml = recentSlice.length > 0
        ? `<div class="tt-history-strip">${recentSlice.map(r => {
            const cls = r.total === 7 ? ' is-seven' : ((r.total === 6 || r.total === 8) ? ' is-red' : '');
            return `<span class="tt-hist-pill${cls}">${r.total}${r.ckFace ? r.ckFace.icon : ''}</span>`;
          }).join('')}</div>`
        : '';

      const deckMeta = tabletopState.diceMode === 'events'
        ? `<div class="tt-deck-meta">${escapeHtml(t('ttDeckRemaining', { n: remaining || 37 }))}</div>`
        : '';

      const ckTrackNote = ckActive
        ? `<div class="tt-deck-meta">⚔️ ${escapeHtml(t('ttBarbarianPos', { n: tabletopState.barbarianPos }))}</div>`
        : '';

      const existingGames = [...(appState.games || [])]
        .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
      const existingGamesHtml = existingGames.length > 0
        ? `<details class="tt-attach-existing">
            <summary>${escapeHtml(t('ttSaveExistingSummary'))}</summary>
            <div class="tt-existing-row">
              <select id="ttExistingGameSelect" aria-label="${escapeHtml(t('ttSaveExistingSummary'))}">
                ${existingGames.map(g => {
                  const win = (g.entries || []).find(e => e.winner);
                  const bLbl = g.boardId ? tTemplateLabel(g.boardId) : (g.boardLabel || '');
                  const label = [
                    g.date || t('noDate'),
                    tExpansion(g.expansion || 'Catán Estándar'),
                    bLbl,
                    win ? `🏆 ${win.name}` : '',
                    (g.diceLog && g.diceLog.total > 0) ? `(🎲 ${g.diceLog.total})` : ''
                  ].filter(Boolean).join(' · ');
                  return `<option value="${escapeHtml(g.id)}">${escapeHtml(label)}</option>`;
                }).join('')}
              </select>
              <button type="button" class="btn btn-secondary" id="btnTtSaveExistingGame">${escapeHtml(t('ttSaveExistingBtn'))}</button>
            </div>
          </details>`
        : '';

      const saveSessionHtml = tabletopState.totalRolls > 0
        ? `<div class="tt-save-box">
            <button type="button" class="btn btn-primary" id="btnTtRegisterNewGame">${escapeHtml(t('ttRegisterNewGameBtn', { n: tabletopState.totalRolls }))}</button>
            ${existingGamesHtml}
          </div>`
        : '';

      body.innerHTML = `
        <div class="seg mb-8" id="ttDiceModeSeg">
          <button type="button" data-tt-dmode="dice" class="${tabletopState.diceMode === 'dice' ? 'active' : ''}">${escapeHtml(t('ttModeDice'))}</button>
          <button type="button" data-tt-dmode="events" class="${tabletopState.diceMode === 'events' ? 'active' : ''}">${escapeHtml(t('ttModeEvents'))}</button>
          <button type="button" data-tt-dmode="manual" class="${tabletopState.diceMode === 'manual' ? 'active' : ''}">${escapeHtml(t('ttModeManual'))}</button>
        </div>
        ${rollDisplayHtml}
        ${controlsHtml}
        <div class="tt-roll-subbar">
          <label class="tt-check-inline"><input type="checkbox" id="ttHighlightBoard" ${tabletopState.highlightBoard ? 'checked' : ''}> ${escapeHtml(t('ttHighlightMap'))}</label>
          <span class="tt-rolls-count">${escapeHtml(t('ttTotalRolls', { n: tabletopState.totalRolls }))}</span>
        </div>
        ${deckMeta}${ckTrackNote}${recentHtml}
        <div class="tt-dist-card">
          <div class="tt-dist-head">
            <span>${escapeHtml(t('ttDistTitle'))}</span>
            <span class="tt-dist-legend">${escapeHtml(t('ttDistLegend'))}</span>
          </div>
          ${buildDiceDistSvg(tabletopState.counts, tabletopState.totalRolls)}
        </div>
        ${saveSessionHtml}
      `;

      body.querySelectorAll('#ttDiceModeSeg button[data-tt-dmode]').forEach(btn => {
        btn.addEventListener('click', () => {
          tabletopState.diceMode = btn.dataset.ttDmode;
          renderTabletopModal();
        });
      });
      body.querySelectorAll('button[data-tt-ckface]').forEach(btn => {
        btn.addEventListener('click', () => {
          tabletopState.manualCkFaceId = btn.dataset.ttCkface;
          renderTabletopModal();
        });
      });
      body.querySelectorAll('button[data-tt-manual-num]').forEach(btn => {
        btn.addEventListener('click', () => {
          const n = parseInt(btn.dataset.ttManualNum, 10);
          const rec = recordManualRoll(n, ckActive ? (tabletopState.manualCkFaceId || null) : null);
          if (rec) syncBoardHighlightForNumber(rec.total);
          renderTabletopModal();
        });
      });
      document.getElementById('ttHighlightBoard')?.addEventListener('change', (ev) => {
        tabletopState.highlightBoard = !!ev.target.checked;
      });
      document.getElementById('btnTtRoll')?.addEventListener('click', () => {
        const rec = rollTabletopTurn({ mode: tabletopState.diceMode, includeCkDie: ckActive });
        syncBoardHighlightForNumber(rec.total);
        renderTabletopModal();
      });
      document.getElementById('btnTtUndoRoll')?.addEventListener('click', () => {
        const removed = undoLastTabletopRoll();
        if (removed) {
          syncBoardHighlightForNumber(tabletopState.lastRoll ? tabletopState.lastRoll.total : null);
          renderTabletopModal();
        }
      });
      document.getElementById('btnTtResetDice')?.addEventListener('click', () => {
        resetTabletopDiceSession();
        if (appState.highlightedNumber !== null && appState.currentBoard) {
          appState.highlightedNumber = null;
          if (_onHighlightChange) _onHighlightChange(appState.currentBoard);
          if (!applyBoardHighlights()) renderCurrentBoard();
        }
        renderTabletopModal();
      });
      document.getElementById('btnTtRegisterNewGame')?.addEventListener('click', () => {
        closeTabletopModal();
        if (_onRegisterNewGame) _onRegisterNewGame(getTabletopSelectedPlayerIds());
      });
      document.getElementById('btnTtSaveExistingGame')?.addEventListener('click', async () => {
        const sel = document.getElementById('ttExistingGameSelect');
        const gameId = sel ? sel.value : '';
        if (!gameId) return;
        const ok = await saveDiceSessionToExistingGame(gameId);
        if (ok) {
          showToast(t('ttSavedToExistingOk'), 'ok', 3200);
          renderTabletopModal();
        } else {
          showToast(t('ttSavedToExistingErr'), 'error', 3500);
        }
      });
    }

    function closeTabletopModal() {
      if (typeof document === 'undefined') return;
      const overlay = document.getElementById('tabletopModalOverlay');
      if (!overlay) return;
      overlay.style.display = 'none';
      if (_ttPrevFocus && typeof _ttPrevFocus.focus === 'function') {
        try { _ttPrevFocus.focus({ preventScroll: true }); } catch (_) {}
      }
      _ttPrevFocus = null;
    }

    function openTabletopModal(initialTab = null) {
      if (typeof document === 'undefined') return;
      const overlay = document.getElementById('tabletopModalOverlay');
      if (!overlay) return;
      if (initialTab) tabletopState.activeTab = initialTab;
      if (appState.currentBoard && appState.currentBoard.opts && appState.currentBoard.opts.eventCards && tabletopState.totalRolls === 0) {
        tabletopState.diceMode = 'events';
      }
      _ttPrevFocus = document.activeElement;
      renderTabletopModal();
      overlay.style.display = 'flex';
      const closeBtn = document.getElementById('btnCloseTabletopModal');
      if (closeBtn) closeBtn.focus({ preventScroll: true });
    }

    let _tabletopModalInitialized = false;

    function initTabletopModal({ onHighlightChange = null, onRegisterNewGame = null, onSavedToExistingGame = null } = {}) {
      _onHighlightChange = onHighlightChange;
      _onRegisterNewGame = onRegisterNewGame;
      _onSavedToExistingGame = onSavedToExistingGame;
      restoreDiceSession();
      restoreTimerPrefs();
      if (_tabletopModalInitialized) return;
      if (typeof document === 'undefined') return;
      const overlay = document.getElementById('tabletopModalOverlay');
      if (!overlay) return;
      _tabletopModalInitialized = true;
      document.addEventListener('visibilitychange', () => {
        if (!tabletopState.timerRunning) return;
        if (document.hidden) {
          scheduleTimerTickLoop();
        } else {
          tickTabletopTimer(Date.now());
          if (tabletopState.timerRunning) scheduleTimerTickLoop();
        }
      });
      document.getElementById('btnCloseTabletopModal')?.addEventListener('click', closeTabletopModal);
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeTabletopModal();
      });
      overlay.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          closeTabletopModal();
          return;
        }
        if (overlay.style.display && overlay.style.display !== 'none') {
          handleModalFocusTrap(overlay, e);
        }
      });
      document.querySelectorAll('#tabletopTabs button[data-tt-tab]').forEach(btn => {
        btn.addEventListener('click', () => {
          tabletopState.activeTab = btn.dataset.ttTab;
          renderTabletopModal();
        });
      });
    }

    // >>> MODULE: src/ui/mapgen.js
    // ============================================================
    // INTERFAZ DEL GENERADOR DE MAPAS Y CONTROLES DE ESCENARIO
    // ============================================================

    const GEN_PREFS_KEY = 'catan_gen_prefs';
    const RECENT_MAPS_KEY = 'catan_recent_maps';
    const MAX_RECENT_MAPS = 12;
    // Opciones puramente de reglas de mesa/PV: no alteran hexágonos ni fichas y por tanto no deben regenerar el mapa
    const METADATA_ONLY_OPT_IDS = new Set([
      'optEntreAmigos',
      'optHarbormaster',
      'optEventCards',
      'optCatanForTwo',
      'optHelpersOfCatan'
    ]);
    const RESTRICTION_OPT_IDS = [
      'optNoSameAdjacent',
      'optNoRedAdjacent',
      'optNoSameNumber',
      'optNoSameResourceNumber',
      'optNoTwoTwelveAdjacent',
      'optPipBalance',
      'optResourcePipBalance',
      'optCenterDesert',
      'optCapVertexPips',
      'optNoMatchingPort'
    ];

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
        listEl.innerHTML = `<div class="recent-empty">${escapeHtml(t('recentEmpty'))}</div>`;
        return;
      }
      const curShare = appState.currentBoard?.shareSeed || '';
      listEl.innerHTML = list.map((it, idx) => {
        const isCur = it.shareSeed === curShare;
        const shortSeed = it.baseSeed || extractBaseSeed(it.shareSeed);
        const timeStr = formatRecentTime(it.ts);
        const tplObj = it.templateId ? BOARD_TEMPLATES[it.templateId] : null;
        const displayLabel = tplObj ? tTemplateLabel(tplObj) : (tTemplateLabel(it.templateId) || it.label);
        return `<button type="button" class="recent-item${isCur ? ' active' : ''}" data-recent-idx="${idx}" title="${escapeHtml(t('recentLoadTitle', { seed: it.shareSeed }))}">
          <span class="recent-label">${escapeHtml(displayLabel)}</span>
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
      const fishVis = document.getElementById('fishermenModuleContainer')?.style.display !== 'none';
      const portVis = document.getElementById('portPlacementContainer')?.style.display !== 'none';
      const modulesDetails = document.getElementById('modulesDetails');
      if (modulesDetails) {
        modulesDetails.style.display = (fishVis || portVis) ? 'block' : 'none';
      }
      const modulesMeta = document.getElementById('modulesSummaryMeta');
      if (modulesMeta) {
        const parts = [];
        if (fishVis && opts.fishermenMode && opts.fishermenMode !== 'none') parts.push(t('summaryFishermen'));
        if (portVis) {
          const tpl = BOARD_TEMPLATES[currentTemplateId()];
          const isFree = tpl && tpl.family === 'nuevomundo';
          const pMode = isFree ? 'random' : (opts.portPlacementMode || 'official');
          parts.push(pMode === 'random'
            ? (tpl && tpl.framePortLayout ? t('summaryShuffleFrame') : t('summaryRandomPorts'))
            : (tpl && tpl.framePortLayout ? t('summaryOfficialFrame') : t('summaryOfficialPorts')));
        }
        modulesMeta.textContent = parts.join(' · ');
      }

      // Resumen dinámico de Variantes M&B y Mini-expansiones
      const variantsMeta = document.getElementById('variantsSummaryMeta');
      if (variantsMeta) {
        const activeVariants = [
          opts.entreAmigos,
          opts.harbormaster,
          opts.eventCards,
          opts.catanForTwo,
          opts.helpersOfCatan
        ].filter(Boolean).length;
        variantsMeta.textContent = activeVariants > 0
          ? (activeVariants === 1 ? t('summaryActiveOne') : t('summaryActiveCount', { n: activeVariants }))
          : '';
      }

      // Resumen dinámico de Restricciones avanzadas
      const restrMeta = document.getElementById('restrictionsSummaryMeta');
      if (restrMeta) {
        const activePreset = (typeof document.querySelector === 'function')
          ? document.querySelector('#presetSeg button.active')
          : null;
        const presetTxt = activePreset && typeof activePreset.textContent === 'string' ? activePreset.textContent.trim() : '';
        if (presetTxt) {
          restrMeta.textContent = presetTxt;
        } else {
          const activeCount = RESTRICTION_OPT_IDS.filter(id => Boolean(document.getElementById(id)?.checked)).length;
          restrMeta.textContent = activeCount > 0
            ? `${t('presetCustom')} · ${activeCount}`
            : t('presetCustom');
        }
      }

      // En Exploradores y Piratas (fixedNumbers), optPipBalance ya balancea pips por recurso internamente
      const tplForRes = BOARD_TEMPLATES[currentTemplateId()];
      const rowResPip = document.getElementById('rowOptResourcePipBalance');
      const cbResPip = document.getElementById('optResourcePipBalance');
      const hintResPip = rowResPip ? rowResPip.querySelector('.hint') : null;
      if (rowResPip && cbResPip) {
        const autoByFixed = Boolean(tplForRes && tplForRes.fixedNumbers && document.getElementById('optPipBalance')?.checked);
        rowResPip.classList.toggle('is-auto-included', autoByFixed);
        if (hintResPip) {
          hintResPip.textContent = autoByFixed
            ? t('optResourcePipBalanceAutoHint')
            : t('optResourcePipBalanceHint');
        }
      }

      // Mostrar/ocultar reglas caseras solo cuando aplican al escenario activo
      const rowCenterDesert = document.getElementById('rowOptCenterDesert');
      if (rowCenterDesert && tplForRes) {
        const hasFreeDesert = Boolean(
          (tplForRes.resourceCounts && (tplForRes.resourceCounts.desert || 0) > 0) ||
          (Array.isArray(tplForRes.regionGroups2) && tplForRes.regionGroups2.some(g => g.resourceCounts && (g.resourceCounts.desert || 0) > 0))
        );
        rowCenterDesert.style.display = hasFreeDesert ? 'flex' : 'none';
      }
      const rowNoMatchPort = document.getElementById('rowOptNoMatchingPort');
      if (rowNoMatchPort && tplForRes) {
        const hasPorts = Object.values(tplForRes.ports || {}).reduce((a, b) => a + b, 0) > 0;
        rowNoMatchPort.style.display = hasPorts ? 'flex' : 'none';
      }
    }

    function setActiveTopTab(tab) {
      if (typeof document === 'undefined') return;
      document.querySelectorAll('#topTabs button').forEach(b => {
        const isActive = b.dataset.tab === tab;
        b.classList.toggle('active', isActive);
        b.setAttribute('aria-selected', isActive ? 'true' : 'false');
        b.setAttribute('tabindex', isActive ? '0' : '-1');
      });
      const mapgenEl = document.getElementById('view-mapgen');
      const statsEl = document.getElementById('view-stats');
      if (mapgenEl) mapgenEl.style.display = tab === 'mapgen' ? '' : 'none';
      if (statsEl) statsEl.style.display = tab === 'stats' ? '' : 'none';
    }

    function syncShortcutsToggleUI() {
      if (typeof document === 'undefined') return;
      const btn = document.getElementById('btnToggleShortcuts');
      if (!btn) return;
      const on = appState.shortcutsEnabled !== false;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      btn.textContent = on ? t('tbShortcutsOn') : t('tbShortcutsOff');
      btn.title = t('tbShortcutsTitle');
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
        ckSubGroup: appState.currentCkSubGroup || 'clasico',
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
      let migratedExp = prefs.expansion === 'nav_barbaros' ? 'navegantes' : prefs.expansion;
      // Migración desde V6.2/V6.3 donde C&K era un checkbox en opts
      if (migratedExp !== 'ciudades' && prefs.opts && prefs.opts.citiesAndKnights && ['clasico', 'navegantes', 'barbaros'].includes(migratedExp)) {
        appState.currentCkSubGroup = migratedExp;
        migratedExp = 'ciudades';
      } else if (prefs.ckSubGroup && ['clasico', 'navegantes', 'barbaros'].includes(prefs.ckSubGroup)) {
        appState.currentCkSubGroup = prefs.ckSubGroup;
      }
      if (migratedExp && EXPANSIONS.some(e => e.id === migratedExp)) {
        appState.currentExpansion = migratedExp;
      }
      if (prefs.familyId) {
        const targetExp = appState.currentExpansion === 'ciudades' ? (appState.currentCkSubGroup || 'clasico') : appState.currentExpansion;
        const idx = FAMILIES.findIndex(f => f.id === prefs.familyId && f.expansion === targetExp && (appState.currentExpansion !== 'ciudades' || isCkCompatibleFamily(f.id)));
        if (idx !== -1) {
          appState.currentFamilyIdx = idx;
          if (FAMILIES[idx].tbGroup) appState.currentNavTbGroup = FAMILIES[idx].tbGroup;
          if (FAMILIES[idx].tbSubGroup) appState.currentTbSubGroup = FAMILIES[idx].tbSubGroup;
        }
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
      el.innerHTML = EXPANSIONS.map(exp => {
        const tx = tExpansionTab(exp);
        return `
        <button data-exp="${exp.id}" class="${appState.currentExpansion === exp.id ? 'active' : ''}">
          <div>
            <span>${tx.label}</span>
            <span class="exp-desc">${tx.desc}</span>
          </div>
        </button>
      `;
      }).join('');

      el.querySelectorAll('button').forEach(btn => {
        btn.addEventListener('click', () => {
          const nextExp = btn.dataset.exp;
          if (appState.currentExpansion === nextExp) return;
          const prevFam = FAMILIES[appState.currentFamilyIdx];
          appState.currentExpansion = nextExp;

          if (nextExp === 'ciudades') {
            if (prevFam && isCkCompatibleFamily(prevFam.id)) {
              appState.currentCkSubGroup = prevFam.expansion;
            } else {
              const ckSub = appState.currentCkSubGroup || 'clasico';
              const ckIdx = FAMILIES.findIndex(f => f.expansion === ckSub && isCkCompatibleFamily(f.id));
              if (ckIdx !== -1) appState.currentFamilyIdx = ckIdx;
            }
          } else if (prevFam && prevFam.expansion === nextExp) {
            // Conserva el escenario actual al salir de C&K hacia su expansión base
            if (prevFam.tbGroup) appState.currentNavTbGroup = prevFam.tbGroup;
            if (prevFam.tbSubGroup) appState.currentTbSubGroup = prevFam.tbSubGroup;
          } else {
            const firstIdx = nextExp === 'navegantes'
              ? FAMILIES.findIndex(f => f.expansion === 'navegantes' && f.tbGroup === (appState.currentNavTbGroup || 'base'))
              : (nextExp === 'barbaros'
                ? FAMILIES.findIndex(f => f.expansion === 'barbaros' && f.tbSubGroup === (appState.currentTbSubGroup || 'base'))
                : FAMILIES.findIndex(f => f.expansion === nextExp));
            const fallbackIdx = firstIdx !== -1 ? firstIdx : FAMILIES.findIndex(f => f.expansion === nextExp);
            if (fallbackIdx !== -1) {
              appState.currentFamilyIdx = fallbackIdx;
            }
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
      const titleEl = document.getElementById('scenarioTitle');
      if (!el) return;
      const isNavegantes = appState.currentExpansion === 'navegantes';
      const isBarbaros = appState.currentExpansion === 'barbaros';
      const isCiudades = appState.currentExpansion === 'ciudades';
      let subGroupEl = typeof document.createElement === 'function' ? document.getElementById('subGroupSeg') : null;
      if (!subGroupEl && el.parentNode && typeof document.createElement === 'function' && typeof el.parentNode.insertBefore === 'function') {
        subGroupEl = document.createElement('div');
        subGroupEl.id = 'subGroupSeg';
        subGroupEl.className = 'subgroup-seg';
        el.parentNode.insertBefore(subGroupEl, el);
      }
      if (subGroupEl) {
        if (isCiudades) {
          const curFam = FAMILIES[appState.currentFamilyIdx];
          if (curFam && isCkCompatibleFamily(curFam.id)) {
            appState.currentCkSubGroup = curFam.expansion;
          }
          const groups = [
            { id: 'clasico', label: t('ckSubGroupBase') },
            { id: 'navegantes', label: t('ckSubGroupNav') },
            { id: 'barbaros', label: t('ckSubGroupTb') }
          ];
          subGroupEl.style.display = '';
          subGroupEl.innerHTML = groups.map(g => `
            <button data-ckgroup="${g.id}" class="${appState.currentCkSubGroup === g.id ? 'active' : ''}">${g.label}</button>
          `).join('');
          subGroupEl.querySelectorAll('button').forEach(btn => {
            btn.addEventListener('click', () => {
              if (appState.currentCkSubGroup === btn.dataset.ckgroup) return;
              appState.currentCkSubGroup = btn.dataset.ckgroup;
              const idx = FAMILIES.findIndex(f => f.expansion === appState.currentCkSubGroup && isCkCompatibleFamily(f.id));
              if (idx !== -1) appState.currentFamilyIdx = idx;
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
        } else if (isNavegantes) {
          const curFam = FAMILIES[appState.currentFamilyIdx];
          if (curFam && curFam.expansion === 'navegantes' && curFam.tbGroup) {
            appState.currentNavTbGroup = curFam.tbGroup;
          }
          const groups = [
            { id: 'base', label: t('navTbGroupBase') },
            { id: 'rios', label: t('navTbGroupRios') },
            { id: 'caravanas', label: t('navTbGroupCaravanas') },
            { id: 'ataquebarbaros', label: t('navTbGroupBarbaros') },
            { id: 'mercaderes', label: t('navTbGroupMercaderes') }
          ];
          subGroupEl.style.display = '';
          subGroupEl.innerHTML = groups.map(g => `
            <button data-tbgroup="${g.id}" class="${appState.currentNavTbGroup === g.id ? 'active' : ''}">${g.label}</button>
          `).join('');
          subGroupEl.querySelectorAll('button').forEach(btn => {
            btn.addEventListener('click', () => {
              if (appState.currentNavTbGroup === btn.dataset.tbgroup) return;
              const prevFam = FAMILIES[appState.currentFamilyIdx];
              const prevBase = prevFam && (prevFam.baseFamily || prevFam.id);
              appState.currentNavTbGroup = btn.dataset.tbgroup;
              // Conserva el mismo escenario de Navegantes si existe en el nuevo módulo M&B
              let idx = prevBase
                ? FAMILIES.findIndex(f => f.expansion === 'navegantes' && f.tbGroup === appState.currentNavTbGroup && (f.baseFamily === prevBase || f.id === prevBase))
                : -1;
              if (idx === -1) {
                idx = FAMILIES.findIndex(f => f.expansion === 'navegantes' && f.tbGroup === appState.currentNavTbGroup);
              }
              if (idx !== -1) appState.currentFamilyIdx = idx;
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
        } else if (isBarbaros) {
          const curFam = FAMILIES[appState.currentFamilyIdx];
          if (curFam && curFam.expansion === 'barbaros' && curFam.tbSubGroup) {
            appState.currentTbSubGroup = curFam.tbSubGroup;
          }
          const groups = [
            { id: 'base', label: t('tbSubGroupBase') },
            { id: 'combos', label: t('tbSubGroupCombos') },
            { id: 'to_nav', label: t('tbSubGroupToNav') }
          ];
          subGroupEl.style.display = '';
          subGroupEl.innerHTML = groups.map(g => `
            <button data-tbsubgroup="${g.id}" class="${appState.currentTbSubGroup === g.id ? 'active' : ''}">${g.label}</button>
          `).join('');
          subGroupEl.querySelectorAll('button').forEach(btn => {
            btn.addEventListener('click', () => {
              if (btn.dataset.tbsubgroup === 'to_nav') {
                // Puente directo desde M&B hacia el combo correspondiente bajo Navegantes
                const cur = FAMILIES[appState.currentFamilyIdx];
                const mapToNav = { rios: 'rios', caravanas: 'caravanas', ataquebarbaros: 'ataquebarbaros', mercaderes: 'mercaderes' };
                appState.currentExpansion = 'navegantes';
                if (cur && cur.id === 'pescadores') {
                  appState.currentNavTbGroup = 'base';
                  appState.currentFishermenMode = 'full';
                } else {
                  appState.currentNavTbGroup = (cur && mapToNav[cur.id]) || 'rios';
                }
                const idx = FAMILIES.findIndex(f => f.expansion === 'navegantes' && f.tbGroup === appState.currentNavTbGroup);
                if (idx !== -1) appState.currentFamilyIdx = idx;
                renderExpansionSeg();
                renderFamilySeg();
                renderPlayerCountSeg();
                renderFishermenSeg();
                renderPortPlacementSeg();
                renderCkModule();
                renderVariantsModule();
                saveGeneratorPrefs();
                doGenerate();
                return;
              }
              if (appState.currentTbSubGroup === btn.dataset.tbsubgroup) return;
              appState.currentTbSubGroup = btn.dataset.tbsubgroup;
              const idx = FAMILIES.findIndex(f => f.expansion === 'barbaros' && f.tbSubGroup === appState.currentTbSubGroup);
              if (idx !== -1) appState.currentFamilyIdx = idx;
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
        } else {
          subGroupEl.style.display = 'none';
          subGroupEl.innerHTML = '';
        }
      }

      const filtered = isCiudades
        ? FAMILIES
          .map((f, idx) => ({ ...f, globalIdx: idx }))
          .filter(f => f.expansion === appState.currentCkSubGroup && isCkCompatibleFamily(f.id))
        : FAMILIES
          .map((f, idx) => ({ ...f, globalIdx: idx }))
          .filter(f => f.expansion === appState.currentExpansion
            && (!isNavegantes || f.tbGroup === appState.currentNavTbGroup)
            && (!isBarbaros || f.tbSubGroup === appState.currentTbSubGroup));
      const hideScenarioSection = filtered.length <= 1 && !isNavegantes && !isBarbaros && !isCiudades;
      const hideFamilyGrid = filtered.length <= 1 && (!isNavegantes && !isBarbaros);
      if (titleEl) titleEl.style.display = hideScenarioSection ? 'none' : '';
      el.style.display = hideFamilyGrid ? 'none' : '';

      el.innerHTML = filtered.map(f => {
        const tf = tFamily(f);
        return `
        <button data-idx="${f.globalIdx}" class="${appState.currentFamilyIdx === f.globalIdx ? 'active' : ''}">
          ${tf.label}
          <span class="scenario-sublabel">${tf.sublabel}</span>
        </button>
      `;
      }).join('');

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
      const tplId = fam && (fam.variants[appState.currentPlayerCount] || Object.values(fam.variants)[0]);
      const isCiudades = appState.currentExpansion === 'ciudades';
      const isClasico = appState.currentExpansion === 'clasico';
      const isExploradores = appState.currentExpansion === 'exploradores';
      const isNavBarbaros = !!(fam && fam.tbGroup && fam.tbGroup !== 'base');
      const isPescadores = fam && fam.id === 'pescadores';
      const isPiratas = fam && fam.id === 'piratas';
      const isTbCombo = fam && fam.id.startsWith('tb_');
      const noLakeSeafarers34 = [
        'tresIslas', 'cuatroIslas', 'oceania3', 'oceania4', 'telasCatan4', 'maravillas4', 'unNuevoMundo4',
        'ataqueBarbaros4', 'mercaderesBarbaros4'
      ].includes(tplId);

      if (fishContainer) {
        // Sin reglas oficiales 3-way de C&K + otro escenario + Pescadores (Pescadores + C&K se elige directo como escenario)
        fishContainer.style.display = (isClasico || isExploradores || isCiudades || isNavBarbaros || isPescadores || isPiratas || isTbCombo) ? 'none' : 'block';
      }

      if (isPescadores) {
        appState.currentFishermenMode = 'full';
      } else if (isClasico || isExploradores || isCiudades || isNavBarbaros || isPiratas || isTbCombo) {
        appState.currentFishermenMode = 'none';
      } else if (noLakeSeafarers34) {
        if (appState.currentFishermenMode === 'full') appState.currentFishermenMode = 'fisheries_only';
        else if (appState.currentFishermenMode === 'lakes_only') appState.currentFishermenMode = 'none';
      }

      const modes = noLakeSeafarers34
        ? [
            { id: 'none', label: t('fishNone') },
            { id: 'fisheries_only', label: t('fishOnly') }
          ]
        : [
            { id: 'none', label: t('fishNone') },
            { id: 'full', label: t('fishFull') },
            { id: 'fisheries_only', label: t('fishOnly') },
            { id: 'lakes_only', label: t('fishLakes') }
          ];
      let fishHint = document.getElementById('fishNoLakeHint');
      if (!fishHint && fishContainer && typeof document.createElement === 'function' && typeof fishContainer.appendChild === 'function') {
        fishHint = document.createElement('div');
        fishHint.id = 'fishNoLakeHint';
        fishHint.className = 'hint';
        fishHint.style.marginTop = '4px';
        fishContainer.appendChild(fishHint);
      }
      if (fishHint) {
        fishHint.style.display = noLakeSeafarers34 ? 'block' : 'none';
        fishHint.textContent = noLakeSeafarers34 ? t('fishNoLakeHint') : '';
      }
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
      const rowRandomPorts = document.getElementById('rowOptRandomPorts');
      if (!el) return;

      const tpl = BOARD_TEMPLATES[currentTemplateId()];
      const expectedPorts = Object.values((tpl && tpl.ports) || {}).reduce((a, b) => a + b, 0);
      if (container) container.style.display = expectedPorts > 0 ? 'block' : 'none';
      const hasPrintedFrame = !!(tpl && tpl.framePortLayout);
      const officialPortsDef = (tpl && (tpl.officialPorts || (tpl.gridVariants && tpl.gridVariants.find(v => v.officialPorts)?.officialPorts))) || null;
      const hasAllFixedTypes = Array.isArray(officialPortsDef) && officialPortsDef.length > 0 && officialPortsDef.every(p => !!p.type);
      const hasOfficial = hasPrintedFrame || !!officialPortsDef;
      const isFreeNewWorld = !!(tpl && (tpl.family === 'nuevomundo' || tpl.baseSeafarersFamily === 'nuevomundo'));
      const mode = (isFreeNewWorld) ? 'random' : (appState.currentPortPlacementMode || 'official');
      if (rowRandomPorts) {
        // Solo tiene sentido alternar mezcla de tipos cuando el escenario usa posiciones oficiales con tipos fijos del reglamento
        // (en modo aleatorio o escenarios sin tipos fijos como desierto6 / Un Nuevo Mundo, los tipos siempre se mezclan).
        rowRandomPorts.style.display = (expectedPorts > 0 && !hasPrintedFrame && mode === 'official' && hasAllFixedTypes) ? 'flex' : 'none';
      }
      if (expectedPorts === 0) return;

      const officialLabel = hasPrintedFrame ? t('portOfficialFrame') : t('portOfficial');
      const randomLabel = hasPrintedFrame ? t('portShuffleFrame') : t('portRandom');
      const officialTitle = hasPrintedFrame ? t('portHintPrintedOff') : t('portHintOff');
      const randomTitle = hasPrintedFrame ? t('portHintPrintedRnd') : t('portHintRnd');

      el.innerHTML = `
        <button data-pm="official" class="${mode === 'official' ? 'active' : ''}" ${isFreeNewWorld ? 'disabled' : ''} title="${escapeHtml(officialTitle)}">${officialLabel}</button>
        <button data-pm="random" class="${mode === 'random' ? 'active' : ''}" title="${escapeHtml(randomTitle)}">${randomLabel}</button>
      `;

      if (hint) {
        if (isFreeNewWorld) {
          hint.textContent = t('portHintOnlyRnd');
        } else if (hasPrintedFrame && mode === 'official') {
          hint.textContent = t('portHintPrintedOff');
        } else if (hasPrintedFrame && mode === 'random') {
          hint.textContent = t('portHintPrintedRnd');
        } else if (mode === 'official' && hasOfficial) {
          hint.textContent = t('portHintOff');
        } else if (mode === 'official') {
          hint.textContent = t('portHintOff');
        } else {
          hint.textContent = t('portHintRnd');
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
      const has3 = Boolean(fam.variants['3']);
      const has4 = Boolean(fam.variants['4']);
      const has6 = Boolean(fam.variants['6']);
      const buttons = [];
      if (has3) {
        buttons.push(`<button data-pc="3" class="${appState.currentPlayerCount === '3' ? 'active' : ''}">${t('players3')}</button>`);
      }
      if (has4) {
        const label4 = isEP ? t('players24') : (has3 ? t('players4') : t('players34'));
        buttons.push(`<button data-pc="4" class="${appState.currentPlayerCount === '4' ? 'active' : ''}">${label4}</button>`);
      }
      if (has6) {
        buttons.push(`<button data-pc="6" class="${appState.currentPlayerCount === '6' ? 'active' : ''}">${t('players56')}</button>`);
      }
      el.innerHTML = buttons.join('');
      el.querySelectorAll('button:not([disabled])').forEach(btn => {
        btn.addEventListener('click', () => { appState.currentPlayerCount = btn.dataset.pc; renderPlayerCountSeg(); renderFishermenSeg(); renderPortPlacementSeg(); renderVariantsModule(); saveGeneratorPrefs(); doGenerate(); });
      });

      const noteBox = document.getElementById('scenarioNote');
      const tpl = BOARD_TEMPLATES[currentTemplateId()];
      const noteTxt = tpl ? tTemplateNote(tpl) : '';
      if (noteBox && noteTxt) {
        noteBox.style.display = 'block';
        noteBox.innerHTML = `<b class="scenario-note-lead">${escapeHtml(t('scenarioNoteLead'))}</b> ` + escapeHtml(noteTxt);
      } else if (noteBox) {
        noteBox.style.display = 'none';
      }
    }

    // Compatibilidad oficial 6.ª ed. (CN3087 p. 12 + PDFs T&B+C&K): excluye escenarios exploratorios/niebla y de muchas islas pequeñas
    const CK_COMPATIBLE_FAMILIES = new Set([
      'clasico',
      'rumbo', 'desierto', 'pueblo', 'maravillas',
      'pescadores', 'rios', 'caravanas', 'ataquebarbaros', 'mercaderes'
    ]);

    function isCkCompatibleFamily(famId) {
      return CK_COMPATIBLE_FAMILIES.has(String(famId || ''));
    }

    function renderCkModule() {
      const hintBox = document.getElementById('ckCompatHint');
      const fam = FAMILIES[appState.currentFamilyIdx];
      const isCk = appState.currentExpansion === 'ciudades';
      if (!hintBox) return;
      if (!isCk) {
        hintBox.style.display = 'none';
        hintBox.textContent = '';
        return;
      }
      let txt = t('ckHintDefault');
      if (fam) {
        if (fam.id === 'rumbo' || fam.id === 'desierto') {
          txt = t('ckHintRec');
        } else if (fam.id === 'pueblo' || fam.id === 'maravillas') {
          txt = t('ckHintSeafarersOther');
        } else if (fam.id === 'oceania' || fam.id === 'islas') {
          txt = t('ckHintNotRec');
        } else if (fam.id === 'ataquebarbaros') {
          txt = t('ckHintBarbarianAttack');
        } else if (fam.id === 'mercaderes') {
          txt = t('ckHintTradersBarbarians');
        } else if (fam.id === 'caravanas') {
          txt = t('ckHintCaravans');
        } else if (fam.id === 'pescadores') {
          txt = t('ckHintFishermen');
        } else if (fam.id === 'rios') {
          txt = t('ckHintRivers');
        }
      }
      hintBox.style.display = 'block';
      hintBox.textContent = txt;
    }

    function renderVariantsModule() {
      const tpl = BOARD_TEMPLATES[currentTemplateId()];
      const isEP = !!(tpl && tpl.explorersPirates);
      const is56p = appState.currentPlayerCount === '6';
      const hasRobber = !(tpl && (tpl.noRobber || tpl.explorersPirates));

      const rules = [
        ['rowOptEntreAmigos', 'optEntreAmigos', true],
        ['rowOptHarbormaster', 'optHarbormaster', !isEP],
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
      const checked = id => !!(document.getElementById(id) && document.getElementById(id).checked);
      return {
        noSameAdjacent: document.getElementById('optNoSameAdjacent').checked,
        noRedAdjacent: document.getElementById('optNoRedAdjacent').checked,
        noSameNumberAdjacent: document.getElementById('optNoSameNumber').checked,
        noSameResourceNumber: document.getElementById('optNoSameResourceNumber').checked,
        noTwoTwelveAdjacent: document.getElementById('optNoTwoTwelveAdjacent').checked,
        pipBalance: document.getElementById('optPipBalance').checked,
        resourcePipBalance: checked('optResourcePipBalance'),
        centerDesert: checked('optCenterDesert'),
        capVertexPips: checked('optCapVertexPips'),
        noMatchingPort: checked('optNoMatchingPort'),
        randomPorts: document.getElementById('optRandomPorts') ? document.getElementById('optRandomPorts').checked : true,
        portPlacementMode: appState.currentPortPlacementMode || 'official',
        citiesAndKnights: Boolean(ckCompatible && appState.currentExpansion === 'ciudades'),
        entreAmigos: checked('optEntreAmigos'),
        harbormaster: !isEP && checked('optHarbormaster'),
        eventCards: !isEP && checked('optEventCards'),
        catanForTwo: !isEP && !is56p && checked('optCatanForTwo'),
        helpersOfCatan: checked('optHelpersOfCatan'),
        fishermenMode: appState.currentFishermenMode,
        pipAttempts: 30
      };
    }

    function qualityBadge(score, hasWater) {
      const good = hasWater ? 6 : 4, mid = hasWater ? 10 : 7;
      if (score < good) return `<span class="badge good">${t('qualityGood')}</span>`;
      if (score < mid) return `<span class="badge mid">${t('qualityMid')}</span>`;
      return `<span class="badge low">${t('qualityLow')}</span>`;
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
      const isEn = getLang() === 'en';
      const dualCount = board.numberAssignment.filter(n => isDualToken(n, board.template)).length;
      const totalNumbers = board.numberAssignment.filter(n => n !== null && n !== undefined).length + dualCount;
      const numbersLabel = dualCount > 0
        ? t('numbersDualLabel', { n: totalNumbers })
        : t('statsNumbersLabel', { n: totalNumbers });
      const fairness = board.fairness || computeBoardFairness(board);
      board.fairness = fairness;
      const fairnessGradeKey = fairness.grade === 'optimal'
        ? 'fairnessOptimal'
        : (fairness.grade === 'good' ? 'fairnessGood' : 'fairnessUneven');
      const fairnessBadgeCls = fairness.grade === 'optimal' ? 'good' : (fairness.grade === 'good' ? 'mid' : 'low');
      const fairnessTitle = t('fairnessTitle', {
        score: fairness.score,
        pip: fairness.pipScore.toFixed(1),
        max: fairness.maxVertexPips
      });
      const scoreDisplay = `<span class="badge ${fairnessBadgeCls}" title="${escapeHtml(fairnessTitle)}">${fairness.score}/100 · ${escapeHtml(t(fairnessGradeKey))}</span>`;

      let resPipsHtml = '';
      let printResPipsText = '';
      if (fairness.resourcePips && fairness.resourcePips.length > 0) {
        const chips = fairness.resourcePips.map(rp => {
          const icon = (RESOURCE_META[rp.id] && RESOURCE_META[rp.id].icon) || '';
          const terrainName = tTerrain(rp.id);
          const cls = rp.status === 'low' ? ' is-low' : (rp.status === 'high' ? ' is-high' : '');
          const suffix = rp.status === 'low' ? t('resPipLowSuffix') : (rp.status === 'high' ? t('resPipHighSuffix') : '');
          const tip = t('resPipChipTitle', { terrain: terrainName, pips: rp.totalPips, n: rp.hexCount, avg: rp.avgPips.toFixed(1) }) + suffix;
          return `<span class="res-pip-chip${cls}" title="${escapeHtml(tip)}">${icon} ${rp.totalPips}</span>`;
        }).join('');
        const fp = fairness.fishPips;
        const fishChip = (fp && fp.totalPips > 0)
          ? `<span class="res-pip-chip" title="${escapeHtml(t('fishPipChipTitle', { pips: fp.totalPips, lakes: fp.lakeCount, fisheries: fp.fisheryCount }))}">🐟 ${fp.totalPips}</span>`
          : '';
        resPipsHtml = `<div class="fairness-strip"><span class="fairness-strip-label">${escapeHtml(t('resPipsLabel'))}:</span>${chips}${fishChip}</div>`;
        printResPipsText = fairness.resourcePips.map(rp => `${(RESOURCE_META[rp.id] && RESOURCE_META[rp.id].icon) || ''} ${tTerrain(rp.id)}: ${rp.totalPips}`).join(' · ')
          + ((fp && fp.totalPips > 0) ? ` · 🐟 ${t('summaryFishermen')}: ${fp.totalPips}` : '');
      }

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
        const szWord = isEn ? 'sizes' : 'tamaños';
        if (board.selectedVariant && board.selectedVariant.variantName) {
          varStr = ` (${board.selectedVariant.variantName}: ${szWord} ${sizes.join(' / ')})`;
        } else if (sizes.length) {
          varStr = ` (${szWord} ${sizes.join(' / ')})`;
        }

        islandLine = isEn
          ? `${sizes.length} islands separated by sea${varStr} · `
          : `${sizes.length} islas separadas por mar${varStr} · `;
      } else if (board.template.family === 'rumbo') {
        const landIslotes = (board.regionHexIds.islote || []).filter(id => board.resourceAssignment[id] && board.resourceAssignment[id] !== 'water');
        const n = landIslotes.length ? countConnectedGroups(landIslotes, board.adjacency) : 0;
        islandLine = isEn
          ? `Main island + ${n} islet${n === 1 ? '' : 's'} · `
          : `Isla principal + ${n} islote${n === 1 ? '' : 's'} · `;
      } else if (board.template.family === 'desierto') {
        const landIslotes = (board.regionHexIds.islote || []).filter(id => board.resourceAssignment[id] && board.resourceAssignment[id] !== 'water');
        const n = landIslotes.length ? countConnectedGroups(landIslotes, board.adjacency) : 0;
        islandLine = isEn
          ? `Main island + desert + ${n} uncharted region${n === 1 ? '' : 's'} · `
          : `Isla principal + desierto + ${n} región${n === 1 ? '' : 'es'} inexplorada${n === 1 ? '' : 's'} · `;
      } else if (board.template.family === 'oceania') {
        islandLine = isEn
          ? `2 main islands + ${fogs} fog hexes · `
          : `2 islas principales + ${fogs} niebla (tierra ignota) · `;
      } else if (board.template.explorersPirates) {
        const MISSION_LABELS = isEn
          ? { lairs: '🏴‍☠️ Pirate Lairs', fish: '🐟 Fish', spices: '🌶️ Spices' }
          : { lairs: '🏴‍☠️ Guaridas', fish: '🐟 Peces', spices: '🌶️ Especias' };
        const mBadges = (board.template.missions || []).map(m => MISSION_LABELS[m]).filter(Boolean).join(' + ');
        islandLine = isEn
          ? ((mBadges ? `Missions: ${mBadges} · ` : 'Intro scenario · ') + 'Home island: ')
          : ((mBadges ? `Misiones: ${mBadges} · ` : 'Escenario introductorio · ') + 'Isla inicial: ');
      }

      const epFogLine = (fogsParrot > 0 || fogsGoose > 0)
        ? (isEn ? ` · 🦜 ${fogsParrot} Parrot · 🪿 ${fogsGoose} Goose` : ` · 🦜 ${fogsParrot} Loro · 🪿 ${fogsGoose} Ganso`)
        : '';
      const councilLine = councilCount > 0 ? ` · 🏛️ ${tTerrain('council')}` : '';
      const fogLine = (fogs > 0 ? t('statsFogHexes', { n: fogs }) : '') + epFogLine + councilLine;
      const waterLine = waterCount > 0 ? t('statsWaterHexes', { n: waterCount }) : '';
      const fishLine = (board.fisheries && board.fisheries.length > 0) ? `${t('statsFisheries', { n: board.fisheries.length })} 🐟` : '';
      const isTbTpl = !!board.template.tbCombo || ['pescadores', 'rios', 'caravanas', 'ataquebarbaros', 'mercaderes'].includes(board.template.family);
      const activeExpForVp = board.template.explorersPirates
        ? 'Exploradores y Piratas'
        : (board.template.seafarersTb
          ? 'Navegantes + Mercaderes y Bárbaros'
          : (opts.citiesAndKnights
            ? (board.template.seafarers
              ? 'Ciudades y Caballeros + Navegantes'
              : (isTbTpl ? 'Ciudades y Caballeros + Mercaderes y Bárbaros' : 'Ciudades y Caballeros'))
            : (board.template.seafarers ? 'Navegantes' : (isTbTpl ? 'Mercaderes y Bárbaros' : 'Catán Estándar'))));
      const useFishForVp = !!(opts.fishermenMode && opts.fishermenMode !== 'none');
      const effectiveVp = getEffectiveTargetVp(tplId, activeExpForVp, !!opts.entreAmigos, !!opts.harbormaster, useFishForVp);
      const targetVpBadge = `<span class="badge badge-vp">${t('statsGoalBadge', { vp: effectiveVp })}</span>`;

      const expectedPorts = Object.values(board.template.ports).reduce((a, b) => a + b, 0);
      const portsShortfall = expectedPorts - board.ports.length;

      let warningsHtml = '';
      if (board.isEdited) {
        warningsHtml += ` <span class="badge edited" title="${escapeHtml(t('editedTagTitle'))}">${t('editedTag')}</span>`;
      }
      const ruleViolations = (board.ruleViolations && board.ruleViolations.violations) || [];
      ruleViolations.forEach(v => {
        const cnt = v.count > 1 ? ` (${v.count})` : '';
        const vLbl = tRuleViolation(v.code, v.label);
        warningsHtml += ` <span class="badge low">⚠️ ${escapeHtml(vLbl)}${cnt}</span>`;
      });
      if (opts.citiesAndKnights) {
        if (board.template.ckNoBarbarianTrack) {
          warningsHtml += ` <span class="badge badge-ck">${t('statsCkNoTrackBadge')}</span>`;
        } else if (board.template.noRobber) {
          warningsHtml += ` <span class="badge badge-ck">${t('statsCkTrackOnlyBadge')}</span>`;
        } else {
          const pieceNote = (board.template.seafarers && !board.template.noPirate) ? t('statsRobberPirate') : t('statsRobberOnly');
          warningsHtml += ` <span class="badge badge-ck">${t('statsCkBadge', { pieces: pieceNote })}</span>`;
        }
        if (board.template.family === 'rumbo' || board.template.family === 'desierto') {
          warningsHtml += ` <span class="badge good">${t('statsCkRec')}</span>`;
        } else if (board.template.family === 'oceania' || board.template.family === 'islas') {
          warningsHtml += ` <span class="badge mid">${t('statsCkNotRec')}</span>`;
        }
      }
      if (opts.entreAmigos) {
        warningsHtml += ` <span class="badge badge-green">${t('statsEntreAmigosBadge')}</span>`;
      }
      if (opts.harbormaster) {
        warningsHtml += ` <span class="badge badge-blue">${t('statsHarborBadge')}</span>`;
      }
      if (opts.eventCards) {
        warningsHtml += ` <span class="badge badge-purple">${t('statsEventCardsBadge')}</span>`;
      }
      if (opts.catanForTwo) {
        warningsHtml += ` <span class="badge badge-amber">${t('statsCatanForTwoBadge')}</span>`;
      }
      if (opts.helpersOfCatan) {
        warningsHtml += ` <span class="badge badge-teal">${t('statsHelpersBadge')}</span>`;
        if (opts.citiesAndKnights || board.template.explorersPirates) {
          warningsHtml += ` <span class="badge mid">${t('statsHelpersWarn')}</span>`;
        }
      }
      if (portsShortfall > 0) {
        warningsHtml += ` <span class="badge low">${t('statsPortsShort', { actual: board.ports.length, expected: expectedPorts })}</span>`;
      }
      if (board.fisheryDeficit > 0) {
        const expectedFish = (board.fisheries ? board.fisheries.length : 0) + board.fisheryDeficit;
        warningsHtml += ` <span class="badge low">${t('statsFisheriesShort', { actual: board.fisheries.length, expected: expectedFish })}</span>`;
      }
      if (board.ports && board.ports._relaxLevel > 0) {
        warningsHtml += ` <span class="badge mid">${t('statsPortsRelaxed')}</span>`;
      }
      if (board.relaxed) warningsHtml += ` <span class="badge low">${t('statsRelaxed')}</span>`;
      if (board.template.approximate) {
        warningsHtml += ` <span class="badge low">${t('statsApprox')}</span>`;
      }

      const extraNotes = [];
      if (opts.citiesAndKnights) {
        if (board.template.family === 'pescadores') extraNotes.push(t('noteCkPescadores'));
        else if (board.template.family === 'rios') extraNotes.push(t('noteCkRios'));
        else if (board.template.family === 'caravanas') extraNotes.push(t('noteCkCaravanas'));
        else if (board.template.family === 'ataquebarbaros') extraNotes.push(t('noteCkAtaqueBarbaros'));
        else if (board.template.family === 'mercaderes') {
          extraNotes.push(board.template.playerCount === '6' ? t('noteCkMercaderes6') : t('noteCkMercaderes4'));
        }
      } else if (useFishForVp) {
        if (board.template.id === 'caravanas4') extraNotes.push(t('noteFishCaravanas'));
        else if (board.template.id === 'ataqueBarbaros4') extraNotes.push(t('noteFishAtaqueBarbaros'));
        else if (board.template.id === 'mercaderesBarbaros4') extraNotes.push(t('noteFishMercaderes'));
      }
      if (opts.entreAmigos) {
        extraNotes.push(t('noteEntreAmigos'));
      }
      if (opts.eventCards) {
        extraNotes.push(opts.citiesAndKnights ? t('noteEventCardsCk') : t('noteEventCards'));
      }
      if (opts.catanForTwo) {
        extraNotes.push(opts.citiesAndKnights ? t('noteCatanForTwoCk') : t('noteCatanForTwo'));
      }
      let helpersBox = '';
      if (opts.helpersOfCatan) {
        const helperRows = HELPERS_OF_CATAN.map(rawH => {
          const h = tHelper(rawH);
          return `<div class="helper-row"><b>${escapeHtml(h.name)}</b> <span class="helper-slot">(${escapeHtml(h.slot)})</span>: ${escapeHtml(h.desc)}</div>`;
        }).join('');
        helpersBox = `<div class="stats-helpers-block"><div class="helpers-title">${escapeHtml(t('statsHelpersTitle'))}</div>${helperRows}</div>`;
      }
      const prepParts = [];
      const fogNoteTxt = tTemplateFog(board.template);
      if (fogNoteTxt) {
        prepParts.push(`<div>${t('statsFogLabel')} ${escapeHtml(fogNoteTxt).replace(/\n/g, '<br>')}</div>`);
      }
      if (extraNotes.length) {
        prepParts.push(extraNotes.map(n => `<div>${n}</div>`).join(''));
      }
      if (helpersBox) prepParts.push(helpersBox);

      const prepSectionHtml = prepParts.length
        ? `<details class="stats-prep"><summary>${escapeHtml(t('statsPrepSummary', { n: prepParts.length }))}</summary><div class="stats-prep-body">${prepParts.join('')}</div></details>`
        : '';

      const portModeSuffix = board.ports && board.ports._isPrintedFrame
        ? (board.ports._isOfficialLayout ? t('statsPortSuffixFrameOff') : t('statsPortSuffixFrameRnd'))
        : (board.ports && board.ports._isOfficialLayout
          ? t('statsPortSuffixOff')
          : (opts.portPlacementMode === 'random' ? t('statsPortSuffixRnd') : ''));
      const portsText = board.template.explorersPirates
        ? t('statsNoPortsTrade')
        : t('statsPortsCount', { n: board.ports.length, suffix: portModeSuffix });
      const seedNote = board.isEdited ? ` <span class="seed-edited-note">${escapeHtml(t('statsSeedEditedNote'))}</span>` : '';
      const tplLabel = tTemplateLabel(board.template);
      const landStr = t('statsLandHexes', { n: landHexes });
      const statsEl = document.getElementById('statsBox');
      if (statsEl) {
        statsEl.innerHTML =
          `<div class="stats-summary"><b>${escapeHtml(tplLabel)}</b> ${targetVpBadge}${warningsHtml}<br>${islandLine}${landStr}${fogLine}${waterLine}${fishLine} · ${numbersLabel} · ${portsText}<br>${t('fairnessLabel')}: ${scoreDisplay} · ${t('statsSeedLabel')}: <code>${escapeHtml(shareSeed)}</code>${seedNote}${resPipsHtml}</div>${prepSectionHtml}`;
      }
      const printHead = document.getElementById('printSheetHeader');
      if (printHead) {
        const editedLbl = board.isEdited ? ` · ${t('editedTag')}` : '';
        printHead.innerHTML =
          `<div class="print-sheet-title">${escapeHtml(tplLabel)}</div>` +
          `<div class="print-sheet-meta"><b>${t('printGoal', { vp: effectiveVp })}</b> · ${t('statsSeedLabel')}: <code>${escapeHtml(shareSeed)}</code>${editedLbl}</div>`;
      }
      const printFoot = document.getElementById('printSheetFooter');
      if (printFoot) {
        const footLines = [];
        footLines.push(`<div><b>${t('printSummaryLead')}</b> ${islandLine}${landStr}${fogLine}${waterLine}${fishLine} · ${numbersLabel} · ${portsText}</div>`);
        if (printResPipsText) {
          footLines.push(`<div><b>${escapeHtml(t('printFairnessLead'))}</b> ${fairness.score}/100 (${escapeHtml(t(fairnessGradeKey))}) · ${escapeHtml(printResPipsText)}</div>`);
        }
        const rulesNoteTxt = tTemplateNote(board.template);
        if (rulesNoteTxt) {
          footLines.push(`<div><b>${t('printRulesLead')}</b> ${escapeHtml(rulesNoteTxt)}</div>`);
        }
        if (fogNoteTxt) {
          footLines.push(`<div><b>${t('printFogLead')}</b> ${escapeHtml(fogNoteTxt).replace(/\n/g, ' · ')}</div>`);
        }
        if (extraNotes.length) {
          extraNotes.forEach(n => footLines.push(`<div>${n}</div>`));
        }
        if (opts.helpersOfCatan) {
          const hNames = HELPERS_OF_CATAN.map(rawH => { const h = tHelper(rawH); return `${h.name} (${h.slot})`; }).join(' · ');
          footLines.push(`<div><b>${t('printHelpersLead')}</b> ${escapeHtml(hNames)}</div>`);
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
        if (vg) {
          const curTf = vg.getAttribute('transform') || '';
          const rotMatch = curTf.match(/rotate\([^)]*\)/);
          vg.setAttribute('transform', `translate(0,0) scale(1)${rotMatch ? ` ${rotMatch[0]}` : ''}`);
        }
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
      raw = raw.replace(/transform="translate\([^)]*\)\s*scale\([^)]*\)(\s*rotate\([^)]*\))?"/, (_, rotPart) => `transform="translate(0,0) scale(1)${rotPart || ''}"`);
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
      if (board) board.fairness = computeBoardFairness(board);
      renderBoardStats(board);
      renderLegend(board);
      renderDiceStrip(board);
    }

    function applyDarkTheme(enabled, { persist = false, silent = true } = {}) {
      appState.darkTheme = !!enabled;
      if (typeof document !== 'undefined') {
        document.body && document.body.classList.toggle('dark-theme', appState.darkTheme);
        const btn = document.getElementById('btnToggleDarkTheme');
        if (btn) {
          btn.classList.toggle('active', appState.darkTheme);
          btn.setAttribute('aria-pressed', appState.darkTheme ? 'true' : 'false');
          btn.textContent = appState.darkTheme ? t('tbLightTheme') : t('tbDarkTheme');
          btn.title = t('tbDarkThemeTitle');
        }
      }
      if (persist) {
        saveKey('catan_dark_mode', appState.darkTheme, { silent: true });
        schedulePrefsSync();
      }
      if (!silent) {
        showToast(t(appState.darkTheme ? 'toastDarkThemeOn' : 'toastDarkThemeOff'), 'info', 2400);
      }
    }

    function applyHighContrast(enabled, { persist = false, silent = true } = {}) {
      appState.highContrast = !!enabled;
      if (typeof document !== 'undefined') {
        document.body && document.body.classList.toggle('high-contrast', appState.highContrast);
        const btn = document.getElementById('btnToggleHighContrast');
        if (btn) {
          btn.classList.toggle('active', appState.highContrast);
          btn.setAttribute('aria-pressed', appState.highContrast ? 'true' : 'false');
        }
      }
      if (persist) {
        saveKey('catan_high_contrast', appState.highContrast, { silent: true });
        schedulePrefsSync();
      }
      if (appState.currentBoard) {
        renderCurrentBoard();
      }
      if (!silent) {
        showToast(t(appState.highContrast ? 'toastHighContrastOn' : 'toastHighContrastOff'), 'info', 2600);
      }
    }

    function getBuildGuideConfig(board) {
      const hasPrintedPorts = Boolean(board && board.template && board.template.framePortLayout);
      const hasFisheries = Boolean(board && board.fisheries && board.fisheries.length > 0);
      const hasLoosePorts = Boolean(board && board.ports && board.ports.length > 0 && !hasPrintedPorts);
      const maxStep = (hasLoosePorts || hasFisheries) ? 4 : 3;
      return { hasPrintedPorts, hasFisheries, hasLoosePorts, maxStep };
    }

    function setBuildGuideStep(step) {
      const { maxStep } = getBuildGuideConfig(appState.currentBoard);
      const clamped = Math.max(0, Math.min(maxStep, step | 0));
      appState.buildGuideStep = clamped;
      if (clamped !== 2 && clamped !== 3) {
        appState.buildGuideRow = null;
      }
      renderBuildGuideBar();
      if (appState.currentBoard) renderCurrentBoard();
    }

    function renderBuildGuideBar() {
      if (typeof document === 'undefined') return;
      const bar = document.getElementById('buildGuideBar');
      const btn = document.getElementById('btnBuildGuide');
      const { hasPrintedPorts, hasFisheries, maxStep } = getBuildGuideConfig(appState.currentBoard);
      let step = appState.buildGuideStep || 0;
      if (step > maxStep) {
        step = maxStep;
        appState.buildGuideStep = step;
      }
      if (btn) btn.classList.toggle('active', step > 0);
      if (!bar) return;
      if (step <= 0) {
        bar.classList.remove('is-open');
        bar.innerHTML = '';
        return;
      }
      bar.classList.add('is-open');
      const stepLabels = [
        '',
        hasPrintedPorts ? t('buildGuideStep1Printed', { max: maxStep }) : t('buildGuideStep1Dyn', { max: maxStep }),
        t('buildGuideStep2Dyn', { max: maxStep }),
        t('buildGuideStep3Dyn', { max: maxStep }),
        (hasPrintedPorts && hasFisheries) ? t('buildGuideStep4Fish') : t('buildGuideStep4')
      ];
      const rows = (step === 2 || step === 3) && appState.currentBoard ? getBoardRows(appState.currentBoard) : [];
      let rowControls = '';
      if (rows.length > 1) {
        const curRow = appState.buildGuideRow;
        const isAll = curRow === null;
        const rowLabel = isAll ? t('buildGuideAllRows') : t('buildGuideRowLabel', { cur: curRow + 1, total: rows.length });
        const prevRowLabel = t('buildGuidePrevRow');
        const nextRowLabel = t('buildGuideNextRow');
        rowControls = `<div class="build-guide-rows">
          <button type="button" class="bg-btn${isAll ? ' active' : ''}" data-bg-row="all">${escapeHtml(t('buildGuideAllRows'))}</button>
          <button type="button" class="bg-btn" data-bg-row="prev" aria-label="${escapeHtml(prevRowLabel)}">▲</button>
          <span>${escapeHtml(rowLabel)}</span>
          <button type="button" class="bg-btn" data-bg-row="next" aria-label="${escapeHtml(nextRowLabel)}">▼</button>
        </div>`;
      }
      bar.innerHTML = `
        <div class="build-guide-steps">
          <span class="build-guide-title">${escapeHtml(stepLabels[step])}</span>
        </div>
        ${rowControls}
        <div class="build-guide-nav">
          <button type="button" class="bg-btn" data-bg-step="prev" ${step <= 1 ? 'disabled' : ''}>${escapeHtml(t('buildGuidePrev'))}</button>
          <button type="button" class="bg-btn" data-bg-step="next" ${step >= maxStep ? 'disabled' : ''}>${escapeHtml(t('buildGuideNext'))}</button>
          <button type="button" class="bg-btn" data-bg-step="close">✕ ${escapeHtml(t('buildGuideClose'))}</button>
        </div>
      `;
      bar.querySelector('[data-bg-step="prev"]')?.addEventListener('click', () => setBuildGuideStep(step - 1));
      bar.querySelector('[data-bg-step="next"]')?.addEventListener('click', () => setBuildGuideStep(step + 1));
      bar.querySelector('[data-bg-step="close"]')?.addEventListener('click', () => setBuildGuideStep(0));
      bar.querySelector('[data-bg-row="all"]')?.addEventListener('click', () => {
        appState.buildGuideRow = null;
        renderBuildGuideBar();
        renderCurrentBoard();
      });
      bar.querySelector('[data-bg-row="prev"]')?.addEventListener('click', () => {
        appState.buildGuideRow = appState.buildGuideRow === null ? rows.length - 1 : Math.max(0, appState.buildGuideRow - 1);
        renderBuildGuideBar();
        renderCurrentBoard();
      });
      bar.querySelector('[data-bg-row="next"]')?.addEventListener('click', () => {
        appState.buildGuideRow = appState.buildGuideRow === null ? 0 : Math.min(rows.length - 1, appState.buildGuideRow + 1);
        renderBuildGuideBar();
        renderCurrentBoard();
      });
    }

    let wakeLockSentinel = null;
    async function requestScreenWakeLock() {
      if (typeof navigator === 'undefined' || !navigator.wakeLock || typeof navigator.wakeLock.request !== 'function') {
        return false;
      }
      try {
        wakeLockSentinel = await navigator.wakeLock.request('screen');
        wakeLockSentinel.addEventListener?.('release', () => {
          if (!appState.wakeLockActive) wakeLockSentinel = null;
        });
        return true;
      } catch (_) {
        return false;
      }
    }

    async function toggleWakeLock() {
      const btn = typeof document !== 'undefined' ? document.getElementById('btnWakeLock') : null;
      if (appState.wakeLockActive) {
        appState.wakeLockActive = false;
        try { await wakeLockSentinel?.release(); } catch (_) {}
        wakeLockSentinel = null;
        if (btn) btn.classList.remove('active');
        showToast(t('toastWakeLockOff'), 'info', 2200);
        return;
      }
      const ok = await requestScreenWakeLock();
      if (!ok) {
        showToast(t('toastWakeLockUnsupported'), 'warn', 3600);
        return;
      }
      appState.wakeLockActive = true;
      if (btn) {
        btn.classList.add('active');
        btn.setAttribute('aria-pressed', 'true');
      }
      showToast(t('toastWakeLockOn'), 'ok', 2800);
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
        const errMsg = e.message || (appState.lang === 'en' ? 'Could not generate a valid board.' : 'No se pudo generar un tablero válido.');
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
      board.fairness = computeBoardFairness(board);
      appState.currentBoard = board;
      appState.buildGuideRow = null;
      appState.highlightedNumber = null;
      const seedInputEl = document.getElementById('seedInput');
      if (seedInputEl) seedInputEl.value = shareSeed;

      renderCurrentBoard();
      renderBoardStats(board);
      renderLegend(board);
      renderDiceStrip(board);
      renderBuildGuideBar();
      if (!skipHistory) recordRecentMap(board);
      return true;
    }

    function renderLegend(board) {
      const template = board ? board.template : BOARD_TEMPLATES[currentTemplateId()];
      const items = [
        ['wood', tTerrain('wood')],
        ['brick', tTerrain('brick')],
        ['sheep', tTerrain('sheep')],
        ['wheat', tTerrain('wheat')],
        ['ore', tTerrain('ore')]
      ];
      if (templateHasResource(template, 'desert') || (board && board.hexes.some(h => board.resourceAssignment[h.id] === 'desert'))) items.push(['desert', tTerrain('desert')]);
      if (templateHasResource(template, 'gold') || (board && board.hexes.some(h => board.resourceAssignment[h.id] === 'gold'))) items.push(['gold', t('legendGold')]);
      if (templateHasResource(template, 'castle') || (board && board.hexes.some(h => board.resourceAssignment[h.id] === 'castle'))) items.push(['castle', tTerrain('castle')]);
      if (templateHasResource(template, 'lake') || (board && board.hexes.some(h => board.resourceAssignment[h.id] === 'lake' || board.resourceAssignment[h.id] === 'lake2'))) items.push(['lake', tTerrain('lake')]);
      if (templateHasResource(template, 'swamp') || (board && board.hexes.some(h => board.resourceAssignment[h.id] === 'swamp'))) items.push(['swamp', tTerrain('swamp')]);
      if (templateHasResource(template, 'oasis') || (board && board.hexes.some(h => board.resourceAssignment[h.id] === 'oasis'))) items.push(['oasis', tTerrain('oasis')]);
      if (templateHasResource(template, 'quarry') || (board && board.hexes.some(h => board.resourceAssignment[h.id] === 'quarry'))) items.push(['quarry', tTerrain('quarry')]);
      if (templateHasResource(template, 'glassworks') || (board && board.hexes.some(h => board.resourceAssignment[h.id] === 'glassworks'))) items.push(['glassworks', tTerrain('glassworks')]);
      if (template.family === 'oceania' || template.fogCells || templateHasResource(template, 'fog') || (board && board.hexes.some(h => board.resourceAssignment[h.id] === 'fog'))) items.push(['fog', tTerrain('fog')]);
      if (board && board.hexes.some(h => board.resourceAssignment[h.id] === 'fogParrot')) items.push(['fogParrot', t('legendFogParrot')]);
      if (board && board.hexes.some(h => board.resourceAssignment[h.id] === 'fogGoose')) items.push(['fogGoose', t('legendFogGoose')]);
      if (board && board.hexes.some(h => board.resourceAssignment[h.id] === 'council')) items.push(['council', `🏛️ ${tTerrain('council')}`]);
      if (template.proceduralIslands || template.islands || template.waterInPool || template.proceduralFixedSizeIslands || template.officialArcLayout || template.gridMap || template.gridVariants) items.push(['water', tTerrain('water')]);

      let html = items.map(([k, label]) => {
        const pressed = appState.highlightedTerrain === k;
        return `<button type="button" class="legend-item${appState.highlightedTerrain && !pressed ? ' dimmed' : ''}" data-terrain="${k}" aria-pressed="${pressed ? 'true' : 'false'}"><span class="legend-swatch" style="background:${HEX_FILL_HEX[k]}"></span>${escapeHtml(label)}</button>`;
      }).join('');
      if (template && template.explorersPirates) {
        html += `<div class="legend-item">${t('legendEpCoast')}</div>`;
      } else {
        const p31 = appState.highlightedTerrain === 'port-generic';
        const p21 = appState.highlightedTerrain === 'port-specific';
        html += `<button type="button" class="legend-item${appState.highlightedTerrain && !p31 ? ' dimmed' : ''}" data-terrain="port-generic" aria-pressed="${p31 ? 'true' : 'false'}">⚓ ${t('legendPort31')}</button><button type="button" class="legend-item${appState.highlightedTerrain && !p21 ? ' dimmed' : ''}" data-terrain="port-specific" aria-pressed="${p21 ? 'true' : 'false'}">🎯 ${t('legendPort21')}</button>`;
      }
      if (board && board.fisheries && board.fisheries.length > 0) {
        const pf = appState.highlightedTerrain === 'fishery';
        html += `<button type="button" class="legend-item${appState.highlightedTerrain && !pf ? ' dimmed' : ''}" data-terrain="fishery" aria-pressed="${pf ? 'true' : 'false'}">🐟 ${t('legendFishery')}</button>`;
      }
      if (template && Array.isArray(template.rivers) && template.rivers.length > 0) {
        html += `<div class="legend-item">${t('legendRiverBridge')}</div>`;
      }
      if (template && Array.isArray(template.clothVillages) && template.clothVillages.length > 0) {
        html += `<div class="legend-item">${t('legendClothVillage')}</div>`;
      }
      if (template && Array.isArray(template.tribalRewards) && template.tribalRewards.length > 0) {
        html += `<div class="legend-item">${t('legendTribalReward')}</div>`;
      }
      if (template && Array.isArray(template.pirateFortresses) && template.pirateFortresses.length > 0) {
        html += `<div class="legend-item">${t('legendPirateFortress')}</div>`;
      }
      if (template && Array.isArray(template.wonderMarkers) && template.wonderMarkers.length > 0) {
        html += `<div class="legend-item">${t('legendWonderSite')}</div>`;
      }
      if (board && board.opts && board.opts.citiesAndKnights) {
        if (!(template && (template.ckNoBarbarianTrack || template.family === 'ataquebarbaros'))) {
          html += `<div class="legend-item">${t('legendCkBarbarians')}</div>`;
        }
        html += `<div class="legend-item">${t('legendCkMerchant')}</div>`;
      }

      const legendEl = document.getElementById('legend');
      legendEl.innerHTML = html;

      legendEl.querySelectorAll('[data-terrain]').forEach(item => {
        item.addEventListener('click', () => {
          const terrain = item.dataset.terrain;
          if (appState.highlightedTerrain === terrain) {
            appState.highlightedTerrain = null;
            legendEl.querySelectorAll('[data-terrain]').forEach(i => {
              i.classList.remove('dimmed');
              i.setAttribute('aria-pressed', 'false');
            });
          } else {
            appState.highlightedTerrain = terrain;
            legendEl.querySelectorAll('[data-terrain]').forEach(i => {
              const isMatch = i.dataset.terrain === terrain;
              i.classList.toggle('dimmed', !isMatch);
              i.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
            });
          }
          if (!applyBoardHighlights()) renderCurrentBoard();
        });
      });
    }

    function renderDiceStrip(board) {
      if (typeof document === 'undefined') return;
      const el = document.getElementById('diceStrip');
      if (!el) return;
      if (!board) { el.style.display = 'none'; el.innerHTML = ''; return; }
      const present = new Set();
      (board.numberAssignment || []).forEach(n => {
        if (n !== null && n !== undefined) {
          parseTokenNumbers(n).forEach(v => { if (v >= 2 && v <= 12 && v !== 7) present.add(v); });
        }
      });
      (board.fisheries || []).forEach(f => {
        if (typeof f.num === 'number' && f.num >= 2 && f.num <= 12) present.add(f.num);
      });
      if (present.size === 0) { el.style.display = 'none'; el.innerHTML = ''; return; }
      el.style.display = 'flex';
      const nums = [2, 3, 4, 5, 6, 8, 9, 10, 11, 12].filter(v => present.has(v));
      const active = appState.highlightedNumber;
      el.setAttribute('aria-label', t('diceStripLabel').replace(/[:🎲\s]+$/g, '').trim());
      el.innerHTML = `<span class="dice-strip-label">${escapeHtml(t('diceStripLabel'))}</span>`
        + nums.map(v => {
          const isRed = v === 6 || v === 8;
          const pressed = active === v;
          return `<button type="button" class="dice-chip${isRed ? ' is-red' : ''}" data-dice-num="${v}" aria-pressed="${pressed ? 'true' : 'false'}">${v}</button>`;
        }).join('')
        + (active !== null ? `<button type="button" class="dice-chip" data-dice-clear="1">${escapeHtml(t('diceStripClear'))}</button>` : '');

      el.querySelectorAll('[data-dice-num]').forEach(btn => {
        btn.addEventListener('click', () => {
          const val = parseInt(btn.dataset.diceNum, 10);
          appState.highlightedNumber = appState.highlightedNumber === val ? null : val;
          renderDiceStrip(board);
          if (!applyBoardHighlights()) renderCurrentBoard();
        });
      });
      el.querySelector('[data-dice-clear]')?.addEventListener('click', () => {
        appState.highlightedNumber = null;
        renderDiceStrip(board);
        if (!applyBoardHighlights()) renderCurrentBoard();
      });
    }

    function applyTemplateAndOpts(templateId, opts) {
      const famIdx = FAMILIES.findIndex(f => Object.values(f.variants).includes(templateId));
      if (famIdx === -1) return false;
      const fam = FAMILIES[famIdx];
      const useCk = Boolean(opts && opts.citiesAndKnights && isCkCompatibleFamily(fam.id));
      if (useCk) {
        appState.currentExpansion = 'ciudades';
        appState.currentCkSubGroup = fam.expansion;
      } else {
        appState.currentExpansion = fam.expansion;
      }
      if (fam.tbGroup) appState.currentNavTbGroup = fam.tbGroup;
      if (fam.tbSubGroup) appState.currentTbSubGroup = fam.tbSubGroup;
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
          showToast(t('toastUnknownTpl', { id: decoded.templateId }), 'warn', 6000);
        }
      }
      const ok = doGenerate(decoded.baseSeed);
      const v = parseSeedVersion(decoded.baseSeed);
      if (v && v !== GENERATOR_VERSION) {
        showToast(t('toastOldSeedVer', { v, cur: GENERATOR_VERSION }), 'warn', 8000);
      } else if (ok && decoded.isShareCode && !fromUrl) {
        showToast(t('toastSeedLoaded'), 'ok', 3000);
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
      appState.currentBoard.fairness = computeBoardFairness(appState.currentBoard);
      clearEditHistory();
      renderCurrentBoard();
      renderBoardStats(appState.currentBoard);
      renderLegend(appState.currentBoard);
      if (snap.v !== GENERATOR_VERSION) {
        showToast(`🗺️ Terrenos y números restaurados exactamente${title} (versión ${snap.v || '?'} → ${GENERATOR_VERSION}; puertos o caladeros podrían variar).`, 'warn', 8000);
      } else {
        showToast(t('toastExactRestored', { title }), 'ok');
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

    function applyMetadataOnlyOptsChange() {
      saveGeneratorPrefs();
      const board = appState.currentBoard;
      if (!board) {
        updateSidebarSummaries();
        return;
      }
      const nextOpts = getOpts();
      board.opts = { ...(board.opts || {}), ...nextOpts };
      const tplId = board.templateId || currentTemplateId();
      const baseSeed = board.seed || extractBaseSeed(board.shareSeed || '');
      const shareSeed = encodeShareSeed(baseSeed, tplId, board.opts);
      board.shareSeed = shareSeed;
      const seedInputEl = document.getElementById('seedInput');
      if (seedInputEl) seedInputEl.value = shareSeed;
      renderBoardStats(board);
    }

    function registerMatchFromCurrentBoard({ onSwitchStatsSub = null, preselectedPlayerIds = null } = {}) {
      const seed = document.getElementById('seedInput')?.value.trim() || appState.currentBoard?.seed || '';
      const tplId = currentTemplateId();
      const tpl = BOARD_TEMPLATES[tplId];

      setActiveTopTab('stats');

      appState.pendingBoardSnapshot = makeBoardSnapshot(appState.currentBoard, seed);
      appState.pendingTabletopPlayers = Array.isArray(preselectedPlayerIds) && preselectedPlayerIds.length > 0
        ? [...preselectedPlayerIds]
        : null;
      appState.editingGameId = null;
      if (onSwitchStatsSub) onSwitchStatsSub('newgame');

      if (seed) {
        const seedEl = document.getElementById('ngSeed');
        if (seedEl) seedEl.value = seed;
      }

      const boardOpts = appState.currentBoard?.opts || {};
      const expEl = document.getElementById('ngExpansion');
      const boardEl = document.getElementById('ngBoard');
      let preferredExp = 'Catán Estándar';
      if (tpl?.explorersPirates) {
        preferredExp = 'Exploradores y Piratas';
      } else if (tpl?.seafarersTb) {
        preferredExp = 'Navegantes + Mercaderes y Bárbaros';
      } else if (tpl?.seafarers && !boardOpts.citiesAndKnights && boardOpts.fishermenMode && boardOpts.fishermenMode !== 'none') {
        preferredExp = 'Navegantes + Mercaderes y Bárbaros';
      } else if (boardOpts.citiesAndKnights) {
        const isTbScenario = ['pescadores', 'rios', 'caravanas', 'ataquebarbaros', 'mercaderes'].includes(tpl?.family);
        const hasTbVariantOnClassic = !tpl?.seafarers && !tpl?.explorersPirates
          && (boardOpts.catanForTwo || (boardOpts.fishermenMode && boardOpts.fishermenMode !== 'none'));
        preferredExp = tpl?.seafarers
          ? 'Ciudades y Caballeros + Navegantes'
          : ((isTbScenario || hasTbVariantOnClassic) ? 'Ciudades y Caballeros + Mercaderes y Bárbaros' : 'Ciudades y Caballeros');
      } else if (tpl?.seafarers) {
        preferredExp = 'Navegantes';
      } else if (tpl?.tbCombo || ['pescadores', 'rios', 'caravanas', 'ataquebarbaros', 'mercaderes'].includes(tpl?.family)) {
        preferredExp = 'Mercaderes y Bárbaros';
      }
      if (expEl && [...expEl.options].some(o => o.value === preferredExp)) {
        expEl.value = preferredExp;
        expEl.dispatchEvent(new Event('change'));
      }
      if (boardEl && tplId && [...boardEl.options].some(o => o.value === tplId)) {
        boardEl.value = tplId;
        boardEl.dispatchEvent(new Event('change'));
      }
      const syncCb = (id, val) => {
        const el = document.getElementById(id);
        if (el && val !== undefined) {
          el.checked = !!val;
          el.dispatchEvent(new Event('change'));
        }
      };
      syncCb('ngOptEntreAmigos', boardOpts.entreAmigos);
      syncCb('ngOptPortCaptain', boardOpts.harbormaster);
      syncCb('ngOptBotaVieja', boardOpts.fishermenMode && boardOpts.fishermenMode !== 'none');
      syncCb('ngOptEventCards', boardOpts.eventCards);
      syncCb('ngOptCatanForTwo', boardOpts.catanForTwo);
      syncCb('ngOptHelpers', boardOpts.helpersOfCatan);

      const vpInput = document.getElementById('ngTargetVp');
      if (vpInput) {
        vpInput._userCustomized = false;
        vpInput.value = getEffectiveTargetVp(
          tplId,
          expEl ? expEl.value : 'Catán Estándar',
          !!boardOpts.entreAmigos,
          !!boardOpts.harbormaster,
          !!(boardOpts.fishermenMode && boardOpts.fishermenMode !== 'none')
        );
        const badge = document.getElementById('targetVpBadge');
        if (badge) badge.textContent = t('officialVpBadge', { vp: vpInput.value });
      }
    }

    let _mapgenListenersInitialized = false;

    function initMapgenListeners({ onSwitchStatsSub } = {}) {
      if (_mapgenListenersInitialized) return;
      _mapgenListenersInitialized = true;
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
            showToast(t('toastSeedCopiedEdited'), 'warn', 5500);
          } else {
            showToast(t('toastSeedCopied'), 'ok', 2800);
          }
        } catch (err) {
          showToast(t('toastCopySeedFallback', { seed }), 'warn', 4000);
        }
      });

      document.getElementById('btnCopyLink')?.addEventListener('click', async () => {
        const seed = document.getElementById('seedInput')?.value.trim() || appState.currentBoard?.shareSeed || appState.currentBoard?.seed || '';
        if (!seed) return;
        const baseHref = (window.location && window.location.href ? window.location.href.split('#')[0] : '');
        const shareUrl = `${baseHref}#seed=${encodeURIComponent(seed)}`;
        const isTouchDevice = typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
        if (isTouchDevice && typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
          try {
            await navigator.share({
              title: t('appTitle'),
              text: `${tTemplateLabel(appState.currentBoard?.template)} · ${seed}`,
              url: shareUrl
            });
            return;
          } catch (shareErr) {
            if (shareErr && shareErr.name === 'AbortError') return;
          }
        }
        try {
          await copyTextToClipboard(shareUrl);
          if (appState.currentBoard && appState.currentBoard.isEdited) {
            showToast(t('toastLinkCopiedEdited'), 'warn', 5500);
          } else {
            showToast(t('toastLinkCopied'), 'ok', 2800);
          }
        } catch (err) {
          showToast(t('toastCopyLinkFallback', { seed }), 'warn', 4000);
        }
      });

      document.getElementById('btnShowQr')?.addEventListener('click', () => {
        const seed = document.getElementById('seedInput')?.value.trim() || appState.currentBoard?.shareSeed || appState.currentBoard?.seed || '';
        if (!seed) return;
        const isHttp = typeof window !== 'undefined' && window.location && /^https?:$/i.test(window.location.protocol);
        const payload = isHttp
          ? `${window.location.href.split('#')[0]}#seed=${encodeURIComponent(seed)}`
          : seed;
        openQrModal(payload, seed);
      });

      document.getElementById('btnTabletopTools')?.addEventListener('click', () => {
        openTabletopModal();
      });

      document.getElementById('btnClearRecentMaps')?.addEventListener('click', () => {
        clearRecentMaps();
        showToast(t('toastRecentCleared'), 'info', 2200);
      });

      document.getElementById('btnRotateBoard')?.addEventListener('click', () => {
        const deg = rotateBoard(60);
        showToast(t('toastRotated', { deg }), 'info', 1800);
      });

      document.getElementById('btnBuildGuide')?.addEventListener('click', (e) => {
        const nextStep = appState.buildGuideStep > 0 ? 0 : 1;
        setBuildGuideStep(nextStep);
        e.currentTarget.setAttribute('aria-pressed', nextStep > 0 ? 'true' : 'false');
      });

      syncShortcutsToggleUI();
      document.getElementById('btnToggleShortcuts')?.addEventListener('click', () => {
        appState.shortcutsEnabled = appState.shortcutsEnabled === false;
        syncShortcutsToggleUI();
        saveKey('catan_shortcuts_enabled', appState.shortcutsEnabled, { silent: true });
        schedulePrefsSync();
        showToast(t(appState.shortcutsEnabled ? 'toastShortcutsOn' : 'toastShortcutsOff'), 'info', 2200);
      });

      // Navegación por flechas/Home/End en barra de pestañas principales (patrón WAI-ARIA Tabs)
      document.getElementById('topTabs')?.addEventListener('keydown', (e) => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
        const tabs = [...document.querySelectorAll('#topTabs button[role="tab"]')];
        const idx = tabs.indexOf(document.activeElement);
        if (idx === -1) return;
        e.preventDefault();
        let nextIdx = idx;
        if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') nextIdx = 0;
        else if (e.key === 'End') nextIdx = tabs.length - 1;
        tabs[nextIdx].focus();
        tabs[nextIdx].click();
      });

      document.getElementById('btnWakeLock')?.addEventListener('click', () => {
        toggleWakeLock();
      });
      if (typeof document !== 'undefined') {
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible' && appState.wakeLockActive) {
            requestScreenWakeLock();
          }
        });
      }

      document.getElementById('btnToggleDarkTheme')?.addEventListener('click', () => {
        applyDarkTheme(!appState.darkTheme, { persist: true, silent: false });
      });

      document.getElementById('btnToggleHighContrast')?.addEventListener('click', () => {
        applyHighContrast(!appState.highContrast, { persist: true, silent: false });
        const activeSubBtn = document.querySelector('#statsSubnav button.active');
        if (activeSubBtn && activeSubBtn.dataset.sub && onSwitchStatsSub) {
          onSwitchStatsSub(activeSubBtn.dataset.sub);
        }
      });

      // Atajos de teclado del generador y capas (G, H, P, R, C, E, +, -, 0)
      window.addEventListener('keydown', (e) => {
        if (appState.shortcutsEnabled === false) return;
        if (e.repeat) return;
        const mapgenView = document.getElementById('view-mapgen');
        if (mapgenView && mapgenView.style.display === 'none') return;
        if (e.ctrlKey || e.metaKey || e.altKey) return;

        const editModal = document.getElementById('editModal');
        if (editModal && editModal.style.display === 'block') return;
        const qrOverlay = document.getElementById('qrModalOverlay');
        if (qrOverlay && qrOverlay.style.display && qrOverlay.style.display !== 'none') return;
        const ttOverlay = document.getElementById('tabletopModalOverlay');
        if (ttOverlay && ttOverlay.style.display && ttOverlay.style.display !== 'none') return;

        const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : '';
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || !!(e.target && e.target.isContentEditable)) return;

        const k = e.key ? e.key.toLowerCase() : '';
        if (k === 'g') {
          e.preventDefault();
          if ((appState.currentBoard && appState.currentBoard.isEdited) || appState.editUndoStack.length > 0) {
            if (typeof confirm === 'function' && !confirm(t('confirmDiscardEdits'))) return;
          }
          triggerRandomGenerate();
        } else if (k === 'h') {
          e.preventDefault();
          document.getElementById('btnToggleHeatmap')?.click();
        } else if (k === 'p') {
          e.preventDefault();
          document.getElementById('btnTogglePips')?.click();
        } else if (k === 'r') {
          e.preventDefault();
          document.getElementById('btnRotateBoard')?.click();
        } else if (k === 'c') {
          e.preventDefault();
          document.getElementById('btnToggleHighContrast')?.click();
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
        const standaloneSvg = buildStandaloneBoardSvg(svgEl) || new XMLSerializer().serializeToString(svgEl);
        const vbMatch = standaloneSvg.match(/viewBox="([^"]+)"/);
        let cw = 1600, ch = 1200;
        if (vbMatch) {
          const parts = vbMatch[1].trim().split(/\s+/).map(Number);
          if (parts.length === 4 && parts[2] > 0 && parts[3] > 0) {
            const maxSide = 1800;
            const scale = maxSide / Math.max(parts[2], parts[3]);
            cw = Math.max(320, Math.round(parts[2] * scale));
            ch = Math.max(320, Math.round(parts[3] * scale));
          }
        }
        const svgBlob = new Blob([standaloneSvg], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(svgBlob);
        const img = new Image();
        img.onerror = function () {
          URL.revokeObjectURL(url);
          showToast(t('toastPngExportErr'), 'error', 4000);
        };
        img.onload = function () {
          try {
            const canvas = document.createElement('canvas');
            canvas.width = cw; canvas.height = ch;
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = '#0d3542'; ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            canvas.toBlob(function (blob) {
              if (!blob) {
                showToast(t('toastPngBlobErr'), 'error', 4000);
                return;
              }
              const pngUrl = URL.createObjectURL(blob);
              const link = document.createElement('a');
              link.download = `mapa-catan-${appState.currentBoard?.seed || 'custom'}.png`;
              link.href = pngUrl;
              link.click();
              setTimeout(() => URL.revokeObjectURL(pngUrl), 1500);
            });
          } finally {
            URL.revokeObjectURL(url);
          }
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
        showToast(t('toastSvgDownloaded'), 'ok', 2200);
      });

      document.getElementById('btnPrintBoard')?.addEventListener('click', () => {
        if (typeof window.print === 'function') window.print();
      });

      document.getElementById('btnRegisterFromSeed')?.addEventListener('click', () => {
        registerMatchFromCurrentBoard({ onSwitchStatsSub });
      });

      Object.keys(OPT_CHECKBOXES).forEach(id => {
        document.getElementById(id)?.addEventListener('change', () => {
          if (METADATA_ONLY_OPT_IDS.has(id)) {
            applyMetadataOnlyOptsChange();
            return;
          }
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

    function getScenarioScoringContext(boardId, expansion) {
      const tpl = boardId ? BOARD_TEMPLATES[boardId] : null;
      const isCyC = (expansion === 'Ciudades y Caballeros' || expansion === 'Ciudades y Caballeros + Navegantes' || expansion === 'Ciudades y Caballeros + Mercaderes y Bárbaros');
      const isNav = (expansion === 'Navegantes' || expansion === 'Ciudades y Caballeros + Navegantes' || expansion === 'Navegantes + Mercaderes y Bárbaros');
      const isEP = (expansion === 'Exploradores y Piratas');
      const isOceania = (boardId === 'oceania3' || boardId === 'oceania4' || boardId === 'oceania6' || tpl?.family === 'oceania' || tpl?.baseSeafarersFamily === 'oceania');
      const isPiratas = Boolean(tpl && (tpl.family === 'piratas' || tpl.baseSeafarersFamily === 'piratas'));
      const isTelas = Boolean(tpl && tpl.family === 'telas');
      const isAtaqueBarbaros = Boolean(tpl && (
        tpl.family === 'ataquebarbaros' ||
        tpl.tbScenario === 'ataquebarbaros' ||
        (tpl.tbCombo && tpl.family.includes('barbaros'))
      ));
      const isMercaderes = Boolean(tpl && (
        tpl.family === 'mercaderes' ||
        tpl.tbScenario === 'mercaderes' ||
        (tpl.tbCombo && tpl.family.includes('mercaderes'))
      ));
      const hasRiversPenalty = Boolean(tpl && (
        tpl.family === 'rios' ||
        tpl.family === 'tb_rios_caravanas' ||
        tpl.tbScenario === 'rios'
      ));
      const hasSpecialScenarioVp = Boolean(
        expansion === 'Personalizado' ||
        (tpl && (
          tpl.seafarersTb ||
          tpl.tbCombo ||
          ['telas', 'pueblo', 'rios', 'caravanas', 'ataquebarbaros', 'mercaderes'].includes(tpl.family)
        ))
      );
      const allowNegativeExtraVp = Boolean(expansion === 'Personalizado' || hasRiversPenalty);
      const startsWithCity = Boolean(isCyC || isEP || isAtaqueBarbaros || isMercaderes);
      const defaultSettlements = startsWithCity ? 1 : (isTelas ? 3 : 2);
      const defaultCities = startsWithCity ? 1 : 0;
      const noCampeador = Boolean(isCyC && (tpl?.ckNoBarbarianTrack || isAtaqueBarbaros));
      const noLongestRoad = Boolean(isEP || tpl?.noLongestRoad || isMercaderes || isTelas || isPiratas);
      const noLargestArmy = Boolean(isCyC || isEP || tpl?.noLargestArmy || isAtaqueBarbaros || isPiratas);
      const epMissionCount = isEP ? (tpl && Array.isArray(tpl.missions) ? tpl.missions.length : 3) : 0;
      return {
        tpl, isCyC, isNav, isEP, isOceania,
        hasSpecialScenarioVp, allowNegativeExtraVp,
        startsWithCity, defaultSettlements, defaultCities,
        noCampeador, noLongestRoad, noLargestArmy,
        epMissionCount,
        maxEpMissionVp: epMissionCount * 3,
        maxEpMissionBonuses: epMissionCount
      };
    }

    function renderPlayersView() {
      const el = document.getElementById('sub-players');
      const editPlayer = appState.editingPlayerId ? appState.players.find(p => p.id === appState.editingPlayerId) : null;
      if (appState.editingPlayerId && !editPlayer) appState.editingPlayerId = null;

      const editBanner = editPlayer ? `
        <div class="edit-banner">
          <span class="edit-banner-title">${escapeHtml(t('editingPlayer'))}</span>
          <button type="button" id="btnCancelEditPlayer" class="edit-banner-cancel">${escapeHtml(t('btnCancel'))}</button>
        </div>` : '';

      el.innerHTML = `
    <div class="panel panel-narrow">
      ${editBanner}
      <div class="section-title">${escapeHtml(editPlayer ? t('editPlayerTitle') : t('addPlayerTitle'))}</div>
      <div class="form-row"><input type="text" id="newPlayerName" aria-label="${escapeHtml(t('playerNamePlaceholder'))}" placeholder="${escapeHtml(t('playerNamePlaceholder'))}" maxlength="40"></div>
      <div class="section-title section-title-compact" id="habitualColorLabel">${escapeHtml(t('habitualColorLabel'))}</div>
      <div class="color-picker mb-14" id="colorPicker" role="radiogroup" aria-labelledby="habitualColorLabel"></div>
      <button class="btn btn-primary" id="btnAddPlayer">${escapeHtml(editPlayer ? t('btnSaveChanges') : t('btnAddPlayer'))}</button>
      <div class="inline-message" id="playerFormMsg" role="alert" aria-live="assertive"></div>
    </div>
    <div class="list-cards" id="playersList"></div>`;

      const input = document.getElementById('newPlayerName');
      if (editPlayer) input.value = editPlayer.name;

      let selectedColor = editPlayer ? (editPlayer.color ? sanitizeColor(editPlayer.color) : '') : PLAYER_COLORS[0];
      const colorPicker = document.getElementById('colorPicker');
      colorPicker.innerHTML = CATAN_PIECE_COLORS.map(c => {
        const isSel = c.hex === selectedColor;
        return `<button type="button" role="radio" aria-checked="${isSel ? 'true' : 'false'}" tabindex="${isSel ? '0' : '-1'}" class="color-dot ${isSel ? 'selected' : ''}" data-color="${c.hex}" aria-label="${escapeHtml(tColor(c))}" title="${escapeHtml(tColor(c))}" style="background:${c.hex}"></button>`;
      }).join('') + `<button type="button" role="radio" aria-checked="${!selectedColor ? 'true' : 'false'}" tabindex="${!selectedColor ? '0' : '-1'}" class="color-none-btn${!selectedColor ? ' selected' : ''}" data-color="" title="${escapeHtml(t('noHabitualColorOpt'))}">∅ ${escapeHtml(t('noHabitualColorShort'))}</button>`;

      const colorOpts = [...colorPicker.querySelectorAll('[data-color]')];
      const updatePickerSelection = (colVal, { focusEl = false } = {}) => {
        selectedColor = colVal;
        colorOpts.forEach(elOpt => {
          const isSel = elOpt.dataset.color === selectedColor;
          elOpt.classList.toggle('selected', isSel);
          elOpt.setAttribute('aria-checked', isSel ? 'true' : 'false');
          elOpt.setAttribute('tabindex', isSel ? '0' : '-1');
          if (isSel && focusEl) elOpt.focus();
        });
      };
      colorOpts.forEach((optEl, idx) => {
        optEl.addEventListener('click', () => updatePickerSelection(optEl.dataset.color || ''));
        optEl.addEventListener('keydown', (e) => {
          if (!['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
          e.preventDefault();
          let nextIdx = idx;
          if (e.key === 'ArrowRight' || e.key === 'ArrowDown') nextIdx = (idx + 1) % colorOpts.length;
          else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') nextIdx = (idx - 1 + colorOpts.length) % colorOpts.length;
          else if (e.key === 'Home') nextIdx = 0;
          else if (e.key === 'End') nextIdx = colorOpts.length - 1;
          updatePickerSelection(colorOpts[nextIdx].dataset.color || '', { focusEl: true });
        });
      });

      if (editPlayer) {
        document.getElementById('btnCancelEditPlayer')?.addEventListener('click', () => {
          appState.editingPlayerId = null;
          renderPlayersView();
        });
      }

      const savePlayerBtn = document.getElementById('btnAddPlayer');
      const handleSavePlayer = async () => {
        const name = input.value.trim();
        if (!name) return;
        clearInlineMessage('playerFormMsg');
        const dup = appState.players.find(p => p.name.toLowerCase() === name.toLowerCase() && p.id !== appState.editingPlayerId);
        if (dup) {
          showInlineMessage('playerFormMsg', t('dupPlayerNameMsg', { name }));
          return;
        }
        const nextPlayers = appState.players.map(p => ({ ...p }));
        if (appState.editingPlayerId) {
          const idx = nextPlayers.findIndex(p => p.id === appState.editingPlayerId);
          if (idx !== -1) {
            nextPlayers[idx].name = name;
            nextPlayers[idx].color = selectedColor;
          }
        } else {
          nextPlayers.push({ id: uid(), name, color: selectedColor });
        }
        if (savePlayerBtn) savePlayerBtn.disabled = true;
        const ok = await saveKey('catan_players', nextPlayers);
        if (savePlayerBtn) savePlayerBtn.disabled = false;
        if (!ok) return;
        appState.players = nextPlayers;
        appState.editingPlayerId = null;
        renderPlayersView();
      };
      savePlayerBtn.addEventListener('click', handleSavePlayer);
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); handleSavePlayer(); }
      });

      const listEl = document.getElementById('playersList');
      if (appState.players.length === 0) { listEl.innerHTML = `<div class="empty-state">${escapeHtml(t('noPlayersYet'))}</div>`; return; }
      const playerSummaryMap = computeAllPlayerStatsMap(appState.games);
      listEl.innerHTML = appState.players.map(p => {
        const s = playerSummaryMap.get(p.id) || { gamesPlayed: 0, wins: 0 };
        const dotHtml = p.color
          ? `<span class="color-dot" style="background:${sanitizeColor(p.color)}"></span>`
          : `<span class="color-dot piece-color-dot--empty" title="${escapeHtml(t('noHabitualColorOpt'))}"></span>`;
        const subTxt = s.gamesPlayed > 0
          ? t('playerCardSummary', { g: s.gamesPlayed, w: s.wins })
          : t('playerCardNoGames');
        return `
    <div class="list-card">
      ${dotHtml}
      <div class="flex-1">
        <div class="list-card-name">${escapeHtml(p.name)}</div>
        <div class="list-card-sub">${escapeHtml(subTxt)}</div>
      </div>
      <div class="inline-actions">
        <button class="btn-icon btn-icon-sm" data-edit-player="${escapeHtml(p.id)}" title="${escapeHtml(t('editPlayerTitle'))}">✏️</button>
        <button class="btn-icon" data-del-player="${escapeHtml(p.id)}" title="${escapeHtml(t('btnDelete'))}">✕</button>
      </div>
    </div>`;
      }).join('');

      listEl.querySelectorAll('[data-edit-player]').forEach(btn => {
        btn.addEventListener('click', () => {
          appState.editingPlayerId = btn.dataset.editPlayer;
          renderPlayersView();
        });
      });

      listEl.querySelectorAll('[data-del-player]').forEach(btn => {
        const s = playerSummaryMap.get(btn.dataset.delPlayer);
        const confirmTxt = (s && s.gamesPlayed > 0) ? t('confirmDeletePlayerWithGames', { n: s.gamesPlayed }) : null;
        wireConfirmDelete(btn, async () => {
          const delId = btn.dataset.delPlayer;
          const nextPlayers = appState.players.filter(p => p.id !== delId);
          let groupsChanged = false;
          const nextGroups = appState.groups.map(g => {
            if (!Array.isArray(g.playerIds) || !g.playerIds.includes(delId)) return g;
            groupsChanged = true;
            return { ...g, playerIds: g.playerIds.filter(id => id !== delId) };
          });
          const ok = groupsChanged
            ? await saveKeysAtomic([['catan_players', nextPlayers], ['catan_groups', nextGroups]])
            : await saveKey('catan_players', nextPlayers);
          if (!ok) return;
          if (appState.editingPlayerId === delId) appState.editingPlayerId = null;
          appState.players = nextPlayers;
          if (groupsChanged) appState.groups = nextGroups;
          renderPlayersView();
        }, confirmTxt);
      });
    }

    function renderGroupsView() {
      const el = document.getElementById('sub-groups');
      const editGroup = appState.editingGroupId ? appState.groups.find(g => g.id === appState.editingGroupId) : null;
      if (appState.editingGroupId && !editGroup) appState.editingGroupId = null;

      const editBanner = editGroup ? `
        <div class="edit-banner">
          <span class="edit-banner-title">${escapeHtml(t('editingGroup'))}</span>
          <button type="button" id="btnCancelEditGroup" class="edit-banner-cancel">${escapeHtml(t('btnCancel'))}</button>
        </div>` : '';

      const memberOptions = appState.players.length === 0
        ? `<div class="empty-state">${escapeHtml(t('addPlayersFirst'))}</div>`
        : appState.players.map(p => {
          const checked = editGroup ? editGroup.playerIds.includes(p.id) : false;
          return `<label class="checkbox-row"><input type="checkbox" value="${escapeHtml(p.id)}" ${checked ? 'checked' : ''}><span class="color-dot" style="background:${sanitizeColor(p.color)}"></span>${escapeHtml(p.name)}</label>`;
        }).join('');

      el.innerHTML = `
    <div class="panel panel-narrow">
      ${editBanner}
      <div class="section-title">${escapeHtml(editGroup ? t('editGroupTitle') : t('createGroupTitle'))}</div>
      <input type="text" id="newGroupName" class="mb-12" aria-label="${escapeHtml(t('groupNamePlaceholder'))}" placeholder="${escapeHtml(t('groupNamePlaceholder'))}" maxlength="60" value="${editGroup ? escapeHtml(editGroup.name) : ''}">
      <div class="section-title section-title-compact">${escapeHtml(t('membersLabel'))}</div>
      <div id="groupMembersPicker" class="checkbox-list">${memberOptions}</div>
      <button class="btn btn-primary mt-10" id="btnAddGroup">${escapeHtml(editGroup ? t('btnSaveChanges') : t('btnCreateGroup'))}</button>
      <div class="inline-message" id="groupFormMsg"></div>
    </div>
    <div class="list-cards" id="groupsList"></div>`;

      if (editGroup) {
        document.getElementById('btnCancelEditGroup')?.addEventListener('click', () => {
          appState.editingGroupId = null;
          renderGroupsView();
        });
      }

      const handleSaveGroup = async () => {
        const name = document.getElementById('newGroupName').value.trim();
        const checked = [...document.querySelectorAll('#groupMembersPicker input:checked')].map(cb => cb.value);
        if (!name || checked.length === 0) { showInlineMessage('groupFormMsg', t('groupValidationMsg')); return; }
        clearInlineMessage('groupFormMsg');
        const saveGroupBtn = document.getElementById('btnAddGroup');
        const nextGroups = appState.groups.map(g => ({ ...g }));
        if (appState.editingGroupId) {
          const idx = nextGroups.findIndex(g => g.id === appState.editingGroupId);
          if (idx !== -1) {
            nextGroups[idx].name = name;
            nextGroups[idx].playerIds = checked;
          }
        } else {
          nextGroups.push({ id: uid(), name, playerIds: checked });
        }
        if (saveGroupBtn) saveGroupBtn.disabled = true;
        const ok = await saveKey('catan_groups', nextGroups);
        if (saveGroupBtn) saveGroupBtn.disabled = false;
        if (!ok) return;
        appState.groups = nextGroups;
        appState.editingGroupId = null;
        renderGroupsView();
      };
      document.getElementById('btnAddGroup').addEventListener('click', handleSaveGroup);
      document.getElementById('newGroupName')?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); handleSaveGroup(); }
      });

      const listEl = document.getElementById('groupsList');
      if (appState.groups.length === 0) { listEl.innerHTML = `<div class="empty-state">${escapeHtml(t('noGroupsYet'))}</div>`; return; }
      listEl.innerHTML = appState.groups.map(g => {
        const names = g.playerIds.map(id => { const p = appState.players.find(pl => pl.id === id); return p ? p.name : t('deletedPlayer'); }).join(', ');
        return `<div class="list-card">
      <div class="flex-1"><div class="list-card-name">${escapeHtml(g.name)}</div><div class="list-card-sub">${escapeHtml(names)}</div></div>
      <div class="inline-actions">
        <button class="btn-icon btn-icon-sm" data-edit-group="${escapeHtml(g.id)}" title="${escapeHtml(t('editGroupTitle'))}">✏️</button>
        <button class="btn-icon" data-del-group="${escapeHtml(g.id)}" title="${escapeHtml(t('btnDelete'))}">✕</button>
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
          const delId = btn.dataset.delGroup;
          const nextGroups = appState.groups.filter(g => g.id !== delId);
          const ok = await saveKey('catan_groups', nextGroups);
          if (!ok) return;
          if (appState.editingGroupId === delId) appState.editingGroupId = null;
          appState.groups = nextGroups;
          renderGroupsView();
        });
      });
    }

    let _captureActiveNewGameDraftFn = null;
    let _statsListenersInitialized = false;

    function readNewGameRowDraft(row, prev = {}) {
      const cur = { ...prev };
      const readNum = (sel, key) => {
        const elIn = row.querySelector(sel);
        if (elIn) cur[key] = parseInt(elIn.value, 10) || 0;
      };
      const readBool = (sel, key) => {
        const elIn = row.querySelector(sel);
        if (elIn) cur[key] = !!elIn.checked;
      };
      const colorSel = row.querySelector('.ng-piececolor');
      if (colorSel) cur.pieceColor = colorSel.value || '';
      readNum('.ng-settlements', 'settlements');
      readNum('.ng-cities', 'cities');
      readNum('.ng-extravp', 'extraVp');
      readNum('.ng-missionvp', 'missionVp');
      readNum('.ng-missionbonuses', 'missionBonuses');
      readNum('.ng-metropolis', 'metropolis');
      readNum('.ng-campeador', 'campeador');
      readNum('.ng-entreamigos', 'entreAmigos');
      readNum('.ng-foreign-islands', 'foreignIslands');
      readNum('.ng-knights', 'knights');
      readNum('.ng-monopolies', 'monopolies');
      readNum('.ng-inventions', 'inventions');
      readNum('.ng-roadcards', 'roadCards');
      readNum('.ng-vpdev', 'vpDev');
      readBool('.ng-botavieja', 'botaVieja');
      readBool('.ng-merchant', 'merchant');
      readBool('.ng-imprenta', 'imprenta');
      readBool('.ng-constitucion', 'constitucion');
      readBool('.ng-longestroad', 'longestRoad');
      readBool('.ng-largestarmy', 'largestArmy');
      readBool('.ng-portcaptain', 'portCaptain');
      readBool('.ng-winner', 'winner');
      return cur;
    }

    function validateNewGameEntries(entries, saveSc) {
      for (const entry of entries) {
        if (entry.settlements > 5 || entry.settlements < 0) {
          return t('errMaxSettlements', { name: entry.name });
        }
        const totalCityPieces = entry.cities + (saveSc.isCyC ? entry.metropolis : 0);
        if (entry.cities < 0 || entry.metropolis < 0 || totalCityPieces > 4) {
          return t('errMaxCities', { name: entry.name });
        }
      }
      if (saveSc.isCyC && entries.reduce((acc, e) => acc + (e.metropolis || 0), 0) > 3) {
        return t('errMaxMetropolisTotal');
      }
      if (!saveSc.isCyC && !saveSc.isEP && entries.reduce((acc, e) => acc + (e.vpDev || 0), 0) > 5) {
        return t('errMaxVpDevTotal');
      }
      if (saveSc.isEP && saveSc.epMissionCount > 0 && entries.reduce((acc, e) => acc + (e.missionBonuses || 0), 0) > saveSc.epMissionCount) {
        return t('errMaxMissionBonusesTotal', { max: saveSc.epMissionCount });
      }
      return null;
    }

    function captureNewGameDraft() {
      if (typeof _captureActiveNewGameDraftFn === 'function') {
        appState.newGameDraft = _captureActiveNewGameDraftFn();
      }
      return appState.newGameDraft;
    }

    function startEditGame(id) {
      appState.newGameDraft = null;
      appState.editingGameId = id;
      switchStatsSub('newgame');
    }

    function renderNewGameView() {
      let recalcPoints = () => {};
      let syncPieceColorUi = () => {};
      let manualWinnerId = null;
      let noWinnerConfirmed = false;
      const draftByPlayerId = {};
      _captureActiveNewGameDraftFn = null;
      const el = document.getElementById('sub-newgame');
      if (appState.players.length === 0) {
        el.innerHTML = `<div class="empty-state">${escapeHtml(t('addPlayerBeforeGame'))}<div class="empty-state-cta"><button type="button" class="btn btn-primary" data-jump-sub="players">${escapeHtml(t('ctaGoPlayers'))}</button></div></div>`;
        el.querySelector('[data-jump-sub="players"]')?.addEventListener('click', () => switchStatsSub('players'));
        return;
      }

      const editGame = appState.editingGameId ? appState.games.find(g => g.id === appState.editingGameId) : null;
      if (appState.editingGameId && !editGame) appState.editingGameId = null;
      const rematch = (!editGame && appState.pendingRematch) ? appState.pendingRematch : null;
      if (rematch) appState.pendingRematch = null;
      const restoredDraft = (!rematch && !appState.pendingTabletopPlayers && appState.newGameDraft
        && (appState.newGameDraft.editingGameId || null) === (appState.editingGameId || null))
        ? appState.newGameDraft
        : null;
      appState.newGameDraft = null;
      if (restoredDraft?.rows) {
        Object.entries(restoredDraft.rows).forEach(([pid, rowData]) => {
          draftByPlayerId[pid] = { ...rowData };
        });
      }
      if (restoredDraft && restoredDraft.manualWinnerId !== undefined) {
        manualWinnerId = restoredDraft.manualWinnerId;
      } else if (editGame) {
        const existingWinner = (editGame.entries || []).find(e => e.winner);
        if (existingWinner) manualWinnerId = existingWinner.playerId;
      }

      const ALL_EXPANSIONS = [
        'Catán Estándar',
        'Ciudades y Caballeros',
        'Navegantes',
        'Ciudades y Caballeros + Navegantes',
        'Mercaderes y Bárbaros',
        'Ciudades y Caballeros + Mercaderes y Bárbaros',
        'Navegantes + Mercaderes y Bárbaros',
        'Exploradores y Piratas',
        'Personalizado'
      ];

      function getAvailableExpansions(boardId) {
        const allExps = [
          'Catán Estándar',
          'Ciudades y Caballeros',
          'Navegantes',
          'Ciudades y Caballeros + Navegantes',
          'Mercaderes y Bárbaros',
          'Ciudades y Caballeros + Mercaderes y Bárbaros',
          'Navegantes + Mercaderes y Bárbaros',
          'Exploradores y Piratas',
          'Personalizado'
        ];
        if (!boardId) return allExps;
        const tpl = BOARD_TEMPLATES[boardId];
        const fam = FAMILIES.find(f => f.id === tpl?.family);
        const isEP = tpl?.explorersPirates || fam?.expansion === 'exploradores';
        const isSeafarersTb = tpl?.seafarersTb || (fam?.expansion === 'navegantes' && fam?.tbGroup && fam.tbGroup !== 'base');
        const isSeafarers = tpl?.seafarers || fam?.expansion === 'navegantes';
        const isBarbaros = fam?.expansion === 'barbaros';
        const isClasico = fam?.expansion === 'clasico' || boardId === 'base' || boardId === 'extension56';

        if (isEP) {
          return [
            'Exploradores y Piratas',
            'Personalizado'
          ];
        } else if (isSeafarersTb) {
          return [
            'Navegantes + Mercaderes y Bárbaros',
            'Personalizado'
          ];
        } else if (isSeafarers) {
          return [
            'Navegantes',
            'Ciudades y Caballeros + Navegantes',
            'Navegantes + Mercaderes y Bárbaros',
            'Personalizado'
          ];
        } else if (tpl?.tbCombo) {
          return ['Mercaderes y Bárbaros', 'Personalizado'];
        } else if (isBarbaros) {
          return ['Mercaderes y Bárbaros', 'Ciudades y Caballeros + Mercaderes y Bárbaros', 'Catán Estándar', 'Personalizado'];
        } else if (isClasico) {
          return [
            'Catán Estándar',
            'Ciudades y Caballeros',
            'Mercaderes y Bárbaros',
            'Ciudades y Caballeros + Mercaderes y Bárbaros',
            'Personalizado'
          ];
        }
        return allExps;
      }

      function isBoardCompatibleWithExpansion(boardId, expansion) {
        if (!expansion || expansion === 'Personalizado') return true;
        const tpl = BOARD_TEMPLATES[boardId];
        if (!tpl) return false;
        const fam = FAMILIES.find(f => f.id === tpl.family);
        const isClasico = fam?.expansion === 'clasico' || boardId === 'base' || boardId === 'extension56';
        if (expansion === 'Catán Estándar') return isClasico;
        return getAvailableExpansions(boardId).includes(expansion);
      }

      function buildBoardOptionsHtml(expansion) {
        const groupsHtml = EXPANSIONS.map(exp => {
          const expLabel = tExpansionTab(exp).label;
          const fams = FAMILIES.filter(f => f.expansion === exp.id);
          const tplIds = [];
          fams.forEach(f => Object.values(f.variants || {}).forEach(id => {
            if (BOARD_TEMPLATES[id] && !tplIds.includes(id) && isBoardCompatibleWithExpansion(id, expansion)) {
              tplIds.push(id);
            }
          }));
          if (!tplIds.length) return '';
          const opts = tplIds.map(id => `<option value="${id}">${escapeHtml(tTemplateLabel(BOARD_TEMPLATES[id]))}</option>`).join('');
          return `<optgroup label="${escapeHtml(expLabel)}">${opts}</optgroup>`;
        }).join('');
        return `<option value="">${escapeHtml(t('unspecifiedOpt'))}</option>${groupsHtml}`;
      }

      function syncBoardOptionsForExpansion(expansion, preferredBoardId) {
        const boardSelect = document.getElementById('ngBoard');
        if (!boardSelect) return;
        const curBoard = preferredBoardId !== undefined ? preferredBoardId : boardSelect.value;
        boardSelect.innerHTML = buildBoardOptionsHtml(expansion);
        if (curBoard && isBoardCompatibleWithExpansion(curBoard, expansion)) {
          boardSelect.value = curBoard;
        } else {
          boardSelect.value = '';
        }
      }

      function syncExpansionOptions(boardId, preferredValue) {
        const expSelect = document.getElementById('ngExpansion');
        if (!expSelect) return;
        const available = getAvailableExpansions(boardId);
        const currentVal = preferredValue !== undefined ? preferredValue : expSelect.value;
        const list = ALL_EXPANSIONS.slice();
        if (currentVal && !list.includes(currentVal) && EXPANSION_RULES[currentVal]) {
          list.push(currentVal);
        }
        expSelect.innerHTML = list.map(e => `<option value="${e}">${escapeHtml(tExpansion(e))}</option>`).join('');
        if (currentVal && (!boardId || available.includes(currentVal) || currentVal === 'Personalizado')) {
          expSelect.value = currentVal;
        } else {
          expSelect.value = available[0] || 'Catán Estándar';
        }
        syncBoardOptionsForExpansion(expSelect.value, boardId);
      }

      const initialBoardId = restoredDraft?.boardId ?? editGame?.boardId ?? rematch?.boardId ?? '';
      const initialExpansion = restoredDraft?.expansion || editGame?.expansion || rematch?.expansion || (initialBoardId ? getAvailableExpansions(initialBoardId)[0] : 'Catán Estándar');
      const expansionOptions = ALL_EXPANSIONS.map(e => `<option value="${e}">${escapeHtml(tExpansion(e))}</option>`).join('');
      const boardOptions = buildBoardOptionsHtml(initialExpansion);
      const groupOptions = appState.groups.map(g => `<option value="${escapeHtml(g.id)}">${escapeHtml(g.name)}</option>`).join('');
      const quickColorOpts = `<option value="">${escapeHtml(t('noHabitualColorOpt'))}</option>` + CATAN_PIECE_COLORS.map(c =>
        `<option value="${c.hex}">${escapeHtml(tColor(c))}</option>`
      ).join('');

      const editBanner = editGame ? `
        <div class="edit-banner edit-banner--game">
          <span class="edit-banner-title">${escapeHtml(t('editingGameBanner', { date: editGame.date || t('noDate') }))}</span>
          <button type="button" id="btnCancelEdit" class="edit-banner-cancel">${escapeHtml(t('btnCancelEdit'))}</button>
        </div>` : (rematch ? `
        <div class="edit-banner">
          <span class="edit-banner-title">${escapeHtml(t('rematchBanner'))}</span>
        </div>` : '');

      el.innerHTML = `
    <div class="panel panel-wide">
      ${editBanner}
      <div class="section-title">${escapeHtml(t('gameDataTitle'))}</div>
      <div class="form-grid-2">
        <div><label for="ngDate">${escapeHtml(t('dateLabel'))}</label><input type="date" id="ngDate"></div>
        <div><label for="ngExpansion">${escapeHtml(t('expansionRulesLabel'))}</label><select id="ngExpansion">${expansionOptions}</select></div>
      </div>
      <div class="form-grid-2 mt-12">
        <div><label for="ngBoard">${escapeHtml(t('boardUsedLabel'))}</label><select id="ngBoard">${boardOptions}</select></div>
        <div><label for="ngSeed">${escapeHtml(t('seedOptionalLabel'))}</label><input type="text" id="ngSeed" placeholder="CATAN-61-XXXX"></div>
      </div>
      <div class="form-grid-2 mt-12">
        <div><label for="ngGroup">${escapeHtml(t('groupOptionalLabel'))}</label><select id="ngGroup"><option value="">${escapeHtml(t('chooseManualOpt'))}</option>${groupOptions}</select></div>
        <div>
          <label class="label-row" for="ngTargetVp">
            <span>${escapeHtml(t('targetVpLabel'))}</span>
            <span id="targetVpBadge" class="vp-inline-badge"></span>
          </label>
          <div class="num-stepper num-stepper--wide">
            <button type="button" class="num-step-btn" data-step-delta="-1" aria-label="${escapeHtml(t('stepDecAria'))}" title="${escapeHtml(t('stepDecAria'))}">▼</button>
            <input type="number" id="ngTargetVp" inputmode="numeric" min="5" max="30" value="10">
            <button type="button" class="num-step-btn" data-step-delta="1" aria-label="${escapeHtml(t('stepIncAria'))}" title="${escapeHtml(t('stepIncAria'))}">▲</button>
          </div>
        </div>
      </div>

      <div class="section-title section-title-row mt-16">
        <span>${escapeHtml(t('playersInGameTitle'))}</span>
        <button type="button" class="quick-add-toggle" id="btnToggleQuickPlayer">${escapeHtml(t('btnQuickAddPlayer'))}</button>
      </div>
      <div class="quick-player-bar" id="quickPlayerBar" style="display:none">
        <input type="text" id="quickPlayerName" aria-label="${escapeHtml(t('playerNamePlaceholder'))}" placeholder="${escapeHtml(t('playerNamePlaceholder'))}" maxlength="40">
        <select id="quickPlayerColor" aria-label="${escapeHtml(t('habitualColorLabel'))}">${quickColorOpts}</select>
        <button type="button" class="btn-small-primary" id="btnSaveQuickPlayer">${escapeHtml(t('btnAddShort'))}</button>
        <button type="button" class="btn-icon" id="btnCancelQuickPlayer" title="${escapeHtml(t('btnCancel'))}">✕</button>
      </div>
      <div id="ngPlayerPicker" class="checkbox-list"></div>

      <div class="section-title mt-16" id="ngRulesTitle">${escapeHtml(t('rulesVariantsTitle'))}</div>
      <div class="checkbox-list rules-grid-2" id="ngRulesList">
        <label class="checkbox-row" id="ngOptPortCaptainRow"><input type="checkbox" id="ngOptPortCaptain">${escapeHtml(t('ngOptPortCaptain'))}</label>
        <label class="checkbox-row" id="ngOptEntreAmigosRow"><input type="checkbox" id="ngOptEntreAmigos">${escapeHtml(t('ngOptEntreAmigos'))}</label>
        <label class="checkbox-row" id="ngOptBotaViejaRow"><input type="checkbox" id="ngOptBotaVieja">${escapeHtml(t('ngOptBotaVieja'))}</label>
        <label class="checkbox-row" id="ngOptEventCardsRow"><input type="checkbox" id="ngOptEventCards">${escapeHtml(t('ngOptEventCards'))}</label>
        <label class="checkbox-row" id="ngOptCatanForTwoRow"><input type="checkbox" id="ngOptCatanForTwo">${escapeHtml(t('ngOptCatanForTwo'))}</label>
        <label class="checkbox-row" id="ngOptHelpersRow"><input type="checkbox" id="ngOptHelpers">${escapeHtml(t('ngOptHelpers'))}</label>
      </div>

      ${!editGame ? `<details class="ng-dice-details ng-timer-details mt-12" id="ngTimerDetails"${getTabletopTimerSnapshot().running ? ' open' : ''}>
        <summary>
          <span>${escapeHtml(t('ngTimerSectionTitle'))}</span>
          <span class="summary-right"><span class="summary-meta" id="ngTimerSummaryMeta"></span><span>▾</span></span>
        </summary>
        <div id="ngTimerHost" class="mt-6"></div>
      </details>` : ''}
      <div class="section-title section-title-row mt-16">
        <span>${escapeHtml(t('statsByPlayerTitle'))}</span>
        <div class="seg seg-compact" id="ngCaptureModeSeg" role="group" aria-label="${escapeHtml(t('captureModeAria'))}">
          <button type="button" data-qmode="quick" class="${appState.newGameQuickMode ? 'active' : ''}">${escapeHtml(t('captureQuick'))}</button>
          <button type="button" data-qmode="full" class="${!appState.newGameQuickMode ? 'active' : ''}">${escapeHtml(t('captureDetailed'))}</button>
        </div>
      </div>
      <div id="ngStatsTable"></div>
      <details class="ng-dice-details" id="ngDiceDetails">
        <summary>
          <span>${escapeHtml(t('ngDiceSectionTitle'))}</span>
          <span class="summary-right"><span class="summary-meta" id="ngDiceSummaryMeta"></span><span>▾</span></span>
        </summary>
        <div id="ngDiceAttachWrap" class="ng-dice-attach-wrap" style="display:none">
          <label class="checkbox-row"><input type="checkbox" id="ngAttachDiceSession" checked> <span id="ngAttachDiceLabel"></span></label>
        </div>
        <div id="ngDiceWidgetHost" class="mt-6"></div>
      </details>
      <div class="form-actions">
        <button class="btn btn-primary btn-save-game" id="btnSaveGame">${escapeHtml(editGame ? t('btnUpdateGame') : t('btnSaveGame'))}</button>
      </div>
      <div class="inline-message" id="newGameMsg"></div>
    </div>`;

      document.getElementById('ngDate').value = restoredDraft?.date || editGame?.date || new Date().toISOString().slice(0, 10);
      syncExpansionOptions(initialBoardId, restoredDraft?.expansion || editGame?.expansion || rematch?.expansion);
      if (restoredDraft?.groupId !== undefined) {
        document.getElementById('ngGroup').value = restoredDraft.groupId;
      } else if (editGame?.groupId || rematch?.groupId) {
        document.getElementById('ngGroup').value = editGame?.groupId || rematch?.groupId;
      }
      if (restoredDraft?.seed !== undefined) {
        document.getElementById('ngSeed').value = restoredDraft.seed;
      } else if (editGame?.seed) {
        document.getElementById('ngSeed').value = editGame.seed;
      }
      if (restoredDraft?.opts) {
        const o = restoredDraft.opts;
        document.getElementById('ngOptPortCaptain').checked = !!o.portCaptain;
        document.getElementById('ngOptEntreAmigos').checked = !!o.entreAmigos;
        document.getElementById('ngOptBotaVieja').checked = !!o.botaVieja;
        if (document.getElementById('ngOptEventCards')) document.getElementById('ngOptEventCards').checked = !!o.eventCards;
        if (document.getElementById('ngOptCatanForTwo')) document.getElementById('ngOptCatanForTwo').checked = !!o.catanForTwo;
        if (document.getElementById('ngOptHelpers')) document.getElementById('ngOptHelpers').checked = !!o.helpersOfCatan;
      } else if (editGame) {
        const hasPC = !!editGame.portCaptain || editGame.entries.some(e => e.portCaptain);
        document.getElementById('ngOptPortCaptain').checked = hasPC;
        const hasEA = !!editGame.entreAmigos || editGame.entries.some(e => e.entreAmigos);
        document.getElementById('ngOptEntreAmigos').checked = hasEA;
        const hasBV = !!editGame.botaVieja || editGame.entries.some(e => e.botaVieja);
        document.getElementById('ngOptBotaVieja').checked = hasBV;
        if (document.getElementById('ngOptEventCards')) document.getElementById('ngOptEventCards').checked = !!editGame.eventCards;
        if (document.getElementById('ngOptCatanForTwo')) document.getElementById('ngOptCatanForTwo').checked = !!editGame.catanForTwo;
        if (document.getElementById('ngOptHelpers')) document.getElementById('ngOptHelpers').checked = !!editGame.helpersOfCatan;
      } else if (rematch) {
        document.getElementById('ngOptPortCaptain').checked = !!rematch.portCaptain;
        document.getElementById('ngOptEntreAmigos').checked = !!rematch.entreAmigos;
        document.getElementById('ngOptBotaVieja').checked = !!rematch.botaVieja;
        if (document.getElementById('ngOptEventCards')) document.getElementById('ngOptEventCards').checked = !!rematch.eventCards;
        if (document.getElementById('ngOptCatanForTwo')) document.getElementById('ngOptCatanForTwo').checked = !!rematch.catanForTwo;
        if (document.getElementById('ngOptHelpers')) document.getElementById('ngOptHelpers').checked = !!rematch.helpersOfCatan;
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
        const defVp = getEffectiveTargetVp(boardId, exp, useEA, usePC, useBV);
        if (force || !vpInput._userCustomized) {
          vpInput.value = defVp;
        }
        if (badge) {
          const isCyC = exp && exp.includes('Ciudades');
          const isEn = getLang() === 'en';
          const extras = [];
          if (isCyC) {
            const tplForVp = boardId ? BOARD_TEMPLATES[boardId] : null;
            const baseWithoutCk = tplForVp?.targetVp || 10;
            const ckBaseVp = getEffectiveTargetVp(boardId, exp, false, false);
            const ckDelta = ckBaseVp - baseWithoutCk;
            extras.push(ckDelta > 0 ? (isEn ? `C&K +${ckDelta}` : `CyC +${ckDelta}`) : (isEn ? 'C&K' : 'CyC'));
          }
          if (useEA) extras.push(isEn ? 'Frenemies +1' : 'Entre amigos +1');
          if (usePC) extras.push(isEn ? 'Harbormaster +1' : 'Capitán +1');
          if (useBV) extras.push(t('summaryFishermen'));
          badge.textContent = extras.length
            ? t('officialVpBadgeExtras', { vp: defVp, extras: extras.join(', ') })
            : t('officialVpBadge', { vp: defVp });
        }
        recalcPoints();
      }

      const vpInput = document.getElementById('ngTargetVp');
      if (restoredDraft?.targetVp && vpInput) {
        vpInput.value = restoredDraft.targetVp;
        vpInput._userCustomized = !!restoredDraft.targetVpCustomized;
      } else if (editGame?.targetVp && vpInput) {
        vpInput.value = editGame.targetVp;
        vpInput._userCustomized = true;
      }
      updateTargetVp(false);

      // Inicializar sección opcional de registro de tiradas con el mismo widget visual del Asistente de Mesa
      const liveDiceSnap = !editGame ? getTabletopDiceSessionSnapshot() : null;
      const initialDiceLog = editGame?.diceLog || liveDiceSnap || null;
      let ngDiceMode = initialDiceLog?.mode || 'manual';
      let ngDiceCkEvents = initialDiceLog?.ckEvents ? { ...initialDiceLog.ckEvents } : null;
      const diceDetailsEl = document.getElementById('ngDiceDetails');
      const attachWrapEl = document.getElementById('ngDiceAttachWrap');
      const attachCbEl = document.getElementById('ngAttachDiceSession');
      const attachLblEl = document.getElementById('ngAttachDiceLabel');
      if (liveDiceSnap && attachWrapEl && attachCbEl && attachLblEl) {
        attachWrapEl.style.display = 'block';
        attachCbEl.checked = true;
        attachLblEl.textContent = t('ngAttachDiceSession', { n: liveDiceSnap.total });
      }
      if (initialDiceLog && initialDiceLog.total > 0 && diceDetailsEl) {
        diceDetailsEl.open = true;
      }
      const syncNgDiceSummary = (totOverride = null) => {
        const total = typeof totOverride === 'number' ? totOverride : (ngDiceWidget ? ngDiceWidget.getTotal() : 0);
        const attached = !attachCbEl || !attachWrapEl || attachWrapEl.style.display === 'none' || attachCbEl.checked;
        const metaEl = document.getElementById('ngDiceSummaryMeta');
        if (metaEl) metaEl.textContent = (attached && total > 0) ? t('ttTotalRolls', { n: total }) : '';
      };
      const ngDiceWidget = mountDiceEditorWidget(document.getElementById('ngDiceWidgetHost'), {
        initialCounts: initialDiceLog?.counts || null,
        onChange: (_counts, total) => {
          if (total > 0 && attachCbEl && attachWrapEl && attachWrapEl.style.display !== 'none') {
            attachCbEl.checked = true;
          }
          if (total === 0) ngDiceCkEvents = null;
          syncNgDiceSummary(total);
        }
      });
      syncNgDiceSummary();
      attachCbEl?.addEventListener('change', () => syncNgDiceSummary());

      if (editGame) {
        document.getElementById('btnCancelEdit')?.addEventListener('click', () => {
          appState.editingGameId = null;
          renderNewGameView();
        });
      }

      const pickerEl = document.getElementById('ngPlayerPicker');
      function renderPicker(selectedIds) {
        pickerEl.innerHTML = appState.players.map(p => `<label class="checkbox-row"><input type="checkbox" value="${escapeHtml(p.id)}" ${selectedIds.includes(p.id) ? 'checked' : ''}><span class="color-dot" style="background:${sanitizeColor(p.color)}"></span>${escapeHtml(p.name)}</label>`).join('');
        pickerEl.querySelectorAll('input').forEach(cb => cb.addEventListener('change', () => {
          syncNewGameRulesVisibility();
          renderStatsTable();
        }));
      }

      function syncNewGameRulesVisibility({ autoFishermen = false } = {}) {
        const boardId = document.getElementById('ngBoard')?.value || '';
        const exp = document.getElementById('ngExpansion')?.value || '';
        const tpl = boardId ? BOARD_TEMPLATES[boardId] : null;
        const isEP = (exp === 'Exploradores y Piratas') || !!(tpl && tpl.explorersPirates);
        const is56p = (tpl && tpl.playerCount === '6') || getSelectedIds().length >= 5;
        const rulesMap = [
          ['ngOptPortCaptainRow', 'ngOptPortCaptain', !isEP],
          ['ngOptBotaViejaRow', 'ngOptBotaVieja', !isEP],
          ['ngOptEventCardsRow', 'ngOptEventCards', !isEP],
          ['ngOptCatanForTwoRow', 'ngOptCatanForTwo', !isEP && !is56p]
        ];
        rulesMap.forEach(([rowId, cbId, show]) => {
          const row = document.getElementById(rowId);
          const cb = document.getElementById(cbId);
          if (row) row.style.display = show ? '' : 'none';
          if (cb && !show && cb.checked) cb.checked = false;
        });
        if (autoFishermen && tpl && tpl.autoFishermen && !editGame) {
          const bvCb = document.getElementById('ngOptBotaVieja');
          if (bvCb) bvCb.checked = true;
        }
      }

      function getSelectedIds() { return [...pickerEl.querySelectorAll('input:checked')].map(cb => cb.value); }

      const tabletopPlayers = appState.pendingTabletopPlayers;
      appState.pendingTabletopPlayers = null;
      const initialSelectedIds = restoredDraft?.selectedPlayerIds
        ? restoredDraft.selectedPlayerIds.filter(id => appState.players.some(p => p.id === id))
        : (editGame
          ? editGame.entries.map(e => e.playerId)
          : (rematch
            ? (rematch.playerIds || []).filter(id => appState.players.some(p => p.id === id))
            : (Array.isArray(tabletopPlayers) ? tabletopPlayers.filter(id => appState.players.some(p => p.id === id)) : [])));
      renderPicker(initialSelectedIds);
      syncNewGameRulesVisibility({ autoFishermen: false });

      const ngTimerWidget = !editGame
        ? mountTurnTimerWidget(document.getElementById('ngTimerHost'), {
          getFallbackPlayers: () => getSelectedIds().map(id => appState.players.find(p => p.id === id)).filter(Boolean)
        })
        : null;

      // Jugador rápido inline sin salir del formulario ni perder el borrador
      const quickBar = document.getElementById('quickPlayerBar');
      const quickNameEl = document.getElementById('quickPlayerName');
      const quickColorEl = document.getElementById('quickPlayerColor');
      document.getElementById('btnToggleQuickPlayer')?.addEventListener('click', () => {
        if (!quickBar) return;
        const open = quickBar.style.display === 'none';
        quickBar.style.display = open ? 'flex' : 'none';
        if (open) quickNameEl?.focus();
      });
      document.getElementById('btnCancelQuickPlayer')?.addEventListener('click', () => {
        if (quickBar) quickBar.style.display = 'none';
        if (quickNameEl) quickNameEl.value = '';
      });
      const submitQuickPlayer = async () => {
        const name = (quickNameEl?.value || '').trim();
        if (!name) return;
        if (appState.players.some(p => p.name.toLowerCase() === name.toLowerCase())) {
          showInlineMessage('newGameMsg', t('dupPlayerNameMsg', { name }));
          return;
        }
        const color = quickColorEl?.value || '';
        const newP = { id: uid(), name, color };
        const nextPlayers = [...appState.players, newP];
        const quickSaveBtn = document.getElementById('btnSaveQuickPlayer');
        if (quickSaveBtn) quickSaveBtn.disabled = true;
        const ok = await saveKey('catan_players', nextPlayers);
        if (quickSaveBtn) quickSaveBtn.disabled = false;
        if (!ok) return;
        appState.players = nextPlayers;
        const nextSelected = [...getSelectedIds(), newP.id];
        renderPicker(nextSelected);
        if (quickNameEl) quickNameEl.value = '';
        if (quickBar) quickBar.style.display = 'none';
        syncNewGameRulesVisibility();
        renderStatsTable();
      };
      document.getElementById('btnSaveQuickPlayer')?.addEventListener('click', submitQuickPlayer);
      quickNameEl?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); submitQuickPlayer(); }
      });

      document.getElementById('ngCaptureModeSeg')?.querySelectorAll('button[data-qmode]').forEach(btn => {
        btn.addEventListener('click', () => {
          appState.newGameQuickMode = btn.dataset.qmode === 'quick';
          document.querySelectorAll('#ngCaptureModeSeg button[data-qmode]').forEach(b => {
            b.classList.toggle('active', b === btn);
          });
          renderStatsTable();
        });
      });

      document.getElementById('ngGroup').addEventListener('change', (e) => {
        const g = appState.groups.find(g => g.id === e.target.value);
        renderPicker(g ? g.playerIds : []);
        syncNewGameRulesVisibility();
        renderStatsTable();
      });

      document.getElementById('ngBoard').addEventListener('change', (e) => {
        const boardId = e.target.value;
        const expSel = document.getElementById('ngExpansion');
        if (boardId && expSel && !isBoardCompatibleWithExpansion(boardId, expSel.value)) {
          syncExpansionOptions(boardId);
        }
        syncNewGameRulesVisibility({ autoFishermen: true });
        updateTargetVp();
        renderStatsTable();
      });

      document.getElementById('ngExpansion').addEventListener('change', (e) => {
        syncBoardOptionsForExpansion(e.target.value);
        syncNewGameRulesVisibility({ autoFishermen: true });
        updateTargetVp();
        renderStatsTable();
      });

      document.getElementById('ngTargetVp').addEventListener('input', (e) => {
        e.target._userCustomized = true;
        recalcPoints();
      });

      document.getElementById('ngOptPortCaptain').addEventListener('change', () => {
        updateTargetVp();
        renderStatsTable();
      });

      document.getElementById('ngOptEntreAmigos').addEventListener('change', () => {
        updateTargetVp();
        renderStatsTable();
      });

      document.getElementById('ngOptBotaVieja')?.addEventListener('change', () => {
        updateTargetVp();
        renderStatsTable();
      });

      function captureCurrentTableDraft() {
        const tableEl = document.getElementById('ngStatsTable');
        if (!tableEl) return;
        tableEl.querySelectorAll('tr[data-player-row]').forEach(row => {
          const pid = row.dataset.playerRow;
          if (!pid) return;
          draftByPlayerId[pid] = readNewGameRowDraft(row, draftByPlayerId[pid] || {});
        });
      }

      _captureActiveNewGameDraftFn = () => {
        const dateEl = document.getElementById('ngDate');
        if (!dateEl) return null;
        captureCurrentTableDraft();
        const rowsCopy = {};
        Object.entries(draftByPlayerId).forEach(([pid, rowData]) => {
          rowsCopy[pid] = { ...rowData };
        });
        const vpEl = document.getElementById('ngTargetVp');
        return {
          editingGameId: appState.editingGameId || null,
          date: dateEl.value,
          expansion: document.getElementById('ngExpansion')?.value || '',
          boardId: document.getElementById('ngBoard')?.value || '',
          seed: document.getElementById('ngSeed')?.value || '',
          groupId: document.getElementById('ngGroup')?.value || '',
          targetVp: vpEl?.value || '',
          targetVpCustomized: !!vpEl?._userCustomized,
          selectedPlayerIds: getSelectedIds(),
          manualWinnerId,
          opts: {
            portCaptain: !!document.getElementById('ngOptPortCaptain')?.checked,
            entreAmigos: !!document.getElementById('ngOptEntreAmigos')?.checked,
            botaVieja: !!document.getElementById('ngOptBotaVieja')?.checked,
            eventCards: !!document.getElementById('ngOptEventCards')?.checked,
            catanForTwo: !!document.getElementById('ngOptCatanForTwo')?.checked,
            helpersOfCatan: !!document.getElementById('ngOptHelpers')?.checked
          },
          rows: rowsCopy
        };
      };

      const tableHostEl = document.getElementById('ngStatsTable');
      if (!el._stepperBound) {
        el._stepperBound = true;
        el.addEventListener('click', (ev) => {
          const stepBtn = ev.target && ev.target.closest ? ev.target.closest('.num-step-btn[data-step-delta]') : null;
          if (!stepBtn) return;
          const stepper = stepBtn.closest('.num-stepper');
          const input = stepper ? stepper.querySelector('input[type="number"]') : null;
          if (!input || input.disabled) return;
          const delta = parseInt(stepBtn.dataset.stepDelta, 10) || 0;
          const min = input.min !== '' ? parseInt(input.min, 10) : -Infinity;
          const max = input.max !== '' ? parseInt(input.max, 10) : Infinity;
          const cur = parseInt(input.value, 10);
          const base = Number.isFinite(cur) ? cur : (Number.isFinite(min) ? min : 0);
          const next = Math.max(min, Math.min(max, base + delta));
          if (String(next) !== String(input.value)) {
            input.value = String(next);
            input.dispatchEvent(new Event('input', { bubbles: true }));
            input.dispatchEvent(new Event('change', { bubbles: true }));
          }
        });
      }
      tableHostEl.addEventListener('focusin', (ev) => {
        if (ev.target && ev.target.tagName === 'INPUT' && ev.target.type === 'number' && typeof ev.target.select === 'function') {
          ev.target.select();
        }
      });
      tableHostEl.addEventListener('change', (ev) => {
        noWinnerConfirmed = false;
        if (ev.target && ev.target.classList) {
          if (ev.target.classList.contains('ng-piececolor')) {
            syncPieceColorUi();
          } else if (ev.target.classList.contains('ng-winner')) {
            const row = ev.target.closest('tr[data-player-row]');
            const pid = row ? row.dataset.playerRow : null;
            if (ev.target.checked) {
              tableHostEl.querySelectorAll('.ng-winner').forEach(other => {
                if (other !== ev.target) other.checked = false;
              });
              manualWinnerId = pid;
            } else if (manualWinnerId === pid) {
              manualWinnerId = null;
            }
          }
        }
        recalcPoints();
      });
      tableHostEl.addEventListener('input', () => {
        noWinnerConfirmed = false;
        recalcPoints();
      });

      let lastStructureDefaults = null;

      function renderStatsTable() {
        captureCurrentTableDraft();
        const ids = getSelectedIds();
        const tableEl = document.getElementById('ngStatsTable');
        if (ngTimerWidget) ngTimerWidget.refreshRoster();
        if (ids.length === 0) { tableEl.innerHTML = `<div class="empty-state">${escapeHtml(t('selectPlayersHint'))}</div>`; return; }

        const exp = document.getElementById('ngExpansion').value;
        const quickMode = !!appState.newGameQuickMode;

        syncNewGameRulesVisibility();

        const boardId = document.getElementById('ngBoard')?.value;
        const sc = getScenarioScoringContext(boardId, exp);
        const {
          tpl, isCyC, isNav, isEP, isOceania,
          hasSpecialScenarioVp, allowNegativeExtraVp,
          defaultSettlements, defaultCities,
          noCampeador, noLongestRoad, noLargestArmy,
          epMissionCount, maxEpMissionVp, maxEpMissionBonuses
        } = sc;
        if (lastStructureDefaults && (lastStructureDefaults.settlements !== defaultSettlements || lastStructureDefaults.cities !== defaultCities)) {
          ids.forEach(pid => {
            const d = draftByPlayerId[pid];
            if (d && d.settlements === lastStructureDefaults.settlements && d.cities === lastStructureDefaults.cities) {
              d.settlements = defaultSettlements;
              d.cities = defaultCities;
            }
          });
        }
        lastStructureDefaults = { settlements: defaultSettlements, cities: defaultCities };
        const foreignIslandVp = getForeignIslandVp(boardId);
        const anyHasExtraVp = ids.some(id => ((draftByPlayerId[id]?.extraVp ?? editGame?.entries?.find(e => e.playerId === id)?.extraVp) || 0) !== 0);
        const anyHasNegExtraVp = ids.some(id => ((draftByPlayerId[id]?.extraVp ?? editGame?.entries?.find(e => e.playerId === id)?.extraVp) || 0) < 0);
        const showExtraVp = Boolean(hasSpecialScenarioVp || anyHasExtraVp);
        const extraVpMin = (allowNegativeExtraVp || anyHasNegExtraVp) ? -2 : 0;
        const extraVpLabel = extraVpMin < 0 ? t('colExtraVp') : t('colExtraVpPos');
        const extraVpTitle = extraVpMin < 0 ? t('colExtraVpTitle') : t('colExtraVpPosTitle');
        const hasEpMissions = Boolean(isEP && epMissionCount > 0);

        const is56p = ids.length >= 5 || (boardId && (boardId.includes('6') || boardId.includes('5') || tpl?.playerCount === '6'));
        const maxKnights = is56p ? 20 : 14;
        const maxMonopolies = is56p ? 3 : 2;
        const maxInventions = is56p ? 3 : 2;
        const maxRoads = is56p ? 3 : 2;
        const maxVpDev = 5;
        const maxDevCards = is56p ? 34 : 25;

        const usePC = !isEP && document.getElementById('ngOptPortCaptain').checked;
        const useEA = document.getElementById('ngOptEntreAmigos').checked;
        const useBV = !isEP && (document.getElementById('ngOptBotaVieja')?.checked || false);

        const usedPreselectedColors = new Set();

        const COLUMNS = [
          { key: 'player', label: t('colPlayer'), type: 'readonly',
            renderTh: () => `<th>${escapeHtml(t('colPlayer'))}</th>`,
            renderTd: (p, id, eData) => `<td><span class="color-dot" style="background:${sanitizeColor(p.color)}"></span>${escapeHtml(p.name)}</td>`
          },
          { key: 'pieceColor', label: t('colColor'), type: 'readonly', title: t('habitualColorLabel'),
            renderTh: (col) => `<th title="${escapeHtml(col.title)}">${col.label}</th>`,
            renderTd: (p, id, eData) => {
              let chosen = '';
              if (eData && eData.pieceColor !== undefined) {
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
              const optsHtml = `<option value="">${escapeHtml(t('noColorOpt'))}</option>` + CATAN_PIECE_COLORS.map(c =>
                `<option value="${c.id}" ${c.id === chosen ? 'selected' : ''}>${escapeHtml(tColor(c))}</option>`
              ).join('');
              return `<td><div class="piece-color-cell"><span class="${dotClass}"${dotStyle}></span><select class="ng-piececolor" aria-label="${escapeHtml(p.name)}">${optsHtml}</select></div></td>`;
            }
          },
          { key: 'settlements', label: t('colSettlements'), type: 'number', def: defaultSettlements, min: 0, max: 5 },
          { key: 'cities', label: (typeof isEP !== 'undefined' && isEP) ? t('colHarborSett') : (isCyC ? t('colCitiesNoMet') : t('colCities')), type: 'number', def: defaultCities, min: 0, max: 4 },
          { key: 'missionVp', label: t('colMissionVp'), type: 'number', def: 0, min: 0, max: typeof maxEpMissionVp !== 'undefined' ? maxEpMissionVp : 9, when: () => typeof hasEpMissions !== 'undefined' ? hasEpMissions : (typeof isEP !== 'undefined' && isEP), inputClass: 'ng-missionvp', inputStyle: 'text-align:center;' },
          { key: 'missionBonuses', label: t('colMissionBonuses'), type: 'number', def: 0, min: 0, max: typeof maxEpMissionBonuses !== 'undefined' ? maxEpMissionBonuses : 3, when: () => typeof hasEpMissions !== 'undefined' ? hasEpMissions : (typeof isEP !== 'undefined' && isEP), inputClass: 'ng-missionbonuses', inputStyle: 'text-align:center;' },
          { key: 'metropolis', label: t('colMetropolis'), type: 'number', def: 0, min: 0, max: 3, when: () => isCyC },
          { key: 'campeador', label: t('colCampeador'), type: 'number', def: 0, min: 0, when: () => isCyC && !(typeof noCampeador !== 'undefined' && noCampeador),
            valueGetter: (eData) => {
              if (!eData || eData.campeador === undefined || eData.campeador === null) return 0;
              return typeof eData.campeador === 'number' ? eData.campeador : (eData.campeador ? 1 : 0);
            }
          },
          { key: 'foreignIslands', label: t('colForeignIslands'), type: 'number', def: 0, min: 0, when: () => isNav && !isOceania && (typeof foreignIslandVp === 'undefined' || foreignIslandVp > 0), inputClass: 'ng-foreign-islands' },
          { key: 'entreAmigos', label: t('colEntreAmigos'), type: 'number', def: 0, min: 0, className: 'col-entreamigos', when: () => useEA, inputClass: 'ng-entreamigos' },
          { key: 'botaVieja', label: t('colBoot'), type: 'checkbox', def: false, className: 'col-botavieja', when: () => useBV, tdStyle: 'text-align:center;', inputClass: 'ng-botavieja' },
          { key: 'merchant', label: t('colMerchants'), type: 'checkbox', def: false, when: () => isCyC, tdStyle: 'text-align:center', inputClass: 'ng-merchant' },
          { key: 'imprenta', label: t('colImprenta'), type: 'checkbox', def: false, when: () => isCyC, tdStyle: 'text-align:center', inputClass: 'ng-imprenta' },
          { key: 'constitucion', label: t('colConstitucion'), type: 'checkbox', def: false, when: () => isCyC, tdStyle: 'text-align:center', inputClass: 'ng-constitucion' },
          { key: 'knights', label: t('colKnights'), type: 'number', def: 0, min: 0, max: maxKnights, when: () => !isCyC && !(typeof isEP !== 'undefined' && isEP), inputClass: 'ng-knights', inputStyle: 'text-align:center;' },
          { key: 'monopolies', label: t('colMonopolies'), type: 'number', def: 0, min: 0, max: maxMonopolies, when: () => !isCyC && !(typeof isEP !== 'undefined' && isEP) && (typeof quickMode === 'undefined' || !quickMode), inputStyle: 'text-align:center;' },
          { key: 'inventions', label: t('colInventions'), type: 'number', def: 0, min: 0, max: maxInventions, when: () => !isCyC && !(typeof isEP !== 'undefined' && isEP) && (typeof quickMode === 'undefined' || !quickMode), inputStyle: 'text-align:center;' },
          { key: 'roadCards', label: t('colRoadCards'), type: 'number', def: 0, min: 0, max: maxRoads, when: () => !isCyC && !(typeof isEP !== 'undefined' && isEP) && (typeof quickMode === 'undefined' || !quickMode), inputClass: 'ng-roadcards', inputStyle: 'text-align:center;' },
          { key: 'vpDev', label: t('colVpDev'), type: 'number', def: 0, min: 0, max: maxVpDev, when: () => !isCyC && !(typeof isEP !== 'undefined' && isEP), inputClass: 'ng-vpdev', inputStyle: 'text-align:center;' },
          { key: 'devCards', label: t('colDevTotal'), type: 'readonly', when: () => !isCyC && !(typeof isEP !== 'undefined' && isEP) && (typeof quickMode === 'undefined' || !quickMode),
            renderTh: (col) => `<th class="cell-center">${col.label}</th>`,
            renderTd: (p, id, eData) => {
              const tot = eData ? ((eData.knights || 0) + (eData.monopolies || 0) + (eData.inventions || 0) + (eData.roadCards || 0) + (eData.vpDev || 0) || (eData.devCards || 0)) : 0;
              return `<td class="cell-center"><span class="ng-devcards-val">${tot}</span><input type="hidden" class="ng-devcards" value="${tot}"></td>`;
            }
          },
          { key: 'longestRoad', label: t('colLongestRoad'), type: 'checkbox', def: false, when: () => !(typeof isEP !== 'undefined' && isEP) && !(typeof noLongestRoad !== 'undefined' && noLongestRoad), inputClass: 'ng-longestroad', tdStyle: 'text-align:center' },
          { key: 'largestArmy', label: t('colLargestArmy'), type: 'checkbox', def: false, when: () => !isCyC && !(typeof isEP !== 'undefined' && isEP) && !(typeof noLargestArmy !== 'undefined' && noLargestArmy), inputClass: 'ng-largestarmy', tdStyle: 'text-align:center' },
          { key: 'portCaptain', label: t('colPortCaptain'), type: 'checkbox', def: false, className: 'col-portcaptain', when: () => usePC, tdStyle: 'text-align:center;', inputClass: 'ng-portcaptain' },
          { key: 'extraVp', label: typeof extraVpLabel !== 'undefined' ? extraVpLabel : t('colExtraVp'), type: 'number', def: 0, min: typeof extraVpMin !== 'undefined' ? extraVpMin : 0, max: 15, title: typeof extraVpTitle !== 'undefined' ? extraVpTitle : t('colExtraVpTitle'), when: () => typeof showExtraVp !== 'undefined' ? showExtraVp : false, inputClass: 'ng-extravp', inputStyle: 'text-align:center;' },
          { key: 'points', label: t('colPoints'), type: 'readonly',
            renderTh: (col) => `<th class="cell-center">${col.label}</th>`,
            renderTd: (p, id, eData) => {
              const pts = eData ? (eData.points || 0) : 0;
              return `<td class="cell-center-bold"><span class="ng-points-badge">${pts}</span><input type="hidden" class="ng-points" value="${pts}"></td>`;
            }
          },
          { key: 'goalPct', label: t('colGoalPctShort'), type: 'readonly',
            renderTh: (col) => `<th class="cell-center">${col.label}</th>`,
            renderTd: () => `<td class="cell-center-bold ng-goal-pct">0%</td>`
          },
          { key: 'winner', label: t('colWinner'), type: 'checkbox', def: false, tdStyle: 'text-align:center' }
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
          const titleAttr = col.title ? ` title="${escapeHtml(col.title)}"` : '';
          return `<th${classAttr}${styleAttr}${titleAttr}>${col.label}</th>`;
        }).join('') + '</tr>';

        const rowsHtml = ids.map(id => {
          const p = appState.players.find(pl => pl.id === id);
          const eData = draftByPlayerId[id] || (editGame ? editGame.entries.find(e => e.playerId === id) : null);
          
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
              const decLbl = escapeHtml(t('stepDecAria'));
              const incLbl = escapeHtml(t('stepIncAria'));
              rowStr += `<td${classAttr}${tdStyle}><span class="num-stepper"><button type="button" class="num-step-btn" data-step-delta="-1" aria-label="${decLbl}" title="${decLbl}">▼</button><input type="number" inputmode="numeric" min="${col.min || 0}"${maxAttr} class="${inputClass}" value="${val}"${titleAttr}${inStyle}><button type="button" class="num-step-btn" data-step-delta="1" aria-label="${incLbl}" title="${incLbl}">▲</button></span></td>`;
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

        const clampInt = (v, min, max) => {
          const n = parseInt(v, 10);
          if (!Number.isFinite(n)) return min;
          return Math.max(min, Math.min(max, n));
        };

        const syncDynamicStructureMaxes = () => {
          const rows = [...tableEl.querySelectorAll('tr[data-player-row]')];
          // Tope global de 3 metrópolis por partida y 4 piezas de ciudad (ciudades + metrópolis) por jugador en CyC
          if (isCyC) {
            const metInputs = rows.map(r => r.querySelector('.ng-metropolis')).filter(Boolean);
            const totalMet = metInputs.reduce((acc, el) => acc + (parseInt(el.value, 10) || 0), 0);
            rows.forEach(r => {
              const cEl = r.querySelector('.ng-cities');
              const mEl = r.querySelector('.ng-metropolis');
              const curM = mEl ? (parseInt(mEl.value, 10) || 0) : 0;
              const otherM = totalMet - curM;
              if (cEl) cEl.max = String(Math.max(0, 4 - curM));
              if (mEl) mEl.max = String(Math.min(3, Math.max(0, 3 - otherM)));
            });
          }
          // Tope global de 5 cartas PV de desarrollo por partida
          if (!isCyC && !isEP) {
            const vpInputs = rows.map(r => r.querySelector('.ng-vpdev')).filter(Boolean);
            const totalVpDev = vpInputs.reduce((acc, el) => acc + (parseInt(el.value, 10) || 0), 0);
            vpInputs.forEach(el => {
              const cur = parseInt(el.value, 10) || 0;
              el.max = String(Math.min(maxVpDev, Math.max(0, maxVpDev - (totalVpDev - cur))));
            });
          }
          // Tope global de bonos de misión en E&P (= número de misiones activas del escenario)
          if (hasEpMissions) {
            const mbInputs = rows.map(r => r.querySelector('.ng-missionbonuses')).filter(Boolean);
            const totalMb = mbInputs.reduce((acc, el) => acc + (parseInt(el.value, 10) || 0), 0);
            mbInputs.forEach(el => {
              const cur = parseInt(el.value, 10) || 0;
              el.max = String(Math.min(maxEpMissionBonuses, Math.max(0, maxEpMissionBonuses - (totalMb - cur))));
            });
          }
        };

        // Clamping estricto de poblados (0..5)
        tableEl.querySelectorAll('.ng-settlements').forEach(input => {
          input.addEventListener('input', (e) => {
            if (e.target.value === '') return;
            const clamped = clampInt(e.target.value, 0, 5);
            if (String(clamped) !== String(e.target.value)) e.target.value = String(clamped);
          });
        });

        // Auto-reduce poblados al aumentar ciudades en TODOS los escenarios (incluido CyC y E&P) + tope físico 4 piezas de ciudad
        tableEl.querySelectorAll('.ng-cities').forEach(input => {
          input._prevVal = clampInt(input.value, 0, 4);
          input.addEventListener('input', (e) => {
            if (e.target.value === '') return;
            const row = e.target.closest('tr');
            const curMet = (isCyC && row) ? (parseInt(row.querySelector('.ng-metropolis')?.value, 10) || 0) : 0;
            const maxAllowedCities = isCyC ? Math.max(0, 4 - curMet) : 4;
            const newCities = clampInt(e.target.value, 0, maxAllowedCities);
            if (String(newCities) !== String(e.target.value)) e.target.value = String(newCities);
            const oldCities = e.target._prevVal !== undefined ? e.target._prevVal : newCities;
            if (newCities > oldCities && row) {
              const diff = newCities - oldCities;
              const settInput = row.querySelector('.ng-settlements');
              if (settInput) {
                const curSett = parseInt(settInput.value, 10) || 0;
                settInput.value = String(Math.max(0, curSett - diff));
              }
            }
            e.target._prevVal = newCities;
            syncDynamicStructureMaxes();
          });
        });

        // En CyC: al subir Metrópolis, respeta tope global 3/partida, promueve ciudad existente si hay (baja cities) y garantiza cities + metropolis <= 4
        if (isCyC) {
          tableEl.querySelectorAll('.ng-metropolis').forEach(input => {
            input._prevVal = clampInt(input.value, 0, 3);
            input.addEventListener('input', (e) => {
              if (e.target.value === '') return;
              const row = e.target.closest('tr');
              const allMet = [...tableEl.querySelectorAll('.ng-metropolis')];
              const otherMet = allMet.reduce((acc, el) => el === e.target ? acc : acc + (parseInt(el.value, 10) || 0), 0);
              const maxForPlayer = Math.min(3, Math.max(0, 3 - otherMet));
              const newMet = clampInt(e.target.value, 0, maxForPlayer);
              if (String(newMet) !== String(e.target.value)) e.target.value = String(newMet);
              const oldMet = e.target._prevVal !== undefined ? e.target._prevVal : newMet;
              const citiesInput = row?.querySelector('.ng-cities');
              if (citiesInput) {
                let curCities = parseInt(citiesInput.value, 10) || 0;
                if (newMet > oldMet && curCities > 0) {
                  curCities = Math.max(0, curCities - (newMet - oldMet));
                }
                if (curCities + newMet > 4) {
                  curCities = Math.max(0, 4 - newMet);
                }
                citiesInput.value = String(curCities);
                citiesInput._prevVal = curCities;
              }
              e.target._prevVal = newMet;
              syncDynamicStructureMaxes();
            });
          });
        }

        // Clamping global en vivo para vpDev (máx. 5 en el mazo) y bonos de misión E&P
        if (!isCyC && !isEP) {
          tableEl.querySelectorAll('.ng-vpdev').forEach(input => {
            input.addEventListener('input', (e) => {
              if (e.target.value === '') return;
              const all = [...tableEl.querySelectorAll('.ng-vpdev')];
              const other = all.reduce((acc, el) => el === e.target ? acc : acc + (parseInt(el.value, 10) || 0), 0);
              const clamped = clampInt(e.target.value, 0, Math.min(maxVpDev, Math.max(0, maxVpDev - other)));
              if (String(clamped) !== String(e.target.value)) e.target.value = String(clamped);
              syncDynamicStructureMaxes();
            });
          });
        }
        if (hasEpMissions) {
          tableEl.querySelectorAll('.ng-missionbonuses').forEach(input => {
            input.addEventListener('input', (e) => {
              if (e.target.value === '') return;
              const all = [...tableEl.querySelectorAll('.ng-missionbonuses')];
              const other = all.reduce((acc, el) => el === e.target ? acc : acc + (parseInt(el.value, 10) || 0), 0);
              const clamped = clampInt(e.target.value, 0, Math.min(maxEpMissionBonuses, Math.max(0, maxEpMissionBonuses - other)));
              if (String(clamped) !== String(e.target.value)) e.target.value = String(clamped);
              syncDynamicStructureMaxes();
            });
          });
          tableEl.querySelectorAll('.ng-missionvp').forEach(input => {
            input.addEventListener('input', (e) => {
              if (e.target.value === '') return;
              const clamped = clampInt(e.target.value, 0, maxEpMissionVp);
              if (String(clamped) !== String(e.target.value)) e.target.value = String(clamped);
            });
          });
        }
        tableEl.querySelectorAll('.ng-extravp').forEach(input => {
          input.addEventListener('input', (e) => {
            if (e.target.value === '' || e.target.value === '-') return;
            const clamped = clampInt(e.target.value, extraVpMin, 15);
            if (String(clamped) !== String(e.target.value)) e.target.value = String(clamped);
          });
        });

        syncDynamicStructureMaxes();

        // Auto-sumar Dev Totales (solo lectura; se sincroniza en recalcPoints)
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
                const tot = k + m + inv + r + vp;
                const devInput = row.querySelector('.ng-devcards');
                const devVal = row.querySelector('.ng-devcards-val');
                if (devInput) devInput.value = tot;
                if (devVal) devVal.textContent = String(tot);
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
          const currentBoardId = document.getElementById('ngBoard')?.value;
          const curSc = getScenarioScoringContext(currentBoardId, currentExp);
          const currentCyC = curSc.isCyC;
          const currentNav = curSc.isNav;
          const currentEP = curSc.isEP;
          const currentIsOceania = curSc.isOceania;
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
              (num('.ng-extravp') * 1) +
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
              const devTot = num('.ng-knights') + num('.ng-monopolies') + num('.ng-inventions') + num('.ng-roadcards') + num('.ng-vpdev');
              const devIn = row.querySelector('.ng-devcards');
              const devBadge = row.querySelector('.ng-devcards-val');
              if (devIn) devIn.value = devTot;
              if (devBadge) devBadge.textContent = String(devTot);
            }

            const ptsInput = row.querySelector('.ng-points');
            const ptsBadge = row.querySelector('.ng-points-badge');
            if (ptsInput) ptsInput.value = pts;
            if (ptsBadge) ptsBadge.textContent = String(pts);

            const settInput = row.querySelector('.ng-settlements');
            if (settInput) {
              const pob = num('.ng-settlements');
              const ciu = num('.ng-cities');
              const met = num('.ng-metropolis');
              const built = curSc.startsWithCity
                ? (pob + Math.max(0, (ciu + (currentCyC ? met : 0)) - 1))
                : (pob + ciu);
              settInput.title = getLang() === 'en'
                ? `${pob} settlements on board (${built} total founded during the match)`
                : `${pob} poblados en mesa (${built} fundados en total a lo largo de la partida)`;
            }

            const hasBoot = bool('.ng-botavieja');
            const personalTarget = hasBoot ? (targetVp + 1) : targetVp;
            const reached = (pts >= personalTarget);
            row.classList.toggle('target-reached', reached);

            const isEn = getLang() === 'en';
            const vpLbl = isEn ? 'VP' : 'PV';
            const bootNote = hasBoot ? (isEn ? ' · Old Boot +1 VP' : ' · Bota Vieja +1 PV') : '';
            const ptsTip = reached
              ? (isEn ? `🎯 Goal reached (${pts}/${personalTarget} ${vpLbl}${bootNote})` : `🎯 Meta alcanzada (${pts}/${personalTarget} ${vpLbl}${bootNote})`)
              : (isEn ? `${pts}/${personalTarget} ${vpLbl} (Goal: ${personalTarget} ${vpLbl}${bootNote})` : `${pts}/${personalTarget} ${vpLbl} (Meta: ${personalTarget} ${vpLbl}${bootNote})`);
            if (ptsBadge) ptsBadge.title = ptsTip;
            if (ptsInput) ptsInput.title = ptsTip;

            const pct = personalTarget > 0 ? Math.round((pts / personalTarget) * 100) : 0;
            const pctEl = row.querySelector('.ng-goal-pct');
            if (pctEl) {
              pctEl.textContent = `${pct}%`;
              pctEl.style.color = reached ? '#2e7d32' : (pct >= 80 ? 'var(--brass-dark)' : 'var(--ink)');
              pctEl.title = isEn
                ? `${pts} of ${personalTarget} ${vpLbl} needed (${pct}%)`
                : `${pts} de ${personalTarget} ${vpLbl} necesarios (${pct}%)`;
            }

            if (reached && pts > maxPts) maxPts = pts;
            playerTotals.push({ id, pts, personalTarget, reached, row });
          });

          // Auto-ganador dinámico: se actualiza mientras el usuario no haya fijado manualmente un ganador
          if (!manualWinnerId || !ids.includes(manualWinnerId)) {
            manualWinnerId = null;
            const winners = playerTotals.filter(p => p.reached && p.pts === maxPts);
            const autoWinId = winners.length === 1 ? winners[0].id : null;
            playerTotals.forEach(p => {
              const cb = p.row?.querySelector('.ng-winner');
              if (cb) cb.checked = (autoWinId !== null && p.id === autoWinId);
            });
          }
        };

        syncPieceColorUi = () => {
          const selects = [...tableEl.querySelectorAll('.ng-piececolor')];
          const chosenByRow = selects.map(sel => sel.value);
          selects.forEach((sel, idx) => {
            const myVal = chosenByRow[idx];
            const takenByOthers = new Set(chosenByRow.filter((v, i) => i !== idx && v));
            const available = CATAN_PIECE_COLORS.filter(c => c.id === myVal || !takenByOthers.has(c.id));
            sel.innerHTML = `<option value="">${escapeHtml(t('noColorOpt'))}</option>` + available.map(c =>
              `<option value="${c.id}" ${c.id === myVal ? 'selected' : ''}>${escapeHtml(tColor(c))}</option>`
            ).join('');
            sel.value = myVal;
            const dot = sel.parentElement?.querySelector('.piece-color-dot');
            const meta = getPieceColorMeta(myVal);
            if (dot) {
              dot.classList.toggle('piece-color-dot--empty', !meta);
              dot.style.background = meta ? meta.hex : '';
            }
            sel.classList.remove('is-dup-color');
            sel.title = getLang() === 'en'
              ? 'Piece color used in this match (only shows available colors)'
              : 'Color de fichas usado en esta partida (solo muestra colores disponibles)';
          });
        };

        syncPieceColorUi();
        recalcPoints();
      }

      renderStatsTable();

      document.getElementById('btnSaveGame').addEventListener('click', async () => {
        const ids = getSelectedIds();
        if (ids.length === 0) { showInlineMessage('newGameMsg', t('selectAtLeastOne')); return; }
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
          const draftRow = draftByPlayerId[id] || {};
          const numOrDraft = (sel, key) => {
            const elIn = row.querySelector(sel);
            return elIn ? (parseInt(elIn.value, 10) || 0) : (draftRow[key] || 0);
          };
          const k = numOrDraft('.ng-knights', 'knights');
          const m = numOrDraft('.ng-monopolies', 'monopolies');
          const inv = numOrDraft('.ng-inventions', 'inventions');
          const rc = numOrDraft('.ng-roadcards', 'roadCards');
          const vpD = numOrDraft('.ng-vpdev', 'vpDev');
          return {
            playerId: id,
            name: appState.players.find(p => p.id === id).name,
            pieceColor: row.querySelector('.ng-piececolor')?.value || null,
            points: num('.ng-points'),
            extraVp: numOrDraft('.ng-extravp', 'extraVp'),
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
            devCards: k + m + inv + rc + vpD,
            knights: k,
            monopolies: m,
            inventions: inv,
            roadCards: rc,
            vpDev: vpD,
            longestRoad: bool('.ng-longestroad'),
            largestArmy: bool('.ng-largestarmy'),
            portCaptain: bool('.ng-portcaptain'),
            winner: bool('.ng-winner')
          };
        });

        // Aviso suave si no hay ganador marcado (permite confirmar con un segundo clic si fue empate/incompleta)
        if (!entries.some(e => e.winner) && !noWinnerConfirmed) {
          noWinnerConfirmed = true;
          showInlineMessage('newGameMsg', t('warnNoWinnerConfirm'));
          return;
        }

        // Validar topes físicos y límites globales de partida antes de guardar
        const saveBoardId = document.getElementById('ngBoard').value;
        const saveExpansion = document.getElementById('ngExpansion').value;
        const saveSc = getScenarioScoringContext(saveBoardId, saveExpansion);
        const validationErr = validateNewGameEntries(entries, saveSc);
        if (validationErr) {
          showInlineMessage('newGameMsg', validationErr);
          return;
        }

        // Validar que no haya dos jugadores con el mismo color de ficha en la misma partida
        const seenColors = new Set();
        for (const entry of entries) {
          if (!entry.pieceColor) continue;
          if (seenColors.has(entry.pieceColor)) {
            const meta = getPieceColorMeta(entry.pieceColor);
            showInlineMessage('newGameMsg', t('dupColorMsg', { color: meta ? tColor(meta) : entry.pieceColor }));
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
        const useEV = document.getElementById('ngOptEventCards')?.checked || false;
        const useC2 = document.getElementById('ngOptCatanForTwo')?.checked || false;
        const useHC = document.getElementById('ngOptHelpers')?.checked || false;
        const targetVp = parseInt(document.getElementById('ngTargetVp')?.value, 10) || getEffectiveTargetVp(boardId, expansion, useEA, usePC, useBV);

        // Instantánea del mapa: se conserva al editar (si no cambió la semilla) o se toma del mapa
        // con el que se pulsó "Registrar partida con este mapa".
        let boardSnapshot = null;
        const isNewGame = !appState.editingGameId;
        const prevGame = appState.editingGameId ? appState.games.find(g => g.id === appState.editingGameId) : null;
        if (prevGame?.boardSnapshot && prevGame.seed === seed) boardSnapshot = prevGame.boardSnapshot;
        if (!boardSnapshot && appState.pendingBoardSnapshot && seed &&
          (appState.pendingBoardSnapshot.inputSeed === seed || appState.pendingBoardSnapshot.seed === seed)) {
          boardSnapshot = appState.pendingBoardSnapshot;
        }

        const useAttachDice = !attachCbEl || !attachWrapEl || attachWrapEl.style.display === 'none' || attachCbEl.checked;
        let savedDiceLog = null;
        if (useAttachDice && ngDiceWidget) {
          const counts = ngDiceWidget.getCounts();
          const diceTotal = ngDiceWidget.getTotal();
          if (diceTotal > 0) {
            savedDiceLog = {
              mode: ngDiceMode || 'manual',
              total: diceTotal,
              counts,
              ...(ngDiceCkEvents && Object.values(ngDiceCkEvents).some(v => v > 0) ? { ckEvents: { ...ngDiceCkEvents } } : {})
            };
          }
        }

        const record = {
          schemaVersion: SCHEMA_VERSION,
          id: appState.editingGameId || uid(),
          date: document.getElementById('ngDate').value,
          groupId: document.getElementById('ngGroup').value || null,
          boardId: boardId || null,
          boardLabel: boardId ? BOARD_TEMPLATES[boardId]?.label : null,
          expansion: expansion || 'Catán Estándar',
          entreAmigos: useEA,
          botaVieja: useBV,
          portCaptain: usePC,
          ...(prevGame?.friendlyRobber ? { friendlyRobber: true } : {}),
          eventCards: useEV,
          catanForTwo: useC2,
          helpersOfCatan: useHC,
          seed,
          targetVp,
          boardSnapshot,
          ...(savedDiceLog ? { diceLog: savedDiceLog } : {}),
          entries
        };

        const nextGames = appState.games.slice();
        if (appState.editingGameId) {
          const idx = nextGames.findIndex(g => g.id === appState.editingGameId);
          if (idx !== -1) nextGames[idx] = record;
        } else {
          nextGames.push(record);
        }

        const saveGameBtn = document.getElementById('btnSaveGame');
        if (saveGameBtn) saveGameBtn.disabled = true;
        const ok = await saveKey('catan_games', nextGames);
        if (saveGameBtn) saveGameBtn.disabled = false;
        if (!ok) {
          showInlineMessage('newGameMsg', t('errSaveDraftPreserved'));
          return;
        }

        if (isNewGame && liveDiceSnap && useAttachDice && savedDiceLog) {
          resetTabletopDiceSession();
        }

        appState.games = nextGames;
        appState.editingGameId = null;
        appState.pendingBoardSnapshot = null;
        appState.newGameDraft = null;
        _captureActiveNewGameDraftFn = null;
        updateBackupBadge();
        switchStatsSub('history');

        // Recordatorio de respaldo cada 5 partidas nuevas sin exportar.
        const unsaved = gamesSinceBackup();
        if (isNewGame && unsaved >= 5 && unsaved % 5 === 0) {
          showToast(t('toastBackupReminder', { n: unsaved }), 'warn', 9000);
        }
      });
    }

    function renderHistoryView() {
      const el = document.getElementById('sub-history');
      if (appState.games.length === 0) {
        const nextSub = appState.players.length > 0 ? 'newgame' : 'players';
        const ctaKey = appState.players.length > 0 ? 'ctaGoNewGame' : 'ctaGoPlayers';
        el.innerHTML = `<div class="empty-state">${escapeHtml(t('noGamesYet'))}<div class="empty-state-cta"><button type="button" class="btn btn-primary" data-jump-sub="${nextSub}">${escapeHtml(t(ctaKey))}</button></div></div>`;
        el.querySelector('[data-jump-sub]')?.addEventListener('click', () => switchStatsSub(nextSub));
        return;
      }
      const isEn = getLang() === 'en';
      const vpUnit = isEn ? 'VP' : 'PV';
      const hFilters = appState.historyFilters || (appState.historyFilters = { groupId: '', expansion: '', query: '' });
      const allGames = appState.games || [];
      const expansionsPresent = [...new Set(allGames.map(g => g.expansion || 'Catán Estándar'))].sort();
      const hasUngrouped = allGames.some(g => !g.groupId);
      const groupOptionsHtml = `<option value="">${escapeHtml(t('allGroups'))}</option>`
        + appState.groups.map(g => `<option value="${escapeHtml(g.id)}" ${hFilters.groupId === g.id ? 'selected' : ''}>${escapeHtml(g.name)}</option>`).join('')
        + (hasUngrouped && appState.groups.length > 0 ? `<option value="__none__" ${hFilters.groupId === '__none__' ? 'selected' : ''}>${escapeHtml(t('noGroupOpt'))}</option>` : '');
      const expOptionsHtml = `<option value="">${escapeHtml(t('allExpansions'))}</option>`
        + expansionsPresent.map(exp => `<option value="${escapeHtml(exp)}" ${hFilters.expansion === exp ? 'selected' : ''}>${escapeHtml(tExpansion(exp))}</option>`).join('');

      const qLower = (hFilters.query || '').trim().toLowerCase();
      const filtered = filterGamesForStats(allGames, { groupId: hFilters.groupId, expansion: hFilters.expansion }).filter(g => {
        if (!qLower) return true;
        const seedMatch = (g.seed || '').toLowerCase().includes(qLower);
        const boardDisp = (g.boardId ? (tTemplateLabel(BOARD_TEMPLATES[g.boardId] || g.boardId) || g.boardLabel) : g.boardLabel) || '';
        const boardMatch = boardDisp.toLowerCase().includes(qLower);
        const playerMatch = (g.entries || []).some(e => (e.name || '').toLowerCase().includes(qLower));
        return seedMatch || boardMatch || playerMatch;
      });
      const hasActiveHFilters = Boolean(hFilters.groupId || hFilters.expansion || qLower);

      const filterBarHtml = `
        <div class="stats-filter-bar" id="historyFilterBar">
          <div class="stats-filter-field">
            <label for="histFilterGroup">${escapeHtml(t('filterGroup'))}</label>
            <select id="histFilterGroup">${groupOptionsHtml}</select>
          </div>
          <div class="stats-filter-field">
            <label for="histFilterExp">${escapeHtml(t('filterExpansion'))}</label>
            <select id="histFilterExp">${expOptionsHtml}</select>
          </div>
          <div class="stats-filter-field">
            <label for="histFilterQuery">${escapeHtml(t('histSearchLabel'))}</label>
            <input type="text" id="histFilterQuery" placeholder="${escapeHtml(t('histSearchPlaceholder'))}" value="${escapeHtml(hFilters.query || '')}">
          </div>
          <div class="stats-filter-meta">
            <span class="stats-filter-count" id="histFilterCount">${t('showingGames', { shown: filtered.length, total: allGames.length, unit: allGames.length === 1 ? t('gameSingular') : t('gamePlural') })}</span>
            ${hasActiveHFilters ? `<button type="button" class="edit-banner-cancel" id="btnClearHistFilters">${escapeHtml(t('btnClearFilters'))}</button>` : ''}
          </div>
        </div>`;

      const sorted = [...filtered].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
      const cardsHtml = sorted.length === 0
        ? `<div class="empty-state">${escapeHtml(t('noFilteredGames'))}</div>`
        : sorted.map(g => {
          const boardDisp = g.boardId ? (tTemplateLabel(BOARD_TEMPLATES[g.boardId] || g.boardId) || g.boardLabel) : g.boardLabel;
          const groupObj = g.groupId ? appState.groups.find(gr => gr.id === g.groupId) : null;
          return `
    <div class="game-card">
      <div class="game-card-head">
        <div class="inline-badges">
          <b>${escapeHtml(g.date || t('noDate'))}</b>
          ${groupObj ? ` <span class="badge badge-teal">👥 ${escapeHtml(groupObj.name)}</span>` : ''}
          ${g.expansion ? ` <span class="badge good">${escapeHtml(tExpansion(g.expansion))}</span>` : ''}
          ${boardDisp ? ` <span class="badge mid">${escapeHtml(boardDisp)}</span>` : ''}
          ${g.entreAmigos ? ` <span class="badge badge-green">${escapeHtml(t('histFrenemies'))}</span>` : ''}
          ${g.botaVieja ? ` <span class="badge badge-fish">${escapeHtml(t('histFishermen'))}</span>` : ''}
          ${g.friendlyRobber ? ` <span class="badge badge-green">${escapeHtml(t('histFriendlyRobber'))}</span>` : ''}
          ${g.eventCards ? ` <span class="badge badge-purple">${escapeHtml(t('histEvents'))}</span>` : ''}
          ${g.catanForTwo ? ` <span class="badge badge-amber">${escapeHtml(t('histForTwo'))}</span>` : ''}
          ${g.helpersOfCatan ? ` <span class="badge badge-teal">${escapeHtml(t('histHelpers'))}</span>` : ''}
          <span class="badge badge-blue">🎯 ${g.targetVp || 10} ${vpUnit}</span>
          ${(g.diceLog && g.diceLog.total > 0) ? ` <span class="badge badge-purple">🎲 ${g.diceLog.total} ${escapeHtml(t('histRollsWord'))}</span>` : ''}
          ${g.seed ? ` <span class="badge badge-seed">🎲 ${escapeHtml(g.seed)}</span>` : ''}
        </div>
        <div class="inline-actions">
          <button class="btn-icon btn-icon-sm" data-share-card="${escapeHtml(g.id)}" title="${escapeHtml(t('histShareCardTitle'))}">🖼️</button>
          <button class="btn-icon btn-icon-sm" data-rematch-game="${escapeHtml(g.id)}" title="${escapeHtml(t('histRematchTitle'))}">🔁</button>
          ${(g.boardSnapshot || (g.seed && g.boardId)) ? `<button class="btn-icon btn-icon-sm" data-view-map="${escapeHtml(g.id)}" title="${escapeHtml(g.boardSnapshot ? t('histViewExactMap') : t('histRegenMap'))}">🗺️</button>` : ''}
          <button class="btn-icon btn-icon-sm" data-edit-game="${escapeHtml(g.id)}" title="${escapeHtml(t('histEditGame'))}">✏️</button>
          <button class="btn-icon" data-del-game="${escapeHtml(g.id)}" title="${escapeHtml(t('btnDelete'))}">✕</button>
        </div>
      </div>
      <div class="game-card-body">
        ${g.entries.map(e => {
        const isCyC = (g.expansion === 'Ciudades y Caballeros' || g.expansion === 'Ciudades y Caballeros + Navegantes' || g.expansion === 'Ciudades y Caballeros + Mercaderes y Bárbaros');
        const isEP = (g.expansion === 'Exploradores y Piratas');
        const personalTarget = (g.targetVp || 10) + (e.botaVieja ? 1 : 0);
        const pts = e.points || 0;
        const pct = personalTarget ? Math.round((pts / personalTarget) * 100) : 0;
        const pob = e.settlements || 0;
        const ciu = e.cities || 0;
        const met = e.metropolis || 0;
        const histSc = getScenarioScoringContext(g.boardId, g.expansion);
        const built = histSc.startsWithCity ? (pob + Math.max(0, (ciu + (isCyC ? met : 0)) - 1)) : (pob + ciu);
        const settShort = isEn ? 'sett' : 'pob';
        const cityShort = isEP ? (isEn ? 'harbor sett.' : 'asent. port.') : (isEn ? 'cit' : 'ciu');
        let details = `${pts} ${vpUnit} <span class="stat-sub-pct">(${pct}%)</span> · ${pob} <span class="stat-sub-built">(${built})</span> ${settShort} · ${ciu} ${cityShort}`;
        if (e.extraVp) details += ` · ${e.extraVp > 0 ? '+' : ''}${e.extraVp} ${vpUnit}`;
        if (e.missionVp) details += ` · 🧭 ${e.missionVp} ${vpUnit}`;
        if (e.missionBonuses) details += ` · 🏅 ${e.missionBonuses}`;
        if (e.metropolis) details += ` · 🏛️ ${e.metropolis} ${isEn ? 'metr.' : 'met.'}`;
        if (e.campeador) details += ` · 🛡️ ${typeof e.campeador === 'number' ? e.campeador : 1}`;
        if (e.botaVieja) details += ` · ${t('colBoot')}`;
        if (e.entreAmigos) details += ` · 🤝 ${e.entreAmigos}`;
        if (e.foreignIslands) details += ` · 🏝️ ${e.foreignIslands}`;
        if (e.merchant) details += ` · ${t('colMerchants')}`;
        if (e.imprenta) details += ` · ${t('colImprenta')}`;
        if (e.constitucion) details += ` · ${t('colConstitucion')}`;
        if (e.devCards || e.knights || e.monopolies || e.inventions || e.roadCards || e.vpDev) {
          details += ` · ⚔️${e.knights || 0} 💰${e.monopolies || 0} 📜${e.inventions || 0} 🛣️${e.roadCards || 0} 🏛️${e.vpDev || 0} (${e.devCards || 0} dev)`;
        }
        if (e.longestRoad) details += ` · 🛣️`;
        if (e.largestArmy) details += ` · ⚔️`;
        if (e.portCaptain) details += ` · ⚓`;
        const pcMeta = getPieceColorMeta(e.pieceColor);
        const pcName = pcMeta ? tColor(pcMeta) : '';
        const pcAbbr = pcMeta ? tColorAbbr(pcMeta) : '';
        const colorPill = pcMeta
          ? `<span class="history-color-pill" title="${escapeHtml(t('histPlayedColor', { color: pcName }))}"><span class="color-dot" style="background:${pcMeta.hex}"></span>${escapeHtml(pcName)}<span class="color-abbr-tag">${escapeHtml(pcAbbr)}</span></span>`
          : '';
        return `<div class="game-entry ${e.winner ? 'is-winner' : ''}">
            <span>${e.winner ? '🏆 ' : ''}${escapeHtml(e.name)}${colorPill}</span>
            <span>${details}</span>
          </div>`;
      }).join('')}
      ${(g.diceLog && g.diceLog.total > 0) ? (() => {
        const nums = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
        const topNum = nums.reduce((best, n) => ((g.diceLog.counts?.[n] || 0) > (g.diceLog.counts?.[best] || 0) ? n : best), 7);
        return `<details class="hist-dice-details">
          <summary>📊 ${escapeHtml(t('histDiceSummary', { n: g.diceLog.total, top: topNum }))}</summary>
          ${buildDiceDistSvg(g.diceLog.counts, g.diceLog.total)}
        </details>`;
      })() : ''}
      </div>
    </div>`;
        }).join('');

      el.innerHTML = `${filterBarHtml}${cardsHtml}`;

      document.getElementById('histFilterGroup')?.addEventListener('change', (ev) => {
        hFilters.groupId = ev.target.value;
        renderHistoryView();
      });
      document.getElementById('histFilterExp')?.addEventListener('change', (ev) => {
        hFilters.expansion = ev.target.value;
        renderHistoryView();
      });
      document.getElementById('histFilterQuery')?.addEventListener('input', (ev) => {
        hFilters.query = ev.target.value;
        const selStart = ev.target.selectionStart;
        clearTimeout(_histSearchTimer);
        _histSearchTimer = setTimeout(() => {
          renderHistoryView();
          const nextIn = document.getElementById('histFilterQuery');
          if (nextIn) {
            nextIn.focus();
            if (typeof selStart === 'number') nextIn.setSelectionRange(selStart, selStart);
          }
        }, 150);
      });
      document.getElementById('btnClearHistFilters')?.addEventListener('click', () => {
        clearTimeout(_histSearchTimer);
        hFilters.groupId = '';
        hFilters.expansion = '';
        hFilters.query = '';
        renderHistoryView();
      });

      el.querySelectorAll('[data-share-card]').forEach(btn => {
        btn.addEventListener('click', () => {
          const g = appState.games.find(x => x.id === btn.dataset.shareCard);
          if (g) exportMatchCardPng(g);
        });
      });

      el.querySelectorAll('[data-rematch-game]').forEach(btn => {
        btn.addEventListener('click', () => {
          const g = appState.games.find(x => x.id === btn.dataset.rematchGame);
          if (!g) return;
          appState.editingGameId = null;
          appState.pendingRematch = {
            groupId: g.groupId || '',
            boardId: g.boardId || '',
            expansion: g.expansion || 'Catán Estándar',
            playerIds: (g.entries || []).map(e => e.playerId),
            entreAmigos: !!g.entreAmigos,
            botaVieja: !!g.botaVieja,
            portCaptain: !!g.portCaptain,
            eventCards: !!g.eventCards,
            catanForTwo: !!g.catanForTwo,
            helpersOfCatan: !!g.helpersOfCatan
          };
          switchStatsSub('newgame');
        });
      });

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
          const delId = btn.dataset.delGame;
          const nextGames = appState.games.filter(g => g.id !== delId);
          const ok = await saveKey('catan_games', nextGames);
          if (!ok) return;
          if (appState.editingGameId === delId) appState.editingGameId = null;
          appState.games = nextGames;
          updateBackupBadge();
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

    let _histSearchTimer = null;

    function _createEmptyPlayerAcc() {
      return {
        gamesPlayed: 0, wins: 0, sumPoints: 0, sumGoalPct: 0,
        totalCities: 0, totalSettlements: 0, totalSettlementsBuilt: 0,
        totalMetropolis: 0, totalCampeador: 0, totalEntreAmigos: 0,
        totalMerchants: 0, totalImprenta: 0, totalConstitucion: 0,
        totalForeignIslands: 0, totalMissionVp: 0, totalMissionBonuses: 0,
        totalDev: 0, totalKnights: 0, totalMonopolies: 0, totalInventions: 0, totalRoadCards: 0, totalVpDev: 0,
        longestRoads: 0, largestArmies: 0, portCaptains: 0,
        totalBotaVieja: 0, botaViejaWins: 0,
        colorMap: new Map()
      };
    }

    function _accumulatePlayerEntry(acc, e, isCyC, baseTargetVp, startsWithCity) {
      acc.gamesPlayed++;
      if (e.winner) acc.wins++;
      acc.sumPoints += (e.points || 0);
      const pob = e.settlements || 0;
      const ciu = e.cities || 0;
      const met = e.metropolis || 0;
      acc.totalSettlements += pob;
      acc.totalCities += ciu;
      acc.totalMetropolis += met;
      acc.totalSettlementsBuilt += startsWithCity
        ? (pob + Math.max(0, (ciu + (isCyC ? met : 0)) - 1))
        : (pob + ciu);
      acc.totalCampeador += (typeof e.campeador === 'number' ? e.campeador : (e.campeador ? 1 : 0));
      acc.totalEntreAmigos += (e.entreAmigos || 0);
      if (e.merchant) acc.totalMerchants++;
      if (e.imprenta) acc.totalImprenta++;
      if (e.constitucion) acc.totalConstitucion++;
      acc.totalForeignIslands += (e.foreignIslands || 0);
      acc.totalMissionVp += (e.missionVp || 0);
      acc.totalMissionBonuses += (e.missionBonuses || 0);
      acc.totalDev += (e.devCards || 0);
      acc.totalKnights += (e.knights || 0);
      acc.totalMonopolies += (e.monopolies || 0);
      acc.totalInventions += (e.inventions || 0);
      acc.totalRoadCards += (e.roadCards || 0);
      acc.totalVpDev += (e.vpDev || 0);
      if (e.longestRoad) acc.longestRoads++;
      if (e.largestArmy) acc.largestArmies++;
      if (e.portCaptain) acc.portCaptains++;
      if (e.botaVieja) {
        acc.totalBotaVieja++;
        if (e.winner) acc.botaViejaWins++;
      }
      const personalTarget = e.botaVieja ? (baseTargetVp + 1) : baseTargetVp;
      if (personalTarget > 0) acc.sumGoalPct += ((e.points || 0) / personalTarget) * 100;
      const cMeta = getPieceColorMeta(e.pieceColor);
      if (cMeta) {
        const cur = acc.colorMap.get(cMeta.id) || { ...cMeta, games: 0, wins: 0 };
        cur.games++;
        if (e.winner) cur.wins++;
        acc.colorMap.set(cMeta.id, cur);
      }
    }

    function _finalizePlayerAcc(acc) {
      const gp = acc.gamesPlayed;
      const colorList = [...acc.colorMap.values()].map(c => ({ ...c, winPct: c.games ? (c.wins / c.games) * 100 : 0 }));
      const favoriteColor = colorList.length
        ? [...colorList].sort((a, b) => (b.games - a.games) || (b.wins - a.wins))[0]
        : null;
      const winnersColors = colorList.filter(c => c.wins > 0);
      const bestColor = winnersColors.length
        ? [...winnersColors].sort((a, b) => (b.winPct - a.winPct) || (b.wins - a.wins) || (b.games - a.games))[0]
        : null;
      return {
        gamesPlayed: gp,
        wins: acc.wins,
        winPct: gp ? (acc.wins / gp) * 100 : 0,
        goalPct: gp ? (acc.sumGoalPct / gp) : 0,
        avgPoints: gp ? (acc.sumPoints / gp) : 0,
        favoriteColor,
        bestColor,
        colorBreakdown: colorList,
        totalCities: acc.totalCities,
        totalSettlements: acc.totalSettlements,
        totalSettlementsBuilt: acc.totalSettlementsBuilt,
        totalMetropolis: acc.totalMetropolis,
        totalCampeador: acc.totalCampeador,
        totalEntreAmigos: acc.totalEntreAmigos,
        totalMerchants: acc.totalMerchants,
        totalImprenta: acc.totalImprenta,
        totalConstitucion: acc.totalConstitucion,
        totalForeignIslands: acc.totalForeignIslands,
        totalMissionVp: acc.totalMissionVp,
        totalMissionBonuses: acc.totalMissionBonuses,
        totalDev: acc.totalDev,
        totalKnights: acc.totalKnights,
        totalMonopolies: acc.totalMonopolies,
        totalInventions: acc.totalInventions,
        totalRoadCards: acc.totalRoadCards,
        totalVpDev: acc.totalVpDev,
        longestRoads: acc.longestRoads,
        largestArmies: acc.largestArmies,
        portCaptains: acc.portCaptains,
        totalBotaVieja: acc.totalBotaVieja,
        botaViejaWins: acc.botaViejaWins
      };
    }

    function computeAllPlayerStatsMap(gamesSource = null) {
      const games = gamesSource || appState.games || [];
      const accByPlayer = new Map();
      for (let gi = 0; gi < games.length; gi++) {
        const g = games[gi];
        const isCyC = (g.expansion === 'Ciudades y Caballeros' || g.expansion === 'Ciudades y Caballeros + Navegantes' || g.expansion === 'Ciudades y Caballeros + Mercaderes y Bárbaros');
        const baseTargetVp = g.targetVp || 10;
        const startsWithCity = getScenarioScoringContext(g.boardId, g.expansion).startsWithCity;
        const entries = g.entries || [];
        for (let ei = 0; ei < entries.length; ei++) {
          const e = entries[ei];
          if (!e || !e.playerId) continue;
          let acc = accByPlayer.get(e.playerId);
          if (!acc) { acc = _createEmptyPlayerAcc(); accByPlayer.set(e.playerId, acc); }
          _accumulatePlayerEntry(acc, e, isCyC, baseTargetVp, startsWithCity);
        }
      }
      const out = new Map();
      accByPlayer.forEach((acc, pid) => out.set(pid, _finalizePlayerAcc(acc)));
      return out;
    }

    function computePlayerStats(playerId, gamesSource = null) {
      const games = gamesSource || appState.games || [];
      const acc = _createEmptyPlayerAcc();
      for (let gi = 0; gi < games.length; gi++) {
        const g = games[gi];
        const entries = g.entries || [];
        let isCyC = false, baseTargetVp = 10, startsWithCity = false, gameCtxInit = false;
        for (let ei = 0; ei < entries.length; ei++) {
          const e = entries[ei];
          if (!e || e.playerId !== playerId) continue;
          if (!gameCtxInit) {
            isCyC = (g.expansion === 'Ciudades y Caballeros' || g.expansion === 'Ciudades y Caballeros + Navegantes' || g.expansion === 'Ciudades y Caballeros + Mercaderes y Bárbaros');
            baseTargetVp = g.targetVp || 10;
            startsWithCity = getScenarioScoringContext(g.boardId, g.expansion).startsWithCity;
            gameCtxInit = true;
          }
          _accumulatePlayerEntry(acc, e, isCyC, baseTargetVp, startsWithCity);
        }
      }
      return _finalizePlayerAcc(acc);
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

    function buildStatBarSvg(rows, getPct, getValText, maxPct = 100, refLinePct = null, ariaTitle = '') {
      const compact = rows.length > 10;
      const barRowH = compact ? 24 : 28;
      const rectH = compact ? 13 : 15;
      const rectY = compact ? 3 : 4;
      const textY = compact ? 13.5 : 15;
      const barPadTop = 8;
      const labelW = 104;
      const trackW = 180;
      const valW = 108;
      const barW = labelW + trackW + valW;
      const h = barPadTop + rows.length * barRowH + 6;
      let body = '';
      if (refLinePct !== null && maxPct > 0) {
        const rx = labelW + (refLinePct / maxPct) * trackW;
        body += `<line x1="${rx.toFixed(1)}" y1="${barPadTop - 4}" x2="${rx.toFixed(1)}" y2="${h - 4}" stroke="#8F6A1E" stroke-width="1" stroke-dasharray="3,3" opacity="0.6"/>`;
      }
      const summaryParts = [];
      rows.forEach((item, idx) => {
        const y = barPadTop + idx * barRowH;
        const pct = Math.max(0, Math.min(maxPct, getPct(item)));
        const fillW = Math.max(pct > 0 ? 4 : 0, (pct / maxPct) * trackW);
        const color = sanitizeColor(item.player.color);
        const shortName = item.player.name.length > 13 ? item.player.name.slice(0, 12) + '…' : item.player.name;
        const valText = getValText(item);
        summaryParts.push(`${item.player.name}: ${valText}`);
        body += `<text x="${labelW - 8}" y="${y + textY}" text-anchor="end" font-size="11.5" font-weight="600" fill="var(--ink)">${escapeHtml(shortName)}</text>`;
        body += `<rect x="${labelW}" y="${y + rectY}" width="${trackW}" height="${rectH}" rx="4" fill="var(--chart-track, rgba(42,38,32,0.09))"/>`;
        if (fillW > 0) {
          const strokeAttr = color.toLowerCase() === '#e8dcc0' ? ' stroke="rgba(42,38,32,0.45)" stroke-width="1"' : '';
          body += `<rect x="${labelW}" y="${y + rectY}" width="${fillW.toFixed(1)}" height="${rectH}" rx="4" fill="${color}" opacity="0.92"${strokeAttr}/>`;
        }
        body += `<text x="${labelW + trackW + 8}" y="${y + textY}" font-size="11" font-weight="700" fill="var(--ink)">${escapeHtml(valText)}</text>`;
      });
      const fallbackTitle = t('chartBarFallbackTitle');
      const chartLabel = `${ariaTitle || fallbackTitle}: ${summaryParts.join('; ')}`;
      return `<svg class="stats-svg-chart" viewBox="0 0 ${barW} ${h}" role="img" aria-label="${escapeHtml(chartLabel)}">${body}</svg>`;
    }

    function buildColorUsageCardHtml(games = [], precomputedColorStats = null) {
      const colorStatsData = precomputedColorStats || computeColorStats(games);
      if (!colorStatsData.colors.length) return '';
      const colorBarLabel = c => `${tColor(c)} [${tColorAbbr(c)}]`;
      const cRowsUsage = [...colorStatsData.colors]
        .sort((a, b) => (b.gamesPlayed - a.gamesPlayed) || (b.wins - a.wins))
        .map(c => ({ player: { name: colorBarLabel(c), color: c.hex }, stats: c }));
      const maxUses = Math.max(1, ...colorStatsData.colors.map(c => c.gamesPlayed));
      const colorUsageSvg = buildStatBarSvg(
        cRowsUsage,
        x => x.stats.gamesPlayed,
        x => `${x.stats.gamesPlayed}× · ${x.stats.goalPct.toFixed(0)}% ${t('chartMetaWord')}`,
        maxUses,
        null
      );
      return `<div class="stats-chart-card">
        <div class="stats-chart-title">${escapeHtml(t('chartColorUsage'))}</div>
        <div class="stats-chart-sub">${escapeHtml(t('chartColorUsageSubPrefix'))} ${colorStatsData.colors.map(c => `${escapeHtml(tColor(c))}: ${escapeHtml(c.topPlayerName || '—')} (${c.topPlayerGames})`).slice(0, 4).join(' · ')}</div>
        ${colorUsageSvg}
      </div>`;
    }

    function buildStatsChartsHtml(playerStats, games = [], opts = {}) {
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

      const vpUnit = getLang() === 'en' ? 'VP' : 'PV';
      const kpiHtml = `<div class="stats-kpi-strip">
        <div class="stats-kpi-card"><span class="stats-kpi-label">${escapeHtml(t('kpiGames'))}</span><b class="stats-kpi-value">${totalGames}</b></div>
        <div class="stats-kpi-card"><span class="stats-kpi-label">${escapeHtml(t('kpiLeader'))}</span><b class="stats-kpi-value">${escapeHtml(topLeader.player.name)} (${topLeader.stats.wins})</b></div>
        <div class="stats-kpi-card"><span class="stats-kpi-label">${escapeHtml(t('kpiAvgGoal'))}</span><b class="stats-kpi-value">${avgGoalAll.toFixed(1)}%</b></div>
        <div class="stats-kpi-card"><span class="stats-kpi-label">${escapeHtml(t('kpiFavMode'))}</span><b class="stats-kpi-value">${escapeHtml(topExp ? tExpansion(topExp[0]) : '—')}</b></div>
      </div>`;

      // 1. Gráficas horizontales: Tasa de Victoria + Rendimiento Promedio
      const winnersByWinPct = byWinPct.filter(x => x.stats.wins > 0);
      const zeroWinCount = active.length - winnersByWinPct.length;
      const winChartSub = winnersByWinPct.length > 0
        ? (zeroWinCount > 0 ? t('chartWinRateSubSome', { n: zeroWinCount }) : t('chartWinRateSubAll'))
        : '';
      const winChartSvg = winnersByWinPct.length > 0
        ? buildStatBarSvg(
          winnersByWinPct,
          x => x.stats.winPct,
          x => `${x.stats.winPct.toFixed(0)}% (${x.stats.wins}/${x.stats.gamesPlayed})`,
          100,
          null,
          t('chartWinPct')
        )
        : `<div class="h2h-empty">${escapeHtml(t('chartWinRateEmpty'))}</div>`;

      const maxGoal = Math.max(110, ...byGoal.map(x => Math.ceil(x.stats.goalPct / 10) * 10));
      const goalChartSvg = buildStatBarSvg(
        byGoal,
        x => x.stats.goalPct,
        x => `${x.stats.goalPct.toFixed(0)}% · ${x.stats.avgPoints.toFixed(1)} ${vpUnit}`,
        maxGoal,
        100,
        t('chartGoalPct')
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
          grid += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${padL + plotW}" y2="${y.toFixed(1)}" stroke="${isGoal ? 'var(--brass-dark)' : 'var(--chart-grid, rgba(42,38,32,0.14))'}" stroke-width="${isGoal ? '1.3' : '1'}" ${isGoal ? 'stroke-dasharray="4,3"' : ''}/>`;
          grid += `<text x="${padL - 6}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" font-size="10" fill="${isGoal ? 'var(--brass-dark)' : 'var(--ink-soft)'}" font-weight="${isGoal ? '700' : '500'}">${tick}%</text>`;
        });

        chrono.forEach((g, idx) => {
          if (chrono.length > 8 && idx !== 0 && idx !== chrono.length - 1 && idx % 2 !== 0) return;
          const x = xAt(idx);
          const lbl = g.date ? g.date.slice(5) : `#${idx + 1}`;
          grid += `<text x="${x.toFixed(1)}" y="${svgH - 6}" text-anchor="middle" font-size="9.5" fill="var(--ink-soft)">${escapeHtml(lbl)}</text>`;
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
          <div class="stats-chart-title">${escapeHtml(t('chartTrend', { n: chrono.length }))}</div>
          <svg class="stats-svg-chart" viewBox="0 0 ${svgW} ${svgH}" role="img" aria-label="${escapeHtml(t('chartTrend', { n: chrono.length }))}">${grid}${lines}</svg>
          <div class="stats-chart-legend">${legendHtml}</div>
        </div>`;
      }

      // 3. Estadísticas globales por color de ficha (independiente del jugador)
      const colorStatsData = opts.colorStatsData || computeColorStats(games);
      let colorWinCardHtml = '';
      let colorUsageCardHtml = '';
      if (colorStatsData.colors.length > 0) {
        const colorBarLabel = c => `${tColor(c)} [${tColorAbbr(c)}]`;
        const cRowsWin = colorStatsData.colors.map(c => ({ player: { name: colorBarLabel(c), color: c.hex }, stats: c }));
        const colorWinSvg = buildStatBarSvg(
          cRowsWin,
          x => x.stats.winPct,
          x => `${x.stats.winPct.toFixed(0)}% (${x.stats.wins}/${x.stats.gamesPlayed})`,
          100,
          null
        );
        const untaggedHint = colorStatsData.untaggedEntries > 0
          ? t('chartUntagged', { n: colorStatsData.untaggedEntries })
          : '';
        const topWinnerColor = colorStatsData.colors[0];
        colorWinCardHtml = `<div class="stats-chart-card">
          <div class="stats-chart-title">${escapeHtml(t('chartColorWins'))}</div>
          <div class="stats-chart-sub">${t('chartColorLeader', { name: escapeHtml(tColor(topWinnerColor)), pct: topWinnerColor.winPct.toFixed(0) })}${escapeHtml(untaggedHint)}</div>
          ${colorWinSvg}
        </div>`;
        if (!opts.omitColorUsage) {
          colorUsageCardHtml = buildColorUsageCardHtml(games, colorStatsData);
        }
      }

      const winRateCardHtml = `<div class="stats-chart-card">
          <div class="stats-chart-title">${escapeHtml(t('chartWinRate'))}</div>
          ${winChartSub ? `<div class="stats-chart-sub">${escapeHtml(winChartSub)}</div>` : ''}
          ${winChartSvg}
        </div>`;
      const goalCardHtml = `<div class="stats-chart-card">
          <div class="stats-chart-title">${escapeHtml(t('chartAvgGoal'))}</div>
          ${goalChartSvg}
        </div>`;

      // Stack win-rate + color-wins on the left so their combined height balances the taller all-players goal card on the right
      const leftStackHtml = colorWinCardHtml
        ? `<div class="stats-col-stack">${winRateCardHtml}${colorWinCardHtml}</div>`
        : winRateCardHtml;

      return `${kpiHtml}<div class="stats-charts-grid">
        ${leftStackHtml}
        ${goalCardHtml}
        ${colorUsageCardHtml}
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
          let totalGames = 0;
          let totalWins = 0;
          colors.forEach(c => {
            const d = raw.get(c.id);
            if (d) {
              totalGames += d.games;
              totalWins += d.wins;
            }
            cells[c.id] = d
              ? { games: d.games, wins: d.wins, winPct: (d.wins / d.games) * 100, avgPoints: d.sumPoints / d.games }
              : null;
          });
          return { player: p, cells, totalGames, totalWins };
        })
        .sort((a, b) => (b.totalGames - a.totalGames) || (b.totalWins - a.totalWins) || a.player.name.localeCompare(b.player.name));

      return { colors, rows };
    }

    function computeHeadToHead(playerAId, playerBId, games = []) {
      const res = {
        sharedGames: 0,
        aAhead: 0, bAhead: 0, ties: 0,
        aWins: 0, bWins: 0, otherWins: 0,
        aAvgPts: 0, bAvgPts: 0,
        aGoalPct: 0, bGoalPct: 0,
        recentDuels: []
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

        res.recentDuels.push({
          date: g.date || '',
          expansion: g.expansion || 'Catán Estándar',
          boardLabel: g.boardId ? tTemplateLabel(g.boardId) : (g.boardName || ''),
          ptsA,
          ptsB,
          winA: !!eA.winner,
          winB: !!eB.winner
        });
      });
      res.recentDuels.sort((x, y) => (y.date || '').localeCompare(x.date || ''));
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
        `<th class="cell-center" title="${escapeHtml(tColor(c))}"><span class="color-dot piece-color-dot" style="background:${c.hex}"></span><span>${escapeHtml(tColor(c))}</span><span class="color-abbr-tag">${escapeHtml(tColorAbbr(c))}</span></th>`
      ).join('');

      const bodyRows = rows.map(({ player, cells }) => {
        const tds = colors.map(c => {
          const d = cells[c.id];
          if (!d) return `<td class="cell-center matrix-cell-empty">—</td>`;
          const strong = d.wins > 0 && d.winPct >= 50 ? ' matrix-cell-strong' : '';
          const tip = `${player.name} (${tColor(c)}): ${d.wins}/${d.games} (${d.winPct.toFixed(0)}%) · ${d.avgPoints.toFixed(1)}`;
          return `<td class="cell-center${strong}" title="${escapeHtml(tip)}"><b>${d.wins}/${d.games}</b><span class="matrix-pct">${d.winPct.toFixed(0)}%</span></td>`;
        }).join('');
        return `<tr><td><span class="color-dot" style="background:${sanitizeColor(player.color)}"></span>${escapeHtml(player.name)}</td>${tds}</tr>`;
      }).join('');

      return `<div class="stats-chart-card">
        <div class="stats-chart-title">${escapeHtml(t('matrixTitle'))}</div>
        <div class="stats-chart-sub">${escapeHtml(t('matrixSub'))}</div>
        <div class="matrix-wrap"><table class="data-table matrix-table"><thead><tr><th>${escapeHtml(t('colPlayer'))}</th>${headCols}</tr></thead><tbody>${bodyRows}</tbody></table></div>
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
        bodyHtml = `<div class="h2h-empty">${t('h2hEmpty', { a: escapeHtml(pA.name), b: escapeHtml(pB.name) })}</div>`;
      } else {
        const colA = sanitizeColor(pA.color);
        const colB = sanitizeColor(pB.color);
        const total = h.sharedGames;
        const wA = (h.aAhead / total) * 320;
        const wTie = (h.ties / total) * 320;
        const wB = (h.bAhead / total) * 320;
        const barSvg = `<svg class="h2h-bar-svg" viewBox="0 0 320 18" preserveAspectRatio="none" role="img" aria-label="${escapeHtml(t('h2hTitle'))}">
          <rect x="0" y="2" width="320" height="14" rx="7" fill="rgba(42,38,32,0.12)"/>
          ${wA > 0 ? `<rect x="0" y="2" width="${wA.toFixed(1)}" height="14" rx="4" fill="${colA}"/>` : ''}
          ${wTie > 0 ? `<rect x="${wA.toFixed(1)}" y="2" width="${wTie.toFixed(1)}" height="14" fill="#9A8F7A"/>` : ''}
          ${wB > 0 ? `<rect x="${(wA + wTie).toFixed(1)}" y="2" width="${wB.toFixed(1)}" height="14" rx="4" fill="${colB}"/>` : ''}
        </svg>`;

        const recentList = (h.recentDuels || []).slice(0, 5);
        const recentHtml = recentList.length > 0 ? `
          <div class="h2h-recent">
            <div class="h2h-recent-title">${escapeHtml(t('h2hRecentTitle'))}</div>
            ${recentList.map(d => {
              const scoreA = `${d.winA ? '🏆 ' : ''}${d.ptsA}`;
              const scoreB = `${d.ptsB}${d.winB ? ' 🏆' : ''}`;
              const clsA = (d.winA || (!d.winB && d.ptsA > d.ptsB)) ? ' class="h2h-score-lead"' : '';
              const clsB = (d.winB || (!d.winA && d.ptsB > d.ptsA)) ? ' class="h2h-score-lead"' : '';
              const meta = d.boardLabel || tExpansion(d.expansion);
              return `<div class="h2h-recent-row">
                <span class="h2h-recent-date">${escapeHtml(d.date || t('noDate'))}</span>
                <span class="h2h-recent-mode" title="${escapeHtml(tExpansion(d.expansion))}">${escapeHtml(meta)}</span>
                <span class="h2h-recent-score"><b${clsA}>${scoreA}</b> – <b${clsB}>${scoreB}</b></span>
              </div>`;
            }).join('')}
          </div>` : '';

        bodyHtml = `
          <div class="h2h-headline">
            <span><span class="color-dot" style="background:${colA}"></span><b>${escapeHtml(pA.name)}</b> (${h.aAhead})</span>
            <span class="h2h-vs-count">${h.sharedGames} ${h.sharedGames === 1 ? t('h2hDuelSingular') : t('h2hDuelPlural')}${h.ties ? t('h2hTies', { n: h.ties }) : ''}</span>
            <span>(${h.bAhead}) <b>${escapeHtml(pB.name)}</b><span class="color-dot h2h-dot-right" style="background:${colB}"></span></span>
          </div>
          ${barSvg}
          <div class="h2h-summary-grid">
            <div class="h2h-stat-box"><span>${escapeHtml(t('h2hDirectWins'))}</span><b>${h.aWins} – ${h.bWins}</b>${h.otherWins ? `<small>${escapeHtml(t('h2hOtherWinner', { n: h.otherWins }))}</small>` : ''}</div>
            <div class="h2h-stat-box"><span>${escapeHtml(t('h2hAvgVp'))}</span><b>${h.aAvgPts.toFixed(1)} – ${h.bAvgPts.toFixed(1)}</b></div>
            <div class="h2h-stat-box"><span>${escapeHtml(t('h2hAvgGoal'))}</span><b>${h.aGoalPct.toFixed(0)}% – ${h.bGoalPct.toFixed(0)}%</b></div>
          </div>
          ${recentHtml}`;
      }

      return `<div class="stats-chart-card" id="statsH2HCard">
        <div class="stats-chart-title">${escapeHtml(t('h2hTitle'))}</div>
        <div class="stats-chart-sub">${escapeHtml(t('h2hSub'))}</div>
        <div class="h2h-pickers">
          <select id="h2hSelectA" aria-label="${escapeHtml(t('colPlayer'))} A">${optsFor(aId, bId)}</select>
          <span class="h2h-vs">vs</span>
          <select id="h2hSelectB" aria-label="${escapeHtml(t('colPlayer'))} B">${optsFor(bId, aId)}</select>
        </div>
        ${bodyHtml}
      </div>`;
    }

    function getVisibleStatsColumns(filteredGames = [], filters = {}) {
      const exp = (filters && filters.expansion) || '';
      const exps = new Set((filteredGames || []).map(g => g.expansion || 'Catán Estándar'));
      const isCycExp = e => e === 'Ciudades y Caballeros' || e === 'Ciudades y Caballeros + Navegantes' || e === 'Ciudades y Caballeros + Mercaderes y Bárbaros' || e === 'Personalizado';
      const isNavExp = e => e === 'Navegantes' || e === 'Ciudades y Caballeros + Navegantes' || e === 'Navegantes + Mercaderes y Bárbaros' || e === 'Personalizado';

      const isEpOnly = exp === 'Exploradores y Piratas' || (filteredGames.length > 0 && [...exps].every(e => e === 'Exploradores y Piratas'));
      const isCycOnly = exp === 'Ciudades y Caballeros' || exp === 'Ciudades y Caballeros + Navegantes' || exp === 'Ciudades y Caballeros + Mercaderes y Bárbaros'
        || (filteredGames.length > 0 && [...exps].every(e => e === 'Ciudades y Caballeros' || e === 'Ciudades y Caballeros + Navegantes' || e === 'Ciudades y Caballeros + Mercaderes y Bárbaros'));

      const showCyC = exp ? isCycExp(exp) : (filteredGames.length === 0 || [...exps].some(isCycExp));
      const showNav = exp ? isNavExp(exp) : (filteredGames.length === 0 || [...exps].some(isNavExp));
      const showEpMissions = isEpOnly || filteredGames.some(g => g.expansion === 'Exploradores y Piratas' || (g.entries || []).some(e => (e.missionVp || 0) > 0 || (e.missionBonuses || 0) > 0));
      const showDevCards = !isCycOnly && !isEpOnly;
      const showLongestRoad = !isEpOnly;
      const hasEntreAmigos = filteredGames.length === 0 || filteredGames.some(g => g.entreAmigos || (g.entries || []).some(e => (e.entreAmigos || 0) > 0));
      const hasPortCaptain = filteredGames.length === 0 || filteredGames.some(g => g.portCaptain || (g.entries || []).some(e => e.portCaptain));
      const hasBotaVieja = filteredGames.length === 0 || filteredGames.some(g => g.botaVieja || (g.entries || []).some(e => e.botaVieja));
      const showPortCaptain = !isEpOnly && hasPortCaptain;
      const showBotaVieja = !isEpOnly && hasBotaVieja;

      const cols = [
        { key: 'name', label: t('colPlayer'), sortable: true, render: (p) => `<td><span class="color-dot" style="background:${sanitizeColor(p.color)}"></span>${escapeHtml(p.name)}</td>` },
        { key: 'favoriteColor', label: t('colFavColor'), sortable: false,
          render: (p, s) => {
            const fav = s.favoriteColor;
            const best = s.bestColor;
            const favName = fav ? tColor(fav) : '';
            const bestName = best ? tColor(best) : '';
            const tip = fav
              ? `${favName} (${fav.wins}/${fav.games})${best ? ` · ★ ${bestName} (${best.winPct.toFixed(0)}%)` : ''}`
              : t('statsNoColorsYet');
            return fav
              ? `<td class="fav-color-cell" title="${escapeHtml(tip)}"><span class="color-dot" style="background:${fav.hex}"></span>${escapeHtml(favName)} <span class="stat-sub-pct">(${fav.games})</span></td>`
              : `<td class="fav-color-cell" title="${escapeHtml(tip)}">—</td>`;
          }
        },
        { key: 'gamesPlayed', label: t('colGames'), sortable: true, render: (p, s) => `<td>${s.gamesPlayed}</td>` },
        { key: 'wins', label: t('colWins'), sortable: true, render: (p, s) => `<td>${s.wins}</td>` },
        { key: 'winPct', label: t('colWinPct'), sortable: true, render: (p, s) => `<td>${s.winPct.toFixed(0)}%</td>` },
        { key: 'goalPct', label: t('colGoalPct'), sortable: true, render: (p, s) => `<td><b>${s.goalPct.toFixed(1)}%</b></td>` },
        { key: 'avgPoints', label: t('colAvgPts'), sortable: true, render: (p, s) => `<td>${s.avgPoints.toFixed(1)}</td>` },
        { key: 'totalCities', label: isEpOnly ? t('colHarborSett') : t('colCities'), sortable: true, render: (p, s) => `<td>${s.totalCities}</td>` },
        { key: 'totalSettlements', label: t('colSettlements'), sortable: true,
          render: (p, s) => `<td>${s.totalSettlements} <span class="stat-sub-built">(${s.totalSettlementsBuilt})</span></td>`
        }
      ];

      if (showCyC) {
        cols.push(
          { key: 'totalMetropolis', label: t('colMetropolis'), sortable: true, render: (p, s) => `<td>${s.totalMetropolis}</td>` },
          { key: 'totalCampeador', label: t('colCampeador'), sortable: true, render: (p, s) => `<td>${s.totalCampeador}</td>` }
        );
      }
      if (showEpMissions) {
        cols.push(
          { key: 'totalMissionVp', label: t('colMissionVp'), sortable: true, render: (p, s) => `<td>${s.totalMissionVp || 0}</td>` },
          { key: 'totalMissionBonuses', label: t('colMissionBonuses'), sortable: true, render: (p, s) => `<td>${s.totalMissionBonuses || 0}</td>` }
        );
      }
      if (hasEntreAmigos) {
        cols.push({ key: 'totalEntreAmigos', label: t('colEntreAmigos'), sortable: true, render: (p, s) => `<td>${s.totalEntreAmigos || 0}</td>` });
      }
      if (showNav) {
        cols.push({ key: 'totalForeignIslands', label: t('colForeignIslands'), sortable: true, render: (p, s) => `<td>${s.totalForeignIslands}</td>` });
      }
      if (showCyC) {
        cols.push(
          { key: 'totalMerchants', label: t('colMerchants'), sortable: true, render: (p, s) => `<td>${s.totalMerchants}</td>` },
          { key: 'totalImprenta', label: t('colImprenta'), sortable: true, render: (p, s) => `<td>${s.totalImprenta}</td>` },
          { key: 'totalConstitucion', label: t('colConstitucion'), sortable: true, render: (p, s) => `<td>${s.totalConstitucion}</td>` }
        );
      }
      if (showDevCards) {
        cols.push(
          { key: 'totalKnights', label: t('colKnights'), sortable: true, render: (p, s) => `<td>${s.totalKnights}</td>` },
          { key: 'totalMonopolies', label: t('colMonopolies'), sortable: true, render: (p, s) => `<td>${s.totalMonopolies}</td>` },
          { key: 'totalInventions', label: t('colInventions'), sortable: true, render: (p, s) => `<td>${s.totalInventions}</td>` },
          { key: 'totalRoadCards', label: t('colRoadCards'), sortable: true, render: (p, s) => `<td>${s.totalRoadCards || 0}</td>` },
          { key: 'totalVpDev', label: t('colVpDev'), sortable: true, render: (p, s) => `<td>${s.totalVpDev}</td>` },
          { key: 'totalDev', label: t('colDevTotal'), sortable: true, render: (p, s) => `<td>${s.totalDev}</td>` }
        );
      }
      if (showLongestRoad) {
        cols.push({ key: 'longestRoads', label: '🛣️', sortable: true, title: t('colLongestRoad'), render: (p, s) => `<td>${s.longestRoads}</td>` });
      }
      if (showDevCards) {
        cols.push({ key: 'largestArmies', label: '⚔️', sortable: true, title: t('colLargestArmy'), render: (p, s) => `<td>${s.largestArmies}</td>` });
      }
      if (showPortCaptain) {
        cols.push({ key: 'portCaptains', label: '⚓', sortable: true, title: t('colPortCaptain'), render: (p, s) => `<td>${s.portCaptains}</td>` });
      }
      if (showBotaVieja) {
        cols.push({
          key: 'totalBotaVieja',
          label: '👢',
          sortable: true,
          title: t('colBootAggTitle'),
          render: (p, s) => {
            const n = s.totalBotaVieja || 0;
            const w = s.botaViejaWins || 0;
            const cellTitle = w > 0 ? t('colBootCellWinsTitle', { n, w }) : t('colBootCellTitle', { n });
            return `<td title="${escapeHtml(cellTitle)}">${n}${w > 0 ? ` <span class="stat-sub-pct">(🏆${w})</span>` : ''}</td>`;
          }
        });
      }
      return cols;
    }

    function buildGlobalDiceCardHtml(games = []) {
      const withDice = (games || []).filter(g => g && g.diceLog && g.diceLog.total > 0 && g.diceLog.counts);
      if (!withDice.length) return '';
      const counts = { 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0, 10: 0, 11: 0, 12: 0 };
      let total = 0;
      withDice.forEach(g => {
        for (let n = 2; n <= 12; n++) {
          const v = Math.max(0, parseInt(g.diceLog.counts[n], 10) || 0);
          counts[n] += v;
          total += v;
        }
      });
      if (total <= 0) return '';
      const nums = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
      const hotNum = nums.reduce((best, n) => (counts[n] > counts[best] ? n : best), 7);
      const coldNum = nums.reduce((best, n) => (counts[n] < counts[best] ? n : best), 2);
      const sevensPct = ((counts[7] / total) * 100).toFixed(1);
      return `<div class="stats-chart-card stats-chart-card--wide mb-14">
        <div class="stats-chart-title">${escapeHtml(t('statsDiceTitle'))}</div>
        <div class="stats-chart-sub">${escapeHtml(t('statsDiceSub', {
          total,
          games: withDice.length,
          hot: hotNum,
          hotCount: counts[hotNum],
          cold: coldNum,
          coldCount: counts[coldNum],
          sevensPct
        }))}</div>
        ${buildDiceDistSvg(counts, total)}
      </div>`;
    }

    function renderStatsAggView() {
      const el = document.getElementById('sub-stats');
      if (appState.players.length === 0) {
        el.innerHTML = `<div class="empty-state">${escapeHtml(t('noStatsPlayers'))}<div class="empty-state-cta"><button type="button" class="btn btn-primary" data-jump-sub="players">${escapeHtml(t('ctaGoPlayers'))}</button></div></div>`;
        el.querySelector('[data-jump-sub="players"]')?.addEventListener('click', () => switchStatsSub('players'));
        return;
      }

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
      const groupOptionsHtml = `<option value="">${escapeHtml(t('allGroups'))}</option>`
        + appState.groups.map(g => `<option value="${escapeHtml(g.id)}" ${filters.groupId === g.id ? 'selected' : ''}>${escapeHtml(g.name)}</option>`).join('')
        + (hasUngrouped && appState.groups.length > 0 ? `<option value="__none__" ${filters.groupId === '__none__' ? 'selected' : ''}>${escapeHtml(t('noGroupOpt'))}</option>` : '');
      const expOptionsHtml = `<option value="">${escapeHtml(t('allExpansions'))}</option>`
        + expansionsPresent.map(exp => `<option value="${escapeHtml(exp)}" ${filters.expansion === exp ? 'selected' : ''}>${escapeHtml(tExpansion(exp))}</option>`).join('');

      const filterBarHtml = allGames.length > 0 ? `
        <div class="stats-filter-bar" id="statsFilterBar">
          <div class="stats-filter-field">
            <label for="statsFilterGroup">${escapeHtml(t('filterGroup'))}</label>
            <select id="statsFilterGroup">${groupOptionsHtml}</select>
          </div>
          <div class="stats-filter-field">
            <label for="statsFilterExp">${escapeHtml(t('filterExpansion'))}</label>
            <select id="statsFilterExp">${expOptionsHtml}</select>
          </div>
          <div class="stats-filter-field">
            <label for="statsFilterFrom">${escapeHtml(t('filterFrom'))}</label>
            <input type="date" id="statsFilterFrom" value="${escapeHtml(filters.dateFrom)}">
          </div>
          <div class="stats-filter-field">
            <label for="statsFilterTo">${escapeHtml(t('filterTo'))}</label>
            <input type="date" id="statsFilterTo" value="${escapeHtml(filters.dateTo)}">
          </div>
          <div class="stats-filter-meta">
            <span class="stats-filter-count" id="statsFilterCount">${t('showingGames', { shown: filteredGames.length, total: allGames.length, unit: allGames.length === 1 ? t('gameSingular') : t('gamePlural') })}</span>
            ${hasActiveFilters ? `<button type="button" class="edit-banner-cancel" id="btnClearStatsFilters">${escapeHtml(t('btnClearFilters'))}</button>` : ''}
          </div>
        </div>` : '';

      const allPlayerStatsMap = computeAllPlayerStatsMap(filteredGames);
      const emptyStats = _finalizePlayerAcc(_createEmptyPlayerAcc());
      const playerStats = appState.players.map(p => ({
        player: p,
        stats: allPlayerStatsMap.get(p.id) || emptyStats
      }));

      const visiblePlayerStats = hasActiveFilters
        ? playerStats.filter(item => item.stats.gamesPlayed > 0)
        : playerStats;

      const sortVisiblePlayerStats = () => {
        const dir = appState.statsSortDir === 'asc' ? 1 : -1;
        const key = appState.statsSortKey;
        visiblePlayerStats.sort((a, b) => {
          let cmp = 0;
          if (key === 'name') {
            cmp = a.player.name.toLowerCase().localeCompare(b.player.name.toLowerCase()) * dir;
          } else if (key === 'totalSettlements') {
            const valA = (a.stats.totalSettlementsBuilt * 1000) + a.stats.totalSettlements;
            const valB = (b.stats.totalSettlementsBuilt * 1000) + b.stats.totalSettlements;
            cmp = (valA - valB) * dir;
          } else {
            const valA = a.stats[key] ?? 0;
            const valB = b.stats[key] ?? 0;
            cmp = (valA - valB) * dir;
          }
          if (cmp !== 0) return cmp;
          return (b.stats.wins - a.stats.wins)
            || (b.stats.gamesPlayed - a.stats.gamesPlayed)
            || a.player.name.localeCompare(b.player.name);
        });
      };

      sortVisiblePlayerStats();

      const thSort = (key, label, title = '') => {
        const isActive = appState.statsSortKey === key;
        const arrow = isActive ? (appState.statsSortDir === 'asc' ? ' ▲' : ' ▼') : '';
        const activeClass = isActive ? ' class="sort-th-active"' : '';
        const ariaSort = isActive ? (appState.statsSortDir === 'asc' ? 'ascending' : 'descending') : 'none';
        return `<th data-sort-key="${key}" aria-sort="${ariaSort}" title="${escapeHtml(title || t('statsClickToSort'))}"${activeClass}><button type="button" class="sort-th-btn" data-sort-btn="${key}">${label}${arrow}</button></th>`;
      };

      const buildTableHeadRowHtml = () => visibleCols.map(c =>
        c.sortable ? thSort(c.key, c.label, c.title || '') : `<th${c.title ? ` title="${escapeHtml(c.title)}"` : ''}>${c.label}</th>`
      ).join('');

      const buildTableBodyRowsHtml = () => visiblePlayerStats.map(({ player: p, stats: s }) =>
        `<tr>${visibleCols.map(c => c.render(p, s)).join('')}</tr>`
      ).join('');

      if (allGames.length > 0 && filteredGames.length === 0) {
        el.innerHTML = `${filterBarHtml}<div class="empty-state">${escapeHtml(t('noFilteredGames'))}</div>`;
      } else {
        const activePlayers = visiblePlayerStats.filter(x => x.stats.gamesPlayed > 0).map(x => x.player);
        const matrixHtml = buildPlayerColorMatrixHtml(activePlayers, filteredGames);
        const h2hHtml = buildHeadToHeadHtml(activePlayers, filteredGames, h2hState);
        const pairColorUsageWithH2H = Boolean(matrixHtml && h2hHtml);
        const colorStatsData = computeColorStats(filteredGames);
        const chartsHtml = buildStatsChartsHtml(visiblePlayerStats, filteredGames, { omitColorUsage: pairColorUsageWithH2H, colorStatsData });
        const colorUsageRightHtml = pairColorUsageWithH2H ? buildColorUsageCardHtml(filteredGames, colorStatsData) : '';
        const depthRightHtml = (h2hHtml && colorUsageRightHtml)
          ? `<div class="stats-col-stack">${h2hHtml}${colorUsageRightHtml}</div>`
          : (h2hHtml || colorUsageRightHtml);
        const depthGridHtml = (matrixHtml || depthRightHtml)
          ? `<div class="stats-depth-grid">${matrixHtml}${depthRightHtml}</div>`
          : '';
        const globalDiceHtml = buildGlobalDiceCardHtml(filteredGames);

        el.innerHTML = `${filterBarHtml}${chartsHtml}${depthGridHtml}${globalDiceHtml}<div class="stats-table-wrap"><table class="data-table stats-sortable-table">
    <thead><tr>${buildTableHeadRowHtml()}</tr></thead>
    <tbody>${buildTableBodyRowsHtml()}</tbody></table></div>`;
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

      const bindH2HListeners = () => {
        const refreshH2H = () => {
          const card = document.getElementById('statsH2HCard');
          if (!card) return;
          const activePlayers = visiblePlayerStats.filter(x => x.stats.gamesPlayed > 0).map(x => x.player);
          card.outerHTML = buildHeadToHeadHtml(activePlayers, filteredGames, h2hState);
          bindH2HListeners();
        };
        document.getElementById('h2hSelectA')?.addEventListener('change', (ev) => {
          h2hState.a = ev.target.value;
          refreshH2H();
        });
        document.getElementById('h2hSelectB')?.addEventListener('change', (ev) => {
          h2hState.b = ev.target.value;
          refreshH2H();
        });
      };
      bindH2HListeners();

      const statsTable = el.querySelector('.stats-sortable-table');
      const statsThead = statsTable?.querySelector('thead');
      const statsTbody = statsTable?.querySelector('tbody');
      const statsWrap = el.querySelector('.stats-table-wrap');
      // Delegated click on <th> expands hitbox across icon-only columns and sorts in-place without rebuilding charts or resetting horizontal scroll
      statsThead?.addEventListener('click', (ev) => {
        const th = ev.target.closest('th[data-sort-key]');
        if (!th || !statsThead.contains(th)) return;
        const key = th.dataset.sortKey;
        if (!key) return;
        if (appState.statsSortKey === key) {
          appState.statsSortDir = appState.statsSortDir === 'desc' ? 'asc' : 'desc';
        } else {
          appState.statsSortKey = key;
          appState.statsSortDir = (key === 'name') ? 'asc' : 'desc';
        }
        const prevScrollLeft = statsWrap ? statsWrap.scrollLeft : 0;
        sortVisiblePlayerStats();
        const headRow = statsThead.querySelector('tr');
        if (headRow) headRow.innerHTML = buildTableHeadRowHtml();
        if (statsTbody) statsTbody.innerHTML = buildTableBodyRowsHtml();
        const nextBtn = statsThead.querySelector(`button[data-sort-btn="${key}"]`);
        nextBtn?.focus?.({ preventScroll: true });
        if (statsWrap) statsWrap.scrollLeft = prevScrollLeft;
      });
    }

    function updateBackupBadge() {
      if (typeof document === 'undefined') return;
      const btn = document.querySelector('#statsSubnav button[data-sub="backup"]');
      if (!btn) return;
      const unsaved = gamesSinceBackup();
      btn.textContent = unsaved > 0 ? `${t('subBackup')} (${unsaved})` : t('subBackup');
    }

    function buildMatchCardData(game) {
      if (!game) return null;
      const groupObj = game.groupId ? (appState.groups || []).find(gr => gr.id === game.groupId) : null;
      const boardLabel = game.boardId
        ? (tTemplateLabel(BOARD_TEMPLATES[game.boardId] || game.boardId) || game.boardLabel || '')
        : (game.boardLabel || '');
      const targetVp = game.targetVp || 10;
      const sortedEntries = [...(game.entries || [])]
        .sort((a, b) => (Number(!!b.winner) - Number(!!a.winner)) || ((b.points || 0) - (a.points || 0)))
        .map((e, idx) => {
          const pc = getPieceColorMeta(e.pieceColor);
          const playerObj = (appState.players || []).find(p => p.id === e.playerId);
          const personalTarget = targetVp + (e.botaVieja ? 1 : 0);
          const pct = personalTarget > 0 ? Math.round(((e.points || 0) / personalTarget) * 100) : 0;
          const tags = [];
          if (e.longestRoad) tags.push('🛣️');
          if (e.largestArmy) tags.push('⚔️');
          if (e.portCaptain) tags.push('⚓');
          if (e.metropolis) tags.push(`🏛️${e.metropolis}`);
          if (e.merchant) tags.push('💼');
          if (e.botaVieja) tags.push('👢');
          return {
            rank: idx + 1,
            name: e.name || (playerObj ? playerObj.name : 'Jugador'),
            points: e.points || 0,
            pct,
            winner: !!e.winner,
            colorHex: pc ? pc.hex : sanitizeColor(playerObj ? playerObj.color : '#8F6A1E'),
            colorLabel: pc ? `${tColor(pc)} [${tColorAbbr(pc)}]` : '',
            tags
          };
        });
      return {
        id: game.id,
        date: game.date || t('noDate'),
        expansionLabel: tExpansion(game.expansion || 'Catán Estándar'),
        boardLabel,
        groupName: groupObj ? groupObj.name : '',
        targetVp,
        seed: game.seed || '',
        boardId: game.boardId || '',
        boardSnapshot: game.boardSnapshot || null,
        diceTotal: (game.diceLog && game.diceLog.total) || 0,
        entries: sortedEntries
      };
    }

    function buildMiniBoardSvgForCard(cardData) {
      const snap = cardData.boardSnapshot;
      const tplId = (snap && snap.templateId) || cardData.boardId;
      if (!tplId || !BOARD_TEMPLATES[tplId]) return null;
      const rawSeed = (snap && snap.seed) || cardData.seed;
      if (!rawSeed && !snap) return null;
      try {
        const decoded = rawSeed ? decodeShareSeed(rawSeed) : { baseSeed: 'CARD', opts: null };
        const opts = (snap && snap.opts) || decoded.opts || { pipBalance: true };
        const board = generateBoard(tplId, opts, decoded.baseSeed || 'CARD');
        board.templateId = tplId;
        board.opts = opts;
        if (snap && Array.isArray(snap.res) && snap.res.length === board.hexes.length) {
          board.resourceAssignment = [...snap.res];
          board.numberAssignment = [...snap.num];
          if (Array.isArray(snap.ports) && snap.ports.length === board.ports.length) {
            board.ports.forEach((pt, i) => { pt.type = snap.ports[i]; });
          }
          if (typeof snap.robberHexId === 'number') board.robberHexId = snap.robberHexId;
        }
        const prevRot = appState.viewState.rotation;
        const prevGuide = appState.buildGuideStep;
        const prevHeat = appState.activeHeatmap;
        const prevPips = appState.activePipsOverlay;
        let rawSvg;
        try {
          appState.viewState.rotation = 0;
          appState.buildGuideStep = 0;
          appState.activeHeatmap = false;
          appState.activePipsOverlay = false;
          rawSvg = renderBoardSVG(board);
        } finally {
          appState.viewState.rotation = prevRot;
          appState.buildGuideStep = prevGuide;
          appState.activeHeatmap = prevHeat;
          appState.activePipsOverlay = prevPips;
        }
        return buildStandaloneBoardSvg(rawSvg);
      } catch (_) {
        return null;
      }
    }

    function drawRoundedRectPath(ctx, x, y, w, h, r) {
      const rad = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + rad, y);
      ctx.lineTo(x + w - rad, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
      ctx.lineTo(x + w, y + h - rad);
      ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
      ctx.lineTo(x + rad, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
      ctx.lineTo(x, y + rad);
      ctx.quadraticCurveTo(x, y, x + rad, y);
      ctx.closePath();
    }

    async function exportMatchCardPng(game) {
      if (typeof document === 'undefined') return false;
      const data = buildMatchCardData(game);
      if (!data) return false;

      const W = 1200, H = 675;
      const canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d');
      if (!ctx) return false;

      const miniSvg = buildMiniBoardSvgForCard(data);
      let boardImg = null;
      if (miniSvg) {
        boardImg = await new Promise((resolve) => {
          const blob = new Blob([miniSvg], { type: 'image/svg+xml;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          const img = new Image();
          img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
          img.onerror = () => { URL.revokeObjectURL(url); resolve(null); };
          img.src = url;
        });
      }

      // Fondo marino profundo + tarjeta de pergamino interior
      const bgGrad = ctx.createLinearGradient(0, 0, W, H);
      bgGrad.addColorStop(0, '#0B2E3B');
      bgGrad.addColorStop(1, '#124656');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      drawRoundedRectPath(ctx, 26, 26, W - 52, H - 52, 22);
      const cardGrad = ctx.createLinearGradient(0, 26, 0, H - 26);
      cardGrad.addColorStop(0, '#F7F0DC');
      cardGrad.addColorStop(1, '#E8DCBA');
      ctx.fillStyle = cardGrad;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#C89B3C';
      ctx.stroke();

      // Banda de cabecera oscura
      ctx.save();
      drawRoundedRectPath(ctx, 26, 26, W - 52, 118, 22);
      ctx.clip();
      ctx.fillStyle = '#0D3542';
      ctx.fillRect(26, 26, W - 52, 118);
      ctx.restore();
      ctx.fillStyle = '#E0B65A';
      ctx.fillRect(26, 142, W - 52, 4);

      const vpUnit = getLang() === 'en' ? 'VP' : 'PV';
      ctx.fillStyle = '#E0B65A';
      ctx.font = '700 18px Inter, system-ui, sans-serif';
      ctx.fillText(t('cardTitlePrefix').toUpperCase(), 58, 64);

      ctx.fillStyle = '#FAF6EC';
      ctx.font = '800 32px Fraunces, Georgia, serif';
      const headline = data.boardLabel ? `${data.expansionLabel} · ${data.boardLabel}` : data.expansionLabel;
      ctx.fillText(headline.slice(0, 56), 58, 108);

      const metaRight = [
        data.date,
        data.groupName ? `👥 ${data.groupName}` : '',
        `🎯 ${data.targetVp} ${vpUnit}`,
        data.diceTotal > 0 ? `🎲 ${data.diceTotal}` : ''
      ].filter(Boolean).join('  ·  ');
      ctx.fillStyle = '#C7DCE1';
      ctx.font = '600 17px Inter, system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(metaRight, W - 58, 66);
      ctx.textAlign = 'left';

      // Zona de clasificación (izquierda o ancho completo)
      const hasMapPanel = Boolean(boardImg);
      const listX = 56;
      const listW = hasMapPanel ? 610 : (W - 112);
      const listTop = 172;
      const entries = data.entries.slice(0, 8);
      const rowH = Math.min(58, Math.floor(420 / Math.max(1, entries.length)));

      entries.forEach((e, idx) => {
        const y = listTop + idx * (rowH + 8);
        drawRoundedRectPath(ctx, listX, y, listW, rowH, 12);
        ctx.fillStyle = e.winner ? 'rgba(224, 182, 90, 0.34)' : 'rgba(255, 255, 255, 0.56)';
        ctx.fill();
        ctx.lineWidth = e.winner ? 2.2 : 1;
        ctx.strokeStyle = e.winner ? '#9E6E14' : 'rgba(42, 38, 32, 0.14)';
        ctx.stroke();

        // Punto de color de ficha
        ctx.beginPath();
        ctx.arc(listX + 28, y + rowH / 2, 11, 0, Math.PI * 2);
        ctx.fillStyle = e.colorHex;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = 'rgba(42, 38, 32, 0.45)';
        ctx.stroke();

        // Posición y nombre
        ctx.fillStyle = '#1F1B16';
        ctx.font = e.winner ? '800 22px Inter, system-ui, sans-serif' : '700 20px Inter, system-ui, sans-serif';
        const prefix = e.winner ? '🏆 ' : `#${e.rank} `;
        ctx.fillText(`${prefix}${e.name}`.slice(0, 26), listX + 52, y + rowH / 2 + 7);

        // Puntos e insignias a la derecha
        ctx.textAlign = 'right';
        ctx.fillStyle = e.winner ? '#6E4F12' : '#2A2620';
        ctx.font = '800 22px Inter, system-ui, sans-serif';
        const scoreStr = `${e.points} ${vpUnit} (${e.pct}%)`;
        ctx.fillText(scoreStr, listX + listW - 18, y + rowH / 2 + 7);
        if (e.tags.length > 0) {
          ctx.font = '600 15px Inter, system-ui, sans-serif';
          ctx.fillStyle = '#5B5240';
          ctx.fillText(e.tags.join(' '), listX + listW - 185, y + rowH / 2 + 6);
        }
        ctx.textAlign = 'left';
      });

      // Panel derecho con miniatura del tablero
      if (hasMapPanel) {
        const mapX = 696, mapY = 172, mapW = 448, mapH = 418;
        drawRoundedRectPath(ctx, mapX, mapY, mapW, mapH, 16);
        ctx.fillStyle = '#0D3542';
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = '#C89B3C';
        ctx.stroke();

        const innerPad = 14;
        const availW = mapW - innerPad * 2;
        const availH = mapH - innerPad * 2 - (data.seed ? 26 : 0);
        const scale = Math.min(availW / boardImg.width, availH / boardImg.height);
        const dw = boardImg.width * scale;
        const dh = boardImg.height * scale;
        const dx = mapX + (mapW - dw) / 2;
        const dy = mapY + innerPad + (availH - dh) / 2;
        ctx.drawImage(boardImg, dx, dy, dw, dh);

        if (data.seed) {
          ctx.fillStyle = '#E0B65A';
          ctx.font = '700 13px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(data.seed.slice(0, 44), mapX + mapW / 2, mapY + mapH - 12);
          ctx.textAlign = 'left';
        }
      }

      // Pie de tarjeta
      ctx.fillStyle = '#6B604C';
      ctx.font = '600 13px Inter, system-ui, sans-serif';
      ctx.fillText(t('cardFooter'), 56, H - 44);

      return new Promise((resolve) => {
        canvas.toBlob(async (blob) => {
          if (!blob) {
            showToast(t('toastCardError'), 'error', 3500);
            resolve(false);
            return;
          }
          const filename = `partida-catan-${(data.date || 'resultado').replace(/[^0-9A-Za-z_-]/g, '-')}.png`;
          const isTouch = typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
          if (isTouch && typeof navigator !== 'undefined' && typeof navigator.canShare === 'function' && typeof File === 'function') {
            try {
              const file = new File([blob], filename, { type: 'image/png' });
              if (navigator.canShare({ files: [file] })) {
                await navigator.share({ title: headline, files: [file] });
                resolve(true);
                return;
              }
            } catch (shareErr) {
              if (shareErr && shareErr.name === 'AbortError') {
                resolve(true);
                return;
              }
            }
          }
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.download = filename;
          link.href = url;
          link.click();
          setTimeout(() => URL.revokeObjectURL(url), 1500);
          showToast(t('toastCardExported'), 'ok', 2800);
          resolve(true);
        }, 'image/png');
      });
    }

    function switchStatsSub(sub) {
      appState.lastStatsSub = sub;
      document.querySelectorAll('#statsSubnav button').forEach(b => {
        const active = b.dataset.sub === sub;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
        b.setAttribute('tabindex', active ? '0' : '-1');
      });
      ['players', 'groups', 'newgame', 'history', 'stats', 'backup'].forEach(s => {
        document.getElementById('sub-' + s).style.display = s === sub ? '' : 'none';
      });
      updateBackupBadge();
      if (sub === 'backup') renderBackupView();
      if (sub === 'players') { appState.editingPlayerId = null; renderPlayersView(); }
      if (sub === 'groups') { appState.editingGroupId = null; renderGroupsView(); }
      if (sub === 'newgame') renderNewGameView();
      if (sub === 'history') renderHistoryView();
      if (sub === 'stats') renderStatsAggView();
    }

    function initStatsListeners() {
      if (_statsListenersInitialized) return;
      _statsListenersInitialized = true;
      document.querySelectorAll('#statsSubnav button').forEach(btn => btn.addEventListener('click', () => {
        if (btn.dataset.sub === 'newgame') {
          appState.editingGameId = null;
          appState.newGameDraft = null;
        }
        switchStatsSub(btn.dataset.sub);
      }));
      document.getElementById('statsSubnav')?.addEventListener('keydown', (e) => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
        const tabs = [...document.querySelectorAll('#statsSubnav button[role="tab"]')];
        const idx = tabs.indexOf(document.activeElement);
        if (idx === -1) return;
        e.preventDefault();
        let nextIdx = idx;
        if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') nextIdx = 0;
        else if (e.key === 'End') nextIdx = tabs.length - 1;
        tabs[nextIdx].focus();
        tabs[nextIdx].click();
      });
    }

    // >>> MODULE: src/ui/cloudUi.js
    // ============================================================
    // INTERFAZ DE CUENTA Y SINCRONIZACIÓN LOCAL-FIRST EN LA NUBE (V7)
    // ============================================================

    let _cloudUiInitialized = false;
    let _cloudPrevFocus = null;
    let _authMode = 'signin'; // 'signin' | 'signup'

    function _formatCloudStatusBadge(state) {
      if (state.status === 'syncing') return { cls: 'cloud-badge is-syncing', text: t('cloudStatusSyncing') };
      if (state.status === 'error') return { cls: 'cloud-badge is-error', text: t('cloudStatusError') };
      if (state.status === 'pending') return { cls: 'cloud-badge is-pending', text: t('cloudStatusPending', { n: state.pendingCount }) };
      if (state.user) return { cls: 'cloud-badge is-ok', text: t('cloudStatusSynced') };
      if (state.status === 'unconfigured') return { cls: 'cloud-badge is-local', text: t('cloudStatusLocal') };
      return { cls: 'cloud-badge is-local', text: t('cloudStatusLocal') };
    }

    function closeCloudAuthModal() {
      if (typeof document === 'undefined') return;
      const overlay = document.getElementById('cloudAuthModalOverlay');
      if (!overlay) return;
      overlay.style.display = 'none';
      if (_cloudPrevFocus && typeof _cloudPrevFocus.focus === 'function') {
        try { _cloudPrevFocus.focus({ preventScroll: true }); } catch (_) {}
      }
      _cloudPrevFocus = null;
    }

    function openCloudAuthModal(mode = 'signin') {
      if (typeof document === 'undefined') return;
      const overlay = document.getElementById('cloudAuthModalOverlay');
      if (!overlay) return;
      _authMode = mode === 'signup' ? 'signup' : 'signin';
      _cloudPrevFocus = document.activeElement;
      _syncAuthModalCopy();
      overlay.style.display = 'flex';
      const emailIn = document.getElementById('cloudEmailInput');
      if (emailIn) emailIn.focus({ preventScroll: true });
    }

    function _syncAuthModalCopy() {
      const titleEl = document.getElementById('cloudAuthTitle');
      const submitBtn = document.getElementById('btnCloudEmailSubmit');
      const toggleBtn = document.getElementById('btnCloudToggleAuthMode');
      const errEl = document.getElementById('cloudAuthError');
      if (titleEl) titleEl.textContent = _authMode === 'signup' ? t('cloudAuthSignUpTitle') : t('cloudAuthSignInTitle');
      if (submitBtn) submitBtn.textContent = _authMode === 'signup' ? t('cloudBtnCreateAccount') : t('cloudBtnSignInEmail');
      if (toggleBtn) toggleBtn.textContent = _authMode === 'signup' ? t('cloudSwitchToSignIn') : t('cloudSwitchToSignUp');
      if (errEl) { errEl.textContent = ''; errEl.style.display = 'none'; }
    }

    function _showAuthError(msg) {
      const errEl = document.getElementById('cloudAuthError');
      if (!errEl) return;
      errEl.textContent = msg;
      errEl.style.display = 'block';
    }

    function _syncCloudTabIndicators(state) {
      if (typeof document === 'undefined') return;
      const statsTab = document.querySelector('#topTabs button[data-tab="stats"]');
      if (statsTab) {
        let dot = statsTab.querySelector('.cloud-tab-dot');
        const mode = state.user
          ? (state.status === 'error' ? 'error' : (state.pendingCount > 0 ? 'pending' : ''))
          : '';
        if (mode) {
          if (!dot) {
            dot = document.createElement('span');
            dot.className = 'cloud-tab-dot';
            dot.setAttribute('aria-hidden', 'true');
            statsTab.appendChild(dot);
          }
          dot.dataset.state = mode;
          statsTab.title = mode === 'error'
            ? t('cloudStatusError')
            : t('cloudStatusPending', { n: state.pendingCount });
        } else if (dot) {
          dot.remove();
          statsTab.removeAttribute('title');
        }
      }
      const backupBtn = document.querySelector('#statsSubnav button[data-sub="backup"]');
      if (backupBtn && state.user) {
        if (state.status === 'error') backupBtn.dataset.cloudState = 'error';
        else if (state.pendingCount > 0) backupBtn.dataset.cloudState = 'pending';
        else backupBtn.dataset.cloudState = 'ok';
      } else if (backupBtn) {
        delete backupBtn.dataset.cloudState;
      }
    }

    function renderCloudSyncCard() {
      if (typeof document === 'undefined') return;
      const state = getCloudSyncState();
      _syncCloudTabIndicators(state);
      const host = document.getElementById('cloudSyncCardHost');
      if (!host) return;

      // En modo archivo local (file://), ocultar completamente para mantener 0 ruido offline
      if (!state.supportedOrigin) {
        host.innerHTML = '';
        return;
      }

      const badge = _formatCloudStatusBadge(state);
      const locale = getLang() === 'en' ? 'en-US' : 'es-MX';
      const lastSyncTxt = state.lastSyncAt ? new Date(state.lastSyncAt).toLocaleString(locale) : t('backupNever');

      if (!state.configured) {
        host.innerHTML = `
          <div class="game-card backup-card cloud-card">
            <div class="cloud-card-head">
              <h2 class="backup-title">${escapeHtml(t('cloudTitle'))}</h2>
              <span class="${badge.cls}" aria-live="polite">${escapeHtml(badge.text)}</span>
            </div>
            <p class="backup-text">${escapeHtml(t('cloudUnconfiguredHint'))}</p>
            <p class="cloud-privacy-link"><a href="./privacy.html" target="_blank" rel="noopener">${escapeHtml(t('cloudPrivacyLink'))}</a></p>
          </div>`;
        return;
      }

      if (!state.user) {
        host.innerHTML = `
          <div class="game-card backup-card cloud-card">
            <div class="cloud-card-head">
              <h2 class="backup-title">${escapeHtml(t('cloudTitle'))}</h2>
              <span class="${badge.cls}" aria-live="polite">${escapeHtml(badge.text)}</span>
            </div>
            <p class="backup-text">${escapeHtml(t('cloudDesc'))}</p>
            <div class="cloud-actions">
              <button type="button" class="btn btn-primary" id="btnCloudGoogle">${escapeHtml(t('cloudBtnGoogle'))}</button>
              <button type="button" class="btn btn-secondary" id="btnCloudEmail">${escapeHtml(t('cloudBtnEmail'))}</button>
            </div>
            <p class="cloud-privacy-link"><a href="./privacy.html" target="_blank" rel="noopener">${escapeHtml(t('cloudPrivacyLink'))}</a></p>
          </div>`;

        document.getElementById('btnCloudGoogle')?.addEventListener('click', async () => {
          try {
            await signInCloudWithGoogle();
            showToast(t('cloudToastSignedIn'), 'ok', 3500);
          } catch (err) {
            showToast(t('cloudToastAuthErr', { msg: err?.message || '' }), 'error', 6000);
          }
        });
        document.getElementById('btnCloudEmail')?.addEventListener('click', () => openCloudAuthModal('signin'));
        return;
      }

      const userLabel = state.user.displayName || state.user.email || state.user.uid;
      const userSub = state.user.displayName && state.user.email ? ` (${state.user.email})` : '';
      const errLine = state.lastError
        ? `<p class="cloud-err-note" role="alert">${escapeHtml(state.lastError)}</p>`
        : '';
      const conflictLine = state.conflicts.length > 0
        ? `<p class="cloud-meta-note">${escapeHtml(t('cloudConflictsNote', { n: state.conflicts.length }))}</p>`
        : '';

      host.innerHTML = `
        <div class="game-card backup-card cloud-card">
          <div class="cloud-card-head">
            <h2 class="backup-title">${escapeHtml(t('cloudTitle'))}</h2>
            <span class="${badge.cls}" aria-live="polite">${escapeHtml(badge.text)}</span>
          </div>
          <p class="backup-text">
            <b>${escapeHtml(userLabel)}</b>${escapeHtml(userSub)}<br>
            ${escapeHtml(t('cloudLastSync'))}: <b>${escapeHtml(lastSyncTxt)}</b>
            ${state.pendingCount > 0 ? ` · ${escapeHtml(t('cloudStatusPending', { n: state.pendingCount }))}` : ''}
          </p>
          ${errLine}
          ${conflictLine}
          <label class="checkbox-row cloud-prefs-toggle">
            <input type="checkbox" id="cbCloudSyncPrefs" ${state.syncPrefs ? 'checked' : ''}>
            <span>${escapeHtml(t('cloudSyncPrefsLabel'))}</span>
          </label>
          <div class="cloud-actions">
            <button type="button" class="btn btn-primary" id="btnCloudSyncNow" ${state.status === 'syncing' ? 'disabled' : ''}>${escapeHtml(t('cloudBtnSyncNow'))}</button>
            <button type="button" class="btn btn-secondary" id="btnCloudSignOut">${escapeHtml(t('cloudBtnSignOut'))}</button>
            <button type="button" class="btn btn-secondary cloud-danger-btn" id="btnCloudDeleteAccount">${escapeHtml(t('cloudBtnDeleteAccount'))}</button>
          </div>
          <p class="cloud-privacy-link"><a href="./privacy.html" target="_blank" rel="noopener">${escapeHtml(t('cloudPrivacyLink'))}</a></p>
        </div>`;

      document.getElementById('cbCloudSyncPrefs')?.addEventListener('change', (ev) => {
        setCloudSyncPrefsEnabled(!!ev.target.checked);
      });
      document.getElementById('btnCloudSyncNow')?.addEventListener('click', async () => {
        const res = await syncNow();
        if (res && res.ok) showToast(t('cloudToastSynced'), 'ok', 2800);
        else if (res && res.offline) showToast(t('cloudToastOffline'), 'warn', 3500);
      });
      document.getElementById('btnCloudSignOut')?.addEventListener('click', async () => {
        const clearLocal = typeof confirm === 'function' ? confirm(t('cloudSignOutClearPrompt')) : false;
        await signOutCloud({ clearLocalData: clearLocal });
        showToast(t('cloudToastSignedOut'), 'info', 3000);
      });
      document.getElementById('btnCloudDeleteAccount')?.addEventListener('click', async () => {
        if (typeof confirm === 'function' && !confirm(t('cloudDeleteConfirm'))) return;
        try {
          await deleteCloudAccountAndData();
          showToast(t('cloudToastDeleted'), 'ok', 4500);
        } catch (err) {
          showToast(t('cloudToastAuthErr', { msg: err?.message || '' }), 'error', 6500);
        }
      });
    }

    async function initCloudUi({ onRefreshViews = null, onApplyPrefs = null } = {}) {
      registerBackupCloudRenderer(renderCloudSyncCard);

      if (!_cloudUiInitialized && typeof document !== 'undefined') {
        _cloudUiInitialized = true;
        const overlay = document.getElementById('cloudAuthModalOverlay');
        if (overlay) {
          document.getElementById('btnCloseCloudAuthModal')?.addEventListener('click', closeCloudAuthModal);
          overlay.addEventListener('click', (e) => {
            if (e.target === overlay) closeCloudAuthModal();
          });
          overlay.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
              e.preventDefault();
              closeCloudAuthModal();
              return;
            }
            if (overlay.style.display && overlay.style.display !== 'none') {
              handleModalFocusTrap(overlay, e);
            }
          });
          document.getElementById('btnCloudToggleAuthMode')?.addEventListener('click', () => {
            _authMode = _authMode === 'signin' ? 'signup' : 'signin';
            _syncAuthModalCopy();
          });
          document.getElementById('btnCloudForgotPwd')?.addEventListener('click', async () => {
            const email = (document.getElementById('cloudEmailInput')?.value || '').trim();
            if (!email) { _showAuthError(t('cloudErrNeedEmail')); return; }
            try {
              await sendCloudPasswordReset(email);
              showToast(t('cloudToastResetSent'), 'ok', 4500);
            } catch (err) {
              _showAuthError(err?.message || t('cloudErrGeneric'));
            }
          });
          document.getElementById('cloudAuthForm')?.addEventListener('submit', async (ev) => {
            ev.preventDefault();
            const email = (document.getElementById('cloudEmailInput')?.value || '').trim();
            const pwd = document.getElementById('cloudPasswordInput')?.value || '';
            if (!email || pwd.length < 6) {
              _showAuthError(t('cloudErrCredentials'));
              return;
            }
            const submitBtn = document.getElementById('btnCloudEmailSubmit');
            if (submitBtn) submitBtn.disabled = true;
            try {
              await signInCloudWithEmail(email, pwd, { createAccount: _authMode === 'signup' });
              closeCloudAuthModal();
              showToast(t('cloudToastSignedIn'), 'ok', 3500);
            } catch (err) {
              _showAuthError(err?.message || t('cloudErrGeneric'));
            } finally {
              if (submitBtn) submitBtn.disabled = false;
            }
          });
        }

        onCloudSyncStateChange(() => {
          renderCloudSyncCard();
        });
      }

      await initCloudSync({
        onDataUpdated: () => {
          if (typeof onRefreshViews === 'function') onRefreshViews();
          renderCloudSyncCard();
        },
        onPrefsUpdated: (prefs) => {
          if (typeof onApplyPrefs === 'function') onApplyPrefs(prefs);
        },
        onCollisionPrompt: async (collisions) => {
          if (typeof confirm !== 'function') return true;
          const names = collisions.map(c => c.name).slice(0, 5).join(', ');
          return confirm(t('cloudMergeNameCollisionPrompt', { names }));
        }
      });
      renderCloudSyncCard();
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

    let _pwaSupportInitialized = false;
    let _languageSwitcherInitialized = false;

    function initPwaSupport() {
      if (_pwaSupportInitialized) return;
      if (typeof window === 'undefined' || !window.location) return;
      _pwaSupportInitialized = true;
      const proto = window.location.protocol;
      const host = window.location.hostname;
      const isPwaOrigin = proto === 'https:' || host === 'localhost' || host === '127.0.0.1';

      if (isPwaOrigin && typeof navigator !== 'undefined' && navigator.storage) {
        if (typeof navigator.storage.persisted === 'function') {
          navigator.storage.persisted()
            .then((already) => {
              appState.storagePersisted = !!already;
              if (!already && typeof navigator.storage.persist === 'function') {
                return navigator.storage.persist().then((granted) => {
                  appState.storagePersisted = !!granted;
                });
              }
            })
            .catch(() => { appState.storagePersisted = false; });
        } else if (typeof navigator.storage.persist === 'function') {
          navigator.storage.persist()
            .then((granted) => { appState.storagePersisted = !!granted; })
            .catch(() => { appState.storagePersisted = false; });
        }
      }

      if (isPwaOrigin && typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
        let hadController = Boolean(navigator.serviceWorker.controller);
        navigator.serviceWorker.register('./sw.js', { scope: './' }).catch((err) => {
          console.warn('No se pudo registrar el Service Worker:', err);
        });
        navigator.serviceWorker.addEventListener('controllerchange', () => {
          if (hadController) {
            const host = typeof document !== 'undefined' ? document.getElementById('toastHost') : null;
            if (host) {
              const el = document.createElement('div');
              el.className = 'toast toast-ok toast-with-action';
              el.setAttribute('role', 'status');
              const txt = document.createElement('span');
              txt.textContent = t('toastSwUpdated');
              const btn = document.createElement('button');
              btn.type = 'button';
              btn.className = 'toast-action-btn';
              btn.textContent = t('btnReloadNow');
              btn.addEventListener('click', (ev) => {
                ev.stopPropagation();
                const hasActiveNewGame = Boolean(document.querySelector('#sub-newgame #ngStatsTable tr[data-player-row]'));
                if (hasActiveNewGame && typeof confirm === 'function' && !confirm(t('confirmReloadWithDraft'))) return;
                window.location.reload();
              });
              el.appendChild(txt);
              el.appendChild(btn);
              host.appendChild(el);
              setTimeout(() => el.remove(), 15000);
            } else {
              showToast(t('toastSwUpdated'), 'ok', 8000);
            }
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
        showToast(t('toastPwaInstalled'), 'ok', 3500);
      });
    }

    function refreshAllLanguageUI() {
      applyStaticTranslations();
      renderExpansionSeg();
      renderFamilySeg();
      renderPlayerCountSeg();
      renderFishermenSeg();
      renderPortPlacementSeg();
      renderCkModule();
      renderVariantsModule();
      renderRecentMaps();
      renderBuildGuideBar();
      updateEditToolbarUI();
      syncShortcutsToggleUI();
      applyDarkTheme(appState.darkTheme, { persist: false, silent: true });
      const ttOverlay = typeof document !== 'undefined' ? document.getElementById('tabletopModalOverlay') : null;
      if (ttOverlay && ttOverlay.style.display && ttOverlay.style.display !== 'none') {
        renderTabletopModal();
      }
      if (appState.currentBoard) {
        renderCurrentBoard();
        renderBoardStats(appState.currentBoard);
        renderLegend(appState.currentBoard);
        renderDiceStrip(appState.currentBoard);
      } else {
        updateSidebarSummaries();
      }
      const activeSubBtn = typeof document !== 'undefined'
        ? document.querySelector('#statsSubnav button.active')
        : null;
      if (activeSubBtn && activeSubBtn.dataset.sub) {
        if (activeSubBtn.dataset.sub === 'newgame') captureNewGameDraft();
        switchStatsSub(activeSubBtn.dataset.sub);
      }
      updateBackupBadge();
    }

    function initLanguageSwitcher() {
      if (_languageSwitcherInitialized) return;
      if (typeof document === 'undefined') return;
      _languageSwitcherInitialized = true;
      document.querySelectorAll('#langSwitcher button[data-lang]').forEach(btn => {
        btn.addEventListener('click', () => {
          const next = btn.dataset.lang;
          if (!next || next === appState.lang) return;
          setLang(next);
          saveKey('catan_lang', next, { silent: true });
          schedulePrefsSync();
          refreshAllLanguageUI();
        });
      });
    }

    // ============================================================
    // INICIALIZACIÓN
    // ============================================================
    (async function init() {
      try {
        const savedLang = await loadKey('catan_lang', null);
        setLang(savedLang || detectInitialLang());
        applyStaticTranslations();
        initLanguageSwitcher();
        initPwaSupport();
        const savedHc = await loadKey('catan_high_contrast', false);
        applyHighContrast(!!savedHc, { persist: false, silent: true });
        const savedDark = await loadKey('catan_dark_mode', false);
        applyDarkTheme(!!savedDark, { persist: false, silent: true });
        const savedShortcuts = await loadKey('catan_shortcuts_enabled', true);
        appState.shortcutsEnabled = savedShortcuts !== false;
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
        initQrModal();
        initTabletopModal({
          onHighlightChange: renderDiceStrip,
          onRegisterNewGame: (playerIds) => registerMatchFromCurrentBoard({ onSwitchStatsSub: switchStatsSub, preselectedPlayerIds: playerIds }),
          onSavedToExistingGame: () => {
            updateBackupBadge();
            const activeSubBtn = typeof document !== 'undefined'
              ? document.querySelector('#statsSubnav button.active')
              : null;
            if (activeSubBtn && (activeSubBtn.dataset.sub === 'history' || activeSubBtn.dataset.sub === 'stats')) {
              switchStatsSub(activeSubBtn.dataset.sub);
            }
          }
        });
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
        const refreshActiveStatsSub = () => {
          const activeSubBtn = typeof document !== 'undefined'
            ? document.querySelector('#statsSubnav button.active')
            : null;
          if (activeSubBtn && activeSubBtn.dataset.sub) {
            if (activeSubBtn.dataset.sub === 'newgame') captureNewGameDraft();
            switchStatsSub(activeSubBtn.dataset.sub);
          }
          updateBackupBadge();
        };
        initCrossTabSync(refreshActiveStatsSub);
        await initCloudUi({
          onRefreshViews: refreshActiveStatsSub,
          onApplyPrefs: (prefs) => {
            if (!prefs || typeof prefs !== 'object') return;
            let langChanged = false;
            if ((prefs.lang === 'es' || prefs.lang === 'en') && prefs.lang !== appState.lang) {
              setLang(prefs.lang);
              saveKey('catan_lang', prefs.lang, { silent: true });
              langChanged = true;
            }
            if (typeof prefs.darkTheme === 'boolean' && prefs.darkTheme !== appState.darkTheme) {
              applyDarkTheme(prefs.darkTheme, { persist: true, silent: true });
            }
            if (typeof prefs.highContrast === 'boolean' && prefs.highContrast !== appState.highContrast) {
              applyHighContrast(prefs.highContrast, { persist: true, silent: true });
            }
            if (typeof prefs.shortcutsEnabled === 'boolean') {
              appState.shortcutsEnabled = prefs.shortcutsEnabled;
              saveKey('catan_shortcuts_enabled', prefs.shortcutsEnabled, { silent: true });
              syncShortcutsToggleUI();
            }
            applyTimerPrefsFromCloud(prefs);
            if (langChanged) refreshAllLanguageUI();
          }
        });
        const initialSub = appState.games.length > 0
          ? 'stats'
          : (appState.players.length > 0 ? 'newgame' : 'players');
        switchStatsSub(initialSub);
      } catch (err) {
        console.error('INIT ERROR:', err);
        if (typeof document !== 'undefined') {
          const msg = t('initErrorMsg');
          const statsBox = document.getElementById('statsBox');
          if (statsBox) {
            statsBox.innerHTML = '';
            const span = document.createElement('span');
            span.textContent = `⚠️ ${msg} (${err?.message || 'Error'}) `;
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'btn btn-secondary';
            btn.style.marginLeft = '8px';
            btn.textContent = t('btnReloadNow');
            btn.addEventListener('click', () => window.location.reload());
            statsBox.appendChild(span);
            statsBox.appendChild(btn);
          }
          showToast(`⚠️ ${msg}`, 'error', 12000);
        }
      }
    })();
