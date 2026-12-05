// ============================================================
// PLANTILLAS: CATÁN BÁSICO (3–4 Y 5–6 JUGADORES)
// ============================================================

// Las 6 piezas físicas del marco de Catán Básico 6.ª ed. (CN3081, págs. 4–5 y 11)
// Cada pieza cubre exactamente 5 aristas costeras en sentido horario y tiene puertos impresos inseparables.
export const BASE_FRAME_PIECES = [
  { id: 'B1', ports: [{ offset: 0, type: 'generic' }, { offset: 3, type: 'sheep' }] },
  { id: 'B2', ports: [{ offset: 2, type: 'generic' }] },
  { id: 'B3', ports: [{ offset: 0, type: 'generic' }, { offset: 3, type: 'brick' }] },
  { id: 'B4', ports: [{ offset: 2, type: 'wood' }] },
  { id: 'B5', ports: [{ offset: 0, type: 'generic' }, { offset: 3, type: 'wheat' }] },
  { id: 'B6', ports: [{ offset: 2, type: 'ore' }] }
];

// Las 4 piezas pequeñas de extensión de Catán 5–6 Jugadores 6.ª ed. (CN3082, págs. 2 y 4 · 2 aristas c/u)
export const EXT56_FRAME_PIECES = [
  { id: 'X_blank1',  ports: [] },
  { id: 'X_sheep',   ports: [{ offset: 0, type: 'sheep' }] },
  { id: 'X_generic', ports: [{ offset: 1, type: 'generic' }] },
  { id: 'X_blank2',  ports: [] }
];

// Las 2 piezas pequeñas adicionales sin puerto de Mercaderes y Bárbaros 5–6j (CN3090, pág. 10–11 · 2 aristas c/u)
export const TB6_EXTRA_FRAME_PIECES = [
  { id: 'TB_blank1', ports: [] },
  { id: 'TB_blank2', ports: [] }
];

export const FRAME_LAYOUT_BASE4 = {
  startEdge: { r: 0, c: 0, dir: 'NW' },
  slots: ['base', 'base', 'base', 'base', 'base', 'base'],
  basePieces: BASE_FRAME_PIECES,
  extPieces: [],
  fixedOrder: ['B1', 'B2', 'B3', 'B4', 'B5', 'B6']
};

export const FRAME_LAYOUT_BASE6 = {
  startEdge: { r: 0, c: 0, dir: 'NW' },
  slots: ['base', 'base', 'ext', 'base', 'ext', 'base', 'base', 'ext', 'base', 'ext'],
  basePieces: BASE_FRAME_PIECES,
  extPieces: EXT56_FRAME_PIECES,
  fixedOrder: ['B1', 'B2', 'X_blank1', 'B3', 'X_sheep', 'B4', 'B5', 'X_generic', 'B6', 'X_blank2']
};

export const FRAME_LAYOUT_TB6_37 = {
  startEdge: { r: 0, c: 0, dir: 'NW' },
  slots: ['base', 'ext', 'base', 'ext', 'base', 'ext', 'base', 'ext', 'base', 'ext', 'base', 'ext'],
  basePieces: BASE_FRAME_PIECES,
  extPieces: [...EXT56_FRAME_PIECES, ...TB6_EXTRA_FRAME_PIECES],
  fixedOrder: ['B6', 'TB_blank1', 'B1', 'X_blank1', 'B2', 'X_sheep', 'B4', 'TB_blank2', 'B3', 'X_blank2', 'B5', 'X_generic']
};

export const BASE_TEMPLATES = {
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
