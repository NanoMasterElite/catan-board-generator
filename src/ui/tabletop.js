// ============================================================
// ASISTENTE DE MESA (SORTEO SERPIENTE, DADOS, EVENTOS M&B Y CyC)
// ============================================================
import { appState } from '../state/appState.js';
import { shuffle, CATAN_PIECE_COLORS } from '../config/constants.js';
import { escapeHtml, sanitizeColor, showToast, saveKey, handleModalFocusTrap, setBodyModalScrollLock } from '../storage/persistence.js';
import { nativeHaptic } from '../storage/nativeBridge.js';
import { schedulePrefsSync } from '../storage/cloudSync.js';
import { applyBoardHighlights, renderCurrentBoard } from '../renderer/svg.js';
import { t, getLang, tExpansion, tTemplateLabel } from '../i18n/i18n.js';

const DICE_SESSION_LS_KEY = 'catan_dice_session';
const TIMER_PREFS_LS_KEY = 'catan_timer_prefs';
const TIMER_PRESETS_SEC = [60, 90, 120, 180];
const TIMER_WARN_SEC = 15;

// Distribución exacta de 36 cartas numéricas del mazo de Cartas de Evento (M&B 6.ª ed.) + Año Nuevo (5.ª desde el fondo)
const TB_EVENT_DECK_SPEC = [
  { num: 2,  es: 'Plaga',              en: 'Plague' },
  { num: 3,  es: 'Año de Abundancia',  en: 'Year of Plenty' },
  { num: 3,  es: 'Torneo',             en: 'Tournament' },
  { num: 4,  es: 'Buen Vecino',        en: 'Good Neighbors' },
  { num: 4,  es: 'Calma',              en: 'Calm Sea' },
  { num: 4,  es: 'Comercio',           en: 'Trade Advantage' },
  { num: 5,  es: 'Terremoto',          en: 'Earthquake' },
  { num: 5,  es: 'Calma',              en: 'Calm Sea' },
  { num: 5,  es: 'Año de Abundancia',  en: 'Year of Plenty' },
  { num: 5,  es: 'Torneo',             en: 'Tournament' },
  { num: 6,  es: 'Epidemia',           en: 'Epidemic' },
  { num: 6,  es: 'Calma',              en: 'Calm Sea' },
  { num: 6,  es: 'Buen Vecino',        en: 'Good Neighbors' },
  { num: 6,  es: 'Conflicto Comercial',en: 'Trade Conflict' },
  { num: 6,  es: 'Progreso',           en: 'Progress' },
  { num: 7,  es: 'Ataque del Ladrón',  en: 'Robber Attacks' },
  { num: 7,  es: 'Ataque del Ladrón',  en: 'Robber Attacks' },
  { num: 7,  es: 'Ataque del Ladrón',  en: 'Robber Attacks' },
  { num: 7,  es: 'Ladrón Huye',        en: 'Robber Flees' },
  { num: 7,  es: 'Ladrón Huye',        en: 'Robber Flees' },
  { num: 7,  es: 'Ladrón Huye',        en: 'Robber Flees' },
  { num: 8,  es: 'Epidemia',           en: 'Epidemic' },
  { num: 8,  es: 'Calma',              en: 'Calm Sea' },
  { num: 8,  es: 'Comercio',           en: 'Trade Advantage' },
  { num: 8,  es: 'Progreso',           en: 'Progress' },
  { num: 8,  es: 'Torneo',             en: 'Tournament' },
  { num: 9,  es: 'Buen Vecino',        en: 'Good Neighbors' },
  { num: 9,  es: 'Calma',              en: 'Calm Sea' },
  { num: 9,  es: 'Conflicto Comercial',en: 'Trade Conflict' },
  { num: 9,  es: 'Calma',              en: 'Calm Sea' },
  { num: 10, es: 'Año de Abundancia',  en: 'Year of Plenty' },
  { num: 10, es: 'Calma',              en: 'Calm Sea' },
  { num: 10, es: 'Progreso',           en: 'Progress' },
  { num: 11, es: 'Terremoto',          en: 'Earthquake' },
  { num: 11, es: 'Calma',              en: 'Calm Sea' },
  { num: 12, es: 'Torneo',             en: 'Tournament' }
];

// 6 caras del dado de eventos de Ciudades y Caballeros
const CK_EVENT_DIE_FACES = [
  { id: 'barbarian', icon: '⛵', color: '#1F2937', es: 'Barco Bárbaro', en: 'Barbarian Ship' },
  { id: 'barbarian', icon: '⛵', color: '#1F2937', es: 'Barco Bárbaro', en: 'Barbarian Ship' },
  { id: 'barbarian', icon: '⛵', color: '#1F2937', es: 'Barco Bárbaro', en: 'Barbarian Ship' },
  { id: 'trade',     icon: '🟡', color: '#C69214', es: 'Comercio',      en: 'Trade' },
  { id: 'science',   icon: '🟢', color: '#2F7D3E', es: 'Ciencia',       en: 'Science' },
  { id: 'politics',  icon: '🔵', color: '#2563EB', es: 'Política',      en: 'Politics' }
];
const CK_FACE_BY_ID = {
  barbarian: CK_EVENT_DIE_FACES[0],
  trade: CK_EVENT_DIE_FACES[3],
  science: CK_EVENT_DIE_FACES[4],
  politics: CK_EVENT_DIE_FACES[5]
};

// Pesos teóricos de 2d6 (sobre 36)
const TWO_D6_WEIGHTS = { 2: 1, 3: 2, 4: 3, 5: 4, 6: 5, 7: 6, 8: 5, 9: 4, 10: 3, 11: 2, 12: 1 };

function emptyDiceCounts() {
  return { 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0, 10: 0, 11: 0, 12: 0 };
}

function emptyCkEvents() {
  return { barbarian: 0, trade: 0, science: 0, politics: 0 };
}

const tabletopState = {
  activeTab: 'turn',        // 'turn' | 'dice' | 'timer'
  selectedPlayerIds: [],
  customNamesText: '',
  lastOrder: null,          // { round1: [{ name, color }], round2: [...] }
  diceMode: 'dice',         // 'dice' | 'events' | 'manual'
  manualCkFaceId: '',       // '' | 'barbarian' | 'trade' | 'science' | 'politics'
  highlightBoard: true,
  counts: emptyDiceCounts(),
  ckEvents: emptyCkEvents(),
  totalRolls: 0,
  history: [],              // hasta 120 lanzamientos para soportar deshacer completo
  lastRoll: null,
  eventDeck: [],
  barbarianPos: 0,          // 0..7 en pista bárbara CyC
  // Temporizador opcional por turno (V6.6)
  timerDurationSec: 90,
  timerRemainingMs: 90000,
  timerRunning: false,
  timerEndAt: null,
  timerSound: true,
  timerWarned15: false,
  timerExpired: false,
  timerPlayerIdx: 0,
  timerTurnCount: 1
};

let _ttPrevFocus = null;
let _onHighlightChange = null;
let _onRegisterNewGame = null;
let _onSavedToExistingGame = null;
let _ttTimerInterval = null;
let _ttHiddenTimeout = null;
let _ttAudioCtx = null;
let _ngTimerPlayersFn = null;

function getActiveTimerRoster() {
  if (tabletopState.lastOrder?.round1?.length > 0) return tabletopState.lastOrder.round1;
  if (typeof _ngTimerPlayersFn === 'function') {
    const list = _ngTimerPlayersFn() || [];
    if (list.length > 0) return list;
  }
  return [];
}

function persistTimerPrefs({ notifyCloud = true } = {}) {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(TIMER_PREFS_LS_KEY, JSON.stringify({
      durationSec: tabletopState.timerDurationSec,
      sound: tabletopState.timerSound
    }));
  } catch (_) {}
  if (notifyCloud) schedulePrefsSync();
}

export function applyTimerPrefsFromCloud(prefs) {
  if (!prefs || typeof prefs !== 'object') return;
  let changed = false;
  const dur = parseInt(prefs.timerDurationSec, 10);
  if (Number.isFinite(dur) && dur >= 15 && dur <= 600 && dur !== tabletopState.timerDurationSec) {
    tabletopState.timerDurationSec = dur;
    if (!tabletopState.timerRunning) tabletopState.timerRemainingMs = dur * 1000;
    changed = true;
  }
  if (typeof prefs.timerSound === 'boolean' && prefs.timerSound !== tabletopState.timerSound) {
    tabletopState.timerSound = prefs.timerSound;
    changed = true;
  }
  if (changed) {
    persistTimerPrefs({ notifyCloud: false });
    updateTimerDisplayDom();
  }
}

