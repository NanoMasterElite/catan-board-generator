// ============================================================
// PUNTO DE ENTRADA Y AUTODIAGNÓSTICO
// ============================================================
import { BOARD_TEMPLATES } from './templates/index.js';
import { appState } from './state/appState.js';
import { detectInitialLang, setLang, applyStaticTranslations, t } from './i18n/i18n.js';
import { generateBoard, validateTemplates } from './engine/solver.js';
import { setupInteractiveControls, renderCurrentBoard } from './renderer/svg.js';
import { loadAllData, showToast, loadKey, saveKey, initCrossTabSync } from './storage/persistence.js';
import { isNativeCapacitor, initNativeAndroidHooks } from './storage/nativeBridge.js';
import { schedulePrefsSync } from './storage/cloudSync.js';
import { handleBoardHexClick, initBoardEditor, updateEditToolbarUI } from './ui/boardEditor.js';
import { initQrModal } from './ui/qr.js';
import { initTabletopModal, renderTabletopModal, applyTimerPrefsFromCloud } from './ui/tabletop.js';
import {
  renderExpansionSeg,
  renderFamilySeg,
  renderPlayerCountSeg,
  renderFishermenSeg,
  renderPortPlacementSeg,
  renderCkModule,
  renderVariantsModule,
  renderBoardStats,
  renderLegend,
  renderDiceStrip,
  renderRecentMaps,
  renderBuildGuideBar,
  applyHighContrast,
  applyDarkTheme,
  updateSidebarSummaries,
  loadGeneratorPrefs,
  loadRecentMaps,
  getSeedFromUrlHash,
  applySeedInput,
  doGenerate,
  onBoardEdited,
  syncShortcutsToggleUI,
  syncBoardFocusUI,
  registerMatchFromCurrentBoard,
  initMapgenListeners
} from './ui/mapgen.js';
import { switchStatsSub, initStatsListeners, updateBackupBadge, captureNewGameDraft } from './ui/stats.js';
import { initCloudUi } from './ui/cloudUi.js';

export async function runSelftest() {
  console.log('--- RUNNING SELFTEST ---');
  const results = [];
  const templates = Object.keys(BOARD_TEMPLATES);
  for (const id of templates) {
    let successes = 0;
    let fails = 0;
    let portDeficit = 0;
    let totalTime = 0;
    for (let i = 0; i < 20; i++) {
      const t0 = performance.now();
      try {
        const b = generateBoard(id, { pipBalance: true }, 'TEST-' + i);
        if (b) {
          successes++;
          const expected = Object.values(b.template.ports).reduce((a, c) => a + c, 0);
          const deficit = typeof b.portDeficit === 'number' ? b.portDeficit : Math.max(0, expected - b.ports.length);
          if (deficit > 0) portDeficit++;
        } else fails++;
      } catch (e) {
        fails++;
      }
      totalTime += (performance.now() - t0);
    }
    results.push({ id, successes, fails, port_deficit: portDeficit, avg_ms: (totalTime / 20).toFixed(1) });
  }
  console.table(results);
}

let _pwaSupportInitialized = false;
let _languageSwitcherInitialized = false;

