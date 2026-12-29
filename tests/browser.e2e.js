#!/usr/bin/env node
/**
 * Pruebas E2E en navegador real (Chromium / Edge / Chrome headless vía CDP, 0 dependencias npm).
 * Verifica la aplicación real (`index.html`) en escritorio (1440×900) y móvil (390×844):
 *   1. Carga limpia sin errores de consola ni excepciones no controladas.
 *   2. Render SVG completo (hexágonos, marco, puertos), sin desbordamiento horizontal.
 *   3. Cambio de expansión/escenario (Navegantes → Oceanía 3j, Exploradores y Piratas → 6j).
 *   4. Navegación por teclado en hexágonos (Tab/foco, ArrowRight, tooltip flotante).
 *   5. Modo Edición con teclado (E → Enter → modal con foco → cambiar terreno → Ctrl+Z → Esc).
 *   6. Atajos de capas y zoom (H, P, +, 0) y mapa reciente.
 *   7. Flujo completo en Registro de Partidas (crear jugador → Registrar Partida → volver).
 *   8. Comprobación en vista móvil (390×844): sin desborde horizontal, barra visible, modal hoja inferior.
 *
 * Uso:
 *   node tests/browser.e2e.js
 *   node tests/browser.e2e.js --screenshots=/ruta/carpeta
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const assert = require('assert');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const SCREENSHOT_ARG = process.argv.find(a => a.startsWith('--screenshots='));
const SCREENSHOT_DIR = SCREENSHOT_ARG ? SCREENSHOT_ARG.slice('--screenshots='.length) : null;

function findBrowserBinary() {
  const candidates = process.platform === 'win32'
    ? [
        path.join(process.env.ProgramFiles || 'C:\\Program Files', 'Google\\Chrome\\Application\\chrome.exe'),
        path.join(process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)', 'Google\\Chrome\\Application\\chrome.exe'),
        path.join(process.env.LOCALAPPDATA || '', 'Google\\Chrome\\Application\\chrome.exe'),
        path.join(process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)', 'Microsoft\\Edge\\Application\\msedge.exe'),
        path.join(process.env.ProgramFiles || 'C:\\Program Files', 'Microsoft\\Edge\\Application\\msedge.exe')
      ]
    : process.platform === 'darwin'
      ? [
          '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
          '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge'
        ]
      : ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/microsoft-edge'];
  return candidates.find(p => p && fs.existsSync(p)) || null;
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.json': 'application/json; charset=utf-8'
};

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
      const full = path.resolve(ROOT, rel);
      if (!full.startsWith(ROOT) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(full).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(full).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

class CDPClient {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.nextId = 1;
    this.pending = new Map();
    this.events = new Map();
  }

  connect() {
    return new Promise((resolve, reject) => {
      this.ws = new WebSocket(this.wsUrl);
      this.ws.addEventListener('open', () => resolve());
      this.ws.addEventListener('error', (err) => reject(err));
      this.ws.addEventListener('message', (ev) => {
        const msg = JSON.parse(typeof ev.data === 'string' ? ev.data : ev.data.toString('utf8'));
        if (msg.id) {
          const p = this.pending.get(msg.id);
          if (p) {
            this.pending.delete(msg.id);
            if (msg.error) p.reject(new Error(`CDP ${msg.error.code}: ${msg.error.message}`));
            else p.resolve(msg.result);
          }
        } else if (msg.method) {
          const handlers = this.events.get(msg.method);
          if (handlers) handlers.forEach(fn => fn(msg.params));
        }
      });
    });
  }

  on(method, fn) {
    if (!this.events.has(method)) this.events.set(method, []);
    this.events.get(method).push(fn);
  }

  send(method, params = {}) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async eval(expression) {
    const res = await this.send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true
    });
    if (res.exceptionDetails) {
      const desc = res.exceptionDetails.exception?.description || res.exceptionDetails.text || 'JS exception';
      throw new Error(`Eval error: ${desc}`);
    }
    return res.result?.value;
  }

  async pressKey(key, { code = key, modifiers = 0 } = {}) {
    await this.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key, code, modifiers });
    await this.send('Input.dispatchKeyEvent', { type: 'keyUp', key, code, modifiers });
  }

  async screenshot(filePath) {
    const { data } = await this.send('Page.captureScreenshot', { format: 'png' });
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, Buffer.from(data, 'base64'));
  }

  close() {
    try { this.ws?.close(); } catch (_) {}
  }
}

async function launchBrowser(browserBin, userDataDir) {
  const proc = spawn(browserBin, [
    '--headless=new',
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    '--remote-debugging-port=0',
    `--user-data-dir=${userDataDir}`,
    'about:blank'
  ], { stdio: ['ignore', 'pipe', 'pipe'] });

  const wsBrowserUrl = await new Promise((resolve, reject) => {
    let stderr = '';
    const timer = setTimeout(() => reject(new Error(`Timeout esperando puerto CDP. stderr=${stderr}`)), 15000);
    proc.stderr.on('data', (chunk) => {
      stderr += chunk.toString('utf8');
      const m = stderr.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (m) {
        clearTimeout(timer);
        resolve(m[1]);
      }
    });
    proc.on('exit', (code) => {
      clearTimeout(timer);
      reject(new Error(`El navegador salió prematuramente (${code}). stderr=${stderr}`));
    });
  });

  const port = new URL(wsBrowserUrl).port;
  const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const pageTarget = targets.find(t => t.type === 'page') || targets[0];
  assert.ok(pageTarget && pageTarget.webSocketDebuggerUrl, 'No se encontró target de página CDP');
  return { proc, wsUrl: pageTarget.webSocketDebuggerUrl };
}

async function waitFor(cdp, expr, timeoutMs = 6000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (await cdp.eval(expr)) return true;
    await new Promise(r => setTimeout(r, 80));
  }
  throw new Error(`Timeout esperando condición: ${expr}`);
}

async function main() {
  const strict = Boolean(process.env.CI) || process.argv.includes('--strict');
  if (typeof WebSocket !== 'function' || typeof fetch !== 'function') {
    const msg = '⚠️ E2E navegador omitido: se requiere Node.js 22+ con WebSocket/fetch nativos.';
    if (strict) throw new Error(msg);
    console.log(msg);
    return;
  }
  const browserBin = findBrowserBinary();
  if (!browserBin) {
    const msg = '⚠️ E2E navegador omitido: no se encontró Chrome/Edge local.';
    if (strict) throw new Error(msg);
    console.log(msg);
    return;
  }

  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'catan-e2e-'));
  const { server, baseUrl } = await startStaticServer();
  let proc = null;
  let cdp = null;

  try {
    const launched = await launchBrowser(browserBin, userDataDir);
    proc = launched.proc;
    cdp = new CDPClient(launched.wsUrl);
    await cdp.connect();

    const errors = [];
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Log.enable');

    cdp.on('Runtime.exceptionThrown', (p) => {
      const desc = p.exceptionDetails?.exception?.description || p.exceptionDetails?.text || 'Uncaught exception';
      errors.push(`RuntimeException: ${desc}`);
    });
    cdp.on('Runtime.consoleAPICalled', (p) => {
      if (p.type === 'error') {
        const text = (p.args || []).map(a => a.value ?? a.description ?? '').join(' ');
        if (!text.includes('fonts.googleapis.com')) errors.push(`ConsoleError: ${text}`);
      }
    });

    // === 1. ESCRITORIO (1440×900) — probando index.html + PWA (manifest, SW, fuentes locales, IndexedDB) ===
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 1440, height: 900, deviceScaleFactor: 1, mobile: false
    });
    await cdp.send('Page.navigate', { url: `${baseUrl}/` });
    await waitFor(cdp, `Boolean(document.querySelector('#svgViewport svg [data-hex-id]'))`);

    // Verificar Service Worker activo, manifest alcanzable y fuentes locales cargadas sin Google Fonts
    await waitFor(cdp, `navigator.serviceWorker.ready.then(r => Boolean(r && r.active))`, 8000);
    const pwaCheck = await cdp.eval(`(async () => {
      const reg = await navigator.serviceWorker.ready;
      const cacheKeys = await caches.keys();
      const mf = await (await fetch('./manifest.json')).json();
      const fontOk = (await fetch('./fonts/fraunces-latin.woff2')).ok && (await fetch('./fonts/inter-latin.woff2')).ok;
      const iconOk = (await fetch('./icons/icon-192.png')).ok && (await fetch('./icons/icon-512.png')).ok;
      const hasExternalFontLink = Boolean(document.querySelector('link[href*="fonts.googleapis.com"]'));
      return {
        swState: reg.active ? reg.active.state : null,
        hasCache: cacheKeys.some(k => k.startsWith('catan-pwa-')),
        manifestDisplay: mf.display,
        iconCount: (mf.icons || []).length,
        fontOk,
        iconOk,
        hasExternalFontLink
      };
    })()`);
    assert.strictEqual(pwaCheck.swState, 'activated', 'El Service Worker debe quedar en estado activated');
    assert.strictEqual(pwaCheck.hasCache, true, 'El Service Worker debe precachear los activos en Cache Storage');
    assert.strictEqual(pwaCheck.manifestDisplay, 'standalone', 'manifest.json debe usar display: standalone');
    assert.ok(pwaCheck.iconCount >= 3, 'manifest.json debe declarar al menos 3 iconos');
    assert.strictEqual(pwaCheck.fontOk && pwaCheck.iconOk, true, 'Fuentes locales .woff2 e iconos PNG deben servirse correctamente');
    assert.strictEqual(pwaCheck.hasExternalFontLink, false, 'No deben existir enlaces externos a fonts.googleapis.com');

    const desktopCheck = await cdp.eval(`(() => {
      const svg = document.querySelector('#svgViewport svg');
      const rect = svg ? svg.getBoundingClientRect() : null;
      const hexes = document.querySelectorAll('#svgViewport [data-hex-id]');
      const tabZeros = document.querySelectorAll('#svgViewport [data-hex-id][tabindex="0"]');
      const ports = document.querySelectorAll('#layer-ports > *');
      const overflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
      const seed = document.getElementById('seedInput')?.value || '';
      return {
        svgW: rect ? Math.round(rect.width) : 0,
        svgH: rect ? Math.round(rect.height) : 0,
        hexCount: hexes.length,
        tabZeroCount: tabZeros.length,
        portCount: ports.length,
        overflow,
        seed
      };
    })()`);

    assert.ok(desktopCheck.svgW > 300 && desktopCheck.svgH > 300, `SVG demasiado pequeño en escritorio: ${JSON.stringify(desktopCheck)}`);
    assert.strictEqual(desktopCheck.hexCount, 19, 'Catán Base inicial debe renderizar 19 hexágonos');
    assert.strictEqual(desktopCheck.tabZeroCount, 1, 'Debe haber exactamente 1 hexágono con tabindex="0"');
    assert.ok(desktopCheck.portCount > 0, 'Debe renderizar puertos en #layer-ports');
    assert.ok(desktopCheck.overflow <= 2, `Desbordamiento horizontal en escritorio: ${desktopCheck.overflow}px`);
    assert.ok(desktopCheck.seed.startsWith('CATAN-62-'), `Semilla inicial inesperada: ${desktopCheck.seed}`);

    // Forzar idioma inicial 'es' para que las aserciones E2E sean independientes del locale del SO
    await cdp.eval(`document.querySelector('#langSwitcher button[data-lang="es"]')?.click()`);

    // === 2. CAMBIO DE ESCENARIO A OCEANÍA 3J ===
    await cdp.eval(`(() => {
      document.querySelector('#expansionSeg button[data-exp="navegantes"]')?.click();
    })()`);
    await waitFor(cdp, `Boolean(document.querySelector('#familySeg button'))`);
    await cdp.eval(`(() => {
      const btn = [...document.querySelectorAll('#familySeg button')].find(b => b.textContent.includes('Oceanía') || b.textContent.includes('Fog Islands'));
      if (btn) btn.click();
    })()`);
    await waitFor(cdp, `Boolean(document.querySelector('#playerCountSeg button[data-pc="3"]'))`);
    await cdp.eval(`document.querySelector('#playerCountSeg button[data-pc="3"]')?.click()`);
    await waitFor(cdp, `document.getElementById('seedInput')?.value.includes(':oceania3:')`);

    const oc3State = await cdp.eval(`(() => ({
      hexCount: document.querySelectorAll('#svgViewport [data-hex-id]').length,
      hasPrep: Boolean(document.querySelector('#statsBox details.stats-prep')),
      seed: document.getElementById('seedInput')?.value || ''
    }))()`);
    assert.strictEqual(oc3State.hexCount, 42, 'Oceanía 3j debe renderizar 42 hexágonos');
    assert.strictEqual(oc3State.hasPrep, true, 'Oceanía 3j debe separar la preparación en details.stats-prep');

    if (SCREENSHOT_DIR) {
      await cdp.screenshot(path.join(SCREENSHOT_DIR, 'e2e_desktop_oceania3.png'));
    }

    // === 3. NAVEGACIÓN POR TECLADO EN HEXÁGONOS + MODO EDICIÓN (E / Flechas / Enter / Ctrl+Z / Esc) ===
    const initialFocusedId = await cdp.eval(`(() => {
      const h = document.querySelector('#svgViewport [data-hex-id][tabindex="0"]');
      h.focus();
      return h.dataset.hexId;
    })()`);

    await cdp.pressKey('ArrowRight', { code: 'ArrowRight' });
    const afterRight = await cdp.eval(`(() => ({
      activeId: document.activeElement?.dataset?.hexId ?? null,
      tabZeroCount: document.querySelectorAll('#svgViewport [data-hex-id][tabindex="0"]').length,
      tooltipVisible: document.getElementById('hexTooltip')?.style.display === 'block'
    }))()`);
    assert.ok(afterRight.activeId !== null && afterRight.activeId !== initialFocusedId, 'ArrowRight debe mover el foco a otro hexágono');
    assert.strictEqual(afterRight.tabZeroCount, 1, 'Roving tabindex debe mantener solo 1 hexágono con tabindex="0"');
    assert.strictEqual(afterRight.tooltipVisible, true, 'Al enfocar un hexágono con teclado debe mostrarse su tooltip');

    // Activar modo edición con atajo E y abrir modal con Enter sobre el hexágono enfocado
    await cdp.pressKey('e', { code: 'KeyE' });
    const editActive = await cdp.eval(`document.getElementById('btnToggleEdit').classList.contains('active')`);
    assert.strictEqual(editActive, true, 'Atajo E debe activar el modo edición');

    await cdp.pressKey('Enter', { code: 'Enter' });
    const modalOpened = await cdp.eval(`(() => ({
      open: document.getElementById('editModal')?.style.display === 'block',
      focusInsideModal: Boolean(document.getElementById('editModal')?.contains(document.activeElement)),
      terrainBtns: document.querySelectorAll('#terrainEditGrid button').length
    }))()`);
    assert.strictEqual(modalOpened.open, true, 'Enter sobre un hexágono en modo edición debe abrir #editModal');
    assert.strictEqual(modalOpened.focusInsideModal, true, 'El foco debe entrar en #editModal al abrirse');
    assert.ok(modalOpened.terrainBtns >= 6, 'El modal debe mostrar los terrenos filtrados del escenario');

    // Cambiar terreno en el modal y comprobar insignia Editado + Deshacer con botón y Esc
    await cdp.eval(`(() => {
      const btn = [...document.querySelectorAll('#terrainEditGrid button')].find(b => !b.classList.contains('active'));
      if (btn) btn.click();
    })()`);
    const afterEdit = await cdp.eval(`({
      editedVisible: document.getElementById('editedSeedTag')?.style.display !== 'none',
      undoEnabled: !document.getElementById('btnUndoEdit')?.disabled
    })`);
    assert.strictEqual(afterEdit.editedVisible, true, 'Al editar un hexágono debe mostrarse la insignia Editado');
    assert.strictEqual(afterEdit.undoEnabled, true, 'El botón Deshacer debe habilitarse tras editar');

    await cdp.eval(`document.getElementById('btnUndoEdit').click()`);
    const afterUndo = await cdp.eval(`({
      editedHidden: document.getElementById('editedSeedTag')?.style.display === 'none',
      undoDisabled: document.getElementById('btnUndoEdit')?.disabled === true
    })`);
    assert.strictEqual(afterUndo.editedHidden, true, 'Deshacer hasta el inicio debe ocultar la insignia Editado');
    assert.strictEqual(afterUndo.undoDisabled, true, 'Deshacer debe deshabilitarse al vaciar la pila');

    await cdp.pressKey('Escape', { code: 'Escape' });
    const afterEsc = await cdp.eval(`({
      modalClosed: document.getElementById('editModal')?.style.display === 'none',
      focusOnHexOrToggle: Boolean(document.activeElement?.dataset?.hexId !== undefined || document.activeElement?.id === 'btnToggleEdit')
    })`);
    assert.strictEqual(afterEsc.modalClosed, true, 'Esc debe cerrar el modal de edición');
    assert.strictEqual(afterEsc.focusOnHexOrToggle, true, 'Al cerrar con Esc el foco debe volver al hexágono editado o al botón de edición');

    // Salir de edición con Esc y probar atajos H / P / + / 0
    await cdp.pressKey('Escape', { code: 'Escape' });
    await cdp.pressKey('h', { code: 'KeyH' });
    await cdp.pressKey('p', { code: 'KeyP' });
    const layersOn = await cdp.eval(`({
      heat: document.getElementById('layer-heatmap')?.style.display !== 'none',
      pips: document.getElementById('layer-pips')?.style.display !== 'none'
    })`);
    assert.strictEqual(layersOn.heat, true, 'Atajo H debe mostrar mapa de calor');
    assert.strictEqual(layersOn.pips, true, 'Atajo P debe mostrar pips en intersecciones');
    await cdp.pressKey('h', { code: 'KeyH' });
    await cdp.pressKey('p', { code: 'KeyP' });

    // === 4. PESTAÑA JUGADORES, PARTIDAS Y GRÁFICAS DE ESTADÍSTICAS (BLOQUE D) ===
    await cdp.eval(`document.querySelector('#topTabs button[data-tab="stats"]').click()`);
    await waitFor(cdp, `document.getElementById('view-stats').style.display !== 'none'`);
    await cdp.eval(`(() => {
      document.getElementById('newPlayerName').value = 'Ana E2E';
      document.getElementById('btnAddPlayer').click();
    })()`);
    await waitFor(cdp, `document.getElementById('playersList')?.textContent.includes('Ana E2E')`);
    await cdp.eval(`(() => {
      document.getElementById('newPlayerName').value = 'Luis E2E';
      document.querySelectorAll('#colorPicker .color-dot')[1]?.click();
      document.getElementById('btnAddPlayer').click();
    })()`);
    await waitFor(cdp, `document.getElementById('playersList')?.textContent.includes('Luis E2E')`);

    // Verificar edición de jugador con el botón lápiz (✏️) + resaltado + guardado
    const editPlayerCheck = await cdp.eval(`(() => {
      const editBtn = document.querySelector('#playersList button[data-edit-player]');
      editBtn?.click();
      const editingVal = document.getElementById('newPlayerName')?.value || '';
      const hasEditBanner = Boolean(document.querySelector('#sub-players .edit-banner'));
      const hasEditingCard = Boolean(document.querySelector('#playersList .list-card.is-editing'));
      const isFocused = document.activeElement?.id === 'newPlayerName';
      document.getElementById('btnCancelEditPlayer')?.click();
      return { editingVal, hasEditBanner, hasEditingCard, isFocused };
    })()`);
    assert.strictEqual(editPlayerCheck.editingVal, 'Ana E2E', 'El botón lápiz debe cargar el nombre del jugador en el formulario');
    assert.strictEqual(editPlayerCheck.hasEditBanner, true, 'El botón lápiz debe mostrar el banner de edición');
    assert.strictEqual(editPlayerCheck.hasEditingCard, true, 'La tarjeta editada debe marcarse con .is-editing');
    assert.strictEqual(editPlayerCheck.isFocused, true, 'El botón lápiz debe mover el foco al campo de nombre');

    // Verificar fotos de perfil locales (picker, render en Jugadores/Backup opt-in y sin tocar localStorage)
    const avatarUiCheck = await cdp.eval(`(async () => {
      const samplePng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
      const ana = appState.players.find(p => p.name === 'Ana E2E');
      if (!ana) return { ok: false };
      await savePlayerAvatar(ana.id, samplePng);
      renderPlayersView();
      const hasImgInList = Boolean(document.querySelector('#playersList img.player-avatar'));
      const inLocalStorage = localStorage.getItem('catan_player_avatars_local') !== null;
      document.querySelector('#statsSubnav button[data-sub="backup"]')?.click();
      const backupOpt = document.getElementById('cbExportIncludeAvatars');
      const backupOptDefaultUnchecked = Boolean(backupOpt && backupOpt.checked === false);
      document.querySelector('#statsSubnav button[data-sub="players"]')?.click();
      return { ok: true, hasImgInList, inLocalStorage, backupOptDefaultUnchecked };
    })()`);
    assert.strictEqual(avatarUiCheck.ok, true);
    assert.strictEqual(avatarUiCheck.hasImgInList, true, 'La foto local debe mostrarse en la lista de Jugadores');
    assert.strictEqual(avatarUiCheck.inLocalStorage, false, 'Las fotos locales nunca deben escribirse en localStorage');
    assert.strictEqual(avatarUiCheck.backupOptDefaultUnchecked, true, 'La casilla de incluir fotos en respaldo JSON debe iniciar desmarcada por privacidad');

    // Verificar persistencia real en IndexedDB (catan_board_gen_db)
    const idbCheck = await cdp.eval(`(async () => {
      const db = await openPersistenceDb();
      if (!db) return { ok: false };
      const storedRaw = await new Promise((res) => {
        const tx = db.transaction('kv', 'readonly');
        const req = tx.objectStore('kv').get('catan_players');
        req.onsuccess = () => res(req.result);
        req.onerror = () => res(null);
      });
      const storedPlayers = (storedRaw && storedRaw._catanEnv === 1 && Array.isArray(storedRaw.data))
        ? storedRaw.data
        : (Array.isArray(storedRaw) ? storedRaw : []);
      return { ok: true, enveloped: Boolean(storedRaw && storedRaw._catanEnv === 1 && storedRaw.rev > 0), count: storedPlayers.length, names: storedPlayers.map(p => p.name) };
    })()`);
    assert.strictEqual(idbCheck.ok, true, 'IndexedDB debe inicializarse correctamente en navegador real');
    assert.strictEqual(idbCheck.enveloped, true, 'IndexedDB debe guardar sobres versionados con revisión');
    assert.ok(idbCheck.names.includes('Ana E2E') && idbCheck.names.includes('Luis E2E'), 'Los jugadores guardados deben persistirse en IndexedDB');
    await cdp.eval(`document.querySelector('#statsSubnav button[data-sub="newgame"]').click()`);
    await waitFor(cdp, `document.getElementById('sub-newgame')?.textContent.includes('Ana E2E')`);
    // Seleccionar ambos jugadores para verificar el selector 🎨 Color prellenado y validación de duplicados
    await cdp.eval(`(() => {
      document.querySelectorAll('#ngPlayerPicker input[type="checkbox"]').forEach(cb => {
        if (!cb.checked) cb.click();
      });
    })()`);
    await waitFor(cdp, `document.querySelectorAll('#ngStatsTable select.ng-piececolor').length === 2`);
    const prefillColors = await cdp.eval(`[...document.querySelectorAll('#ngStatsTable select.ng-piececolor')].map(s => s.value)`);
    assert.deepStrictEqual(prefillColors, ['red', 'blue'], 'Debe prellenar los colores habituales distintos de Ana (red) y Luis (blue)');
    const exclusiveCheck = await cdp.eval(`(() => {
      const [s1, s2] = [...document.querySelectorAll('#ngStatsTable select.ng-piececolor')];
      const s1HasBlue = [...s1.options].some(o => o.value === 'blue');
      const s2HasRed = [...s2.options].some(o => o.value === 'red');
      s1.value = 'green';
      s1.dispatchEvent(new Event('change', { bubbles: true }));
      const s2HasRedAfter = [...s2.options].some(o => o.value === 'red');
      const s2HasGreenAfter = [...s2.options].some(o => o.value === 'green');
      return { s1HasBlue, s2HasRed, s2HasRedAfter, s2HasGreenAfter };
    })()`);
    assert.strictEqual(exclusiveCheck.s1HasBlue, false, 'El color ya elegido por Luis (blue) no debe aparecer en el selector de Ana');
    assert.strictEqual(exclusiveCheck.s2HasRed, false, 'El color ya elegido por Ana (red) no debe aparecer en el selector de Luis');
    assert.strictEqual(exclusiveCheck.s2HasRedAfter, true, 'Al cambiar Ana a verde, Rojo debe volver a estar disponible para Luis');
    assert.strictEqual(exclusiveCheck.s2HasGreenAfter, false, 'Al elegir Ana verde, Verde debe desaparecer de las opciones de Luis');

    // Verificar filtrado dinámico Expansión -> Tablero + límites físicos (5 pob / 4 ciu / 3 met) + ±Esc. contextual + CyC auto-descuento
    const newGameUx = await cdp.eval(`(() => {
      const expSel = document.getElementById('ngExpansion');
      const boardSel = document.getElementById('ngBoard');
      // En Catán Estándar solo deben mostrarse tableros clásicos (base y extension56)
      const baseBoardVals = [...boardSel.options].map(o => o.value).filter(Boolean);
      // En CyC + Navegantes solo deben mostrarse tableros puros de Navegantes (sin base, sin combos riosRumbo4, sin E&P)
      expSel.value = 'Ciudades y Caballeros + Navegantes';
      expSel.dispatchEvent(new Event('change', { bubbles: true }));
      const ckNavVals = [...boardSel.options].map(o => o.value).filter(Boolean);
      const ckNavHasRumbo = ckNavVals.includes('rumboNuevasOrillas4');
      const ckNavHasBase = ckNavVals.includes('base');
      const ckNavHasNavTb = ckNavVals.includes('riosRumbo4');
      const ckNavHasEp = ckNavVals.includes('epFull4');
      // En Personalizado deben aparecer los 4 <optgroup>
      expSel.value = 'Personalizado';
      expSel.dispatchEvent(new Event('change', { bubbles: true }));
      const optgroups = document.querySelectorAll('#ngBoard optgroup').length;
      // Volver a Catán Estándar para pruebas de clamping y ±Extra oculta
      expSel.value = 'Catán Estándar';
      expSel.dispatchEvent(new Event('change', { bubbles: true }));

      const baseRows = [...document.querySelectorAll('#ngStatsTable tr[data-player-row]')];
      const extraHiddenInBase = !baseRows[0].querySelector('.ng-extravp');

      // Verificar clamping de poblados (max 5) y ciudades (max 4)
      const sTest = baseRows[0].querySelector('.ng-settlements');
      sTest.value = '9'; sTest.dispatchEvent(new Event('input', { bubbles: true }));
      const clampedSett = sTest.value;
      const cTest = baseRows[0].querySelector('.ng-cities');
      cTest.value = '7'; cTest.dispatchEvent(new Event('input', { bubbles: true }));
      const clampedCities = cTest.value;
      // Restaurar a defaults (2, 0) antes de cambiar escenario
      cTest.value = '0'; cTest.dispatchEvent(new Event('input', { bubbles: true }));
      sTest.value = '2'; sTest.dispatchEvent(new Event('input', { bubbles: true }));

      // Cambiar a Mercaderes y Bárbaros -> Ríos de Catán: ±Esc. aparece con min=-2 y preserva borrador entre Rápida/Detallada
      expSel.value = 'Mercaderes y Bárbaros';
      expSel.dispatchEvent(new Event('change', { bubbles: true }));
      boardSel.value = 'riosCatan4';
      boardSel.dispatchEvent(new Event('change', { bubbles: true }));
      const rows = [...document.querySelectorAll('#ngStatsTable tr[data-player-row]')];
      const ex0 = rows[0].querySelector('.ng-extravp');
      const riosExtraMin = ex0 ? ex0.min : null;
      const s0 = rows[0].querySelector('.ng-settlements');
      s0.value = '4'; s0.dispatchEvent(new Event('input', { bubbles: true }));
      ex0.value = '2'; ex0.dispatchEvent(new Event('input', { bubbles: true }));

      document.querySelector('#ngCaptureModeSeg button[data-qmode="quick"]')?.click();
      const quickColsCount = document.querySelectorAll('#ngStatsTable thead th').length;
      document.querySelector('#ngCaptureModeSeg button[data-qmode="full"]')?.click();
      const fullColsCount = document.querySelectorAll('#ngStatsTable thead th').length;
      const rowsAfter = [...document.querySelectorAll('#ngStatsTable tr[data-player-row]')];
      const preservedSett = rowsAfter[0]?.querySelector('.ng-settlements')?.value;
      const preservedExtra = rowsAfter[0]?.querySelector('.ng-extravp')?.value;
      const ptsAfter = parseInt(rowsAfter[0]?.querySelector('.ng-points')?.value || '0', 10);

      // Ganador exclusivo: marcar fila 1 desmarca fila 0
      const w0 = rowsAfter[0].querySelector('.ng-winner');
      const w1 = rowsAfter[1].querySelector('.ng-winner');
      w0.checked = true; w0.dispatchEvent(new Event('change', { bubbles: true }));
      w1.checked = true; w1.dispatchEvent(new Event('change', { bubbles: true }));
      const winnerExclusive = (!w0.checked && w1.checked);

      // Cambiar a Ciudades y Caballeros -> Catán Base: probar auto-descuento cities->settlements, metropolis->cities y tope global 3 metrópolis
      expSel.value = 'Ciudades y Caballeros';
      expSel.dispatchEvent(new Event('change', { bubbles: true }));
      boardSel.value = 'base';
      boardSel.dispatchEvent(new Event('change', { bubbles: true }));
      const ckRows = [...document.querySelectorAll('#ngStatsTable tr[data-player-row]')];
      const ckS0 = ckRows[0].querySelector('.ng-settlements');
      const ckC0 = ckRows[0].querySelector('.ng-cities');
      const ckM0 = ckRows[0].querySelector('.ng-metropolis');
      const ckM1 = ckRows[1].querySelector('.ng-metropolis');
      ckS0.value = '1'; ckS0.dispatchEvent(new Event('input', { bubbles: true }));
      ckC0.value = '1'; ckC0.dispatchEvent(new Event('input', { bubbles: true }));
      ckC0.value = '2'; ckC0.dispatchEvent(new Event('input', { bubbles: true }));
      const ckSettAfterCityUp = ckS0.value;
      ckM0.value = '1'; ckM0.dispatchEvent(new Event('input', { bubbles: true }));
      const ckCityAfterMetUp = ckC0.value;
      ckM0.value = '2'; ckM0.dispatchEvent(new Event('input', { bubbles: true }));
      ckM1.value = '3'; ckM1.dispatchEvent(new Event('input', { bubbles: true }));
      const ckMet1Clamped = ckM1.value;
      ckC0.value = '4'; ckC0.dispatchEvent(new Event('input', { bubbles: true }));
      const ckCity0ClampedWithMet = ckC0.value;

      return {
        optgroups, baseBoardVals, ckNavHasRumbo, ckNavHasBase, ckNavHasNavTb, ckNavHasEp,
        extraHiddenInBase, clampedSett, clampedCities, riosExtraMin,
        quickColsCount, fullColsCount, preservedSett, preservedExtra, ptsAfter, winnerExclusive,
        ckSettAfterCityUp, ckCityAfterMetUp, ckMet1Clamped, ckCity0ClampedWithMet
      };
    })()`);
    assert.strictEqual(newGameUx.optgroups, 4, '#ngBoard en Personalizado debe agrupar tableros en 4 <optgroup>');
    assert.deepStrictEqual(newGameUx.baseBoardVals, ['base', 'extension56'], 'En Catán Estándar solo deben aparecer base y extension56');
    assert.strictEqual(newGameUx.ckNavHasRumbo, true, 'En CyC + Navegantes deben aparecer tableros de Navegantes');
    assert.strictEqual(newGameUx.ckNavHasBase, false, 'En CyC + Navegantes NO debe aparecer Catán Básico');
    assert.strictEqual(newGameUx.ckNavHasNavTb, false, 'En CyC + Navegantes NO deben aparecer combos Navegantes+M&B');
    assert.strictEqual(newGameUx.ckNavHasEp, false, 'En CyC + Navegantes NO debe aparecer E&P');
    assert.strictEqual(newGameUx.extraHiddenInBase, true, '± Extra debe ocultarse en Catán Estándar');
    assert.strictEqual(newGameUx.clampedSett, '5', 'Poblados debe clamparse a máximo 5');
    assert.strictEqual(newGameUx.clampedCities, '4', 'Ciudades debe clamparse a máximo 4');
    assert.strictEqual(newGameUx.riosExtraMin, '-2', 'Ríos de Catán debe permitir min=-2 en ± Esc.');
    assert.ok(newGameUx.quickColsCount < newGameUx.fullColsCount, 'Captura rápida debe mostrar menos columnas que Detallada');
    assert.strictEqual(newGameUx.preservedSett, '4', 'El borrador de poblados debe preservarse al reconstruir la tabla');
    assert.strictEqual(newGameUx.preservedExtra, '2', 'El borrador de ± Esc. debe preservarse al reconstruir la tabla');
    assert.strictEqual(newGameUx.ptsAfter, 6, 'Puntos calculados deben incluir 4 poblados + 2 Esc. = 6 PV');
    assert.strictEqual(newGameUx.winnerExclusive, true, 'El checkbox de Ganador debe ser exclusivo');
    assert.strictEqual(newGameUx.ckSettAfterCityUp, '0', 'En CyC al subir ciudades de 1 a 2 debe bajar poblados de 1 a 0');
    assert.strictEqual(newGameUx.ckCityAfterMetUp, '1', 'En CyC al subir metrópolis de 0 a 1 debe bajar ciudades de 2 a 1');
    assert.strictEqual(newGameUx.ckMet1Clamped, '1', 'El total global de metrópolis en la partida no debe superar 3');
    assert.strictEqual(newGameUx.ckCity0ClampedWithMet, '2', 'En CyC ciudades + metrópolis por jugador no debe superar 4');

    const statsOverflow = await cdp.eval(`document.documentElement.scrollWidth - document.documentElement.clientWidth`);
    assert.ok(statsOverflow <= 2, `Desbordamiento horizontal en pestaña Registro: ${statsOverflow}px`);

    if (SCREENSHOT_DIR) {
      await cdp.screenshot(path.join(SCREENSHOT_DIR, 'e2e_desktop_newgame.png'));
    }

    // Registrar 2 partidas rápidas con colores de ficha intercambiados para comprobar las 5 gráficas SVG
    await cdp.eval(`(() => {
      const p1 = appState.players.find(p => p.name === 'Ana E2E');
      const p2 = appState.players.find(p => p.name === 'Luis E2E');
      appState.games.push(
        { id: 'e2e-g1', date: '2026-12-01', expansion: 'Catán Estándar', targetVp: 10, entries: [
          { playerId: p1.id, name: p1.name, pieceColor: 'red', points: 10, settlements: 3, cities: 2, winner: true },
          { playerId: p2.id, name: p2.name, pieceColor: 'blue', points: 8, settlements: 4, cities: 1, winner: false }
        ] },
        { id: 'e2e-g2', date: '2026-12-05', expansion: 'Navegantes', targetVp: 12, entries: [
          { playerId: p1.id, name: p1.name, pieceColor: 'green', points: 10, settlements: 4, cities: 1, winner: false },
          { playerId: p2.id, name: p2.name, pieceColor: 'red', points: 12, settlements: 3, cities: 2, winner: true }
        ] }
      );
    })()`);
    await cdp.eval(`document.querySelector('#statsSubnav button[data-sub="stats"]').click()`);
    await waitFor(cdp, `document.querySelectorAll('#sub-stats svg.stats-svg-chart').length === 5`);

    const chartsCheck = await cdp.eval(`(() => {
      const svgs = [...document.querySelectorAll('#sub-stats svg.stats-svg-chart')];
      const rects = svgs.map(s => s.getBoundingClientRect());
      return {
        count: svgs.length,
        allVisible: rects.every(r => r.width > 180 && r.height > 40),
        kpiCount: document.querySelectorAll('#sub-stats .stats-kpi-card').length,
        hasColorChart: document.getElementById('sub-stats').textContent.includes('Victorias por Color de Ficha'),
        hasFilterBar: Boolean(document.getElementById('statsFilterBar')),
        hasMatrix: Boolean(document.querySelector('#sub-stats .matrix-table')),
        hasH2H: Boolean(document.getElementById('h2hSelectA') && document.querySelector('#sub-stats .h2h-bar-svg')),
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth
      };
    })()`);
    assert.strictEqual(chartsCheck.count, 5, 'Debe renderizar 5 gráficas SVG en Estadísticas (jugadores + colores + evolución)');
    assert.strictEqual(chartsCheck.allVisible, true, 'Todas las gráficas SVG deben tener dimensiones visibles');
    assert.strictEqual(chartsCheck.kpiCount, 4, 'Debe mostrar 4 tarjetas KPI');
    assert.strictEqual(chartsCheck.hasColorChart, true, 'Debe mostrar las gráficas globales por color de ficha');
    assert.strictEqual(chartsCheck.hasFilterBar, true, 'Debe mostrar la barra de filtros en Estadísticas');
    assert.strictEqual(chartsCheck.hasMatrix, true, 'Debe mostrar la Matriz Jugador × Color');
    assert.strictEqual(chartsCheck.hasH2H, true, 'Debe mostrar el comparador Cara a Cara (Head-to-Head)');
    assert.ok(chartsCheck.overflow <= 2, `Desbordamiento horizontal en Estadísticas: ${chartsCheck.overflow}px`);

    if (SCREENSHOT_DIR) {
      await cdp.screenshot(path.join(SCREENSHOT_DIR, 'e2e_desktop_stats_charts.png'));
      await cdp.eval(`document.querySelector('#sub-stats .stats-depth-grid')?.scrollIntoView({ block: 'center' })`);
      await cdp.screenshot(path.join(SCREENSHOT_DIR, 'e2e_desktop_stats_depth.png'));
      await cdp.eval(`window.scrollTo(0, 0)`);
    }

    // Probar filtro por expansión y botón Limpiar filtros en navegador real
    await cdp.eval(`(() => {
      const sel = document.getElementById('statsFilterExp');
      sel.value = 'Navegantes';
      sel.dispatchEvent(new Event('change', { bubbles: true }));
    })()`);
    const filteredText = await cdp.eval(`document.getElementById('statsFilterCount')?.textContent || ''`);
    assert.ok(filteredText.includes('1 de 2'), `El filtro Navegantes debe mostrar 1 de 2 partidas, obtuvo: ${filteredText}`);
    const navTableHeaders = await cdp.eval(`[...document.querySelectorAll('#sub-stats .stats-sortable-table th')].map(th => th.dataset.sortKey || '')`);
    assert.ok(navTableHeaders.includes('totalForeignIslands'), 'Al filtrar Navegantes debe aparecer Islas Foráneas en la tabla');
    assert.ok(!navTableHeaders.includes('totalMetropolis') && !navTableHeaders.includes('totalCampeador') && !navTableHeaders.includes('totalMerchants'), 'Al filtrar Navegantes no deben aparecer columnas de Ciudades y Caballeros');
    await cdp.eval(`document.getElementById('btnClearStatsFilters')?.click()`);
    const restoredText = await cdp.eval(`document.getElementById('statsFilterCount')?.textContent || ''`);
    assert.ok(restoredText.includes('2 de 2'), `Limpiar filtros debe restaurar 2 de 2 partidas, obtuvo: ${restoredText}`);

    // Verificar Historial con filtros + Revancha + badge de Respaldo
    await cdp.eval(`document.querySelector('#statsSubnav button[data-sub="history"]').click()`);
    await waitFor(cdp, `Boolean(document.getElementById('historyFilterBar'))`);
    const histCheck = await cdp.eval(`(() => {
      const backupText = document.querySelector('#statsSubnav button[data-sub="backup"]')?.textContent || '';
      const hasRematchBtn = Boolean(document.querySelector('#sub-history [data-rematch-game]'));
      const sel = document.getElementById('histFilterExp');
      sel.value = 'Navegantes';
      sel.dispatchEvent(new Event('change', { bubbles: true }));
      const filteredCards = document.querySelectorAll('#sub-history .game-card').length;
      document.getElementById('btnClearHistFilters')?.click();
      const allCards = document.querySelectorAll('#sub-history .game-card').length;
      document.querySelector('#sub-history [data-rematch-game]')?.click();
      const rematchSelectedPlayers = document.querySelectorAll('#ngPlayerPicker input:checked').length;
      return { backupText, hasRematchBtn, filteredCards, allCards, rematchSelectedPlayers };
    })()`);
    assert.ok(histCheck.backupText.includes('(2)'), `Respaldo debe mostrar contador (2), obtuvo: ${histCheck.backupText}`);
    assert.strictEqual(histCheck.hasRematchBtn, true, 'El historial debe incluir botón 🔁 Revancha');
    assert.strictEqual(histCheck.filteredCards, 1, 'El filtro Navegantes en Historial debe mostrar 1 partida');
    assert.strictEqual(histCheck.allCards, 2, 'Al limpiar filtros en Historial deben verse las 2 partidas');
    assert.strictEqual(histCheck.rematchSelectedPlayers, 2, 'Revancha debe precargar los 2 jugadores en Registrar Partida');

    // Volver al generador y verificar Exportar SVG + vista @media print
    await cdp.eval(`document.querySelector('#topTabs button[data-tab="mapgen"]').click()`);
    await waitFor(cdp, `document.getElementById('view-mapgen').style.display !== 'none'`);

    const svgExportCheck = await cdp.eval(`(() => {
      const out = buildStandaloneBoardSvg(document.getElementById('catanSvg'));
      return {
        hasButtons: Boolean(document.getElementById('btnDownloadSvg') && document.getElementById('btnPrintBoard')),
        startsXml: Boolean(out && out.startsWith('<?xml')),
        hasXmlns: Boolean(out && out.includes('xmlns="http://www.w3.org/2000/svg"')),
        hasBg: Boolean(out && out.includes('fill="#0d3542"'))
      };
    })()`);
    assert.strictEqual(svgExportCheck.hasButtons, true, 'Deben existir los botones Exportar SVG e Imprimir');
    assert.strictEqual(svgExportCheck.startsXml && svgExportCheck.hasXmlns && svgExportCheck.hasBg, true, 'buildStandaloneBoardSvg debe producir un SVG autónomo válido');

    await cdp.send('Emulation.setEmulatedMedia', { media: 'print' });
    const printCheck = await cdp.eval(`(() => {
      const head = getComputedStyle(document.getElementById('printSheetHeader')).display;
      const foot = getComputedStyle(document.getElementById('printSheetFooter')).display;
      const aside = getComputedStyle(document.querySelector('#view-mapgen aside.panel')).display;
      const tb = getComputedStyle(document.querySelector('.board-toolbar')).display;
      const dice = getComputedStyle(document.getElementById('diceStrip')).display;
      return { head, foot, aside, tb, dice };
    })()`);
    assert.strictEqual(printCheck.head, 'flex', 'En modo impresión debe mostrarse #printSheetHeader');
    assert.strictEqual(printCheck.foot, 'block', 'En modo impresión debe mostrarse #printSheetFooter');
    assert.strictEqual(printCheck.aside, 'none', 'En modo impresión debe ocultarse el panel lateral');
    assert.strictEqual(printCheck.tb, 'none', 'En modo impresión debe ocultarse la barra de herramientas');
    assert.strictEqual(printCheck.dice, 'none', 'En modo impresión debe ocultarse la tira interactiva .dice-strip');

    if (SCREENSHOT_DIR) {
      await cdp.screenshot(path.join(SCREENSHOT_DIR, 'e2e_print_sheet.png'));
    }
    await cdp.send('Emulation.setEmulatedMedia', { media: 'screen' });

    // === 5. VISTA MÓVIL (390×844) ===
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 390, height: 844, deviceScaleFactor: 2, mobile: true
    });
    await new Promise(r => setTimeout(r, 150));

    const mobileCheck = await cdp.eval(`(() => {
      const overflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
      const topBtnRect = document.getElementById('btnGenerateTop')?.getBoundingClientRect();
      const boardRect = document.querySelector('.board-col')?.getBoundingClientRect();
      const panelRect = document.querySelector('#view-mapgen aside.panel')?.getBoundingClientRect();
      return {
        overflow,
        topBtnVisible: Boolean(topBtnRect && topBtnRect.width > 0 && topBtnRect.height > 0),
        boardAbovePanel: Boolean(boardRect && panelRect && boardRect.top < panelRect.top)
      };
    })()`);
    assert.ok(mobileCheck.overflow <= 2, `Desbordamiento horizontal en móvil (390px): ${mobileCheck.overflow}px`);
    assert.strictEqual(mobileCheck.topBtnVisible, true, 'El botón 🎲 Nuevo debe ser visible en móvil');
    assert.strictEqual(mobileCheck.boardAbovePanel, true, 'En móvil el tablero debe quedar arriba del panel lateral');

    if (SCREENSHOT_DIR) {
      await cdp.screenshot(path.join(SCREENSHOT_DIR, 'e2e_mobile_oceania3.png'));
    }

    // === 6. MULTIIDIOMA EN VIVO (ES ↔ EN) ===
    await cdp.eval(`document.querySelector('#langSwitcher button[data-lang="en"]')?.click()`);
    await waitFor(cdp, `document.documentElement.lang === 'en'`);
    const enCheck = await cdp.eval(`(() => {
      const h1 = document.querySelector('header h1')?.textContent?.trim() || '';
      const title = document.title || '';
      const svgText = document.querySelector('#svgViewport svg')?.textContent || '';
      const overflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
      document.querySelector('#topTabs button[data-tab="stats"]')?.click();
      document.querySelector('#statsSubnav button[data-sub="stats"]')?.click();
      const statsTabTxt = document.querySelector('#statsSubnav button[data-sub="stats"]')?.textContent?.trim() || '';
      const statsBody = document.getElementById('sub-stats')?.textContent || '';
      return { h1, title, hasEnTerrain: /Forest|Hills|Pasture|Fields|Mountains/.test(svgText), overflow, statsTabTxt, hasEnStats: statsBody.includes('Matches') || statsBody.includes('Win Rate') };
    })()`);
    assert.strictEqual(enCheck.h1, 'SettlerLab', `Título EN inesperado: ${enCheck.h1}`);
    assert.ok(enCheck.title.includes('Maps & Match Tracker'), `document.title EN inesperado: ${enCheck.title}`);
    assert.strictEqual(enCheck.hasEnTerrain, true, 'El SVG en inglés debe renderizar nombres de terrenos en inglés');
    assert.ok(enCheck.overflow <= 2, `Desbordamiento horizontal en inglés (390px): ${enCheck.overflow}px`);
    assert.strictEqual(enCheck.statsTabTxt, 'Statistics', 'La subpestaña de estadísticas debe traducirse a Statistics');
    assert.strictEqual(enCheck.hasEnStats, true, 'La vista de estadísticas debe traducirse al inglés');

    await cdp.eval(`document.querySelector('#langSwitcher button[data-lang="es"]')?.click()`);
    await waitFor(cdp, `document.documentElement.lang === 'es'`);

    // === 7. FUNCIONES V6.1 EN NAVEGADOR REAL (Fairness, Rotación, Armado, Alto Contraste, Compatibilidad) ===
    await cdp.eval(`document.querySelector('#topTabs button[data-tab="mapgen"]')?.click()`);
    await waitFor(cdp, `document.getElementById('view-mapgen').style.display !== 'none'`);
    const v61Check = await cdp.eval(`(() => {
      const pipChips = document.querySelectorAll('#statsBox .res-pip-chip').length;
      const hasCompat = Boolean(document.getElementById('editionCompatDetails'));
      document.getElementById('btnRotateBoard')?.click();
      const rotAfterClick = appState.viewState.rotation;
      const svgHasCounterRot = (document.getElementById('svgViewport')?.innerHTML || '').includes('rotate(-60 ');
      document.getElementById('btnResetView')?.click();
      const rotAfterReset = appState.viewState.rotation;

      document.getElementById('btnBuildGuide')?.click();
      const guideOpen = document.getElementById('buildGuideBar')?.classList.contains('is-open');
      const step1HidHexes = document.getElementById('layer-hexes')?.style.display === 'none';
      document.querySelector('#buildGuideBar [data-bg-step="next"]')?.click();
      const step2Val = appState.buildGuideStep;
      document.querySelector('#buildGuideBar [data-bg-step="close"]')?.click();
      const guideClosed = !document.getElementById('buildGuideBar')?.classList.contains('is-open');

      document.getElementById('btnToggleHighContrast')?.click();
      const hcOn = document.body.classList.contains('high-contrast');
      document.getElementById('btnToggleHighContrast')?.click();
      const hcOff = !document.body.classList.contains('high-contrast');

      const overflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
      return { pipChips, hasCompat, rotAfterClick, svgHasCounterRot, rotAfterReset, guideOpen, step1HidHexes, step2Val, guideClosed, hcOn, hcOff, overflow };
    })()`);
    assert.ok(v61Check.pipChips >= 5, `Debe mostrar chips de pips por recurso en #statsBox, obtuvo: ${v61Check.pipChips}`);
    assert.strictEqual(v61Check.hasCompat, true, 'Debe existir el bloque de compatibilidad 5.ª/6.ª edición');
    assert.strictEqual(v61Check.rotAfterClick, 60, 'Rotar tablero debe avanzar a 60°');
    assert.strictEqual(v61Check.svgHasCounterRot, true, 'Al rotar 60° las etiquetas deben contra-rotarse -60°');
    assert.strictEqual(v61Check.rotAfterReset, 0, 'Ajustar vista debe restablecer rotación a 0°');
    assert.strictEqual(v61Check.guideOpen && v61Check.step1HidHexes && v61Check.step2Val === 2 && v61Check.guideClosed, true, 'El modo Armado por Pasos debe abrir, avanzar y cerrar correctamente');
    assert.strictEqual(v61Check.hcOn && v61Check.hcOff, true, 'El botón de Alto Contraste debe activar y desactivar body.high-contrast');
    assert.ok(v61Check.overflow <= 2, `Desbordamiento horizontal tras pruebas V6.1 (390px): ${v61Check.overflow}px`);

    // === 8. PULIDO UX PANEL DE REGLAS (V6.1.1) ===
    const uxCheck = await cdp.eval(`(() => {
      // Volver a Catán Básico para verificar ocultamiento de escenario único, etiqueta 3–4j y optRandomPorts oculto
      document.querySelector('#expansionSeg button[data-exp="clasico"]')?.click();
      const famHiddenInBase = document.getElementById('familySeg')?.style.display === 'none';
      const playerBtns = [...document.querySelectorAll('#playerCountSeg button')];
      const hasDisabledPlayerBtn = playerBtns.some(b => b.disabled);
      const firstPlayerLabel = playerBtns[0]?.textContent?.trim() || '';
      const randomPortsHiddenInBase = document.getElementById('rowOptRandomPorts')?.style.display === 'none';
      const undoHiddenOutsideEdit = document.getElementById('btnUndoEdit')?.style.display === 'none';

      // Comprobar que activar una variante de mesa (Entre Amigos) NO regenera ni cambia los terrenos/números del tablero
      const beforeRes = JSON.stringify(appState.currentBoard?.resourceAssignment || []);
      const beforeNum = JSON.stringify(appState.currentBoard?.numberAssignment || []);
      const ea = document.getElementById('optEntreAmigos');
      ea.checked = true;
      ea.dispatchEvent(new Event('change', { bubbles: true }));
      const afterRes = JSON.stringify(appState.currentBoard?.resourceAssignment || []);
      const afterNum = JSON.stringify(appState.currentBoard?.numberAssignment || []);
      const sameBoardAfterVariant = (beforeRes === afterRes && beforeNum === afterNum);
      ea.checked = false;
      ea.dispatchEvent(new Event('change', { bubbles: true }));

      // En Navegantes (oficial con tipos fijos), optRandomPorts SÍ debe mostrarse; en modo Aleatorios debe ocultarse; Ladrón Amigable ya no existe
      document.querySelector('#expansionSeg button[data-exp="navegantes"]')?.click();
      document.querySelector('#portPlacementSeg button[data-pm="official"]')?.click();
      const randomPortsVisibleInSeafarers = document.getElementById('rowOptRandomPorts')?.style.display !== 'none';
      document.querySelector('#portPlacementSeg button[data-pm="random"]')?.click();
      const randomPortsHiddenInRandomMode = document.getElementById('rowOptRandomPorts')?.style.display === 'none';
      document.querySelector('#portPlacementSeg button[data-pm="official"]')?.click();
      const noFriendlyRobber = !document.getElementById('optFriendlyRobber');
      const overflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
      return { famHiddenInBase, hasDisabledPlayerBtn, firstPlayerLabel, randomPortsHiddenInBase, undoHiddenOutsideEdit, sameBoardAfterVariant, randomPortsVisibleInSeafarers, randomPortsHiddenInRandomMode, noFriendlyRobber, overflow };
    })()`);
    assert.strictEqual(uxCheck.famHiddenInBase, true, 'En Catán Básico debe ocultarse el bloque Escenario / Variante');
    assert.strictEqual(uxCheck.hasDisabledPlayerBtn, false, 'No debe haber botones de jugadores deshabilitados');
    assert.strictEqual(uxCheck.firstPlayerLabel, '3–4 jugadores', `Etiqueta esperada 3–4 jugadores, obtuvo: ${uxCheck.firstPlayerLabel}`);
    assert.strictEqual(uxCheck.randomPortsHiddenInBase, true, 'Mezclar tipos de puertos debe ocultarse en Catán Básico (marco impreso)');
    assert.strictEqual(uxCheck.undoHiddenOutsideEdit, true, 'Los botones ↶/↷ deben ocultarse fuera del modo edición');
    assert.strictEqual(uxCheck.sameBoardAfterVariant, true, 'Activar Entre Amigos no debe regenerar ni alterar el tablero actual');
    assert.strictEqual(uxCheck.randomPortsVisibleInSeafarers, true, 'Mezclar tipos de puertos debe mostrarse en Navegantes (oficial con tipos fijos)');
    assert.strictEqual(uxCheck.randomPortsHiddenInRandomMode, true, 'Mezclar tipos de puertos debe ocultarse en modo Aleatorios (siempre mezclados)');
    assert.strictEqual(uxCheck.noFriendlyRobber, true, 'Ladrón Amigable no debe aparecer en el panel de variantes');
    assert.ok(uxCheck.overflow <= 2, `Desbordamiento horizontal tras pruebas UX V6.1.1 (390px): ${uxCheck.overflow}px`);

    // === 9. VERIFICACIÓN VISUAL DE LEYENDA, TIRADAS, CAPAS PEREZOSAS, 320px E i18n EN ===
    const visualAndA11y = await cdp.eval(`(() => {
      const legendBtn = document.querySelector('#legend button.legend-item');
      const legendBg = legendBtn ? getComputedStyle(legendBtn).backgroundColor : '';
      const svgBefore = document.getElementById('catanSvg');
      legendBtn?.click();
      const svgAfterLegend = document.getElementById('catanSvg');
      const legendNoRebuild = Boolean(svgBefore && svgBefore === svgAfterLegend);
      legendBtn?.click(); // desactivar

      // Probar resaltador de tirada sin reconstruir el SVG
      const diceBtn = document.querySelector('#diceStrip button[data-dice-num="6"]') || document.querySelector('#diceStrip button[data-dice-num]');
      diceBtn?.click();
      const svgAfterDice = document.getElementById('catanSvg');
      const diceNoRebuild = Boolean(svgBefore && svgBefore === svgAfterDice);
      const dimmedHexes = document.querySelectorAll('#catanSvg .hex-group[opacity="0.22"]').length;
      document.querySelector('#diceStrip button[data-dice-clear]')?.click();

      // Probar capas perezosas (heatmap / pips)
      const heatLayer = document.getElementById('layer-heatmap');
      const heatLazyBefore = heatLayer ? heatLayer.dataset.built : null;
      document.getElementById('btnToggleHeatmap')?.click();
      const heatLazyAfter = heatLayer ? heatLayer.dataset.built : null;
      const heatHasPolys = heatLayer ? heatLayer.querySelectorAll('polygon').length > 0 : false;
      document.getElementById('btnToggleHeatmap')?.click();

      // Probar fuga de español en modo EN en toolbar + leyendas + tooltips
      document.querySelector('#langSwitcher button[data-lang="en"]')?.click();
      const enToolbarText = document.querySelector('.board-toolbar')?.textContent || '';
      const enTitles = [...document.querySelectorAll('.board-toolbar button[title]')].map(b => b.getAttribute('title')).join(' | ');
      const enDiceText = document.getElementById('diceStrip')?.textContent || '';
      const spanishLeakInEn = /(Acercar|Alejar|Restablecer|Mapa de Calor|Modo Edición|Resaltar tirada)/.test(enToolbarText + ' ' + enTitles + ' ' + enDiceText);
      document.querySelector('#langSwitcher button[data-lang="es"]')?.click();

      return { legendBg, legendNoRebuild, diceNoRebuild, dimmedHexes, heatLazyBefore, heatLazyAfter, heatHasPolys, spanishLeakInEn };
    })()`);
    assert.ok(visualAndA11y.legendBg === 'rgba(0, 0, 0, 0)' || visualAndA11y.legendBg === 'transparent', `Fondo inesperado en botón de leyenda: ${visualAndA11y.legendBg}`);
    assert.strictEqual(visualAndA11y.legendNoRebuild, true, 'Resaltar leyenda no debe reconstruir #catanSvg');
    assert.strictEqual(visualAndA11y.diceNoRebuild, true, 'Resaltar tirada de dados no debe reconstruir #catanSvg');
    assert.ok(visualAndA11y.dimmedHexes > 0, 'Resaltar tirada debe atenuar hexágonos no coincidentes');
    assert.strictEqual(visualAndA11y.heatLazyBefore, '0', 'Heatmap debe iniciar perezoso (sin construir hasta activarlo)');
    assert.strictEqual(visualAndA11y.heatLazyAfter, '1', 'Heatmap debe marcarse construido al activarse');
    assert.strictEqual(visualAndA11y.heatHasPolys, true, 'Heatmap debe poblar polígonos al activarse');
    assert.strictEqual(visualAndA11y.spanishLeakInEn, false, 'No deben quedar textos en español en toolbar/titles/tirada en modo EN');

    // Verificar sección propia Ciudades y Caballeros + resaltado de piezas del marco en Alto Contraste
    const ckAndFrameCheck = await cdp.eval(`(() => {
      const noOldCkCheckbox = !document.getElementById('optCitiesAndKnights');
      document.querySelector('#expansionSeg button[data-exp="ciudades"]')?.click();
      const subBtns = [...document.querySelectorAll('#subGroupSeg button[data-ckgroup]')].map(b => b.dataset.ckgroup);
      const hasCkTrackBase = Boolean(document.querySelector('#catanSvg .ck-barbarian-track'));
      const hasCkMerchantBase = Boolean(document.querySelector('#catanSvg .ck-merchant-piece'));
      document.querySelector('#subGroupSeg button[data-ckgroup="navegantes"]')?.click();
      const navFamilies = document.querySelectorAll('#familySeg button').length;
      document.querySelector('#subGroupSeg button[data-ckgroup="barbaros"]')?.click();
      const tbFamilies = document.querySelectorAll('#familySeg button').length;
      // Seleccionar Ataque de los Bárbaros dentro de CyC + M&B (sin pista bárbara de CyC)
      const atkBtn = [...document.querySelectorAll('#familySeg button')].find(b => b.textContent.includes('Ataque'));
      atkBtn?.click();
      const hasCkTrackAtk = Boolean(document.querySelector('#catanSvg .ck-barbarian-track'));
      const hasCkMerchantAtk = Boolean(document.querySelector('#catanSvg .ck-merchant-piece'));
      // Activar Alto Contraste y verificar piezas del marco resaltadas
      document.getElementById('btnToggleHighContrast')?.click();
      const hcFrameSeams = document.querySelectorAll('#catanSvg .frame-seam-hc').length;
      const hcFrameOuter = document.querySelectorAll('#catanSvg .frame-outer-hc').length;
      document.getElementById('btnToggleHighContrast')?.click();
      return { noOldCkCheckbox, subBtns, hasCkTrackBase, hasCkMerchantBase, navFamilies, tbFamilies, hasCkTrackAtk, hasCkMerchantAtk, hcFrameSeams, hcFrameOuter };
    })()`);
    assert.strictEqual(ckAndFrameCheck.noOldCkCheckbox, true, 'El checkbox redundante #optCitiesAndKnights debe haberse retirado');
    assert.deepStrictEqual(ckAndFrameCheck.subBtns, ['clasico', 'navegantes', 'barbaros'], 'Ciudades y Caballeros debe ofrecer Base, + Navegantes y + Mercaderes');
    assert.strictEqual(ckAndFrameCheck.hasCkTrackBase && ckAndFrameCheck.hasCkMerchantBase, true, 'CyC Base debe renderizar pista bárbara y Comerciante');
    assert.strictEqual(ckAndFrameCheck.navFamilies, 4, 'CyC + Navegantes debe ofrecer solo los 4 escenarios aptos (Rumbo, Desierto, Pueblo Perdido, Maravillas)');
    assert.strictEqual(ckAndFrameCheck.tbFamilies, 5, 'CyC + Mercaderes debe ofrecer los 5 escenarios base compatibles');
    assert.strictEqual(ckAndFrameCheck.hasCkTrackAtk, false, 'CyC + Ataque de los Bárbaros no debe mostrar pista bárbara de CyC');
    assert.strictEqual(ckAndFrameCheck.hasCkMerchantAtk, true, 'CyC + Ataque de los Bárbaros sí debe mostrar el Comerciante');
    assert.ok(ckAndFrameCheck.hcFrameSeams > 0 && ckAndFrameCheck.hcFrameOuter > 0, 'Alto Contraste debe resaltar uniones y contorno del marco');

    // Verificar V6.4 en navegador real: QR modal, Asistente de Mesa (serpiente + dados/eventos) y botón Tarjeta PNG en Historial
    const v64Check = await cdp.eval(`(() => {
      document.getElementById('btnShowQr')?.click();
      const qrOpen = document.getElementById('qrModalOverlay')?.style.display === 'flex';
      const qrHasSvg = Boolean(document.querySelector('#qrSvgHost svg.qr-svg path'));
      document.getElementById('btnCloseQrModal')?.click();
      const qrClosed = document.getElementById('qrModalOverlay')?.style.display === 'none';

      document.getElementById('btnTabletopTools')?.click();
      const ttOpen = document.getElementById('tabletopModalOverlay')?.style.display === 'flex';
      const customInput = document.getElementById('ttCustomNames');
      if (customInput) {
        customInput.value = 'Ana, Luis, Carlos';
        customInput.dispatchEvent(new Event('input', { bubbles: true }));
      }
      document.getElementById('btnTtDrawOrder')?.click();
      const snakePills = document.querySelectorAll('#tabletopModalBody .tt-order-pill').length;
      document.getElementById('btnTtManualOrder')?.click();
      const firstBeforeMove = document.querySelector('#tabletopModalBody .tt-order-pill')?.textContent || '';
      document.querySelector('#tabletopModalBody button[data-tt-move="0:1"]')?.click();
      const firstAfterMove = document.querySelector('#tabletopModalBody .tt-order-pill')?.textContent || '';
      document.querySelector('#tabletopTabs button[data-tt-tab="dice"]')?.click();
      document.querySelector('#ttDiceModeSeg button[data-tt-dmode="manual"]')?.click();
      document.querySelector('#tabletopModalBody button[data-tt-manual-num="8"]')?.click();
      document.querySelector('#tabletopModalBody button[data-tt-manual-num="6"]')?.click();
      document.getElementById('btnTtUndoRoll')?.click();
      const rolledVal = document.querySelector('#tabletopModalBody .tt-roll-total')?.textContent || '';
      const hasDistSvg = Boolean(document.querySelector('#tabletopModalBody svg.tt-dist-svg'));
      const hasTtSaveExisting = Boolean(document.getElementById('ttExistingGameSelect'));
      // Usar botón directo "Registrar nueva partida" desde Mesa
      document.getElementById('btnTtRegisterNewGame')?.click();
      const attachChecked = Boolean(document.getElementById('ngAttachDiceSession')?.checked);
      const ngHasVisualKeypad = document.querySelectorAll('#ngDiceWidgetHost button[data-wd-num]').length === 11;
      const ngHasDistSvg = Boolean(document.querySelector('#ngDiceWidgetHost svg.tt-dist-svg'));
      const ngDice8Badge = document.querySelector('#ngDiceWidgetHost button[data-wd-num="8"] .tt-key-count')?.textContent || '0';
      document.querySelector('#statsSubnav button[data-sub="history"]')?.click();
      const hasShareCardBtn = Boolean(document.querySelector('#sub-history button[data-share-card]'));
      document.querySelector('#topTabs button[data-tab="mapgen"]')?.click();
      return { qrOpen, qrHasSvg, qrClosed, ttOpen, snakePills, movedOrderOk: firstBeforeMove !== firstAfterMove, rolledVal, hasDistSvg, hasTtSaveExisting, attachChecked, ngHasVisualKeypad, ngHasDistSvg, ngDice8Badge, hasShareCardBtn };
    })()`);
    assert.strictEqual(v64Check.qrOpen && v64Check.qrHasSvg && v64Check.qrClosed, true, 'El modal de código QR debe abrir, renderizar SVG válido y cerrarse');
    assert.strictEqual(v64Check.ttOpen, true, 'El Asistente de Mesa debe abrirse desde la toolbar');
    assert.strictEqual(v64Check.snakePills, 6, 'El sorteo serpiente de 3 jugadores debe mostrar 6 fichas (3 Ronda 1 + 3 Ronda 2)');
    assert.strictEqual(v64Check.movedOrderOk, true, 'Reordenar jugadores manualmente debe cambiar el orden de Ronda 1');
    assert.strictEqual(v64Check.rolledVal, '8', 'Modo manual + deshacer 6 debe dejar 8 como última tirada');
    assert.strictEqual(v64Check.hasTtSaveExisting, true, 'Desde Mesa debe ofrecer guardar las tiradas en una partida existente');
    assert.strictEqual(v64Check.attachChecked && v64Check.ngHasVisualKeypad && v64Check.ngHasDistSvg && v64Check.ngDice8Badge === '1', true, 'Registrar Partida debe mostrar el widget visual (teclado + gráfica SVG) con el 8 precargado desde Mesa');
    assert.strictEqual(v64Check.hasDistSvg, true, 'El Asistente de Mesa debe mostrar la gráfica SVG de distribución');
    assert.strictEqual(v64Check.hasShareCardBtn, true, 'El Historial debe mostrar el botón 🖼️ para generar Tarjeta PNG');

    // Verificar V6.5 en navegador real: Tema Nocturno completo + Reglas caseras opcionales
    const v65Check = await cdp.eval(`(async () => {
      document.getElementById('btnToggleDarkTheme')?.click();
      const darkOn = document.body.classList.contains('dark-theme');
      const darkBg = getComputedStyle(document.querySelector('aside.panel')).backgroundImage;
      document.getElementById('btnToggleDarkTheme')?.click();
      const darkOff = !document.body.classList.contains('dark-theme');

      // Seleccionar Catán Básico y activar Desierto al centro
      document.querySelector('#expansionSeg button[data-exp="clasico"]')?.click();
      const cbCenter = document.getElementById('optCenterDesert');
      const cbCap = document.getElementById('optCapVertexPips');
      const cbPort = document.getElementById('optNoMatchingPort');
      const prevBoard = appState.currentBoard;
      if (cbCenter) {
        cbCenter.checked = true;
        cbCenter.dispatchEvent(new Event('change', { bubbles: true }));
      }
      for (let i = 0; i < 80 && appState.currentBoard === prevBoard; i++) {
        await new Promise(r => setTimeout(r, 50));
      }
      const centerIsDesert = Boolean(appState.currentBoard && appState.currentBoard.hexes.some(h => h.q === 0 && h.r === 2 && appState.currentBoard.resourceAssignment[h.id] === 'desert'));
      const afterEnableBoard = appState.currentBoard;
      if (cbCenter) {
        cbCenter.checked = false;
        cbCenter.dispatchEvent(new Event('change', { bubbles: true }));
      }
      for (let i = 0; i < 80 && appState.currentBoard === afterEnableBoard; i++) {
        await new Promise(r => setTimeout(r, 50));
      }
      return { darkOn, darkOff, hasDarkBg: Boolean(darkBg), hasHouseToggles: Boolean(cbCenter && cbCap && cbPort), centerIsDesert };
    })()`);
    assert.strictEqual(v65Check.darkOn && v65Check.darkOff && v65Check.hasDarkBg, true, 'El botón 🌙 Oscuro debe alternar body.dark-theme correctamente');
    assert.strictEqual(v65Check.hasHouseToggles, true, 'Deben existir los 3 interruptores de reglas caseras en Restricciones avanzadas');
    assert.strictEqual(v65Check.centerIsDesert, true, 'Activar Desierto al centro en Catán Básico debe fijar el desierto en el centro (0,2)');

    // Verificar V6.6 en navegador real: Temporizador por turno en 🎲 Mesa (presets, +30s, iniciar/pausar, siguiente turno y 320px)
    const v66Check = await cdp.eval(`(() => {
      document.getElementById('btnTabletopTools')?.click();
      document.querySelector('#tabletopTabs button[data-tt-tab="timer"]')?.click();
      const clockInit = document.getElementById('ttTimerReadout')?.textContent || '';
      document.querySelector('#ttTimerPresetSeg button[data-tt-preset="60"]')?.click();
      const clock60 = document.getElementById('ttTimerReadout')?.textContent || '';
      document.getElementById('btnTtTimerExtend')?.click();
      const clock90 = document.getElementById('ttTimerReadout')?.textContent || '';
      document.getElementById('btnTtTimerToggle')?.click();
      const runningLabel = document.getElementById('btnTtTimerToggle')?.textContent || '';
      const playerBefore = document.querySelector('#tabletopModalBody .tt-timer-player-now strong')?.textContent || '';
      document.getElementById('btnTtTimerNext')?.click();
      const playerAfter = document.querySelector('#tabletopModalBody .tt-timer-player-now strong')?.textContent || '';
      document.getElementById('btnTtTimerReset')?.click();
      const clockReset = document.getElementById('ttTimerReadout')?.textContent || '';
      document.getElementById('btnCloseTabletopModal')?.click();
      // Verificar temporizador sincronizado dentro de Registrar Partida
      document.querySelector('#topTabs button[data-tab="stats"]')?.click();
      document.querySelector('#statsSubnav button[data-sub="newgame"]')?.click();
      const ngTimerDetails = document.getElementById('ngTimerDetails');
      if (ngTimerDetails) ngTimerDetails.open = true;
      const ngClockInit = document.getElementById('ngTimerReadout')?.textContent || '';
      document.getElementById('btnNgTimerExtend')?.click();
      const ngClockExt = document.getElementById('ngTimerReadout')?.textContent || '';
      document.getElementById('btnNgTimerReset')?.click();
      // Verificar flechas táctiles (▲ / ▼) en Meta PV y tabla de captura
      const vpBefore = document.getElementById('ngTargetVp')?.value || '';
      document.querySelector('#ngTargetVp')?.closest('.num-stepper')?.querySelector('button[data-step-delta="1"]')?.click();
      const vpAfterInc = document.getElementById('ngTargetVp')?.value || '';
      document.querySelector('#ngTargetVp')?.closest('.num-stepper')?.querySelector('button[data-step-delta="-1"]')?.click();
      const vpAfterDec = document.getElementById('ngTargetVp')?.value || '';
      const firstPickerCb = document.querySelector('#ngPlayerPicker input[type="checkbox"]');
      if (firstPickerCb && !firstPickerCb.checked) firstPickerCb.click();
      const cityInput = document.querySelector('#ngStatsTable .ng-cities');
      const settInput = document.querySelector('#ngStatsTable .ng-settlements');
      const settBeforeCity = settInput ? settInput.value : '';
      cityInput?.closest('.num-stepper')?.querySelector('button[data-step-delta="1"]')?.click();
      const cityAfterInc = cityInput ? cityInput.value : '';
      const settAfterCity = settInput ? settInput.value : '';
      document.querySelector('#topTabs button[data-tab="mapgen"]')?.click();
      return { clockInit, clock60, clock90, runningLabel, playerBefore, playerAfter, clockReset, ngClockInit, ngClockExt, vpBefore, vpAfterInc, vpAfterDec, settBeforeCity, cityAfterInc, settAfterCity };
    })()`);
    assert.strictEqual(v66Check.clock60, '01:00', 'El preset de 60 s debe mostrar 01:00');
    assert.strictEqual(v66Check.clock90, '01:30', '+30 s sobre 01:00 debe mostrar 01:30');
    assert.ok(v66Check.runningLabel.includes('Pausar') || v66Check.runningLabel.includes('Pause'), 'Al iniciar debe cambiar el botón a Pausar');
    assert.ok(v66Check.playerBefore && v66Check.playerAfter && v66Check.playerBefore !== v66Check.playerAfter, 'Siguiente turno debe rotar al siguiente jugador del orden de turno');
    assert.strictEqual(v66Check.clockReset, '01:00', 'Reiniciar debe restaurar la duración configurada (01:00)');
    assert.strictEqual(v66Check.ngClockInit, '01:00', 'El temporizador en Registrar Partida debe heredar 01:00 sincronizado desde 🎲 Mesa');
    assert.strictEqual(v66Check.ngClockExt, '01:30', '+30 s desde Registrar Partida debe actualizar a 01:30');
    assert.strictEqual(Number(v66Check.vpAfterInc), Number(v66Check.vpBefore) + 1, 'Botón táctil ▲ en Meta PV debe incrementar en 1');
    assert.strictEqual(v66Check.vpAfterDec, v66Check.vpBefore, 'Botón táctil ▼ en Meta PV debe decrementar de vuelta');
    assert.strictEqual(v66Check.cityAfterInc, '1', 'Botón táctil ▲ en Ciudades debe subir a 1');
    assert.strictEqual(Number(v66Check.settAfterCity), Math.max(0, Number(v66Check.settBeforeCity) - 1), 'Subir Ciudad con botón táctil ▲ debe auto-descontar 1 Poblado');

    // === 7.5. V7.2: Modo Foco del tablero, atajos en Mesa, Perfil de Jugador y Tarjetas en móvil ===
    const focusOn = await cdp.eval(`(() => {
      document.getElementById('btnBoardFullscreen')?.click();
      return document.body.classList.contains('board-focus-mode');
    })()`);
    assert.strictEqual(focusOn, true, 'Botón ⛶ Foco debe activar body.board-focus-mode');
    await cdp.pressKey('Escape', { code: 'Escape' });
    const focusOff = await cdp.eval(`!document.body.classList.contains('board-focus-mode')`);
    assert.strictEqual(focusOff, true, 'Escape debe salir de body.board-focus-mode');

    // Atajos Space y N dentro de 🎲 Mesa (Temporizador)
    await cdp.eval(`(() => {
      document.getElementById('btnTabletopTools')?.click();
      document.querySelector('#tabletopTabs button[data-tt-tab="timer"]')?.click();
      document.getElementById('btnTtTimerReset')?.click();
    })()`);
    await cdp.pressKey(' ', { code: 'Space' });
    const ttSpaceRunning = await cdp.eval(`document.getElementById('btnTtTimerToggle')?.textContent || ''`);
    assert.ok(ttSpaceRunning.includes('Pausar') || ttSpaceRunning.includes('Pause'), 'Space en pestaña Temporizador de Mesa debe iniciar el reloj');
    await cdp.pressKey('n', { code: 'KeyN' });
    const ttAfterN = await cdp.eval(`document.querySelector('.tt-timer-turn-badge')?.textContent || ''`);
    assert.ok(ttAfterN.length > 0, 'Tecla N en Temporizador de Mesa debe avanzar al siguiente turno');
    await cdp.pressKey('Escape', { code: 'Escape' });

    // Perfil individual de jugador desde Estadísticas
    await cdp.eval(`(() => {
      document.querySelector('#topTabs button[data-tab="stats"]')?.click();
      document.querySelector('#statsSubnav button[data-sub="stats"]')?.click();
    })()`);
    await waitFor(cdp, `document.querySelectorAll('#sub-stats button.stats-player-link').length > 0`);
    const profileCheck = await cdp.eval(`(() => {
      document.querySelector('#sub-stats button.stats-player-link')?.click();
      const overlay = document.getElementById('playerProfileModalOverlay');
      const title = document.getElementById('playerProfileTitle')?.textContent || '';
      const kpis = document.querySelectorAll('#playerProfileBody .profile-kpi').length;
      return { open: Boolean(overlay && overlay.style.display === 'flex'), title, kpis };
    })()`);
    assert.strictEqual(profileCheck.open, true, 'Clic en el nombre del jugador en Estadísticas debe abrir el modal de perfil');
    assert.strictEqual(profileCheck.kpis, 6, 'El perfil de jugador debe mostrar los 6 indicadores KPI');
    await cdp.pressKey('Escape', { code: 'Escape' });
    const profileClosed = await cdp.eval(`document.getElementById('playerProfileModalOverlay')?.style.display === 'none'`);
    assert.strictEqual(profileClosed, true, 'Escape debe cerrar el modal de perfil de jugador');

    // Verificar 0 desbordamiento horizontal a 320×568 (Estadísticas + Registrar Partida en Tarjetas)
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 320,
      height: 568,
      deviceScaleFactor: 2,
      mobile: true
    });
    await cdp.eval(`(() => {
      document.querySelector('#topTabs button[data-tab="stats"]')?.click();
      document.querySelector('#statsSubnav button[data-sub="stats"]')?.click();
    })()`);
    await new Promise(r => setTimeout(r, 150));
    const overflow320 = await cdp.eval(`({
      diff: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      scrollW: document.documentElement.scrollWidth
    })`);
    assert.ok(overflow320.diff <= 2 && overflow320.scrollW <= 322, `Desbordamiento horizontal real en 320px (Estadísticas): scrollW=${overflow320.scrollW}, diff=${overflow320.diff}px`);

    const profile320Check = await cdp.eval(`(() => {
      document.querySelector('#sub-stats button.stats-player-link')?.click();
      const card = document.querySelector('#playerProfileModalOverlay .dialog-card');
      const rect = card ? card.getBoundingClientRect() : null;
      document.getElementById('btnClosePlayerProfileModal')?.click();
      return { fits: Boolean(rect && rect.width <= 320 && rect.right <= 322), width: rect ? Math.round(rect.width) : 0 };
    })()`);
    assert.strictEqual(profile320Check.fits, true, `El modal de perfil debe caber en 320px (ancho medido: ${profile320Check.width}px)`);

    const cardsMobileCheck = await cdp.eval(`(() => {
      document.querySelector('#statsSubnav button[data-sub="newgame"]')?.click();
      const firstCb = document.querySelector('#ngPlayerPicker input[type="checkbox"]');
      if (firstCb && !firstCb.checked) firstCb.click();
      const cardCount = document.querySelectorAll('#ngStatsTable .ng-player-card').length;
      const overflowNg = document.documentElement.scrollWidth - document.documentElement.clientWidth;
      const swDraftMatches = Boolean(document.querySelector('#sub-newgame #ngStatsTable [data-player-row]'));
      return { cardCount, overflowNg, swDraftMatches };
    })()`);
    assert.ok(cardsMobileCheck.cardCount >= 1, 'En móvil 320px Registrar Partida debe activar automáticamente la vista de Tarjetas');
    assert.ok(cardsMobileCheck.overflowNg <= 2, `Desbordamiento horizontal en 320px (Tarjetas Registrar Partida): ${cardsMobileCheck.overflowNg}px`);
    assert.strictEqual(cardsMobileCheck.swDraftMatches, true, 'El selector de protección de borrador SW debe detectar también la vista Tarjetas');

    // V7.4: Notas/etiquetas rápidas en Registrar Partida + botones CSV en Historial/Estadísticas + controles de encuadre de avatar
    const v74Check = await cdp.eval(`(() => {
      const noteDet = document.getElementById('ngNoteDetails');
      const tagBtn = document.querySelector('#ngTagsPicker button[data-match-tag="close_finish"]');
      const noteTa = document.getElementById('ngMatchNote');
      if (noteDet) noteDet.open = true;
      tagBtn?.click();
      if (noteTa) {
        noteTa.value = 'Partida muy cerrada';
        noteTa.dispatchEvent(new Event('input', { bubbles: true }));
      }
      const tagActive = Boolean(tagBtn?.classList.contains('active'));
      const noteMeta = document.getElementById('ngNoteSummaryMeta')?.textContent || '';
      document.querySelector('#statsSubnav button[data-sub="history"]')?.click();
      const hasHistCsv = Boolean(document.getElementById('btnExportHistoryCsv'));
      document.querySelector('#statsSubnav button[data-sub="stats"]')?.click();
      const hasStatsCsv = Boolean(document.getElementById('btnExportStatsCsv'));
      document.querySelector('#statsSubnav button[data-sub="players"]')?.click();
      const hasCropControls = Boolean(document.getElementById('playerAvatarCropControls') && document.getElementById('avatarCropZoom'));
      return { tagActive, noteMeta, hasHistCsv, hasStatsCsv, hasCropControls };
    })()`);
    assert.strictEqual(v74Check.tagActive, true, 'Los chips de etiqueta rápida deben activarse al tocar');
    assert.ok(v74Check.noteMeta.length > 0, 'El resumen de notas debe reflejar etiquetas/texto activos');
    assert.strictEqual(v74Check.hasHistCsv, true, 'Historial debe mostrar botón de exportación CSV');
    assert.strictEqual(v74Check.hasStatsCsv, true, 'Estadísticas debe mostrar botón de exportación CSV');
    assert.strictEqual(v74Check.hasCropControls, true, 'Jugadores debe incluir controles de encuadre/zoom de foto');

    // V7.5.2: Reajustar foto guardada desde el editor interactivo (visor canvas + rotación + zoom + persistencia)
    const avatarAdjustCheck = await cdp.eval(`(async () => {
      const ana = appState.players.find(p => p.name === 'Ana E2E');
      if (!ana) return { ok: false, reason: 'no-ana' };
      const c = document.createElement('canvas');
      c.width = 40; c.height = 20;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#C83E2B'; ctx.fillRect(0, 0, 20, 20);
      ctx.fillStyle = '#1E4E79'; ctx.fillRect(20, 0, 20, 20);
      const origUrl = c.toDataURL('image/png');
      await savePlayerAvatar(ana.id, origUrl);
      appState.editingPlayerId = ana.id;
      renderPlayersView();
      const btnAdj = document.getElementById('btnAdjustPlayerAvatar');
      const adjustVisible = Boolean(btnAdj && btnAdj.style.display !== 'none');
      btnAdj?.click();
      for (let i = 0; i < 40; i++) {
        if (document.getElementById('playerAvatarCropControls')?.style.display === 'flex') break;
        await new Promise(r => setTimeout(r, 25));
      }
      const hasStage = Boolean(document.getElementById('avatarCropStage') && document.getElementById('avatarCropCanvas'));
      const btnRotL = document.getElementById('btnAvatarRotateLeft');
      const btnRotR = document.getElementById('btnAvatarRotateRight');
      const beforeSavePreview = document.querySelector('#playerAvatarPreview img')?.getAttribute('src') || '';
      btnRotR?.click();
      const zoomEl = document.getElementById('avatarCropZoom');
      if (zoomEl) {
        zoomEl.value = '2';
        zoomEl.dispatchEvent(new Event('input', { bubbles: true }));
      }
      // Simular arrastre fino de 1-2 px por evento hasta el tope superior/inferior sin quedar atascado
      const stageEl = document.getElementById('avatarCropStage');
      const yEl = document.getElementById('avatarCropY');
      let panReachedBottom = false;
      let panReachedTop = false;
      if (stageEl && yEl) {
        const r = stageEl.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        stageEl.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 1, pointerType: 'mouse', button: 0, clientX: cx, clientY: cy, bubbles: true }));
        for (let step = 1; step <= 210; step++) {
          stageEl.dispatchEvent(new PointerEvent('pointermove', { pointerId: 1, pointerType: 'mouse', button: 0, clientX: cx, clientY: cy - step * 1.5, bubbles: true }));
        }
        stageEl.dispatchEvent(new PointerEvent('pointerup', { pointerId: 1, pointerType: 'mouse', button: 0, clientX: cx, clientY: cy - 315, bubbles: true }));
        panReachedBottom = parseFloat(yEl.value) >= 0.99;
        stageEl.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 2, pointerType: 'mouse', button: 0, clientX: cx, clientY: cy, bubbles: true }));
        for (let step = 1; step <= 410; step++) {
          stageEl.dispatchEvent(new PointerEvent('pointermove', { pointerId: 2, pointerType: 'mouse', button: 0, clientX: cx, clientY: cy + step * 1.5, bubbles: true }));
        }
        stageEl.dispatchEvent(new PointerEvent('pointerup', { pointerId: 2, pointerType: 'mouse', button: 0, clientX: cx, clientY: cy + 615, bubbles: true }));
        panReachedTop = parseFloat(yEl.value) <= -0.99;
      }
      const afterEditPreview = document.querySelector('#playerAvatarPreview img')?.getAttribute('src') || '';
      const zoomReadout = document.getElementById('avatarCropZoomVal')?.textContent || '';
      document.getElementById('btnAddPlayer')?.click();
      for (let i = 0; i < 40 && appState.editingPlayerId !== null; i++) {
        await new Promise(r => setTimeout(r, 25));
      }
      const persistedUrl = getPlayerAvatar(ana.id);
      const inLocalStorage = localStorage.getItem('catan_player_avatars_local') !== null;
      return {
        ok: true,
        adjustVisible,
        hasStage,
        hasRotateBtns: Boolean(btnRotL && btnRotR),
        previewChanged: Boolean(afterEditPreview && afterEditPreview !== beforeSavePreview),
        zoomReadout,
        panReachedBottom,
        panReachedTop,
        persistedUpdated: persistedUrl === afterEditPreview && persistedUrl !== origUrl,
        inLocalStorage
      };
    })()`);
    assert.strictEqual(avatarAdjustCheck.ok, true, 'Debe existir Ana E2E para probar reajuste de avatar');
    assert.strictEqual(avatarAdjustCheck.adjustVisible, true, 'Debe mostrarse el botón Ajustar foto al editar un jugador con avatar');
    assert.strictEqual(avatarAdjustCheck.hasStage, true, 'El visor interactivo #avatarCropStage y su canvas deben existir');
    assert.strictEqual(avatarAdjustCheck.hasRotateBtns, true, 'Deben mostrarse los botones de rotación 90°');
    assert.strictEqual(avatarAdjustCheck.previewChanged, true, 'Rotar y hacer zoom debe regenerar el avatar en vivo');
    assert.strictEqual(avatarAdjustCheck.zoomReadout, '200%', 'El indicador de zoom debe mostrar 200%');
    assert.strictEqual(avatarAdjustCheck.panReachedBottom, true, 'Arrastre suave de 1.5 px/evento debe alcanzar el tope inferior (panY = 1)');
    assert.strictEqual(avatarAdjustCheck.panReachedTop, true, 'Arrastre suave de 1.5 px/evento debe alcanzar el tope superior (panY = -1)');
    assert.strictEqual(avatarAdjustCheck.persistedUpdated, true, 'Guardar jugador debe persistir el avatar reajustado en IndexedDB');
    assert.strictEqual(avatarAdjustCheck.inLocalStorage, false, 'El avatar reajustado nunca debe escribirse en localStorage');

    // P0 #4: Verificar que vendor/firebase-sdk.js carga localmente como ESM válido en el navegador
    const fbLocalCheck = await cdp.eval(`(async () => {
      try {
        const mod = await import('./vendor/firebase-sdk.js');
        return {
          ok: true,
          hasInit: typeof mod.initializeApp === 'function',
          hasAuth: typeof mod.getAuth === 'function',
          hasFs: typeof mod.getFirestore === 'function',
          hasBatch: typeof mod.writeBatch === 'function'
        };
      } catch (e) {
        return { ok: false, error: e && e.message ? e.message : String(e) };
      }
    })()`);
    assert.strictEqual(fbLocalCheck.ok, true, `vendor/firebase-sdk.js debe cargar como ESM local sin CDN: ${fbLocalCheck.error || ''}`);
    assert.strictEqual(fbLocalCheck.hasInit && fbLocalCheck.hasAuth && fbLocalCheck.hasFs && fbLocalCheck.hasBatch, true, 'vendor/firebase-sdk.js debe exportar app/auth/firestore');

    // Verificar ciclo offline real con Service Worker activo (V7.1 + privacy.html offline V7.3.1)
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', {
      offline: true,
      latency: 0,
      downloadThroughput: 0,
      uploadThroughput: 0
    });
    const offlineCheck = await cdp.eval(`(async () => {
      document.querySelector('#topTabs button[data-tab="mapgen"]')?.click();
      const prevSeed = document.getElementById('seedInput')?.value || '';
      document.getElementById('btnGenerate')?.click();
      let nextSeed = document.getElementById('seedInput')?.value || '';
      for (let i = 0; i < 80 && (!nextSeed || nextSeed === prevSeed); i++) {
        await new Promise(r => setTimeout(r, 50));
        nextSeed = document.getElementById('seedInput')?.value || '';
      }
      let swCachedOk = false;
      let privacyOfflineOk = false;
      try {
        const res = await fetch('./index.html');
        swCachedOk = Boolean(res && res.ok);
        const privRes = await fetch('./privacy.html');
        const privTxt = privRes && privRes.ok ? await privRes.text() : '';
        privacyOfflineOk = privTxt.includes('Política de Privacidad');
      } catch (_) {
        swCachedOk = false;
      }
      return { generatedOffline: Boolean(nextSeed && nextSeed !== prevSeed), swCachedOk, privacyOfflineOk };
    })()`);
    await cdp.send('Network.emulateNetworkConditions', {
      offline: false,
      latency: 0,
      downloadThroughput: -1,
      uploadThroughput: -1
    });
    assert.strictEqual(offlineCheck.generatedOffline, true, 'La generación de tableros debe seguir funcionando 100% offline');
    assert.strictEqual(offlineCheck.swCachedOk, true, 'El Service Worker debe servir ./index.html desde caché cuando no hay conexión');
    assert.strictEqual(offlineCheck.privacyOfflineOk, true, 'El Service Worker debe servir ./privacy.html desde caché offline (no el shell de la app)');

    assert.deepStrictEqual(errors, [], `Se detectaron errores en navegador real:\n${errors.join('\n')}`);
    console.log(`✅ E2E navegador real (${path.basename(browserBin)}): escritorio 1440×900 + móvil 390×844 + 320×568, V7.1, PWA/SW offline real, IndexedDB, i18n (ES/EN), teclado SVG, leyenda/tiradas, temporizador, controles táctiles y capas perezosas verificados (0 errores).`);
  } finally {
    try { await cdp?.send('Browser.close'); } catch (_) {}
    cdp?.close();
    if (proc && !proc.killed) {
      try { proc.kill(); } catch (_) {}
    }
    server.closeAllConnections?.();
    server.close();
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {}
  }
  process.exit(0);
}

main().catch(err => {
  console.error('❌ Falló E2E en navegador real:', err);
  process.exit(1);
});