function restoreTimerPrefs() {
  try {
    if (typeof localStorage === 'undefined') return;
    const raw = localStorage.getItem(TIMER_PREFS_LS_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return;
    const dur = parseInt(parsed.durationSec, 10);
    if (Number.isFinite(dur) && dur >= 15 && dur <= 600) {
      tabletopState.timerDurationSec = dur;
      tabletopState.timerRemainingMs = dur * 1000;
    }
    if (typeof parsed.sound === 'boolean') {
      tabletopState.timerSound = parsed.sound;
    }
  } catch (_) {}
}

function triggerHaptic(pattern) {
  if (!tabletopState.timerSound) return;
  nativeHaptic(pattern);
}

function playTimerChime(kind = 'warn') {
  if (!tabletopState.timerSound) return;
  triggerHaptic(kind === 'done' ? [180, 90, 220] : 120);
  if (typeof window === 'undefined') return;
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) return;
  try {
    if (!_ttAudioCtx) _ttAudioCtx = new AudioCtor();
    if (_ttAudioCtx.state === 'suspended' && typeof _ttAudioCtx.resume === 'function') {
      _ttAudioCtx.resume().catch(() => {});
    }
    const now = _ttAudioCtx.currentTime;
    const notes = kind === 'done'
      ? [{ f: 523.25, t: 0, d: 0.16 }, { f: 392.0, t: 0.18, d: 0.28 }]
      : [{ f: 659.25, t: 0, d: 0.11 }];
    notes.forEach(({ f, t: off, d }) => {
      const osc = _ttAudioCtx.createOscillator();
      const gain = _ttAudioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + off);
      gain.gain.setValueAtTime(0.001, now + off);
      gain.gain.exponentialRampToValueAtTime(0.11, now + off + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + off + d);
      osc.connect(gain);
      gain.connect(_ttAudioCtx.destination);
      osc.start(now + off);
      osc.stop(now + off + d + 0.02);
    });
  } catch (_) {}
}

