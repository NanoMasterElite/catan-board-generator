// ============================================================
// INTERFAZ DEL GENERADOR DE MAPAS Y CONTROLES DE ESCENARIO
// ============================================================
import { EXPANSIONS, FAMILIES, RESOURCE_META, GENERATOR_VERSION, OPT_CHECKBOXES, HELPERS_OF_CATAN, RESTRICTION_PRESETS, FISHERMEN_MODES, generateRandomSeed, parseSeedVersion, extractBaseSeed, encodeShareSeed, decodeShareSeed } from '../config/constants.js';
import { appState } from '../state/appState.js';
import { BOARD_TEMPLATES } from '../templates/index.js';
import { generateBoard, getEffectiveTargetVp, evaluateBoardRules, computeRobberHexId, computeBoardFairness, isDualToken, parseTokenNumbers } from '../engine/solver.js';
import { templateHasResource, renderCurrentBoard, applyBoardHighlights, getBoardRows, rotateBoard } from '../renderer/svg.js';
import { clearEditHistory, cancelSwapMode, closeEditModal } from './boardEditor.js';
import { openQrModal } from './qr.js';
import { openTabletopModal } from './tabletop.js';
import { showToast, makeBoardSnapshot, sanitizeBoardSnapshot, escapeHtml, loadKey, saveKey } from '../storage/persistence.js';
import { schedulePrefsSync } from '../storage/cloudSync.js';
import { nativeShareOrSaveFile, nativeHaptic } from '../storage/nativeBridge.js';
import { t, getLang, tTerrain, tExpansionTab, tFamily, tTemplateLabel, tTemplateNote, tTemplateFog, tHelper, tRuleViolation } from '../i18n/i18n.js';

