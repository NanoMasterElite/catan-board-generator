// ============================================================
// INTERFAZ DEL GENERADOR DE MAPAS Y CONTROLES DE ESCENARIO
// ============================================================
import { NO_NUMBER_TYPES, EXPANSIONS, FAMILIES, RESOURCE_META, GENERATOR_VERSION, OPT_CHECKBOXES, HELPERS_OF_CATAN, RESTRICTION_PRESETS, FISHERMEN_MODES, generateRandomSeed, parseSeedVersion, extractBaseSeed, encodeShareSeed, decodeShareSeed } from '../config/constants.js';
import { appState } from '../state/appState.js';
import { BOARD_TEMPLATES } from '../templates/index.js';
import { generateBoard, getForeignIslandVp, getEffectiveTargetVp, evaluateBoardRules, computeRobberHexId } from '../engine/solver.js';
import { templateHasResource, renderCurrentBoard } from '../renderer/svg.js';
import { clearEditHistory, cancelSwapMode, closeEditModal } from './boardEditor.js';
import { showToast, makeBoardSnapshot, escapeHtml, loadKey, saveKey } from '../storage/persistence.js';

const GEN_PREFS_KEY = 'catan_gen_prefs';
const RECENT_MAPS_KEY = 'catan_recent_maps';
const MAX_RECENT_MAPS = 12;

