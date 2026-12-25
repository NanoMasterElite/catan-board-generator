// ============================================================
// ESTADO COMPARTIDO DE LA APLICACIÓN (UI + SESIÓN)
// ============================================================
export const appState = {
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
  playerAvatars: {},           // { [playerId]: dataUrl } — SOLO IndexedDB local, nunca se sube a la nube
  shareCardShowAvatars: false, // false = solo punto de color en tarjeta PNG compartible (privacidad por defecto)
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
  newGameLayoutMode: null,     // null = auto (tarjetas en móvil <=640px, tabla en escritorio) | 'table' | 'cards'
  boardFocusMode: false,       // true = modo pantalla completa / foco del tablero
  lastStatsSub: null,          // recuerda la última subpestaña visitada en Jugadores y Partidas
  statsSortKey: 'gamesPlayed',
  statsSortDir: 'desc',
  statsFilters: { groupId: '', expansion: '', dateFrom: '', dateTo: '' },
  historyFilters: { groupId: '', expansion: '', query: '' },
  statsH2H: { a: '', b: '' }
};
