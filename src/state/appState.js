// ============================================================
// ESTADO COMPARTIDO DE LA APLICACIÓN (UI + SESIÓN)
// ============================================================
export const appState = {
  lang: 'es',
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
