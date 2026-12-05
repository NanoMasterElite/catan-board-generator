// ============================================================
// PLANTILLAS: MERCADERES Y BÁRBAROS (ESCENARIOS 1–5)
// ============================================================
import { FRAME_LAYOUT_BASE4, FRAME_LAYOUT_BASE6, FRAME_LAYOUT_TB6_37 } from './base.js';

export const TB_TEMPLATES = {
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