export function formatTimerClock(ms) {
  const totalSec = Math.max(0, Math.ceil((Number(ms) || 0) / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function stopTimerInterval() {
  if (_ttTimerInterval !== null) {
    clearInterval(_ttTimerInterval);
    _ttTimerInterval = null;
  }
  if (_ttHiddenTimeout !== null) {
    clearTimeout(_ttHiddenTimeout);
    _ttHiddenTimeout = null;
  }
}

function scheduleTimerTickLoop() {
  stopTimerInterval();
  if (!tabletopState.timerRunning || !tabletopState.timerEndAt) return;
  const isHidden = typeof document !== 'undefined' && document.hidden === true;
  if (isHidden) {
    // En segundo plano: 0 % CPU en repintado; solo 1 despertador exacto para aviso 15s o fin
    const rem = Math.max(0, tabletopState.timerEndAt - Date.now());
    const warnMs = Math.min(TIMER_WARN_SEC, Math.floor(tabletopState.timerDurationSec / 2)) * 1000;
    const waitMs = (!tabletopState.timerWarned15 && rem > warnMs) ? Math.max(50, rem - warnMs) : Math.max(50, rem);
    if (typeof setTimeout === 'function') {
      _ttHiddenTimeout = setTimeout(() => {
        tickTabletopTimer(Date.now());
        if (tabletopState.timerRunning) scheduleTimerTickLoop();
      }, waitMs);
    }
    return;
  }
  if (typeof setInterval === 'function') {
    _ttTimerInterval = setInterval(() => tickTabletopTimer(Date.now()), 200);
  }
}

let _lastTimerPlayerSig = '';

function updateTimerDisplayDom() {
  if (typeof document === 'undefined') return;
  const ttOverlay = document.getElementById('tabletopModalOverlay');
  const ttOpen = !!(ttOverlay && ttOverlay.style.display && ttOverlay.style.display !== 'none');
  const ngSub = document.getElementById('sub-newgame');
  const ngOpen = !!(ngSub && ngSub.style.display !== 'none');
  const clockStr = formatTimerClock(tabletopState.timerRemainingMs);
  const totalMs = Math.max(1000, tabletopState.timerDurationSec * 1000);
  const pct = Math.max(0, Math.min(1, tabletopState.timerRemainingMs / totalMs));
  const remSec = Math.ceil(tabletopState.timerRemainingMs / 1000);
  const isExpired = tabletopState.timerExpired || tabletopState.timerRemainingMs <= 0;
  const isWarn = !isExpired && remSec > 0 && remSec <= Math.min(TIMER_WARN_SEC, Math.floor(tabletopState.timerDurationSec / 2));
  if (!ttOpen && !ngOpen && !isExpired) return;
  const statusStr = isExpired
    ? t('ttTimerTimeUp')
    : (isWarn ? t('ttTimerWarningSoon') : (tabletopState.timerRunning ? t('ttTimerRunning') : t('ttTimerReady')));
  const toggleStr = tabletopState.timerRunning ? t('ttTimerPause') : t('ttTimerStart');

  const tabBtn = ttOpen ? document.querySelector('#tabletopTabs button[data-tt-tab="timer"]') : null;
  if (tabBtn) {
    tabBtn.textContent = tabletopState.timerRunning
      ? `${t('ttTabTimer')} · ${clockStr}`
      : (isExpired ? `${t('ttTabTimer')} · 00:00` : t('ttTabTimer'));
  }

  document.querySelectorAll('[data-timer-readout]').forEach(el => { el.textContent = clockStr; });
  document.querySelectorAll('[data-timer-fill]').forEach(el => { el.style.transform = `scaleX(${pct.toFixed(4)})`; });
  document.querySelectorAll('[data-timer-stage]').forEach(el => {
    el.classList.toggle('is-warn', isWarn);
    el.classList.toggle('is-expired', isExpired);
    el.classList.toggle('is-running', tabletopState.timerRunning && !isExpired);
  });
  document.querySelectorAll('[data-timer-status]').forEach(el => { el.textContent = statusStr; });
  document.querySelectorAll('[data-timer-toggle]').forEach(el => { el.textContent = toggleStr; });
  document.querySelectorAll('[data-timer-preset]').forEach(btn => {
    btn.classList.toggle('active', parseInt(btn.dataset.timerPreset, 10) === tabletopState.timerDurationSec);
  });

  const roster = getActiveTimerRoster();
  if (roster.length > 0 && tabletopState.timerPlayerIdx >= roster.length) {
    tabletopState.timerPlayerIdx = 0;
  }
  const activePlayer = roster.length > 0 ? roster[tabletopState.timerPlayerIdx] : null;
  const nextPlayer = roster.length > 1 ? roster[(tabletopState.timerPlayerIdx + 1) % roster.length] : null;

  const ngSummaryMeta = document.getElementById('ngTimerSummaryMeta');
  if (ngSummaryMeta) {
    const parts = [];
    if (tabletopState.timerRunning || isExpired || tabletopState.timerRemainingMs !== tabletopState.timerDurationSec * 1000) {
      parts.push(clockStr);
    }
    if (activePlayer) parts.push(activePlayer.name);
    ngSummaryMeta.textContent = parts.join(' · ');
  }
  const ngPlayerSlot = document.getElementById('ngTimerPlayerSlot');
  if (ngPlayerSlot) {
    const sig = activePlayer
      ? `${tabletopState.timerTurnCount}|${activePlayer.name}|${activePlayer.color}|${nextPlayer ? nextPlayer.name : ''}`
      : 'empty';
    if (sig !== _lastTimerPlayerSig || !ngPlayerSlot.firstChild) {
      _lastTimerPlayerSig = sig;
      if (activePlayer) {
        ngPlayerSlot.innerHTML = `<span class="tt-timer-turn-badge">${escapeHtml(t('ttTimerTurnNum', { n: tabletopState.timerTurnCount }))}</span>`
          + `<span class="color-dot" style="background:${sanitizeColor(activePlayer.color)}"></span>`
          + `<strong>${escapeHtml(activePlayer.name)}</strong>`
          + (nextPlayer ? `<span class="tt-timer-next-hint">→ ${escapeHtml(nextPlayer.name)}</span>` : '');
      } else {
        ngPlayerSlot.innerHTML = `<span class="tt-timer-next-hint">${escapeHtml(t('ngTimerSelectPlayersHint'))}</span>`;
      }
    }
  }
}

export function setTabletopTimerDuration(seconds) {
  const clamped = Math.max(15, Math.min(600, Math.round(Number(seconds) || 90)));
  stopTimerInterval();
  tabletopState.timerDurationSec = clamped;
  tabletopState.timerRemainingMs = clamped * 1000;
  tabletopState.timerRunning = false;
  tabletopState.timerEndAt = null;
  tabletopState.timerWarned15 = false;
  tabletopState.timerExpired = false;
  persistTimerPrefs();
  updateTimerDisplayDom();
  return clamped;
}

export function tickTabletopTimer(nowMs = Date.now()) {
  if (!tabletopState.timerRunning || !tabletopState.timerEndAt) return tabletopState.timerRemainingMs;
  const rem = Math.max(0, tabletopState.timerEndAt - nowMs);
  tabletopState.timerRemainingMs = rem;
  const warnThresholdSec = Math.min(TIMER_WARN_SEC, Math.floor(tabletopState.timerDurationSec / 2));
  if (rem > 0 && Math.ceil(rem / 1000) <= warnThresholdSec && !tabletopState.timerWarned15) {
    tabletopState.timerWarned15 = true;
    playTimerChime('warn');
  }
  if (rem <= 0) {
    stopTimerInterval();
    tabletopState.timerRunning = false;
    tabletopState.timerEndAt = null;
    if (!tabletopState.timerExpired) {
      tabletopState.timerExpired = true;
      playTimerChime('done');
    }
  }
  updateTimerDisplayDom();
  return rem;
}

export function startTabletopTimer(nowMs = Date.now()) {
  if (tabletopState.timerRemainingMs <= 0 || tabletopState.timerExpired) {
    tabletopState.timerRemainingMs = tabletopState.timerDurationSec * 1000;
    tabletopState.timerWarned15 = false;
    tabletopState.timerExpired = false;
  }
  tabletopState.timerRunning = true;
  tabletopState.timerEndAt = nowMs + tabletopState.timerRemainingMs;
  scheduleTimerTickLoop();
  updateTimerDisplayDom();
  return true;
}

export function pauseTabletopTimer(nowMs = Date.now()) {
  if (tabletopState.timerRunning && tabletopState.timerEndAt) {
    tabletopState.timerRemainingMs = Math.max(0, tabletopState.timerEndAt - nowMs);
  }
  stopTimerInterval();
  tabletopState.timerRunning = false;
  tabletopState.timerEndAt = null;
  updateTimerDisplayDom();
  return tabletopState.timerRemainingMs;
}

export function toggleTabletopTimer(nowMs = Date.now()) {
  if (tabletopState.timerRunning) {
    pauseTabletopTimer(nowMs);
    return false;
  }
  return startTabletopTimer(nowMs);
}

export function resetTabletopTimer() {
  stopTimerInterval();
  tabletopState.timerRunning = false;
  tabletopState.timerEndAt = null;
  tabletopState.timerRemainingMs = tabletopState.timerDurationSec * 1000;
  tabletopState.timerWarned15 = false;
  tabletopState.timerExpired = false;
  updateTimerDisplayDom();
  return tabletopState.timerRemainingMs;
}

export function extendTabletopTimer(extraSeconds = 30, nowMs = Date.now()) {
  const addMs = Math.max(5, Math.round(Number(extraSeconds) || 30)) * 1000;
  if (tabletopState.timerRunning && tabletopState.timerEndAt) {
    tabletopState.timerRemainingMs = Math.max(0, tabletopState.timerEndAt - nowMs) + addMs;
    tabletopState.timerEndAt = nowMs + tabletopState.timerRemainingMs;
  } else {
    tabletopState.timerRemainingMs = Math.max(0, tabletopState.timerRemainingMs) + addMs;
  }
  tabletopState.timerExpired = false;
  if (Math.ceil(tabletopState.timerRemainingMs / 1000) > TIMER_WARN_SEC) {
    tabletopState.timerWarned15 = false;
  }
  updateTimerDisplayDom();
  return tabletopState.timerRemainingMs;
}

export function nextTabletopTurn(nowMs = Date.now()) {
  const wasRunning = tabletopState.timerRunning;
  const order = getActiveTimerRoster();
  if (order.length > 0) {
    tabletopState.timerPlayerIdx = (tabletopState.timerPlayerIdx + 1) % order.length;
  } else {
    tabletopState.timerPlayerIdx = 0;
  }
  tabletopState.timerTurnCount = (tabletopState.timerTurnCount || 1) + 1;
  resetTabletopTimer();
  if (wasRunning) startTabletopTimer(nowMs);
  return {
    playerIdx: tabletopState.timerPlayerIdx,
    turnCount: tabletopState.timerTurnCount,
    player: order[tabletopState.timerPlayerIdx] || null
  };
}

/** Monta un temporizador compacto en Registrar Partida sincronizado 1:1 con 🎲 Mesa. */
export function mountTurnTimerWidget(hostEl, { getFallbackPlayers = null } = {}) {
  _ngTimerPlayersFn = typeof getFallbackPlayers === 'function' ? getFallbackPlayers : null;
  if (!hostEl) return null;

  const presetBtnsHtml = TIMER_PRESETS_SEC.map(sec =>
    `<button type="button" data-timer-preset="${sec}" class="${tabletopState.timerDurationSec === sec ? 'active' : ''}">${sec}s</button>`
  ).join('');

  hostEl.innerHTML = `
    <div class="ng-timer-wrap" data-timer-stage>
      <div class="ng-timer-top">
        <div class="ng-timer-player" id="ngTimerPlayerSlot"></div>
        <div class="ng-timer-clock-group">
          <span class="ng-timer-clock" id="ngTimerReadout" data-timer-readout role="timer" aria-live="off">${formatTimerClock(tabletopState.timerRemainingMs)}</span>
          <span class="ng-timer-status" data-timer-status aria-live="polite"></span>
        </div>
      </div>
      <div class="tt-timer-bar" aria-hidden="true">
        <div class="tt-timer-bar-fill" data-timer-fill style="width:100%"></div>
      </div>
      <div class="ng-timer-actions">
        <button type="button" class="btn btn-primary btn-sm" id="btnNgTimerToggle" data-timer-toggle>${escapeHtml(tabletopState.timerRunning ? t('ttTimerPause') : t('ttTimerStart'))}</button>
        <button type="button" class="btn btn-secondary btn-sm" id="btnNgTimerNext">${escapeHtml(t('ttTimerNextTurn'))}</button>
        <button type="button" class="btn btn-secondary btn-sm" id="btnNgTimerExtend">+30 s</button>
        <button type="button" class="btn btn-secondary btn-sm" id="btnNgTimerReset" title="${escapeHtml(t('ttTimerReset'))}">↺</button>
        <div class="seg seg-compact ng-timer-presets" role="group" aria-label="${escapeHtml(t('ttTimerDurationLabel'))}">
          ${presetBtnsHtml}
        </div>
        <label class="ng-timer-sound-toggle" title="${escapeHtml(t('ttTimerSoundOpt'))}">
          <input type="checkbox" id="ngTimerSoundCb" ${tabletopState.timerSound ? 'checked' : ''}>
          <span>🔔</span>
        </label>
      </div>
    </div>`;

  document.getElementById('btnNgTimerToggle')?.addEventListener('click', () => {
    toggleTabletopTimer(Date.now());
  });
  document.getElementById('btnNgTimerNext')?.addEventListener('click', () => {
    nextTabletopTurn(Date.now());
  });
  document.getElementById('btnNgTimerExtend')?.addEventListener('click', () => {
    extendTabletopTimer(30, Date.now());
  });
  document.getElementById('btnNgTimerReset')?.addEventListener('click', () => {
    resetTabletopTimer();
  });
  hostEl.querySelectorAll('button[data-timer-preset]').forEach(btn => {
    btn.addEventListener('click', () => {
      setTabletopTimerDuration(parseInt(btn.dataset.timerPreset, 10));
    });
  });
  document.getElementById('ngTimerSoundCb')?.addEventListener('change', (ev) => {
    tabletopState.timerSound = !!ev.target.checked;
    persistTimerPrefs();
  });

  updateTimerDisplayDom();
  return {
    refreshRoster: () => updateTimerDisplayDom()
  };
}

export function getTabletopTimerSnapshot() {
  return {
    durationSec: tabletopState.timerDurationSec,
    remainingMs: tabletopState.timerRemainingMs,
    running: tabletopState.timerRunning,
    sound: tabletopState.timerSound,
    playerIdx: tabletopState.timerPlayerIdx,
    turnCount: tabletopState.timerTurnCount,
    warned15: tabletopState.timerWarned15,
    expired: tabletopState.timerExpired
  };
}

function persistDiceSession() {
  try {
    if (typeof localStorage === 'undefined') return;
    if (tabletopState.totalRolls <= 0) {
      localStorage.removeItem(DICE_SESSION_LS_KEY);
      return;
    }
    localStorage.setItem(DICE_SESSION_LS_KEY, JSON.stringify({
      v: 1,
      diceMode: tabletopState.diceMode,
      counts: tabletopState.counts,
      ckEvents: tabletopState.ckEvents,
      totalRolls: tabletopState.totalRolls,
      history: tabletopState.history.slice(0, 60),
      lastRoll: tabletopState.lastRoll,
      barbarianPos: tabletopState.barbarianPos
    }));
  } catch (_) {}
}

function restoreDiceSession() {
  try {
    if (typeof localStorage === 'undefined') return;
    const raw = localStorage.getItem(DICE_SESSION_LS_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !(parsed.totalRolls > 0)) return;
    if (['dice', 'events', 'manual'].includes(parsed.diceMode)) {
      tabletopState.diceMode = parsed.diceMode;
    }
    const counts = emptyDiceCounts();
    let total = 0;
    for (let n = 2; n <= 12; n++) {
      const v = Math.max(0, parseInt(parsed.counts?.[n], 10) || 0);
      counts[n] = v;
      total += v;
    }
    tabletopState.counts = counts;
    tabletopState.totalRolls = total;
    const ck = emptyCkEvents();
    Object.keys(ck).forEach(k => {
      ck[k] = Math.max(0, parseInt(parsed.ckEvents?.[k], 10) || 0);
    });
    tabletopState.ckEvents = ck;
    tabletopState.history = Array.isArray(parsed.history) ? parsed.history.slice(0, 60) : [];
    tabletopState.lastRoll = parsed.lastRoll || tabletopState.history[0] || null;
    tabletopState.barbarianPos = Math.max(0, Math.min(6, parseInt(parsed.barbarianPos, 10) || 0));
  } catch (_) {}
}

export function buildShuffledEventDeck(rng = Math.random) {
  const cards = shuffle(TB_EVENT_DECK_SPEC.map(c => ({ ...c, isNewYear: false })), rng);
  // Regla oficial M&B: colocar Año Nuevo con 5 cartas debajo (posición length - 5)
  const insertAt = Math.max(0, cards.length - 5);
  cards.splice(insertAt, 0, { num: 0, isNewYear: true, es: 'Año Nuevo (Barajar mazo)', en: 'New Year (Reshuffle deck)' });
  return cards;
}

export function drawSnakeTurnOrder(participants, rng = Math.random) {
  const clean = (participants || []).filter(p => p && p.name && String(p.name).trim());
  const round1 = shuffle(clean, rng);
  const round2 = [...round1].reverse();
  return { round1, round2 };
}

export function setManualTurnOrder(participants) {
  const clean = (participants || []).filter(p => p && p.name && String(p.name).trim()).map(p => ({ ...p }));
  const round1 = clean;
  const round2 = [...round1].reverse();
  return { round1, round2 };
}

export function moveTurnOrderPlayer(order, index, delta) {
  if (!order || !Array.isArray(order.round1)) return order;
  const target = index + delta;
  if (index < 0 || index >= order.round1.length || target < 0 || target >= order.round1.length) return order;
  const nextR1 = [...order.round1];
  const tmp = nextR1[index];
  nextR1[index] = nextR1[target];
  nextR1[target] = tmp;
  return { round1: nextR1, round2: [...nextR1].reverse() };
}

function pushRollRecord(record) {
  if (record.total >= 2 && record.total <= 12) {
    tabletopState.counts[record.total] = (tabletopState.counts[record.total] || 0) + 1;
    tabletopState.totalRolls++;
  }
  if (record.ckFace && record.ckFace.id && record.ckFace.id in tabletopState.ckEvents) {
    tabletopState.ckEvents[record.ckFace.id]++;
  }
  tabletopState.lastRoll = record;
  tabletopState.history.unshift(record);
  if (tabletopState.history.length > 120) tabletopState.history.length = 120;
  persistDiceSession();
  return record;
}

export function rollTabletopTurn({ mode = 'dice', includeCkDie = false, rng = Math.random } = {}) {
  let d1 = 0, d2 = 0, total = 0, eventCard = null, reshuffled = false;
  if (mode === 'events') {
    if (!tabletopState.eventDeck || tabletopState.eventDeck.length === 0) {
      tabletopState.eventDeck = buildShuffledEventDeck(rng);
    }
    let drawn = tabletopState.eventDeck.shift();
    if (drawn && drawn.isNewYear) {
      reshuffled = true;
      tabletopState.eventDeck = buildShuffledEventDeck(rng);
      drawn = tabletopState.eventDeck.shift();
    }
    eventCard = drawn;
    total = drawn ? drawn.num : 7;
  } else {
    d1 = Math.floor(rng() * 6) + 1;
    d2 = Math.floor(rng() * 6) + 1;
    total = d1 + d2;
  }

  const prevBarbarianPos = tabletopState.barbarianPos || 0;
  let ckFace = null;
  let barbarianRaid = false;
  if (includeCkDie) {
    ckFace = CK_EVENT_DIE_FACES[Math.floor(rng() * 6)];
    if (ckFace.id === 'barbarian') {
      tabletopState.barbarianPos = prevBarbarianPos + 1;
      if (tabletopState.barbarianPos >= 7) {
        barbarianRaid = true;
        tabletopState.barbarianPos = 0;
      }
    }
  }

  return pushRollRecord({
    mode,
    d1,
    d2,
    total,
    eventCard,
    reshuffled,
    ckFace,
    barbarianRaid,
    prevBarbarianPos,
    barbarianPos: tabletopState.barbarianPos
  });
}

export function recordManualRoll(num, ckFaceId = null) {
  const total = parseInt(num, 10);
  if (!Number.isFinite(total) || total < 2 || total > 12) return null;
  const prevBarbarianPos = tabletopState.barbarianPos || 0;
  const ckFace = ckFaceId && CK_FACE_BY_ID[ckFaceId] ? CK_FACE_BY_ID[ckFaceId] : null;
  let barbarianRaid = false;
  if (ckFace && ckFace.id === 'barbarian') {
    tabletopState.barbarianPos = prevBarbarianPos + 1;
    if (tabletopState.barbarianPos >= 7) {
      barbarianRaid = true;
      tabletopState.barbarianPos = 0;
    }
  }
  return pushRollRecord({
    mode: 'manual',
    d1: 0,
    d2: 0,
    total,
    eventCard: null,
    reshuffled: false,
    ckFace,
    barbarianRaid,
    prevBarbarianPos,
    barbarianPos: tabletopState.barbarianPos
  });
}

export function undoLastTabletopRoll() {
  if (!tabletopState.history.length) return null;
  const removed = tabletopState.history.shift();
  if (removed.total >= 2 && removed.total <= 12 && tabletopState.counts[removed.total] > 0) {
    tabletopState.counts[removed.total]--;
    tabletopState.totalRolls = Math.max(0, tabletopState.totalRolls - 1);
  }
  if (removed.ckFace && removed.ckFace.id && tabletopState.ckEvents[removed.ckFace.id] > 0) {
    tabletopState.ckEvents[removed.ckFace.id]--;
  }
  if (typeof removed.prevBarbarianPos === 'number') {
    tabletopState.barbarianPos = removed.prevBarbarianPos;
  }
  if (removed.mode === 'events' && removed.eventCard && !removed.reshuffled) {
    tabletopState.eventDeck.unshift(removed.eventCard);
  }
  tabletopState.lastRoll = tabletopState.history[0] || null;
  persistDiceSession();
  return removed;
}

export function getTabletopDiceSessionSnapshot() {
  if (tabletopState.totalRolls <= 0) return null;
  const counts = {};
  for (let n = 2; n <= 12; n++) counts[n] = tabletopState.counts[n] || 0;
  const hasCk = Object.values(tabletopState.ckEvents).some(v => v > 0);
  return {
    mode: tabletopState.diceMode,
    total: tabletopState.totalRolls,
    counts,
    ...(hasCk ? { ckEvents: { ...tabletopState.ckEvents } } : {})
  };
}

export function getTabletopSelectedPlayerIds() {
  const valid = new Set((appState.players || []).map(p => p.id));
  return (tabletopState.selectedPlayerIds || []).filter(id => valid.has(id));
}

export async function saveDiceSessionToExistingGame(gameId) {
  const snap = getTabletopDiceSessionSnapshot();
  if (!snap || !gameId) return false;
  const idx = (appState.games || []).findIndex(g => g.id === gameId);
  if (idx === -1) return false;
  const nextGames = appState.games.slice();
  nextGames[idx] = { ...nextGames[idx], diceLog: snap };
  const ok = await saveKey('catan_games', nextGames);
  if (!ok) return false;
  appState.games = nextGames;
  resetTabletopDiceSession();
  if (_onSavedToExistingGame) _onSavedToExistingGame(nextGames[idx]);
  return true;
}

export function mountDiceEditorWidget(containerEl, { initialCounts = null, onChange = null } = {}) {
  if (!containerEl) return null;
  const counts = emptyDiceCounts();
  if (initialCounts && typeof initialCounts === 'object') {
    for (let n = 2; n <= 12; n++) counts[n] = Math.max(0, parseInt(initialCounts[n], 10) || 0);
  }
  const undoStack = [];
  let editMode = 'keypad'; // 'keypad' | 'inputs'

  const getTotal = () => {
    let sum = 0;
    for (let n = 2; n <= 12; n++) sum += (counts[n] || 0);
    return sum;
  };
  const notify = () => {
    if (onChange) onChange({ ...counts }, getTotal());
  };

  const render = () => {
    const total = getTotal();
    const bodyHtml = editMode === 'keypad'
      ? `<div class="tt-manual-keypad">${[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(n => {
          const cls = n === 7 ? ' is-seven' : ((n === 6 || n === 8) ? ' is-red' : '');
          const dots = '•'.repeat(TWO_D6_WEIGHTS[n]);
          const cnt = counts[n] || 0;
          return `<button type="button" class="tt-key-btn${cls}" data-wd-num="${n}">
            ${cnt > 0 ? `<span class="tt-key-count">${cnt}</span>` : ''}
            <b>${n}</b><span class="tt-key-pips">${dots}</span>
          </button>`;
        }).join('')}</div>`
      : `<div class="ng-dice-grid">${[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(n => {
          const cls = (n === 6 || n === 8) ? ' is-red' : (n === 7 ? ' is-seven' : '');
          return `<label class="ng-dice-cell${cls}"><span>${n}</span><input type="number" min="0" max="999" value="${counts[n] || 0}" data-wd-input="${n}" aria-label="${escapeHtml(t('ngDiceNumAria', { n }))}"></label>`;
        }).join('')}</div>`;

    containerEl.innerHTML = `
      <div class="tt-widget-head">
        <div class="seg seg-compact" role="group">
          <button type="button" data-wd-mode="keypad" class="${editMode === 'keypad' ? 'active' : ''}">${escapeHtml(t('wdModeKeypad'))}</button>
          <button type="button" data-wd-mode="inputs" class="${editMode === 'inputs' ? 'active' : ''}">${escapeHtml(t('wdModeInputs'))}</button>
        </div>
        <div class="tt-widget-actions">
          <span class="ng-dice-total">${escapeHtml(t('ngDiceTotalLabel', { n: total }))}</span>
          ${editMode === 'keypad' ? `<button type="button" class="edit-banner-cancel" data-wd-undo="1" ${undoStack.length === 0 ? 'disabled' : ''} title="${escapeHtml(t('ttUndoRollBtn'))}">↶</button>` : ''}
          <button type="button" class="edit-banner-cancel" data-wd-clear="1">${escapeHtml(t('ngDiceClear'))}</button>
        </div>
      </div>
      ${bodyHtml}
      <div class="tt-dist-card mt-6">
        <div class="tt-dist-head">
          <span>${escapeHtml(t('ttDistTitle'))}</span>
          <span class="tt-dist-legend">${escapeHtml(t('ttDistLegend'))}</span>
        </div>
        <div class="tt-dist-svg-slot">${buildDiceDistSvg(counts, total)}</div>
      </div>`;

    containerEl.querySelectorAll('button[data-wd-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        editMode = btn.dataset.wdMode;
        render();
      });
    });
    containerEl.querySelectorAll('button[data-wd-num]').forEach(btn => {
      btn.addEventListener('click', () => {
        const n = parseInt(btn.dataset.wdNum, 10);
        counts[n] = (counts[n] || 0) + 1;
        undoStack.push(n);
        render();
        notify();
      });
    });
    containerEl.querySelectorAll('input[data-wd-input]').forEach(inp => {
      inp.addEventListener('input', () => {
        const n = parseInt(inp.dataset.wdInput, 10);
        counts[n] = Math.max(0, parseInt(inp.value, 10) || 0);
        const tot = getTotal();
        const totEl = containerEl.querySelector('.ng-dice-total');
        if (totEl) totEl.textContent = t('ngDiceTotalLabel', { n: tot });
        const slot = containerEl.querySelector('.tt-dist-svg-slot');
        if (slot) slot.innerHTML = buildDiceDistSvg(counts, tot);
        notify();
      });
    });
    containerEl.querySelector('[data-wd-undo]')?.addEventListener('click', () => {
      if (!undoStack.length) return;
      const n = undoStack.pop();
      if (counts[n] > 0) counts[n]--;
      render();
      notify();
    });
    containerEl.querySelector('[data-wd-clear]')?.addEventListener('click', () => {
      for (let n = 2; n <= 12; n++) counts[n] = 0;
      undoStack.length = 0;
      render();
      notify();
    });
  };

  render();
  return {
    getCounts: () => ({ ...counts }),
    getTotal,
    setCounts: (next) => {
      for (let n = 2; n <= 12; n++) counts[n] = Math.max(0, parseInt(next?.[n], 10) || 0);
      undoStack.length = 0;
      render();
      notify();
    }
  };
}

