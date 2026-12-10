// ============================================================
// PLANTILLAS: NAVEGANTES 6.ª ED. (ESCENARIOS 1–9, 3/4/5–6 JUG.)
// ============================================================
export const SEAFARERS_TEMPLATES = {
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
