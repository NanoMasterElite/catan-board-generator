// ============================================================
// MÉTRICAS, GRÁFICAS SVG, MATRIZ, CARA A CARA Y CSV
// ============================================================
import { EXPANSIONS, FAMILIES, CATAN_PIECE_COLORS, PLAYER_COLORS, MATCH_QUICK_TAGS, SCHEMA_VERSION, getPieceColorMeta, decodeShareSeed } from '../config/constants.js';
import { appState } from '../state/appState.js';
import { BOARD_TEMPLATES } from '../templates/index.js';
import { generateBoard, getForeignIslandVp, getEffectiveTargetVp } from '../engine/solver.js';
import { renderBoardSVG } from '../renderer/svg.js';
import { uid, wireConfirmDelete, showInlineMessage, clearInlineMessage, escapeHtml, sanitizeColor, showToast, saveKey, saveKeysAtomic, handleModalFocusTrap, setBodyModalScrollLock } from '../storage/persistence.js';
import { getPlayerAvatar, savePlayerAvatar, deletePlayerAvatar, loadImageFromAvatarFile, loadImageFromDataUrl, normalizeAvatarCropParams, renderCroppedAvatarFromImage } from '../storage/avatars.js';
import { gamesSinceBackup, renderBackupView } from '../storage/backup.js';
import { nativeShareOrSaveFile } from '../storage/nativeBridge.js';
import { restoreBoardSnapshot, buildStandaloneBoardSvg } from './mapgen.js';
import { getTabletopDiceSessionSnapshot, resetTabletopDiceSession, buildDiceDistSvg, mountDiceEditorWidget, mountTurnTimerWidget, getTabletopTimerSnapshot } from './tabletop.js';
import { t, getLang, tColor, tColorAbbr, tExpansion, tExpansionTab, tTemplateLabel } from '../i18n/i18n.js';

export function filterGamesForStats(games = [], filters = {}) {
  const { groupId = '', expansion = '', dateFrom = '', dateTo = '' } = filters || {};
  return (games || []).filter(g => {
    if (groupId === '__none__' && g.groupId) return false;
    if (groupId && groupId !== '__none__' && g.groupId !== groupId) return false;
    if (expansion && (g.expansion || 'Catán Estándar') !== expansion) return false;
    if (dateFrom && (!g.date || g.date < dateFrom)) return false;
    if (dateTo && (!g.date || g.date > dateTo)) return false;
    return true;
  });
}

function _createEmptyPlayerAcc() {
  return {
    gamesPlayed: 0, wins: 0, sumPoints: 0, sumGoalPct: 0,
    totalCities: 0, totalSettlements: 0, totalSettlementsBuilt: 0,
    totalMetropolis: 0, totalCampeador: 0, totalEntreAmigos: 0,
    totalMerchants: 0, totalImprenta: 0, totalConstitucion: 0,
    totalForeignIslands: 0, totalMissionVp: 0, totalMissionBonuses: 0,
    totalDev: 0, totalKnights: 0, totalMonopolies: 0, totalInventions: 0, totalRoadCards: 0, totalVpDev: 0,
    longestRoads: 0, largestArmies: 0, portCaptains: 0,
    totalBotaVieja: 0, botaViejaWins: 0,
    colorMap: new Map()
  };
}

function _accumulatePlayerEntry(acc, e, isCyC, baseTargetVp, startsWithCity) {
  acc.gamesPlayed++;
  if (e.winner) acc.wins++;
  acc.sumPoints += (e.points || 0);
  const pob = e.settlements || 0;
  const ciu = e.cities || 0;
  const met = e.metropolis || 0;
  acc.totalSettlements += pob;
  acc.totalCities += ciu;
  acc.totalMetropolis += met;
  acc.totalSettlementsBuilt += startsWithCity
    ? (pob + Math.max(0, (ciu + (isCyC ? met : 0)) - 1))
    : (pob + ciu);
  acc.totalCampeador += (typeof e.campeador === 'number' ? e.campeador : (e.campeador ? 1 : 0));
  acc.totalEntreAmigos += (e.entreAmigos || 0);
  if (e.merchant) acc.totalMerchants++;
  if (e.imprenta) acc.totalImprenta++;
  if (e.constitucion) acc.totalConstitucion++;
  acc.totalForeignIslands += (e.foreignIslands || 0);
  acc.totalMissionVp += (e.missionVp || 0);
  acc.totalMissionBonuses += (e.missionBonuses || 0);
  acc.totalDev += (e.devCards || 0);
  acc.totalKnights += (e.knights || 0);
  acc.totalMonopolies += (e.monopolies || 0);
  acc.totalInventions += (e.inventions || 0);
  acc.totalRoadCards += (e.roadCards || 0);
  acc.totalVpDev += (e.vpDev || 0);
  if (e.longestRoad) acc.longestRoads++;
  if (e.largestArmy) acc.largestArmies++;
  if (e.portCaptain) acc.portCaptains++;
  if (e.botaVieja) {
    acc.totalBotaVieja++;
    if (e.winner) acc.botaViejaWins++;
  }
  const personalTarget = e.botaVieja ? (baseTargetVp + 1) : baseTargetVp;
  if (personalTarget > 0) acc.sumGoalPct += ((e.points || 0) / personalTarget) * 100;
  const cMeta = getPieceColorMeta(e.pieceColor);
  if (cMeta) {
    const cur = acc.colorMap.get(cMeta.id) || { ...cMeta, games: 0, wins: 0 };
    cur.games++;
    if (e.winner) cur.wins++;
    acc.colorMap.set(cMeta.id, cur);
  }
}

function _finalizePlayerAcc(acc) {
  const gp = acc.gamesPlayed;
  const colorList = [...acc.colorMap.values()].map(c => ({ ...c, winPct: c.games ? (c.wins / c.games) * 100 : 0 }));
  const favoriteColor = colorList.length
    ? [...colorList].sort((a, b) => (b.games - a.games) || (b.wins - a.wins))[0]
    : null;
  const winnersColors = colorList.filter(c => c.wins > 0);
  const bestColor = winnersColors.length
    ? [...winnersColors].sort((a, b) => (b.winPct - a.winPct) || (b.wins - a.wins) || (b.games - a.games))[0]
    : null;
  return {
    gamesPlayed: gp,
    wins: acc.wins,
    winPct: gp ? (acc.wins / gp) * 100 : 0,
    goalPct: gp ? (acc.sumGoalPct / gp) : 0,
    avgPoints: gp ? (acc.sumPoints / gp) : 0,
    favoriteColor,
    bestColor,
    colorBreakdown: colorList,
    totalCities: acc.totalCities,
    totalSettlements: acc.totalSettlements,
    totalSettlementsBuilt: acc.totalSettlementsBuilt,
    totalMetropolis: acc.totalMetropolis,
    totalCampeador: acc.totalCampeador,
    totalEntreAmigos: acc.totalEntreAmigos,
    totalMerchants: acc.totalMerchants,
    totalImprenta: acc.totalImprenta,
    totalConstitucion: acc.totalConstitucion,
    totalForeignIslands: acc.totalForeignIslands,
    totalMissionVp: acc.totalMissionVp,
    totalMissionBonuses: acc.totalMissionBonuses,
    totalDev: acc.totalDev,
    totalKnights: acc.totalKnights,
    totalMonopolies: acc.totalMonopolies,
    totalInventions: acc.totalInventions,
    totalRoadCards: acc.totalRoadCards,
    totalVpDev: acc.totalVpDev,
    longestRoads: acc.longestRoads,
    largestArmies: acc.largestArmies,
    portCaptains: acc.portCaptains,
    totalBotaVieja: acc.totalBotaVieja,
    botaViejaWins: acc.botaViejaWins
  };
}

