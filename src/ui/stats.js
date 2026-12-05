// ============================================================
// INTERFAZ DE JUGADORES, GRUPOS, PARTIDAS Y ESTADÍSTICAS
// ============================================================
import { FAMILIES, CATAN_PIECE_COLORS, PLAYER_COLORS, SCHEMA_VERSION, getPieceColorMeta, getExpRules, generateRandomSeed } from '../config/constants.js';
import { appState } from '../state/appState.js';
import { BOARD_TEMPLATES } from '../templates/index.js';
import { getForeignIslandVp, getEffectiveTargetVp } from '../engine/solver.js';
import { uid, wireConfirmDelete, showInlineMessage, escapeHtml, sanitizeColor, showToast, saveKey, gamesSinceBackup, renderBackupView } from '../storage/persistence.js';
import { restoreBoardSnapshot } from './mapgen.js';

export function renderPlayersView() {
  const el = document.getElementById('sub-players');
  const editPlayer = appState.editingPlayerId ? appState.players.find(p => p.id === appState.editingPlayerId) : null;
  if (appState.editingPlayerId && !editPlayer) appState.editingPlayerId = null;

  const editBanner = editPlayer ? `
    <div class="edit-banner">
      <span class="edit-banner-title">✏️ Editando jugador</span>
      <button type="button" id="btnCancelEditPlayer" class="edit-banner-cancel">✕ Cancelar</button>
    </div>` : '';

  el.innerHTML = `
<div class="panel panel-narrow">
  ${editBanner}
  <div class="section-title">${editPlayer ? 'Editar jugador' : 'Añadir jugador'}</div>
  <div class="form-row"><input type="text" id="newPlayerName" placeholder="Nombre del jugador" maxlength="40"></div>
  <div class="section-title section-title-compact">Color habitual (opcional · sugerido al registrar partidas)</div>
  <div class="color-picker mb-14" id="colorPicker"></div>
  <button class="btn btn-primary" id="btnAddPlayer">${editPlayer ? '💾 Guardar cambios' : '+ Añadir jugador'}</button>
</div>
<div class="list-cards" id="playersList"></div>`;

  const input = document.getElementById('newPlayerName');
  if (editPlayer) input.value = editPlayer.name;

  let selectedColor = editPlayer ? sanitizeColor(editPlayer.color) : PLAYER_COLORS[0];
  const colorPicker = document.getElementById('colorPicker');
  colorPicker.innerHTML = CATAN_PIECE_COLORS.map(c => `<span class="color-dot ${c.hex === selectedColor ? 'selected' : ''}" data-color="${c.hex}" title="${c.name}" style="background:${c.hex}"></span>`).join('');

  colorPicker.querySelectorAll('.color-dot').forEach(dot => {
    dot.addEventListener('click', () => {
      colorPicker.querySelectorAll('.color-dot').forEach(d => d.classList.remove('selected'));
      dot.classList.add('selected'); selectedColor = dot.dataset.color;
    });
  });

  if (editPlayer) {
    document.getElementById('btnCancelEditPlayer')?.addEventListener('click', () => {
      appState.editingPlayerId = null;
      renderPlayersView();
    });
  }

  document.getElementById('btnAddPlayer').addEventListener('click', async () => {
    const name = input.value.trim();
    if (!name) return;
    if (appState.editingPlayerId) {
      const idx = appState.players.findIndex(p => p.id === appState.editingPlayerId);
      if (idx !== -1) {
        appState.players[idx].name = name;
        appState.players[idx].color = selectedColor;
      }
      appState.editingPlayerId = null;
    } else {
      appState.players.push({ id: uid(), name, color: selectedColor });
    }
    await saveKey('catan_players', appState.players);
    renderPlayersView();
  });

  const listEl = document.getElementById('playersList');
  if (appState.players.length === 0) { listEl.innerHTML = '<div class="empty-state">Todavía no has añadido jugadores.</div>'; return; }
  listEl.innerHTML = appState.players.map(p => `
<div class="list-card">
  <span class="color-dot" style="background:${sanitizeColor(p.color)}"></span>
  <span class="list-card-name flex-1">${escapeHtml(p.name)}</span>
  <div class="inline-actions">
    <button class="btn-icon btn-icon-sm" data-edit-player="${escapeHtml(p.id)}" title="Editar jugador">✏️</button>
    <button class="btn-icon" data-del-player="${escapeHtml(p.id)}" title="Eliminar">✕</button>
  </div>
</div>`).join('');

  listEl.querySelectorAll('[data-edit-player]').forEach(btn => {
    btn.addEventListener('click', () => {
      appState.editingPlayerId = btn.dataset.editPlayer;
      renderPlayersView();
    });
  });

  listEl.querySelectorAll('[data-del-player]').forEach(btn => {
    wireConfirmDelete(btn, async () => {
      if (appState.editingPlayerId === btn.dataset.delPlayer) appState.editingPlayerId = null;
      appState.players = appState.players.filter(p => p.id !== btn.dataset.delPlayer);
      await saveKey('catan_players', appState.players);
      renderPlayersView();
    });
  });
}

export function renderGroupsView() {
  const el = document.getElementById('sub-groups');
  const editGroup = appState.editingGroupId ? appState.groups.find(g => g.id === appState.editingGroupId) : null;
  if (appState.editingGroupId && !editGroup) appState.editingGroupId = null;

  const editBanner = editGroup ? `
    <div class="edit-banner">
      <span class="edit-banner-title">✏️ Editando grupo</span>
      <button type="button" id="btnCancelEditGroup" class="edit-banner-cancel">✕ Cancelar</button>
    </div>` : '';

  const memberOptions = appState.players.length === 0
    ? '<div class="empty-state">Añade jugadores primero.</div>'
    : appState.players.map(p => {
      const checked = editGroup ? editGroup.playerIds.includes(p.id) : false;
      return `<label class="checkbox-row"><input type="checkbox" value="${escapeHtml(p.id)}" ${checked ? 'checked' : ''}><span class="color-dot" style="background:${sanitizeColor(p.color)}"></span>${escapeHtml(p.name)}</label>`;
    }).join('');

  el.innerHTML = `
<div class="panel panel-narrow">
  ${editBanner}
  <div class="section-title">${editGroup ? 'Editar grupo' : 'Crear grupo'}</div>
  <input type="text" id="newGroupName" class="mb-12" placeholder="Nombre del grupo (ej. Noches de juego)" maxlength="60" value="${editGroup ? escapeHtml(editGroup.name) : ''}">
  <div class="section-title section-title-compact">Miembros</div>
  <div id="groupMembersPicker" class="checkbox-list">${memberOptions}</div>
  <button class="btn btn-primary mt-10" id="btnAddGroup">${editGroup ? '💾 Guardar cambios' : '+ Crear grupo'}</button>
  <div class="inline-message" id="groupFormMsg"></div>
</div>
<div class="list-cards" id="groupsList"></div>`;

  if (editGroup) {
    document.getElementById('btnCancelEditGroup')?.addEventListener('click', () => {
      appState.editingGroupId = null;
      renderGroupsView();
    });
  }

  document.getElementById('btnAddGroup').addEventListener('click', async () => {
    const name = document.getElementById('newGroupName').value.trim();
    const checked = [...document.querySelectorAll('#groupMembersPicker input:checked')].map(cb => cb.value);
    if (!name || checked.length === 0) { showInlineMessage('groupFormMsg', 'Ponle un nombre al grupo y selecciona al menos un jugador.'); return; }
    if (appState.editingGroupId) {
      const idx = appState.groups.findIndex(g => g.id === appState.editingGroupId);
      if (idx !== -1) {
        appState.groups[idx].name = name;
        appState.groups[idx].playerIds = checked;
      }
      appState.editingGroupId = null;
    } else {
      appState.groups.push({ id: uid(), name, playerIds: checked });
    }
    await saveKey('catan_groups', appState.groups);
    renderGroupsView();
  });

  const listEl = document.getElementById('groupsList');
  if (appState.groups.length === 0) { listEl.innerHTML = '<div class="empty-state">Todavía no has creado grupos.</div>'; return; }
  listEl.innerHTML = appState.groups.map(g => {
    const names = g.playerIds.map(id => { const p = appState.players.find(pl => pl.id === id); return p ? p.name : '(eliminado)'; }).join(', ');
    return `<div class="list-card">
  <div class="flex-1"><div class="list-card-name">${escapeHtml(g.name)}</div><div class="list-card-sub">${escapeHtml(names)}</div></div>
  <div class="inline-actions">
    <button class="btn-icon btn-icon-sm" data-edit-group="${escapeHtml(g.id)}" title="Editar grupo">✏️</button>
    <button class="btn-icon" data-del-group="${escapeHtml(g.id)}" title="Eliminar">✕</button>
  </div>
</div>`;
  }).join('');

  listEl.querySelectorAll('[data-edit-group]').forEach(btn => {
    btn.addEventListener('click', () => {
      appState.editingGroupId = btn.dataset.editGroup;
      renderGroupsView();
    });
  });

  listEl.querySelectorAll('[data-del-group]').forEach(btn => {
    wireConfirmDelete(btn, async () => {
      if (appState.editingGroupId === btn.dataset.delGroup) appState.editingGroupId = null;
      appState.groups = appState.groups.filter(g => g.id !== btn.dataset.delGroup);
      await saveKey('catan_groups', appState.groups);
      renderGroupsView();
    });
  });
}

export function startEditGame(id) {
  appState.editingGameId = id;
  switchStatsSub('newgame');
}