export function resetTabletopDiceSession() {
  tabletopState.counts = emptyDiceCounts();
  tabletopState.ckEvents = emptyCkEvents();
  tabletopState.totalRolls = 0;
  tabletopState.history = [];
  tabletopState.lastRoll = null;
  tabletopState.eventDeck = [];
  tabletopState.barbarianPos = 0;
  tabletopState.manualCkFaceId = '';
  persistDiceSession();
}

export function buildDiceDistSvg(counts, totalRolls) {
  const nums = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const w = 440, h = 112;
  const padL = 22, padR = 10, padT = 14, padB = 20;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const slotW = plotW / nums.length;
  const barW = slotW * 0.62;

  const expectedVals = nums.map(n => totalRolls > 0 ? (totalRolls * TWO_D6_WEIGHTS[n]) / 36 : 0);
  const actualVals = nums.map(n => (counts && counts[n]) || 0);
  const maxY = Math.max(3, ...actualVals, ...expectedVals.map(v => Math.ceil(v)));

  let bars = '';
  const linePts = [];
  nums.forEach((n, idx) => {
    const cx = padL + idx * slotW + slotW / 2;
    const act = actualVals[idx];
    const exp = expectedVals[idx];
    const bh = maxY > 0 ? (act / maxY) * plotH : 0;
    const by = padT + plotH - bh;
    const fill = n === 7 ? '#6E6875' : ((n === 6 || n === 8) ? '#B33A3A' : '#2E5C8A');
    bars += `<rect x="${(cx - barW / 2).toFixed(1)}" y="${by.toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" rx="3" fill="${fill}" opacity="0.88"/>`;
    if (act > 0) {
      bars += `<text x="${cx.toFixed(1)}" y="${Math.max(10, by - 3).toFixed(1)}" text-anchor="middle" font-size="9" font-weight="700" fill="var(--ink)">${act}</text>`;
    }
    bars += `<text x="${cx.toFixed(1)}" y="${h - 5}" text-anchor="middle" font-size="9.5" font-weight="${(n === 6 || n === 8) ? '800' : '600'}" fill="${(n === 6 || n === 8) ? 'var(--red-ink)' : 'var(--ink-soft)'}">${n}</text>`;
    const ey = padT + plotH - (maxY > 0 ? (exp / maxY) * plotH : 0);
    linePts.push(`${cx.toFixed(1)},${ey.toFixed(1)}`);
  });

  const expectedLine = totalRolls > 0
    ? `<polyline points="${linePts.join(' ')}" fill="none" stroke="var(--brass-dark)" stroke-width="1.8" stroke-dasharray="4,3"/>`
    : '';

  return `<svg class="tt-dist-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${escapeHtml(t('ttDistAria'))}">
    <line x1="${padL}" y1="${padT + plotH}" x2="${w - padR}" y2="${padT + plotH}" stroke="var(--chart-grid, rgba(42,38,32,0.2))" stroke-width="1"/>
    ${bars}
    ${expectedLine}
  </svg>`;
}

