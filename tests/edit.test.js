#!/usr/bin/env node
/**
 * Pruebas unitarias de Bloque B (Edición manual, validación de reglas,
 * recálculo de equilibrio, Deshacer/Rehacer y filtrado de terrenos por plantilla).
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');
const { performance } = require('perf_hooks');

const ROOT = path.resolve(__dirname, '..');
const code = fs.readFileSync(path.join(ROOT, 'main_monolith_v6.js'), 'utf8');

const elements = new Map();
function makeEl(id) {
  return {
    id,
    value: '',
    checked: false,
    disabled: false,
    innerHTML: '',
    textContent: '',
    style: {},
    dataset: {},
    classList: { toggle() {}, add() {}, remove() {} },
    addEventListener() {},
    querySelector() { return makeEl(id + ':child'); },
    querySelectorAll() { return []; },
    appendChild() {},
    setAttribute() {},
    remove() {}
  };
}
function getEl(id) {
  if (!elements.has(id)) elements.set(id, makeEl(id));
  return elements.get(id);
}

const sandbox = {
  console,
  Set,
  Map,
  Math,
  Date,
  JSON,
  Array,
  Object,
  Number,
  String,
  Boolean,
  RegExp,
  Error,
  URLSearchParams,
  performance,
  setTimeout: () => 0,
  clearTimeout: () => {},
  setInterval: () => 0,
  clearInterval: () => {},
  localStorage: { _m: new Map(), getItem(k) { return this._m.get(k) ?? null; }, setItem(k, v) { this._m.set(k, String(v)); } },
  window: { location: { search: '', hash: '' }, addEventListener() {} },
  document: {
    getElementById: getEl,
    querySelector: () => makeEl('qs'),
    querySelectorAll: () => [],
    addEventListener() {},
    createElement: (tag) => makeEl('el:' + tag),
    body: makeEl('body')
  }
};
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
vm.runInContext(code.replace(/\(async function init\(\)[\s\S]*?\)\(\);\s*$/, ''), sandbox);

const {
  appState,
  tabletopState,
  NO_NUMBER_TYPES,
  ALL_EDIT_TERRAINS,
  BOARD_TEMPLATES
} = vm.runInContext('({ appState, tabletopState, NO_NUMBER_TYPES, ALL_EDIT_TERRAINS, BOARD_TEMPLATES })', sandbox);

const {
  generateBoard,
  evaluateBoardRules,
  computeRobberHexId,
  renderBoardSVG,
  findDirectionalHex,
  getTemplateTerrains,
  clearEditHistory,
  applyBoardMutation,
  undoBoardEdit,
  redoBoardEdit,
  makeBoardSnapshot,
  initBoardEditor,
  openEditModal,
  closeEditModal,
  renderBoardStats,
  buildStandaloneBoardSvg,
  buildStatsChartsHtml,
  computeColorStats,
  computePlayerStats,
  filterGamesForStats,
  getVisibleStatsColumns,
  computePlayerColorMatrix,
  computeHeadToHead,
  migrateEntry,
  getPieceColorMeta,
  recordRecentMap,
  clearRecentMaps
} = sandbox;

const BALANCED = {
  noSameAdjacent: true,
  noRedAdjacent: true,
  noSameNumberAdjacent: false,
  noSameResourceNumber: false,
  noTwoTwelveAdjacent: true,
  pipBalance: true,
  randomPorts: true,
  portPlacementMode: 'official',
  fishermenMode: 'none'
};

// 1. Validación de reglas y recálculo de pips en tablero base
{
  const board = generateBoard('base', { ...BALANCED }, 'CATAN-56-EDIT');
  board.templateId = 'base';
  board.opts = { ...BALANCED };
  board.robberHexId = board.hexes.find(h => board.resourceAssignment[h.id] === 'desert')?.id ?? null;

  const cleanEval = evaluateBoardRules(board);
  assert.strictEqual(cleanEval.violations.length, 0, 'Un tablero base recién generado en modo Equilibrado debe tener 0 infracciones');
  assert.strictEqual(cleanEval.violatedHexIds.length, 0);
  assert.ok(Number.isFinite(cleanEval.pipScore), 'pipScore debe ser finito');

  // Encontrar dos hexágonos terrestres vecinos con número
  let hA = -1, hB = -1;
  for (let i = 0; i < board.hexes.length && hA === -1; i++) {
    if (NO_NUMBER_TYPES.has(board.resourceAssignment[i])) continue;
    for (const nb of board.adjacency[i]) {
      if (!NO_NUMBER_TYPES.has(board.resourceAssignment[nb])) {
        hA = i; hB = nb; break;
      }
    }
  }
  assert.ok(hA !== -1 && hB !== -1, 'Debe haber al menos un par de hexágonos terrestres adyacentes');

  // Probar 6 y 8 adyacentes + mismo recurso adyacente
  const origResA = board.resourceAssignment[hA];
  const origNumA = board.numberAssignment[hA];
  const origNumB = board.numberAssignment[hB];
  board.resourceAssignment[hA] = 'wood';
  board.resourceAssignment[hB] = 'wood';
  board.numberAssignment[hA] = 6;
  board.numberAssignment[hB] = 8;

  const v1 = evaluateBoardRules(board);
  const codes1 = v1.violations.map(v => v.code);
  assert.ok(codes1.includes('redAdjacent'), 'Debe detectar 6 y 8 adyacentes');
  assert.ok(codes1.includes('sameResource'), 'Debe detectar recursos iguales adyacentes');
  assert.ok(v1.violatedHexIds.includes(hA) && v1.violatedHexIds.includes(hB), 'Ambos hexágonos deben marcarse como infringidos');

  // Probar 2 y 12 adyacentes
  board.numberAssignment[hA] = 2;
  board.numberAssignment[hB] = 12;
  const v2 = evaluateBoardRules(board);
  assert.ok(v2.violations.some(v => v.code === 'twoTwelve'), 'Debe detectar 2 y 12 adyacentes');

  // Probar 6/8 en Río Aurífero
  board.resourceAssignment[hA] = 'gold';
  board.numberAssignment[hA] = 8;
  const v3 = evaluateBoardRules(board);
  assert.ok(v3.violations.some(v => v.code === 'redOnGold'), 'Debe detectar 6/8 en Río Aurífero');

  // Probar desactivar regla noSameAdjacent
  board.resourceAssignment[hA] = 'wood';
  board.resourceAssignment[hB] = 'wood';
  board.numberAssignment[hA] = origNumA;
  board.numberAssignment[hB] = origNumB;
  board.opts = { ...BALANCED, noSameAdjacent: false };
  const v4 = evaluateBoardRules(board);
  assert.ok(!v4.violations.some(v => v.code === 'sameResource'), 'No debe marcar sameResource si la opción está desactivada');
  board.resourceAssignment[hA] = origResA;
}

// 2. applyBoardMutation, Deshacer, Rehacer, SVG rojo de infracción y limpieza de número en desierto/agua
{
  let editedCalls = 0;
  initBoardEditor({
    onBoardEdited: (b) => { editedCalls++; renderBoardStats(b); }
  });

  const board = generateBoard('base', { ...BALANCED }, 'CATAN-56-UNDO');
  board.templateId = 'base';
  board.opts = { ...BALANCED };
  board.shareSeed = 'CATAN-56-UNDO:base:3r';
  board.robberHexId = board.hexes.find(h => board.resourceAssignment[h.id] === 'desert')?.id ?? null;
  board.isEdited = false;
  board.ruleViolations = evaluateBoardRules(board);
  appState.currentBoard = board;
  clearEditHistory();

  const hA = board.hexes.find(h => !NO_NUMBER_TYPES.has(board.resourceAssignment[h.id])).id;
  const hB = board.adjacency[hA].find(id => !NO_NUMBER_TYPES.has(board.resourceAssignment[id]));
  const initResA = board.resourceAssignment[hA];
  const initNumA = board.numberAssignment[hA];
  const initNumB = board.numberAssignment[hB];
  const initRobber = board.robberHexId;

  // No-op no debe ensuciar historial ni marcar isEdited
  const noop = applyBoardMutation(b => { b.resourceAssignment[hA] = initResA; });
  assert.strictEqual(noop, false, 'Un cambio idéntico (no-op) no debe registrar edición');
  assert.strictEqual(board.isEdited, false);
  assert.strictEqual(appState.editUndoStack.length, 0);

  // Mutación 1: provocar 6 y 8 adyacentes
  const ok1 = applyBoardMutation(b => {
    b.numberAssignment[hA] = 6;
    b.numberAssignment[hB] = 8;
  });
  assert.strictEqual(ok1, true);
  assert.strictEqual(board.isEdited, true);
  assert.strictEqual(appState.editUndoStack.length, 1);
  assert.strictEqual(appState.editRedoStack.length, 0);
  assert.ok(board.ruleViolations.violations.some(v => v.code === 'redAdjacent'));
  assert.strictEqual(editedCalls, 1);
  assert.strictEqual(getEl('editedSeedTag').style.display, 'inline-block', 'Debe mostrar insignia Editado junto a la semilla');
  assert.ok(getEl('statsBox').innerHTML.includes('✏️ Editado'), 'statsBox debe mostrar insignia Editado');
  assert.ok(getEl('statsBox').innerHTML.includes('6 y 8 adyacentes'), 'statsBox debe listar regla infringida');

  const svgViolated = renderBoardSVG(board);
  assert.ok(svgViolated.includes('stroke="#EF4444"'), 'El SVG debe resaltar con borde rojo discontinuo los hexágonos en infracción');

  // Snapshot debe registrar edited: true
  const snap = makeBoardSnapshot(board, board.shareSeed);
  assert.strictEqual(snap.edited, true, 'makeBoardSnapshot debe marcar edited: true');

  // Mutación 2: convertir hA en desierto debe borrar su número
  const ok2 = applyBoardMutation(b => {
    b.resourceAssignment[hA] = 'desert';
    if (NO_NUMBER_TYPES.has('desert')) b.numberAssignment[hA] = null;
  });
  assert.strictEqual(ok2, true);
  assert.strictEqual(board.numberAssignment[hA], null, 'Al cambiar a desierto se debe limpiar la ficha numérica');
  assert.strictEqual(appState.editUndoStack.length, 2);

  // Mutación 3: mover ladrón a hB
  const ok3 = applyBoardMutation(b => { b.robberHexId = hB; });
  assert.strictEqual(ok3, true);
  assert.strictEqual(board.robberHexId, hB);
  assert.strictEqual(appState.editUndoStack.length, 3);

  // Deshacer 3 → vuelve al estado tras Mutación 2
  assert.strictEqual(undoBoardEdit(), true);
  assert.strictEqual(board.robberHexId, initRobber);
  assert.strictEqual(board.resourceAssignment[hA], 'desert');
  assert.strictEqual(board.isEdited, true);
  assert.strictEqual(appState.editRedoStack.length, 1);

  // Deshacer 2 → vuelve al estado tras Mutación 1
  assert.strictEqual(undoBoardEdit(), true);
  assert.strictEqual(board.resourceAssignment[hA], initResA);
  assert.strictEqual(board.numberAssignment[hA], 6);

  // Deshacer 1 → vuelve al mapa original sin editar
  assert.strictEqual(undoBoardEdit(), true);
  assert.strictEqual(board.numberAssignment[hA], initNumA);
  assert.strictEqual(board.numberAssignment[hB], initNumB);
  assert.strictEqual(board.isEdited, false, 'Deshacer hasta el origen debe quitar la marca isEdited');
  assert.strictEqual(board.ruleViolations.violations.length, 0, 'Al volver al origen desaparecen las infracciones');
  assert.strictEqual(getEl('editedSeedTag').style.display, 'none', 'Debe ocultar la insignia Editado al deshacer todo');
  assert.strictEqual(undoBoardEdit(), false, 'No debe deshacer con pila vacía');

  const svgClean = renderBoardSVG(board);
  assert.ok(!svgClean.includes('stroke-dasharray="7,4"'), 'Al volver al origen no debe haber bordes rojos de infracción');

  // Rehacer 1 → reaplica Mutación 1
  assert.strictEqual(redoBoardEdit(), true);
  assert.strictEqual(board.numberAssignment[hA], 6);
  assert.strictEqual(board.numberAssignment[hB], 8);
  assert.strictEqual(board.isEdited, true);
  assert.strictEqual(appState.editRedoStack.length, 2);

  // Nueva mutación tras deshacer debe limpiar la pila Redo
  applyBoardMutation(b => { b.numberAssignment[hA] = 5; });
  assert.strictEqual(appState.editRedoStack.length, 0, 'Una nueva edición debe vaciar la pila de Rehacer');
}

// 3. Filtrado de terrenos por plantilla en el modal de edición
{
  const baseBoard = generateBoard('base', { ...BALANCED }, 'CATAN-56-FLT1');
  const baseTerrains = [...getTemplateTerrains(baseBoard)];
  assert.deepStrictEqual(
    baseTerrains,
    ['wood', 'brick', 'sheep', 'wheat', 'ore', 'desert'],
    'Catán Base debe mostrar solo los 6 terrenos del escenario por defecto'
  );
  assert.ok(ALL_EDIT_TERRAINS.length === 18, 'ALL_EDIT_TERRAINS debe listar los 18 terrenos completos');

  const oceaniaBoard = generateBoard('oceania4', { ...BALANCED }, 'CATAN-56-FLT2');
  const ocTerrains = [...getTemplateTerrains(oceaniaBoard)];
  assert.ok(ocTerrains.includes('fog') && ocTerrains.includes('water') && ocTerrains.includes('gold'), 'Oceanía debe incluir niebla, mar y río aurífero');
  assert.ok(!ocTerrains.includes('fogParrot') && !ocTerrains.includes('swamp'), 'Oceanía no debe incluir terrenos de E&P o M&B');

  const epBoard = generateBoard('epFull4', { ...BALANCED }, 'CATAN-56-FLT3');
  const epTerrains = [...getTemplateTerrains(epBoard)];
  assert.ok(epTerrains.includes('fogParrot') && epTerrains.includes('fogGoose') && epTerrains.includes('council') && epTerrains.includes('water'), 'E&P completo debe incluir Loro, Ganso, Consejo y Mar');
}

// 4. Regresión: seisIslas con restricciones estrictas y posición del desierto en telasCatan4
{
  const strictOpts = { ...BALANCED, noSameNumberAdjacent: true, noSameResourceNumber: true };
  const t0 = performance.now();
  const siBoard = generateBoard('seisIslas', strictOpts, 'CATAN-56-SI-REG');
  const elapsed = performance.now() - t0;
  siBoard.opts = strictOpts;
  const siEval = evaluateBoardRules(siBoard);
  assert.strictEqual(!!siBoard.relaxed, false, 'seisIslas no debe relajar restricciones con noSameResourceNumber');
  assert.strictEqual(siEval.violations.length, 0, 'seisIslas con restricciones estrictas debe generar 0 infracciones');
  assert.ok(elapsed < 2000, `seisIslas tardó demasiado (${elapsed.toFixed(0)} ms)`);

  const telas = generateBoard('telasCatan4', { ...BALANCED }, 'CATAN-56-TEL-REG');
  const leftDesert = telas.hexes.find(h => h.q === 0 && h.r === 3);
  const oldSpot = telas.hexes.find(h => h.q === 1 && h.r === 3);
  assert.ok(leftDesert && telas.resourceAssignment[leftDesert.id] === 'desert', 'telasCatan4 debe tener el desierto izquierdo en axial (0, 3)');
  assert.ok(oldSpot && telas.resourceAssignment[oldSpot.id] === 'water', 'telasCatan4 debe tener mar en axial (1, 3)');
  assert.ok(telas.template.clothVillages.some(v => v.r === 3 && v.c === 1), 'telasCatan4 debe ubicar la aldea de tela [10, 9] en (r=3, c=1)');
}

// 5. Motor: computeRobberHexId integrado en generateBoard
{
  const base = generateBoard('base', { ...BALANCED }, 'CATAN-57-ROB1');
  assert.strictEqual(base.resourceAssignment[base.robberHexId], 'desert', 'En Catán Básico el ladrón debe iniciar en el desierto');
  const baseCk = generateBoard('base', { ...BALANCED, citiesAndKnights: true }, 'CATAN-57-ROB2');
  assert.strictEqual(baseCk.robberHexId, null, 'Con Ciudades y Caballeros el ladrón debe iniciar fuera del tablero');
  const fish = generateBoard('pescadores4', { ...BALANCED, fishermenMode: 'full' }, 'CATAN-57-ROB3');
  assert.strictEqual(fish.robberHexId, null, 'En Pescadores de Catán el ladrón debe iniciar fuera del tablero');
  const si = generateBoard('seisIslas', { ...BALANCED }, 'CATAN-57-ROB4');
  assert.strictEqual(si.numberAssignment[si.robberHexId], 12, 'En Las Seis Islas el ladrón debe iniciar en un 12');
  assert.strictEqual(computeRobberHexId(si), si.robberHexId);

  const mb4Base = generateBoard('mercaderesBarbaros4', { ...BALANCED }, 'CATAN-59-MB4-BASE');
  const mb4BaseRes = Object.values(mb4Base.resourceAssignment);
  assert.strictEqual(mb4BaseRes.filter(r => r === 'wood').length, 4, 'Mercaderes 3-4j sin CyC debe tener 4 bosques');
  assert.strictEqual(mb4BaseRes.filter(r => r === 'wheat').length, 3, 'Mercaderes 3-4j sin CyC debe tener 3 campos');
  const mb4Ck = generateBoard('mercaderesBarbaros4', { ...BALANCED, citiesAndKnights: true }, 'CATAN-59-MB4-CK');
  const mb4CkRes = Object.values(mb4Ck.resourceAssignment);
  assert.strictEqual(mb4CkRes.filter(r => r === 'wood').length, 3, 'Mercaderes 3-4j con CyC debe retirar 1 bosque (3 bosques)');
  assert.strictEqual(mb4CkRes.filter(r => r === 'wheat').length, 4, 'Mercaderes 3-4j con CyC debe conservar los 4 campos');
  assert.strictEqual(mb4Ck.robberHexId, null, 'Mercaderes 3-4j con CyC debe mantener el ladrón fuera del tablero');

  const ckTbExp = 'Ciudades y Caballeros + Mercaderes y Bárbaros';
  assert.strictEqual(sandbox.getEffectiveTargetVp('pescadores4', ckTbExp), 13, 'Pescadores + CyC debe tener meta de 13 PV');
  assert.strictEqual(sandbox.getEffectiveTargetVp('riosCatan4', ckTbExp), 13, 'Ríos + CyC debe tener meta de 13 PV');
  assert.strictEqual(sandbox.getEffectiveTargetVp('caravanas4', ckTbExp), 15, 'Caravanas + CyC debe tener meta de 15 PV');
  assert.strictEqual(sandbox.getEffectiveTargetVp('ataqueBarbaros4', ckTbExp), 13, 'Ataque de los Bárbaros + CyC debe tener meta de 13 PV');
  assert.strictEqual(sandbox.getEffectiveTargetVp('mercaderesBarbaros4', ckTbExp), 15, 'Mercaderes y Bárbaros + CyC debe tener meta de 15 PV');
}

// 6. Bloque C: historial de mapas recientes, separación Resumen/Preparación y foco del modal
{
  clearRecentMaps();
  assert.strictEqual(appState.recentMaps.length, 0);
  for (let i = 0; i < 15; i++) {
    recordRecentMap({
      shareSeed: `CATAN-57-R${String(i).padStart(3, '0')}:base:3r`,
      seed: `CATAN-57-R${String(i).padStart(3, '0')}`,
      templateId: 'base',
      template: { id: 'base', label: 'Catán Básico (3–4j)' }
    });
  }
  assert.strictEqual(appState.recentMaps.length, 12, 'El historial reciente debe limitarse a 12 mapas');
  assert.strictEqual(appState.recentMaps[0].baseSeed, 'CATAN-57-R014', 'El mapa más reciente debe quedar primero');

  // Re-registrar uno existente debe moverlo al principio sin duplicarlo
  recordRecentMap({
    shareSeed: 'CATAN-57-R005:base:3r',
    seed: 'CATAN-57-R005',
    templateId: 'base',
    template: { id: 'base', label: 'Catán Básico (3–4j)' }
  });
  assert.strictEqual(appState.recentMaps.length, 12, 'Re-cargar un mapa reciente no debe crear duplicados');
  assert.strictEqual(appState.recentMaps[0].baseSeed, 'CATAN-57-R005', 'El mapa recargado debe subir al inicio');
  assert.strictEqual(getEl('recentMapsCount').textContent, '12');

  // Separación Resumen vs Preparación en #statsBox (Oceanía tiene pilas boca abajo)
  const oc = generateBoard('oceania4', { ...BALANCED, helpersOfCatan: true }, 'CATAN-57-PREP');
  oc.shareSeed = 'CATAN-57-PREP:oceania4:3r';
  renderBoardStats(oc);
  const statsHtml = getEl('statsBox').innerHTML;
  assert.ok(statsHtml.includes('class="stats-summary"'), 'statsBox debe incluir el bloque stats-summary');
  assert.ok(statsHtml.includes('class="stats-prep"'), 'statsBox debe separar pilas/notas en un desplegable stats-prep');

  // Foco en el modal de edición al abrir y restaurar al cerrar
  appState.currentBoard = oc;
  let modalFocused = false;
  let toggleFocused = false;
  const modalEl = getEl('editModal');
  modalEl.focus = () => { modalFocused = true; };
  getEl('terrainEditGrid').querySelector = () => null;
  getEl('btnToggleEdit').focus = () => { toggleFocused = true; };
  openEditModal(0, { focus: true });
  assert.strictEqual(modalFocused, true, 'openEditModal debe mover el foco al modal o su botón activo');
  closeEditModal({ restoreFocus: true });
  assert.strictEqual(toggleFocused, true, 'closeEditModal({ restoreFocus: true }) debe devolver el foco al botón de edición');
}

// 7. Bloque E: navegación por teclado en hexágonos SVG y limpieza de estilos inline
{
  appState.focusedHexId = null;
  appState.selectedHexId = null;
  const baseBoard = generateBoard('base', { ...BALANCED }, 'CATAN-58-KEY1');
  const svgStr = renderBoardSVG(baseBoard);
  const tabZeroCount = (svgStr.match(/tabindex="0"/g) || []).length;
  const tabNegCount = (svgStr.match(/tabindex="-1"/g) || []).length;
  assert.strictEqual(tabZeroCount, 1, 'Debe haber exactamente 1 hexágono con tabindex="0" (roving tabindex)');
  assert.strictEqual(tabNegCount, baseBoard.hexes.length - 1, 'Los demás hexágonos deben llevar tabindex="-1"');
  assert.ok(svgStr.includes('role="button"') && svgStr.includes('aria-label="'), 'Los hexágonos SVG deben incluir role="button" y aria-label descriptivo');
  assert.ok(!svgStr.includes('style="pointer-events:none"'), 'El SVG no debe usar style="pointer-events:none" inline');

  // Navegación espacial con flechas desde el hexágono central (id 9 en Catán Base 19 hex)
  const centerHex = baseBoard.hexes.find(h => h.q === 0 && h.r === 2) || baseBoard.hexes[9];
  const rightHex = findDirectionalHex(baseBoard.hexes, centerHex, 'ArrowRight');
  const leftHex = findDirectionalHex(baseBoard.hexes, centerHex, 'ArrowLeft');
  const downHex = findDirectionalHex(baseBoard.hexes, centerHex, 'ArrowDown');
  const upHex = findDirectionalHex(baseBoard.hexes, centerHex, 'ArrowUp');
  assert.ok(rightHex && rightHex.x > centerHex.x, 'ArrowRight debe mover al hexágono a la derecha');
  assert.ok(leftHex && leftHex.x < centerHex.x, 'ArrowLeft debe mover al hexágono a la izquierda');
  assert.ok(downHex && downHex.y > centerHex.y, 'ArrowDown debe mover al hexágono inferior');
  assert.ok(upHex && upHex.y < centerHex.y, 'ArrowUp debe mover al hexágono superior');

  // Verificar que Generador CATAN V6.html solo conserva style="display:none" en elementos conmutados por JS
  const htmlText = fs.readFileSync(path.join(ROOT, 'Generador CATAN V6.html'), 'utf8');
  const bodyOnly = htmlText.slice(htmlText.indexOf('<body>'));
  const nonDisplayInline = [...bodyOnly.matchAll(/style="([^"]+)"/g)]
    .map(m => m[1].trim())
    .filter(s => s !== 'display:none');
  assert.deepStrictEqual(nonDisplayInline, [], `No debe haber estilos inline estáticos en Generador CATAN V6.html: ${nonDisplayInline.join(' | ')}`);
}

// 8. Bloque D: exportación SVG limpia, hoja de impresión y gráficas SVG de estadísticas
{
  const oc = generateBoard('oceania3', { ...BALANCED }, 'CATAN-58-EXP1');
  oc.shareSeed = 'CATAN-58-EXP1:oceania3:3r';
  renderBoardStats(oc);
  assert.ok(getEl('printSheetHeader').innerHTML.includes('Oceanía'), 'printSheetHeader debe incluir el nombre del escenario');
  assert.ok(getEl('printSheetHeader').innerHTML.includes('CATAN-58-EXP1:oceania3:3r'), 'printSheetHeader debe incluir la semilla');
  assert.ok(getEl('printSheetFooter').innerHTML.includes('Pilas boca abajo'), 'printSheetFooter debe incluir pilas boca abajo en Oceanía');

  const rawSvg = renderBoardSVG(oc).replace('transform="translate(0,0) scale(1)"', 'transform="translate(55,-30) scale(1.9)"');
  const standalone = buildStandaloneBoardSvg(rawSvg);
  assert.ok(standalone.startsWith('<?xml version="1.0" encoding="UTF-8"?>'), 'El SVG exportado debe llevar cabecera XML');
  assert.ok(standalone.includes('xmlns="http://www.w3.org/2000/svg"'), 'El SVG exportado debe declarar xmlns SVG');
  assert.ok(standalone.includes('fill="#0d3542"'), 'El SVG exportado debe incluir fondo marino');
  assert.ok(standalone.includes('transform="translate(0,0) scale(1)"'), 'El SVG exportado debe restablecer zoom/pan');

  const p1 = { id: 'p1', name: 'Ana', color: '#C83E2B' };
  const p2 = { id: 'p2', name: 'Luis', color: '#2B6CB0' };
  const sampleStats = [
    { player: p1, stats: { gamesPlayed: 2, wins: 2, winPct: 100, goalPct: 105, avgPoints: 10.5 } },
    { player: p2, stats: { gamesPlayed: 2, wins: 0, winPct: 0, goalPct: 75, avgPoints: 7.5 } }
  ];
  const sampleGames = [
    { date: '2026-12-01', expansion: 'Catán Estándar', targetVp: 10, entries: [{ playerId: 'p1', points: 10, winner: true }, { playerId: 'p2', points: 7, winner: false }] },
    { date: '2026-12-05', expansion: 'Navegantes', targetVp: 12, entries: [{ playerId: 'p1', points: 13, winner: true }, { playerId: 'p2', points: 9, winner: false }] }
  ];
  assert.strictEqual(buildStatsChartsHtml(sampleStats, []), '', 'Sin partidas no debe renderizar gráficas vacías');
  const chartsHtml = buildStatsChartsHtml(sampleStats, sampleGames);
  assert.ok(chartsHtml.includes('stats-kpi-strip'), 'Debe renderizar la tira de KPIs');
  assert.strictEqual((chartsHtml.match(/class="stats-svg-chart"/g) || []).length, 3, 'Sin pieceColor debe renderizar 3 gráficas SVG (victorias, rendimiento y evolución)');
  assert.ok(chartsHtml.includes('<path d="M '), 'La gráfica de evolución debe dibujar trazos de línea SVG');

  // 9. Colores de ficha por partida (Opción B): migración segura, estadísticas globales y por jugador
  const legacyEntry = migrateEntry({ playerId: 'p1', name: 'Ana', points: 10, winner: true });
  assert.strictEqual(legacyEntry.pieceColor, null, 'Las partidas antiguas sin color deben quedar como pieceColor: null');
  const hexEntry = migrateEntry({ playerId: 'p1', name: 'Ana', pieceColor: '#B33A3A', points: 10, winner: true });
  assert.strictEqual(hexEntry.pieceColor, 'red', 'migrateEntry debe normalizar hex de color a su id canónico');
  assert.strictEqual(getPieceColorMeta('orange').name, 'Naranja');

  const taggedGames = [
    { date: '2026-12-01', expansion: 'Catán Estándar', targetVp: 10, entries: [
      { playerId: 'p1', name: 'Ana', pieceColor: 'red', points: 10, winner: true },
      { playerId: 'p2', name: 'Luis', pieceColor: 'blue', points: 7, winner: false }
    ] },
    { date: '2026-12-05', expansion: 'Navegantes', targetVp: 12, entries: [
      { playerId: 'p1', name: 'Ana', pieceColor: 'green', points: 9, winner: false },
      { playerId: 'p2', name: 'Luis', pieceColor: 'red', points: 12, winner: true }
    ] },
    { date: '2026-12-06', expansion: 'Navegantes', targetVp: 12, entries: [
      { playerId: 'p1', name: 'Ana', pieceColor: null, points: 10, winner: false }
    ] }
  ];
  const cs = computeColorStats(taggedGames);
  assert.strictEqual(cs.taggedEntries, 4, 'Debe contar 4 registros con color');
  assert.strictEqual(cs.untaggedEntries, 1, 'Debe contar 1 registro antiguo sin color');
  assert.strictEqual(cs.colors[0].id, 'red', 'Rojo (2/2 victorias = 100%) debe liderar las estadísticas globales por color');
  assert.strictEqual(cs.colors[0].winPct, 100);

  const prevGames = appState.games;
  appState.games = taggedGames;
  const anaStats = computePlayerStats('p1');
  assert.strictEqual(anaStats.bestColor.id, 'red', 'El color talismán de Ana debe ser Rojo');
  appState.games = prevGames;

  const chartsWithColors = buildStatsChartsHtml(sampleStats, taggedGames);
  assert.strictEqual((chartsWithColors.match(/class="stats-svg-chart"/g) || []).length, 5, 'Con pieceColor registrado debe renderizar 5 gráficas SVG (2 jugador + 2 color + 1 evolución)');
  assert.ok(chartsWithColors.includes('Victorias por Color de Ficha'), 'Debe incluir la tarjeta de victorias por color de ficha');

  // 10. Filtros de estadísticas, Matriz Jugador × Color y Cara a Cara (Head-to-Head)
  const filterGames = [
    { id: 'fg1', date: '2026-11-10', groupId: 'g1', expansion: 'Catán Estándar', targetVp: 10, entries: [
      { playerId: 'p1', name: 'Ana', pieceColor: 'red', points: 10, winner: true },
      { playerId: 'p2', name: 'Luis', pieceColor: 'blue', points: 8, winner: false }
    ] },
    { id: 'fg2', date: '2026-12-05', groupId: 'g2', expansion: 'Navegantes', targetVp: 12, entries: [
      { playerId: 'p1', name: 'Ana', pieceColor: 'green', points: 9, winner: false },
      { playerId: 'p2', name: 'Luis', pieceColor: 'red', points: 12, winner: true }
    ] },
    { id: 'fg3', date: '2026-12-06', groupId: null, expansion: 'Navegantes', targetVp: 12, entries: [
      { playerId: 'p1', name: 'Ana', pieceColor: 'red', points: 11, winner: false },
      { playerId: 'p2', name: 'Luis', pieceColor: 'blue', points: 11, winner: false }
    ] }
  ];
  assert.strictEqual(filterGamesForStats(filterGames, { groupId: 'g1' }).length, 1, 'Filtro por grupo debe devolver 1 partida');
  assert.strictEqual(filterGamesForStats(filterGames, { groupId: '__none__' }).length, 1, 'Filtro (Sin grupo) debe devolver 1 partida');
  assert.strictEqual(filterGamesForStats(filterGames, { expansion: 'Navegantes' }).length, 2, 'Filtro por expansión Navegantes debe devolver 2 partidas');
  assert.strictEqual(filterGamesForStats(filterGames, { dateFrom: '2026-12-01', dateTo: '2026-12-05' }).length, 1, 'Filtro por rango de fechas debe devolver 1 partida');

  const matrix = computePlayerColorMatrix([p1, p2], filterGames);
  assert.strictEqual(matrix.colors.length, 3, 'La matriz debe listar los 3 colores usados (red, blue, green)');
  assert.strictEqual(matrix.rows.length, 2, 'La matriz debe tener 2 filas de jugadores');
  assert.strictEqual(matrix.rows[0].cells.red.games, 2, 'Ana jugó 2 partidas con Rojo');
  assert.strictEqual(matrix.rows[0].cells.red.wins, 1, 'Ana ganó 1 partida con Rojo');

  const h2h = computeHeadToHead('p1', 'p2', filterGames);
  assert.strictEqual(h2h.sharedGames, 3, 'Ana y Luis coincidieron en 3 partidas');
  assert.strictEqual(h2h.aAhead, 1, 'Ana quedó por delante en 1 partida');
  assert.strictEqual(h2h.bAhead, 1, 'Luis quedó por delante en 1 partida');
  assert.strictEqual(h2h.ties, 1, 'Empataron en 1 partida (11 vs 11 sin ganador entre ambos)');
  assert.strictEqual(h2h.aWins, 1);
  assert.strictEqual(h2h.bWins, 1);
  assert.strictEqual(h2h.otherWins, 1);

  // Columnas dinámicas de la tabla de estadísticas según la expansión filtrada y variantes usadas
  const navCols = getVisibleStatsColumns(filterGamesForStats(filterGames, { expansion: 'Navegantes' }), { expansion: 'Navegantes' }).map(c => c.key);
  assert.ok(navCols.includes('totalForeignIslands'), 'En Navegantes debe mostrarse Islas Foráneas');
  assert.ok(!navCols.includes('totalMetropolis') && !navCols.includes('totalCampeador') && !navCols.includes('totalMerchants') && !navCols.includes('totalImprenta') && !navCols.includes('totalConstitucion'), 'En Navegantes deben ocultarse las 5 columnas exclusivas de Ciudades y Caballeros');
  assert.ok(!navCols.includes('totalEntreAmigos') && !navCols.includes('portCaptains') && !navCols.includes('totalBotaVieja'), 'Si ninguna partida filtrada usó Entre Amigos/Capitán/Bota Vieja, esas columnas deben ocultarse');
  const cycCols = getVisibleStatsColumns([], { expansion: 'Ciudades y Caballeros' }).map(c => c.key);
  assert.ok(cycCols.includes('totalMetropolis') && cycCols.includes('totalCampeador') && !cycCols.includes('totalKnights') && !cycCols.includes('totalForeignIslands'), 'En Ciudades y Caballeros deben mostrarse columnas CyC y ocultarse cartas base e Islas Foráneas');
  const cycTbCols = getVisibleStatsColumns([], { expansion: 'Ciudades y Caballeros + Mercaderes y Bárbaros' }).map(c => c.key);
  assert.ok(cycTbCols.includes('totalMetropolis') && cycTbCols.includes('totalCampeador') && !cycTbCols.includes('totalKnights') && !cycTbCols.includes('totalForeignIslands'), 'En CyC + Mercaderes y Bárbaros deben mostrarse columnas CyC y ocultarse cartas base e Islas Foráneas');
  const epGames = [{ id: 'ep1', expansion: 'Exploradores y Piratas', targetVp: 17, entries: [{ playerId: 'p1', name: 'Ana', points: 17, missionVp: 6, missionBonuses: 2, settlements: 3, cities: 3, winner: true }] }];
  const epCols = getVisibleStatsColumns(epGames, { expansion: 'Exploradores y Piratas' }).map(c => c.key);
  assert.ok(epCols.includes('totalMissionVp') && epCols.includes('totalMissionBonuses'), 'En Exploradores y Piratas deben mostrarse PV Misiones y Bonos');
  const epStatsP1 = sandbox.computePlayerStats('p1', epGames);
  assert.strictEqual(epStatsP1.totalMissionVp, 6, 'computePlayerStats debe sumar missionVp');
  assert.strictEqual(epStatsP1.totalMissionBonuses, 2, 'computePlayerStats debe sumar missionBonuses');

  // 11. Etapa 1 PWA: manifest.json, sw.js, iconos PNG/SVG y fuentes locales .woff2
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.json'), 'utf8'));
  assert.strictEqual(manifest.display, 'standalone', 'manifest.json debe usar display: standalone');
  assert.strictEqual(manifest.start_url, './', 'manifest.json debe usar start_url relativo para GitHub Pages');
  manifest.icons.forEach(ic => {
    const abs = path.join(ROOT, ic.src.replace(/^\.\//, ''));
    assert.ok(fs.existsSync(abs), `Falta icono declarado en manifest.json: ${ic.src}`);
  });
  const swText = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  assert.ok(swText.includes('main_monolith_v6.js') && swText.includes('fraunces-latin.woff2') && swText.includes('inter-latin.woff2'), 'sw.js debe precachear bundle y fuentes locales');
  ['fraunces-latin.woff2', 'fraunces-latin-ext.woff2', 'inter-latin.woff2', 'inter-latin-ext.woff2'].forEach(f => {
    assert.ok(fs.existsSync(path.join(ROOT, 'fonts', f)), `Falta fuente local: fonts/${f}`);
  });
  const htmlRaw = fs.readFileSync(path.join(ROOT, 'Generador CATAN V6.html'), 'utf8');
  assert.ok(!htmlRaw.includes('fonts.googleapis.com'), 'El HTML no debe depender de fonts.googleapis.com');
  assert.ok(fs.existsSync(path.join(ROOT, 'index.html')), 'Debe existir index.html sincronizado para GitHub Pages');
  assert.match(swText, /catan-pwa-v6-\d+-[0-9a-f]{8}/, 'sw.js debe incluir hash automático de caché generado por build.js');

  // 12. Multiidioma (i18n ES / EN) sin alterar determinismo v58 ni claves internas
  assert.strictEqual(typeof sandbox.setLang, 'function', 'setLang debe estar disponible');
  const bEs = generateBoard('base', { pipBalance: true }, 'CATAN-58-I18N');
  sandbox.setLang('en');
  assert.strictEqual(sandbox.getLang(), 'en');
  assert.strictEqual(sandbox.t('appTitle'), 'SettlerLab');
  assert.ok(sandbox.t('pageTitle').includes('Maps & Match Tracker'), 'pageTitle en inglés debe traducirse');
  assert.strictEqual(sandbox.tTerrain('wood'), 'Forest');
  assert.strictEqual(sandbox.tTerrain('brick'), 'Hills');
  assert.strictEqual(sandbox.tColor('red'), 'Red');
  assert.strictEqual(sandbox.tExpansion('Navegantes'), 'Seafarers');
  Object.values(BOARD_TEMPLATES).forEach(tpl => {
    const enLabel = sandbox.tTemplateLabel(tpl);
    assert.ok(enLabel && enLabel !== tpl.label, `Falta traducción EN para plantilla ${tpl.id}`);
  });
  const bEn = generateBoard('base', { pipBalance: true }, 'CATAN-58-I18N');
  assert.deepStrictEqual(bEn.resourceAssignment, bEs.resourceAssignment, 'Cambiar idioma no debe alterar terrenos deterministas');
  assert.deepStrictEqual(bEn.numberAssignment, bEs.numberAssignment, 'Cambiar idioma no debe alterar números deterministas');
  bEn.templateId = 'base';
  const enSvg = renderBoardSVG(bEn);
  assert.ok(enSvg.includes('Forest') && enSvg.includes('Hills'), 'El SVG en inglés debe mostrar terrenos traducidos (Forest, Hills)');
  sandbox.setLang('es');
  assert.strictEqual(sandbox.getLang(), 'es');

  // 13. V6.1: Fairness Score, pips por recurso, rotación, armado por pasos y alto contraste
  const bFair = generateBoard('base', { pipBalance: true, resourcePipBalance: true }, 'CATAN-58-V61');
  const bFair2 = generateBoard('base', { pipBalance: true, resourcePipBalance: true }, 'CATAN-58-V61');
  assert.deepStrictEqual(bFair.resourceAssignment, bFair2.resourceAssignment, 'resourcePipBalance debe ser determinista');
  assert.deepStrictEqual(bFair.numberAssignment, bFair2.numberAssignment, 'resourcePipBalance debe mantener números deterministas');
  const fair = sandbox.computeBoardFairness(bFair);
  assert.ok(fair.score >= 0 && fair.score <= 100, `Fairness score fuera de rango: ${fair.score}`);
  assert.strictEqual(fair.resourcePips.length, 5, 'Catán Básico debe reportar pips para los 5 recursos');
  assert.strictEqual(fair.topVertexKeys.length, 4, 'Debe identificar Top 4 vértices');
  assert.ok(fair.maxVertexPips >= 8, `maxVertexPips inesperado: ${fair.maxVertexPips}`);

  const rowsBase = sandbox.getBoardRows(bFair);
  assert.strictEqual(rowsBase.length, 5, 'Catán Básico debe agruparse en 5 filas para el modo armado');

  bFair.templateId = 'base';
  appState.viewState.rotation = 180;
  const rotSvg = renderBoardSVG(bFair);
  assert.ok(rotSvg.includes('rotate(180 '), 'viewportGroup debe aplicar rotate(180 ...)');
  assert.ok(rotSvg.includes('rotate(-180 '), 'Las etiquetas y fichas deben contra-rotarse -180° para mantenerse derechas');
  appState.viewState.rotation = 0;

  appState.buildGuideStep = 1;
  const step1Svg = renderBoardSVG(bFair);
  assert.ok(step1Svg.includes('id="layer-hexes" style="display:none"'), 'En paso 1 de armado debe ocultarse layer-hexes');
  assert.ok(step1Svg.includes('<g id="layer-ports">'), 'En tableros con marco impreso (Base) el paso 1 debe mostrar los puertos impresos en el marco');
  assert.ok(step1Svg.includes('id="layer-fisheries" style="display:none"'), 'En paso 1 los caladeros de pesca sueltos deben seguir ocultos');
  const bSeaStep1 = generateBoard('rumboNuevasOrillas4', { pipBalance: true }, 'CATAN-61-S1');
  bSeaStep1.templateId = 'rumboNuevasOrillas4';
  const seaStep1Svg = renderBoardSVG(bSeaStep1);
  assert.ok(seaStep1Svg.includes('id="layer-ports" style="display:none"'), 'En Navegantes (puertos independientes) el paso 1 debe ocultar layer-ports');
  appState.buildGuideStep = 0;

  appState.highContrast = true;
  appState.activeHeatmap = false;
  appState.activePipsOverlay = false;
  const lazySvg = renderBoardSVG(bFair);
  assert.ok(lazySvg.includes('id="layer-heatmap" data-built="0"'), 'layer-heatmap debe construirse perezosamente cuando está inactivo');
  assert.ok(lazySvg.includes('id="layer-pips" data-built="0"'), 'layer-pips debe construirse perezosamente cuando está inactivo');
  appState.activeHeatmap = true;
  appState.activePipsOverlay = true;
  const hcSvg = renderBoardSVG(bFair);
  assert.ok(hcSvg.includes('#D55E00') || hcSvg.includes('#0072B2'), 'En modo alto contraste el SVG debe usar paleta Okabe-Ito');
  assert.ok(hcSvg.includes('class="frame-seam-hc"'), 'En modo alto contraste las uniones del marco deben resaltarse');
  assert.ok(hcSvg.includes('class="frame-outer-hc"'), 'En modo alto contraste el contorno del marco debe resaltarse');
  assert.ok(hcSvg.includes('class="pip-top-halo"'), 'layer-pips debe resaltar los Top 4 vértices con halo');
  appState.activeHeatmap = false;
  appState.activePipsOverlay = false;
  appState.highContrast = false;

  assert.strictEqual(sandbox.tColorAbbr('red'), 'Ro');
  sandbox.setLang('en');
  assert.strictEqual(sandbox.tColorAbbr('red'), 'Rd');
  sandbox.setLang('es');

  // Piezas de Ciudades y Caballeros (Pista de Bárbaros + Comerciante) respetando ckNoBarbarianTrack
  const bNoCk = generateBoard('base', { noSameAdjacent: true, noRedAdjacent: true, citiesAndKnights: false }, 'CK-SVG-0');
  bNoCk.opts = { citiesAndKnights: false };
  const svgNoCk = renderBoardSVG(bNoCk);
  assert.strictEqual(svgNoCk.includes('ck-barbarian-track'), false, 'Sin CyC no debe dibujarse pista bárbara');
  assert.strictEqual(svgNoCk.includes('ck-merchant-piece'), false, 'Sin CyC no debe dibujarse pieza del Comerciante');

  const bCkBase = generateBoard('base', { noSameAdjacent: true, noRedAdjacent: true, citiesAndKnights: true }, 'CK-SVG-1');
  bCkBase.opts = { citiesAndKnights: true };
  const svgCkBase = renderBoardSVG(bCkBase);
  assert.ok(svgCkBase.includes('ck-barbarian-track'), 'Con CyC en Base debe dibujarse la Pista de la Llegada de los Bárbaros');
  assert.ok(svgCkBase.includes('ck-merchant-piece'), 'Con CyC en Base debe dibujarse la pieza del Comerciante');

  const bCkBarb = generateBoard('ataqueBarbaros4', { noSameAdjacent: true, noRedAdjacent: true, citiesAndKnights: true }, 'CK-SVG-2');
  bCkBarb.opts = { citiesAndKnights: true };
  const svgCkBarb = renderBoardSVG(bCkBarb);
  assert.strictEqual(svgCkBarb.includes('ck-barbarian-track'), false, 'En Ataque de los Bárbaros + CyC NO debe dibujarse la pista bárbara de CyC');
  assert.ok(svgCkBarb.includes('ck-merchant-piece'), 'En Ataque de los Bárbaros + CyC SÍ debe dibujarse el Comerciante');

  // 14. V6.4: Código QR ISO 18004, Asistente de Mesa (serpiente + dados + mazo 37 cartas M&B) y datos de Tarjeta PNG
  const qrMat = sandbox.generateQrMatrix('https://example.com/#seed=CATAN-61-ABCD:base:3r');
  assert.ok(qrMat && qrMat.size >= 29 && qrMat.modules.length === qrMat.size, 'generateQrMatrix debe construir matriz cuadrada ISO 18004');
  // Patrón de búsqueda 7×7 en esquina superior izquierda (borde oscuro, anillo claro, centro 3×3 oscuro)
  assert.strictEqual(qrMat.modules[0][0], 1, 'QR finder (0,0) debe ser oscuro');
  assert.strictEqual(qrMat.modules[1][1], 0, 'QR finder (1,1) debe ser claro');
  assert.strictEqual(qrMat.modules[3][3], 1, 'QR finder (3,3) centro debe ser oscuro');
  assert.strictEqual(qrMat.modules[qrMat.size - 8][8], 1, 'QR módulo oscuro fijo debe ser 1');
  const qrSvg = sandbox.renderQrSvg('CATAN-61-ABCD:base:3r');
  assert.ok(qrSvg.includes('<svg class="qr-svg"') && qrSvg.includes('<path d="M'), 'renderQrSvg debe devolver SVG válido');

  const snake = sandbox.drawSnakeTurnOrder([{ name: 'Ana', color: '#B33A3A' }, { name: 'Luis', color: '#2E5C8A' }, { name: 'Sofía', color: '#3E7A45' }]);
  assert.strictEqual(snake.round1.length, 3, 'Sorteo serpiente debe incluir los 3 jugadores');
  assert.deepStrictEqual(Array.from(snake.round2, p => p.name), Array.from(snake.round1, p => p.name).reverse(), 'Ronda 2 debe ser el orden inverso exacto de Ronda 1');
  const manualOrd = sandbox.setManualTurnOrder([{ name: 'Ana', color: '#B33A3A' }, { name: 'Luis', color: '#2E5C8A' }, { name: 'Sofía', color: '#3E7A45' }]);
  const movedOrd = sandbox.moveTurnOrderPlayer(manualOrd, 0, 1);
  assert.deepStrictEqual(Array.from(movedOrd.round1, p => p.name), ['Luis', 'Ana', 'Sofía'], 'moveTurnOrderPlayer debe reordenar Ronda 1');
  assert.deepStrictEqual(Array.from(movedOrd.round2, p => p.name), ['Sofía', 'Ana', 'Luis'], 'moveTurnOrderPlayer debe sincronizar Ronda 2 invertida');

  const deck = sandbox.buildShuffledEventDeck();
  assert.strictEqual(deck.length, 37, 'Mazo M&B debe tener 36 cartas numéricas + 1 Año Nuevo = 37');
  assert.strictEqual(deck[deck.length - 6].isNewYear, true, 'Año Nuevo debe colocarse con exactamente 5 cartas debajo (posición 31 de 0..36)');
  sandbox.resetTabletopDiceSession();
  const r1 = sandbox.rollTabletopTurn({ mode: 'dice', includeCkDie: true });
  assert.ok(r1.total >= 2 && r1.total <= 12 && r1.ckFace, 'Tirada 2d6 + CyC debe devolver suma 2–12 y cara de evento');
  const r2 = sandbox.rollTabletopTurn({ mode: 'events', includeCkDie: false });
  assert.ok(r2.total >= 2 && r2.total <= 12 && r2.eventCard, 'Robo de carta M&B debe devolver carta numérica válida');
  const rMan = sandbox.recordManualRoll(8, 'barbarian');
  assert.strictEqual(rMan.total, 8, 'recordManualRoll debe registrar el número físico indicado');
  assert.strictEqual(sandbox.getTabletopDiceSessionSnapshot().total, 3, 'La sesión debe acumular 3 tiradas');
  sandbox.undoLastTabletopRoll();
  assert.strictEqual(sandbox.getTabletopDiceSessionSnapshot().total, 2, 'undoLastTabletopRoll debe revertir la última tirada');
  const distSvg = sandbox.buildDiceDistSvg({ 2: 0, 3: 1, 4: 0, 5: 0, 6: 2, 7: 3, 8: 1, 9: 0, 10: 0, 11: 0, 12: 0 }, 7);
  assert.ok(distSvg.includes('<polyline ') && distSvg.includes('class="tt-dist-svg"'), 'Gráfica de distribución debe mostrar barras y línea teórica');
  const globalDiceHtml = sandbox.buildGlobalDiceCardHtml([
    { id: 'gd1', diceLog: { mode: 'manual', total: 5, counts: { 2: 0, 3: 0, 4: 0, 5: 1, 6: 1, 7: 2, 8: 1, 9: 0, 10: 0, 11: 0, 12: 0 } } }
  ]);
  assert.ok(globalDiceHtml.includes('Distribución Acumulada de Dados') && globalDiceHtml.includes('class="tt-dist-svg"'), 'buildGlobalDiceCardHtml debe renderizar tarjeta acumulada');
  sandbox.resetTabletopDiceSession();

  const cardData = sandbox.buildMatchCardData({
    id: 'g-card',
    date: '2026-12-22',
    expansion: 'Ciudades y Caballeros',
    boardId: 'base',
    targetVp: 13,
    seed: 'CATAN-61-CARD:base:3r',
    entries: [
      { playerId: 'p2', name: 'Luis', pieceColor: 'blue', points: 10, winner: false },
      { playerId: 'p1', name: 'Ana', pieceColor: 'red', points: 13, winner: true, metropolis: 1, merchant: true }
    ]
  });
  assert.strictEqual(cardData.entries[0].name, 'Ana', 'buildMatchCardData debe ordenar al ganador primero');
  assert.ok(cardData.entries[0].tags.includes('🏛️1') && cardData.entries[0].tags.includes('💼'), 'buildMatchCardData debe incluir insignias CyC');

  // 15. V6.5: Reglas caseras opcionales (Desierto al centro, Tope de pips <= 12, Sin puerto 2:1 junto a su recurso) + semillas retrocompatibles
  const houseOpts = { ...BALANCED, centerDesert: true, capVertexPips: true, noMatchingPort: true, portPlacementMode: 'random' };
  const houseSeed = sandbox.encodeShareSeed('CATAN-61-HOUSE', 'base', houseOpts);
  const decodedHouse = sandbox.decodeShareSeed(houseSeed);
  assert.strictEqual(decodedHouse.opts.centerDesert && decodedHouse.opts.capVertexPips && decodedHouse.opts.noMatchingPort, true, 'Los bits 18–20 de reglas caseras deben sobrevivir encode/decodeShareSeed');
  const bHouse = generateBoard('base', houseOpts, 'CATAN-61-HOUSE');
  const desertHex = bHouse.hexes.find(h => bHouse.resourceAssignment[h.id] === 'desert');
  assert.ok(desertHex && desertHex.q === 0 && desertHex.r === 2, `En Catán Básico con centerDesert el desierto debe quedar en el centro (0,2), obtuvo (${desertHex?.q},${desertHex?.r})`);
  const houseFair = sandbox.computeBoardFairness(bHouse);
  assert.ok(houseFair.maxVertexPips <= 12, `Con capVertexPips el vértice máximo debe ser <= 12, obtuvo ${houseFair.maxVertexPips}`);
  const matchingPortsCount = bHouse.ports.filter(p => p.type !== 'generic' && bHouse.resourceAssignment[p.hexIds[0]] === p.type).length;
  assert.strictEqual(matchingPortsCount, 0, 'Con noMatchingPort y piezas barajadas en Base no debe haber puertos 2:1 tocando su mismo recurso');
  // En Navegantes con puertos aleatorios también debe evitar puertos 2:1 junto a su recurso
  const bSeaHouse = generateBoard('rumboNuevasOrillas4', { ...BALANCED, noMatchingPort: true, portPlacementMode: 'random' }, 'CATAN-61-SEAH');
  const seaMatchPorts = bSeaHouse.ports.filter(p => p.type !== 'generic' && bSeaHouse.resourceAssignment[p.hexIds[0]] === p.type).length;
  assert.strictEqual(seaMatchPorts, 0, 'Con noMatchingPort en Navegantes (puertos aleatorios) no debe haber puertos 2:1 junto a su recurso');

  // 16. V6.5 (v62): Pips de lagos y caladeros + evitar caladero con el mismo número que un terreno adyacente
  for (const [tplId, seedBase] of [['pescadores4', 'FISH-4P'], ['pescadores6', 'FISH-6P'], ['desierto6', 'FISH-DES6']]) {
    for (let i = 0; i < 6; i++) {
      const bf = generateBoard(tplId, { ...BALANCED, fishermenMode: 'full' }, `${seedBase}-${i}`);
      assert.ok(bf.fisheries && bf.fisheries.length >= 6, `${tplId} debe generar caladeros costeros`);
      const vFish = sandbox.evaluateBoardRules(bf);
      const fishSame = vFish.violations.filter(v => v.code === 'fisherySameNum');
      assert.strictEqual(fishSame.length, 0, `${tplId} (${seedBase}-${i}) no debe tener caladeros con el mismo número que un hexágono adyacente`);
    }
  }
  const bFish = generateBoard('pescadores4', { ...BALANCED, fishermenMode: 'full' }, 'FISH-PIPS-1');
  const fairFish = sandbox.computeBoardFairness(bFish);
  assert.ok(fairFish.fishPips && fairFish.fishPips.lakeCount === 1 && fairFish.fishPips.fisheryCount === 6, 'computeBoardFairness debe contabilizar lago y caladeros en fishPips');
  const expectedFishPips = 6 + bFish.fisheries.reduce((s, f) => s + sandbox.pipCount(f.num), 0);
  assert.strictEqual(fairFish.fishPips.totalPips, expectedFishPips, `fishPips.totalPips debe sumar lago (6) + caladeros (${expectedFishPips})`);
  // Verificar que los vértices del lago suman sus 6 pips al calcular buildPipsLayerSvg
  appState.activePipsOverlay = true;
  const svgFishPips = renderBoardSVG(bFish);
  appState.activePipsOverlay = false;
  assert.ok(svgFishPips.includes('class="pip-top-halo"'), 'El overlay de pips debe incluir el Top 4 con lagos/caladeros');
  // Al editar manualmente un hexágono adyacente a un caladero con su mismo número, evaluateBoardRules debe reportar fisherySameNum
  const targetFishery = bFish.fisheries.find(f => f.hexIds && f.hexIds.length > 0 && bFish.numberAssignment[f.hexIds[0]] != null);
  assert.ok(targetFishery, 'Debe existir al menos un caladero adyacente a un hexágono numerado');
  const origAdjNum = bFish.numberAssignment[targetFishery.hexIds[0]];
  bFish.numberAssignment[targetFishery.hexIds[0]] = targetFishery.num;
  const vEditedFish = sandbox.evaluateBoardRules(bFish);
  assert.ok(vEditedFish.violations.some(v => v.code === 'fisherySameNum'), 'evaluateBoardRules debe detectar fisherySameNum al editar manualmente un hexágono adyacente');
  bFish.numberAssignment[targetFishery.hexIds[0]] = origAdjNum;

  // 17. V6.6: Temporizador opcional por turno en Asistente de Mesa (presets, cuenta regresiva, aviso 15s, fin, +30s y avance de jugador)
  assert.strictEqual(sandbox.formatTimerClock(90000), '01:30', 'formatTimerClock debe formatear 90s como 01:30');
  assert.strictEqual(sandbox.formatTimerClock(150), '00:01', 'formatTimerClock debe redondear hacia arriba milisegundos residuales');
  assert.strictEqual(sandbox.formatTimerClock(0), '00:00', 'formatTimerClock debe formatear 0 como 00:00');
  assert.strictEqual(sandbox.setTabletopTimerDuration(10), 15, 'Duración mínima debe acotarse a 15 s');
  assert.strictEqual(sandbox.setTabletopTimerDuration(999), 600, 'Duración máxima debe acotarse a 600 s');
  assert.strictEqual(sandbox.setTabletopTimerDuration(60), 60, 'Preset 60 s debe fijar duración exacta');
  const t0 = 1000000;
  sandbox.startTabletopTimer(t0);
  assert.strictEqual(sandbox.getTabletopTimerSnapshot().running, true, 'El temporizador debe quedar en ejecución');
  sandbox.tickTabletopTimer(t0 + 46000); // quedan 14 s -> dispara aviso 15s
  const snapWarn = sandbox.getTabletopTimerSnapshot();
  assert.strictEqual(snapWarn.warned15, true, 'Debe activar aviso suave al entrar en los últimos 15 s');
  assert.strictEqual(snapWarn.expired, false, 'No debe expirar con 14 s restantes');
  sandbox.extendTabletopTimer(30, t0 + 46000); // pasa a 44 s -> limpia aviso 15s
  assert.strictEqual(sandbox.getTabletopTimerSnapshot().warned15, false, '+30 s debe limpiar el estado de aviso si supera 15 s');
  sandbox.tickTabletopTimer(t0 + 91000); // llega a 0
  const snapDone = sandbox.getTabletopTimerSnapshot();
  assert.strictEqual(snapDone.expired, true, 'Debe marcarse expirado al llegar a 0');
  assert.strictEqual(snapDone.running, false, 'Debe detenerse automáticamente al expirar');
  // Avance de jugador con orden de turno
  const turnOrder = sandbox.setManualTurnOrder([
    { name: 'Ana', color: '#E03C31' },
    { name: 'Luis', color: '#2E75B6' }
  ]);
  tabletopState.lastOrder = turnOrder;
  tabletopState.timerPlayerIdx = 0;
  tabletopState.timerTurnCount = 1;
  const nxt1 = sandbox.nextTabletopTurn(t0 + 92000);
  assert.strictEqual(nxt1.playerIdx, 1, 'nextTabletopTurn debe avanzar al siguiente jugador');
  assert.strictEqual(nxt1.player.name, 'Luis', 'El jugador activo debe ser Luis');
  assert.strictEqual(nxt1.turnCount, 2, 'El contador de turnos debe incrementarse');
  const nxt2 = sandbox.nextTabletopTurn(t0 + 93000);
  assert.strictEqual(nxt2.playerIdx, 0, 'nextTabletopTurn debe rotar cíclicamente al primer jugador');
  sandbox.resetTabletopTimer();

  // 18. V7.2: Perfil individual de jugador (rachas, mejor expansión, némesis y rival favorable)
  const profPlayers = [
    { id: 'pA', name: 'Ana', color: '#E03C31' },
    { id: 'pB', name: 'Luis', color: '#2E75B6' },
    { id: 'pC', name: 'Sofía', color: '#3B9C52' }
  ];
  const profGames = [
    { id: 'g1', date: '2026-01-01', expansion: 'Catán Estándar', targetVp: 10, entries: [
      { playerId: 'pA', points: 10, winner: true }, { playerId: 'pB', points: 8, winner: false }
    ] },
    { id: 'g2', date: '2026-01-05', expansion: 'Catán Estándar', targetVp: 10, entries: [
      { playerId: 'pA', points: 10, winner: true }, { playerId: 'pB', points: 7, winner: false }
    ] },
    { id: 'g3', date: '2026-01-10', expansion: 'Navegantes', targetVp: 12, entries: [
      { playerId: 'pA', points: 9, winner: false }, { playerId: 'pC', points: 12, winner: true }
    ] },
    { id: 'g4', date: '2026-01-15', expansion: 'Navegantes', targetVp: 12, entries: [
      { playerId: 'pA', points: 10, winner: false }, { playerId: 'pC', points: 12, winner: true }
    ] },
    { id: 'g5', date: '2026-01-20', expansion: 'Catán Estándar', targetVp: 10, entries: [
      { playerId: 'pA', points: 10, winner: true }, { playerId: 'pB', points: 9, winner: false }, { playerId: 'pC', points: 8, winner: false }
    ] }
  ];
  const profA = sandbox.computePlayerProfile('pA', profGames, profPlayers);
  assert.strictEqual(profA.bestWinStreak, 2, 'Mejor racha de victorias de Ana debe ser 2');
  assert.strictEqual(profA.currentWinStreak, 1, 'Racha actual de victorias de Ana debe ser 1');
  assert.strictEqual(profA.bestExpansion?.expansion, 'Catán Estándar', 'Mejor expansión de Ana debe ser Catán Estándar');
  assert.strictEqual(profA.nemesis?.id, 'pC', 'Némesis de Ana debe ser Sofía (2 victorias contra Ana)');
  assert.strictEqual(profA.favoriteRival?.id, 'pB', 'Rival favorable de Ana debe ser Luis (3 victorias de Ana)');
  assert.strictEqual(profA.recentGames[0].id, 'g5', 'recentGames debe ordenar más reciente primero');
  assert.strictEqual(profA.trendPoints.length, 5, 'trendPoints debe contener los 5 puntos cronológicos');

  // 19. V7.4: Gráfica SVG de evolución del perfil y exportación CSV con protección anti-inyección de fórmulas
  const trendSvg = sandbox.buildPlayerTrendSvg(profA.trendPoints);
  assert.ok(trendSvg.includes('class="profile-trend-svg"') && trendSvg.includes('<polyline') && trendSvg.includes('trend-dot--win'), 'buildPlayerTrendSvg debe renderizar curva y puntos ganadores');
  assert.strictEqual(sandbox.buildPlayerTrendSvg([profA.trendPoints[0]]), '', 'buildPlayerTrendSvg debe devolver vacío con menos de 2 partidas');

  const csvHist = sandbox.buildHistoryCsv([
    {
      id: 'g-csv', date: '2026-12-25', expansion: 'Catán Estándar', targetVp: 10,
      tags: ['close_finish', 'road_steal'],
      note: '=SUM(A1:A2) "épica", final',
      entries: [{ playerId: 'pA', name: '=EvilName', points: 10, winner: true }]
    }
  ]);
  assert.ok(csvHist.startsWith('\uFEFF'), 'buildHistoryCsv debe iniciar con BOM UTF-8 para Excel');
  assert.ok(csvHist.includes('"\'=SUM(A1:A2) ""épica"", final"'), 'buildHistoryCsv debe neutralizar fórmulas y escapar comillas/comas');
  assert.ok(csvHist.includes('\'=EvilName'), 'buildHistoryCsv debe neutralizar nombres que inicien con =');

  const csvStats = sandbox.buildStatsCsv([{ player: profPlayers[0], stats: profA.stats }]);
  assert.ok(csvStats.startsWith('\uFEFF') && csvStats.includes('Ana'), 'buildStatsCsv debe exportar cabecera BOM y fila de jugador');
}

console.log('✅ Pruebas de Bloques B, C, D, E, V6.1, colores, estadísticas, PWA, V7.2–V7.4 e i18n (ES/EN) superadas.');