export function initPwaSupport() {
  if (_pwaSupportInitialized) return;
  if (typeof window === 'undefined' || !window.location) return;
  _pwaSupportInitialized = true;
  const proto = window.location.protocol;
  const host = window.location.hostname;
  const isPwaOrigin = proto === 'https:' || host === 'localhost' || host === '127.0.0.1';

  if (isPwaOrigin && typeof navigator !== 'undefined' && navigator.storage) {
    if (typeof navigator.storage.persisted === 'function') {
      navigator.storage.persisted()
        .then((already) => {
          appState.storagePersisted = !!already;
          if (!already && typeof navigator.storage.persist === 'function') {
            return navigator.storage.persist().then((granted) => {
              appState.storagePersisted = !!granted;
            });
          }
        })
        .catch(() => { appState.storagePersisted = false; });
    } else if (typeof navigator.storage.persist === 'function') {
      navigator.storage.persist()
        .then((granted) => { appState.storagePersisted = !!granted; })
        .catch(() => { appState.storagePersisted = false; });
    }
  }

  const isNative = isNativeCapacitor();
  if (!isNative && isPwaOrigin && typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
    let hadController = Boolean(navigator.serviceWorker.controller);
    navigator.serviceWorker.register('./sw.js', { scope: './' }).catch((err) => {
      console.warn('No se pudo registrar el Service Worker:', err);
    });
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (hadController) {
        const host = typeof document !== 'undefined' ? document.getElementById('toastHost') : null;
        if (host) {
          const el = document.createElement('div');
          el.className = 'toast toast-ok toast-with-action';
          el.setAttribute('role', 'status');
          const txt = document.createElement('span');
          txt.textContent = t('toastSwUpdated');
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'toast-action-btn';
          btn.textContent = t('btnReloadNow');
          btn.addEventListener('click', (ev) => {
            ev.stopPropagation();
            const hasActiveNewGame = Boolean(
              document.querySelector('#sub-newgame #ngStatsTable [data-player-row]')
              || appState.newGameDraft
            );
            if (hasActiveNewGame && typeof confirm === 'function' && !confirm(t('confirmReloadWithDraft'))) return;
            window.location.reload();
          });
          el.appendChild(txt);
          el.appendChild(btn);
          host.appendChild(el);
          setTimeout(() => el.remove(), 15000);
        } else {
          showToast(t('toastSwUpdated'), 'ok', 8000);
        }
      }
      hadController = true;
    });
  }

  let deferredInstallPrompt = null;
  const installBtn = typeof document !== 'undefined' ? document.getElementById('btnInstallPwa') : null;

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    if (installBtn) installBtn.style.display = 'inline-flex';
  });

  if (installBtn) {
    installBtn.addEventListener('click', async () => {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      try { await deferredInstallPrompt.userChoice; } catch (_) {}
      deferredInstallPrompt = null;
      installBtn.style.display = 'none';
    });
  }

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    if (installBtn) installBtn.style.display = 'none';
    showToast(t('toastPwaInstalled'), 'ok', 3500);
  });
}

export function refreshAllLanguageUI() {
  applyStaticTranslations();
  renderExpansionSeg();
  renderFamilySeg();
  renderPlayerCountSeg();
  renderFishermenSeg();
  renderPortPlacementSeg();
  renderCkModule();
  renderVariantsModule();
  renderRecentMaps();
  renderBuildGuideBar();
  updateEditToolbarUI();
  syncShortcutsToggleUI();
  syncBoardFocusUI();
  applyDarkTheme(appState.darkTheme, { persist: false, silent: true });
  const ttOverlay = typeof document !== 'undefined' ? document.getElementById('tabletopModalOverlay') : null;
  if (ttOverlay && ttOverlay.style.display && ttOverlay.style.display !== 'none') {
    renderTabletopModal();
  }
  if (appState.currentBoard) {
    renderCurrentBoard();
    renderBoardStats(appState.currentBoard);
    renderLegend(appState.currentBoard);
    renderDiceStrip(appState.currentBoard);
  } else {
    updateSidebarSummaries();
  }
  const activeSubBtn = typeof document !== 'undefined'
    ? document.querySelector('#statsSubnav button.active')
    : null;
  if (activeSubBtn && activeSubBtn.dataset.sub) {
    if (activeSubBtn.dataset.sub === 'newgame') captureNewGameDraft();
    switchStatsSub(activeSubBtn.dataset.sub);
  }
  updateBackupBadge();
}

export function initLanguageSwitcher() {
  if (_languageSwitcherInitialized) return;
  if (typeof document === 'undefined') return;
  _languageSwitcherInitialized = true;
  document.querySelectorAll('#langSwitcher button[data-lang]').forEach(btn => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.lang;
      if (!next || next === appState.lang) return;
      setLang(next);
      saveKey('catan_lang', next, { silent: true });
      schedulePrefsSync();
      refreshAllLanguageUI();
    });
  });
}