export function renderNewGameView() {
  let recalcPoints = () => {};
  const el = document.getElementById('sub-newgame');
  if (appState.players.length === 0) { el.innerHTML = '<div class="empty-state">Añade al menos un jugador antes de registrar una partida.</div>'; return; }

  const editGame = appState.editingGameId ? appState.games.find(g => g.id === appState.editingGameId) : null;
  if (appState.editingGameId && !editGame) appState.editingGameId = null;

  const boardOptions = Object.values(BOARD_TEMPLATES).map(t => `<option value="${t.id}">${t.label}</option>`).join('');
  function getAvailableExpansions(boardId) {
    if (!boardId) {
      return [
        'Catán Estándar',
        'Ciudades y Caballeros',
        'Navegantes',
        'Ciudades y Caballeros + Navegantes',
        'Mercaderes y Bárbaros',
        'Exploradores y Piratas',
        'Personalizado'
      ];
    }
    const tpl = BOARD_TEMPLATES[boardId];
    const fam = FAMILIES.find(f => f.id === tpl?.family);
    const isEP = tpl?.explorersPirates || fam?.expansion === 'exploradores';
    const isSeafarers = tpl?.seafarers || fam?.expansion === 'navegantes';
    const isBarbaros = fam?.expansion === 'barbaros';
    const isClasico = fam?.expansion === 'clasico' || boardId === 'base' || boardId === 'extension56';

    if (isEP) {
      return [
        'Exploradores y Piratas',
        'Personalizado'
      ];
    } else if (isSeafarers) {
      return [
        'Navegantes',
        'Ciudades y Caballeros + Navegantes',
        'Personalizado'
      ];
    } else if (isBarbaros) {
      const ckCompat = !tpl || (tpl.family !== 'ataquebarbaros' && tpl.family !== 'mercaderes');
      return ckCompat
        ? ['Mercaderes y Bárbaros', 'Catán Estándar', 'Ciudades y Caballeros', 'Personalizado']
        : ['Mercaderes y Bárbaros', 'Catán Estándar', 'Personalizado'];
    } else if (isClasico) {
      return [
        'Catán Estándar',
        'Ciudades y Caballeros',
        'Mercaderes y Bárbaros',
        'Personalizado'
      ];
    }
    return [
      'Catán Estándar',
      'Ciudades y Caballeros',
      'Navegantes',
      'Ciudades y Caballeros + Navegantes',
      'Mercaderes y Bárbaros',
      'Exploradores y Piratas',
      'Personalizado'
    ];
  }

  function syncExpansionOptions(boardId, preferredValue) {
    const expSelect = document.getElementById('ngExpansion');
    if (!expSelect) return;
    const available = getAvailableExpansions(boardId);
    const currentVal = preferredValue !== undefined ? preferredValue : expSelect.value;
    expSelect.innerHTML = available.map(e => `<option value="${e}">${e}</option>`).join('');
    if (available.includes(currentVal)) {
      expSelect.value = currentVal;
    } else {
      expSelect.value = available[0];
    }
  }

  const initialBoardId = editGame?.boardId || '';
  const initialAvailableExp = getAvailableExpansions(initialBoardId);
  const expansionOptions = initialAvailableExp.map(e => `<option value="${e}">${e}</option>`).join('');
  const groupOptions = appState.groups.map(g => `<option value="${escapeHtml(g.id)}">${escapeHtml(g.name)}</option>`).join('');

  const editBanner = editGame ? `
    <div class="edit-banner edit-banner--game">
      <span class="edit-banner-title">✏️ Editando partida registrada (${escapeHtml(editGame.date || 'Sin fecha')})</span>
      <button type="button" id="btnCancelEdit" class="edit-banner-cancel">✕ Cancelar edición</button>
    </div>` : '';

  el.innerHTML = `
<div class="panel panel-wide">
  ${editBanner}
  <div class="section-title">Datos de la partida</div>
  <div class="form-grid-2">
    <div><label>Fecha</label><input type="date" id="ngDate"></div>
    <div><label>Tablero usado</label><select id="ngBoard"><option value="">(sin especificar)</option>${boardOptions}</select></div>
  </div>
  <div class="form-grid-2 mt-12">
    <div><label>Escenario / Reglas Jugadas</label><select id="ngExpansion">${expansionOptions}</select></div>
    <div><label>Semilla de Mapa / Seed (opcional)</label><input type="text" id="ngSeed" placeholder="Ej. CATAN-58-XXXX"></div>
  </div>
  <div class="form-grid-2 mt-12">
    <div><label>Grupo (opcional)</label><select id="ngGroup"><option value="">— Elegir jugadores manualmente —</option>${groupOptions}</select></div>
    <div>
      <label class="label-row">
        <span>🎯 Meta de Puntos de Victoria</span>
        <span id="targetVpBadge" class="vp-inline-badge"></span>
      </label>
      <input type="number" id="ngTargetVp" min="5" max="30" value="10">
    </div>
  </div>

  <div class="section-title mt-16">Jugadores en esta partida</div>
  <div id="ngPlayerPicker" class="checkbox-list"></div>

  <div class="section-title mt-16" id="ngRulesTitle">Reglas, Variantes y Mini-expansiones</div>
  <div class="checkbox-list rules-grid-2" id="ngRulesList">
    <label class="checkbox-row" id="ngOptPortCaptainRow"><input type="checkbox" id="ngOptPortCaptain">⚓ Capitán de Puerto (+1 PV a la meta, vale 2 PV)</label>
    <label class="checkbox-row" id="ngOptEntreAmigosRow"><input type="checkbox" id="ngOptEntreAmigos">🤝 Miniexpansión Entre amigos (+1 PV)</label>
    <label class="checkbox-row" id="ngOptBotaViejaRow"><input type="checkbox" id="ngOptBotaVieja">🐟 Pescadores de Catán (incluye Bota Vieja)</label>
    <label class="checkbox-row" id="ngOptFriendlyRobberRow"><input type="checkbox" id="ngOptFriendlyRobber">🤝 Ladrón Amigable (M&amp;B)</label>
    <label class="checkbox-row" id="ngOptEventCardsRow"><input type="checkbox" id="ngOptEventCards">🃏 Cartas de Evento (M&amp;B)</label>
    <label class="checkbox-row" id="ngOptCatanForTwoRow"><input type="checkbox" id="ngOptCatanForTwo">👥 Catán para Dos (M&amp;B)</label>
    <label class="checkbox-row" id="ngOptHelpersRow"><input type="checkbox" id="ngOptHelpers">🧑‍🤝‍🧑 Los Ayudantes de Catán</label>
  </div>

  <div class="section-title mt-16">Estadísticas por jugador</div>
  <div id="ngStatsTable"></div>
  <div class="form-actions">
    <button class="btn btn-primary btn-save-game" id="btnSaveGame">${editGame ? '💾 Actualizar partida' : '💾 Guardar partida'}</button>
  </div>
  <div class="inline-message" id="newGameMsg"></div>
</div>`;

  document.getElementById('ngDate').value = editGame?.date || new Date().toISOString().slice(0, 10);
  if (editGame?.boardId) document.getElementById('ngBoard').value = editGame.boardId;
  syncExpansionOptions(document.getElementById('ngBoard')?.value || '', editGame?.expansion);
  if (editGame?.groupId) document.getElementById('ngGroup').value = editGame.groupId;
  if (editGame?.seed) document.getElementById('ngSeed').value = editGame.seed;
  if (editGame) {
    const hasPC = !!editGame.portCaptain || editGame.entries.some(e => e.portCaptain);
    document.getElementById('ngOptPortCaptain').checked = hasPC;
    const hasEA = !!editGame.entreAmigos || editGame.entries.some(e => e.entreAmigos);
    document.getElementById('ngOptEntreAmigos').checked = hasEA;
    const hasBV = !!editGame.botaVieja || editGame.entries.some(e => e.botaVieja);
    document.getElementById('ngOptBotaVieja').checked = hasBV;
    if (document.getElementById('ngOptFriendlyRobber')) document.getElementById('ngOptFriendlyRobber').checked = !!editGame.friendlyRobber;
    if (document.getElementById('ngOptEventCards')) document.getElementById('ngOptEventCards').checked = !!editGame.eventCards;
    if (document.getElementById('ngOptCatanForTwo')) document.getElementById('ngOptCatanForTwo').checked = !!editGame.catanForTwo;
    if (document.getElementById('ngOptHelpers')) document.getElementById('ngOptHelpers').checked = !!editGame.helpersOfCatan;
  }

  function updateTargetVp(force = false) {
    const boardId = document.getElementById('ngBoard')?.value;
    const exp = document.getElementById('ngExpansion')?.value;
    const useEA = document.getElementById('ngOptEntreAmigos')?.checked;
    const useBV = document.getElementById('ngOptBotaVieja')?.checked;
    const usePC = document.getElementById('ngOptPortCaptain')?.checked;
    const vpInput = document.getElementById('ngTargetVp');
    const badge = document.getElementById('targetVpBadge');
    if (!vpInput) return;
    const defVp = getEffectiveTargetVp(boardId, exp, useEA, usePC);
    if (force || !vpInput._userCustomized) {
      vpInput.value = defVp;
    }
    if (badge) {
      const isCyC = exp && exp.includes('Ciudades');
      const extras = [];
      if (isCyC) extras.push('CyC +2');
      if (useEA) extras.push('Entre amigos +1');
      if (usePC) extras.push('Capitán +1');
      if (useBV) extras.push('Pescadores');
      badge.textContent = extras.length ? `Oficial (${defVp} PV · ${extras.join(', ')})` : `Oficial (${defVp} PV)`;
    }
    recalcPoints();
  }

  const vpInput = document.getElementById('ngTargetVp');
  if (editGame?.targetVp && vpInput) {
    vpInput.value = editGame.targetVp;
    vpInput._userCustomized = true;
  }
  updateTargetVp(false);

  if (editGame) {
    document.getElementById('btnCancelEdit')?.addEventListener('click', () => {
      appState.editingGameId = null;
      renderNewGameView();
    });
  }

  const pickerEl = document.getElementById('ngPlayerPicker');
  function renderPicker(selectedIds) {
    pickerEl.innerHTML = appState.players.map(p => `<label class="checkbox-row"><input type="checkbox" value="${escapeHtml(p.id)}" ${selectedIds.includes(p.id) ? 'checked' : ''}><span class="color-dot" style="background:${sanitizeColor(p.color)}"></span>${escapeHtml(p.name)}</label>`).join('');
    pickerEl.querySelectorAll('input').forEach(cb => cb.addEventListener('change', () => renderStatsTable()));
  }

  const initialSelectedIds = editGame ? editGame.entries.map(e => e.playerId) : [];
  renderPicker(initialSelectedIds);

  document.getElementById('ngGroup').addEventListener('change', (e) => {
    const g = appState.groups.find(g => g.id === e.target.value);
    renderPicker(g ? g.playerIds : []);
    renderStatsTable();
  });

  document.getElementById('ngBoard').addEventListener('change', (e) => {
    syncExpansionOptions(e.target.value);
    updateTargetVp();
    renderStatsTable();
  });

  document.getElementById('ngExpansion').addEventListener('change', () => {
    updateTargetVp();
    renderStatsTable();
  });

  document.getElementById('ngTargetVp').addEventListener('input', (e) => {
    e.target._userCustomized = true;
    recalcPoints();
  });

  document.getElementById('ngOptPortCaptain').addEventListener('change', (e) => {
    updateTargetVp();
    renderStatsTable();
  });

  document.getElementById('ngOptEntreAmigos').addEventListener('change', (e) => {
    updateTargetVp();
    renderStatsTable();
  });

  document.getElementById('ngOptBotaVieja')?.addEventListener('change', (e) => {
    updateTargetVp();
    renderStatsTable();
  });

  function getSelectedIds() { return [...pickerEl.querySelectorAll('input:checked')].map(cb => cb.value); }

  function renderStatsTable() {
    const ids = getSelectedIds();
    const tableEl = document.getElementById('ngStatsTable');
    if (ids.length === 0) { tableEl.innerHTML = '<div class="empty-state">Selecciona los jugadores de la partida.</div>'; return; }

    const exp = document.getElementById('ngExpansion').value;
    const isCyC = (exp === 'Ciudades y Caballeros' || exp === 'Ciudades y Caballeros + Navegantes');
    const isNav = (exp === 'Navegantes' || exp === 'Ciudades y Caballeros + Navegantes');
    const isEP = (exp === 'Exploradores y Piratas');
    const isNavOnly = (exp === 'Navegantes');
    const isCyCNav = (exp === 'Ciudades y Caballeros + Navegantes');

    const pcRow = document.getElementById('ngOptPortCaptainRow');
    const bvRow = document.getElementById('ngOptBotaViejaRow');
    const frRow = document.getElementById('ngOptFriendlyRobberRow');
    const evRow = document.getElementById('ngOptEventCardsRow');
    const c2Row = document.getElementById('ngOptCatanForTwoRow');
    if (pcRow) pcRow.style.display = isEP ? 'none' : '';
    if (bvRow) bvRow.style.display = isEP ? 'none' : '';
    if (frRow) frRow.style.display = isEP ? 'none' : '';
    if (evRow) evRow.style.display = isEP ? 'none' : '';
    if (c2Row) c2Row.style.display = isEP ? 'none' : '';
    if (isEP) {
      ['ngOptPortCaptain', 'ngOptBotaVieja', 'ngOptFriendlyRobber', 'ngOptEventCards', 'ngOptCatanForTwo'].forEach(id => {
        const cb = document.getElementById(id);
        if (cb && cb.checked) cb.checked = false;
      });
    }

    const boardId = document.getElementById('ngBoard')?.value;
    const isOceania = (boardId === 'oceania3' || boardId === 'oceania4' || boardId === 'oceania6' || BOARD_TEMPLATES[boardId]?.family === 'oceania');
    const foreignIslandVp = getForeignIslandVp(boardId);

    const is56p = ids.length >= 5 || (boardId && (boardId.includes('6') || boardId.includes('5') || BOARD_TEMPLATES[boardId]?.maxPlayers === 6));
    const maxKnights = is56p ? 20 : 14;
    const maxMonopolies = is56p ? 3 : 2;
    const maxInventions = is56p ? 3 : 2;
    const maxRoads = is56p ? 3 : 2;
    const maxVpDev = 5;
    const maxDevCards = is56p ? 34 : 25;

    const defaultSettlements = (isCyC || isEP) ? 1 : 2;
    const defaultCities = (isCyC || isEP) ? 1 : 0;

    const usePC = !isEP && document.getElementById('ngOptPortCaptain').checked;
    const useEA = document.getElementById('ngOptEntreAmigos').checked;
    const useBV = !isEP && (document.getElementById('ngOptBotaVieja')?.checked || false);

    const usedPreselectedColors = new Set();

    const COLUMNS = [
      { key: 'player', label: 'Jugador', type: 'readonly',
        renderTh: () => `<th>Jugador</th>`,
        renderTd: (p, id, eData) => `<td><span class="color-dot" style="background:${sanitizeColor(p.color)}"></span>${escapeHtml(p.name)}</td>`
      },
      { key: 'pieceColor', label: '🎨 Color', type: 'readonly', title: 'Color de fichas usado en esta partida (prellenado con el color habitual si está libre)',
        renderTh: (col) => `<th title="${col.title}">${col.label}</th>`,
        renderTd: (p, id, eData) => {
          let chosen = '';
          if (eData) {
            chosen = eData.pieceColor || '';
          } else {
            const pref = getPieceColorMeta(p.color)?.id || '';
            if (pref && !usedPreselectedColors.has(pref)) {
              chosen = pref;
              usedPreselectedColors.add(pref);
            }
          }
          const chosenMeta = getPieceColorMeta(chosen);
          const dotClass = chosenMeta ? 'color-dot piece-color-dot' : 'color-dot piece-color-dot piece-color-dot--empty';
          const dotStyle = chosenMeta ? ` style="background:${chosenMeta.hex}"` : '';
          const optsHtml = `<option value="">— Sin color —</option>` + CATAN_PIECE_COLORS.map(c =>
            `<option value="${c.id}" ${c.id === chosen ? 'selected' : ''}>${c.name}</option>`
          ).join('');
          return `<td><div class="piece-color-cell"><span class="${dotClass}"${dotStyle}></span><select class="ng-piececolor" aria-label="Color de fichas de ${escapeHtml(p.name)}">${optsHtml}</select></div></td>`;
        }
      },
      { key: 'settlements', label: 'Poblados', type: 'number', def: defaultSettlements, min: 0, title: 'Poblados restantes en mesa al finalizar (los poblados totales construidos se calculan automáticamente)' },
      { key: 'cities', label: (typeof isEP !== 'undefined' && isEP) ? '⚓ Asent. Portuarios' : (isCyC ? 'Ciudades (sin metrópoli)' : 'Ciudades'), type: 'number', def: defaultCities, min: 0, max: 4, title: (typeof isEP !== 'undefined' && isEP) ? 'Asentamientos portuarios en mesa (2 PV c/u, máx. 4)' : (isCyC ? 'Ciudades normales SIN metrópoli (2 PV c/u; máx. 4 sumando metrópolis)' : 'Ciudades construidas (máx. 4)') },
      { key: 'missionVp', label: '🧭 PV Misiones', type: 'number', def: 0, min: 0, max: 9, title: 'Puntos ganados en las pistas de misión (Guaridas Piratas, Peces, Especias)', when: () => typeof isEP !== 'undefined' && isEP, inputClass: 'ng-missionvp', inputStyle: 'text-align:center;' },
      { key: 'missionBonuses', label: '🏅 Bonos Misión', type: 'number', def: 0, min: 0, max: 3, title: 'Losetas de bono +1 PV (Azote de Piratas, Mejor Pescador, Mayor Mercader de Especias)', when: () => typeof isEP !== 'undefined' && isEP, inputClass: 'ng-missionbonuses', inputStyle: 'text-align:center;' },
      { key: 'metropolis', label: '🏛️ Metrópolis', type: 'number', def: 0, min: 0, max: 3, title: 'Metrópolis (4 VP c/u: 2 ciudad + 2 metrópoli)', when: () => isCyC },
      { key: 'campeador', label: '🛡️ Campeador', type: 'number', def: 0, min: 0, title: 'Puntos de Campeador de Catán (1 VP c/u)', when: () => isCyC,
        valueGetter: (eData) => {
          if (!eData || eData.campeador === undefined || eData.campeador === null) return 0;
          return typeof eData.campeador === 'number' ? eData.campeador : (eData.campeador ? 1 : 0);
        }
      },
      { key: 'foreignIslands', label: '🏝️ Islas Foráneas', type: 'number', def: 0, min: 0, title: `Islas foráneas alcanzadas (${(typeof foreignIslandVp !== 'undefined' ? foreignIslandVp : 2)} PV c/u)`, when: () => isNav && !isOceania && (typeof foreignIslandVp === 'undefined' || foreignIslandVp > 0), inputClass: 'ng-foreign-islands' },
      { key: 'entreAmigos', label: '🤝 Entre amigos', type: 'number', def: 0, min: 0, title: 'Fichas de Miniexpansión Entre amigos (1 VP c/u)', className: 'col-entreamigos', when: () => useEA, inputClass: 'ng-entreamigos' },
      { key: 'botaVieja', label: '👢 Bota', type: 'checkbox', def: false, title: 'Bota Vieja: Quien la posee necesita +1 PV por encima de la meta para ganar', className: 'col-botavieja', when: () => useBV, tdStyle: 'text-align:center;', inputClass: 'ng-botavieja' },
      { key: 'merchant', label: '💼 Comerciante', type: 'checkbox', def: false, title: 'Comerciante / Mercader (1 VP)', when: () => isCyC, tdStyle: 'text-align:center', inputClass: 'ng-merchant' },
      { key: 'imprenta', label: '📜 Imprenta', type: 'checkbox', def: false, title: 'Carta de progreso: Imprenta (Ciencia, 1 VP)', when: () => isCyC, tdStyle: 'text-align:center', inputClass: 'ng-imprenta' },
      { key: 'constitucion', label: '📜 Constitución', type: 'checkbox', def: false, title: 'Carta de progreso: Constitución (Política, 1 VP)', when: () => isCyC, tdStyle: 'text-align:center', inputClass: 'ng-constitucion' },
      { key: 'knights', label: '⚔️ Caballeros', type: 'number', def: 0, min: 0, max: maxKnights, title: 'Caballeros jugados (con 3 o más y la mayoría se obtiene Gran Ejército: 2 VP)', when: () => !isCyC && !(typeof isEP !== 'undefined' && isEP), inputClass: 'ng-knights', inputStyle: 'text-align:center;' },
      { key: 'monopolies', label: '💰 Monopolios', type: 'number', def: 0, min: 0, max: maxMonopolies, title: 'Monopolios jugados (máx ' + maxMonopolies + ')', when: () => !isCyC && !(typeof isEP !== 'undefined' && isEP), inputStyle: 'text-align:center;' },
      { key: 'inventions', label: '📜 Invención', type: 'number', def: 0, min: 0, max: maxInventions, title: 'Invenciones/Progresos (máx ' + maxInventions + ')', when: () => !isCyC && !(typeof isEP !== 'undefined' && isEP), inputStyle: 'text-align:center;' },
      { key: 'roadCards', label: '🛣️ Carreteras', type: 'number', def: 0, min: 0, max: maxRoads, title: 'Carreteras / Construcción de carreteras (máx ' + maxRoads + ')', when: () => !isCyC && !(typeof isEP !== 'undefined' && isEP), inputClass: 'ng-roadcards', inputStyle: 'text-align:center;' },
      { key: 'vpDev', label: '🏛️ Puntos Dev', type: 'number', def: 0, min: 0, max: maxVpDev, title: 'Puntos de victoria en cartas (máx ' + maxVpDev + ')', when: () => !isCyC && !(typeof isEP !== 'undefined' && isEP), inputClass: 'ng-vpdev', inputStyle: 'text-align:center;' },
      { key: 'devCards', label: 'Dev. Totales', type: 'number', def: 0, min: 0, max: maxDevCards, title: 'Cartas totales compradas/usadas (máx ' + maxDevCards + ')', when: () => !isCyC && !(typeof isEP !== 'undefined' && isEP), inputClass: 'ng-devcards', inputStyle: 'text-align:center;font-weight:600;' },
      { key: 'longestRoad', label: '🛣️ Gran Ruta', type: 'checkbox', def: false, title: 'Gran Ruta comercial (2 VP)', when: () => !(typeof isEP !== 'undefined' && isEP), inputClass: 'ng-longestroad', tdStyle: 'text-align:center' },
      { key: 'largestArmy', label: '⚔️ Gran Ejército', type: 'checkbox', def: false, title: 'Gran Ejército de Caballería (2 VP - automático al tener más caballeros, mín. 3)', when: () => !isCyC && !(typeof isEP !== 'undefined' && isEP), inputClass: 'ng-largestarmy', tdStyle: 'text-align:center' },
      { key: 'portCaptain', label: '⚓ Capitán', type: 'checkbox', def: false, title: 'Capitán de Puerto (2 VP)', className: 'col-portcaptain', when: () => usePC, tdStyle: 'text-align:center;', inputClass: 'ng-portcaptain' },
      { key: 'points', label: 'Puntos Totales', type: 'number', def: 0, min: 0, inputStyle: 'font-weight:700;color:var(--brass-dark);text-align:center;' },
      { key: 'goalPct', label: '% Meta', type: 'readonly', title: 'Porcentaje de puntos alcanzados respecto a la meta de victoria',
        renderTh: (col) => `<th title="${col.title}" class="cell-center">${col.label}</th>`,
        renderTd: () => `<td class="cell-center-bold ng-goal-pct">0%</td>`
      },
      { key: 'winner', label: '🏆 Ganador', type: 'checkbox', def: false, tdStyle: 'text-align:center' }
    ];

    const activeColumns = COLUMNS.filter(c => !c.when || c.when());

    const theadHtml = '<tr>' + activeColumns.map(col => {
      if (col.renderTh) return col.renderTh(col);
      const isCentered = col.type === 'checkbox' || col.tdStyle?.includes('center');
      const alignClass = isCentered ? ' text-center' : '';
      const classAttr = col.className ? ` class="${col.className}${alignClass}"` : (alignClass ? ` class="${alignClass.trim()}"` : '');
      const centerStyle = isCentered ? 'text-align:center;' : '';
      const combinedStyle = [col.style, centerStyle].filter(Boolean).join(' ');
      const styleAttr = combinedStyle ? ` style="${combinedStyle}"` : '';
      const titleAttr = col.title ? ` title="${col.title}"` : '';
      return `<th${classAttr}${styleAttr}${titleAttr}>${col.label}</th>`;
    }).join('') + '</tr>';

    const rowsHtml = ids.map(id => {
      const p = appState.players.find(pl => pl.id === id);
      // Fix bug E (preloadEntries removed):
      const eData = editGame ? editGame.entries.find(e => e.playerId === id) : null;
      
      let rowStr = `<tr data-player-row="${escapeHtml(id)}">`;
      activeColumns.forEach(col => {
        if (col.renderTd) {
          rowStr += col.renderTd(p, id, eData);
          return;
        }
        const val = col.valueGetter ? col.valueGetter(eData) : (eData && eData[col.key] !== undefined && eData[col.key] !== null ? eData[col.key] : col.def);
        const inputClass = col.inputClass || `ng-${col.key.toLowerCase()}`;
        const isCentered = col.type === 'checkbox' || col.tdStyle?.includes('center');
        const alignClass = isCentered ? ' text-center' : '';
        const combinedClass = [col.className, alignClass.trim()].filter(Boolean).join(' ');
        const classAttr = combinedClass ? ` class="${combinedClass}"` : '';
        const combinedStyle = [col.style, col.tdStyle].filter(Boolean).join('; ');
        const tdStyle = combinedStyle ? ` style="${combinedStyle}"` : '';
        const inStyle = col.inputStyle ? ` style="${col.inputStyle}"` : '';
        const titleAttr = col.title ? ` title="${col.title}"` : '';

        if (col.type === 'number') {
          const maxAttr = col.max !== undefined ? ` max="${col.max}"` : '';
          rowStr += `<td${classAttr}${tdStyle}><input type="number" min="${col.min || 0}"${maxAttr} class="${inputClass}" value="${val}"${titleAttr}${inStyle}></td>`;
        } else if (col.type === 'checkbox') {
          rowStr += `<td${classAttr}${tdStyle}><input type="checkbox" class="${inputClass}" ${val ? 'checked' : ''}${titleAttr}${inStyle}></td>`;
        }
      });
      rowStr += '</tr>';
      return rowStr;
    }).join('');

    tableEl.innerHTML = `<div class="stats-table-wrap"><table class="data-table">
      <thead>${theadHtml}</thead>
      <tbody>${rowsHtml}</tbody>
    </table></div>`;

    // Auto-reduce poblados al aumentar ciudades (salvo Ciudades y Caballeros)
    if (!isCyC) {
      tableEl.querySelectorAll('.ng-cities').forEach(input => {
        input._prevVal = parseInt(input.value, 10) || 0;
        input.addEventListener('input', (e) => {
          const row = e.target.closest('tr');
          const newCities = parseInt(e.target.value, 10) || 0;
          const oldCities = e.target._prevVal !== undefined ? e.target._prevVal : newCities;
          if (newCities > oldCities && row) {
            const diff = newCities - oldCities;
            const settInput = row.querySelector('.ng-settlements');
            if (settInput) {
              const curSett = parseInt(settInput.value, 10) || 0;
              settInput.value = Math.max(0, curSett - diff);
            }
          }
          e.target._prevVal = newCities;
        });
      });
    }

    // Auto-sumar Dev Totales (caballeros + monopolios + invención + carreteras + puntos dev)
    if (!isCyC) {
      tableEl.querySelectorAll('.ng-knights, .ng-monopolies, .ng-inventions, .ng-roadcards, .ng-vpdev').forEach(input => {
        input.addEventListener('input', (e) => {
          const row = e.target.closest('tr');
          if (row) {
            const k = parseInt(row.querySelector('.ng-knights')?.value, 10) || 0;
            const m = parseInt(row.querySelector('.ng-monopolies')?.value, 10) || 0;
            const inv = parseInt(row.querySelector('.ng-inventions')?.value, 10) || 0;
            const r = parseInt(row.querySelector('.ng-roadcards')?.value, 10) || 0;
            const vp = parseInt(row.querySelector('.ng-vpdev')?.value, 10) || 0;
            const devInput = row.querySelector('.ng-devcards');
            if (devInput) devInput.value = k + m + inv + r + vp;
          }
        });
      });
    }

    if (isCyC) {
      ['.ng-merchant', '.ng-imprenta', '.ng-constitucion'].forEach(selector => {
        tableEl.querySelectorAll(selector).forEach(cb => {
          cb.addEventListener('change', (e) => {
            if (e.target.checked) {
              tableEl.querySelectorAll(selector).forEach(other => {
                if (other !== e.target) other.checked = false;
              });
            }
            recalcPoints();
          });
        });
      });
    }

    // Exclusividad para Gran Ruta, Gran Ejército, Capitán de Puerto y Bota Vieja
    ['.ng-longestroad', '.ng-largestarmy', '.ng-portcaptain', '.ng-botavieja'].forEach(selector => {
      tableEl.querySelectorAll(selector).forEach(cb => {
        cb.addEventListener('change', (e) => {
          if (e.target.checked) {
            tableEl.querySelectorAll(selector).forEach(other => {
              if (other !== e.target) other.checked = false;
            });
          }
          recalcPoints();
        });
      });
    });

    if (!isCyC) {
      tableEl.querySelectorAll('.ng-knights').forEach(input => {
        input.addEventListener('input', () => {
          let maxK = -1;
          const knightVals = ids.map(id => {
            const row = tableEl.querySelector(`[data-player-row="${CSS.escape(String(id))}"]`);
            const v = row ? (parseInt(row.querySelector('.ng-knights')?.value, 10) || 0) : 0;
            if (v > maxK) maxK = v;
            return { id, v };
          });

          if (maxK >= 3) {
            const topPlayers = knightVals.filter(k => k.v === maxK);
            if (topPlayers.length === 1) {
              ids.forEach(id => {
                const row = tableEl.querySelector(`[data-player-row="${CSS.escape(String(id))}"]`);
                if (row) {
                  const cb = row.querySelector('.ng-largestarmy');
                  if (cb && cb.checked !== (id === topPlayers[0].id)) {
                    cb.checked = (id === topPlayers[0].id);
                  }
                }
              });
            }
          } else {
            // Si nadie llega a 3 caballeros, se desmarca Gran Ejército
            ids.forEach(id => {
              const row = tableEl.querySelector(`[data-player-row="${CSS.escape(String(id))}"]`);
              if (row) {
                const cb = row.querySelector('.ng-largestarmy');
                if (cb) cb.checked = false;
              }
            });
          }
          recalcPoints();
        });
      });
    }

    recalcPoints = () => {
      const currentExp = document.getElementById('ngExpansion').value;
      const currentCyC = (currentExp === 'Ciudades y Caballeros' || currentExp === 'Ciudades y Caballeros + Navegantes');
      const currentNav = (currentExp === 'Navegantes' || currentExp === 'Ciudades y Caballeros + Navegantes');
      const currentEP = (currentExp === 'Exploradores y Piratas');
      const currentBoardId = document.getElementById('ngBoard')?.value;
      const currentIsOceania = (currentBoardId === 'oceania3' || currentBoardId === 'oceania4' || currentBoardId === 'oceania6' || BOARD_TEMPLATES[currentBoardId]?.family === 'oceania');
      const currentForeignVp = getForeignIslandVp(currentBoardId);
      const useEA = document.getElementById('ngOptEntreAmigos')?.checked;
      const targetVp = parseInt(document.getElementById('ngTargetVp')?.value, 10) || 10;

      let maxPts = -1;
      const playerTotals = [];

      ids.forEach(id => {
        const row = tableEl.querySelector(`[data-player-row="${CSS.escape(String(id))}"]`);
        if (!row) return;
        const num = sel => {
          const el = row.querySelector(sel);
          return el ? (parseInt(el.value, 10) || 0) : 0;
        };
        const bool = sel => {
          const el = row.querySelector(sel);
          return el ? el.checked : false;
        };

        let pts = (num('.ng-settlements') * 1) +
          (num('.ng-cities') * 2) +
          (!currentEP && bool('.ng-longestroad') ? 2 : 0) +
          (!currentEP && bool('.ng-portcaptain') ? 2 : 0);

        if (useEA) {
          pts += (num('.ng-entreamigos') * 1);
        }
        if (currentEP) {
          pts += (num('.ng-missionvp') * 1) + (num('.ng-missionbonuses') * 1);
        }
        if (currentCyC) {
          pts += (num('.ng-metropolis') * 4) +
            (num('.ng-campeador') * 1) +
            (bool('.ng-merchant') ? 1 : 0) +
            (bool('.ng-imprenta') ? 1 : 0) +
            (bool('.ng-constitucion') ? 1 : 0);
        }
        if (currentNav && !currentIsOceania && currentForeignVp > 0) {
          pts += (num('.ng-foreign-islands') * currentForeignVp);
        }
        if (!currentCyC && !currentEP) {
          pts += (num('.ng-vpdev') * 1) +
            (bool('.ng-largestarmy') ? 2 : 0);
        }

        const ptsInput = row.querySelector('.ng-points');
        if (ptsInput) ptsInput.value = pts;

        const settInput = row.querySelector('.ng-settlements');
        if (settInput) {
          const pob = num('.ng-settlements');
          const ciu = num('.ng-cities');
          const met = num('.ng-metropolis');
          const built = currentCyC ? (pob + Math.max(0, (ciu + met) - 1)) : (pob + ciu);
          settInput.title = `${pob} poblados en mesa (${built} fundados en total a lo largo de la partida)`;
        }

        const hasBoot = bool('.ng-botavieja');
        const personalTarget = hasBoot ? (targetVp + 1) : targetVp;
        const reached = (pts >= personalTarget);
        row.classList.toggle('target-reached', reached);

        if (ptsInput) {
          const bootNote = hasBoot ? ' · Bota Vieja +1 PV' : '';
          ptsInput.title = reached ? `🎯 Meta alcanzada (${pts}/${personalTarget} PV${bootNote})` : `${pts}/${personalTarget} PV (Meta: ${personalTarget} PV${bootNote})`;
        }

        const pct = personalTarget > 0 ? Math.round((pts / personalTarget) * 100) : 0;
        const pctEl = row.querySelector('.ng-goal-pct');
        if (pctEl) {
          pctEl.textContent = `${pct}%`;
          pctEl.style.color = reached ? '#2e7d32' : (pct >= 80 ? 'var(--brass-dark)' : 'var(--ink)');
          pctEl.title = `${pts} de ${personalTarget} PV necesarios (${pct}%)`;
        }

        if (reached && pts > maxPts) maxPts = pts;
        playerTotals.push({ id, pts, personalTarget, reached, row });
      });

      const winners = playerTotals.filter(p => p.reached && p.pts === maxPts);
      if (winners.length === 1) {
        const anyChecked = [...tableEl.querySelectorAll('.ng-winner')].some(cb => cb.checked);
        if (!anyChecked) {
          const winRow = tableEl.querySelector(`[data-player-row="${CSS.escape(String(winners[0].id))}"]`);
          const winCb = winRow?.querySelector('.ng-winner');
          if (winCb) winCb.checked = true;
        }
      }
    }

    function syncPieceColorUi() {
      const selects = [...tableEl.querySelectorAll('.ng-piececolor')];
      const chosenByRow = selects.map(sel => sel.value);
      selects.forEach((sel, idx) => {
        const myVal = chosenByRow[idx];
        const takenByOthers = new Set(chosenByRow.filter((v, i) => i !== idx && v));
        const available = CATAN_PIECE_COLORS.filter(c => c.id === myVal || !takenByOthers.has(c.id));
        sel.innerHTML = `<option value="">— Sin color —</option>` + available.map(c =>
          `<option value="${c.id}" ${c.id === myVal ? 'selected' : ''}>${c.name}</option>`
        ).join('');
        sel.value = myVal;
        const dot = sel.parentElement?.querySelector('.piece-color-dot');
        const meta = getPieceColorMeta(myVal);
        if (dot) {
          dot.classList.toggle('piece-color-dot--empty', !meta);
          dot.style.background = meta ? meta.hex : '';
        }
        sel.classList.remove('is-dup-color');
        sel.title = 'Color de fichas usado en esta partida (solo muestra colores disponibles)';
      });
    }

    tableEl.addEventListener('change', (ev) => {
      if (ev.target && ev.target.classList && ev.target.classList.contains('ng-piececolor')) {
        syncPieceColorUi();
      }
      recalcPoints();
    });
    tableEl.addEventListener('input', recalcPoints);
    syncPieceColorUi();
    recalcPoints();
  }

  renderStatsTable();

  document.getElementById('btnSaveGame').addEventListener('click', async () => {
    const ids = getSelectedIds();
    if (ids.length === 0) { showInlineMessage('newGameMsg', 'Selecciona al menos un jugador.'); return; }
    const entries = ids.map(id => {
      const row = document.querySelector(`[data-player-row="${CSS.escape(String(id))}"]`);
      const num = sel => {
        const el = row.querySelector(sel);
        return el ? (parseInt(el.value, 10) || 0) : 0;
      };
      const bool = sel => {
        const el = row.querySelector(sel);
        return el ? el.checked : false;
      };
      return {
        playerId: id,
        name: appState.players.find(p => p.id === id).name,
        pieceColor: row.querySelector('.ng-piececolor')?.value || null,
        points: num('.ng-points'),
        settlements: num('.ng-settlements'),
        cities: num('.ng-cities'),
        missionVp: num('.ng-missionvp'),
        missionBonuses: num('.ng-missionbonuses'),
        metropolis: num('.ng-metropolis'),
        campeador: num('.ng-campeador'),
        entreAmigos: num('.ng-entreamigos'),
        botaVieja: bool('.ng-botavieja'),
        merchant: bool('.ng-merchant'),
        imprenta: bool('.ng-imprenta'),
        constitucion: bool('.ng-constitucion'),
        foreignIslands: num('.ng-foreign-islands'),
        devCards: num('.ng-devcards'),
        knights: num('.ng-knights'),
        monopolies: num('.ng-monopolies'),
        inventions: num('.ng-inventions'),
        roadCards: num('.ng-roadcards'),
        vpDev: num('.ng-vpdev'),
        longestRoad: bool('.ng-longestroad'),
        largestArmy: bool('.ng-largestarmy'),
        portCaptain: bool('.ng-portcaptain'),
        winner: bool('.ng-winner')
      };
    });

    // Validar que no haya dos jugadores con el mismo color de ficha en la misma partida
    const seenColors = new Set();
    for (const entry of entries) {
      if (!entry.pieceColor) continue;
      if (seenColors.has(entry.pieceColor)) {
        const meta = getPieceColorMeta(entry.pieceColor);
        showInlineMessage('newGameMsg', `Dos jugadores no pueden usar el mismo color de fichas (${meta ? meta.name : entry.pieceColor}) en la misma partida.`);
        return;
      }
      seenColors.add(entry.pieceColor);
    }

    entries.sort((a, b) => {
      if (b.winner !== a.winner) return (b.winner ? 1 : 0) - (a.winner ? 1 : 0);
      return b.points - a.points;
    });

    const boardId = document.getElementById('ngBoard').value;
    const expansion = document.getElementById('ngExpansion').value;
    const seed = document.getElementById('ngSeed').value.trim() || null;
    const useEA = document.getElementById('ngOptEntreAmigos')?.checked || false;
    const useBV = document.getElementById('ngOptBotaVieja')?.checked || false;
    const usePC = document.getElementById('ngOptPortCaptain')?.checked || false;
    const useFR = document.getElementById('ngOptFriendlyRobber')?.checked || false;
    const useEV = document.getElementById('ngOptEventCards')?.checked || false;
    const useC2 = document.getElementById('ngOptCatanForTwo')?.checked || false;
    const useHC = document.getElementById('ngOptHelpers')?.checked || false;
    const targetVp = parseInt(document.getElementById('ngTargetVp')?.value, 10) || getEffectiveTargetVp(boardId, expansion, useEA, usePC);

    // Instantánea del mapa: se conserva al editar (si no cambió la semilla) o se toma del mapa
    // con el que se pulsó "Registrar partida con este mapa".
    let boardSnapshot = null;
    const isNewGame = !appState.editingGameId;
    if (appState.editingGameId) {
      const prev = appState.games.find(g => g.id === appState.editingGameId);
      if (prev?.boardSnapshot && prev.seed === seed) boardSnapshot = prev.boardSnapshot;
    }
    if (!boardSnapshot && appState.pendingBoardSnapshot && seed &&
      (appState.pendingBoardSnapshot.inputSeed === seed || appState.pendingBoardSnapshot.seed === seed)) {
      boardSnapshot = appState.pendingBoardSnapshot;
    }

    if (appState.editingGameId) {
      const idx = appState.games.findIndex(g => g.id === appState.editingGameId);
      if (idx !== -1) {
        appState.games[idx] = {
          schemaVersion: SCHEMA_VERSION,
          id: appState.editingGameId,
          date: document.getElementById('ngDate').value,
          groupId: document.getElementById('ngGroup').value || null,
          boardId: boardId || null,
          boardLabel: boardId ? BOARD_TEMPLATES[boardId]?.label : null,
          expansion: expansion || 'Catán Estándar',
          entreAmigos: useEA,
          botaVieja: useBV,
          portCaptain: usePC,
          friendlyRobber: useFR,
          eventCards: useEV,
          catanForTwo: useC2,
          helpersOfCatan: useHC,
          seed,
          targetVp,
          boardSnapshot,
          entries
        };
      }
      appState.editingGameId = null;
    } else {
      appState.games.push({
        schemaVersion: SCHEMA_VERSION,
        id: uid(),
        date: document.getElementById('ngDate').value,
        groupId: document.getElementById('ngGroup').value || null,
        boardId: boardId || null,
        boardLabel: boardId ? BOARD_TEMPLATES[boardId]?.label : null,
        expansion: expansion || 'Catán Estándar',
        entreAmigos: useEA,
        botaVieja: useBV,
        portCaptain: usePC,
        friendlyRobber: useFR,
        eventCards: useEV,
        catanForTwo: useC2,
        helpersOfCatan: useHC,
        seed,
        targetVp,
        boardSnapshot,
        entries
      });
    }

    appState.pendingBoardSnapshot = null;
    await saveKey('catan_games', appState.games);
    switchStatsSub('history');

    // Recordatorio de respaldo cada 5 partidas nuevas sin exportar.
    const unsaved = gamesSinceBackup();
    if (isNewGame && unsaved >= 5 && unsaved % 5 === 0) {
      showToast(`💾 Llevas ${unsaved} partidas sin respaldar. Exporta un respaldo en la pestaña 💾 Respaldo.`, 'warn', 9000);
    }
  });
}

