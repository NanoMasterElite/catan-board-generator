// ============================================================
// PLANTILLAS: NAVEGANTES + MERCADERES Y BÁRBAROS (6.ª ED. 2025)
// 17 combinaciones oficiales (27 plantillas 3–4 jugadores)
// ============================================================
export const SEAFARERS_TB_TEMPLATES = {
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