// ============================================================
// INICIALIZACIÓN
// ============================================================
(async function init() {
  try {
    const [savedLang, savedHc, savedDark, savedShortcuts] = await Promise.all([
      loadKey('catan_lang', null),
      loadKey('catan_high_contrast', false),
      loadKey('catan_dark_mode', false),
      loadKey('catan_shortcuts_enabled', true)
    ]);
    setLang(savedLang || detectInitialLang());
    applyStaticTranslations();
    initLanguageSwitcher();
    initPwaSupport();
    initNativeAndroidHooks();
    applyHighContrast(!!savedHc, { persist: false, silent: true });
    applyDarkTheme(!!savedDark, { persist: false, silent: true });
    appState.shortcutsEnabled = savedShortcuts !== false;
    if (window.location.search.includes('debug')) { console.table(validateTemplates()); }
    if (window.location.search.includes('selftest')) { await runSelftest(); }
    await Promise.all([loadGeneratorPrefs(), loadRecentMaps()]);
    renderExpansionSeg();
    renderFamilySeg();
    renderPlayerCountSeg();
    renderFishermenSeg();
    renderPortPlacementSeg();
    renderCkModule();
    renderVariantsModule();
    setupInteractiveControls({ onHexClick: handleBoardHexClick });
    initBoardEditor({ onBoardEdited });
    initQrModal();
    initTabletopModal({
      onHighlightChange: renderDiceStrip,
      onRegisterNewGame: (playerIds) => registerMatchFromCurrentBoard({ onSwitchStatsSub: switchStatsSub, preselectedPlayerIds: playerIds }),
      onSavedToExistingGame: () => {
        updateBackupBadge();
        const activeSubBtn = typeof document !== 'undefined'
          ? document.querySelector('#statsSubnav button.active')
          : null;
        if (activeSubBtn && (activeSubBtn.dataset.sub === 'history' || activeSubBtn.dataset.sub === 'stats')) {
          switchStatsSub(activeSubBtn.dataset.sub);
        }
      }
    });
    initMapgenListeners({ onSwitchStatsSub: switchStatsSub });
    initStatsListeners();
    const initialHashSeed = getSeedFromUrlHash();
    if (initialHashSeed) {
      applySeedInput(initialHashSeed, { fromUrl: true });
    } else {
      doGenerate();
    }
    window.addEventListener('hashchange', () => {
      const nextHashSeed = getSeedFromUrlHash();
      if (nextHashSeed) applySeedInput(nextHashSeed, { fromUrl: true });
    });
    await loadAllData();
    const refreshActiveStatsSub = () => {
      const activeSubBtn = typeof document !== 'undefined'
        ? document.querySelector('#statsSubnav button.active')
        : null;
      if (activeSubBtn && activeSubBtn.dataset.sub) {
        if (activeSubBtn.dataset.sub === 'newgame') captureNewGameDraft();
        switchStatsSub(activeSubBtn.dataset.sub);
      }
      updateBackupBadge();
    };
    initCrossTabSync(refreshActiveStatsSub);
    await initCloudUi({
      onRefreshViews: refreshActiveStatsSub,
      onApplyPrefs: (prefs) => {
        if (!prefs || typeof prefs !== 'object') return;
        let langChanged = false;
        if ((prefs.lang === 'es' || prefs.lang === 'en') && prefs.lang !== appState.lang) {
          setLang(prefs.lang);
          saveKey('catan_lang', prefs.lang, { silent: true });
          langChanged = true;
        }
        if (typeof prefs.darkTheme === 'boolean' && prefs.darkTheme !== appState.darkTheme) {
          applyDarkTheme(prefs.darkTheme, { persist: true, silent: true });
        }
        if (typeof prefs.highContrast === 'boolean' && prefs.highContrast !== appState.highContrast) {
          applyHighContrast(prefs.highContrast, { persist: true, silent: true });
        }
        if (typeof prefs.shortcutsEnabled === 'boolean') {
          appState.shortcutsEnabled = prefs.shortcutsEnabled;
          saveKey('catan_shortcuts_enabled', prefs.shortcutsEnabled, { silent: true });
          syncShortcutsToggleUI();
        }
        applyTimerPrefsFromCloud(prefs);
        if (langChanged) refreshAllLanguageUI();
      }
    });
    const initialSub = appState.games.length > 0
      ? 'stats'
      : (appState.players.length > 0 ? 'newgame' : 'players');
    switchStatsSub(initialSub);
  } catch (err) {
    console.error('INIT ERROR:', err);
    if (typeof document !== 'undefined') {
      const msg = t('initErrorMsg');
      const statsBox = document.getElementById('statsBox');
      if (statsBox) {
        statsBox.innerHTML = '';
        const span = document.createElement('span');
        span.textContent = `⚠️ ${msg} (${err?.message || 'Error'}) `;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn btn-secondary';
        btn.style.marginLeft = '8px';
        btn.textContent = t('btnReloadNow');
        btn.addEventListener('click', () => window.location.reload());
        statsBox.appendChild(span);
        statsBox.appendChild(btn);
      }
      showToast(`⚠️ ${msg}`, 'error', 12000);
    }
  }
})();