export async function loadRecentMaps() {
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

export function recordRecentMap(board) {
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

export function clearRecentMaps() {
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

export function renderRecentMaps() {
  if (typeof document === 'undefined') return;
  const countEl = document.getElementById('recentMapsCount');
  const listEl = document.getElementById('recentMapsList');
  const clearBtn = document.getElementById('btnClearRecentMaps');
  const list = appState.recentMaps || [];
  if (countEl) countEl.textContent = String(list.length);
  if (clearBtn) clearBtn.style.display = list.length > 0 ? 'inline-block' : 'none';
  if (!listEl) return;

  if (list.length === 0) {
    listEl.innerHTML = '<div class="recent-empty">Aún no hay mapas en el historial.</div>';
    return;
  }
  const curShare = appState.currentBoard?.shareSeed || '';
  listEl.innerHTML = list.map((it, idx) => {
    const isCur = it.shareSeed === curShare;
    const shortSeed = it.baseSeed || extractBaseSeed(it.shareSeed);
    const timeStr = formatRecentTime(it.ts);
    return `<button type="button" class="recent-item${isCur ? ' active' : ''}" data-recent-idx="${idx}" title="Cargar ${escapeHtml(it.shareSeed)}">
      <span class="recent-label">${escapeHtml(it.label)}</span>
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

export function updateSidebarSummaries() {
  if (typeof document === 'undefined') return;
  const opts = getOpts();

  // Resumen dinámico de Módulos y Puertos
  const ckVis = document.getElementById('ckModuleContainer')?.style.display !== 'none';
  const fishVis = document.getElementById('fishermenModuleContainer')?.style.display !== 'none';
  const portVis = document.getElementById('portPlacementContainer')?.style.display !== 'none';
  const modulesDetails = document.getElementById('modulesDetails');
  if (modulesDetails) {
    modulesDetails.style.display = (ckVis || fishVis || portVis) ? 'block' : 'none';
  }
  const modulesMeta = document.getElementById('modulesSummaryMeta');
  if (modulesMeta) {
    const parts = [];
    if (ckVis && opts.citiesAndKnights) parts.push('C&K');
    if (fishVis && opts.fishermenMode && opts.fishermenMode !== 'none') parts.push('Pescadores');
    if (portVis) {
      const tpl = BOARD_TEMPLATES[currentTemplateId()];
      const isFree = tpl && tpl.family === 'nuevomundo';
      const pMode = isFree ? 'random' : (opts.portPlacementMode || 'official');
      parts.push(pMode === 'random' ? (tpl && tpl.framePortLayout ? 'Piezas barajadas' : 'Puertos aleatorios') : 'Puertos oficiales');
    }
    modulesMeta.textContent = parts.join(' · ');
  }

  // Resumen dinámico de Variantes M&B y Mini-expansiones
  const variantsMeta = document.getElementById('variantsSummaryMeta');
  if (variantsMeta) {
    const activeVariants = [
      opts.entreAmigos,
      opts.harbormaster,
      opts.friendlyRobber,
      opts.eventCards,
      opts.catanForTwo,
      opts.helpersOfCatan
    ].filter(Boolean).length;
    variantsMeta.textContent = activeVariants > 0 ? `${activeVariants} activa${activeVariants === 1 ? '' : 's'}` : '';
  }

  // Resumen dinámico de Restricciones avanzadas
  const restrMeta = document.getElementById('restrictionsSummaryMeta');
  if (restrMeta) {
    const activePreset = (typeof document.querySelector === 'function')
      ? document.querySelector('#presetSeg button.active')
      : null;
    const presetTxt = activePreset && typeof activePreset.textContent === 'string' ? activePreset.textContent.trim() : '';
    restrMeta.textContent = presetTxt || 'Personalizado';
  }
}

export function setActiveTopTab(tab) {
  if (typeof document === 'undefined') return;
  document.querySelectorAll('#topTabs button').forEach(b => {
    const isActive = b.dataset.tab === tab;
    b.classList.toggle('active', isActive);
    b.setAttribute('aria-selected', isActive ? 'true' : 'false');
  });
  const mapgenEl = document.getElementById('view-mapgen');
  const statsEl = document.getElementById('view-stats');
  if (mapgenEl) mapgenEl.style.display = tab === 'mapgen' ? '' : 'none';
  if (statsEl) statsEl.style.display = tab === 'stats' ? '' : 'none';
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

export function saveGeneratorPrefs() {
  const fam = FAMILIES[appState.currentFamilyIdx];
  const opts = {};
  Object.entries(OPT_CHECKBOXES).forEach(([elId, key]) => {
    const el = document.getElementById(elId);
    if (el) opts[key] = !!el.checked;
  });
  saveKey(GEN_PREFS_KEY, {
    v: 1,
    expansion: appState.currentExpansion,
    familyId: fam ? fam.id : 'clasico',
    playerCount: appState.currentPlayerCount,
    fishermenMode: appState.currentFishermenMode,
    portPlacementMode: appState.currentPortPlacementMode,
    opts
  }, { silent: true });
}

export async function loadGeneratorPrefs() {
  const prefs = await loadKey(GEN_PREFS_KEY, null);
  if (!prefs || typeof prefs !== 'object') return false;
  if (prefs.expansion && EXPANSIONS.some(e => e.id === prefs.expansion)) {
    appState.currentExpansion = prefs.expansion;
  }
  if (prefs.familyId) {
    const idx = FAMILIES.findIndex(f => f.id === prefs.familyId && f.expansion === appState.currentExpansion);
    if (idx !== -1) appState.currentFamilyIdx = idx;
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

export function showBoardError(message) {
  const banner = document.getElementById('boardErrorBanner');
  if (!banner) return;
  banner.textContent = '⚠️ ' + message;
  banner.style.display = 'block';
}

export function hideBoardError() {
  const banner = document.getElementById('boardErrorBanner');
  if (!banner) return;
  banner.style.display = 'none';
  banner.textContent = '';
}

export function currentTemplateId() {
  const fam = FAMILIES[appState.currentFamilyIdx];
  return fam.variants[appState.currentPlayerCount] || fam.variants['4'] || Object.values(fam.variants)[0];
}

export function renderExpansionSeg() {
  const el = document.getElementById('expansionSeg');
  if (!el) return;
  // La visibilidad de fishermenModuleContainer se maneja en renderFishermenSeg
  el.innerHTML = EXPANSIONS.map(exp => `
    <button data-exp="${exp.id}" class="${appState.currentExpansion === exp.id ? 'active' : ''}">
      <div>
        <span>${exp.label}</span>
        <span class="exp-desc">${exp.desc}</span>
      </div>
    </button>
  `).join('');

  el.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', () => {
      if (appState.currentExpansion === btn.dataset.exp) return;
      appState.currentExpansion = btn.dataset.exp;
      const firstIdx = FAMILIES.findIndex(f => f.expansion === appState.currentExpansion);
      if (firstIdx !== -1) {
        appState.currentFamilyIdx = firstIdx;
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

export function renderFamilySeg() {
  const el = document.getElementById('familySeg');
  if (!el) return;
  const filtered = FAMILIES.map((f, idx) => ({ ...f, globalIdx: idx })).filter(f => f.expansion === appState.currentExpansion);

  el.innerHTML = filtered.map(f => `
    <button data-idx="${f.globalIdx}" class="${appState.currentFamilyIdx === f.globalIdx ? 'active' : ''}">
      ${f.label}
      <span class="scenario-sublabel">${f.sublabel}</span>
    </button>
  `).join('');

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

export function renderFishermenSeg() {
  const el = document.getElementById('fishermenSeg');
  if (!el) return;
  
  const fishContainer = document.getElementById('fishermenModuleContainer');
  const fam = FAMILIES[appState.currentFamilyIdx];
  const isClasico = appState.currentExpansion === 'clasico';
  const isExploradores = appState.currentExpansion === 'exploradores';
  const isPescadores = fam && fam.id === 'pescadores';

  if (fishContainer) {
    fishContainer.style.display = (isClasico || isExploradores || isPescadores) ? 'none' : 'block';
  }

  if (isClasico || isExploradores) {
    appState.currentFishermenMode = 'none';
  } else if (isPescadores) {
    appState.currentFishermenMode = 'full';
  }

  const modes = [
    { id: 'none', label: '⚪ Desactivado' },
    { id: 'full', label: '🐟 Lagos y Caladeros' },
    { id: 'fisheries_only', label: '🎣 Solo Caladeros' },
    { id: 'lakes_only', label: '🌊 Solo Lagos' }
  ];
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

export function renderPortPlacementSeg() {
  const container = document.getElementById('portPlacementContainer');
  const el = document.getElementById('portPlacementSeg');
  const hint = document.getElementById('portPlacementHint');
  if (!el) return;

  const tpl = BOARD_TEMPLATES[currentTemplateId()];
  const expectedPorts = Object.values((tpl && tpl.ports) || {}).reduce((a, b) => a + b, 0);
  if (container) container.style.display = expectedPorts > 0 ? 'block' : 'none';
  if (expectedPorts === 0) return;

  const hasPrintedFrame = !!(tpl && tpl.framePortLayout);
  const hasOfficial = hasPrintedFrame || !!(tpl && (tpl.officialPorts || (tpl.gridVariants && tpl.gridVariants.some(v => v.officialPorts))));
  const isFreeNewWorld = !!(tpl && tpl.family === 'nuevomundo');
  const mode = (isFreeNewWorld) ? 'random' : (appState.currentPortPlacementMode || 'official');

  const officialLabel = hasPrintedFrame ? '📜 Marco oficial' : '📜 Oficial';
  const randomLabel = hasPrintedFrame ? '🎲 Barajar piezas' : '🎲 Aleatorios (Patrones)';
  const officialTitle = hasPrintedFrame
    ? 'Orden fijo de las piezas físicas del marco según el reglamento 6.ª ed.'
    : (hasOfficial ? 'Posiciones exactas del reglamento oficial 6.ª edición' : 'Posiciones fijas estándar del marco');
  const randomTitle = hasPrintedFrame
    ? 'Montaje variable 6.ª ed.: baraja las piezas completas del marco sin separar sus puertos impresos'
    : 'Randomiza ubicaciones respetando patrones de distancia, islas y marco exterior';

  el.innerHTML = `
    <button data-pm="official" class="${mode === 'official' ? 'active' : ''}" ${isFreeNewWorld ? 'disabled' : ''} title="${officialTitle}">${officialLabel}</button>
    <button data-pm="random" class="${mode === 'random' ? 'active' : ''}" title="${randomTitle}">${randomLabel}</button>
  `;

  if (hint) {
    if (isFreeNewWorld) {
      hint.textContent = 'Reglamento 6.ª ed. (Un Nuevo Mundo): archipiélago libre, siempre coloca puertos aleatorios con ≥1 arista de separación.';
    } else if (hasPrintedFrame && mode === 'official') {
      hint.textContent = 'Montaje fijo 6.ª ed.: piezas del marco en su orden oficial con los puertos impresos intactos.';
    } else if (hasPrintedFrame && mode === 'random') {
      hint.textContent = 'Montaje variable 6.ª ed.: baraja las piezas físicas del marco manteniendo inseparables los puertos impresos en cada pieza (p. ej. Arcilla 2:1 + 3:1).';
    } else if (mode === 'official' && hasOfficial) {
      hint.textContent = 'Posiciones exactas del reglamento oficial 6.ª ed. · Puedes mezclar o fijar los tipos 2:1 / 3:1 en Restricciones avanzadas.';
    } else if (mode === 'official') {
      hint.textContent = 'Posiciones fijas estándar del marco (sin desplazamiento aleatorio entre semillas).';
    } else if (tpl && tpl.portPattern) {
      const styleDesc = {
        per_island: 'reparto proporcional por isla + separación ≥1 arista',
        outer_frame: 'preferencia de costa exterior + separación 1–3 aristas',
        perimeter: 'perímetro costero con espaciado orgánico de 1–3 aristas',
        any_coast: 'cualquier costa válida con separación ≥1 arista'
      }[tpl.portPattern.style] || 'patrones costeros oficiales';
      const outerExtra = tpl.portPattern.preferOuterFrame ? ' (priorizando marco exterior)' : '';
      hint.textContent = `Ubicaciones aleatorias por semilla: ${styleDesc}${outerExtra}.`;
    } else {
      hint.textContent = 'Ubicaciones rotadas aleatoriamente en cada semilla respetando separación mínima.';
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

export function renderPlayerCountSeg() {
  const fam = FAMILIES[appState.currentFamilyIdx];
  const el = document.getElementById('playerCountSeg');
  if (!fam.variants[appState.currentPlayerCount]) {
    appState.currentPlayerCount = fam.variants['4'] ? '4' : Object.keys(fam.variants)[0];
  }
  const isEP = appState.currentExpansion === 'exploradores';
  el.innerHTML = `
    <button data-pc="3" class="${appState.currentPlayerCount === '3' ? 'active' : ''}" ${!fam.variants['3'] ? 'disabled' : ''}>3 jugadores</button>
    <button data-pc="4" class="${appState.currentPlayerCount === '4' ? 'active' : ''}" ${!fam.variants['4'] ? 'disabled' : ''}>${isEP ? '2–4 jugadores' : '4 jugadores'}</button>
    <button data-pc="6" class="${appState.currentPlayerCount === '6' ? 'active' : ''}" ${!fam.variants['6'] ? 'disabled' : ''}>5–6 jugadores</button>
  `;
  el.querySelectorAll('button:not([disabled])').forEach(btn => {
    btn.addEventListener('click', () => { appState.currentPlayerCount = btn.dataset.pc; renderPlayerCountSeg(); renderPortPlacementSeg(); renderVariantsModule(); saveGeneratorPrefs(); doGenerate(); });
  });

  const noteBox = document.getElementById('scenarioNote');
  const tpl = BOARD_TEMPLATES[currentTemplateId()];
  if (tpl && tpl.rulesNote) {
    noteBox.style.display = 'block';
    noteBox.innerHTML = '<b class="scenario-note-lead">📜 Notas del escenario:</b> ' + tpl.rulesNote;
  } else {
    noteBox.style.display = 'none';
  }
}

export function isCkCompatibleFamily(famId) {
  return famId !== 'ataquebarbaros' && famId !== 'mercaderes' && !String(famId || '').startsWith('ep_');
}

export function renderCkModule() {
  const container = document.getElementById('ckModuleContainer');
  const cb = document.getElementById('optCitiesAndKnights');
  const hint = container ? container.querySelector('.hint') : null;
  const fam = FAMILIES[appState.currentFamilyIdx];
  const compatible = !fam || isCkCompatibleFamily(fam.id);
  if (container) container.style.display = compatible ? 'block' : 'none';
  if (cb && !compatible) cb.checked = false;
  if (hint && fam) {
    if (fam.id === 'rumbo' || fam.id === 'desierto') {
      hint.textContent = '✅ Recomendado con C&K (6.ª ed. p. 12) · Ladrón/Pirata en pista bárbara · +2 PV';
    } else if (fam.id === 'oceania' || fam.id === 'islas') {
      hint.textContent = '⚠ No recomendado por 6.ª ed. (p. 12): niebla o muchas islas potencian a los bárbaros';
    } else {
      hint.textContent = '6.ª ed.: Ladrón/Pirata inician fuera del tablero (pista bárbara) · +2 PV en Navegantes';
    }
  }
}

export function renderVariantsModule() {
  const tpl = BOARD_TEMPLATES[currentTemplateId()];
  const isEP = !!(tpl && tpl.explorersPirates);
  const is56p = appState.currentPlayerCount === '6';
  const hasRobber = !(tpl && (tpl.noRobber || tpl.explorersPirates));

  const rules = [
    ['rowOptEntreAmigos', 'optEntreAmigos', true],
    ['rowOptHarbormaster', 'optHarbormaster', !isEP],
    ['rowOptFriendlyRobber', 'optFriendlyRobber', hasRobber],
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

export function getOpts() {
  const fam = FAMILIES[appState.currentFamilyIdx];
  const tpl = BOARD_TEMPLATES[currentTemplateId()];
  const isEP = !!(tpl && tpl.explorersPirates);
  const is56p = appState.currentPlayerCount === '6';
  const hasRobber = !(tpl && (tpl.noRobber || tpl.explorersPirates));
  const ckCompatible = !fam || isCkCompatibleFamily(fam.id);
  const ckEl = document.getElementById('optCitiesAndKnights');
  const checked = id => !!(document.getElementById(id) && document.getElementById(id).checked);
  return {
    noSameAdjacent: document.getElementById('optNoSameAdjacent').checked,
    noRedAdjacent: document.getElementById('optNoRedAdjacent').checked,
    noSameNumberAdjacent: document.getElementById('optNoSameNumber').checked,
    noSameResourceNumber: document.getElementById('optNoSameResourceNumber').checked,
    noTwoTwelveAdjacent: document.getElementById('optNoTwoTwelveAdjacent').checked,
    pipBalance: document.getElementById('optPipBalance').checked,
    randomPorts: document.getElementById('optRandomPorts') ? document.getElementById('optRandomPorts').checked : true,
    portPlacementMode: appState.currentPortPlacementMode || 'official',
    citiesAndKnights: !!(ckCompatible && ckEl && ckEl.checked),
    entreAmigos: checked('optEntreAmigos'),
    harbormaster: !isEP && checked('optHarbormaster'),
    friendlyRobber: hasRobber && checked('optFriendlyRobber'),
    eventCards: !isEP && checked('optEventCards'),
    catanForTwo: !isEP && !is56p && checked('optCatanForTwo'),
    helpersOfCatan: checked('optHelpersOfCatan'),
    fishermenMode: appState.currentFishermenMode,
    pipAttempts: 30
  };
}

export function qualityBadge(score, hasWater) {
  const good = hasWater ? 6 : 4, mid = hasWater ? 10 : 7;
  if (score < good) return '<span class="badge good">Excelente</span>';
  if (score < mid) return '<span class="badge mid">Buena</span>';
  return '<span class="badge low">Irregular</span>';
}

export function countConnectedGroups(hexIds, adjacency) {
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

export function renderBoardStats(board) {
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
  const totalNumbers = board.numberAssignment.filter(n => n !== null && n !== undefined).length + (board.template.dualTwoTwelve ? 1 : 0);
  const numbersLabel = board.template.dualTwoTwelve ? `${totalNumbers} fichas numéricas (2/12 apiladas)` : `${totalNumbers} fichas numéricas`;
  const scoreDisplay = (opts.pipBalance || board.isEdited) ? qualityBadge(board.pipScore, waterCount > 0) : '<span class="badge mid">No evaluado</span>';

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
    if (board.selectedVariant && board.selectedVariant.variantName) {
      varStr = ` (${board.selectedVariant.variantName}: tamaños ${sizes.join(' / ')})`;
    } else if (sizes.length) {
      varStr = ` (tamaños ${sizes.join(' / ')})`;
    }

    islandLine = `${sizes.length} islas separadas por mar${varStr} · `;
  } else if (board.template.family === 'rumbo') {
    const landIslotes = (board.regionHexIds.islote || []).filter(id => board.resourceAssignment[id] && board.resourceAssignment[id] !== 'water');
    const n = landIslotes.length ? countConnectedGroups(landIslotes, board.adjacency) : 0;
    islandLine = `Isla principal + ${n} islote${n === 1 ? '' : 's'} · `;
  } else if (board.template.family === 'desierto') {
    const landIslotes = (board.regionHexIds.islote || []).filter(id => board.resourceAssignment[id] && board.resourceAssignment[id] !== 'water');
    const n = landIslotes.length ? countConnectedGroups(landIslotes, board.adjacency) : 0;
    islandLine = `Isla principal + desierto + ${n} región${n === 1 ? '' : 'es'} inexplorada${n === 1 ? '' : 's'} · `;
  } else if (board.template.family === 'oceania') {
    islandLine = `2 islas principales + ${fogs} niebla (tierra ignota) · `;
  } else if (board.template.explorersPirates) {
    const MISSION_LABELS = { lairs: '🏴‍☠️ Guaridas', fish: '🐟 Peces', spices: '🌶️ Especias' };
    const mBadges = (board.template.missions || []).map(m => MISSION_LABELS[m]).filter(Boolean).join(' + ');
    islandLine = (mBadges ? `Misiones: ${mBadges} · ` : 'Escenario introductorio · ') + `Isla inicial: `;
  }

  const epFogLine = (fogsParrot > 0 || fogsGoose > 0) ? ` · 🦜 ${fogsParrot} Loro · 🪿 ${fogsGoose} Ganso` : '';
  const councilLine = councilCount > 0 ? ' · 🏛️ Consejo de Catán' : '';
  const fogLine = (fogs > 0 ? ` · ${fogs} niebla (tierra ignota)` : '') + epFogLine + councilLine;
  const waterLine = waterCount > 0 ? ` · ${waterCount} hex. de mar` : '';
  const fishLine = (board.fisheries && board.fisheries.length > 0) ? ` · ${board.fisheries.length} caladeros 🐟` : '';
  const activeExpForVp = board.template.explorersPirates
    ? 'Exploradores y Piratas'
    : (opts.citiesAndKnights
      ? (board.template.seafarers ? 'Ciudades y Caballeros + Navegantes' : 'Ciudades y Caballeros')
      : (board.template.seafarers ? 'Navegantes' : 'Catán Estándar'));
  const effectiveVp = getEffectiveTargetVp(tplId, activeExpForVp, !!opts.entreAmigos, !!opts.harbormaster);
  const targetVpBadge = `<span class="badge badge-vp" title="Meta de Puntos de Victoria">🎯 Meta: ${effectiveVp} PV</span>`;

  const expectedPorts = Object.values(board.template.ports).reduce((a, b) => a + b, 0);
  const portsShortfall = expectedPorts - board.ports.length;

  let warningsHtml = '';
  if (board.isEdited) {
    warningsHtml += ` <span class="badge edited" title="Mapa modificado manualmente; la semilla regenera el mapa original sin estas ediciones">✏️ Editado</span>`;
  }
  const ruleViolations = (board.ruleViolations && board.ruleViolations.violations) || [];
  ruleViolations.forEach(v => {
    const cnt = v.count > 1 ? ` (${v.count})` : '';
    warningsHtml += ` <span class="badge low" title="Regla infringida en el tablero actual (hexágonos marcados con borde rojo discontinuo)">⚠️ ${escapeHtml(v.label)}${cnt}</span>`;
  });
  if (opts.citiesAndKnights) {
    const pieceNote = (board.template.seafarers && !board.template.noPirate) ? 'Ladrón y Pirata' : 'Ladrón';
    warningsHtml += ` <span class="badge badge-ck" title="Regla 6.ª ed. C&K: entran en juego tras el primer ataque bárbaro">⚔️ C&K (${pieceNote} en pista bárbara)</span>`;
    if (board.template.family === 'rumbo' || board.template.family === 'desierto') {
      warningsHtml += ` <span class="badge good" title="El reglamento 6.ª ed. de Ciudades y Caballeros (pág. 12) recomienda especialmente Rumbo a Nuevas Orillas y A Través del Desierto">✅ Recomendado para C&K</span>`;
    } else if (board.template.family === 'oceania' || board.template.family === 'islas') {
      warningsHtml += ` <span class="badge mid" title="El reglamento 6.ª ed. de Ciudades y Caballeros (pág. 12) desaconseja Oceanía (niebla) y Las Islas (muchas islas pequeñas) porque potencian en exceso a los bárbaros">⚠ C&K no recomendado aquí</span>`;
    }
  }
  if (opts.entreAmigos) {
    warningsHtml += ` <span class="badge badge-green" title="Mini-expansión Entre Amigos (Frenemies): +1 PV a la meta; fichas de favor por buenas acciones">🤝 Entre Amigos (+1 PV)</span>`;
  }
  if (opts.harbormaster) {
    warningsHtml += ` <span class="badge badge-blue" title="Capitán de Puerto (Harbors of Catan): +1 PV a la meta; +2 PV al tener ≥3 PV en puertos">⚓ Capitán (+1 PV)</span>`;
  }
  if (opts.friendlyRobber) {
    warningsHtml += ` <span class="badge badge-green" title="El ladrón no puede afectar a jugadores con 2 PV o menos">🤝 Ladrón Amigable</span>`;
  }
  if (opts.eventCards) {
    warningsHtml += ` <span class="badge badge-purple" title="Mazo de 37 cartas de evento reemplaza los dados (5 cartas bajo Año Nuevo)">🃏 Cartas de Evento</span>`;
  }
  if (opts.catanForTwo) {
    warningsHtml += ` <span class="badge badge-amber" title="2 jugadores + 2 neutrales + 20 fichas de comercio + 2 tiradas distintas/turno">👥 Catán para Dos</span>`;
  }
  if (opts.helpersOfCatan) {
    warningsHtml += ` <span class="badge badge-teal" title="10 cartas reversibles A/B (A1–A6 inicial + 4 en expositor)">🧑‍🤝‍🧑 Ayudantes</span>`;
    if (opts.citiesAndKnights || board.template.explorersPirates) {
      warningsHtml += ` <span class="badge mid" title="Candamir y Vincent usan cartas de desarrollo/caballeros del juego base; retíralos o adáptalos con C&K o E&P">⚠ Ayudantes: revisar Candamir/Vincent</span>`;
    }
  }
  if (portsShortfall > 0) {
    warningsHtml += ` <span class="badge low" title="Algunas aristas no eran válidas para colocar puertos">⚠ ${board.ports.length}/${expectedPorts} puertos</span>`;
  }
  if (board.ports && board.ports._relaxLevel > 0) {
    warningsHtml += ` <span class="badge mid" title="Algunos puertos se colocaron relajando la separación visual para no perder ninguno">⚠ Puertos con separación reducida</span>`;
  }
  if (board.relaxed) warningsHtml += ' <span class="badge low">⚠ Restricciones relajadas</span>';
  if (board.template.approximate) {
    warningsHtml += ' <span class="badge low">⚠ Diseño aproximado, no es el mapa oficial</span>';
  }

  const extraNotes = [];
  if (opts.entreAmigos) {
    extraNotes.push('🤝 <b>Entre Amigos (Frenemies):</b> Recibe fichas de favor al regalar recursos, conectar carreteras ajenas o colocar el ladrón sin perjudicar (+1 PV a la meta).');
  }
  if (opts.eventCards) {
    extraNotes.push(opts.citiesAndKnights
      ? '🃏 <b>Cartas de Evento + C&K:</b> Baraja 36 cartas, pon 5 bajo Año Nuevo; tira además el dado de eventos y el dado rojo.'
      : '🃏 <b>Cartas de Evento:</b> Baraja 36 cartas, coloca 5 bajo Año Nuevo y usa el mazo en lugar de los dados.');
  }
  if (opts.catanForTwo) {
    extraNotes.push('👥 <b>Catán para Dos:</b> 5 fichas de comercio por jugador (10 en reserva), 2 poblados neutrales iniciales y 2 tiradas de producción distintas por turno.');
  }
  let helpersBox = '';
  if (opts.helpersOfCatan) {
    const helperRows = HELPERS_OF_CATAN.map(h =>
      `<div class="helper-row"><b>${escapeHtml(h.name)}</b> <span class="helper-slot">(${escapeHtml(h.slot)})</span>: ${escapeHtml(h.desc)}</div>`
    ).join('');
    helpersBox = `<div class="stats-helpers-block"><div class="helpers-title">🧑‍🤝‍🧑 Los 10 Ayudantes de Catán (pila A1–A6 + 4 expositor)</div>${helperRows}</div>`;
  }
  const prepParts = [];
  if (board.template.fogStackNote) {
    prepParts.push(`<div>🌫️ <b>Pilas boca abajo:</b> ${escapeHtml(board.template.fogStackNote).replace(/\n/g, '<br>')}</div>`);
  }
  if (extraNotes.length) {
    prepParts.push(extraNotes.map(n => `<div>${n}</div>`).join(''));
  }
  if (helpersBox) prepParts.push(helpersBox);

  const prepSectionHtml = prepParts.length
    ? `<details class="stats-prep"><summary>📜 Preparación y notas del escenario (${prepParts.length})</summary><div class="stats-prep-body">${prepParts.join('')}</div></details>`
    : '';

  const portModeSuffix = board.ports && board.ports._isPrintedFrame
    ? (board.ports._isOfficialLayout ? ' (marco oficial)' : ' (piezas barajadas)')
    : (board.ports && board.ports._isOfficialLayout
      ? ' (oficiales)'
      : (opts.portPlacementMode === 'random' ? ' (aleatorios)' : ''));
  const portsText = board.template.explorersPirates ? 'Comercio 3:1 (sin puertos)' : `${board.ports.length} puertos${portModeSuffix}`;
  const seedNote = board.isEdited ? ' <span class="seed-edited-note">(semilla base, sin ediciones manuales)</span>' : '';
  const statsEl = document.getElementById('statsBox');
  if (statsEl) {
    statsEl.innerHTML =
      `<div class="stats-summary"><b>${escapeHtml(board.template.label)}</b> ${targetVpBadge}${warningsHtml}<br>${islandLine}${landHexes} hexágonos de tierra${fogLine}${waterLine}${fishLine} · ${numbersLabel} · ${portsText}<br>Equilibrio: ${scoreDisplay} · Semilla: <code>${escapeHtml(shareSeed)}</code>${seedNote}</div>${prepSectionHtml}`;
  }
  const printHead = document.getElementById('printSheetHeader');
  if (printHead) {
    const editedLbl = board.isEdited ? ' · ✏️ Editado' : '';
    printHead.innerHTML =
      `<div class="print-sheet-title">${escapeHtml(board.template.label)}</div>` +
      `<div class="print-sheet-meta"><b>Meta: ${effectiveVp} PV</b> · Semilla: <code>${escapeHtml(shareSeed)}</code>${editedLbl}</div>`;
  }
  const printFoot = document.getElementById('printSheetFooter');
  if (printFoot) {
    const footLines = [];
    footLines.push(`<div><b>Resumen:</b> ${islandLine}${landHexes} hexágonos de tierra${fogLine}${waterLine}${fishLine} · ${numbersLabel} · ${portsText}</div>`);
    if (board.template.rulesNote) {
      footLines.push(`<div><b>Reglas del escenario:</b> ${escapeHtml(board.template.rulesNote)}</div>`);
    }
    if (board.template.fogStackNote) {
      footLines.push(`<div><b>Pilas boca abajo:</b> ${escapeHtml(board.template.fogStackNote).replace(/\n/g, ' · ')}</div>`);
    }
    if (extraNotes.length) {
      extraNotes.forEach(n => footLines.push(`<div>${n}</div>`));
    }
    if (opts.helpersOfCatan) {
      const hNames = HELPERS_OF_CATAN.map(h => `${h.name} (${h.slot})`).join(' · ');
      footLines.push(`<div><b>Los 10 Ayudantes:</b> ${escapeHtml(hNames)}</div>`);
    }
    printFoot.innerHTML = footLines.join('');
  }
  updateSidebarSummaries();
}

export function buildStandaloneBoardSvg(svgEl) {
  if (!svgEl) return null;
  let raw = '';
  if (typeof svgEl.cloneNode === 'function' && typeof XMLSerializer !== 'undefined') {
    const clone = svgEl.cloneNode(true);
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    const vg = clone.querySelector ? clone.querySelector('#viewportGroup') : null;
    if (vg) vg.setAttribute('transform', 'translate(0,0) scale(1)');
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
  raw = raw.replace(/transform="translate\([^)]*\)\s*scale\([^)]*\)"/, 'transform="translate(0,0) scale(1)"');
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

export function onBoardEdited(board) {
  renderBoardStats(board);
  renderLegend(board);
}

export function doGenerate(customSeed, { skipHistory = false } = {}) {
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
    const errMsg = e.message || 'No se pudo generar un tablero válido.';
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
  appState.currentBoard = board;
  const seedInputEl = document.getElementById('seedInput');
  if (seedInputEl) seedInputEl.value = shareSeed;

  renderCurrentBoard();
  renderBoardStats(board);
  renderLegend(board);
  if (!skipHistory) recordRecentMap(board);
  return true;
}

export function renderLegend(board) {
  const template = board ? board.template : BOARD_TEMPLATES[currentTemplateId()];
  const items = [['wood', 'Bosque'], ['brick', 'Colinas'], ['sheep', 'Pastos'], ['wheat', 'Campos'], ['ore', 'Montañas']];
  if (templateHasResource(template, 'desert') || (board && board.hexes.some(h => board.resourceAssignment[h.id] === 'desert'))) items.push(['desert', 'Desierto']);
  if (templateHasResource(template, 'gold') || (board && board.hexes.some(h => board.resourceAssignment[h.id] === 'gold'))) items.push(['gold', 'Río Aurífero (río azul en fondo dorado)']);
  if (templateHasResource(template, 'castle') || (board && board.hexes.some(h => board.resourceAssignment[h.id] === 'castle'))) items.push(['castle', 'Castillo']);
  if (templateHasResource(template, 'lake') || (board && board.hexes.some(h => board.resourceAssignment[h.id] === 'lake' || board.resourceAssignment[h.id] === 'lake2'))) items.push(['lake', 'Lago de Pesca']);
  if (templateHasResource(template, 'swamp') || (board && board.hexes.some(h => board.resourceAssignment[h.id] === 'swamp'))) items.push(['swamp', 'Pantano']);
  if (templateHasResource(template, 'oasis') || (board && board.hexes.some(h => board.resourceAssignment[h.id] === 'oasis'))) items.push(['oasis', 'Oasis']);
  if (templateHasResource(template, 'quarry') || (board && board.hexes.some(h => board.resourceAssignment[h.id] === 'quarry'))) items.push(['quarry', 'Cantera Mármol']);
  if (templateHasResource(template, 'glassworks') || (board && board.hexes.some(h => board.resourceAssignment[h.id] === 'glassworks'))) items.push(['glassworks', 'Fábrica Vidrio']);
  if (template.family === 'oceania' || template.fogCells || templateHasResource(template, 'fog') || (board && board.hexes.some(h => board.resourceAssignment[h.id] === 'fog'))) items.push(['fog', 'Tierra Ignota (Niebla)']);
  if (board && board.hexes.some(h => board.resourceAssignment[h.id] === 'fogParrot')) items.push(['fogParrot', '🦜 Región Loro (boca abajo)']);
  if (board && board.hexes.some(h => board.resourceAssignment[h.id] === 'fogGoose')) items.push(['fogGoose', '🪿 Región Ganso (boca abajo)']);
  if (board && board.hexes.some(h => board.resourceAssignment[h.id] === 'council')) items.push(['council', '🏛️ Consejo de Catán']);
  if (template.proceduralIslands || template.islands || template.waterInPool || template.proceduralFixedSizeIslands || template.officialArcLayout || template.gridMap || template.gridVariants) items.push(['water', 'Mar']);

  let html = items.map(([k, label]) => `<div class="legend-item" data-terrain="${k}"><span class="legend-swatch" style="background:${HEX_FILL_HEX[k]}"></span>${label}</div>`).join('');
  if (template && template.explorersPirates) {
    html += `<div class="legend-item">🟢 Costa inicial de Asentamiento Portuario</div>`;
  } else {
    html += `<div class="legend-item" data-terrain="port-generic">⚓ Puerto genérico 3:1</div><div class="legend-item" data-terrain="port-specific">🎯 Puerto específico 2:1</div>`;
  }
  if (board && board.fisheries && board.fisheries.length > 0) {
    html += `<div class="legend-item" data-terrain="fishery">🐟 Caladero de pesca</div>`;
  }
  if (template && Array.isArray(template.rivers) && template.rivers.length > 0) {
    html += `<div class="legend-item">🌉 Río y sitio de puente</div>`;
  }
  if (template && Array.isArray(template.clothVillages) && template.clothVillages.length > 0) {
    html += `<div class="legend-item">🧵 Aldea de tela (2 telas = 1 PV)</div>`;
  }
  if (template && Array.isArray(template.tribalRewards) && template.tribalRewards.length > 0) {
    html += `<div class="legend-item">🏆/🃏 Recompensa del Pueblo Perdido</div>`;
  }
  if (template && Array.isArray(template.pirateFortresses) && template.pirateFortresses.length > 0) {
    html += `<div class="legend-item">🏴‍☠️ Fortaleza y ruta pirata</div>`;
  }
  if (template && Array.isArray(template.wonderMarkers) && template.wonderMarkers.length > 0) {
    html += `<div class="legend-item">🧱/🌉/🗼 Sitio de Maravilla</div>`;
  }

  const legendEl = document.getElementById('legend');
  legendEl.innerHTML = html;

  legendEl.querySelectorAll('[data-terrain]').forEach(item => {
    item.addEventListener('click', () => {
      const terrain = item.dataset.terrain;
      if (appState.highlightedTerrain === terrain) {
        appState.highlightedTerrain = null;
        legendEl.querySelectorAll('[data-terrain]').forEach(i => i.classList.remove('dimmed'));
      } else {
        appState.highlightedTerrain = terrain;
        legendEl.querySelectorAll('[data-terrain]').forEach(i => i.classList.toggle('dimmed', i.dataset.terrain !== terrain));
      }
      renderCurrentBoard();
    });
  });
}

export function applyTemplateAndOpts(templateId, opts) {
  const famIdx = FAMILIES.findIndex(f => Object.values(f.variants).includes(templateId));
  if (famIdx === -1) return false;
  const fam = FAMILIES[famIdx];
  appState.currentExpansion = fam.expansion;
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

export function getSeedFromUrlHash() {
  const hash = (window.location && window.location.hash) || '';
  if (!hash || hash.length < 2) return null;
  const params = new URLSearchParams(hash.slice(1));
  if (params.get('seed') || params.get('s')) return hash;
  return null;
}

export function applySeedInput(rawInput, { fromUrl = false } = {}) {
  const decoded = decodeShareSeed(rawInput);
  if (!decoded.baseSeed) return false;
  if (decoded.templateId) {
    const applied = applyTemplateAndOpts(decoded.templateId, decoded.opts);
    if (!applied) {
      showToast(`⚠️ El escenario "${decoded.templateId}" de esta semilla no existe en el generador.`, 'warn', 6000);
    }
  }
  const ok = doGenerate(decoded.baseSeed);
  const v = parseSeedVersion(decoded.baseSeed);
  if (v && v !== GENERATOR_VERSION) {
    showToast(`⚠️ Esta semilla se creó con la versión ${v} del generador (actual: ${GENERATOR_VERSION}). El mapa puede no ser idéntico al original.`, 'warn', 8000);
  } else if (ok && decoded.isShareCode && !fromUrl) {
    showToast('🗺️ Escenario, opciones y semilla cargados.', 'ok', 3000);
  }
  return ok;
}

export function restoreBoardSnapshot(snap, label) {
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
  clearEditHistory();
  renderCurrentBoard();
  renderBoardStats(appState.currentBoard);
  renderLegend(appState.currentBoard);
  if (snap.v !== GENERATOR_VERSION) {
    showToast(`🗺️ Terrenos y números restaurados exactamente${title} (versión ${snap.v || '?'} → ${GENERATOR_VERSION}; puertos o caladeros podrían variar).`, 'warn', 8000);
  } else {
    showToast(`🗺️ Mapa exacto restaurado${title}.`, 'ok');
  }
}

export function syncPresetButtons() {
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

export function initMapgenListeners({ onSwitchStatsSub } = {}) {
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
        showToast(`📋 Semilla copiada: ${seed} · ⚠️ Mapa editado a mano: la semilla regenera el mapa original sin tus ediciones.`, 'warn', 5500);
      } else {
        showToast(`📋 Semilla copiada: ${seed}`, 'ok', 2800);
      }
    } catch (err) {
      showToast(`No se pudo copiar automáticamente. Semilla: ${seed}`, 'warn', 4000);
    }
  });

  document.getElementById('btnCopyLink')?.addEventListener('click', async () => {
    const seed = document.getElementById('seedInput')?.value.trim() || appState.currentBoard?.shareSeed || appState.currentBoard?.seed || '';
    if (!seed) return;
    const baseHref = (window.location && window.location.href ? window.location.href.split('#')[0] : '');
    const shareUrl = `${baseHref}#seed=${encodeURIComponent(seed)}`;
    try {
      await copyTextToClipboard(shareUrl);
      if (appState.currentBoard && appState.currentBoard.isEdited) {
        showToast('🔗 Enlace copiado · ⚠️ Mapa editado a mano: el enlace regenera el mapa base sin tus ediciones.', 'warn', 5500);
      } else {
        showToast('🔗 Enlace directo copiado (incluye escenario y opciones).', 'ok', 2800);
      }
    } catch (err) {
      showToast(`No se pudo copiar el enlace. Usa #seed=${seed}`, 'warn', 4000);
    }
  });

  document.getElementById('btnClearRecentMaps')?.addEventListener('click', () => {
    clearRecentMaps();
    showToast('🕘 Historial de mapas recientes limpiado.', 'info', 2200);
  });

  // Atajos de teclado del generador y capas (G, H, P, E, +, -, 0)
  window.addEventListener('keydown', (e) => {
    const mapgenView = document.getElementById('view-mapgen');
    if (mapgenView && mapgenView.style.display === 'none') return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || !!(e.target && e.target.isContentEditable)) return;

    const k = e.key ? e.key.toLowerCase() : '';
    if (k === 'g') {
      e.preventDefault();
      triggerRandomGenerate();
    } else if (k === 'h') {
      e.preventDefault();
      document.getElementById('btnToggleHeatmap')?.click();
    } else if (k === 'p') {
      e.preventDefault();
      document.getElementById('btnTogglePips')?.click();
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
    const svgData = new XMLSerializer().serializeToString(svgEl);
    const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = function () {
      const canvas = document.createElement('canvas');
      canvas.width = 1600; canvas.height = 1200;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#0d3542'; ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      canvas.toBlob(function (blob) {
        const link = document.createElement('a');
        link.download = `mapa-catan-${appState.currentBoard?.seed || 'custom'}.png`;
        link.href = URL.createObjectURL(blob);
        link.click();
      });
      URL.revokeObjectURL(url);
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
    showToast('⤓ Mapa vectorial SVG descargado.', 'ok', 2200);
  });

  document.getElementById('btnPrintBoard')?.addEventListener('click', () => {
    if (typeof window.print === 'function') window.print();
  });

  document.getElementById('btnRegisterFromSeed')?.addEventListener('click', () => {
    const seed = document.getElementById('seedInput').value.trim() || appState.currentBoard?.seed || '';
    const tplId = currentTemplateId();
    const tpl = BOARD_TEMPLATES[tplId];

    setActiveTopTab('stats');

    appState.pendingBoardSnapshot = makeBoardSnapshot(appState.currentBoard, seed);
    appState.editingGameId = null;
    if (onSwitchStatsSub) onSwitchStatsSub('newgame');

    if (tplId) {
      const boardEl = document.getElementById('ngBoard');
      if (boardEl) boardEl.value = tplId;
    }
    if (seed) {
      const seedEl = document.getElementById('ngSeed');
      if (seedEl) seedEl.value = seed;
    }

    const boardEl = document.getElementById('ngBoard');
    if (boardEl && tplId) {
      boardEl.value = tplId;
      boardEl.dispatchEvent(new Event('change'));
    }

    const expEl = document.getElementById('ngExpansion');
    if (expEl && appState.currentBoard?.opts?.citiesAndKnights) {
      const preferredCk = tpl?.seafarers ? 'Ciudades y Caballeros + Navegantes' : 'Ciudades y Caballeros';
      if ([...expEl.options].some(o => o.value === preferredCk)) {
        expEl.value = preferredCk;
        expEl.dispatchEvent(new Event('change'));
      }
    }
    const boardOpts = appState.currentBoard?.opts || {};
    const syncCb = (id, val) => {
      const el = document.getElementById(id);
      if (el && val !== undefined) {
        el.checked = !!val;
        el.dispatchEvent(new Event('change'));
      }
    };
    syncCb('ngOptEntreAmigos', boardOpts.entreAmigos);
    syncCb('ngOptPortCaptain', boardOpts.harbormaster);
    syncCb('ngOptFriendlyRobber', boardOpts.friendlyRobber);
    syncCb('ngOptEventCards', boardOpts.eventCards);
    syncCb('ngOptCatanForTwo', boardOpts.catanForTwo);
    syncCb('ngOptHelpers', boardOpts.helpersOfCatan);

    const vpInput = document.getElementById('ngTargetVp');
    if (vpInput) {
      vpInput._userCustomized = false;
      vpInput.value = getEffectiveTargetVp(tplId, expEl ? expEl.value : 'Catán Estándar', !!boardOpts.entreAmigos, !!boardOpts.harbormaster);
      const badge = document.getElementById('targetVpBadge');
      if (badge) badge.textContent = `Oficial (${vpInput.value} PV)`;
    }
  });

  Object.keys(OPT_CHECKBOXES).forEach(id => {
    document.getElementById(id)?.addEventListener('change', () => {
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
