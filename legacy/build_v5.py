import re
import os

def build_v5():
    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    html_v45_path = os.path.join(base_dir, 'v4.5', 'Generador CATAN V4.5.html')
    if not os.path.exists(html_v45_path):
        html_v45_path = os.path.join(base_dir, 'Generador CATAN V4.5.html')
    html_v5_path = os.path.join(base_dir, 'Generador CATAN V5.html')
    js_v45_path = os.path.join(base_dir, 'v4.5', 'main_monolith.js')
    if not os.path.exists(js_v45_path):
        js_v45_path = os.path.join(base_dir, 'main_monolith.js')
    js_v5_path = os.path.join(base_dir, 'main_monolith_v5.js')

    print("Building Generador CATAN V5...")

    # 1. GENERATE Generador CATAN V5.html
    with open(html_v45_path, 'r', encoding='utf-8') as f:
        html = f.read()

    # Title & header
    html = html.replace(
        '<title>Generador de Mapas de Catán V4.5 - Vista Previa Interactiva</title>',
        '<title>Generador de Mapas de Catán V5 - Vista Previa Interactiva</title>'
    )
    html = html.replace(
        '<h1>Generador de Mapas de Catán V4.5</h1>',
        '<h1>Generador de Mapas de Catán V5</h1>'
    )

    # CSS enhancement for .data-table
    old_css = """.data-table th {
      text-align: left;
      padding: 8px 8px;
      font-size: 10px;
      text-transform: uppercase;
      letter-spacing: .3px;
      color: var(--ink-soft);
      border-bottom: 2px solid rgba(0, 0, 0, .15);
    }

    .stats-sortable-table th {
      cursor: pointer;
      user-select: none;
      transition: background .15s, color .15s;
    }

    .stats-sortable-table th:hover {
      background: rgba(224, 182, 90, 0.18);
      color: var(--brass-dark);
    }

    .data-table td {
      padding: 6px 8px;
      border-bottom: 1px solid rgba(0, 0, 0, .08);
    }

    .data-table tr.target-reached {
      background: rgba(224, 182, 90, 0.22);
    }

    .data-table tr.target-reached td:first-child {
      font-weight: 700;
    }

    .data-table input[type=number] {
      width: 52px;
      padding: 4px 5px;
    }"""

    new_css = """.data-table th {
      text-align: left;
      padding: 8px 8px;
      font-size: 10px;
      text-transform: uppercase;
      letter-spacing: .3px;
      color: var(--ink-soft);
      border-bottom: 2px solid rgba(0, 0, 0, .15);
      vertical-align: middle;
    }

    .data-table th.text-center {
      text-align: center;
    }

    .stats-sortable-table th {
      cursor: pointer;
      user-select: none;
      transition: background .15s, color .15s;
    }

    .stats-sortable-table th:hover {
      background: rgba(224, 182, 90, 0.18);
      color: var(--brass-dark);
    }

    .data-table td {
      padding: 6px 8px;
      border-bottom: 1px solid rgba(0, 0, 0, .08);
      vertical-align: middle;
    }

    .data-table td.text-center {
      text-align: center;
    }

    .data-table tr.target-reached {
      background: rgba(224, 182, 90, 0.22);
    }

    .data-table tr.target-reached td:first-child {
      font-weight: 700;
    }

    .data-table input[type=number] {
      width: 52px;
      padding: 4px 5px;
      border-radius: 6px;
      border: 1px solid rgba(0, 0, 0, .2);
      background: rgba(255, 255, 255, .7);
      color: var(--ink);
      font-family: var(--font-ui);
      font-size: 12px;
      box-sizing: border-box;
    }

    .data-table input[type=checkbox] {
      width: 16px;
      height: 16px;
      margin: 0 auto;
      display: block;
      cursor: pointer;
      accent-color: var(--brass-dark);
    }"""

    if old_css in html:
        html = html.replace(old_css, new_css)
    else:
        print("Warning: old_css not found verbatim in HTML, searching with normalized newlines...")
        html = re.sub(r'\.data-table th \{.*?(?=\.data-table \.color-dot)', new_css + '\n\n    ', html, flags=re.DOTALL)

    # Point to main_monolith_v5.js
    html = html.replace('<script src="main_monolith.js"></script>', '<script src="main_monolith_v5.js"></script>')

    with open(html_v5_path, 'w', encoding='utf-8') as f:
        f.write(html)
    print("Created Generador CATAN V5.html")

    # 2. GENERATE main_monolith_v5.js
    with open(js_v45_path, 'r', encoding='utf-8') as f:
        js = f.read()

    # Update app version
    js = js.replace("appVersion: '4.5'", "appVersion: '5.0'")

    # Update btnRegisterFromSeed mapping
    old_btn_reg = """      const expEl = document.getElementById('ngExpansion');
      if (expEl) {
                const fam = FAMILIES.find(f => f.id === tpl?.family);
        if (fam && fam.expansion) {
          expEl.value = fam.expansion;
        } else {
          expEl.value = 'Catán Estándar';
        }
        expEl.dispatchEvent(new Event('change'));
      }"""

    new_btn_reg = """      const boardEl = document.getElementById('ngBoard');
      if (boardEl && tplId) {
        boardEl.value = tplId;
        boardEl.dispatchEvent(new Event('change'));
      }"""
    if old_btn_reg in js:
        js = js.replace(old_btn_reg, new_btn_reg)
    else:
        print("Warning: old_btn_reg not found verbatim, checking regex...")

    # Now replace the newgame view logic
    # Look for:
    # const expansionOptions = [ ...
    # in renderNewGameView
    old_exp_block = """      const expansionOptions = [
        'Catán Estándar',
        'Ciudades y Caballeros',
        'Navegantes',
        'Ciudades y Caballeros + Navegantes',
        'Mercaderes y Bárbaros',
        'Personalizado'
      ].map(e => `<option value="${e}">${e}</option>`).join('');"""

    new_exp_block = """      function getAvailableExpansions(boardId) {
        if (!boardId) {
          return [
            'Catán Estándar',
            'Ciudades y Caballeros',
            'Navegantes',
            'Ciudades y Caballeros + Navegantes',
            'Mercaderes y Bárbaros',
            'Personalizado'
          ];
        }
        const tpl = BOARD_TEMPLATES[boardId];
        const fam = FAMILIES.find(f => f.id === tpl?.family);
        const isSeafarers = tpl?.seafarers || fam?.expansion === 'navegantes';
        const isBarbaros = fam?.expansion === 'barbaros';
        const isClasico = fam?.expansion === 'clasico' || boardId === 'base' || boardId === 'extension56';

        if (isSeafarers) {
          return [
            'Navegantes',
            'Ciudades y Caballeros + Navegantes',
            'Personalizado'
          ];
        } else if (isBarbaros) {
          return [
            'Mercaderes y Bárbaros',
            'Catán Estándar',
            'Ciudades y Caballeros',
            'Personalizado'
          ];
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
      const expansionOptions = initialAvailableExp.map(e => `<option value="${e}">${e}</option>`).join('');"""

    assert old_exp_block in js, "old_exp_block not found in JS"
    js = js.replace(old_exp_block, new_exp_block)

    # Initial setup for ngBoard and ngExpansion:
    old_init_board_exp = """      if (editGame?.boardId) document.getElementById('ngBoard').value = editGame.boardId;
      if (editGame?.expansion) document.getElementById('ngExpansion').value = editGame.expansion;"""

    new_init_board_exp = """      if (editGame?.boardId) document.getElementById('ngBoard').value = editGame.boardId;
      syncExpansionOptions(document.getElementById('ngBoard')?.value || '', editGame?.expansion);"""

    assert old_init_board_exp in js, "old_init_board_exp not found in JS"
    js = js.replace(old_init_board_exp, new_init_board_exp)

    # Change event on ngBoard:
    old_board_change = """      document.getElementById('ngBoard').addEventListener('change', () => {
        updateTargetVp();
        renderStatsTable();
      });"""

    new_board_change = """      document.getElementById('ngBoard').addEventListener('change', (e) => {
        syncExpansionOptions(e.target.value);
        updateTargetVp();
        renderStatsTable();
      });"""

    assert old_board_change in js, "old_board_change not found in JS"
    js = js.replace(old_board_change, new_board_change)

    # Update event listeners for optional rules toggles
    old_rules_listeners = """      document.getElementById('ngOptPortCaptain').addEventListener('change', (e) => {
        const show = e.target.checked;
        updateTargetVp();
        const table = document.getElementById('ngStatsTable');
        if (!table) return;
        table.querySelectorAll('.col-portcaptain').forEach(el => el.style.display = show ? '' : 'none');
        if (!show) {
          table.querySelectorAll('.ng-portcaptain').forEach(cb => {
            if (cb.checked) {
              cb.checked = false;
              cb.dispatchEvent(new Event('change', { bubbles: true }));
            }
          });
        }
        recalcPoints();
      });

      document.getElementById('ngOptEntreAmigos').addEventListener('change', (e) => {
        const show = e.target.checked;
        updateTargetVp();
        const table = document.getElementById('ngStatsTable');
        if (table) {
          table.querySelectorAll('.col-entreamigos').forEach(el => el.style.display = show ? '' : 'none');
          if (!show) {
            table.querySelectorAll('.ng-entreamigos').forEach(inp => {
              if (inp.value && inp.value !== '0') {
                inp.value = 0;
                inp.dispatchEvent(new Event('input', { bubbles: true }));
              }
            });
          }
        }
        recalcPoints();
      });

      document.getElementById('ngOptBotaVieja')?.addEventListener('change', (e) => {
        const show = e.target.checked;
        updateTargetVp();
        const table = document.getElementById('ngStatsTable');
        if (table) {
          table.querySelectorAll('.col-botavieja').forEach(el => el.style.display = show ? '' : 'none');
          if (!show) {
            table.querySelectorAll('.ng-botavieja').forEach(cb => {
              if (cb.checked) {
                cb.checked = false;
                cb.dispatchEvent(new Event('change', { bubbles: true }));
              }
            });
          }
        }
        recalcPoints();
      });"""

    new_rules_listeners = """      document.getElementById('ngOptPortCaptain').addEventListener('change', (e) => {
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
      });"""

    assert old_rules_listeners in js, "old_rules_listeners not found in JS"
    js = js.replace(old_rules_listeners, new_rules_listeners)

    # Now update COLUMNS and renderStatsTable in js
    # Let's locate COLUMNS array
    old_columns_block = """        const usePC = document.getElementById('ngOptPortCaptain').checked;
        const pcStyle = usePC ? '' : 'display: none;';
        const useEA = document.getElementById('ngOptEntreAmigos').checked;
        const eaStyle = useEA ? '' : 'display: none;';
        const useBV = document.getElementById('ngOptBotaVieja')?.checked || false;
        const bvStyle = useBV ? '' : 'display: none;';

        const COLUMNS = [
          { key: 'player', label: 'Jugador', type: 'readonly',
            renderTh: () => `<th>Jugador</th>`,
            renderTd: (p, id, eData) => `<td><span class="color-dot" style="background:${p.color}"></span>${escapeHtml(p.name)}</td>`
          },
          { key: 'settlements', label: 'Poblados', type: 'number', def: defaultSettlements, min: 0, title: 'Poblados restantes en mesa al finalizar (los poblados totales construidos se calculan automáticamente)' },
          { key: 'cities', label: 'Ciudades', type: 'number', def: defaultCities, min: 0, title: 'Ciudades construidas' },
          { key: 'metropolis', label: '🏛️ Metrópolis', type: 'number', def: 0, min: 0, max: 3, title: 'Metrópolis (4 VP c/u: 2 ciudad + 2 metrópoli)', when: () => isCyC },
          { key: 'campeador', label: '🛡️ Campeador', type: 'number', def: 0, min: 0, title: 'Puntos de Campeador de Catán (1 VP c/u)', when: () => isCyC,
            valueGetter: (eData) => {
              if (!eData || eData.campeador === undefined || eData.campeador === null) return 0;
              return typeof eData.campeador === 'number' ? eData.campeador : (eData.campeador ? 1 : 0);
            }
          },
          { key: 'foreignIslands', label: '🏝️ Islas Foráneas', type: 'number', def: 0, min: 0, title: 'Islas foráneas alcanzadas (2 VP c/u)', when: () => isNav && !isOceania, inputClass: 'ng-foreign-islands' },
          { key: 'entreAmigos', label: '🤝 Entre amigos', type: 'number', def: 0, min: 0, title: 'Fichas de Miniexpansión Entre amigos (1 VP c/u)', className: 'col-entreamigos', style: eaStyle, inputClass: 'ng-entreamigos' },
          { key: 'botaVieja', label: '👢 Bota', type: 'checkbox', def: false, title: 'Bota Vieja: Quien la posee necesita +1 PV por encima de la meta para ganar', className: 'col-botavieja', style: bvStyle, tdStyle: 'text-align:center;', inputClass: 'ng-botavieja' },
          { key: 'merchant', label: '💼 Comerciante', type: 'checkbox', def: false, title: 'Comerciante / Mercader (1 VP)', when: () => isCyC, tdStyle: 'text-align:center', inputClass: 'ng-merchant' },
          { key: 'imprenta', label: '📜 Imprenta', type: 'checkbox', def: false, title: 'Carta de progreso: Imprenta (Ciencia, 1 VP)', when: () => isCyC, tdStyle: 'text-align:center', inputClass: 'ng-imprenta' },
          { key: 'constitucion', label: '📜 Constitución', type: 'checkbox', def: false, title: 'Carta de progreso: Constitución (Política, 1 VP)', when: () => isCyC, tdStyle: 'text-align:center', inputClass: 'ng-constitucion' },
          { key: 'knights', label: '⚔️ Caballeros', type: 'number', def: 0, min: 0, max: maxKnights, title: 'Caballeros / Alianzas jugados (máx ' + maxKnights + ')', when: () => !isCyC },
          { key: 'monopolies', label: '💰 Monopolios', type: 'number', def: 0, min: 0, max: maxMonopolies, title: 'Monopolios jugados (máx ' + maxMonopolies + ')', when: () => !isCyC },
          { key: 'inventions', label: '📜 Invención', type: 'number', def: 0, min: 0, max: maxInventions, title: 'Invenciones/Progresos (máx ' + maxInventions + ')', when: () => !isCyC },
          { key: 'roadCards', label: '🛣️ Carreteras', type: 'number', def: 0, min: 0, max: maxRoads, title: 'Carreteras / Construcción de carreteras (máx ' + maxRoads + ')', when: () => !isCyC, inputClass: 'ng-roadcards' },
          { key: 'vpDev', label: '🏛️ Puntos Dev', type: 'number', def: 0, min: 0, max: maxVpDev, title: 'Puntos de victoria en cartas (máx ' + maxVpDev + ')', when: () => !isCyC, inputClass: 'ng-vpdev' },
          { key: 'devCards', label: 'Dev. Totales', type: 'number', def: 0, min: 0, max: maxDevCards, title: 'Cartas totales compradas/usadas (máx ' + maxDevCards + ')', when: () => !isCyC, inputClass: 'ng-devcards' },
          { key: 'longestRoad', label: '🛣️ Gran Ruta', type: 'checkbox', def: false, title: 'Gran Ruta comercial (2 VP)', inputClass: 'ng-longestroad', tdStyle: 'text-align:center' },
          { key: 'largestArmy', label: '⚔️ Gran Ejército', type: 'checkbox', def: false, title: 'Gran Ejército de Caballería (2 VP)', when: () => !isCyC, inputClass: 'ng-largestarmy', tdStyle: 'text-align:center' },
          { key: 'portCaptain', label: '⚓ Capitán', type: 'checkbox', def: false, title: 'Capitán de Puerto (2 VP)', className: 'col-portcaptain', style: pcStyle, tdStyle: 'text-align:center;', inputClass: 'ng-portcaptain' },
          { key: 'points', label: 'Puntos Totales', type: 'number', def: 0, min: 0, inputStyle: 'font-weight:700;color:var(--brass-dark)' },
          { key: 'goalPct', label: '% Meta', type: 'readonly', title: 'Porcentaje de puntos alcanzados respecto a la meta de victoria',
            renderTh: (col) => `<th title="${col.title}">${col.label}</th>`,
            renderTd: () => `<td style="text-align:center;font-weight:700;" class="ng-goal-pct">0%</td>`
          },
          { key: 'winner', label: '🏆 Ganador', type: 'checkbox', def: false, tdStyle: 'text-align:center' }
        ];

        const activeColumns = COLUMNS.filter(c => !c.when || c.when());

        const theadHtml = '<tr>' + activeColumns.map(col => {
          if (col.renderTh) return col.renderTh(col);
          const styleAttr = col.style ? ` style="${col.style}"` : '';
          const classAttr = col.className ? ` class="${col.className}"` : '';
          const titleAttr = col.title ? ` title="${col.title}"` : '';
          return `<th${classAttr}${styleAttr}${titleAttr}>${col.label}</th>`;
        }).join('') + '</tr>';

        const rowsHtml = ids.map(id => {
          const p = players.find(pl => pl.id === id);
          // Fix bug E (preloadEntries removed):
          const eData = editGame ? editGame.entries.find(e => e.playerId === id) : null;
          
          let rowStr = `<tr data-player-row="${id}">`;
          activeColumns.forEach(col => {
            if (col.renderTd) {
              rowStr += col.renderTd(p, id, eData);
              return;
            }
            const val = col.valueGetter ? col.valueGetter(eData) : (eData && eData[col.key] !== undefined && eData[col.key] !== null ? eData[col.key] : col.def);
            const inputClass = col.inputClass || `ng-${col.key.toLowerCase()}`;
            const tdStyle = col.tdStyle ? ` style="${col.tdStyle}"` : '';
            const tdClass = col.className ? ` class="${col.className}"` : '';
            const inStyle = col.inputStyle ? ` style="${col.inputStyle}"` : '';
            const titleAttr = col.title ? ` title="${col.title}"` : '';

            if (col.type === 'number') {
              const maxAttr = col.max !== undefined ? ` max="${col.max}"` : '';
              rowStr += `<td${tdClass}${tdStyle}><input type="number" min="${col.min || 0}"${maxAttr} class="${inputClass}" value="${val}"${titleAttr}${inStyle}></td>`;
            } else if (col.type === 'checkbox') {
              rowStr += `<td${tdClass}${tdStyle}><input type="checkbox" class="${inputClass}" ${val ? 'checked' : ''}${titleAttr}${inStyle}></td>`;
            }
          });
          rowStr += '</tr>';
          return rowStr;
        }).join('');"""

    new_columns_block = """        const usePC = document.getElementById('ngOptPortCaptain').checked;
        const useEA = document.getElementById('ngOptEntreAmigos').checked;
        const useBV = document.getElementById('ngOptBotaVieja')?.checked || false;

        const COLUMNS = [
          { key: 'player', label: 'Jugador', type: 'readonly',
            renderTh: () => `<th>Jugador</th>`,
            renderTd: (p, id, eData) => `<td><span class="color-dot" style="background:${p.color}"></span>${escapeHtml(p.name)}</td>`
          },
          { key: 'settlements', label: 'Poblados', type: 'number', def: defaultSettlements, min: 0, title: 'Poblados restantes en mesa al finalizar (los poblados totales construidos se calculan automáticamente)' },
          { key: 'cities', label: 'Ciudades', type: 'number', def: defaultCities, min: 0, title: 'Ciudades construidas' },
          { key: 'metropolis', label: '🏛️ Metrópolis', type: 'number', def: 0, min: 0, max: 3, title: 'Metrópolis (4 VP c/u: 2 ciudad + 2 metrópoli)', when: () => isCyC },
          { key: 'campeador', label: '🛡️ Campeador', type: 'number', def: 0, min: 0, title: 'Puntos de Campeador de Catán (1 VP c/u)', when: () => isCyC,
            valueGetter: (eData) => {
              if (!eData || eData.campeador === undefined || eData.campeador === null) return 0;
              return typeof eData.campeador === 'number' ? eData.campeador : (eData.campeador ? 1 : 0);
            }
          },
          { key: 'foreignIslands', label: '🏝️ Islas Foráneas', type: 'number', def: 0, min: 0, title: 'Islas foráneas alcanzadas (2 VP c/u)', when: () => isNav && !isOceania, inputClass: 'ng-foreign-islands' },
          { key: 'entreAmigos', label: '🤝 Entre amigos', type: 'number', def: 0, min: 0, title: 'Fichas de Miniexpansión Entre amigos (1 VP c/u)', className: 'col-entreamigos', when: () => useEA, inputClass: 'ng-entreamigos' },
          { key: 'botaVieja', label: '👢 Bota', type: 'checkbox', def: false, title: 'Bota Vieja: Quien la posee necesita +1 PV por encima de la meta para ganar', className: 'col-botavieja', when: () => useBV, tdStyle: 'text-align:center;', inputClass: 'ng-botavieja' },
          { key: 'merchant', label: '💼 Comerciante', type: 'checkbox', def: false, title: 'Comerciante / Mercader (1 VP)', when: () => isCyC, tdStyle: 'text-align:center', inputClass: 'ng-merchant' },
          { key: 'imprenta', label: '📜 Imprenta', type: 'checkbox', def: false, title: 'Carta de progreso: Imprenta (Ciencia, 1 VP)', when: () => isCyC, tdStyle: 'text-align:center', inputClass: 'ng-imprenta' },
          { key: 'constitucion', label: '📜 Constitución', type: 'checkbox', def: false, title: 'Carta de progreso: Constitución (Política, 1 VP)', when: () => isCyC, tdStyle: 'text-align:center', inputClass: 'ng-constitucion' },
          { key: 'knights', label: '⚔️ Caballeros', type: 'number', def: 0, min: 0, max: maxKnights, title: 'Caballeros jugados (con 3 o más y la mayoría se obtiene Gran Ejército: 2 VP)', when: () => !isCyC, inputClass: 'ng-knights', inputStyle: 'text-align:center;' },
          { key: 'monopolies', label: '💰 Monopolios', type: 'number', def: 0, min: 0, max: maxMonopolies, title: 'Monopolios jugados (máx ' + maxMonopolies + ')', when: () => !isCyC, inputStyle: 'text-align:center;' },
          { key: 'inventions', label: '📜 Invención', type: 'number', def: 0, min: 0, max: maxInventions, title: 'Invenciones/Progresos (máx ' + maxInventions + ')', when: () => !isCyC, inputStyle: 'text-align:center;' },
          { key: 'roadCards', label: '🛣️ Carreteras', type: 'number', def: 0, min: 0, max: maxRoads, title: 'Carreteras / Construcción de carreteras (máx ' + maxRoads + ')', when: () => !isCyC, inputClass: 'ng-roadcards', inputStyle: 'text-align:center;' },
          { key: 'vpDev', label: '🏛️ Puntos Dev', type: 'number', def: 0, min: 0, max: maxVpDev, title: 'Puntos de victoria en cartas (máx ' + maxVpDev + ')', when: () => !isCyC, inputClass: 'ng-vpdev', inputStyle: 'text-align:center;' },
          { key: 'devCards', label: 'Dev. Totales', type: 'number', def: 0, min: 0, max: maxDevCards, title: 'Cartas totales compradas/usadas (máx ' + maxDevCards + ')', when: () => !isCyC, inputClass: 'ng-devcards', inputStyle: 'text-align:center;font-weight:600;' },
          { key: 'longestRoad', label: '🛣️ Gran Ruta', type: 'checkbox', def: false, title: 'Gran Ruta comercial (2 VP)', inputClass: 'ng-longestroad', tdStyle: 'text-align:center' },
          { key: 'largestArmy', label: '⚔️ Gran Ejército', type: 'checkbox', def: false, title: 'Gran Ejército de Caballería (2 VP - automático al tener más caballeros, mín. 3)', when: () => !isCyC, inputClass: 'ng-largestarmy', tdStyle: 'text-align:center' },
          { key: 'portCaptain', label: '⚓ Capitán', type: 'checkbox', def: false, title: 'Capitán de Puerto (2 VP)', className: 'col-portcaptain', when: () => usePC, tdStyle: 'text-align:center;', inputClass: 'ng-portcaptain' },
          { key: 'points', label: 'Puntos Totales', type: 'number', def: 0, min: 0, inputStyle: 'font-weight:700;color:var(--brass-dark);text-align:center;' },
          { key: 'goalPct', label: '% Meta', type: 'readonly', title: 'Porcentaje de puntos alcanzados respecto a la meta de victoria',
            renderTh: (col) => `<th title="${col.title}" style="text-align:center;">${col.label}</th>`,
            renderTd: () => `<td style="text-align:center;font-weight:700;" class="ng-goal-pct">0%</td>`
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
          const p = players.find(pl => pl.id === id);
          // Fix bug E (preloadEntries removed):
          const eData = editGame ? editGame.entries.find(e => e.playerId === id) : null;
          
          let rowStr = `<tr data-player-row="${id}">`;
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
        }).join('');"""

    assert old_columns_block in js, "old_columns_block not found in JS"
    js = js.replace(old_columns_block, new_columns_block)

    # Now check knights auto army calculation
    old_knights_army = """        if (!isCyC) {
          tableEl.querySelectorAll('.ng-knights').forEach(input => {
            input.addEventListener('input', () => {
              let maxK = -1;
              const knightVals = ids.map(id => {
                const row = tableEl.querySelector(`[data-player-row="${id}"]`);
                const v = row ? (parseInt(row.querySelector('.ng-knights')?.value, 10) || 0) : 0;
                if (v > maxK) maxK = v;
                return { id, v };
              });

              if (maxK >= 3) {
                const topPlayers = knightVals.filter(k => k.v === maxK);
                if (topPlayers.length === 1) {
                  ids.forEach(id => {
                    const row = tableEl.querySelector(`[data-player-row="${id}"]`);
                    if (row) {
                      const cb = row.querySelector('.ng-largestarmy');
                      if (cb && cb.checked !== (id === topPlayers[0].id)) {
                        cb.checked = (id === topPlayers[0].id);
                      }
                    }
                  });
                  recalcPoints();
                }
              }
            });
          });
        }"""

    new_knights_army = """        if (!isCyC) {
          tableEl.querySelectorAll('.ng-knights').forEach(input => {
            input.addEventListener('input', () => {
              let maxK = -1;
              const knightVals = ids.map(id => {
                const row = tableEl.querySelector(`[data-player-row="${id}"]`);
                const v = row ? (parseInt(row.querySelector('.ng-knights')?.value, 10) || 0) : 0;
                if (v > maxK) maxK = v;
                return { id, v };
              });

              if (maxK >= 3) {
                const topPlayers = knightVals.filter(k => k.v === maxK);
                if (topPlayers.length === 1) {
                  ids.forEach(id => {
                    const row = tableEl.querySelector(`[data-player-row="${id}"]`);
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
                  const row = tableEl.querySelector(`[data-player-row="${id}"]`);
                  if (row) {
                    const cb = row.querySelector('.ng-largestarmy');
                    if (cb) cb.checked = false;
                  }
                });
              }
              recalcPoints();
            });
          });
        }"""

    assert old_knights_army in js, "old_knights_army not found in JS"
    js = js.replace(old_knights_army, new_knights_army)

    with open(js_v5_path, 'w', encoding='utf-8') as f:
        f.write(js)
    print("Created main_monolith_v5.js")

if __name__ == '__main__':
    build_v5()
