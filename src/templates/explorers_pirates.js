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

export const EP_TEMPLATES = {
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