export function renderHistoryView() {
  const el = document.getElementById('sub-history');
  if (appState.games.length === 0) { el.innerHTML = '<div class="empty-state">Todavía no hay partidas registradas.</div>'; return; }
  const sorted = [...appState.games].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  el.innerHTML = sorted.map(g => `
<div class="game-card">
  <div class="game-card-head">
    <div class="inline-badges">
      <b>${escapeHtml(g.date || 'Sin fecha')}</b>
      ${g.expansion ? ` <span class="badge good">${escapeHtml(g.expansion)}</span>` : ''}
      ${g.boardLabel ? ` <span class="badge mid">${escapeHtml(g.boardLabel)}</span>` : ''}
      ${g.entreAmigos ? ` <span class="badge badge-green">🤝 Entre amigos</span>` : ''}
      ${g.botaVieja ? ` <span class="badge badge-fish">🐟 Pescadores</span>` : ''}
      ${g.friendlyRobber ? ` <span class="badge badge-green">🤝 Ladrón Amigable</span>` : ''}
      ${g.eventCards ? ` <span class="badge badge-purple">🃏 Eventos</span>` : ''}
      ${g.catanForTwo ? ` <span class="badge badge-amber">👥 Para Dos</span>` : ''}
      ${g.helpersOfCatan ? ` <span class="badge badge-teal">🧑‍🤝‍🧑 Ayudantes</span>` : ''}
      <span class="badge badge-blue" title="Meta de victoria">🎯 ${g.targetVp || 10} PV</span>
      ${g.seed ? ` <span class="badge badge-seed" title="Semilla de mapa">🎲 ${escapeHtml(g.seed)}</span>` : ''}
    </div>
    <div class="inline-actions">
      ${(g.boardSnapshot || (g.seed && g.boardId)) ? `<button class="btn-icon btn-icon-sm" data-view-map="${escapeHtml(g.id)}" title="${g.boardSnapshot ? 'Ver el mapa exacto de esta partida' : 'Regenerar el mapa desde la semilla (aproximado)'}">🗺️</button>` : ''}
      <button class="btn-icon btn-icon-sm" data-edit-game="${escapeHtml(g.id)}" title="Editar partida">✏️</button>
      <button class="btn-icon" data-del-game="${escapeHtml(g.id)}" title="Eliminar">✕</button>
    </div>
  </div>
  <div class="game-card-body">
    ${g.entries.map(e => {
    const isCyC = (g.expansion === 'Ciudades y Caballeros' || g.expansion === 'Ciudades y Caballeros + Navegantes');
    const isEP = (g.expansion === 'Exploradores y Piratas');
    const personalTarget = (g.targetVp || 10) + (e.botaVieja ? 1 : 0);
    const pts = e.points || 0;
    const pct = personalTarget ? Math.round((pts / personalTarget) * 100) : 0;
    const pob = e.settlements || 0;
    const ciu = e.cities || 0;
    const met = e.metropolis || 0;
    const built = isCyC ? (pob + Math.max(0, (ciu + met) - 1)) : (pob + ciu);
    let details = `${pts} PV <span class="stat-sub-pct" title="Meta de victoria: ${personalTarget} PV ${e.botaVieja ? '(con Bota Vieja +1)' : ''} (${pct}%)">(${pct}%)</span> · ${pob} <span class="stat-sub-built" title="${pob} en mesa (${built} construidos en total)">(${built})</span> pob · ${ciu} ${isEP ? 'asent. port.' : 'ciu'}`;
    if (e.missionVp) details += ` · 🧭 ${e.missionVp} PV mis.`;
    if (e.missionBonuses) details += ` · 🏅 ${e.missionBonuses} bono${e.missionBonuses === 1 ? '' : 's'}`;
    if (e.metropolis) details += ` · 🏛️ ${e.metropolis} met.`;
    if (e.campeador) details += ` · 🛡️ ${typeof e.campeador === 'number' ? e.campeador : 1} camp.`;
    if (e.botaVieja) details += ` · 👢 Bota Vieja`;
    if (e.entreAmigos) details += ` · 🤝 ${e.entreAmigos} amigos`;
    if (e.foreignIslands) details += ` · 🏝️ ${e.foreignIslands} islas for.`;
    if (e.merchant) details += ` · 💼 Comerciante`;
    if (e.imprenta) details += ` · 📜 Imprenta`;
    if (e.constitucion) details += ` · 📜 Constitución`;
    if (e.devCards || e.knights || e.monopolies || e.inventions || e.roadCards || e.vpDev) {
      details += ` · ⚔️${e.knights || 0} 💰${e.monopolies || 0} 📜${e.inventions || 0} 🛣️${e.roadCards || 0} 🏛️${e.vpDev || 0} (${e.devCards || 0} dev. tot.)`;
    }
    if (e.longestRoad) details += ` · 🛣️`;
    if (e.largestArmy) details += ` · ⚔️`;
    if (e.portCaptain) details += ` · ⚓`;
    const pcMeta = getPieceColorMeta(e.pieceColor);
    const colorPill = pcMeta
      ? `<span class="history-color-pill" title="Jugó con fichas ${pcMeta.name}"><span class="color-dot" style="background:${pcMeta.hex}"></span>${pcMeta.name}</span>`
      : '';
    return `<div class="game-entry ${e.winner ? 'is-winner' : ''}">
        <span>${e.winner ? '🏆 ' : ''}${escapeHtml(e.name)}${colorPill}</span>
        <span>${details}</span>
      </div>`;
  }).join('')}
  </div>
</div>`).join('');

  el.querySelectorAll('[data-view-map]').forEach(btn => {
    btn.addEventListener('click', () => {
      const g = appState.games.find(x => x.id === btn.dataset.viewMap);
      if (!g) return;
      const snap = g.boardSnapshot || { templateId: g.boardId, seed: g.seed, opts: null, approx: true };
      restoreBoardSnapshot(snap, g.date || null);
    });
  });

  el.querySelectorAll('[data-edit-game]').forEach(btn => {
    btn.addEventListener('click', () => {
      startEditGame(btn.dataset.editGame);
    });
  });

  el.querySelectorAll('[data-del-game]').forEach(btn => {
    wireConfirmDelete(btn, async () => {
      if (appState.editingGameId === btn.dataset.delGame) appState.editingGameId = null;
      appState.games = appState.games.filter(g => g.id !== btn.dataset.delGame);
      await saveKey('catan_games', appState.games);
      renderHistoryView();
    });
  });
}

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

