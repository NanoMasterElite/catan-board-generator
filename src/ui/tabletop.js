// ============================================================
// ASISTENTE DE MESA (SORTEO SERPIENTE, DADOS, EVENTOS M&B Y CyC)
// ============================================================
import { appState } from '../state/appState.js';
import { shuffle, CATAN_PIECE_COLORS } from '../config/constants.js';
import { escapeHtml, sanitizeColor, showToast, saveKey } from '../storage/persistence.js';
import { applyBoardHighlights, renderCurrentBoard } from '../renderer/svg.js';
import { t, getLang, tExpansion, tTemplateLabel } from '../i18n/i18n.js';

const DICE_SESSION_LS_KEY = 'catan_dice_session';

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
  activeTab: 'turn',        // 'turn' | 'dice'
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
  barbarianPos: 0           // 0..7 en pista bárbara CyC
};

let _ttPrevFocus = null;
let _onHighlightChange = null;
let _onRegisterNewGame = null;
let _onSavedToExistingGame = null;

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
      renderTabletopModal();
    });
    document.getElementById('btnTtManualOrder')?.addEventListener('click', () => {
      const list = getParticipantsForDraw();
      if (list.length < 2) {
        showToast(t('ttNeedTwoPlayers'), 'warn', 3000);
        return;
      }
      tabletopState.lastOrder = setManualTurnOrder(list);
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
  const closeBtn = document.getElementById('btnCloseTabletopModal');
  if (closeBtn) closeBtn.focus({ preventScroll: true });
}

export function initTabletopModal({ onHighlightChange = null, onRegisterNewGame = null, onSavedToExistingGame = null } = {}) {
  _onHighlightChange = onHighlightChange;
  _onRegisterNewGame = onRegisterNewGame;
  _onSavedToExistingGame = onSavedToExistingGame;
  restoreDiceSession();
  if (typeof document === 'undefined') return;
  const overlay = document.getElementById('tabletopModalOverlay');
  if (!overlay) return;
  document.getElementById('btnCloseTabletopModal')?.addEventListener('click', closeTabletopModal);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeTabletopModal();
  });
  overlay.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      closeTabletopModal();
    }
  });
  document.querySelectorAll('#tabletopTabs button[data-tt-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      tabletopState.activeTab = btn.dataset.ttTab;
      renderTabletopModal();
    });
  });
}