function isCkBoardActive() {
  return Boolean(appState.currentBoard && appState.currentBoard.opts && appState.currentBoard.opts.citiesAndKnights);
}

function getParticipantsForDraw() {
  const fromSaved = (appState.players || [])
    .filter(p => tabletopState.selectedPlayerIds.includes(p.id))
    .map(p => ({ name: p.name, color: sanitizeColor(p.color) }));
  if (fromSaved.length >= 2) return fromSaved;
  const rawNames = (tabletopState.customNamesText || '')
    .split(/[\n,;]+/)
    .map(s => s.trim())
    .filter(Boolean);
  if (rawNames.length >= 2) {
    return rawNames.map((name, i) => ({
      name,
      color: CATAN_PIECE_COLORS[i % CATAN_PIECE_COLORS.length].hex
    }));
  }
  return fromSaved;
}

function syncBoardHighlightForNumber(num) {
  if (!tabletopState.highlightBoard || !appState.currentBoard) return;
  appState.highlightedNumber = (num && num !== 7) ? num : null;
  if (_onHighlightChange) _onHighlightChange(appState.currentBoard);
  if (!applyBoardHighlights()) renderCurrentBoard();
}

export function renderTabletopModal() {
  if (typeof document === 'undefined') return;
  const body = document.getElementById('tabletopModalBody');
  const tabBtns = document.querySelectorAll('#tabletopTabs button[data-tt-tab]');
  if (!body) return;

  tabBtns.forEach(b => {
    const active = b.dataset.ttTab === tabletopState.activeTab;
    b.classList.toggle('active', active);
    b.setAttribute('aria-selected', active ? 'true' : 'false');
  });

  const isEn = getLang() === 'en';
  const ckActive = isCkBoardActive();

  if (tabletopState.activeTab === 'turn') {
    const players = appState.players || [];
    const groups = appState.groups || [];
    const groupBar = groups.length > 0
      ? `<div class="tt-group-row">
          <label for="ttGroupPick">${escapeHtml(t('ttPickGroup'))}</label>
          <select id="ttGroupPick">
            <option value="">${escapeHtml(t('ttPickGroupNone'))}</option>
            ${groups.map(g => `<option value="${escapeHtml(g.id)}">${escapeHtml(g.name)} (${(g.playerIds || []).length})</option>`).join('')}
          </select>
        </div>`
      : '';

    const playerChips = players.length > 0
      ? `<div class="tt-player-grid">${players.map(p => {
          const checked = tabletopState.selectedPlayerIds.includes(p.id);
          return `<label class="tt-player-chip${checked ? ' is-selected' : ''}">
            <input type="checkbox" data-tt-pid="${escapeHtml(p.id)}" ${checked ? 'checked' : ''}>
            <span class="color-dot" style="background:${sanitizeColor(p.color)}"></span>
            <span>${escapeHtml(p.name)}</span>
          </label>`;
        }).join('')}</div>`
      : '';

    const customInput = `<div class="tt-custom-wrap">
      <label for="ttCustomNames">${escapeHtml(players.length > 0 ? t('ttCustomNamesOpt') : t('ttCustomNamesReq'))}</label>
      <input type="text" id="ttCustomNames" value="${escapeHtml(tabletopState.customNamesText)}" placeholder="${escapeHtml(t('ttCustomNamesPh'))}">
    </div>`;

    let resultHtml = '';
    if (tabletopState.lastOrder && tabletopState.lastOrder.round1.length >= 2) {
      const { round1, round2 } = tabletopState.lastOrder;
      const r2Note = ckActive ? t('ttRound2Ck') : t('ttRound2Std');
      const renderEditableR1 = (arr) => arr.map((p, i) => `
        <span class="tt-order-pill">
          <button type="button" class="tt-move-btn" data-tt-move="${i}:-1" ${i === 0 ? 'disabled' : ''} aria-label="${escapeHtml(t('ttMovePrev'))}" title="${escapeHtml(t('ttMovePrev'))}">‹</button>
          <span class="tt-order-num">${i + 1}</span>
          <span class="color-dot" style="background:${sanitizeColor(p.color)}"></span>
          <span>${escapeHtml(p.name)}</span>
          <button type="button" class="tt-move-btn" data-tt-move="${i}:1" ${i === arr.length - 1 ? 'disabled' : ''} aria-label="${escapeHtml(t('ttMoveNext'))}" title="${escapeHtml(t('ttMoveNext'))}">›</button>
        </span>`).join('<span class="tt-order-arrow">→</span>');
      const renderListR2 = (arr) => arr.map((p, i) =>
        `<span class="tt-order-pill"><span class="tt-order-num">${i + 1}</span><span class="color-dot" style="background:${sanitizeColor(p.color)}"></span>${escapeHtml(p.name)}</span>`
      ).join('<span class="tt-order-arrow">→</span>');

      resultHtml = `<div class="tt-order-result">
        <div class="tt-order-block">
          <div class="tt-order-label">${escapeHtml(t('ttRound1'))} <span class="tt-order-hint">(${escapeHtml(t('ttReorderHint'))})</span></div>
          <div class="tt-order-flow">${renderEditableR1(round1)}</div>
        </div>
        <div class="tt-order-block">
          <div class="tt-order-label">${escapeHtml(r2Note)}</div>
          <div class="tt-order-flow">${renderListR2(round2)}</div>
        </div>
        <div class="tt-order-actions">
          <button type="button" class="btn btn-secondary" id="btnTtCopyOrder">${escapeHtml(t('ttCopyOrder'))}</button>
        </div>
      </div>`;
    }

    body.innerHTML = `${groupBar}${playerChips}${customInput}
      <div class="tt-turn-btns">
        <button type="button" class="btn btn-primary" id="btnTtDrawOrder">${escapeHtml(t('ttDrawBtn'))}</button>
        <button type="button" class="btn btn-secondary" id="btnTtManualOrder">${escapeHtml(t('ttManualOrderBtn'))}</button>
      </div>
      ${resultHtml}`;

    document.getElementById('ttGroupPick')?.addEventListener('change', (ev) => {
      const grp = groups.find(g => g.id === ev.target.value);
      if (grp) {
        tabletopState.selectedPlayerIds = [...(grp.playerIds || [])];
        renderTabletopModal();
      }
    });
    body.querySelectorAll('input[data-tt-pid]').forEach(cb => {
      cb.addEventListener('change', () => {
        const id = cb.dataset.ttPid;
        if (cb.checked) {
          if (!tabletopState.selectedPlayerIds.includes(id)) tabletopState.selectedPlayerIds.push(id);
        } else {
          tabletopState.selectedPlayerIds = tabletopState.selectedPlayerIds.filter(x => x !== id);
        }
        cb.closest('.tt-player-chip')?.classList.toggle('is-selected', cb.checked);
      });
    });
    document.getElementById('ttCustomNames')?.addEventListener('input', (ev) => {
      tabletopState.customNamesText = ev.target.value;
    });
    document.getElementById('btnTtDrawOrder')?.addEventListener('click', () => {
      const list = getParticipantsForDraw();
      if (list.length < 2) {
        showToast(t('ttNeedTwoPlayers'), 'warn', 3000);
        return;
      }
      tabletopState.lastOrder = drawSnakeTurnOrder(list);
      tabletopState.timerPlayerIdx = 0;
      tabletopState.timerTurnCount = 1;
      renderTabletopModal();
    });
    document.getElementById('btnTtManualOrder')?.addEventListener('click', () => {
      const list = getParticipantsForDraw();
      if (list.length < 2) {
        showToast(t('ttNeedTwoPlayers'), 'warn', 3000);
        return;
      }
      tabletopState.lastOrder = setManualTurnOrder(list);
      tabletopState.timerPlayerIdx = 0;
      tabletopState.timerTurnCount = 1;
      renderTabletopModal();
    });
    body.querySelectorAll('button[data-tt-move]').forEach(btn => {
      btn.addEventListener('click', () => {
        const [idxStr, deltaStr] = btn.dataset.ttMove.split(':');
        tabletopState.lastOrder = moveTurnOrderPlayer(tabletopState.lastOrder, parseInt(idxStr, 10), parseInt(deltaStr, 10));
        renderTabletopModal();
      });
    });
    document.getElementById('btnTtCopyOrder')?.addEventListener('click', async () => {
      if (!tabletopState.lastOrder) return;
      const r1 = tabletopState.lastOrder.round1.map((p, i) => `${i + 1}. ${p.name}`).join(' → ');
      const r2 = tabletopState.lastOrder.round2.map((p, i) => `${i + 1}. ${p.name}`).join(' → ');
      const txt = `${t('ttRound1')}: ${r1}\n${ckActive ? t('ttRound2Ck') : t('ttRound2Std')}: ${r2}`;
      try {
        await navigator.clipboard.writeText(txt);
        showToast(t('ttOrderCopied'), 'ok', 2200);
      } catch (_) {
        showToast(txt, 'info', 5000);
      }
    });
    return;
  }

  // Tab 3: Temporizador opcional por turno (V6.6)
  if (tabletopState.activeTab === 'timer') {
    const order = tabletopState.lastOrder?.round1 || [];
    if (order.length > 0 && tabletopState.timerPlayerIdx >= order.length) {
      tabletopState.timerPlayerIdx = 0;
    }
    const activePlayer = order.length > 0 ? order[tabletopState.timerPlayerIdx] : null;
    const nextPlayer = order.length > 1 ? order[(tabletopState.timerPlayerIdx + 1) % order.length] : null;
    const clockStr = formatTimerClock(tabletopState.timerRemainingMs);
    const totalMs = Math.max(1000, tabletopState.timerDurationSec * 1000);
    const pct = Math.max(0, Math.min(100, (tabletopState.timerRemainingMs / totalMs) * 100));
    const remSec = Math.ceil(tabletopState.timerRemainingMs / 1000);
    const isExpired = tabletopState.timerExpired || tabletopState.timerRemainingMs <= 0;
    const isWarn = !isExpired && remSec > 0 && remSec <= Math.min(TIMER_WARN_SEC, Math.floor(tabletopState.timerDurationSec / 2));
    const stageCls = `tt-timer-stage${isExpired ? ' is-expired' : (isWarn ? ' is-warn' : '')}${tabletopState.timerRunning && !isExpired ? ' is-running' : ''}`;
    const statusText = isExpired
      ? t('ttTimerTimeUp')
      : (isWarn ? t('ttTimerWarningSoon') : (tabletopState.timerRunning ? t('ttTimerRunning') : t('ttTimerReady')));

    const playerBannerHtml = activePlayer
      ? `<div class="tt-timer-player-bar">
          <div class="tt-timer-player-now">
            <span class="tt-timer-turn-badge">${escapeHtml(t('ttTimerTurnNum', { n: tabletopState.timerTurnCount }))}</span>
            <span class="color-dot" style="background:${sanitizeColor(activePlayer.color)}"></span>
            <strong>${escapeHtml(activePlayer.name)}</strong>
          </div>
          ${nextPlayer ? `<span class="tt-timer-next-hint">${escapeHtml(t('ttTimerNextUp', { name: nextPlayer.name }))}</span>` : ''}
        </div>`
      : `<div class="tt-timer-player-bar tt-timer-player-bar--empty">
          <span>${escapeHtml(t('ttTimerNoOrderHint'))}</span>
          <button type="button" class="btn-small-secondary" id="btnTtTimerGoOrder">${escapeHtml(t('ttTabTurn'))}</button>
        </div>`;

    const presetBtnsHtml = TIMER_PRESETS_SEC.map(sec =>
      `<button type="button" data-tt-preset="${sec}" data-timer-preset="${sec}" class="${tabletopState.timerDurationSec === sec ? 'active' : ''}">${sec} s</button>`
    ).join('');

    body.innerHTML = `
      ${playerBannerHtml}
      <div class="${stageCls}" id="ttTimerStage" data-timer-stage>
        <div class="tt-timer-clock" id="ttTimerReadout" data-timer-readout role="timer" aria-live="off">${clockStr}</div>
        <div class="tt-timer-bar" aria-hidden="true">
          <div class="tt-timer-bar-fill" id="ttTimerProgressFill" data-timer-fill style="width:${pct.toFixed(1)}%"></div>
        </div>
        <div class="tt-timer-status" id="ttTimerStatus" data-timer-status aria-live="polite">${escapeHtml(statusText)}</div>
      </div>
      <div class="tt-timer-controls">
        <button type="button" class="btn btn-primary" id="btnTtTimerToggle" data-timer-toggle>${escapeHtml(tabletopState.timerRunning ? t('ttTimerPause') : t('ttTimerStart'))}</button>
        <button type="button" class="btn btn-secondary" id="btnTtTimerNext">${escapeHtml(t('ttTimerNextTurn'))}</button>
        <button type="button" class="btn btn-secondary" id="btnTtTimerExtend">+30 s</button>
        <button type="button" class="btn btn-secondary" id="btnTtTimerReset" title="${escapeHtml(t('ttTimerReset'))}">↺</button>
      </div>
      <div class="tt-timer-config">
        <div class="tt-timer-presets-row">
          <span class="tt-timer-cfg-label">${escapeHtml(t('ttTimerDurationLabel'))}</span>
          <div class="seg seg-compact" id="ttTimerPresetSeg" role="group" aria-label="${escapeHtml(t('ttTimerDurationLabel'))}">
            ${presetBtnsHtml}
          </div>
          <label class="tt-timer-custom-label">
            <span>${escapeHtml(t('ttTimerCustomLabel'))}</span>
            <input type="number" id="ttTimerCustomSec" min="15" max="600" step="5" value="${tabletopState.timerDurationSec}">
          </label>
        </div>
        <label class="checkbox-row tt-timer-sound-row">
          <input type="checkbox" id="ttTimerSoundCb" ${tabletopState.timerSound ? 'checked' : ''}>
          <span>${escapeHtml(t('ttTimerSoundOpt'))}</span>
        </label>
      </div>`;

    document.getElementById('btnTtTimerGoOrder')?.addEventListener('click', () => {
      tabletopState.activeTab = 'turn';
      renderTabletopModal();
    });
    document.getElementById('btnTtTimerToggle')?.addEventListener('click', () => {
      toggleTabletopTimer(Date.now());
      updateTimerDisplayDom();
    });
    document.getElementById('btnTtTimerNext')?.addEventListener('click', () => {
      nextTabletopTurn(Date.now());
      renderTabletopModal();
    });
    document.getElementById('btnTtTimerExtend')?.addEventListener('click', () => {
      extendTabletopTimer(30, Date.now());
    });
    document.getElementById('btnTtTimerReset')?.addEventListener('click', () => {
      resetTabletopTimer();
    });
    body.querySelectorAll('#ttTimerPresetSeg button[data-tt-preset]').forEach(btn => {
      btn.addEventListener('click', () => {
        setTabletopTimerDuration(parseInt(btn.dataset.ttPreset, 10));
        renderTabletopModal();
      });
    });
    document.getElementById('ttTimerCustomSec')?.addEventListener('change', (ev) => {
      const val = parseInt(ev.target.value, 10);
      if (Number.isFinite(val)) {
        setTabletopTimerDuration(val);
        renderTabletopModal();
      }
    });
    document.getElementById('ttTimerSoundCb')?.addEventListener('change', (ev) => {
      tabletopState.timerSound = !!ev.target.checked;
      persistTimerPrefs();
    });
    updateTimerDisplayDom();
    return;
  }

  // Tab 2: Lanzador de Dados / Cartas de Evento (M&B) / Registro Manual (dados físicos)
  const last = tabletopState.lastRoll;
  const remaining = tabletopState.eventDeck.length;
  const isManual = tabletopState.diceMode === 'manual';

  let rollDisplayHtml = `<div class="tt-roll-empty">${escapeHtml(isManual ? t('ttManualPrompt') : t('ttRollPrompt'))}</div>`;
  if (last) {
    const isRed = last.total === 6 || last.total === 8;
    const isSeven = last.total === 7;
    const badgeCls = isSeven ? ' is-seven' : (isRed ? ' is-red' : '');
    let diceDetail = '';
    if (last.mode === 'events' && last.eventCard) {
      diceDetail = `<div class="tt-event-card-name">🃏 ${escapeHtml(isEn ? last.eventCard.en : last.eventCard.es)}${last.reshuffled ? ` · <b>${escapeHtml(t('ttNewYearShuffled'))}</b>` : ''}</div>`;
    } else if (last.mode === 'manual') {
      diceDetail = `<div class="tt-event-card-name">✋ ${escapeHtml(t('ttManualRecorded'))}</div>`;
    } else {
      diceDetail = `<div class="tt-dice-pair"><span class="tt-die">${last.d1}</span> + <span class="tt-die tt-die-red">${last.d2}</span></div>`;
    }
    const ckBadge = last.ckFace
      ? `<div class="tt-ck-die-badge">${last.ckFace.icon} ${escapeHtml(isEn ? last.ckFace.en : last.ckFace.es)}${last.barbarianRaid ? ` · <b>⚔️ ${escapeHtml(t('ttBarbarianRaid'))}</b>` : (last.ckFace.id === 'barbarian' ? ` (${last.barbarianPos}/7)` : '')}</div>`
      : '';
    rollDisplayHtml = `<div class="tt-roll-stage">
      <div class="tt-roll-total${badgeCls}">${last.total}</div>
      <div class="tt-roll-meta">
        ${diceDetail}
        ${ckBadge}
      </div>
    </div>`;
  }

  let controlsHtml = '';
  if (isManual) {
    const keyBtns = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(n => {
      const cls = n === 7 ? ' is-seven' : ((n === 6 || n === 8) ? ' is-red' : '');
      const dots = '•'.repeat(TWO_D6_WEIGHTS[n]);
      const cnt = tabletopState.counts[n] || 0;
      return `<button type="button" class="tt-key-btn${cls}" data-tt-manual-num="${n}">${cnt > 0 ? `<span class="tt-key-count">${cnt}</span>` : ''}<b>${n}</b><span class="tt-key-pips">${dots}</span></button>`;
    }).join('');
    const ckPickRow = ckActive ? `<div class="tt-ck-pick-row">
      <span class="tt-ck-pick-label">${escapeHtml(t('ttManualCkLabel'))}</span>
      ${[
        { id: '', label: '—' },
        { id: 'barbarian', label: '⛵' },
        { id: 'trade', label: '🟡' },
        { id: 'science', label: '🟢' },
        { id: 'politics', label: '🔵' }
      ].map(f => `<button type="button" class="tt-ck-pick-btn${tabletopState.manualCkFaceId === f.id ? ' active' : ''}" data-tt-ckface="${f.id}">${f.label}</button>`).join('')}
    </div>` : '';
    controlsHtml = `
      ${ckPickRow}
      <div class="tt-manual-keypad">${keyBtns}</div>
      <div class="tt-roll-controls">
        <button type="button" class="btn btn-secondary tt-btn-undo-wide" id="btnTtUndoRoll" ${tabletopState.history.length === 0 ? 'disabled' : ''}>↶ ${escapeHtml(t('ttUndoRollBtn'))}</button>
        <button type="button" class="btn btn-secondary" id="btnTtResetDice" title="${escapeHtml(t('ttResetTitle'))}">↺</button>
      </div>`;
  } else {
    controlsHtml = `
      <div class="tt-roll-controls">
        <button type="button" class="btn btn-primary" id="btnTtRoll">${escapeHtml(tabletopState.diceMode === 'events' ? t('ttDrawCardBtn') : t('ttRollBtn'))}</button>
        <button type="button" class="btn btn-secondary" id="btnTtUndoRoll" ${tabletopState.history.length === 0 ? 'disabled' : ''} title="${escapeHtml(t('ttUndoRollBtn'))}">↶</button>
        <button type="button" class="btn btn-secondary" id="btnTtResetDice" title="${escapeHtml(t('ttResetTitle'))}">↺</button>
      </div>`;
  }

  const recentSlice = tabletopState.history.slice(0, 14);
  const recentHtml = recentSlice.length > 0
    ? `<div class="tt-history-strip">${recentSlice.map(r => {
        const cls = r.total === 7 ? ' is-seven' : ((r.total === 6 || r.total === 8) ? ' is-red' : '');
        return `<span class="tt-hist-pill${cls}">${r.total}${r.ckFace ? r.ckFace.icon : ''}</span>`;
      }).join('')}</div>`
    : '';

  const deckMeta = tabletopState.diceMode === 'events'
    ? `<div class="tt-deck-meta">${escapeHtml(t('ttDeckRemaining', { n: remaining || 37 }))}</div>`
    : '';

  const ckTrackNote = ckActive
    ? `<div class="tt-deck-meta">⚔️ ${escapeHtml(t('ttBarbarianPos', { n: tabletopState.barbarianPos }))}</div>`
    : '';

  const existingGames = [...(appState.games || [])]
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const existingGamesHtml = existingGames.length > 0
    ? `<details class="tt-attach-existing">
        <summary>${escapeHtml(t('ttSaveExistingSummary'))}</summary>
        <div class="tt-existing-row">
          <select id="ttExistingGameSelect" aria-label="${escapeHtml(t('ttSaveExistingSummary'))}">
            ${existingGames.map(g => {
              const win = (g.entries || []).find(e => e.winner);
              const bLbl = g.boardId ? tTemplateLabel(g.boardId) : (g.boardLabel || '');
              const label = [
                g.date || t('noDate'),
                tExpansion(g.expansion || 'Catán Estándar'),
                bLbl,
                win ? `🏆 ${win.name}` : '',
                (g.diceLog && g.diceLog.total > 0) ? `(🎲 ${g.diceLog.total})` : ''
              ].filter(Boolean).join(' · ');
              return `<option value="${escapeHtml(g.id)}">${escapeHtml(label)}</option>`;
            }).join('')}
          </select>
          <button type="button" class="btn btn-secondary" id="btnTtSaveExistingGame">${escapeHtml(t('ttSaveExistingBtn'))}</button>
        </div>
      </details>`
    : '';

  const saveSessionHtml = tabletopState.totalRolls > 0
    ? `<div class="tt-save-box">
        <button type="button" class="btn btn-primary" id="btnTtRegisterNewGame">${escapeHtml(t('ttRegisterNewGameBtn', { n: tabletopState.totalRolls }))}</button>
        ${existingGamesHtml}
      </div>`
    : '';

  body.innerHTML = `
    <div class="seg mb-8" id="ttDiceModeSeg">
      <button type="button" data-tt-dmode="dice" class="${tabletopState.diceMode === 'dice' ? 'active' : ''}">${escapeHtml(t('ttModeDice'))}</button>
      <button type="button" data-tt-dmode="events" class="${tabletopState.diceMode === 'events' ? 'active' : ''}">${escapeHtml(t('ttModeEvents'))}</button>
      <button type="button" data-tt-dmode="manual" class="${tabletopState.diceMode === 'manual' ? 'active' : ''}">${escapeHtml(t('ttModeManual'))}</button>
    </div>
    ${rollDisplayHtml}
    ${controlsHtml}
    <div class="tt-roll-subbar">
      <label class="tt-check-inline"><input type="checkbox" id="ttHighlightBoard" ${tabletopState.highlightBoard ? 'checked' : ''}> ${escapeHtml(t('ttHighlightMap'))}</label>
      <span class="tt-rolls-count">${escapeHtml(t('ttTotalRolls', { n: tabletopState.totalRolls }))}</span>
    </div>
    ${deckMeta}${ckTrackNote}${recentHtml}
    <div class="tt-dist-card">
      <div class="tt-dist-head">
        <span>${escapeHtml(t('ttDistTitle'))}</span>
        <span class="tt-dist-legend">${escapeHtml(t('ttDistLegend'))}</span>
      </div>
      ${buildDiceDistSvg(tabletopState.counts, tabletopState.totalRolls)}
    </div>
    ${saveSessionHtml}
  `;

  body.querySelectorAll('#ttDiceModeSeg button[data-tt-dmode]').forEach(btn => {
    btn.addEventListener('click', () => {
      tabletopState.diceMode = btn.dataset.ttDmode;
      renderTabletopModal();
    });
  });
  body.querySelectorAll('button[data-tt-ckface]').forEach(btn => {
    btn.addEventListener('click', () => {
      tabletopState.manualCkFaceId = btn.dataset.ttCkface;
      renderTabletopModal();
    });
  });
  body.querySelectorAll('button[data-tt-manual-num]').forEach(btn => {
    btn.addEventListener('click', () => {
      const n = parseInt(btn.dataset.ttManualNum, 10);
      triggerHaptic(n === 7 ? [25, 30, 40] : 14);
      const rec = recordManualRoll(n, ckActive ? (tabletopState.manualCkFaceId || null) : null);
      if (rec) syncBoardHighlightForNumber(rec.total);
      renderTabletopModal();
    });
  });
  document.getElementById('ttHighlightBoard')?.addEventListener('change', (ev) => {
    tabletopState.highlightBoard = !!ev.target.checked;
  });
  document.getElementById('btnTtRoll')?.addEventListener('click', () => {
    const rec = rollTabletopTurn({ mode: tabletopState.diceMode, includeCkDie: ckActive });
    triggerHaptic(rec && rec.total === 7 ? [30, 35, 55] : 25);
    syncBoardHighlightForNumber(rec.total);
    renderTabletopModal();
  });
  document.getElementById('btnTtUndoRoll')?.addEventListener('click', () => {
    const removed = undoLastTabletopRoll();
    if (removed) {
      syncBoardHighlightForNumber(tabletopState.lastRoll ? tabletopState.lastRoll.total : null);
      renderTabletopModal();
    }
  });
  document.getElementById('btnTtResetDice')?.addEventListener('click', () => {
    resetTabletopDiceSession();
    if (appState.highlightedNumber !== null && appState.currentBoard) {
      appState.highlightedNumber = null;
      if (_onHighlightChange) _onHighlightChange(appState.currentBoard);
      if (!applyBoardHighlights()) renderCurrentBoard();
    }
    renderTabletopModal();
  });
  document.getElementById('btnTtRegisterNewGame')?.addEventListener('click', () => {
    closeTabletopModal();
    if (_onRegisterNewGame) _onRegisterNewGame(getTabletopSelectedPlayerIds());
  });
  document.getElementById('btnTtSaveExistingGame')?.addEventListener('click', async () => {
    const sel = document.getElementById('ttExistingGameSelect');
    const gameId = sel ? sel.value : '';
    if (!gameId) return;
    const ok = await saveDiceSessionToExistingGame(gameId);
    if (ok) {
      showToast(t('ttSavedToExistingOk'), 'ok', 3200);
      renderTabletopModal();
    } else {
      showToast(t('ttSavedToExistingErr'), 'error', 3500);
    }
  });
}