export function computePlayerStats(playerId, gamesSource = null) {
  const games = gamesSource || appState.games;
  const entries = games.flatMap(g => g.entries.filter(e => e.playerId === playerId));
  const gamesPlayed = entries.length;
  const wins = entries.filter(e => e.winner).length;
  const sum = k => entries.reduce((a, e) => a + (e[k] || 0), 0);
  const sumCamp = entries.reduce((a, e) => a + (typeof e.campeador === 'number' ? e.campeador : (e.campeador ? 1 : 0)), 0);

  let totalSettlementsBuilt = 0;
  let sumGoalPct = 0;
  const colorMap = new Map();
  games.forEach(g => {
    const isCyC = (g.expansion === 'Ciudades y Caballeros' || g.expansion === 'Ciudades y Caballeros + Navegantes');
    const baseTargetVp = g.targetVp || 10;
    g.entries.forEach(e => {
      if (e.playerId === playerId) {
        const pob = e.settlements || 0;
        const ciu = e.cities || 0;
        const met = e.metropolis || 0;
        if (isCyC) {
          totalSettlementsBuilt += pob + Math.max(0, (ciu + met) - 1);
        } else {
          totalSettlementsBuilt += pob + ciu;
        }
        const personalTarget = e.botaVieja ? (baseTargetVp + 1) : baseTargetVp;
        if (personalTarget > 0) {
          sumGoalPct += ((e.points || 0) / personalTarget) * 100;
        }
        const cMeta = getPieceColorMeta(e.pieceColor);
        if (cMeta) {
          const cur = colorMap.get(cMeta.id) || { ...cMeta, games: 0, wins: 0 };
          cur.games++;
          if (e.winner) cur.wins++;
          colorMap.set(cMeta.id, cur);
        }
      }
    });
  });

  const colorList = [...colorMap.values()].map(c => ({ ...c, winPct: c.games ? (c.wins / c.games) * 100 : 0 }));
  const favoriteColor = colorList.length
    ? [...colorList].sort((a, b) => (b.games - a.games) || (b.wins - a.wins))[0]
    : null;
  const bestColor = colorList.filter(c => c.wins > 0).length
    ? [...colorList].filter(c => c.wins > 0).sort((a, b) => (b.winPct - a.winPct) || (b.wins - a.wins) || (b.games - a.games))[0]
    : null;

  const goalPct = gamesPlayed ? (sumGoalPct / gamesPlayed) : 0;

  return {
    gamesPlayed, wins, winPct: gamesPlayed ? wins / gamesPlayed * 100 : 0,
    goalPct,
    avgPoints: gamesPlayed ? sum('points') / gamesPlayed : 0,
    favoriteColor,
    bestColor,
    colorBreakdown: colorList,
    totalCities: sum('cities'), totalSettlements: sum('settlements'),
    totalSettlementsBuilt,
    totalMetropolis: sum('metropolis'), totalCampeador: sumCamp,
    totalEntreAmigos: sum('entreAmigos'),
    totalMerchants: entries.filter(e => e.merchant).length,
    totalImprenta: entries.filter(e => e.imprenta).length, totalConstitucion: entries.filter(e => e.constitucion).length,
    totalForeignIslands: sum('foreignIslands'),
    totalDev: sum('devCards'), totalKnights: sum('knights'), totalMonopolies: sum('monopolies'), totalInventions: sum('inventions'), totalRoadCards: sum('roadCards'), totalVpDev: sum('vpDev'),
    longestRoads: entries.filter(e => e.longestRoad).length, largestArmies: entries.filter(e => e.largestArmy).length, portCaptains: entries.filter(e => e.portCaptain).length,
    totalBotaVieja: entries.filter(e => e.botaVieja).length
  };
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

export function buildStatsChartsHtml(playerStats, games = []) {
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

  const kpiHtml = `<div class="stats-kpi-strip">
    <div class="stats-kpi-card"><span class="stats-kpi-label">Partidas</span><b class="stats-kpi-value">${totalGames}</b></div>
    <div class="stats-kpi-card"><span class="stats-kpi-label">Líder en victorias</span><b class="stats-kpi-value">${escapeHtml(topLeader.player.name)} (${topLeader.stats.wins})</b></div>
    <div class="stats-kpi-card"><span class="stats-kpi-label">% Meta promedio</span><b class="stats-kpi-value">${avgGoalAll.toFixed(1)}%</b></div>
    <div class="stats-kpi-card"><span class="stats-kpi-label">Modo favorito</span><b class="stats-kpi-value">${escapeHtml(topExp ? topExp[0] : '—')}</b></div>
  </div>`;

  // 1. Gráfica horizontal: % de victorias
  const barRowH = 28;
  const barPadTop = 10;
  const labelW = 104;
  const trackW = 180;
  const valW = 108;
  const barW = labelW + trackW + valW;
  const buildBarSvg = (rows, getPct, getValText, maxPct = 100, refLinePct = null) => {
    const h = barPadTop + rows.length * barRowH + 8;
    let body = '';
    if (refLinePct !== null && maxPct > 0) {
      const rx = labelW + (refLinePct / maxPct) * trackW;
      body += `<line x1="${rx.toFixed(1)}" y1="${barPadTop - 4}" x2="${rx.toFixed(1)}" y2="${h - 4}" stroke="#8F6A1E" stroke-width="1" stroke-dasharray="3,3" opacity="0.6"/>`;
    }
    rows.forEach((item, idx) => {
      const y = barPadTop + idx * barRowH;
      const pct = Math.max(0, Math.min(maxPct, getPct(item)));
      const fillW = Math.max(pct > 0 ? 4 : 0, (pct / maxPct) * trackW);
      const color = sanitizeColor(item.player.color);
      const shortName = item.player.name.length > 13 ? item.player.name.slice(0, 12) + '…' : item.player.name;
      body += `<text x="${labelW - 8}" y="${y + 15}" text-anchor="end" font-size="11.5" font-weight="600" fill="#2A2620">${escapeHtml(shortName)}</text>`;
      body += `<rect x="${labelW}" y="${y + 4}" width="${trackW}" height="15" rx="4" fill="rgba(42,38,32,0.09)"/>`;
      if (fillW > 0) {
        const strokeAttr = color.toLowerCase() === '#e8dcc0' ? ' stroke="rgba(42,38,32,0.45)" stroke-width="1"' : '';
        body += `<rect x="${labelW}" y="${y + 4}" width="${fillW.toFixed(1)}" height="15" rx="4" fill="${color}" opacity="0.92"${strokeAttr}/>`;
      }
      body += `<text x="${labelW + trackW + 8}" y="${y + 15}" font-size="11" font-weight="700" fill="#2A2620">${escapeHtml(getValText(item))}</text>`;
    });
    return `<svg class="stats-svg-chart" viewBox="0 0 ${barW} ${h}" role="img" aria-label="Gráfica de barras">${body}</svg>`;
  };

  const winChartSvg = buildBarSvg(
    byWinPct,
    x => x.stats.winPct,
    x => `${x.stats.winPct.toFixed(0)}% (${x.stats.wins}/${x.stats.gamesPlayed})`,
    100,
    null
  );

  const maxGoal = Math.max(110, ...byGoal.map(x => Math.ceil(x.stats.goalPct / 10) * 10));
  const goalChartSvg = buildBarSvg(
    byGoal,
    x => x.stats.goalPct,
    x => `${x.stats.goalPct.toFixed(0)}% · ${x.stats.avgPoints.toFixed(1)} PV`,
    maxGoal,
    100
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
      grid += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${padL + plotW}" y2="${y.toFixed(1)}" stroke="${isGoal ? '#8F6A1E' : 'rgba(42,38,32,0.14)'}" stroke-width="${isGoal ? '1.3' : '1'}" ${isGoal ? 'stroke-dasharray="4,3"' : ''}/>`;
      grid += `<text x="${padL - 6}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" font-size="10" fill="${isGoal ? '#8F6A1E' : '#5B5240'}" font-weight="${isGoal ? '700' : '500'}">${tick}%</text>`;
    });

    chrono.forEach((g, idx) => {
      if (chrono.length > 8 && idx !== 0 && idx !== chrono.length - 1 && idx % 2 !== 0) return;
      const x = xAt(idx);
      const lbl = g.date ? g.date.slice(5) : `#${idx + 1}`;
      grid += `<text x="${x.toFixed(1)}" y="${svgH - 6}" text-anchor="middle" font-size="9.5" fill="#5B5240">${escapeHtml(lbl)}</text>`;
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
      <div class="stats-chart-title">📈 Evolución de % Meta PV (últimas ${chrono.length} partidas)</div>
      <svg class="stats-svg-chart" viewBox="0 0 ${svgW} ${svgH}" role="img" aria-label="Evolución de porcentaje de meta por partida">${grid}${lines}</svg>
      <div class="stats-chart-legend">${legendHtml}</div>
    </div>`;
  }

  // 3. Estadísticas globales por color de ficha (independiente del jugador)
  const colorStatsData = computeColorStats(games);
  let colorCardsHtml = '';
  if (colorStatsData.colors.length > 0) {
    const cRowsWin = colorStatsData.colors.map(c => ({ player: { name: c.name, color: c.hex }, stats: c }));
    const cRowsUsage = [...colorStatsData.colors]
      .sort((a, b) => (b.gamesPlayed - a.gamesPlayed) || (b.wins - a.wins))
      .map(c => ({ player: { name: c.name, color: c.hex }, stats: c }));
    const maxUses = Math.max(1, ...colorStatsData.colors.map(c => c.gamesPlayed));
    const colorWinSvg = buildBarSvg(
      cRowsWin,
      x => x.stats.winPct,
      x => `${x.stats.winPct.toFixed(0)}% (${x.stats.wins}/${x.stats.gamesPlayed})`,
      100,
      null
    );
    const colorUsageSvg = buildBarSvg(
      cRowsUsage,
      x => x.stats.gamesPlayed,
      x => `${x.stats.gamesPlayed}× · ${x.stats.goalPct.toFixed(0)}% meta`,
      maxUses,
      null
    );
    const untaggedHint = colorStatsData.untaggedEntries > 0
      ? ` · ${colorStatsData.untaggedEntries} sin color`
      : '';
    const topWinnerColor = colorStatsData.colors[0];
    colorCardsHtml = `
    <div class="stats-chart-card">
      <div class="stats-chart-title">🎨 Victorias por Color de Ficha</div>
      <div class="stats-chart-sub">Líder: <b>${escapeHtml(topWinnerColor.name)}</b> (${topWinnerColor.winPct.toFixed(0)}%)${untaggedHint}</div>
      ${colorWinSvg}
    </div>
    <div class="stats-chart-card">
      <div class="stats-chart-title">🎨 Uso y Rendimiento por Color</div>
      <div class="stats-chart-sub">${colorStatsData.colors.map(c => `${escapeHtml(c.name)}: ${escapeHtml(c.topPlayerName || '—')} (${c.topPlayerGames})`).slice(0, 4).join(' · ')}</div>
      ${colorUsageSvg}
    </div>`;
  }

  return `${kpiHtml}<div class="stats-charts-grid">
    <div class="stats-chart-card">
      <div class="stats-chart-title">🏆 Tasa de Victoria</div>
      ${winChartSvg}
    </div>
    <div class="stats-chart-card">
      <div class="stats-chart-title">🎯 Rendimiento Promedio (% Meta · PV)</div>
      ${goalChartSvg}
    </div>
    ${colorCardsHtml}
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
      colors.forEach(c => {
        const d = raw.get(c.id);
        cells[c.id] = d
          ? { games: d.games, wins: d.wins, winPct: (d.wins / d.games) * 100, avgPoints: d.sumPoints / d.games }
          : null;
      });
      return { player: p, cells };
    });

  return { colors, rows };
}