export function computeAllPlayerStatsMap(gamesSource = null) {
  const games = gamesSource || appState.games || [];
  const accByPlayer = new Map();
  for (let gi = 0; gi < games.length; gi++) {
    const g = games[gi];
    const isCyC = (g.expansion === 'Ciudades y Caballeros' || g.expansion === 'Ciudades y Caballeros + Navegantes' || g.expansion === 'Ciudades y Caballeros + Mercaderes y Bárbaros');
    const baseTargetVp = g.targetVp || 10;
    const startsWithCity = getScenarioScoringContext(g.boardId, g.expansion).startsWithCity;
    const entries = g.entries || [];
    for (let ei = 0; ei < entries.length; ei++) {
      const e = entries[ei];
      if (!e || !e.playerId) continue;
      let acc = accByPlayer.get(e.playerId);
      if (!acc) { acc = _createEmptyPlayerAcc(); accByPlayer.set(e.playerId, acc); }
      _accumulatePlayerEntry(acc, e, isCyC, baseTargetVp, startsWithCity);
    }
  }
  const out = new Map();
  accByPlayer.forEach((acc, pid) => out.set(pid, _finalizePlayerAcc(acc)));
  return out;
}

export function computePlayerStats(playerId, gamesSource = null) {
  const games = gamesSource || appState.games || [];
  const acc = _createEmptyPlayerAcc();
  for (let gi = 0; gi < games.length; gi++) {
    const g = games[gi];
    const entries = g.entries || [];
    let isCyC = false, baseTargetVp = 10, startsWithCity = false, gameCtxInit = false;
    for (let ei = 0; ei < entries.length; ei++) {
      const e = entries[ei];
      if (!e || e.playerId !== playerId) continue;
      if (!gameCtxInit) {
        isCyC = (g.expansion === 'Ciudades y Caballeros' || g.expansion === 'Ciudades y Caballeros + Navegantes' || g.expansion === 'Ciudades y Caballeros + Mercaderes y Bárbaros');
        baseTargetVp = g.targetVp || 10;
        startsWithCity = getScenarioScoringContext(g.boardId, g.expansion).startsWithCity;
        gameCtxInit = true;
      }
      _accumulatePlayerEntry(acc, e, isCyC, baseTargetVp, startsWithCity);
    }
  }
  return _finalizePlayerAcc(acc);
}

export function computeColorStats(games = []) {
  const byColor = new Map();
  let taggedEntries = 0;
  let untaggedEntries = 0;
  (games || []).forEach(g => {
    const baseTargetVp = g.targetVp || 10;
    (g.entries || []).forEach(e => {
      const meta = getPieceColorMeta(e.pieceColor);
      if (!meta) {
        untaggedEntries++;
        return;
      }
      taggedEntries++;
      const cur = byColor.get(meta.id) || {
        ...meta,
        gamesPlayed: 0,
        wins: 0,
        sumPoints: 0,
        sumGoalPct: 0,
        byPlayer: new Map()
      };
      cur.gamesPlayed++;
      if (e.winner) cur.wins++;
      cur.sumPoints += (e.points || 0);
      const personalTarget = e.botaVieja ? (baseTargetVp + 1) : baseTargetVp;
      if (personalTarget > 0) cur.sumGoalPct += ((e.points || 0) / personalTarget) * 100;
      const pName = e.name || e.playerName || 'Jugador';
      cur.byPlayer.set(pName, (cur.byPlayer.get(pName) || 0) + 1);
      byColor.set(meta.id, cur);
    });
  });

  const colors = [...byColor.values()].map(c => {
    const topP = [...c.byPlayer.entries()].sort((a, b) => b[1] - a[1])[0];
    return {
      id: c.id,
      name: c.name,
      hex: c.hex,
      gamesPlayed: c.gamesPlayed,
      wins: c.wins,
      winPct: c.gamesPlayed ? (c.wins / c.gamesPlayed) * 100 : 0,
      avgPoints: c.gamesPlayed ? (c.sumPoints / c.gamesPlayed) : 0,
      goalPct: c.gamesPlayed ? (c.sumGoalPct / c.gamesPlayed) : 0,
      topPlayerName: topP ? topP[0] : null,
      topPlayerGames: topP ? topP[1] : 0
    };
  }).sort((a, b) => (b.winPct - a.winPct) || (b.wins - a.wins) || (b.gamesPlayed - a.gamesPlayed));

  return { colors, taggedEntries, untaggedEntries };
}

function buildStatBarSvg(rows, getPct, getValText, maxPct = 100, refLinePct = null, ariaTitle = '') {
  const compact = rows.length > 10;
  const barRowH = compact ? 24 : 28;
  const rectH = compact ? 13 : 15;
  const rectY = compact ? 3 : 4;
  const textY = compact ? 13.5 : 15;
  const barPadTop = 8;
  const labelW = 104;
  const trackW = 180;
  const valW = 108;
  const barW = labelW + trackW + valW;
  const h = barPadTop + rows.length * barRowH + 6;
  let body = '';
  if (refLinePct !== null && maxPct > 0) {
    const rx = labelW + (refLinePct / maxPct) * trackW;
    body += `<line x1="${rx.toFixed(1)}" y1="${barPadTop - 4}" x2="${rx.toFixed(1)}" y2="${h - 4}" stroke="#8F6A1E" stroke-width="1" stroke-dasharray="3,3" opacity="0.6"/>`;
  }
  const summaryParts = [];
  rows.forEach((item, idx) => {
    const y = barPadTop + idx * barRowH;
    const pct = Math.max(0, Math.min(maxPct, getPct(item)));
    const fillW = Math.max(pct > 0 ? 4 : 0, (pct / maxPct) * trackW);
    const color = sanitizeColor(item.player.color);
    const shortName = item.player.name.length > 13 ? item.player.name.slice(0, 12) + '…' : item.player.name;
    const valText = getValText(item);
    summaryParts.push(`${item.player.name}: ${valText}`);
    body += `<text x="${labelW - 8}" y="${y + textY}" text-anchor="end" font-size="11.5" font-weight="600" fill="var(--ink)">${escapeHtml(shortName)}</text>`;
    body += `<rect x="${labelW}" y="${y + rectY}" width="${trackW}" height="${rectH}" rx="4" fill="var(--chart-track, rgba(42,38,32,0.09))"/>`;
    if (fillW > 0) {
      const strokeAttr = color.toLowerCase() === '#e8dcc0' ? ' stroke="rgba(42,38,32,0.45)" stroke-width="1"' : '';
      body += `<rect x="${labelW}" y="${y + rectY}" width="${fillW.toFixed(1)}" height="${rectH}" rx="4" fill="${color}" opacity="0.92"${strokeAttr}/>`;
    }
    body += `<text x="${labelW + trackW + 8}" y="${y + textY}" font-size="11" font-weight="700" fill="var(--ink)">${escapeHtml(valText)}</text>`;
  });
  const fallbackTitle = t('chartBarFallbackTitle');
  const chartLabel = `${ariaTitle || fallbackTitle}: ${summaryParts.join('; ')}`;
  return `<svg class="stats-svg-chart" viewBox="0 0 ${barW} ${h}" role="img" aria-label="${escapeHtml(chartLabel)}">${body}</svg>`;
}