const GEN_PREFS_KEY = 'catan_gen_prefs';
const RECENT_MAPS_KEY = 'catan_recent_maps';
const MAX_RECENT_MAPS = 12;
// Opciones puramente de reglas de mesa/PV: no alteran hexágonos ni fichas y por tanto no deben regenerar el mapa
const METADATA_ONLY_OPT_IDS = new Set([
  'optEntreAmigos',
  'optHarbormaster',
  'optEventCards',
  'optCatanForTwo',
  'optHelpersOfCatan'
]);
const RESTRICTION_OPT_IDS = [
  'optNoSameAdjacent',
  'optNoRedAdjacent',
  'optNoSameNumber',
  'optNoSameResourceNumber',
  'optNoTwoTwelveAdjacent',
  'optPipBalance',
  'optResourcePipBalance',
  'optCenterDesert',
  'optCapVertexPips',
  'optNoMatchingPort'
];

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
    listEl.innerHTML = `<div class="recent-empty">${escapeHtml(t('recentEmpty'))}</div>`;
    return;
  }
  const curShare = appState.currentBoard?.shareSeed || '';
  listEl.innerHTML = list.map((it, idx) => {
    const isCur = it.shareSeed === curShare;
    const shortSeed = it.baseSeed || extractBaseSeed(it.shareSeed);
    const timeStr = formatRecentTime(it.ts);
    const tplObj = it.templateId ? BOARD_TEMPLATES[it.templateId] : null;
    const displayLabel = tplObj ? tTemplateLabel(tplObj) : (tTemplateLabel(it.templateId) || it.label);
    return `<button type="button" class="recent-item${isCur ? ' active' : ''}" data-recent-idx="${idx}" title="${escapeHtml(t('recentLoadTitle', { seed: it.shareSeed }))}">
      <span class="recent-label">${escapeHtml(displayLabel)}</span>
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
  const fishVis = document.getElementById('fishermenModuleContainer')?.style.display !== 'none';
  const portVis = document.getElementById('portPlacementContainer')?.style.display !== 'none';
  const modulesDetails = document.getElementById('modulesDetails');
  if (modulesDetails) {
    modulesDetails.style.display = (fishVis || portVis) ? 'block' : 'none';
  }
  const modulesMeta = document.getElementById('modulesSummaryMeta');
  if (modulesMeta) {
    const parts = [];
    if (fishVis && opts.fishermenMode && opts.fishermenMode !== 'none') parts.push(t('summaryFishermen'));
    if (portVis) {
      const tpl = BOARD_TEMPLATES[currentTemplateId()];
      const isFree = tpl && tpl.family === 'nuevomundo';
      const pMode = isFree ? 'random' : (opts.portPlacementMode || 'official');
      parts.push(pMode === 'random'
        ? (tpl && tpl.framePortLayout ? t('summaryShuffleFrame') : t('summaryRandomPorts'))
        : (tpl && tpl.framePortLayout ? t('summaryOfficialFrame') : t('summaryOfficialPorts')));
    }
    modulesMeta.textContent = parts.join(' · ');
  }

  // Resumen dinámico de Variantes M&B y Mini-expansiones
  const variantsMeta = document.getElementById('variantsSummaryMeta');
  if (variantsMeta) {
    const activeVariants = [
      opts.entreAmigos,
      opts.harbormaster,
      opts.eventCards,
      opts.catanForTwo,
      opts.helpersOfCatan
    ].filter(Boolean).length;
    variantsMeta.textContent = activeVariants > 0
      ? (activeVariants === 1 ? t('summaryActiveOne') : t('summaryActiveCount', { n: activeVariants }))
      : '';
  }

  // Resumen dinámico de Restricciones avanzadas
  const restrMeta = document.getElementById('restrictionsSummaryMeta');
  if (restrMeta) {
    const activePreset = (typeof document.querySelector === 'function')
      ? document.querySelector('#presetSeg button.active')
      : null;
    const presetTxt = activePreset && typeof activePreset.textContent === 'string' ? activePreset.textContent.trim() : '';
    if (presetTxt) {
      restrMeta.textContent = presetTxt;
    } else {
      const activeCount = RESTRICTION_OPT_IDS.filter(id => Boolean(document.getElementById(id)?.checked)).length;
      restrMeta.textContent = activeCount > 0
        ? `${t('presetCustom')} · ${activeCount}`
        : t('presetCustom');
    }
  }

  // En Exploradores y Piratas (fixedNumbers), optPipBalance ya balancea pips por recurso internamente
  const tplForRes = BOARD_TEMPLATES[currentTemplateId()];
  const rowResPip = document.getElementById('rowOptResourcePipBalance');
  const cbResPip = document.getElementById('optResourcePipBalance');
  const hintResPip = rowResPip ? rowResPip.querySelector('.hint') : null;
  if (rowResPip && cbResPip) {
    const autoByFixed = Boolean(tplForRes && tplForRes.fixedNumbers && document.getElementById('optPipBalance')?.checked);
    rowResPip.classList.toggle('is-auto-included', autoByFixed);
    if (hintResPip) {
      hintResPip.textContent = autoByFixed
        ? t('optResourcePipBalanceAutoHint')
        : t('optResourcePipBalanceHint');
    }
  }

  // Mostrar/ocultar reglas caseras solo cuando aplican al escenario activo
  const rowCenterDesert = document.getElementById('rowOptCenterDesert');
  if (rowCenterDesert && tplForRes) {
    const hasFreeDesert = Boolean(
      (tplForRes.resourceCounts && (tplForRes.resourceCounts.desert || 0) > 0) ||
      (Array.isArray(tplForRes.regionGroups2) && tplForRes.regionGroups2.some(g => g.resourceCounts && (g.resourceCounts.desert || 0) > 0))
    );
    rowCenterDesert.style.display = hasFreeDesert ? 'flex' : 'none';
  }
  const rowNoMatchPort = document.getElementById('rowOptNoMatchingPort');
  if (rowNoMatchPort && tplForRes) {
    const hasPorts = Object.values(tplForRes.ports || {}).reduce((a, b) => a + b, 0) > 0;
    rowNoMatchPort.style.display = hasPorts ? 'flex' : 'none';
  }
}

export function setActiveTopTab(tab) {
  if (typeof document === 'undefined') return;
  document.querySelectorAll('#topTabs button').forEach(b => {
    const isActive = b.dataset.tab === tab;
    b.classList.toggle('active', isActive);
    b.setAttribute('aria-selected', isActive ? 'true' : 'false');
    b.setAttribute('tabindex', isActive ? '0' : '-1');
  });
  const mapgenEl = document.getElementById('view-mapgen');
  const statsEl = document.getElementById('view-stats');
  if (mapgenEl) mapgenEl.style.display = tab === 'mapgen' ? '' : 'none';
  if (statsEl) statsEl.style.display = tab === 'stats' ? '' : 'none';
}

function setBtnLabel(btn, text) {
  if (!btn) return;
  const label = btn.querySelector ? btn.querySelector('.btn-label') : null;
  if (label) label.textContent = text;
  else btn.textContent = text;
}

export function syncShortcutsToggleUI() {
  if (typeof document === 'undefined') return;
  const btn = document.getElementById('btnToggleShortcuts');
  if (!btn) return;
  const on = appState.shortcutsEnabled !== false;
  btn.classList.toggle('active', on);
  btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  setBtnLabel(btn, on ? t('tbShortcutsOn') : t('tbShortcutsOff'));
  btn.title = t('tbShortcutsTitle');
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
    ckSubGroup: appState.currentCkSubGroup || 'clasico',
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
  let migratedExp = prefs.expansion === 'nav_barbaros' ? 'navegantes' : prefs.expansion;
  // Migración desde V6.2/V6.3 donde C&K era un checkbox en opts
  if (migratedExp !== 'ciudades' && prefs.opts && prefs.opts.citiesAndKnights && ['clasico', 'navegantes', 'barbaros'].includes(migratedExp)) {
    appState.currentCkSubGroup = migratedExp;
    migratedExp = 'ciudades';
  } else if (prefs.ckSubGroup && ['clasico', 'navegantes', 'barbaros'].includes(prefs.ckSubGroup)) {
    appState.currentCkSubGroup = prefs.ckSubGroup;
  }
  if (migratedExp && EXPANSIONS.some(e => e.id === migratedExp)) {
    appState.currentExpansion = migratedExp;
  }
  if (prefs.familyId) {
    const targetExp = appState.currentExpansion === 'ciudades' ? (appState.currentCkSubGroup || 'clasico') : appState.currentExpansion;
    const idx = FAMILIES.findIndex(f => f.id === prefs.familyId && f.expansion === targetExp && (appState.currentExpansion !== 'ciudades' || isCkCompatibleFamily(f.id)));
    if (idx !== -1) {
      appState.currentFamilyIdx = idx;
      if (FAMILIES[idx].tbGroup) appState.currentNavTbGroup = FAMILIES[idx].tbGroup;
      if (FAMILIES[idx].tbSubGroup) appState.currentTbSubGroup = FAMILIES[idx].tbSubGroup;
    }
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
  el.innerHTML = EXPANSIONS.map(exp => {
    const tx = tExpansionTab(exp);
    return `
    <button data-exp="${exp.id}" class="${appState.currentExpansion === exp.id ? 'active' : ''}">
      <div>
        <span>${tx.label}</span>
        <span class="exp-desc">${tx.desc}</span>
      </div>
    </button>
  `;
  }).join('');

  el.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', () => {
      const nextExp = btn.dataset.exp;
      if (appState.currentExpansion === nextExp) return;
      const prevFam = FAMILIES[appState.currentFamilyIdx];
      appState.currentExpansion = nextExp;

      if (nextExp === 'ciudades') {
        if (prevFam && isCkCompatibleFamily(prevFam.id)) {
          appState.currentCkSubGroup = prevFam.expansion;
        } else {
          const ckSub = appState.currentCkSubGroup || 'clasico';
          const ckIdx = FAMILIES.findIndex(f => f.expansion === ckSub && isCkCompatibleFamily(f.id));
          if (ckIdx !== -1) appState.currentFamilyIdx = ckIdx;
        }
      } else if (prevFam && prevFam.expansion === nextExp) {
        // Conserva el escenario actual al salir de C&K hacia su expansión base
        if (prevFam.tbGroup) appState.currentNavTbGroup = prevFam.tbGroup;
        if (prevFam.tbSubGroup) appState.currentTbSubGroup = prevFam.tbSubGroup;
      } else {
        const firstIdx = nextExp === 'navegantes'
          ? FAMILIES.findIndex(f => f.expansion === 'navegantes' && f.tbGroup === (appState.currentNavTbGroup || 'base'))
          : (nextExp === 'barbaros'
            ? FAMILIES.findIndex(f => f.expansion === 'barbaros' && f.tbSubGroup === (appState.currentTbSubGroup || 'base'))
            : FAMILIES.findIndex(f => f.expansion === nextExp));
        const fallbackIdx = firstIdx !== -1 ? firstIdx : FAMILIES.findIndex(f => f.expansion === nextExp);
        if (fallbackIdx !== -1) {
          appState.currentFamilyIdx = fallbackIdx;
        }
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
  const titleEl = document.getElementById('scenarioTitle');
  if (!el) return;
  const isNavegantes = appState.currentExpansion === 'navegantes';
  const isBarbaros = appState.currentExpansion === 'barbaros';
  const isCiudades = appState.currentExpansion === 'ciudades';
  let subGroupEl = typeof document.createElement === 'function' ? document.getElementById('subGroupSeg') : null;
  if (!subGroupEl && el.parentNode && typeof document.createElement === 'function' && typeof el.parentNode.insertBefore === 'function') {
    subGroupEl = document.createElement('div');
    subGroupEl.id = 'subGroupSeg';
    subGroupEl.className = 'subgroup-seg';
    el.parentNode.insertBefore(subGroupEl, el);
  }
  if (subGroupEl) {
    if (isCiudades) {
      const curFam = FAMILIES[appState.currentFamilyIdx];
      if (curFam && isCkCompatibleFamily(curFam.id)) {
        appState.currentCkSubGroup = curFam.expansion;
      }
      const groups = [
        { id: 'clasico', label: t('ckSubGroupBase') },
        { id: 'navegantes', label: t('ckSubGroupNav') },
        { id: 'barbaros', label: t('ckSubGroupTb') }
      ];
      subGroupEl.style.display = '';
      subGroupEl.innerHTML = groups.map(g => `
        <button data-ckgroup="${g.id}" class="${appState.currentCkSubGroup === g.id ? 'active' : ''}">${g.label}</button>
      `).join('');
      subGroupEl.querySelectorAll('button').forEach(btn => {
        btn.addEventListener('click', () => {
          if (appState.currentCkSubGroup === btn.dataset.ckgroup) return;
          appState.currentCkSubGroup = btn.dataset.ckgroup;
          const idx = FAMILIES.findIndex(f => f.expansion === appState.currentCkSubGroup && isCkCompatibleFamily(f.id));
          if (idx !== -1) appState.currentFamilyIdx = idx;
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
    } else if (isNavegantes) {
      const curFam = FAMILIES[appState.currentFamilyIdx];
      if (curFam && curFam.expansion === 'navegantes' && curFam.tbGroup) {
        appState.currentNavTbGroup = curFam.tbGroup;
      }
      const groups = [
        { id: 'base', label: t('navTbGroupBase') },
        { id: 'rios', label: t('navTbGroupRios') },
        { id: 'caravanas', label: t('navTbGroupCaravanas') },
        { id: 'ataquebarbaros', label: t('navTbGroupBarbaros') },
        { id: 'mercaderes', label: t('navTbGroupMercaderes') }
      ];
      subGroupEl.style.display = '';
      subGroupEl.innerHTML = groups.map(g => `
        <button data-tbgroup="${g.id}" class="${appState.currentNavTbGroup === g.id ? 'active' : ''}">${g.label}</button>
      `).join('');
      subGroupEl.querySelectorAll('button').forEach(btn => {
        btn.addEventListener('click', () => {
          if (appState.currentNavTbGroup === btn.dataset.tbgroup) return;
          const prevFam = FAMILIES[appState.currentFamilyIdx];
          const prevBase = prevFam && (prevFam.baseFamily || prevFam.id);
          appState.currentNavTbGroup = btn.dataset.tbgroup;
          // Conserva el mismo escenario de Navegantes si existe en el nuevo módulo M&B
          let idx = prevBase
            ? FAMILIES.findIndex(f => f.expansion === 'navegantes' && f.tbGroup === appState.currentNavTbGroup && (f.baseFamily === prevBase || f.id === prevBase))
            : -1;
          if (idx === -1) {
            idx = FAMILIES.findIndex(f => f.expansion === 'navegantes' && f.tbGroup === appState.currentNavTbGroup);
          }
          if (idx !== -1) appState.currentFamilyIdx = idx;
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
    } else if (isBarbaros) {
      const curFam = FAMILIES[appState.currentFamilyIdx];
      if (curFam && curFam.expansion === 'barbaros' && curFam.tbSubGroup) {
        appState.currentTbSubGroup = curFam.tbSubGroup;
      }
      const groups = [
        { id: 'base', label: t('tbSubGroupBase') },
        { id: 'combos', label: t('tbSubGroupCombos') },
        { id: 'to_nav', label: t('tbSubGroupToNav') }
      ];
      subGroupEl.style.display = '';
      subGroupEl.innerHTML = groups.map(g => `
        <button data-tbsubgroup="${g.id}" class="${appState.currentTbSubGroup === g.id ? 'active' : ''}">${g.label}</button>
      `).join('');
      subGroupEl.querySelectorAll('button').forEach(btn => {
        btn.addEventListener('click', () => {
          if (btn.dataset.tbsubgroup === 'to_nav') {
            // Puente directo desde M&B hacia el combo correspondiente bajo Navegantes
            const cur = FAMILIES[appState.currentFamilyIdx];
            const mapToNav = { rios: 'rios', caravanas: 'caravanas', ataquebarbaros: 'ataquebarbaros', mercaderes: 'mercaderes' };
            appState.currentExpansion = 'navegantes';
            if (cur && cur.id === 'pescadores') {
              appState.currentNavTbGroup = 'base';
              appState.currentFishermenMode = 'full';
            } else {
              appState.currentNavTbGroup = (cur && mapToNav[cur.id]) || 'rios';
            }
            const idx = FAMILIES.findIndex(f => f.expansion === 'navegantes' && f.tbGroup === appState.currentNavTbGroup);
            if (idx !== -1) appState.currentFamilyIdx = idx;
            renderExpansionSeg();
            renderFamilySeg();
            renderPlayerCountSeg();
            renderFishermenSeg();
            renderPortPlacementSeg();
            renderCkModule();
            renderVariantsModule();
            saveGeneratorPrefs();
            doGenerate();
            return;
          }
          if (appState.currentTbSubGroup === btn.dataset.tbsubgroup) return;
          appState.currentTbSubGroup = btn.dataset.tbsubgroup;
          const idx = FAMILIES.findIndex(f => f.expansion === 'barbaros' && f.tbSubGroup === appState.currentTbSubGroup);
          if (idx !== -1) appState.currentFamilyIdx = idx;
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
    } else {
      subGroupEl.style.display = 'none';
      subGroupEl.innerHTML = '';
    }
  }

  const filtered = isCiudades
    ? FAMILIES
      .map((f, idx) => ({ ...f, globalIdx: idx }))
      .filter(f => f.expansion === appState.currentCkSubGroup && isCkCompatibleFamily(f.id))
    : FAMILIES
      .map((f, idx) => ({ ...f, globalIdx: idx }))
      .filter(f => f.expansion === appState.currentExpansion
        && (!isNavegantes || f.tbGroup === appState.currentNavTbGroup)
        && (!isBarbaros || f.tbSubGroup === appState.currentTbSubGroup));
  const hideScenarioSection = filtered.length <= 1 && !isNavegantes && !isBarbaros && !isCiudades;
  const hideFamilyGrid = filtered.length <= 1 && (!isNavegantes && !isBarbaros);
  if (titleEl) titleEl.style.display = hideScenarioSection ? 'none' : '';
  el.style.display = hideFamilyGrid ? 'none' : '';

  el.innerHTML = filtered.map(f => {
    const tf = tFamily(f);
    return `
    <button data-idx="${f.globalIdx}" class="${appState.currentFamilyIdx === f.globalIdx ? 'active' : ''}">
      ${tf.label}
      <span class="scenario-sublabel">${tf.sublabel}</span>
    </button>
  `;
  }).join('');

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
  const tplId = fam && (fam.variants[appState.currentPlayerCount] || Object.values(fam.variants)[0]);
  const isCiudades = appState.currentExpansion === 'ciudades';
  const isClasico = appState.currentExpansion === 'clasico';
  const isExploradores = appState.currentExpansion === 'exploradores';
  const isNavBarbaros = !!(fam && fam.tbGroup && fam.tbGroup !== 'base');
  const isPescadores = fam && fam.id === 'pescadores';
  const isPiratas = fam && fam.id === 'piratas';
  const isTbCombo = fam && fam.id.startsWith('tb_');
  const noLakeSeafarers34 = [
    'tresIslas', 'cuatroIslas', 'oceania3', 'oceania4', 'telasCatan4', 'maravillas4', 'unNuevoMundo4',
    'ataqueBarbaros4', 'mercaderesBarbaros4'
  ].includes(tplId);

  if (fishContainer) {
    // Sin reglas oficiales 3-way de C&K + otro escenario + Pescadores (Pescadores + C&K se elige directo como escenario)
    fishContainer.style.display = (isClasico || isExploradores || isCiudades || isNavBarbaros || isPescadores || isPiratas || isTbCombo) ? 'none' : 'block';
  }

  if (isPescadores) {
    appState.currentFishermenMode = 'full';
  } else if (isClasico || isExploradores || isCiudades || isNavBarbaros || isPiratas || isTbCombo) {
    appState.currentFishermenMode = 'none';
  } else if (noLakeSeafarers34) {
    if (appState.currentFishermenMode === 'full') appState.currentFishermenMode = 'fisheries_only';
    else if (appState.currentFishermenMode === 'lakes_only') appState.currentFishermenMode = 'none';
  }

  const modes = noLakeSeafarers34
    ? [
        { id: 'none', label: t('fishNone') },
        { id: 'fisheries_only', label: t('fishOnly') }
      ]
    : [
        { id: 'none', label: t('fishNone') },
        { id: 'full', label: t('fishFull') },
        { id: 'fisheries_only', label: t('fishOnly') },
        { id: 'lakes_only', label: t('fishLakes') }
      ];
  let fishHint = document.getElementById('fishNoLakeHint');
  if (!fishHint && fishContainer && typeof document.createElement === 'function' && typeof fishContainer.appendChild === 'function') {
    fishHint = document.createElement('div');
    fishHint.id = 'fishNoLakeHint';
    fishHint.className = 'hint';
    fishHint.style.marginTop = '4px';
    fishContainer.appendChild(fishHint);
  }
  if (fishHint) {
    fishHint.style.display = noLakeSeafarers34 ? 'block' : 'none';
    fishHint.textContent = noLakeSeafarers34 ? t('fishNoLakeHint') : '';
  }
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
  const rowRandomPorts = document.getElementById('rowOptRandomPorts');
  if (!el) return;

  const tpl = BOARD_TEMPLATES[currentTemplateId()];
  const expectedPorts = Object.values((tpl && tpl.ports) || {}).reduce((a, b) => a + b, 0);
  if (container) container.style.display = expectedPorts > 0 ? 'block' : 'none';
  const hasPrintedFrame = !!(tpl && tpl.framePortLayout);
  const officialPortsDef = (tpl && (tpl.officialPorts || (tpl.gridVariants && tpl.gridVariants.find(v => v.officialPorts)?.officialPorts))) || null;
  const hasAllFixedTypes = Array.isArray(officialPortsDef) && officialPortsDef.length > 0 && officialPortsDef.every(p => !!p.type);
  const hasOfficial = hasPrintedFrame || !!officialPortsDef;
  const isFreeNewWorld = !!(tpl && (tpl.family === 'nuevomundo' || tpl.baseSeafarersFamily === 'nuevomundo'));
  const mode = (isFreeNewWorld) ? 'random' : (appState.currentPortPlacementMode || 'official');
  if (rowRandomPorts) {
    // Solo tiene sentido alternar mezcla de tipos cuando el escenario usa posiciones oficiales con tipos fijos del reglamento
    // (en modo aleatorio o escenarios sin tipos fijos como desierto6 / Un Nuevo Mundo, los tipos siempre se mezclan).
    rowRandomPorts.style.display = (expectedPorts > 0 && !hasPrintedFrame && mode === 'official' && hasAllFixedTypes) ? 'flex' : 'none';
  }
  if (expectedPorts === 0) return;

  const officialLabel = hasPrintedFrame ? t('portOfficialFrame') : t('portOfficial');
  const randomLabel = hasPrintedFrame ? t('portShuffleFrame') : t('portRandom');
  const officialTitle = hasPrintedFrame ? t('portHintPrintedOff') : t('portHintOff');
  const randomTitle = hasPrintedFrame ? t('portHintPrintedRnd') : t('portHintRnd');

  el.innerHTML = `
    <button data-pm="official" class="${mode === 'official' ? 'active' : ''}" ${isFreeNewWorld ? 'disabled' : ''} title="${escapeHtml(officialTitle)}">${officialLabel}</button>
    <button data-pm="random" class="${mode === 'random' ? 'active' : ''}" title="${escapeHtml(randomTitle)}">${randomLabel}</button>
  `;

  if (hint) {
    if (isFreeNewWorld) {
      hint.textContent = t('portHintOnlyRnd');
    } else if (hasPrintedFrame && mode === 'official') {
      hint.textContent = t('portHintPrintedOff');
    } else if (hasPrintedFrame && mode === 'random') {
      hint.textContent = t('portHintPrintedRnd');
    } else if (mode === 'official' && hasOfficial) {
      hint.textContent = t('portHintOff');
    } else if (mode === 'official') {
      hint.textContent = t('portHintOff');
    } else {
      hint.textContent = t('portHintRnd');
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
  const has3 = Boolean(fam.variants['3']);
  const has4 = Boolean(fam.variants['4']);
  const has6 = Boolean(fam.variants['6']);
  const buttons = [];
  if (has3) {
    buttons.push(`<button data-pc="3" class="${appState.currentPlayerCount === '3' ? 'active' : ''}">${t('players3')}</button>`);
  }
  if (has4) {
    const label4 = isEP ? t('players24') : (has3 ? t('players4') : t('players34'));
    buttons.push(`<button data-pc="4" class="${appState.currentPlayerCount === '4' ? 'active' : ''}">${label4}</button>`);
  }
  if (has6) {
    buttons.push(`<button data-pc="6" class="${appState.currentPlayerCount === '6' ? 'active' : ''}">${t('players56')}</button>`);
  }
  el.innerHTML = buttons.join('');
  el.querySelectorAll('button:not([disabled])').forEach(btn => {
    btn.addEventListener('click', () => { appState.currentPlayerCount = btn.dataset.pc; renderPlayerCountSeg(); renderFishermenSeg(); renderPortPlacementSeg(); renderVariantsModule(); saveGeneratorPrefs(); doGenerate(); });
  });

  const noteBox = document.getElementById('scenarioNote');
  const tpl = BOARD_TEMPLATES[currentTemplateId()];
  const noteTxt = tpl ? tTemplateNote(tpl) : '';
  if (noteBox && noteTxt) {
    noteBox.style.display = 'block';
    noteBox.innerHTML = `<b class="scenario-note-lead">${escapeHtml(t('scenarioNoteLead'))}</b> ` + escapeHtml(noteTxt);
  } else if (noteBox) {
    noteBox.style.display = 'none';
  }
}

// Compatibilidad oficial 6.ª ed. (CN3087 p. 12 + PDFs T&B+C&K): excluye escenarios exploratorios/niebla y de muchas islas pequeñas
const CK_COMPATIBLE_FAMILIES = new Set([
  'clasico',
  'rumbo', 'desierto', 'pueblo', 'maravillas',
  'pescadores', 'rios', 'caravanas', 'ataquebarbaros', 'mercaderes'
]);

export function isCkCompatibleFamily(famId) {
  return CK_COMPATIBLE_FAMILIES.has(String(famId || ''));
}

export function renderCkModule() {
  const hintBox = document.getElementById('ckCompatHint');
  const fam = FAMILIES[appState.currentFamilyIdx];
  const isCk = appState.currentExpansion === 'ciudades';
  if (!hintBox) return;
  if (!isCk) {
    hintBox.style.display = 'none';
    hintBox.textContent = '';
    return;
  }
  let txt = t('ckHintDefault');
  if (fam) {
    if (fam.id === 'rumbo' || fam.id === 'desierto') {
      txt = t('ckHintRec');
    } else if (fam.id === 'pueblo' || fam.id === 'maravillas') {
      txt = t('ckHintSeafarersOther');
    } else if (fam.id === 'oceania' || fam.id === 'islas') {
      txt = t('ckHintNotRec');
    } else if (fam.id === 'ataquebarbaros') {
      txt = t('ckHintBarbarianAttack');
    } else if (fam.id === 'mercaderes') {
      txt = t('ckHintTradersBarbarians');
    } else if (fam.id === 'caravanas') {
      txt = t('ckHintCaravans');
    } else if (fam.id === 'pescadores') {
      txt = t('ckHintFishermen');
    } else if (fam.id === 'rios') {
      txt = t('ckHintRivers');
    }
  }
  hintBox.style.display = 'block';
  hintBox.textContent = txt;
}

export function renderVariantsModule() {
  const tpl = BOARD_TEMPLATES[currentTemplateId()];
  const isEP = !!(tpl && tpl.explorersPirates);
  const is56p = appState.currentPlayerCount === '6';

  const rules = [
    ['rowOptEntreAmigos', 'optEntreAmigos', true],
    ['rowOptHarbormaster', 'optHarbormaster', !isEP],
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
  const ckCompatible = !fam || isCkCompatibleFamily(fam.id);
  const checked = id => !!(document.getElementById(id) && document.getElementById(id).checked);
  return {
    noSameAdjacent: document.getElementById('optNoSameAdjacent').checked,
    noRedAdjacent: document.getElementById('optNoRedAdjacent').checked,
    noSameNumberAdjacent: document.getElementById('optNoSameNumber').checked,
    noSameResourceNumber: document.getElementById('optNoSameResourceNumber').checked,
    noTwoTwelveAdjacent: document.getElementById('optNoTwoTwelveAdjacent').checked,
    pipBalance: document.getElementById('optPipBalance').checked,
    resourcePipBalance: checked('optResourcePipBalance'),
    centerDesert: checked('optCenterDesert'),
    capVertexPips: checked('optCapVertexPips'),
    noMatchingPort: checked('optNoMatchingPort'),
    randomPorts: document.getElementById('optRandomPorts') ? document.getElementById('optRandomPorts').checked : true,
    portPlacementMode: appState.currentPortPlacementMode || 'official',
    citiesAndKnights: Boolean(ckCompatible && appState.currentExpansion === 'ciudades'),
    entreAmigos: checked('optEntreAmigos'),
    harbormaster: !isEP && checked('optHarbormaster'),
    eventCards: !isEP && checked('optEventCards'),
    catanForTwo: !isEP && !is56p && checked('optCatanForTwo'),
    helpersOfCatan: checked('optHelpersOfCatan'),
    fishermenMode: appState.currentFishermenMode,
    pipAttempts: 30
  };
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
  const isEn = getLang() === 'en';
  const dualCount = board.numberAssignment.filter(n => isDualToken(n, board.template)).length;
  const totalNumbers = board.numberAssignment.filter(n => n !== null && n !== undefined).length + dualCount;
  const numbersLabel = dualCount > 0
    ? t('numbersDualLabel', { n: totalNumbers })
    : t('statsNumbersLabel', { n: totalNumbers });
  const fairness = board.fairness || computeBoardFairness(board);
  board.fairness = fairness;
  const fairnessGradeKey = fairness.grade === 'optimal'
    ? 'fairnessOptimal'
    : (fairness.grade === 'good' ? 'fairnessGood' : 'fairnessUneven');
  const fairnessBadgeCls = fairness.grade === 'optimal' ? 'good' : (fairness.grade === 'good' ? 'mid' : 'low');
  const fairnessTitle = t('fairnessTitle', {
    score: fairness.score,
    pip: fairness.pipScore.toFixed(1),
    max: fairness.maxVertexPips
  });
  const scoreDisplay = `<span class="badge ${fairnessBadgeCls}" title="${escapeHtml(fairnessTitle)}">${fairness.score}/100 · ${escapeHtml(t(fairnessGradeKey))}</span>`;

  let resPipsHtml = '';
  let printResPipsText = '';
  if (fairness.resourcePips && fairness.resourcePips.length > 0) {
    const chips = fairness.resourcePips.map(rp => {
      const icon = (RESOURCE_META[rp.id] && RESOURCE_META[rp.id].icon) || '';
      const terrainName = tTerrain(rp.id);
      const cls = rp.status === 'low' ? ' is-low' : (rp.status === 'high' ? ' is-high' : '');
      const suffix = rp.status === 'low' ? t('resPipLowSuffix') : (rp.status === 'high' ? t('resPipHighSuffix') : '');
      const tip = t('resPipChipTitle', { terrain: terrainName, pips: rp.totalPips, n: rp.hexCount, avg: rp.avgPips.toFixed(1) }) + suffix;
      return `<span class="res-pip-chip${cls}" title="${escapeHtml(tip)}">${icon} ${rp.totalPips}</span>`;
    }).join('');
    const fp = fairness.fishPips;
    const fishChip = (fp && fp.totalPips > 0)
      ? `<span class="res-pip-chip" title="${escapeHtml(t('fishPipChipTitle', { pips: fp.totalPips, lakes: fp.lakeCount, fisheries: fp.fisheryCount }))}">🐟 ${fp.totalPips}</span>`
      : '';
    resPipsHtml = `<div class="fairness-strip"><span class="fairness-strip-label">${escapeHtml(t('resPipsLabel'))}:</span>${chips}${fishChip}</div>`;
    printResPipsText = fairness.resourcePips.map(rp => `${(RESOURCE_META[rp.id] && RESOURCE_META[rp.id].icon) || ''} ${tTerrain(rp.id)}: ${rp.totalPips}`).join(' · ')
      + ((fp && fp.totalPips > 0) ? ` · 🐟 ${t('summaryFishermen')}: ${fp.totalPips}` : '');
  }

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
    const szWord = isEn ? 'sizes' : 'tamaños';
    if (board.selectedVariant && board.selectedVariant.variantName) {
      varStr = ` (${board.selectedVariant.variantName}: ${szWord} ${sizes.join(' / ')})`;
    } else if (sizes.length) {
      varStr = ` (${szWord} ${sizes.join(' / ')})`;
    }

    islandLine = isEn
      ? `${sizes.length} islands separated by sea${varStr} · `
      : `${sizes.length} islas separadas por mar${varStr} · `;
  } else if (board.template.family === 'rumbo') {
    const landIslotes = (board.regionHexIds.islote || []).filter(id => board.resourceAssignment[id] && board.resourceAssignment[id] !== 'water');
    const n = landIslotes.length ? countConnectedGroups(landIslotes, board.adjacency) : 0;
    islandLine = isEn
      ? `Main island + ${n} islet${n === 1 ? '' : 's'} · `
      : `Isla principal + ${n} islote${n === 1 ? '' : 's'} · `;
  } else if (board.template.family === 'desierto') {
    const landIslotes = (board.regionHexIds.islote || []).filter(id => board.resourceAssignment[id] && board.resourceAssignment[id] !== 'water');
    const n = landIslotes.length ? countConnectedGroups(landIslotes, board.adjacency) : 0;
    islandLine = isEn
      ? `Main island + desert + ${n} uncharted region${n === 1 ? '' : 's'} · `
      : `Isla principal + desierto + ${n} región${n === 1 ? '' : 'es'} inexplorada${n === 1 ? '' : 's'} · `;
  } else if (board.template.family === 'oceania') {
    islandLine = isEn
      ? `2 main islands + ${fogs} fog hexes · `
      : `2 islas principales + ${fogs} niebla (tierra ignota) · `;
  } else if (board.template.explorersPirates) {
    const MISSION_LABELS = isEn
      ? { lairs: '🏴‍☠️ Pirate Lairs', fish: '🐟 Fish', spices: '🌶️ Spices' }
      : { lairs: '🏴‍☠️ Guaridas', fish: '🐟 Peces', spices: '🌶️ Especias' };
    const mBadges = (board.template.missions || []).map(m => MISSION_LABELS[m]).filter(Boolean).join(' + ');
    islandLine = isEn
      ? ((mBadges ? `Missions: ${mBadges} · ` : 'Intro scenario · ') + 'Home island: ')
      : ((mBadges ? `Misiones: ${mBadges} · ` : 'Escenario introductorio · ') + 'Isla inicial: ');
  }

  const epFogLine = (fogsParrot > 0 || fogsGoose > 0)
    ? (isEn ? ` · 🦜 ${fogsParrot} Parrot · 🪿 ${fogsGoose} Goose` : ` · 🦜 ${fogsParrot} Loro · 🪿 ${fogsGoose} Ganso`)
    : '';
  const councilLine = councilCount > 0 ? ` · 🏛️ ${tTerrain('council')}` : '';
  const fogLine = (fogs > 0 ? t('statsFogHexes', { n: fogs }) : '') + epFogLine + councilLine;
  const waterLine = waterCount > 0 ? t('statsWaterHexes', { n: waterCount }) : '';
  const fishLine = (board.fisheries && board.fisheries.length > 0) ? `${t('statsFisheries', { n: board.fisheries.length })} 🐟` : '';
  const isTbTpl = !!board.template.tbCombo || ['pescadores', 'rios', 'caravanas', 'ataquebarbaros', 'mercaderes'].includes(board.template.family);
  const activeExpForVp = board.template.explorersPirates
    ? 'Exploradores y Piratas'
    : (board.template.seafarersTb
      ? 'Navegantes + Mercaderes y Bárbaros'
      : (opts.citiesAndKnights
        ? (board.template.seafarers
          ? 'Ciudades y Caballeros + Navegantes'
          : (isTbTpl ? 'Ciudades y Caballeros + Mercaderes y Bárbaros' : 'Ciudades y Caballeros'))
        : (board.template.seafarers ? 'Navegantes' : (isTbTpl ? 'Mercaderes y Bárbaros' : 'Catán Estándar'))));
  const useFishForVp = !!(opts.fishermenMode && opts.fishermenMode !== 'none');
  const effectiveVp = getEffectiveTargetVp(tplId, activeExpForVp, !!opts.entreAmigos, !!opts.harbormaster, useFishForVp);
  const targetVpBadge = `<span class="badge badge-vp">${t('statsGoalBadge', { vp: effectiveVp })}</span>`;

  const expectedPorts = Object.values(board.template.ports).reduce((a, b) => a + b, 0);
  const portsShortfall = expectedPorts - board.ports.length;

  let warningsHtml = '';
  if (board.isEdited) {
    warningsHtml += ` <span class="badge edited" title="${escapeHtml(t('editedTagTitle'))}">${t('editedTag')}</span>`;
  }
  const ruleViolations = (board.ruleViolations && board.ruleViolations.violations) || [];
  ruleViolations.forEach(v => {
    const cnt = v.count > 1 ? ` (${v.count})` : '';
    const vLbl = tRuleViolation(v.code, v.label);
    warningsHtml += ` <span class="badge low">⚠️ ${escapeHtml(vLbl)}${cnt}</span>`;
  });
  if (opts.citiesAndKnights) {
    if (board.template.ckNoBarbarianTrack) {
      warningsHtml += ` <span class="badge badge-ck">${t('statsCkNoTrackBadge')}</span>`;
    } else if (board.template.noRobber) {
      warningsHtml += ` <span class="badge badge-ck">${t('statsCkTrackOnlyBadge')}</span>`;
    } else {
      const pieceNote = (board.template.seafarers && !board.template.noPirate) ? t('statsRobberPirate') : t('statsRobberOnly');
      warningsHtml += ` <span class="badge badge-ck">${t('statsCkBadge', { pieces: pieceNote })}</span>`;
    }
    if (board.template.family === 'rumbo' || board.template.family === 'desierto') {
      warningsHtml += ` <span class="badge good">${t('statsCkRec')}</span>`;
    } else if (board.template.family === 'oceania' || board.template.family === 'islas') {
      warningsHtml += ` <span class="badge mid">${t('statsCkNotRec')}</span>`;
    }
  }
  if (opts.entreAmigos) {
    warningsHtml += ` <span class="badge badge-green">${t('statsEntreAmigosBadge')}</span>`;
  }
  if (opts.harbormaster) {
    warningsHtml += ` <span class="badge badge-blue">${t('statsHarborBadge')}</span>`;
  }
  if (opts.eventCards) {
    warningsHtml += ` <span class="badge badge-purple">${t('statsEventCardsBadge')}</span>`;
  }
  if (opts.catanForTwo) {
    warningsHtml += ` <span class="badge badge-amber">${t('statsCatanForTwoBadge')}</span>`;
  }
  if (opts.helpersOfCatan) {
    warningsHtml += ` <span class="badge badge-teal">${t('statsHelpersBadge')}</span>`;
    if (opts.citiesAndKnights || board.template.explorersPirates) {
      warningsHtml += ` <span class="badge mid">${t('statsHelpersWarn')}</span>`;
    }
  }
  if (portsShortfall > 0) {
    warningsHtml += ` <span class="badge low">${t('statsPortsShort', { actual: board.ports.length, expected: expectedPorts })}</span>`;
  }
  if (board.fisheryDeficit > 0) {
    const expectedFish = (board.fisheries ? board.fisheries.length : 0) + board.fisheryDeficit;
    warningsHtml += ` <span class="badge low">${t('statsFisheriesShort', { actual: board.fisheries.length, expected: expectedFish })}</span>`;
  }
  if (board.ports && board.ports._relaxLevel > 0) {
    warningsHtml += ` <span class="badge mid">${t('statsPortsRelaxed')}</span>`;
  }
  if (board.relaxed) warningsHtml += ` <span class="badge low">${t('statsRelaxed')}</span>`;
  if (board.template.approximate) {
    warningsHtml += ` <span class="badge low">${t('statsApprox')}</span>`;
  }

  const extraNotes = [];
  if (opts.citiesAndKnights) {
    if (board.template.family === 'pescadores') extraNotes.push(t('noteCkPescadores'));
    else if (board.template.family === 'rios') extraNotes.push(t('noteCkRios'));
    else if (board.template.family === 'caravanas') extraNotes.push(t('noteCkCaravanas'));
    else if (board.template.family === 'ataquebarbaros') extraNotes.push(t('noteCkAtaqueBarbaros'));
    else if (board.template.family === 'mercaderes') {
      extraNotes.push(board.template.playerCount === '6' ? t('noteCkMercaderes6') : t('noteCkMercaderes4'));
    }
  } else if (useFishForVp) {
    if (board.template.id === 'caravanas4') extraNotes.push(t('noteFishCaravanas'));
    else if (board.template.id === 'ataqueBarbaros4') extraNotes.push(t('noteFishAtaqueBarbaros'));
    else if (board.template.id === 'mercaderesBarbaros4') extraNotes.push(t('noteFishMercaderes'));
  }
  if (opts.entreAmigos) {
    extraNotes.push(t('noteEntreAmigos'));
  }
  if (opts.eventCards) {
    extraNotes.push(opts.citiesAndKnights ? t('noteEventCardsCk') : t('noteEventCards'));
  }
  if (opts.catanForTwo) {
    extraNotes.push(opts.citiesAndKnights ? t('noteCatanForTwoCk') : t('noteCatanForTwo'));
  }
  let helpersBox = '';
  if (opts.helpersOfCatan) {
    const helperRows = HELPERS_OF_CATAN.map(rawH => {
      const h = tHelper(rawH);
      return `<div class="helper-row"><b>${escapeHtml(h.name)}</b> <span class="helper-slot">(${escapeHtml(h.slot)})</span>: ${escapeHtml(h.desc)}</div>`;
    }).join('');
    helpersBox = `<div class="stats-helpers-block"><div class="helpers-title">${escapeHtml(t('statsHelpersTitle'))}</div>${helperRows}</div>`;
  }
  const prepParts = [];
  const fogNoteTxt = tTemplateFog(board.template);
  if (fogNoteTxt) {
    prepParts.push(`<div>${t('statsFogLabel')} ${escapeHtml(fogNoteTxt).replace(/\n/g, '<br>')}</div>`);
  }
  if (extraNotes.length) {
    prepParts.push(extraNotes.map(n => `<div>${n}</div>`).join(''));
  }
  if (helpersBox) prepParts.push(helpersBox);

  const prepSectionHtml = prepParts.length
    ? `<details class="stats-prep"><summary>${escapeHtml(t('statsPrepSummary', { n: prepParts.length }))}</summary><div class="stats-prep-body">${prepParts.join('')}</div></details>`
    : '';

  const portModeSuffix = board.ports && board.ports._isPrintedFrame
    ? (board.ports._isOfficialLayout ? t('statsPortSuffixFrameOff') : t('statsPortSuffixFrameRnd'))
    : (board.ports && board.ports._isOfficialLayout
      ? t('statsPortSuffixOff')
      : (opts.portPlacementMode === 'random' ? t('statsPortSuffixRnd') : ''));
  const portsText = board.template.explorersPirates
    ? t('statsNoPortsTrade')
    : t('statsPortsCount', { n: board.ports.length, suffix: portModeSuffix });
  const seedNote = board.isEdited ? ` <span class="seed-edited-note">${escapeHtml(t('statsSeedEditedNote'))}</span>` : '';
  const tplLabel = tTemplateLabel(board.template);
  const landStr = t('statsLandHexes', { n: landHexes });
  const statsEl = document.getElementById('statsBox');
  if (statsEl) {
    statsEl.innerHTML =
      `<div class="stats-summary"><b>${escapeHtml(tplLabel)}</b> ${targetVpBadge}${warningsHtml}<br>${islandLine}${landStr}${fogLine}${waterLine}${fishLine} · ${numbersLabel} · ${portsText}<br>${t('fairnessLabel')}: ${scoreDisplay} · ${t('statsSeedLabel')}: <code>${escapeHtml(shareSeed)}</code>${seedNote}${resPipsHtml}</div>${prepSectionHtml}`;
  }
  const printHead = document.getElementById('printSheetHeader');
  if (printHead) {
    const editedLbl = board.isEdited ? ` · ${t('editedTag')}` : '';
    printHead.innerHTML =
      `<div class="print-sheet-title">${escapeHtml(tplLabel)}</div>` +
      `<div class="print-sheet-meta"><b>${t('printGoal', { vp: effectiveVp })}</b> · ${t('statsSeedLabel')}: <code>${escapeHtml(shareSeed)}</code>${editedLbl}</div>`;
  }
  const printFoot = document.getElementById('printSheetFooter');
  if (printFoot) {
    const footLines = [];
    footLines.push(`<div><b>${t('printSummaryLead')}</b> ${islandLine}${landStr}${fogLine}${waterLine}${fishLine} · ${numbersLabel} · ${portsText}</div>`);
    if (printResPipsText) {
      footLines.push(`<div><b>${escapeHtml(t('printFairnessLead'))}</b> ${fairness.score}/100 (${escapeHtml(t(fairnessGradeKey))}) · ${escapeHtml(printResPipsText)}</div>`);
    }
    const rulesNoteTxt = tTemplateNote(board.template);
    if (rulesNoteTxt) {
      footLines.push(`<div><b>${t('printRulesLead')}</b> ${escapeHtml(rulesNoteTxt)}</div>`);
    }
    if (fogNoteTxt) {
      footLines.push(`<div><b>${t('printFogLead')}</b> ${escapeHtml(fogNoteTxt).replace(/\n/g, ' · ')}</div>`);
    }
    if (extraNotes.length) {
      extraNotes.forEach(n => footLines.push(`<div>${n}</div>`));
    }
    if (opts.helpersOfCatan) {
      const hNames = HELPERS_OF_CATAN.map(rawH => { const h = tHelper(rawH); return `${h.name} (${h.slot})`; }).join(' · ');
      footLines.push(`<div><b>${t('printHelpersLead')}</b> ${escapeHtml(hNames)}</div>`);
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
    if (vg) {
      const curTf = vg.getAttribute('transform') || '';
      const rotMatch = curTf.match(/rotate\([^)]*\)/);
      vg.setAttribute('transform', `translate(0,0) scale(1)${rotMatch ? ` ${rotMatch[0]}` : ''}`);
    }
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
  raw = raw.replace(/transform="translate\([^)]*\)\s*scale\([^)]*\)(\s*rotate\([^)]*\))?"/, (_, rotPart) => `transform="translate(0,0) scale(1)${rotPart || ''}"`);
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
  if (board) board.fairness = computeBoardFairness(board);
  renderBoardStats(board);
  renderLegend(board);
  renderDiceStrip(board);
}

export function applyDarkTheme(enabled, { persist = false, silent = true } = {}) {
  appState.darkTheme = !!enabled;
  if (typeof document !== 'undefined') {
    document.body && document.body.classList.toggle('dark-theme', appState.darkTheme);
    const btn = document.getElementById('btnToggleDarkTheme');
    if (btn) {
      btn.classList.toggle('active', appState.darkTheme);
      btn.setAttribute('aria-pressed', appState.darkTheme ? 'true' : 'false');
      setBtnLabel(btn, appState.darkTheme ? t('tbLightTheme') : t('tbDarkTheme'));
      btn.title = t('tbDarkThemeTitle');
    }
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) themeMeta.setAttribute('content', appState.darkTheme ? '#091C24' : '#123E4C');
  }
  if (persist) {
    saveKey('catan_dark_mode', appState.darkTheme, { silent: true });
    schedulePrefsSync();
  }
  if (!silent) {
    showToast(t(appState.darkTheme ? 'toastDarkThemeOn' : 'toastDarkThemeOff'), 'info', 2400);
  }
}

export function applyHighContrast(enabled, { persist = false, silent = true } = {}) {
  appState.highContrast = !!enabled;
  if (typeof document !== 'undefined') {
    document.body && document.body.classList.toggle('high-contrast', appState.highContrast);
    const btn = document.getElementById('btnToggleHighContrast');
    if (btn) {
      btn.classList.toggle('active', appState.highContrast);
      btn.setAttribute('aria-pressed', appState.highContrast ? 'true' : 'false');
    }
  }
  if (persist) {
    saveKey('catan_high_contrast', appState.highContrast, { silent: true });
    schedulePrefsSync();
  }
  if (appState.currentBoard) {
    renderCurrentBoard();
  }
  if (!silent) {
    showToast(t(appState.highContrast ? 'toastHighContrastOn' : 'toastHighContrastOff'), 'info', 2600);
  }
}

function getBuildGuideConfig(board) {
  const hasPrintedPorts = Boolean(board && board.template && board.template.framePortLayout);
  const hasFisheries = Boolean(board && board.fisheries && board.fisheries.length > 0);
  const hasLoosePorts = Boolean(board && board.ports && board.ports.length > 0 && !hasPrintedPorts);
  const maxStep = (hasLoosePorts || hasFisheries) ? 4 : 3;
  return { hasPrintedPorts, hasFisheries, hasLoosePorts, maxStep };
}

export function setBuildGuideStep(step) {
  const { maxStep } = getBuildGuideConfig(appState.currentBoard);
  const clamped = Math.max(0, Math.min(maxStep, step | 0));
  appState.buildGuideStep = clamped;
  if (clamped !== 2 && clamped !== 3) {
    appState.buildGuideRow = null;
  }
  renderBuildGuideBar();
  if (appState.currentBoard) renderCurrentBoard();
}

export function renderBuildGuideBar() {
  if (typeof document === 'undefined') return;
  const bar = document.getElementById('buildGuideBar');
  const btn = document.getElementById('btnBuildGuide');
  const { hasPrintedPorts, hasFisheries, maxStep } = getBuildGuideConfig(appState.currentBoard);
  let step = appState.buildGuideStep || 0;
  if (step > maxStep) {
    step = maxStep;
    appState.buildGuideStep = step;
  }
  if (btn) btn.classList.toggle('active', step > 0);
  if (!bar) return;
  if (step <= 0) {
    bar.classList.remove('is-open');
    bar.innerHTML = '';
    return;
  }
  bar.classList.add('is-open');
  const stepLabels = [
    '',
    hasPrintedPorts ? t('buildGuideStep1Printed', { max: maxStep }) : t('buildGuideStep1Dyn', { max: maxStep }),
    t('buildGuideStep2Dyn', { max: maxStep }),
    t('buildGuideStep3Dyn', { max: maxStep }),
    (hasPrintedPorts && hasFisheries) ? t('buildGuideStep4Fish') : t('buildGuideStep4')
  ];
  const rows = (step === 2 || step === 3) && appState.currentBoard ? getBoardRows(appState.currentBoard) : [];
  let rowControls = '';
  if (rows.length > 1) {
    const curRow = appState.buildGuideRow;
    const isAll = curRow === null;
    const rowLabel = isAll ? t('buildGuideAllRows') : t('buildGuideRowLabel', { cur: curRow + 1, total: rows.length });
    const prevRowLabel = t('buildGuidePrevRow');
    const nextRowLabel = t('buildGuideNextRow');
    rowControls = `<div class="build-guide-rows">
      <button type="button" class="bg-btn${isAll ? ' active' : ''}" data-bg-row="all">${escapeHtml(t('buildGuideAllRows'))}</button>
      <button type="button" class="bg-btn" data-bg-row="prev" aria-label="${escapeHtml(prevRowLabel)}">▲</button>
      <span>${escapeHtml(rowLabel)}</span>
      <button type="button" class="bg-btn" data-bg-row="next" aria-label="${escapeHtml(nextRowLabel)}">▼</button>
    </div>`;
  }
  bar.innerHTML = `
    <div class="build-guide-steps">
      <span class="build-guide-title">${escapeHtml(stepLabels[step])}</span>
    </div>
    ${rowControls}
    <div class="build-guide-nav">
      <button type="button" class="bg-btn" data-bg-step="prev" ${step <= 1 ? 'disabled' : ''}>${escapeHtml(t('buildGuidePrev'))}</button>
      <button type="button" class="bg-btn" data-bg-step="next" ${step >= maxStep ? 'disabled' : ''}>${escapeHtml(t('buildGuideNext'))}</button>
      <button type="button" class="bg-btn" data-bg-step="close">✕ ${escapeHtml(t('buildGuideClose'))}</button>
    </div>
  `;
  bar.querySelector('[data-bg-step="prev"]')?.addEventListener('click', () => setBuildGuideStep(step - 1));
  bar.querySelector('[data-bg-step="next"]')?.addEventListener('click', () => setBuildGuideStep(step + 1));
  bar.querySelector('[data-bg-step="close"]')?.addEventListener('click', () => setBuildGuideStep(0));
  bar.querySelector('[data-bg-row="all"]')?.addEventListener('click', () => {
    appState.buildGuideRow = null;
    renderBuildGuideBar();
    renderCurrentBoard();
  });
  bar.querySelector('[data-bg-row="prev"]')?.addEventListener('click', () => {
    appState.buildGuideRow = appState.buildGuideRow === null ? rows.length - 1 : Math.max(0, appState.buildGuideRow - 1);
    renderBuildGuideBar();
    renderCurrentBoard();
  });
  bar.querySelector('[data-bg-row="next"]')?.addEventListener('click', () => {
    appState.buildGuideRow = appState.buildGuideRow === null ? 0 : Math.min(rows.length - 1, appState.buildGuideRow + 1);
    renderBuildGuideBar();
    renderCurrentBoard();
  });
}

let wakeLockSentinel = null;
async function requestScreenWakeLock() {
  if (typeof navigator === 'undefined' || !navigator.wakeLock || typeof navigator.wakeLock.request !== 'function') {
    return false;
  }
  try {
    wakeLockSentinel = await navigator.wakeLock.request('screen');
    wakeLockSentinel.addEventListener?.('release', () => {
      if (!appState.wakeLockActive) wakeLockSentinel = null;
    });
    return true;
  } catch (_) {
    return false;
  }
}

export async function toggleWakeLock() {
  const btn = typeof document !== 'undefined' ? document.getElementById('btnWakeLock') : null;
  if (appState.wakeLockActive) {
    appState.wakeLockActive = false;
    try { await wakeLockSentinel?.release(); } catch (_) {}
    wakeLockSentinel = null;
    if (btn) btn.classList.remove('active');
    showToast(t('toastWakeLockOff'), 'info', 2200);
    return;
  }
  const ok = await requestScreenWakeLock();
  if (!ok) {
    showToast(t('toastWakeLockUnsupported'), 'warn', 3600);
    return;
  }
  appState.wakeLockActive = true;
  if (btn) {
    btn.classList.add('active');
    btn.setAttribute('aria-pressed', 'true');
  }
  showToast(t('toastWakeLockOn'), 'ok', 2800);
}

export function syncBoardFocusUI() {
  if (typeof document === 'undefined') return;
  const active = !!appState.boardFocusMode;
  document.body?.classList.toggle('board-focus-mode', active);
  const btn = document.getElementById('btnBoardFullscreen');
  if (btn) {
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    setBtnLabel(btn, active ? t('tbFocusExit') : t('tbFocus'));
    btn.title = active ? t('tbFocusExitTitle') : t('tbFocusTitle');
  }
}

export function toggleBoardFocusMode(force = null, { useNativeFullscreen = true } = {}) {
  const next = typeof force === 'boolean' ? force : !appState.boardFocusMode;
  appState.boardFocusMode = next;
  syncBoardFocusUI();
  if (typeof document !== 'undefined' && useNativeFullscreen) {
    try {
      if (next && !document.fullscreenElement && typeof document.documentElement?.requestFullscreen === 'function') {
        const res = document.documentElement.requestFullscreen();
        if (res && typeof res.catch === 'function') res.catch(() => {});
      } else if (!next && document.fullscreenElement && typeof document.exitFullscreen === 'function') {
        const res = document.exitFullscreen();
        if (res && typeof res.catch === 'function') res.catch(() => {});
      }
    } catch (_) {}
  }
  return next;
}

let _solverWorker = null;
let _solverWorkerFailed = false;
let _solverMsgSeq = 0;
let _activeGenReqId = 0;
const _solverPending = new Map();

function canUseSolverWorker() {
  if (_solverWorkerFailed || typeof Worker !== 'function' || typeof window === 'undefined') return false;
  const proto = window.location && window.location.protocol;
  return proto === 'http:' || proto === 'https:';
}

function failSolverWorker(err) {
  _solverWorkerFailed = true;
  if (_solverWorker) {
    try { _solverWorker.terminate(); } catch (_) {}
    _solverWorker = null;
  }
  const error = err instanceof Error ? err : new Error('Solver worker unavailable');
  error._workerUnavailable = true;
  for (const entry of _solverPending.values()) {
    entry.reject(error);
  }
  _solverPending.clear();
}

function getSolverWorker() {
  if (_solverWorker) return _solverWorker;
  const worker = new Worker('./solver.worker.js');
  worker.onmessage = (event) => {
    const data = event && event.data ? event.data : {};
    const entry = _solverPending.get(data.reqId);
    if (!entry) return;
    _solverPending.delete(data.reqId);
    if (data.error) entry.reject(new Error(data.error));
    else entry.resolve(data.board);
  };
  worker.onerror = (event) => {
    failSolverWorker(new Error((event && event.message) || 'Solver worker error'));
  };
  _solverWorker = worker;
  return worker;
}

function runSolverInWorker(tplId, opts, baseSeed) {
  return new Promise((resolve, reject) => {
    let worker;
    try { worker = getSolverWorker(); }
    catch (err) {
      failSolverWorker(err);
      const wrap = err instanceof Error ? err : new Error('Solver worker failed to start');
      wrap._workerUnavailable = true;
      reject(wrap);
      return;
    }
    const reqId = ++_solverMsgSeq;
    _solverPending.set(reqId, { resolve, reject });
    try {
      worker.postMessage({ reqId, templateId: tplId, opts, seedStr: baseSeed });
    } catch (err) {
      _solverPending.delete(reqId);
      failSolverWorker(err);
      const wrap = err instanceof Error ? err : new Error('Solver worker postMessage failed');
      wrap._workerUnavailable = true;
      reject(wrap);
    }
  });
}

function setGenerateBusy(busy) {
  ['btnGenerate', 'btnGenerateTop'].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    if (busy) el.setAttribute('aria-busy', 'true');
    else el.removeAttribute('aria-busy');
  });
}

function showGenerateError(e) {
  const errMsg = (e && e.message) || (appState.lang === 'en' ? 'Could not generate a valid board.' : 'No se pudo generar un tablero válido.');
  const statsBox = document.getElementById('statsBox');
  if (statsBox) statsBox.innerHTML = '⚠️ ' + escapeHtml(errMsg);
  showBoardError(errMsg);
  showToast('⚠️ ' + errMsg, 'error', 6500);
}

function applyGeneratedBoard(board, opts, tplId, baseSeed, { skipHistory = false } = {}) {
  const shareSeed = encodeShareSeed(baseSeed, tplId, opts);
  board.templateId = tplId;
  board.opts = opts;
  board.shareSeed = shareSeed;
  board.robberHexId = computeRobberHexId(board);
  board.isEdited = false;
  board.ruleViolations = evaluateBoardRules(board);
  board.pipScore = board.ruleViolations.pipScore;
  board.fairness = computeBoardFairness(board);
  appState.currentBoard = board;
  appState.buildGuideRow = null;
  appState.highlightedNumber = null;
  const seedInputEl = document.getElementById('seedInput');
  if (seedInputEl) seedInputEl.value = shareSeed;

  renderCurrentBoard();
  renderBoardStats(board);
  renderLegend(board);
  renderDiceStrip(board);
  renderBuildGuideBar();
  if (!skipHistory) {
    recordRecentMap(board);
    nativeHaptic(12);
  }
  return true;
}

export function doGenerate(customSeed, { skipHistory = false } = {}) {
  _activeGenReqId++;
  setGenerateBusy(false);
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
    showGenerateError(e);
    return false;
  }
  return applyGeneratedBoard(board, opts, tplId, baseSeed, { skipHistory });
}

export async function doGenerateAsync(customSeed, { skipHistory = false } = {}) {
  if (!canUseSolverWorker()) return doGenerate(customSeed, { skipHistory });
  const reqId = ++_activeGenReqId;
  const opts = getOpts();
  const tplId = currentTemplateId();
  const baseSeed = customSeed ? extractBaseSeed(customSeed) : generateRandomSeed();
  hideBoardError();
  clearEditHistory();
  cancelSwapMode();
  closeEditModal();
  appState.selectedHexId = null;
  setGenerateBusy(true);

  let board;
  try {
    board = await runSolverInWorker(tplId, opts, baseSeed);
  } catch (e) {
    if (reqId !== _activeGenReqId) return false;
    if (e && e._workerUnavailable) {
      try { board = generateBoard(tplId, opts, baseSeed); }
      catch (syncErr) {
        setGenerateBusy(false);
        showGenerateError(syncErr);
        return false;
      }
    } else {
      setGenerateBusy(false);
      showGenerateError(e);
      return false;
    }
  }
  if (reqId !== _activeGenReqId) return false;
  setGenerateBusy(false);
  return applyGeneratedBoard(board, opts, tplId, baseSeed, { skipHistory });
}

export function renderLegend(board) {
  const template = board ? board.template : BOARD_TEMPLATES[currentTemplateId()];
  const items = [
    ['wood', tTerrain('wood')],
    ['brick', tTerrain('brick')],
    ['sheep', tTerrain('sheep')],
    ['wheat', tTerrain('wheat')],
    ['ore', tTerrain('ore')]
  ];
  if (templateHasResource(template, 'desert') || (board && board.hexes.some(h => board.resourceAssignment[h.id] === 'desert'))) items.push(['desert', tTerrain('desert')]);
  if (templateHasResource(template, 'gold') || (board && board.hexes.some(h => board.resourceAssignment[h.id] === 'gold'))) items.push(['gold', t('legendGold')]);
  if (templateHasResource(template, 'castle') || (board && board.hexes.some(h => board.resourceAssignment[h.id] === 'castle'))) items.push(['castle', tTerrain('castle')]);
  if (templateHasResource(template, 'lake') || (board && board.hexes.some(h => board.resourceAssignment[h.id] === 'lake' || board.resourceAssignment[h.id] === 'lake2'))) items.push(['lake', tTerrain('lake')]);
  if (templateHasResource(template, 'swamp') || (board && board.hexes.some(h => board.resourceAssignment[h.id] === 'swamp'))) items.push(['swamp', tTerrain('swamp')]);
  if (templateHasResource(template, 'oasis') || (board && board.hexes.some(h => board.resourceAssignment[h.id] === 'oasis'))) items.push(['oasis', tTerrain('oasis')]);
  if (templateHasResource(template, 'quarry') || (board && board.hexes.some(h => board.resourceAssignment[h.id] === 'quarry'))) items.push(['quarry', tTerrain('quarry')]);
  if (templateHasResource(template, 'glassworks') || (board && board.hexes.some(h => board.resourceAssignment[h.id] === 'glassworks'))) items.push(['glassworks', tTerrain('glassworks')]);
  if (template.family === 'oceania' || template.fogCells || templateHasResource(template, 'fog') || (board && board.hexes.some(h => board.resourceAssignment[h.id] === 'fog'))) items.push(['fog', tTerrain('fog')]);
  if (board && board.hexes.some(h => board.resourceAssignment[h.id] === 'fogParrot')) items.push(['fogParrot', t('legendFogParrot')]);
  if (board && board.hexes.some(h => board.resourceAssignment[h.id] === 'fogGoose')) items.push(['fogGoose', t('legendFogGoose')]);
  if (board && board.hexes.some(h => board.resourceAssignment[h.id] === 'council')) items.push(['council', `🏛️ ${tTerrain('council')}`]);
  if (template.proceduralIslands || template.islands || template.waterInPool || template.proceduralFixedSizeIslands || template.officialArcLayout || template.gridMap || template.gridVariants) items.push(['water', tTerrain('water')]);

  let html = items.map(([k, label]) => {
    const pressed = appState.highlightedTerrain === k;
    return `<button type="button" class="legend-item${appState.highlightedTerrain && !pressed ? ' dimmed' : ''}" data-terrain="${k}" aria-pressed="${pressed ? 'true' : 'false'}"><span class="legend-swatch" style="background:${HEX_FILL_HEX[k]}"></span>${escapeHtml(label)}</button>`;
  }).join('');
  if (template && template.explorersPirates) {
    html += `<div class="legend-item">${t('legendEpCoast')}</div>`;
  } else {
    const p31 = appState.highlightedTerrain === 'port-generic';
    const p21 = appState.highlightedTerrain === 'port-specific';
    html += `<button type="button" class="legend-item${appState.highlightedTerrain && !p31 ? ' dimmed' : ''}" data-terrain="port-generic" aria-pressed="${p31 ? 'true' : 'false'}">⚓ ${t('legendPort31')}</button><button type="button" class="legend-item${appState.highlightedTerrain && !p21 ? ' dimmed' : ''}" data-terrain="port-specific" aria-pressed="${p21 ? 'true' : 'false'}">🎯 ${t('legendPort21')}</button>`;
  }
  if (board && board.fisheries && board.fisheries.length > 0) {
    const pf = appState.highlightedTerrain === 'fishery';
    html += `<button type="button" class="legend-item${appState.highlightedTerrain && !pf ? ' dimmed' : ''}" data-terrain="fishery" aria-pressed="${pf ? 'true' : 'false'}">🐟 ${t('legendFishery')}</button>`;
  }
  if (template && Array.isArray(template.rivers) && template.rivers.length > 0) {
    html += `<div class="legend-item">${t('legendRiverBridge')}</div>`;
  }
  if (template && Array.isArray(template.clothVillages) && template.clothVillages.length > 0) {
    html += `<div class="legend-item">${t('legendClothVillage')}</div>`;
  }
  if (template && Array.isArray(template.tribalRewards) && template.tribalRewards.length > 0) {
    html += `<div class="legend-item">${t('legendTribalReward')}</div>`;
  }
  if (template && Array.isArray(template.pirateFortresses) && template.pirateFortresses.length > 0) {
    html += `<div class="legend-item">${t('legendPirateFortress')}</div>`;
  }
  if (template && Array.isArray(template.wonderMarkers) && template.wonderMarkers.length > 0) {
    html += `<div class="legend-item">${t('legendWonderSite')}</div>`;
  }
  if (board && board.opts && board.opts.citiesAndKnights) {
    if (!(template && (template.ckNoBarbarianTrack || template.family === 'ataquebarbaros'))) {
      html += `<div class="legend-item">${t('legendCkBarbarians')}</div>`;
    }
    html += `<div class="legend-item">${t('legendCkMerchant')}</div>`;
  }

  const legendEl = document.getElementById('legend');
  legendEl.innerHTML = html;

  legendEl.querySelectorAll('[data-terrain]').forEach(item => {
    item.addEventListener('click', () => {
      const terrain = item.dataset.terrain;
      if (appState.highlightedTerrain === terrain) {
        appState.highlightedTerrain = null;
        legendEl.querySelectorAll('[data-terrain]').forEach(i => {
          i.classList.remove('dimmed');
          i.setAttribute('aria-pressed', 'false');
        });
      } else {
        appState.highlightedTerrain = terrain;
        legendEl.querySelectorAll('[data-terrain]').forEach(i => {
          const isMatch = i.dataset.terrain === terrain;
          i.classList.toggle('dimmed', !isMatch);
          i.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
        });
      }
      if (!applyBoardHighlights()) renderCurrentBoard();
    });
  });
}

export function renderDiceStrip(board) {
  if (typeof document === 'undefined') return;
  const el = document.getElementById('diceStrip');
  if (!el) return;
  if (!board) { el.style.display = 'none'; el.innerHTML = ''; return; }
  const present = new Set();
  (board.numberAssignment || []).forEach(n => {
    if (n !== null && n !== undefined) {
      parseTokenNumbers(n).forEach(v => { if (v >= 2 && v <= 12 && v !== 7) present.add(v); });
    }
  });
  (board.fisheries || []).forEach(f => {
    if (typeof f.num === 'number' && f.num >= 2 && f.num <= 12) present.add(f.num);
  });
  if (present.size === 0) { el.style.display = 'none'; el.innerHTML = ''; return; }
  el.style.display = 'flex';
  const nums = [2, 3, 4, 5, 6, 8, 9, 10, 11, 12].filter(v => present.has(v));
  const active = appState.highlightedNumber;
  el.setAttribute('aria-label', t('diceStripLabel').replace(/[:🎲\s]+$/gu, '').trim());
  el.innerHTML = `<span class="dice-strip-label">${escapeHtml(t('diceStripLabel'))}</span>`
    + nums.map(v => {
      const isRed = v === 6 || v === 8;
      const pressed = active === v;
      return `<button type="button" class="dice-chip${isRed ? ' is-red' : ''}" data-dice-num="${v}" aria-pressed="${pressed ? 'true' : 'false'}">${v}</button>`;
    }).join('')
    + (active !== null ? `<button type="button" class="dice-chip" data-dice-clear="1">${escapeHtml(t('diceStripClear'))}</button>` : '');

  el.querySelectorAll('[data-dice-num]').forEach(btn => {
    btn.addEventListener('click', () => {
      const val = parseInt(btn.dataset.diceNum, 10);
      appState.highlightedNumber = appState.highlightedNumber === val ? null : val;
      renderDiceStrip(board);
      if (!applyBoardHighlights()) renderCurrentBoard();
    });
  });
  el.querySelector('[data-dice-clear]')?.addEventListener('click', () => {
    appState.highlightedNumber = null;
    renderDiceStrip(board);
    if (!applyBoardHighlights()) renderCurrentBoard();
  });
}

export function applyTemplateAndOpts(templateId, opts) {
  const famIdx = FAMILIES.findIndex(f => Object.values(f.variants).includes(templateId));
  if (famIdx === -1) return false;
  const fam = FAMILIES[famIdx];
  const useCk = Boolean(opts && opts.citiesAndKnights && isCkCompatibleFamily(fam.id));
  if (useCk) {
    appState.currentExpansion = 'ciudades';
    appState.currentCkSubGroup = fam.expansion;
  } else {
    appState.currentExpansion = fam.expansion;
  }
  if (fam.tbGroup) appState.currentNavTbGroup = fam.tbGroup;
  if (fam.tbSubGroup) appState.currentTbSubGroup = fam.tbSubGroup;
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
      showToast(t('toastUnknownTpl', { id: decoded.templateId }), 'warn', 6000);
    }
  }
  const ok = doGenerate(decoded.baseSeed);
  const v = parseSeedVersion(decoded.baseSeed);
  if (v && v !== GENERATOR_VERSION) {
    showToast(t('toastOldSeedVer', { v, cur: GENERATOR_VERSION }), 'warn', 8000);
  } else if (ok && decoded.isShareCode && !fromUrl) {
    showToast(t('toastSeedLoaded'), 'ok', 3000);
  }
  return ok;
}

export function restoreBoardSnapshot(rawSnap, label) {
  const snap = sanitizeBoardSnapshot(rawSnap) || (rawSnap && rawSnap.approx ? { templateId: rawSnap.templateId, seed: rawSnap.seed, opts: rawSnap.opts, approx: true } : null);
  if (!snap || !applyTemplateAndOpts(snap.templateId, snap.opts)) {
    showToast(t('toastSnapMissingScenario'), 'error');
    return;
  }

  setActiveTopTab('mapgen');
  const title = label ? ` (${label})` : '';
  const hasExact = !snap.approx && Array.isArray(snap.res) && Array.isArray(snap.num);

  if (hasExact) {
    hideBoardError();
    clearEditHistory();
    cancelSwapMode();
    closeEditModal();
    appState.selectedHexId = null;
    const baseSeed = snap.seed ? extractBaseSeed(snap.seed) : generateRandomSeed();
    const geomOpts = { ...(snap.opts || getOpts()), pipAttempts: 1, noRedAdjacent: false, noSameAdjacent: false, noTwoTwelveAdjacent: false, pipBalance: false, resourcePipBalance: false };
    let board;
    try {
      board = generateBoard(snap.templateId, geomOpts, baseSeed);
    } catch (_) {
      board = null;
    }
    if (board && board.hexes.length === snap.res.length) {
      const realOpts = snap.opts || getOpts();
      board.templateId = snap.templateId;
      board.opts = realOpts;
      board.shareSeed = encodeShareSeed(baseSeed, snap.templateId, realOpts);
      board.resourceAssignment = [...snap.res];
      board.numberAssignment = [...snap.num];
      if (Array.isArray(snap.ports) && snap.ports.length === board.ports.length) {
        board.ports.forEach((pt, i) => { pt.type = snap.ports[i]; });
      }
      board.robberHexId = snap.robberHexId !== undefined ? snap.robberHexId : computeRobberHexId(board);
      board.isEdited = !!snap.edited;
      board.ruleViolations = evaluateBoardRules(board);
      board.pipScore = board.ruleViolations.pipScore;
      board.fairness = computeBoardFairness(board);
      appState.currentBoard = board;
      appState.buildGuideRow = null;
      appState.highlightedNumber = null;
      const seedInputEl = document.getElementById('seedInput');
      if (seedInputEl) seedInputEl.value = board.shareSeed;
      renderCurrentBoard();
      renderBoardStats(board);
      renderLegend(board);
      renderDiceStrip(board);
      renderBuildGuideBar();
      if (snap.v !== GENERATOR_VERSION) {
        showToast(t('toastSnapOldVersionRestored', { title, v: snap.v || '?', cur: GENERATOR_VERSION }), 'warn', 8000);
      } else {
        showToast(t('toastExactRestored', { title }), 'ok');
      }
      return;
    }
  }

  doGenerate(snap.seed, { skipHistory: true });
  if (!appState.currentBoard || appState.currentBoard.templateId !== snap.templateId) {
    showToast(t('toastSnapRegenFailed'), 'error');
    return;
  }
  if (snap.approx || !Array.isArray(snap.res)) {
    showToast(t('toastSnapApproxRegen', { title }), 'warn', 7000);
    return;
  }
  if (appState.currentBoard.hexes.length !== snap.res.length) {
    showToast(t('toastSnapGeomChanged', { title }), 'warn', 8000);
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
  appState.currentBoard.fairness = computeBoardFairness(appState.currentBoard);
  clearEditHistory();
  renderCurrentBoard();
  renderBoardStats(appState.currentBoard);
  renderLegend(appState.currentBoard);
  if (snap.v !== GENERATOR_VERSION) {
    showToast(t('toastSnapOldVersionRestored', { title, v: snap.v || '?', cur: GENERATOR_VERSION }), 'warn', 8000);
  } else {
    showToast(t('toastExactRestored', { title }), 'ok');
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

export function applyMetadataOnlyOptsChange() {
  saveGeneratorPrefs();
  const board = appState.currentBoard;
  if (!board) {
    updateSidebarSummaries();
    return;
  }
  const nextOpts = getOpts();
  board.opts = { ...(board.opts || {}), ...nextOpts };
  const tplId = board.templateId || currentTemplateId();
  const baseSeed = board.seed || extractBaseSeed(board.shareSeed || '');
  const shareSeed = encodeShareSeed(baseSeed, tplId, board.opts);
  board.shareSeed = shareSeed;
  const seedInputEl = document.getElementById('seedInput');
  if (seedInputEl) seedInputEl.value = shareSeed;
  renderBoardStats(board);
}

export function registerMatchFromCurrentBoard({ onSwitchStatsSub = null, preselectedPlayerIds = null } = {}) {
  const seed = document.getElementById('seedInput')?.value.trim() || appState.currentBoard?.seed || '';
  const tplId = currentTemplateId();
  const tpl = BOARD_TEMPLATES[tplId];

  setActiveTopTab('stats');

  appState.pendingBoardSnapshot = makeBoardSnapshot(appState.currentBoard, seed);
  appState.pendingTabletopPlayers = Array.isArray(preselectedPlayerIds) && preselectedPlayerIds.length > 0
    ? [...preselectedPlayerIds]
    : null;
  appState.editingGameId = null;
  if (onSwitchStatsSub) onSwitchStatsSub('newgame');

  if (seed) {
    const seedEl = document.getElementById('ngSeed');
    if (seedEl) seedEl.value = seed;
  }

  const boardOpts = appState.currentBoard?.opts || {};
  const expEl = document.getElementById('ngExpansion');
  const boardEl = document.getElementById('ngBoard');
  let preferredExp = 'Catán Estándar';
  if (tpl?.explorersPirates) {
    preferredExp = 'Exploradores y Piratas';
  } else if (tpl?.seafarersTb) {
    preferredExp = 'Navegantes + Mercaderes y Bárbaros';
  } else if (tpl?.seafarers && !boardOpts.citiesAndKnights && boardOpts.fishermenMode && boardOpts.fishermenMode !== 'none') {
    preferredExp = 'Navegantes + Mercaderes y Bárbaros';
  } else if (boardOpts.citiesAndKnights) {
    const isTbScenario = ['pescadores', 'rios', 'caravanas', 'ataquebarbaros', 'mercaderes'].includes(tpl?.family);
    const hasTbVariantOnClassic = !tpl?.seafarers && !tpl?.explorersPirates
      && (boardOpts.catanForTwo || (boardOpts.fishermenMode && boardOpts.fishermenMode !== 'none'));
    preferredExp = tpl?.seafarers
      ? 'Ciudades y Caballeros + Navegantes'
      : ((isTbScenario || hasTbVariantOnClassic) ? 'Ciudades y Caballeros + Mercaderes y Bárbaros' : 'Ciudades y Caballeros');
  } else if (tpl?.seafarers) {
    preferredExp = 'Navegantes';
  } else if (tpl?.tbCombo || ['pescadores', 'rios', 'caravanas', 'ataquebarbaros', 'mercaderes'].includes(tpl?.family)) {
    preferredExp = 'Mercaderes y Bárbaros';
  }
  if (expEl && [...expEl.options].some(o => o.value === preferredExp)) {
    expEl.value = preferredExp;
    expEl.dispatchEvent(new Event('change'));
  }
  if (boardEl && tplId && [...boardEl.options].some(o => o.value === tplId)) {
    boardEl.value = tplId;
    boardEl.dispatchEvent(new Event('change'));
  }
  const syncCb = (id, val) => {
    const el = document.getElementById(id);
    if (el && val !== undefined) {
      el.checked = !!val;
      el.dispatchEvent(new Event('change'));
    }
  };
  syncCb('ngOptEntreAmigos', boardOpts.entreAmigos);
  syncCb('ngOptPortCaptain', boardOpts.harbormaster);
  syncCb('ngOptBotaVieja', boardOpts.fishermenMode && boardOpts.fishermenMode !== 'none');
  syncCb('ngOptEventCards', boardOpts.eventCards);
  syncCb('ngOptCatanForTwo', boardOpts.catanForTwo);
  syncCb('ngOptHelpers', boardOpts.helpersOfCatan);

  const vpInput = document.getElementById('ngTargetVp');
  if (vpInput) {
    vpInput._userCustomized = false;
    vpInput.value = getEffectiveTargetVp(
      tplId,
      expEl ? expEl.value : 'Catán Estándar',
      !!boardOpts.entreAmigos,
      !!boardOpts.harbormaster,
      !!(boardOpts.fishermenMode && boardOpts.fishermenMode !== 'none')
    );
    const badge = document.getElementById('targetVpBadge');
    if (badge) badge.textContent = t('officialVpBadge', { vp: vpInput.value });
  }
}

let _mapgenListenersInitialized = false;

export function initMapgenListeners({ onSwitchStatsSub } = {}) {
  if (_mapgenListenersInitialized) return;
  _mapgenListenersInitialized = true;
  const triggerRandomGenerate = () => {
    const newSeed = generateRandomSeed();
    doGenerateAsync(newSeed);
  };
  document.getElementById('btnGenerate')?.addEventListener('click', triggerRandomGenerate);
  document.getElementById('btnGenerateTop')?.addEventListener('click', triggerRandomGenerate);

  document.getElementById('btnCopySeed')?.addEventListener('click', async () => {
    const seed = document.getElementById('seedInput')?.value.trim() || appState.currentBoard?.shareSeed || appState.currentBoard?.seed || '';
    if (!seed) return;
    try {
      await copyTextToClipboard(seed);
      if (appState.currentBoard && appState.currentBoard.isEdited) {
        showToast(t('toastSeedCopiedEdited'), 'warn', 5500);
      } else {
        showToast(t('toastSeedCopied'), 'ok', 2800);
      }
    } catch (err) {
      showToast(t('toastCopySeedFallback', { seed }), 'warn', 4000);
    }
  });

  document.getElementById('btnCopyLink')?.addEventListener('click', async () => {
    const seed = document.getElementById('seedInput')?.value.trim() || appState.currentBoard?.shareSeed || appState.currentBoard?.seed || '';
    if (!seed) return;
    const baseHref = (window.location && window.location.href ? window.location.href.split('#')[0] : '');
    const shareUrl = `${baseHref}#seed=${encodeURIComponent(seed)}`;
    const isTouchDevice = typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
    if (isTouchDevice && typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: t('appTitle'),
          text: `${tTemplateLabel(appState.currentBoard?.template)} · ${seed}`,
          url: shareUrl
        });
        return;
      } catch (shareErr) {
        if (shareErr && shareErr.name === 'AbortError') return;
      }
    }
    try {
      await copyTextToClipboard(shareUrl);
      if (appState.currentBoard && appState.currentBoard.isEdited) {
        showToast(t('toastLinkCopiedEdited'), 'warn', 5500);
      } else {
        showToast(t('toastLinkCopied'), 'ok', 2800);
      }
    } catch (err) {
      showToast(t('toastCopyLinkFallback', { seed }), 'warn', 4000);
    }
  });

  document.getElementById('btnShowQr')?.addEventListener('click', () => {
    const seed = document.getElementById('seedInput')?.value.trim() || appState.currentBoard?.shareSeed || appState.currentBoard?.seed || '';
    if (!seed) return;
    const isHttp = typeof window !== 'undefined' && window.location && /^https?:$/i.test(window.location.protocol);
    const payload = isHttp
      ? `${window.location.href.split('#')[0]}#seed=${encodeURIComponent(seed)}`
      : seed;
    openQrModal(payload, seed);
  });

  document.getElementById('btnTabletopTools')?.addEventListener('click', () => {
    openTabletopModal();
  });

  document.getElementById('btnClearRecentMaps')?.addEventListener('click', () => {
    clearRecentMaps();
    showToast(t('toastRecentCleared'), 'info', 2200);
  });

  document.getElementById('btnRotateBoard')?.addEventListener('click', () => {
    const deg = rotateBoard(60);
    showToast(t('toastRotated', { deg }), 'info', 1800);
  });

  document.getElementById('btnBuildGuide')?.addEventListener('click', (e) => {
    const nextStep = appState.buildGuideStep > 0 ? 0 : 1;
    setBuildGuideStep(nextStep);
    e.currentTarget.setAttribute('aria-pressed', nextStep > 0 ? 'true' : 'false');
  });

  syncShortcutsToggleUI();
  document.getElementById('btnToggleShortcuts')?.addEventListener('click', () => {
    appState.shortcutsEnabled = appState.shortcutsEnabled === false;
    syncShortcutsToggleUI();
    saveKey('catan_shortcuts_enabled', appState.shortcutsEnabled, { silent: true });
    schedulePrefsSync();
    showToast(t(appState.shortcutsEnabled ? 'toastShortcutsOn' : 'toastShortcutsOff'), 'info', 2200);
  });

  // Navegación por flechas/Home/End en barra de pestañas principales (patrón WAI-ARIA Tabs)
  document.getElementById('topTabs')?.addEventListener('keydown', (e) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    const tabs = [...document.querySelectorAll('#topTabs button[role="tab"]')];
    const idx = tabs.indexOf(document.activeElement);
    if (idx === -1) return;
    e.preventDefault();
    let nextIdx = idx;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = tabs.length - 1;
    tabs[nextIdx].focus();
    tabs[nextIdx].click();
  });

  document.getElementById('btnWakeLock')?.addEventListener('click', () => {
    toggleWakeLock();
  });
  document.getElementById('btnBoardFullscreen')?.addEventListener('click', () => {
    toggleBoardFocusMode();
  });
  if (typeof document !== 'undefined') {
    document.addEventListener('fullscreenchange', () => {
      if (!document.fullscreenElement && appState.boardFocusMode) {
        toggleBoardFocusMode(false, { useNativeFullscreen: false });
      }
    });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && appState.wakeLockActive) {
        requestScreenWakeLock();
      }
    });
  }

  document.getElementById('btnToggleDarkTheme')?.addEventListener('click', () => {
    applyDarkTheme(!appState.darkTheme, { persist: true, silent: false });
  });

  document.getElementById('btnToggleHighContrast')?.addEventListener('click', () => {
    applyHighContrast(!appState.highContrast, { persist: true, silent: false });
    const activeSubBtn = document.querySelector('#statsSubnav button.active');
    if (activeSubBtn && activeSubBtn.dataset.sub && onSwitchStatsSub) {
      onSwitchStatsSub(activeSubBtn.dataset.sub);
    }
  });

  // Atajos de teclado del generador y capas (G, H, P, R, C, E, F, +, -, 0, Esc)
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    const mapgenView = document.getElementById('view-mapgen');
    if (mapgenView && mapgenView.style.display === 'none') return;

    const editModal = document.getElementById('editModal');
    if (editModal && editModal.style.display === 'block') return;
    const qrOverlay = document.getElementById('qrModalOverlay');
    if (qrOverlay && qrOverlay.style.display && qrOverlay.style.display !== 'none') return;
    const ttOverlay = document.getElementById('tabletopModalOverlay');
    if (ttOverlay && ttOverlay.style.display && ttOverlay.style.display !== 'none') return;
    const cloudOverlay = document.getElementById('cloudAuthModalOverlay');
    if (cloudOverlay && cloudOverlay.style.display && cloudOverlay.style.display !== 'none') return;
    const profileOverlay = document.getElementById('playerProfileModalOverlay');
    if (profileOverlay && profileOverlay.style.display && profileOverlay.style.display !== 'none') return;

    if (e.key === 'Escape' && appState.boardFocusMode && !appState.activeEditMode && !appState.swapHexId) {
      e.preventDefault();
      toggleBoardFocusMode(false);
      return;
    }

    if (appState.shortcutsEnabled === false) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || !!(e.target && e.target.isContentEditable)) return;

    const k = e.key ? e.key.toLowerCase() : '';
    if (k === 'g') {
      e.preventDefault();
      if ((appState.currentBoard && appState.currentBoard.isEdited) || appState.editUndoStack.length > 0) {
        if (typeof confirm === 'function' && !confirm(t('confirmDiscardEdits'))) return;
      }
      triggerRandomGenerate();
    } else if (k === 'h') {
      e.preventDefault();
      document.getElementById('btnToggleHeatmap')?.click();
    } else if (k === 'p') {
      e.preventDefault();
      document.getElementById('btnTogglePips')?.click();
    } else if (k === 'r') {
      e.preventDefault();
      document.getElementById('btnRotateBoard')?.click();
    } else if (k === 'c') {
      e.preventDefault();
      document.getElementById('btnToggleHighContrast')?.click();
    } else if (k === 'e') {
      e.preventDefault();
      document.getElementById('btnToggleEdit')?.click();
    } else if (k === 'f') {
      e.preventDefault();
      toggleBoardFocusMode();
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
      doGenerateAsync();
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
    const standaloneSvg = buildStandaloneBoardSvg(svgEl) || new XMLSerializer().serializeToString(svgEl);
    const vbMatch = standaloneSvg.match(/viewBox="([^"]+)"/);
    let cw = 1600, ch = 1200;
    if (vbMatch) {
      const parts = vbMatch[1].trim().split(/\s+/).map(Number);
      if (parts.length === 4 && parts[2] > 0 && parts[3] > 0) {
        const maxSide = 1800;
        const scale = maxSide / Math.max(parts[2], parts[3]);
        cw = Math.max(320, Math.round(parts[2] * scale));
        ch = Math.max(320, Math.round(parts[3] * scale));
      }
    }
    const svgBlob = new Blob([standaloneSvg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onerror = function () {
      URL.revokeObjectURL(url);
      showToast(t('toastPngExportErr'), 'error', 4000);
    };
    img.onload = function () {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = cw; canvas.height = ch;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#0d3542'; ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob(async function (blob) {
          if (!blob) {
            showToast(t('toastPngBlobErr'), 'error', 4000);
            return;
          }
          const filename = `settlerlab-map-${appState.currentBoard?.seed || 'custom'}.png`;
          const sharedNative = await nativeShareOrSaveFile({ filename, blob, title: 'SettlerLab Map PNG' });
          if (!sharedNative) {
            const pngUrl = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.download = filename;
            link.href = pngUrl;
            link.click();
            setTimeout(() => URL.revokeObjectURL(pngUrl), 1500);
          }
        });
      } finally {
        URL.revokeObjectURL(url);
      }
    };
    img.src = url;
  });

  document.getElementById('btnDownloadSvg')?.addEventListener('click', async () => {
    const svgEl = document.getElementById('catanSvg');
    const standalone = buildStandaloneBoardSvg(svgEl);
    if (!standalone) return;
    const filename = `settlerlab-map-${appState.currentBoard?.seed || 'custom'}.svg`;
    const sharedNative = await nativeShareOrSaveFile({ filename, textContent: standalone, title: 'SettlerLab Map SVG' });
    if (!sharedNative) {
      const blob = new Blob([standalone], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.download = filename;
      link.href = url;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
    showToast(t('toastSvgDownloaded'), 'ok', 2200);
  });

  document.getElementById('btnPrintBoard')?.addEventListener('click', () => {
    if (typeof window.print === 'function') window.print();
  });

  document.getElementById('btnRegisterFromSeed')?.addEventListener('click', () => {
    registerMatchFromCurrentBoard({ onSwitchStatsSub });
  });

  Object.keys(OPT_CHECKBOXES).forEach(id => {
    document.getElementById(id)?.addEventListener('change', () => {
      if (METADATA_ONLY_OPT_IDS.has(id)) {
        applyMetadataOnlyOptsChange();
        return;
      }
      syncPresetButtons();
      saveGeneratorPrefs();
      doGenerateAsync();
    });
  });
  syncPresetButtons();

  document.querySelectorAll('#topTabs button').forEach(btn => {
    btn.addEventListener('click', () => {
      setActiveTopTab(btn.dataset.tab);
    });
  });

  const toolbarMore = document.getElementById('toolbarMore');
  if (toolbarMore && typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    const mqDesktop = window.matchMedia('(min-width: 1080px)');
    const syncToolbarMore = () => { toolbarMore.open = !!mqDesktop.matches; };
    syncToolbarMore();
    if (typeof mqDesktop.addEventListener === 'function') {
      mqDesktop.addEventListener('change', syncToolbarMore);
    } else if (typeof mqDesktop.addListener === 'function') {
      mqDesktop.addListener(syncToolbarMore);
    }
    document.addEventListener('click', (e) => {
      if (mqDesktop.matches || !toolbarMore.open) return;
      if (toolbarMore.contains(e.target)) return;
      toolbarMore.open = false;
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !mqDesktop.matches && toolbarMore.open) {
        toolbarMore.open = false;
      }
    });
  }
}