export function computeHeadToHead(playerAId, playerBId, games = []) {
  const res = {
    sharedGames: 0,
    aAhead: 0, bAhead: 0, ties: 0,
    aWins: 0, bWins: 0, otherWins: 0,
    aAvgPts: 0, bAvgPts: 0,
    aGoalPct: 0, bGoalPct: 0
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
  });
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
    `<th class="cell-center" title="Fichas ${escapeHtml(c.name)}"><span class="color-dot piece-color-dot" style="background:${c.hex}"></span><span>${escapeHtml(c.name)}</span></th>`
  ).join('');

  const bodyRows = rows.map(({ player, cells }) => {
    const tds = colors.map(c => {
      const d = cells[c.id];
      if (!d) return `<td class="cell-center matrix-cell-empty">—</td>`;
      const strong = d.wins > 0 && d.winPct >= 50 ? ' matrix-cell-strong' : '';
      const tip = `${player.name} con ${c.name}: ${d.wins} vict. en ${d.games} part. (${d.winPct.toFixed(0)}%) · ${d.avgPoints.toFixed(1)} PV prom.`;
      return `<td class="cell-center${strong}" title="${escapeHtml(tip)}"><b>${d.wins}/${d.games}</b><span class="matrix-pct">${d.winPct.toFixed(0)}%</span></td>`;
    }).join('');
    return `<tr><td><span class="color-dot" style="background:${sanitizeColor(player.color)}"></span>${escapeHtml(player.name)}</td>${tds}</tr>`;
  }).join('');

  return `<div class="stats-chart-card">
    <div class="stats-chart-title">🧩 Matriz Jugador × Color</div>
    <div class="stats-chart-sub">Victorias / partidas y % con cada color de ficha</div>
    <div class="matrix-wrap"><table class="data-table matrix-table"><thead><tr><th>Jugador</th>${headCols}</tr></thead><tbody>${bodyRows}</tbody></table></div>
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
    bodyHtml = `<div class="h2h-empty"><b>${escapeHtml(pA.name)}</b> y <b>${escapeHtml(pB.name)}</b> aún no han coincidido en partidas con los filtros actuales.</div>`;
  } else {
    const colA = sanitizeColor(pA.color);
    const colB = sanitizeColor(pB.color);
    const total = h.sharedGames;
    const wA = (h.aAhead / total) * 320;
    const wTie = (h.ties / total) * 320;
    const wB = (h.bAhead / total) * 320;
    const barSvg = `<svg class="h2h-bar-svg" viewBox="0 0 320 18" preserveAspectRatio="none" role="img" aria-label="Balance cara a cara">
      <rect x="0" y="2" width="320" height="14" rx="7" fill="rgba(42,38,32,0.12)"/>
      ${wA > 0 ? `<rect x="0" y="2" width="${wA.toFixed(1)}" height="14" rx="4" fill="${colA}"/>` : ''}
      ${wTie > 0 ? `<rect x="${wA.toFixed(1)}" y="2" width="${wTie.toFixed(1)}" height="14" fill="#9A8F7A"/>` : ''}
      ${wB > 0 ? `<rect x="${(wA + wTie).toFixed(1)}" y="2" width="${wB.toFixed(1)}" height="14" rx="4" fill="${colB}"/>` : ''}
    </svg>`;

    bodyHtml = `
      <div class="h2h-headline">
        <span><span class="color-dot" style="background:${colA}"></span><b>${escapeHtml(pA.name)}</b> (${h.aAhead})</span>
        <span class="h2h-vs-count">${h.sharedGames} ${h.sharedGames === 1 ? 'duelo' : 'duelos'}${h.ties ? ` · ${h.ties} emp.` : ''}</span>
        <span>(${h.bAhead}) <b>${escapeHtml(pB.name)}</b><span class="color-dot h2h-dot-right" style="background:${colB}"></span></span>
      </div>
      ${barSvg}
      <div class="h2h-summary-grid">
        <div class="h2h-stat-box"><span>Victorias directas</span><b>${h.aWins} – ${h.bWins}</b>${h.otherWins ? `<small>${h.otherWins} otro jugador</small>` : ''}</div>
        <div class="h2h-stat-box"><span>PV promedio juntos</span><b>${h.aAvgPts.toFixed(1)} – ${h.bAvgPts.toFixed(1)}</b></div>
        <div class="h2h-stat-box"><span>% Meta PV juntos</span><b>${h.aGoalPct.toFixed(0)}% – ${h.bGoalPct.toFixed(0)}%</b></div>
      </div>`;
  }

  return `<div class="stats-chart-card">
    <div class="stats-chart-title">⚔️ Cara a Cara (Head-to-Head)</div>
    <div class="stats-chart-sub">Partidas en las que coincidieron ambos jugadores</div>
    <div class="h2h-pickers">
      <select id="h2hSelectA" aria-label="Jugador A">${optsFor(aId, bId)}</select>
      <span class="h2h-vs">vs</span>
      <select id="h2hSelectB" aria-label="Jugador B">${optsFor(bId, aId)}</select>
    </div>
    ${bodyHtml}
  </div>`;
}

export function getVisibleStatsColumns(filteredGames = [], filters = {}) {
  const exp = (filters && filters.expansion) || '';
  const exps = new Set((filteredGames || []).map(g => g.expansion || 'Catán Estándar'));
  const isCycExp = e => e === 'Ciudades y Caballeros' || e === 'Ciudades y Caballeros + Navegantes' || e === 'Personalizado';
  const isNavExp = e => e === 'Navegantes' || e === 'Ciudades y Caballeros + Navegantes' || e === 'Personalizado';

  const isEpOnly = exp === 'Exploradores y Piratas' || (filteredGames.length > 0 && [...exps].every(e => e === 'Exploradores y Piratas'));
  const isCycOnly = exp === 'Ciudades y Caballeros' || exp === 'Ciudades y Caballeros + Navegantes'
    || (filteredGames.length > 0 && [...exps].every(e => e === 'Ciudades y Caballeros' || e === 'Ciudades y Caballeros + Navegantes'));

  const showCyC = exp ? isCycExp(exp) : (filteredGames.length === 0 || [...exps].some(isCycExp));
  const showNav = exp ? isNavExp(exp) : (filteredGames.length === 0 || [...exps].some(isNavExp));
  const showDevCards = !isCycOnly && !isEpOnly;
  const showLongestRoad = !isEpOnly;
  const showPortCaptain = !isEpOnly;
  const showBotaVieja = !isEpOnly;

  const cols = [
    { key: 'name', label: 'Jugador', sortable: true, render: (p) => `<td><span class="color-dot" style="background:${sanitizeColor(p.color)}"></span>${escapeHtml(p.name)}</td>` },
    { key: 'favoriteColor', label: '🎨 Color fav.', sortable: false, title: 'Color de ficha más usado por el jugador (pasa el cursor para ver su color talismán)',
      render: (p, s) => {
        const fav = s.favoriteColor;
        const best = s.bestColor;
        const tip = fav
          ? `Más usado: ${fav.name} (${fav.games} partidas, ${fav.wins} vict.)${best ? ` · Talismán: ${best.name} (${best.winPct.toFixed(0)}%, ${best.wins}/${best.games})` : ''}`
          : 'Sin colores registrados aún en partidas';
        return fav
          ? `<td class="fav-color-cell" title="${escapeHtml(tip)}"><span class="color-dot" style="background:${fav.hex}"></span>${escapeHtml(fav.name)} <span class="stat-sub-pct">(${fav.games})</span></td>`
          : `<td class="fav-color-cell" title="${escapeHtml(tip)}">—</td>`;
      }
    },
    { key: 'gamesPlayed', label: 'Partidas', sortable: true, render: (p, s) => `<td>${s.gamesPlayed}</td>` },
    { key: 'wins', label: 'Victorias', sortable: true, render: (p, s) => `<td>${s.wins}</td>` },
    { key: 'winPct', label: '% Vict.', sortable: true, render: (p, s) => `<td>${s.winPct.toFixed(0)}%</td>` },
    { key: 'goalPct', label: '% Meta PV', sortable: true, title: 'Porcentaje promedio de puntos alcanzados respecto a la meta de victoria de cada partida', render: (p, s) => `<td><b>${s.goalPct.toFixed(1)}%</b></td>` },
    { key: 'avgPoints', label: 'Puntos prom.', sortable: true, render: (p, s) => `<td>${s.avgPoints.toFixed(1)}</td>` },
    { key: 'totalCities', label: isEpOnly ? '⚓ Asent. Port.' : 'Ciudades', sortable: true, render: (p, s) => `<td>${s.totalCities}</td>` },
    { key: 'totalSettlements', label: 'Poblados', sortable: true, title: 'Poblados finales en mesa (Total de poblados fundados a lo largo de las partidas)',
      render: (p, s) => `<td>${s.totalSettlements} <span class="stat-sub-built" title="${s.totalSettlements} en mesa (${s.totalSettlementsBuilt} construidos en total)">(${s.totalSettlementsBuilt})</span></td>`
    }
  ];

  if (showCyC) {
    cols.push(
      { key: 'totalMetropolis', label: '🏛️ Metróp.', sortable: true, title: 'Metrópolis', render: (p, s) => `<td>${s.totalMetropolis}</td>` },
      { key: 'totalCampeador', label: '🛡️ Camp.', sortable: true, title: 'Campeador de Catán', render: (p, s) => `<td>${s.totalCampeador}</td>` }
    );
  }
  cols.push({ key: 'totalEntreAmigos', label: '🤝 E. Amigos', sortable: true, title: 'Fichas de Miniexpansión Entre amigos', render: (p, s) => `<td>${s.totalEntreAmigos || 0}</td>` });
  if (showNav) {
    cols.push({ key: 'totalForeignIslands', label: '🏝️ Islas For.', sortable: true, title: 'Islas Foráneas', render: (p, s) => `<td>${s.totalForeignIslands}</td>` });
  }
  if (showCyC) {
    cols.push(
      { key: 'totalMerchants', label: '💼 Com.', sortable: true, title: 'Comerciante', render: (p, s) => `<td>${s.totalMerchants}</td>` },
      { key: 'totalImprenta', label: '📜 Impr.', sortable: true, title: 'Imprenta', render: (p, s) => `<td>${s.totalImprenta}</td>` },
      { key: 'totalConstitucion', label: '📜 Const.', sortable: true, title: 'Constitución', render: (p, s) => `<td>${s.totalConstitucion}</td>` }
    );
  }
  if (showDevCards) {
    cols.push(
      { key: 'totalKnights', label: '⚔️ Caballeros', sortable: true, render: (p, s) => `<td>${s.totalKnights}</td>` },
      { key: 'totalMonopolies', label: '💰 Monopolios', sortable: true, render: (p, s) => `<td>${s.totalMonopolies}</td>` },
      { key: 'totalInventions', label: '📜 Invención', sortable: true, render: (p, s) => `<td>${s.totalInventions}</td>` },
      { key: 'totalRoadCards', label: '🛣️ Carreteras', sortable: true, title: 'Cartas de Carreteras / Construcción de carreteras', render: (p, s) => `<td>${s.totalRoadCards || 0}</td>` },
      { key: 'totalVpDev', label: '🏛️ Puntos Dev', sortable: true, render: (p, s) => `<td>${s.totalVpDev}</td>` },
      { key: 'totalDev', label: 'Dev. Totales', sortable: true, render: (p, s) => `<td>${s.totalDev}</td>` }
    );
  }
  if (showLongestRoad) {
    cols.push({ key: 'longestRoads', label: '🛣️', sortable: true, title: 'Gran Ruta comercial', render: (p, s) => `<td>${s.longestRoads}</td>` });
  }
  if (showDevCards) {
    cols.push({ key: 'largestArmies', label: '⚔️', sortable: true, title: 'Gran Ejército', render: (p, s) => `<td>${s.largestArmies}</td>` });
  }
  if (showPortCaptain) {
    cols.push({ key: 'portCaptains', label: '⚓', sortable: true, title: 'Capitán de Puerto', render: (p, s) => `<td>${s.portCaptains}</td>` });
  }
  if (showBotaVieja) {
    cols.push({ key: 'totalBotaVieja', label: '👢', sortable: true, title: 'Veces que terminó con la Bota Vieja (Pescadores de Catán)', render: (p, s) => `<td>${s.totalBotaVieja || 0}</td>` });
  }
  return cols;
}

export function renderStatsAggView() {
  const el = document.getElementById('sub-stats');
  if (appState.players.length === 0) { el.innerHTML = '<div class="empty-state">Añade jugadores y registra partidas para ver estadísticas.</div>'; return; }

  const filters = appState.statsFilters || (appState.statsFilters = { groupId: '', expansion: '', dateFrom: '', dateTo: '' });
  const h2hState = appState.statsH2H || (appState.statsH2H = { a: '', b: '' });
  const allGames = appState.games || [];
  const filteredGames = filterGamesForStats(allGames, filters);
  const hasActiveFilters = Boolean(filters.groupId || filters.expansion || filters.dateFrom || filters.dateTo);

  const visibleCols = getVisibleStatsColumns(filteredGames, filters);
  const sortableKeys = new Set(visibleCols.filter(c => c.sortable).map(c => c.key));
  if (!sortableKeys.has(appState.statsSortKey)) {
    appState.statsSortKey = 'gamesPlayed';
    appState.statsSortDir = 'desc';
  }

  const expansionsPresent = [...new Set(allGames.map(g => g.expansion || 'Catán Estándar'))].sort();
  const hasUngrouped = allGames.some(g => !g.groupId);
  const groupOptionsHtml = `<option value="">Todos los grupos</option>`
    + appState.groups.map(g => `<option value="${escapeHtml(g.id)}" ${filters.groupId === g.id ? 'selected' : ''}>${escapeHtml(g.name)}</option>`).join('')
    + (hasUngrouped && appState.groups.length > 0 ? `<option value="__none__" ${filters.groupId === '__none__' ? 'selected' : ''}>(Sin grupo)</option>` : '');
  const expOptionsHtml = `<option value="">Todas las expansiones</option>`
    + expansionsPresent.map(exp => `<option value="${escapeHtml(exp)}" ${filters.expansion === exp ? 'selected' : ''}>${escapeHtml(exp)}</option>`).join('');

  const filterBarHtml = allGames.length > 0 ? `
    <div class="stats-filter-bar" id="statsFilterBar">
      <div class="stats-filter-field">
        <label for="statsFilterGroup">Grupo</label>
        <select id="statsFilterGroup">${groupOptionsHtml}</select>
      </div>
      <div class="stats-filter-field">
        <label for="statsFilterExp">Expansión</label>
        <select id="statsFilterExp">${expOptionsHtml}</select>
      </div>
      <div class="stats-filter-field">
        <label for="statsFilterFrom">Desde</label>
        <input type="date" id="statsFilterFrom" value="${escapeHtml(filters.dateFrom)}">
      </div>
      <div class="stats-filter-field">
        <label for="statsFilterTo">Hasta</label>
        <input type="date" id="statsFilterTo" value="${escapeHtml(filters.dateTo)}">
      </div>
      <div class="stats-filter-meta">
        <span class="stats-filter-count" id="statsFilterCount">Mostrando <b>${filteredGames.length}</b> de ${allGames.length} ${allGames.length === 1 ? 'partida' : 'partidas'}</span>
        ${hasActiveFilters ? `<button type="button" class="edit-banner-cancel" id="btnClearStatsFilters">✕ Limpiar</button>` : ''}
      </div>
    </div>` : '';

  const playerStats = appState.players.map(p => {
    const s = computePlayerStats(p.id, filteredGames);
    return { player: p, stats: s };
  });

  const visiblePlayerStats = hasActiveFilters
    ? playerStats.filter(item => item.stats.gamesPlayed > 0)
    : playerStats;

  visiblePlayerStats.sort((a, b) => {
    let valA, valB;
    if (appState.statsSortKey === 'name') {
      valA = a.player.name.toLowerCase();
      valB = b.player.name.toLowerCase();
      return appState.statsSortDir === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA);
    } else if (appState.statsSortKey === 'totalSettlements') {
      valA = (a.stats.totalSettlementsBuilt * 1000) + a.stats.totalSettlements;
      valB = (b.stats.totalSettlementsBuilt * 1000) + b.stats.totalSettlements;
      return appState.statsSortDir === 'asc' ? valA - valB : valB - valA;
    } else {
      valA = a.stats[appState.statsSortKey] ?? 0;
      valB = b.stats[appState.statsSortKey] ?? 0;
      return appState.statsSortDir === 'asc' ? valA - valB : valB - valA;
    }
  });

  const thSort = (key, label, title = '') => {
    const isActive = appState.statsSortKey === key;
    const arrow = isActive ? (appState.statsSortDir === 'asc' ? ' ▲' : ' ▼') : '';
    const activeClass = isActive ? ' class="sort-th-active"' : '';
    return `<th data-sort-key="${key}" title="${title || 'Haz clic para ordenar'}"${activeClass}>${label}${arrow}</th>`;
  };

  if (allGames.length > 0 && filteredGames.length === 0) {
    el.innerHTML = `${filterBarHtml}<div class="empty-state">No hay partidas que coincidan con los filtros seleccionados.</div>`;
  } else {
    const chartsHtml = buildStatsChartsHtml(visiblePlayerStats, filteredGames);
    const activePlayers = visiblePlayerStats.filter(x => x.stats.gamesPlayed > 0).map(x => x.player);
    const matrixHtml = buildPlayerColorMatrixHtml(activePlayers, filteredGames);
    const h2hHtml = buildHeadToHeadHtml(activePlayers, filteredGames, h2hState);
    const depthGridHtml = (matrixHtml || h2hHtml)
      ? `<div class="stats-depth-grid">${matrixHtml}${h2hHtml}</div>`
      : '';

    const theadCells = visibleCols.map(c =>
      c.sortable ? thSort(c.key, c.label, c.title || '') : `<th${c.title ? ` title="${escapeHtml(c.title)}"` : ''}>${c.label}</th>`
    ).join('');
    const tbodyRows = visiblePlayerStats.map(({ player: p, stats: s }) =>
      `<tr>${visibleCols.map(c => c.render(p, s)).join('')}</tr>`
    ).join('');

    el.innerHTML = `${filterBarHtml}${chartsHtml}${depthGridHtml}<div class="stats-table-wrap"><table class="data-table stats-sortable-table">