export function buildColorUsageCardHtml(games = [], precomputedColorStats = null) {
  const colorStatsData = precomputedColorStats || computeColorStats(games);
  if (!colorStatsData.colors.length) return '';
  const colorBarLabel = c => `${tColor(c)} [${tColorAbbr(c)}]`;
  const cRowsUsage = [...colorStatsData.colors]
    .sort((a, b) => (b.gamesPlayed - a.gamesPlayed) || (b.wins - a.wins))
    .map(c => ({ player: { name: colorBarLabel(c), color: c.hex }, stats: c }));
  const maxUses = Math.max(1, ...colorStatsData.colors.map(c => c.gamesPlayed));
  const colorUsageSvg = buildStatBarSvg(
    cRowsUsage,
    x => x.stats.gamesPlayed,
    x => `${x.stats.gamesPlayed}× · ${x.stats.goalPct.toFixed(0)}% ${t('chartMetaWord')}`,
    maxUses,
    null
  );
  return `<div class="stats-chart-card">
    <div class="stats-chart-title">${escapeHtml(t('chartColorUsage'))}</div>
    <div class="stats-chart-sub">${escapeHtml(t('chartColorUsageSubPrefix'))} ${colorStatsData.colors.map(c => `${escapeHtml(tColor(c))}: ${escapeHtml(c.topPlayerName || '—')} (${c.topPlayerGames})`).slice(0, 4).join(' · ')}</div>
    ${colorUsageSvg}
  </div>`;
}