export function closeTabletopModal() {
  if (typeof document === 'undefined') return;
  const overlay = document.getElementById('tabletopModalOverlay');
  if (!overlay) return;
  overlay.style.display = 'none';
  setBodyModalScrollLock();
  if (_ttPrevFocus && typeof _ttPrevFocus.focus === 'function') {
    try { _ttPrevFocus.focus({ preventScroll: true }); } catch (_) {}
  }
  _ttPrevFocus = null;
}

export function openTabletopModal(initialTab = null) {
  if (typeof document === 'undefined') return;
  const overlay = document.getElementById('tabletopModalOverlay');
  if (!overlay) return;
  if (initialTab) tabletopState.activeTab = initialTab;
  if (appState.currentBoard && appState.currentBoard.opts && appState.currentBoard.opts.eventCards && tabletopState.totalRolls === 0) {
    tabletopState.diceMode = 'events';
  }
  _ttPrevFocus = document.activeElement;
  renderTabletopModal();
  overlay.style.display = 'flex';
  setBodyModalScrollLock();
  const closeBtn = document.getElementById('btnCloseTabletopModal');
  if (closeBtn) closeBtn.focus({ preventScroll: true });
}

let _tabletopModalInitialized = false;

export function initTabletopModal({ onHighlightChange = null, onRegisterNewGame = null, onSavedToExistingGame = null } = {}) {
  _onHighlightChange = onHighlightChange;
  _onRegisterNewGame = onRegisterNewGame;
  _onSavedToExistingGame = onSavedToExistingGame;
  restoreDiceSession();
  restoreTimerPrefs();
  if (_tabletopModalInitialized) return;
  if (typeof document === 'undefined') return;
  const overlay = document.getElementById('tabletopModalOverlay');
  if (!overlay) return;
  _tabletopModalInitialized = true;
  document.addEventListener('visibilitychange', () => {
    if (!tabletopState.timerRunning) return;
    if (document.hidden) {
      scheduleTimerTickLoop();
    } else {
      tickTabletopTimer(Date.now());
      if (tabletopState.timerRunning) scheduleTimerTickLoop();
    }
  });
  document.getElementById('btnCloseTabletopModal')?.addEventListener('click', closeTabletopModal);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeTabletopModal();
  });
  overlay.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      closeTabletopModal();
      return;
    }
    if (overlay.style.display && overlay.style.display !== 'none') {
      handleModalFocusTrap(overlay, e);
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      const target = e.target;
      const tag = (target && target.tagName) ? target.tagName.toUpperCase() : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || !!(target && target.isContentEditable)) return;

      const isSpace = e.key === ' ' || e.code === 'Space';
      const keyLow = e.key ? e.key.toLowerCase() : '';
      const isNeutralButton = tag !== 'BUTTON'
        || target.id === 'btnCloseTabletopModal'
        || !!target.closest?.('#tabletopTabs')
        || target.id === 'btnTtRoll'
        || target.hasAttribute?.('data-timer-toggle');

      if (isSpace && isNeutralButton) {
        if (tabletopState.activeTab === 'timer') {
          e.preventDefault();
          toggleTabletopTimer();
          return;
        }
        if (tabletopState.activeTab === 'dice' && (tabletopState.diceMode === 'dice' || tabletopState.diceMode === 'events')) {
          e.preventDefault();
          const ckActive = !!(appState.currentBoard && appState.currentBoard.template && appState.currentBoard.template.isCK);
          const rec = rollTabletopTurn({ mode: tabletopState.diceMode, includeCkDie: ckActive });
          triggerHaptic(rec && rec.total === 7 ? [30, 35, 55] : 25);
          syncBoardHighlightForNumber(rec.total);
          renderTabletopModal();
          return;
        }
      } else if (keyLow === 'n' && tabletopState.activeTab === 'timer') {
        e.preventDefault();
        nextTabletopTurn();
        renderTabletopModal();
      }
    }
  });
  document.querySelectorAll('#tabletopTabs button[data-tt-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      tabletopState.activeTab = btn.dataset.ttTab;
      renderTabletopModal();
    });
  });
}