<thead><tr>${theadCells}</tr></thead>
<tbody>${tbodyRows}</tbody></table></div>`;
  }

  document.getElementById('statsFilterGroup')?.addEventListener('change', (ev) => {
    filters.groupId = ev.target.value;
    renderStatsAggView();
  });
  document.getElementById('statsFilterExp')?.addEventListener('change', (ev) => {
    filters.expansion = ev.target.value;
    renderStatsAggView();
  });
  document.getElementById('statsFilterFrom')?.addEventListener('change', (ev) => {
    filters.dateFrom = ev.target.value;
    renderStatsAggView();
  });
  document.getElementById('statsFilterTo')?.addEventListener('change', (ev) => {
    filters.dateTo = ev.target.value;
    renderStatsAggView();
  });
  document.getElementById('btnClearStatsFilters')?.addEventListener('click', () => {
    filters.groupId = '';
    filters.expansion = '';
    filters.dateFrom = '';
    filters.dateTo = '';
    renderStatsAggView();
  });

  document.getElementById('h2hSelectA')?.addEventListener('change', (ev) => {
    h2hState.a = ev.target.value;
    renderStatsAggView();
  });
  document.getElementById('h2hSelectB')?.addEventListener('change', (ev) => {
    h2hState.b = ev.target.value;
    renderStatsAggView();
  });

  el.querySelectorAll('th[data-sort-key]').forEach(th => {
    th.addEventListener('click', () => {
      const key = th.dataset.sortKey;
      if (appState.statsSortKey === key) {
        appState.statsSortDir = appState.statsSortDir === 'desc' ? 'asc' : 'desc';
      } else {
        appState.statsSortKey = key;
        appState.statsSortDir = (key === 'name') ? 'asc' : 'desc';
      }
      renderStatsAggView();
    });
  });
}

export function switchStatsSub(sub) {
  document.querySelectorAll('#statsSubnav button').forEach(b => {
    const active = b.dataset.sub === sub;
    b.classList.toggle('active', active);
    b.setAttribute('aria-selected', active ? 'true' : 'false');
  });
  ['players', 'groups', 'newgame', 'history', 'stats', 'backup'].forEach(s => {
    document.getElementById('sub-' + s).style.display = s === sub ? '' : 'none';
  });
  if (sub === 'backup') renderBackupView();
  if (sub === 'players') { appState.editingPlayerId = null; renderPlayersView(); }
  if (sub === 'groups') { appState.editingGroupId = null; renderGroupsView(); }
  if (sub === 'newgame') renderNewGameView();
  if (sub === 'history') renderHistoryView();
  if (sub === 'stats') renderStatsAggView();
}

export function initStatsListeners() {
  document.querySelectorAll('#statsSubnav button').forEach(btn => btn.addEventListener('click', () => {
    if (btn.dataset.sub === 'newgame') appState.editingGameId = null;
    switchStatsSub(btn.dataset.sub);
  }));
}