export function buildStatsChartsHtml(playerStats, games = [], opts = {}) {
  const active = playerStats.filter(item => item.stats.gamesPlayed > 0);
  if (!active.length || !games.length) return '';

  const totalGames = games.length;
  const byWins = [...active].sort((a, b) => (b.stats.wins - a.stats.wins) || (b.stats.winPct - a.stats.winPct));
  const byWinPct = [...active].sort((a, b) => (b.stats.winPct - a.stats.winPct) || (b.stats.wins - a.stats.wins));
  const byGoal = [...active].sort((a, b) => (b.stats.goalPct - a.stats.goalPct) || (b.stats.avgPoints - a.stats.avgPoints));

  const expCounts = new Map();
  games.forEach(g => {
    const label = g.expansion || 'Catán Estándar';
    expCounts.set(label, (expCounts.get(label) || 0) + 1);
  });
  const topExp = [...expCounts.entries()].sort((a, b) => b[1] - a[1])[0];
  const avgGoalAll = active.reduce((acc, x) => acc + x.stats.goalPct, 0) / active.length;
  const topLeader = byWins[0];

  const vpUnit = getLang() === 'en' ? 'VP' : 'PV';
  const kpiHtml = `<div class="stats-kpi-strip">
    <div class="stats-kpi-card"><span class="stats-kpi-label">${escapeHtml(t('kpiGames'))}</span><b class="stats-kpi-value">${totalGames}</b></div>
    <div class="stats-kpi-card"><span class="stats-kpi-label">${escapeHtml(t('kpiLeader'))}</span><b class="stats-kpi-value">${escapeHtml(topLeader.player.name)} (${topLeader.stats.wins})</b></div>
    <div class="stats-kpi-card"><span class="stats-kpi-label">${escapeHtml(t('kpiAvgGoal'))}</span><b class="stats-kpi-value">${avgGoalAll.toFixed(1)}%</b></div>
    <div class="stats-kpi-card"><span class="stats-kpi-label">${escapeHtml(t('kpiFavMode'))}</span><b class="stats-kpi-value">${escapeHtml(topExp ? tExpansion(topExp[0]) : '—')}</b></div>
  </div>`;

  // 1. Gráficas horizontales: Tasa de Victoria + Rendimiento Promedio
  const winnersByWinPct = byWinPct.filter(x => x.stats.wins > 0);
  const zeroWinCount = active.length - winnersByWinPct.length;
  const winChartSub = winnersByWinPct.length > 0
    ? (zeroWinCount > 0 ? t('chartWinRateSubSome', { n: zeroWinCount }) : t('chartWinRateSubAll'))
    : '';
  const winChartSvg = winnersByWinPct.length > 0
    ? buildStatBarSvg(
      winnersByWinPct,
      x => x.stats.winPct,
      x => `${x.stats.winPct.toFixed(0)}% (${x.stats.wins}/${x.stats.gamesPlayed})`,
      100,
      null,
      t('chartWinPct')
    )
    : `<div class="h2h-empty">${escapeHtml(t('chartWinRateEmpty'))}</div>`;

  const maxGoal = Math.max(110, ...byGoal.map(x => Math.ceil(x.stats.goalPct / 10) * 10));
  const goalChartSvg = buildStatBarSvg(
    byGoal,
    x => x.stats.goalPct,
    x => `${x.stats.goalPct.toFixed(0)}% · ${x.stats.avgPoints.toFixed(1)} ${vpUnit}`,
    maxGoal,
    100,
    t('chartGoalPct')
  );

  // 2. Gráfica de tendencia: evolución de % Meta PV por partida (últimas 15 partidas)
  let trendCardHtml = '';
  if (games.length >= 2) {
    const chrono = [...games]
      .sort((a, b) => (a.date || '').localeCompare(b.date || ''))
      .slice(-15);
    const padL = 44, padR = 20, padT = 16, padB = 26;
    const plotW = 740, plotH = 158;
    const svgW = padL + plotW + padR;
    const svgH = padT + plotH + padB;

    const series = active.map(({ player }) => {
      const pts = [];
      chrono.forEach((g, idx) => {
        const entry = g.entries.find(e => e.playerId === player.id);
        if (!entry) return;
        const target = (g.targetVp || 10) + (entry.botaVieja ? 1 : 0);
        const pct = target > 0 ? ((entry.points || 0) / target) * 100 : 0;
        pts.push({ idx, pct, points: entry.points || 0, date: g.date || `#${idx + 1}`, winner: !!entry.winner });
      });
      return { player, pts };
    }).filter(s => s.pts.length > 0);

    const maxY = Math.max(110, ...series.flatMap(s => s.pts.map(p => Math.ceil(p.pct / 10) * 10)));
    const xAt = (idx) => padL + (chrono.length === 1 ? plotW / 2 : (idx / (chrono.length - 1)) * plotW);
    const yAt = (val) => padT + plotH - (Math.max(0, Math.min(maxY, val)) / maxY) * plotH;

    let grid = '';
    [0, 50, 100].forEach(tick => {
      if (tick > maxY) return;
      const y = yAt(tick);
      const isGoal = tick === 100;
      grid += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${padL + plotW}" y2="${y.toFixed(1)}" stroke="${isGoal ? 'var(--brass-dark)' : 'var(--chart-grid, rgba(42,38,32,0.14))'}" stroke-width="${isGoal ? '1.3' : '1'}" ${isGoal ? 'stroke-dasharray="4,3"' : ''}/>`;
      grid += `<text x="${padL - 6}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" font-size="10" fill="${isGoal ? 'var(--brass-dark)' : 'var(--ink-soft)'}" font-weight="${isGoal ? '700' : '500'}">${tick}%</text>`;
    });

    chrono.forEach((g, idx) => {
      if (chrono.length > 8 && idx !== 0 && idx !== chrono.length - 1 && idx % 2 !== 0) return;
      const x = xAt(idx);
      const lbl = g.date ? g.date.slice(5) : `#${idx + 1}`;
      grid += `<text x="${x.toFixed(1)}" y="${svgH - 6}" text-anchor="middle" font-size="9.5" fill="var(--ink-soft)">${escapeHtml(lbl)}</text>`;
    });

    let lines = '';
    series.forEach(({ player, pts }) => {
      const color = sanitizeColor(player.color);
      if (pts.length >= 2) {
        const d = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xAt(p.idx).toFixed(1)},${yAt(p.pct).toFixed(1)}`).join(' ');
        lines += `<path d="${d}" fill="none" stroke="${color}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" opacity="0.9"/>`;
      }
      pts.forEach(p => {
        lines += `<circle cx="${xAt(p.idx).toFixed(1)}" cy="${yAt(p.pct).toFixed(1)}" r="${p.winner ? '4.4' : '3.2'}" fill="${color}" stroke="${p.winner ? '#FFFDF5' : 'none'}" stroke-width="1.4"><title>${escapeHtml(player.name)} (${escapeHtml(p.date)}): ${p.points} PV (${p.pct.toFixed(0)}%)${p.winner ? ' 🏆' : ''}</title></circle>`;
      });
    });

    const legendHtml = series.map(({ player }) =>
      `<span class="stats-chart-legend-item"><span class="color-dot" style="background:${sanitizeColor(player.color)}"></span>${escapeHtml(player.name)}</span>`
    ).join('');

    trendCardHtml = `<div class="stats-chart-card stats-chart-card--wide">
      <div class="stats-chart-title">${escapeHtml(t('chartTrend', { n: chrono.length }))}</div>
      <svg class="stats-svg-chart" viewBox="0 0 ${svgW} ${svgH}" role="img" aria-label="${escapeHtml(t('chartTrend', { n: chrono.length }))}">${grid}${lines}</svg>
      <div class="stats-chart-legend">${legendHtml}</div>
    </div>`;
  }

  // 3. Estadísticas globales por color de ficha (independiente del jugador)
  const colorStatsData = opts.colorStatsData || computeColorStats(games);
  let colorWinCardHtml = '';
  let colorUsageCardHtml = '';
  if (colorStatsData.colors.length > 0) {
    const colorBarLabel = c => `${tColor(c)} [${tColorAbbr(c)}]`;
    const cRowsWin = colorStatsData.colors.map(c => ({ player: { name: colorBarLabel(c), color: c.hex }, stats: c }));
    const colorWinSvg = buildStatBarSvg(
      cRowsWin,
      x => x.stats.winPct,
      x => `${x.stats.winPct.toFixed(0)}% (${x.stats.wins}/${x.stats.gamesPlayed})`,
      100,
      null
    );
    const untaggedHint = colorStatsData.untaggedEntries > 0
      ? t('chartUntagged', { n: colorStatsData.untaggedEntries })
      : '';
    const topWinnerColor = colorStatsData.colors[0];
    colorWinCardHtml = `<div class="stats-chart-card">
      <div class="stats-chart-title">${escapeHtml(t('chartColorWins'))}</div>
      <div class="stats-chart-sub">${t('chartColorLeader', { name: escapeHtml(tColor(topWinnerColor)), pct: topWinnerColor.winPct.toFixed(0) })}${escapeHtml(untaggedHint)}</div>
      ${colorWinSvg}
    </div>`;
    if (!opts.omitColorUsage) {
      colorUsageCardHtml = buildColorUsageCardHtml(games, colorStatsData);
    }
  }

  const winRateCardHtml = `<div class="stats-chart-card">
      <div class="stats-chart-title">${escapeHtml(t('chartWinRate'))}</div>
      ${winChartSub ? `<div class="stats-chart-sub">${escapeHtml(winChartSub)}</div>` : ''}
      ${winChartSvg}
    </div>`;
  const goalCardHtml = `<div class="stats-chart-card">
      <div class="stats-chart-title">${escapeHtml(t('chartAvgGoal'))}</div>
      ${goalChartSvg}
    </div>`;

  // Stack win-rate + color-wins on the left so their combined height balances the taller all-players goal card on the right
  const leftStackHtml = colorWinCardHtml
    ? `<div class="stats-col-stack">${winRateCardHtml}${colorWinCardHtml}</div>`
    : winRateCardHtml;

  return `${kpiHtml}<div class="stats-charts-grid">
    ${leftStackHtml}
    ${goalCardHtml}
    ${colorUsageCardHtml}
    ${trendCardHtml}
  </div>`;
}

export function computePlayerColorMatrix(players = [], games = []) {
  const usedColorIds = new Set();
  const byPlayer = new Map();
  (games || []).forEach(g => {
    (g.entries || []).forEach(e => {
      const meta = getPieceColorMeta(e.pieceColor);
      if (!meta || !e.playerId) return;
      usedColorIds.add(meta.id);
      if (!byPlayer.has(e.playerId)) byPlayer.set(e.playerId, new Map());
      const pMap = byPlayer.get(e.playerId);
      const cell = pMap.get(meta.id) || { games: 0, wins: 0, sumPoints: 0 };
      cell.games++;
      if (e.winner) cell.wins++;
      cell.sumPoints += (e.points || 0);
      pMap.set(meta.id, cell);
    });
  });

  const colors = CATAN_PIECE_COLORS.filter(c => usedColorIds.has(c.id));
  const rows = (players || [])
    .filter(p => byPlayer.has(p.id))
    .map(p => {
      const raw = byPlayer.get(p.id);
      const cells = {};
      let totalGames = 0;
      let totalWins = 0;
      colors.forEach(c => {
        const d = raw.get(c.id);
        if (d) {
          totalGames += d.games;
          totalWins += d.wins;
        }
        cells[c.id] = d
          ? { games: d.games, wins: d.wins, winPct: (d.wins / d.games) * 100, avgPoints: d.sumPoints / d.games }
          : null;
      });
      return { player: p, cells, totalGames, totalWins };
    })
    .sort((a, b) => (b.totalGames - a.totalGames) || (b.totalWins - a.totalWins) || a.player.name.localeCompare(b.player.name));

  return { colors, rows };
}

export function computeHeadToHead(playerAId, playerBId, games = []) {
  const res = {
    sharedGames: 0,
    aAhead: 0, bAhead: 0, ties: 0,
    aWins: 0, bWins: 0, otherWins: 0,
    aAvgPts: 0, bAvgPts: 0,
    aGoalPct: 0, bGoalPct: 0,
    recentDuels: []
  };
  if (!playerAId || !playerBId || playerAId === playerBId) return res;
  let sumAPts = 0, sumBPts = 0, sumAGoal = 0, sumBGoal = 0;
  (games || []).forEach(g => {
    const eA = (g.entries || []).find(e => e.playerId === playerAId);
    const eB = (g.entries || []).find(e => e.playerId === playerBId);
    if (!eA || !eB) return;
    res.sharedGames++;
    const baseVp = g.targetVp || 10;
    const ptsA = eA.points || 0;
    const ptsB = eB.points || 0;
    sumAPts += ptsA;
    sumBPts += ptsB;
    const tgtA = baseVp + (eA.botaVieja ? 1 : 0);
    const tgtB = baseVp + (eB.botaVieja ? 1 : 0);
    if (tgtA > 0) sumAGoal += (ptsA / tgtA) * 100;
    if (tgtB > 0) sumBGoal += (ptsB / tgtB) * 100;

    if (eA.winner) res.aWins++;
    else if (eB.winner) res.bWins++;
    else res.otherWins++;

    if (eA.winner && !eB.winner) res.aAhead++;
    else if (eB.winner && !eA.winner) res.bAhead++;
    else if (ptsA > ptsB) res.aAhead++;
    else if (ptsB > ptsA) res.bAhead++;
    else res.ties++;

    res.recentDuels.push({
      date: g.date || '',
      expansion: g.expansion || 'Catán Estándar',
      boardLabel: g.boardId ? tTemplateLabel(g.boardId) : (g.boardName || ''),
      ptsA,
      ptsB,
      winA: !!eA.winner,
      winB: !!eB.winner
    });
  });
  res.recentDuels.sort((x, y) => (y.date || '').localeCompare(x.date || ''));
  if (res.sharedGames > 0) {
    res.aAvgPts = sumAPts / res.sharedGames;
    res.bAvgPts = sumBPts / res.sharedGames;
    res.aGoalPct = sumAGoal / res.sharedGames;
    res.bGoalPct = sumBGoal / res.sharedGames;
  }
  return res;
}

export function buildPlayerColorMatrixHtml(players, games) {
  const { colors, rows } = computePlayerColorMatrix(players, games);
  if (!colors.length || !rows.length) return '';

  const headCols = colors.map(c =>
    `<th class="cell-center" title="${escapeHtml(tColor(c))}"><span class="color-dot piece-color-dot" style="background:${c.hex}"></span><span>${escapeHtml(tColor(c))}</span><span class="color-abbr-tag">${escapeHtml(tColorAbbr(c))}</span></th>`
  ).join('');

  const bodyRows = rows.map(({ player, cells }) => {
    const tds = colors.map(c => {
      const d = cells[c.id];
      if (!d) return `<td class="cell-center matrix-cell-empty">—</td>`;
      const strong = d.wins > 0 && d.winPct >= 50 ? ' matrix-cell-strong' : '';
      const tip = `${player.name} (${tColor(c)}): ${d.wins}/${d.games} (${d.winPct.toFixed(0)}%) · ${d.avgPoints.toFixed(1)}`;
      return `<td class="cell-center${strong}" title="${escapeHtml(tip)}"><b>${d.wins}/${d.games}</b><span class="matrix-pct">${d.winPct.toFixed(0)}%</span></td>`;
    }).join('');
    return `<tr><td><span class="color-dot" style="background:${sanitizeColor(player.color)}"></span>${escapeHtml(player.name)}</td>${tds}</tr>`;
  }).join('');

  return `<div class="stats-chart-card">
    <div class="stats-chart-title">${escapeHtml(t('matrixTitle'))}</div>
    <div class="stats-chart-sub">${escapeHtml(t('matrixSub'))}</div>
    <div class="matrix-wrap"><table class="data-table matrix-table"><thead><tr><th>${escapeHtml(t('colPlayer'))}</th>${headCols}</tr></thead><tbody>${bodyRows}</tbody></table></div>
  </div>`;
}

export function buildHeadToHeadHtml(players, games, h2hState) {
  if (!players || players.length < 2 || !games || !games.length) return '';
  const ids = players.map(p => p.id);
  let aId = ids.includes(h2hState.a) ? h2hState.a : ids[0];
  let bId = (ids.includes(h2hState.b) && h2hState.b !== aId) ? h2hState.b : (ids.find(id => id !== aId) || '');
  h2hState.a = aId;
  h2hState.b = bId;

  const pA = players.find(p => p.id === aId);
  const pB = players.find(p => p.id === bId);
  const h = computeHeadToHead(aId, bId, games);

  const optsFor = (selectedId, excludeId) => players.map(p =>
    `<option value="${escapeHtml(p.id)}" ${p.id === selectedId ? 'selected' : ''} ${p.id === excludeId ? 'disabled' : ''}>${escapeHtml(p.name)}</option>`
  ).join('');

  let bodyHtml = '';
  if (h.sharedGames === 0) {
    bodyHtml = `<div class="h2h-empty">${t('h2hEmpty', { a: escapeHtml(pA.name), b: escapeHtml(pB.name) })}</div>`;
  } else {
    const colA = sanitizeColor(pA.color);
    const colB = sanitizeColor(pB.color);
    const total = h.sharedGames;
    const wA = (h.aAhead / total) * 320;
    const wTie = (h.ties / total) * 320;
    const wB = (h.bAhead / total) * 320;
    const barSvg = `<svg class="h2h-bar-svg" viewBox="0 0 320 18" preserveAspectRatio="none" role="img" aria-label="${escapeHtml(t('h2hTitle'))}">
      <rect x="0" y="2" width="320" height="14" rx="7" fill="rgba(42,38,32,0.12)"/>
      ${wA > 0 ? `<rect x="0" y="2" width="${wA.toFixed(1)}" height="14" rx="4" fill="${colA}"/>` : ''}
      ${wTie > 0 ? `<rect x="${wA.toFixed(1)}" y="2" width="${wTie.toFixed(1)}" height="14" fill="#9A8F7A"/>` : ''}
      ${wB > 0 ? `<rect x="${(wA + wTie).toFixed(1)}" y="2" width="${wB.toFixed(1)}" height="14" rx="4" fill="${colB}"/>` : ''}
    </svg>`;

    const recentList = (h.recentDuels || []).slice(0, 5);
    const recentHtml = recentList.length > 0 ? `
      <div class="h2h-recent">
        <div class="h2h-recent-title">${escapeHtml(t('h2hRecentTitle'))}</div>
        ${recentList.map(d => {
          const scoreA = `${d.winA ? '🏆 ' : ''}${d.ptsA}`;
          const scoreB = `${d.ptsB}${d.winB ? ' 🏆' : ''}`;
          const clsA = (d.winA || (!d.winB && d.ptsA > d.ptsB)) ? ' class="h2h-score-lead"' : '';
          const clsB = (d.winB || (!d.winA && d.ptsB > d.ptsA)) ? ' class="h2h-score-lead"' : '';
          const meta = d.boardLabel || tExpansion(d.expansion);
          return `<div class="h2h-recent-row">
            <span class="h2h-recent-date">${escapeHtml(d.date || t('noDate'))}</span>
            <span class="h2h-recent-mode" title="${escapeHtml(tExpansion(d.expansion))}">${escapeHtml(meta)}</span>
            <span class="h2h-recent-score"><b${clsA}>${scoreA}</b> – <b${clsB}>${scoreB}</b></span>
          </div>`;
        }).join('')}
      </div>` : '';

    bodyHtml = `
      <div class="h2h-headline">
        <span><span class="color-dot" style="background:${colA}"></span><b>${escapeHtml(pA.name)}</b> (${h.aAhead})</span>
        <span class="h2h-vs-count">${h.sharedGames} ${h.sharedGames === 1 ? t('h2hDuelSingular') : t('h2hDuelPlural')}${h.ties ? t('h2hTies', { n: h.ties }) : ''}</span>
        <span>(${h.bAhead}) <b>${escapeHtml(pB.name)}</b><span class="color-dot h2h-dot-right" style="background:${colB}"></span></span>
      </div>
      ${barSvg}
      <div class="h2h-summary-grid">
        <div class="h2h-stat-box"><span>${escapeHtml(t('h2hDirectWins'))}</span><b>${h.aWins} – ${h.bWins}</b>${h.otherWins ? `<small>${escapeHtml(t('h2hOtherWinner', { n: h.otherWins }))}</small>` : ''}</div>
        <div class="h2h-stat-box"><span>${escapeHtml(t('h2hAvgVp'))}</span><b>${h.aAvgPts.toFixed(1)} – ${h.bAvgPts.toFixed(1)}</b></div>
        <div class="h2h-stat-box"><span>${escapeHtml(t('h2hAvgGoal'))}</span><b>${h.aGoalPct.toFixed(0)}% – ${h.bGoalPct.toFixed(0)}%</b></div>
      </div>
      ${recentHtml}`;
  }

  return `<div class="stats-chart-card" id="statsH2HCard">
    <div class="stats-chart-title">${escapeHtml(t('h2hTitle'))}</div>
    <div class="stats-chart-sub">${escapeHtml(t('h2hSub'))}</div>
    <div class="h2h-pickers">
      <select id="h2hSelectA" aria-label="${escapeHtml(t('colPlayer'))} A">${optsFor(aId, bId)}</select>
      <span class="h2h-vs">vs</span>
      <select id="h2hSelectB" aria-label="${escapeHtml(t('colPlayer'))} B">${optsFor(bId, aId)}</select>
    </div>
    ${bodyHtml}
  </div>`;
}

export function getVisibleStatsColumns(filteredGames = [], filters = {}) {
  const exp = (filters && filters.expansion) || '';
  const exps = new Set((filteredGames || []).map(g => g.expansion || 'Catán Estándar'));
  const isCycExp = e => e === 'Ciudades y Caballeros' || e === 'Ciudades y Caballeros + Navegantes' || e === 'Ciudades y Caballeros + Mercaderes y Bárbaros' || e === 'Personalizado';
  const isNavExp = e => e === 'Navegantes' || e === 'Ciudades y Caballeros + Navegantes' || e === 'Navegantes + Mercaderes y Bárbaros' || e === 'Personalizado';

  const isEpOnly = exp === 'Exploradores y Piratas' || (filteredGames.length > 0 && [...exps].every(e => e === 'Exploradores y Piratas'));
  const isCycOnly = exp === 'Ciudades y Caballeros' || exp === 'Ciudades y Caballeros + Navegantes' || exp === 'Ciudades y Caballeros + Mercaderes y Bárbaros'
    || (filteredGames.length > 0 && [...exps].every(e => e === 'Ciudades y Caballeros' || e === 'Ciudades y Caballeros + Navegantes' || e === 'Ciudades y Caballeros + Mercaderes y Bárbaros'));

  const showCyC = exp ? isCycExp(exp) : (filteredGames.length === 0 || [...exps].some(isCycExp));
  const showNav = exp ? isNavExp(exp) : (filteredGames.length === 0 || [...exps].some(isNavExp));
  const showEpMissions = isEpOnly || filteredGames.some(g => g.expansion === 'Exploradores y Piratas' || (g.entries || []).some(e => (e.missionVp || 0) > 0 || (e.missionBonuses || 0) > 0));
  const showDevCards = !isCycOnly && !isEpOnly;
  const showLongestRoad = !isEpOnly;
  const hasEntreAmigos = filteredGames.length === 0 || filteredGames.some(g => g.entreAmigos || (g.entries || []).some(e => (e.entreAmigos || 0) > 0));
  const hasPortCaptain = filteredGames.length === 0 || filteredGames.some(g => g.portCaptain || (g.entries || []).some(e => e.portCaptain));
  const hasBotaVieja = filteredGames.length === 0 || filteredGames.some(g => g.botaVieja || (g.entries || []).some(e => e.botaVieja));
  const showPortCaptain = !isEpOnly && hasPortCaptain;
  const showBotaVieja = !isEpOnly && hasBotaVieja;

  const cols = [
    { key: 'name', label: t('colPlayer'), sortable: true, render: (p) => `<td><button type="button" class="stats-player-link" data-open-player-profile="${escapeHtml(p.id)}" title="${escapeHtml(t('profileOpenTitle', { name: p.name }))}">${renderPlayerAvatarHtml(p, { size: 'sm' })}<span>${escapeHtml(p.name)}</span></button></td>` },
    { key: 'favoriteColor', label: t('colFavColor'), sortable: false,
      render: (p, s) => {
        const fav = s.favoriteColor;
        const best = s.bestColor;
        const favName = fav ? tColor(fav) : '';
        const bestName = best ? tColor(best) : '';
        const tip = fav
          ? `${favName} (${fav.wins}/${fav.games})${best ? ` · ★ ${bestName} (${best.winPct.toFixed(0)}%)` : ''}`
          : t('statsNoColorsYet');
        return fav
          ? `<td class="fav-color-cell" title="${escapeHtml(tip)}"><span class="color-dot" style="background:${fav.hex}"></span>${escapeHtml(favName)} <span class="stat-sub-pct">(${fav.games})</span></td>`
          : `<td class="fav-color-cell" title="${escapeHtml(tip)}">—</td>`;
      }
    },
    { key: 'gamesPlayed', label: t('colGames'), sortable: true, render: (p, s) => `<td>${s.gamesPlayed}</td>` },
    { key: 'wins', label: t('colWins'), sortable: true, render: (p, s) => `<td>${s.wins}</td>` },
    { key: 'winPct', label: t('colWinPct'), sortable: true, render: (p, s) => `<td>${s.winPct.toFixed(0)}%</td>` },
    { key: 'goalPct', label: t('colGoalPct'), sortable: true, render: (p, s) => `<td><b>${s.goalPct.toFixed(1)}%</b></td>` },
    { key: 'avgPoints', label: t('colAvgPts'), sortable: true, render: (p, s) => `<td>${s.avgPoints.toFixed(1)}</td>` },
    { key: 'totalCities', label: isEpOnly ? t('colHarborSett') : t('colCities'), sortable: true, render: (p, s) => `<td>${s.totalCities}</td>` },
    { key: 'totalSettlements', label: t('colSettlements'), sortable: true,
      render: (p, s) => `<td>${s.totalSettlements} <span class="stat-sub-built">(${s.totalSettlementsBuilt})</span></td>`
    }
  ];

  if (showCyC) {
    cols.push(
      { key: 'totalMetropolis', label: t('colMetropolis'), sortable: true, render: (p, s) => `<td>${s.totalMetropolis}</td>` },
      { key: 'totalCampeador', label: t('colCampeador'), sortable: true, render: (p, s) => `<td>${s.totalCampeador}</td>` }
    );
  }
  if (showEpMissions) {
    cols.push(
      { key: 'totalMissionVp', label: t('colMissionVp'), sortable: true, render: (p, s) => `<td>${s.totalMissionVp || 0}</td>` },
      { key: 'totalMissionBonuses', label: t('colMissionBonuses'), sortable: true, render: (p, s) => `<td>${s.totalMissionBonuses || 0}</td>` }
    );
  }
  if (hasEntreAmigos) {
    cols.push({ key: 'totalEntreAmigos', label: t('colEntreAmigos'), sortable: true, render: (p, s) => `<td>${s.totalEntreAmigos || 0}</td>` });
  }
  if (showNav) {
    cols.push({ key: 'totalForeignIslands', label: t('colForeignIslands'), sortable: true, render: (p, s) => `<td>${s.totalForeignIslands}</td>` });
  }
  if (showCyC) {
    cols.push(
      { key: 'totalMerchants', label: t('colMerchants'), sortable: true, render: (p, s) => `<td>${s.totalMerchants}</td>` },
      { key: 'totalImprenta', label: t('colImprenta'), sortable: true, render: (p, s) => `<td>${s.totalImprenta}</td>` },
      { key: 'totalConstitucion', label: t('colConstitucion'), sortable: true, render: (p, s) => `<td>${s.totalConstitucion}</td>` }
    );
  }
  if (showDevCards) {
    cols.push(
      { key: 'totalKnights', label: t('colKnights'), sortable: true, render: (p, s) => `<td>${s.totalKnights}</td>` },
      { key: 'totalMonopolies', label: t('colMonopolies'), sortable: true, render: (p, s) => `<td>${s.totalMonopolies}</td>` },
      { key: 'totalInventions', label: t('colInventions'), sortable: true, render: (p, s) => `<td>${s.totalInventions}</td>` },
      { key: 'totalRoadCards', label: t('colRoadCards'), sortable: true, render: (p, s) => `<td>${s.totalRoadCards || 0}</td>` },
      { key: 'totalVpDev', label: t('colVpDev'), sortable: true, render: (p, s) => `<td>${s.totalVpDev}</td>` },
      { key: 'totalDev', label: t('colDevTotal'), sortable: true, render: (p, s) => `<td>${s.totalDev}</td>` }
    );
  }
  if (showLongestRoad) {
    cols.push({ key: 'longestRoads', label: '🛣️', sortable: true, title: t('colLongestRoad'), render: (p, s) => `<td>${s.longestRoads}</td>` });
  }
  if (showDevCards) {
    cols.push({ key: 'largestArmies', label: '⚔️', sortable: true, title: t('colLargestArmy'), render: (p, s) => `<td>${s.largestArmies}</td>` });
  }
  if (showPortCaptain) {
    cols.push({ key: 'portCaptains', label: '⚓', sortable: true, title: t('colPortCaptain'), render: (p, s) => `<td>${s.portCaptains}</td>` });
  }
  if (showBotaVieja) {
    cols.push({
      key: 'totalBotaVieja',
      label: '👢',
      sortable: true,
      title: t('colBootAggTitle'),
      render: (p, s) => {
        const n = s.totalBotaVieja || 0;
        const w = s.botaViejaWins || 0;
        const cellTitle = w > 0 ? t('colBootCellWinsTitle', { n, w }) : t('colBootCellTitle', { n });
        return `<td title="${escapeHtml(cellTitle)}">${n}${w > 0 ? ` <span class="stat-sub-pct">(🏆${w})</span>` : ''}</td>`;
      }
    });
  }
  return cols;
}

export function buildGlobalDiceCardHtml(games = []) {
  const withDice = (games || []).filter(g => g && g.diceLog && g.diceLog.total > 0 && g.diceLog.counts);
  if (!withDice.length) return '';
  const counts = { 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0, 10: 0, 11: 0, 12: 0 };
  let total = 0;
  withDice.forEach(g => {
    for (let n = 2; n <= 12; n++) {
      const v = Math.max(0, parseInt(g.diceLog.counts[n], 10) || 0);
      counts[n] += v;
      total += v;
    }
  });
  if (total <= 0) return '';
  const nums = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const hotNum = nums.reduce((best, n) => (counts[n] > counts[best] ? n : best), 7);
  const coldNum = nums.reduce((best, n) => (counts[n] < counts[best] ? n : best), 2);
  const sevensPct = ((counts[7] / total) * 100).toFixed(1);
  return `<div class="stats-chart-card stats-chart-card--wide mb-14">
    <div class="stats-chart-title">${escapeHtml(t('statsDiceTitle'))}</div>
    <div class="stats-chart-sub">${escapeHtml(t('statsDiceSub', {
      total,
      games: withDice.length,
      hot: hotNum,
      hotCount: counts[hotNum],
      cold: coldNum,
      coldCount: counts[coldNum],
      sevensPct
    }))}</div>
    ${buildDiceDistSvg(counts, total)}
  </div>`;
}

export function computePlayerProfile(playerId, gamesSource = null, allPlayers = null) {
  const playersList = Array.isArray(allPlayers) ? allPlayers : (appState.players || []);
  const player = playersList.find(p => p.id === playerId) || null;
  const source = Array.isArray(gamesSource) ? gamesSource : (appState.games || []);
  const played = source
    .filter(g => Array.isArray(g.entries) && g.entries.some(e => e.playerId === playerId))
    .slice()
    .sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')) || String(a.id || '').localeCompare(String(b.id || '')));

  const stats = computePlayerStats(playerId, played);

  let bestWinStreak = 0;
  let runningStreak = 0;
  const expMap = new Map();
  const rivalMap = new Map();

  played.forEach(g => {
    const mine = g.entries.find(e => e.playerId === playerId);
    if (!mine) return;
    if (mine.winner) {
      runningStreak++;
      if (runningStreak > bestWinStreak) bestWinStreak = runningStreak;
    } else {
      runningStreak = 0;
    }

    const expKey = g.expansion || 'Catán Estándar';
    if (!expMap.has(expKey)) expMap.set(expKey, { expansion: expKey, games: 0, wins: 0, totalPoints: 0 });
    const ex = expMap.get(expKey);
    ex.games++;
    if (mine.winner) ex.wins++;
    ex.totalPoints += (mine.points || 0);

    g.entries.forEach(other => {
      if (!other || other.playerId === playerId) return;
      if (!rivalMap.has(other.playerId)) {
        const op = playersList.find(pl => pl.id === other.playerId);
        rivalMap.set(other.playerId, {
          id: other.playerId,
          name: op ? op.name : (other.name || other.playerName || '?'),
          color: op ? op.color : '',
          games: 0,
          playerWins: 0,
          rivalWins: 0
        });
      }
      const r = rivalMap.get(other.playerId);
      r.games++;
      if (mine.winner) r.playerWins++;
      if (other.winner) r.rivalWins++;
    });
  });

  const currentWinStreak = runningStreak;
  const byExpansion = [...expMap.values()].map(ex => ({
    ...ex,
    winPct: ex.games > 0 ? (ex.wins / ex.games) * 100 : 0,
    avgPoints: ex.games > 0 ? ex.totalPoints / ex.games : 0
  })).sort((a, b) => (b.winPct - a.winPct) || (b.wins - a.wins) || (b.games - a.games));

  const bestExpansion = byExpansion.find(ex => ex.wins > 0) || byExpansion[0] || null;
  const rivals = [...rivalMap.values()];
  const nemesis = rivals
    .filter(r => r.rivalWins > 0)
    .sort((a, b) => (b.rivalWins - a.rivalWins) || ((b.rivalWins / b.games) - (a.rivalWins / a.games)) || (b.games - a.games))[0] || null;
  const favoriteRival = rivals
    .filter(r => r.playerWins > 0)
    .sort((a, b) => (b.playerWins - a.playerWins) || ((b.playerWins / b.games) - (a.playerWins / a.games)) || (b.games - a.games))[0] || null;

  const recentGames = played.slice(-6).reverse().map(g => {
    const mine = g.entries.find(e => e.playerId === playerId);
    return {
      id: g.id,
      date: g.date || '',
      expansion: g.expansion || 'Catán Estándar',
      points: mine ? (mine.points || 0) : 0,
      targetVp: (g.targetVp || 10) + (mine && mine.botaVieja ? 1 : 0),
      winner: !!(mine && mine.winner),
      pieceColor: mine ? (mine.pieceColor || '') : ''
    };
  });

  const trendPoints = played.slice(-20).map(g => {
    const mine = g.entries.find(e => e.playerId === playerId);
    const pts = mine ? (mine.points || 0) : 0;
    const tgt = (g.targetVp || 10) + (mine && mine.botaVieja ? 1 : 0);
    return {
      date: g.date || '',
      points: pts,
      targetVp: tgt,
      pct: tgt > 0 ? Math.round((pts / tgt) * 100) : 0,
      winner: !!(mine && mine.winner)
    };
  });

  return {
    player,
    stats,
    currentWinStreak,
    bestWinStreak,
    bestExpansion,
    byExpansion,
    nemesis,
    favoriteRival,
    recentGames,
    trendPoints
  };
}

export function buildPlayerTrendSvg(trendPoints) {
  if (!Array.isArray(trendPoints) || trendPoints.length < 2) return '';
  const W = 420, H = 118, padL = 34, padR = 14, padT = 14, padB = 22;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const maxPct = Math.max(105, ...trendPoints.map(pt => pt.pct || 0));
  const xOf = (i) => padL + (i / Math.max(1, trendPoints.length - 1)) * plotW;
  const yOf = (pct) => padT + plotH - (Math.max(0, Math.min(maxPct, pct)) / maxPct) * plotH;
  const y100 = yOf(100);
  const coords = trendPoints.map((pt, i) => ({ ...pt, x: xOf(i), y: yOf(pt.pct) }));
  const polyPts = coords.map(c => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
  const areaPts = `${padL},${padT + plotH} ${polyPts} ${(padL + plotW).toFixed(1)},${padT + plotH}`;
  const circles = coords.map(c => {
    const tip = `${c.date || '—'} · ${c.points}/${c.targetVp} (${c.pct}%)${c.winner ? ' 🏆' : ''}`;
    const cls = c.winner ? 'trend-dot trend-dot--win' : 'trend-dot';
    const r = c.winner ? 4.4 : 3.2;
    return `<circle class="${cls}" cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="${r}"><title>${escapeHtml(tip)}</title></circle>`;
  }).join('');
  const firstDate = trendPoints[0]?.date || '';
  const lastDate = trendPoints[trendPoints.length - 1]?.date || '';
  const aria = escapeHtml(t('profileTrendAria', { n: trendPoints.length }));
  return `<svg class="profile-trend-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${aria}">
    <line class="trend-axis" x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" />
    <line class="trend-goal-line" x1="${padL}" y1="${y100.toFixed(1)}" x2="${W - padR}" y2="${y100.toFixed(1)}" />
    <text class="trend-lbl" x="${padL - 4}" y="${(y100 + 3).toFixed(1)}" text-anchor="end">100%</text>
    <text class="trend-lbl" x="${padL - 4}" y="${padT + plotH + 3}" text-anchor="end">0%</text>
    <polygon class="trend-area" points="${areaPts}" />
    <polyline class="trend-line" points="${polyPts}" />
    ${circles}
    ${firstDate ? `<text class="trend-lbl" x="${padL}" y="${H - 4}" text-anchor="start">${escapeHtml(firstDate)}</text>` : ''}
    ${lastDate && lastDate !== firstDate ? `<text class="trend-lbl" x="${W - padR}" y="${H - 4}" text-anchor="end">${escapeHtml(lastDate)}</text>` : ''}
  </svg>`;
}

function _csvCell(val) {
  let s = val === null || val === undefined ? '' : String(val);
  // Prevenir CSV formula injection en Excel/Sheets
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  if (/[",\r\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export function buildHistoryCsv(games = []) {
  const isEn = getLang() === 'en';
  const headers = isEn
    ? ['Date', 'Expansion', 'Board', 'Group', 'Target VP', 'Winner', 'Ranking', 'Tags', 'Note', 'Seed']
    : ['Fecha', 'Expansión', 'Tablero', 'Grupo', 'Meta PV', 'Ganador', 'Clasificación', 'Etiquetas', 'Nota', 'Semilla'];
  const rows = [headers.map(_csvCell).join(',')];
  (games || []).forEach(g => {
    const groupObj = g.groupId ? (appState.groups || []).find(gr => gr.id === g.groupId) : null;
    const boardDisp = g.boardId ? (tTemplateLabel(BOARD_TEMPLATES[g.boardId] || g.boardId) || g.boardLabel || '') : (g.boardLabel || '');
    const sortedE = [...(g.entries || [])].sort((a, b) => (Number(!!b.winner) - Number(!!a.winner)) || ((b.points || 0) - (a.points || 0)));
    const winners = sortedE.filter(e => e.winner).map(e => e.name || '?').join(' / ');
    const ranking = sortedE.map(e => `${e.name || '?'} (${e.points || 0})`).join('; ');
    const tagStr = Array.isArray(g.tags) ? g.tags.map(tid => t('tag_' + tid) || tid).join('; ') : '';
    rows.push([
      g.date || '',
      tExpansion(g.expansion || 'Catán Estándar'),
      boardDisp,
      groupObj ? groupObj.name : '',
      g.targetVp || 10,
      winners,
      ranking,
      tagStr,
      g.note || '',
      g.seed || ''
    ].map(_csvCell).join(','));
  });
  return '\uFEFF' + rows.join('\r\n');
}

export function buildStatsCsv(playerStatsRows = []) {
  const isEn = getLang() === 'en';
  const headers = isEn
    ? ['Player', 'Games', 'Wins', 'Win %', 'Goal %', 'Avg VP', 'Settlements', 'Cities', 'Longest Road', 'Largest Army', 'Favorite Color']
    : ['Jugador', 'Partidas', 'Victorias', '% Victoria', '% Meta PV', 'Prom. PV', 'Poblados', 'Ciudades', 'Gran Ruta', 'Gran Ejército', 'Color Favorito'];
  const rows = [headers.map(_csvCell).join(',')];
  (playerStatsRows || []).forEach(({ player: p, stats: s }) => {
    if (!p || !s) return;
    rows.push([
      p.name,
      s.gamesPlayed,
      s.wins,
      `${s.winPct.toFixed(1)}%`,
      `${s.goalPct.toFixed(1)}%`,
      s.avgPoints.toFixed(2),
      s.totalSettlements,
      s.totalCities,
      s.longestRoads,
      s.largestArmies,
      s.favoriteColor ? tColor(s.favoriteColor) : ''
    ].map(_csvCell).join(','));
  });
  return '\uFEFF' + rows.join('\r\n');
}

function downloadCsvFile(filename, csvContent) {
  if (typeof document === 'undefined' || typeof Blob === 'undefined') return false;
  nativeShareOrSaveFile({ filename, textContent: csvContent, title: 'SettlerLab CSV' }).then((handled) => {
    if (handled) return;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  });
  return true;
}
