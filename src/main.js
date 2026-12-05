// ============================================================
// PUNTO DE ENTRADA Y AUTODIAGNÓSTICO
// ============================================================
import { BOARD_TEMPLATES } from './templates/index.js';
import { generateBoard, validateTemplates } from './engine/solver.js';
import { setupInteractiveControls } from './renderer/svg.js';
import { loadAllData } from './storage/persistence.js';
import { handleBoardHexClick, initBoardEditor } from './ui/boardEditor.js';
import {
  renderExpansionSeg,
  renderFamilySeg,
  renderPlayerCountSeg,
  renderFishermenSeg,
  renderPortPlacementSeg,
  renderCkModule,
  renderVariantsModule,
  loadGeneratorPrefs,
  loadRecentMaps,
  getSeedFromUrlHash,
  applySeedInput,
  doGenerate,
  onBoardEdited,
  initMapgenListeners
} from './ui/mapgen.js';
import { switchStatsSub, initStatsListeners } from './ui/stats.js';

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

// ============================================================
// INICIALIZACIÓN
// ============================================================
(async function init() {
  try {
    if (window.location.search.includes('debug')) { console.table(validateTemplates()); }
    if (window.location.search.includes('selftest')) { await runSelftest(); }
    await loadGeneratorPrefs();
    await loadRecentMaps();
    renderExpansionSeg();
    renderFamilySeg();
    renderPlayerCountSeg();
    renderFishermenSeg();
    renderPortPlacementSeg();
    renderCkModule();
    renderVariantsModule();
    setupInteractiveControls({ onHexClick: handleBoardHexClick });
    initBoardEditor({ onBoardEdited });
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
    switchStatsSub('players');
  } catch (err) {
    console.error('INIT ERROR:', err);
  }
})();
