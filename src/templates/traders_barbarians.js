// ============================================================
// PLANTILLAS: MERCADERES Y BÁRBAROS (ESCENARIOS 1–5)
// ============================================================
import { FRAME_LAYOUT_BASE4, FRAME_LAYOUT_BASE6, FRAME_LAYOUT_TB6_37 } from './base.js';

export const TB_TEMPLATES = {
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
