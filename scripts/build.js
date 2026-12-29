#!/usr/bin/env node
/**
 * Bundler sin dependencias para Generador CATAN.
 * Compila los módulos ES de `src/` en `main_monolith_v6.js` para mantener
 * ejecución 100% offline (doble clic por file:// sin servidor) y compatibilidad
 * con `index.html` y los scripts de pruebas.
 *
 * Uso:
 *   node scripts/build.js               -> compila main_monolith_v6.js
 *   node scripts/build.js --check       -> verifica que el bundle esté sincronizado con src/
 *   node scripts/build.js --standalone  -> además genera dist/Generador_CATAN_Movil_TodoEnUno.html
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const vm = require('vm');
const esbuild = require('esbuild');

const ROOT = path.resolve(__dirname, '..');
const INDEX_FILE = path.join(ROOT, 'index.html');
const HTML_FILE = INDEX_FILE;
const STYLES_DIR = path.join(ROOT, 'styles');
const STYLES_OUT_FILE = path.join(ROOT, 'styles.css');
const SW_FILE = path.join(ROOT, 'sw.js');
const OUT_FILE = path.join(ROOT, 'main_monolith_v6.js');
const WORKER_OUT_FILE = path.join(ROOT, 'solver.worker.js');
const FIREBASE_ENTRY_FILE = path.join(ROOT, 'scripts', 'firebase-sdk-entry.js');
const FIREBASE_OUT_FILE = path.join(ROOT, 'vendor', 'firebase-sdk.js');
const DIST_DIR = path.join(ROOT, 'dist');
const WWW_DIR = path.join(ROOT, 'www');
const STANDALONE_FILE = path.join(DIST_DIR, 'Generador_CATAN_Movil_TodoEnUno.html');

const MODULE_ORDER = [
  'src/config/constants.js',
  'src/state/appState.js',
  'src/i18n/i18n.js',
  'src/engine/geometry.js',
  'src/templates/base.js',
  'src/templates/seafarers.js',
  'src/templates/traders_barbarians.js',
  'src/templates/explorers_pirates.js',
  'src/templates/seafarers_tb.js',
  'src/templates/normalize.js',
  'src/templates/index.js',
  'src/engine/ports.js',
  'src/engine/fisheries.js',
  'src/engine/solver.js',
  'src/renderer/svg.js',
  'src/storage/nativeBridge.js',
  'src/storage/persistence.js',
  'src/storage/avatars.js',
  'src/storage/backup.js',
  'src/storage/firebaseClient.js',
  'src/storage/cloudSync.js',
  'src/ui/boardEditor.js',
  'src/ui/qr.js',
  'src/ui/tabletop.js',
  'src/ui/mapgen.js',
  'src/ui/statsPlayers.js',
  'src/ui/statsNewGame.js',
  'src/ui/statsHistory.js',
  'src/ui/statsMetrics.js',
  'src/ui/stats.js',
  'src/ui/cloudUi.js',
  'src/main.js'
];

// Subconjunto puro (sin DOM ni estado UI) para ejecutar generateBoard() en Web Worker
const WORKER_MODULE_ORDER = [
  'src/config/constants.js',
  'src/engine/geometry.js',
  'src/templates/base.js',
  'src/templates/seafarers.js',
  'src/templates/traders_barbarians.js',
  'src/templates/explorers_pirates.js',
  'src/templates/seafarers_tb.js',
  'src/templates/normalize.js',
  'src/templates/index.js',
  'src/engine/ports.js',
  'src/engine/fisheries.js',
  'src/engine/solver.js'
];

function stripModuleSyntax(src) {
  // 1. Eliminar declaraciones import (una línea o multilínea)
  let out = src.replace(/^import\s+[\s\S]*?from\s+['"][^'"]+['"];\r?\n?/gm, '');
  // 2. Eliminar `export { ... };` si existiera
  out = out.replace(/^export\s+\{[\s\S]*?\};\r?\n?/gm, '');
  // 3. Quitar prefijo `export ` de declaraciones top-level
  out = out.replace(/^export\s+(?=(?:const|let|var|function|async\s+function|class)\b)/gm, '');
  // 4. Recortar saltos en blanco sobrantes al inicio/fin
  return out.replace(/^\n+/, '').replace(/\n+$/, '');
}

function indentBlock(text, spaces = '    ') {
  return text
    .split('\n')
    .map(line => (line.length ? spaces + line : ''))
    .join('\n');
}

function verifyNoOrphanModules() {
  const listed = new Set(MODULE_ORDER.map(rel => rel.replace(/\\/g, '/')));
  const found = [];
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.isFile() && entry.name.endsWith('.js')) {
        found.push(path.relative(ROOT, full).replace(/\\/g, '/'));
      }
    }
  }
  walk(path.join(ROOT, 'src'));
  const orphans = found.filter(rel => !listed.has(rel));
  if (orphans.length > 0) {
    throw new Error(`Módulos en src/ no listados en MODULE_ORDER: ${orphans.join(', ')}`);
  }
}

function buildBundle() {
  verifyNoOrphanModules();
  const sections = [
    '    // ============================================================',
    '    // ARCHIVO AUTOGENERADO POR scripts/build.js — NO EDITAR DIRECTAMENTE',
    '    // Edita los módulos en src/ y ejecuta: node scripts/build.js',
    '    // ============================================================'
  ];

  for (const rel of MODULE_ORDER) {
    const abs = path.join(ROOT, rel);
    if (!fs.existsSync(abs)) {
      throw new Error(`Módulo faltante: ${rel}`);
    }
    const raw = fs.readFileSync(abs, 'utf8').replace(/\r\n/g, '\n');
    const stripped = stripModuleSyntax(raw);
    sections.push('');
    sections.push(`    // >>> MODULE: ${rel}`);
    sections.push(indentBlock(stripped, '    '));
  }

  return sections.join('\n') + '\n';
}

function buildWorkerBundle() {
  const sections = [
    '// ============================================================',
    '// ARCHIVO AUTOGENERADO POR scripts/build.js — NO EDITAR DIRECTAMENTE',
    '// Web Worker puro del solver determinista (SettlerLab)',
    '// ============================================================',
    "'use strict';"
  ];
  for (const rel of WORKER_MODULE_ORDER) {
    const abs = path.join(ROOT, rel);
    if (!fs.existsSync(abs)) {
      throw new Error(`Módulo de worker faltante: ${rel}`);
    }
    const raw = fs.readFileSync(abs, 'utf8').replace(/\r\n/g, '\n');
    sections.push('');
    sections.push(`// >>> MODULE: ${rel}`);
    sections.push(stripModuleSyntax(raw));
  }
  sections.push('');
  sections.push(
    "self.onmessage = function (event) {\n" +
    "  const data = event && event.data ? event.data : {};\n" +
    "  const { reqId, templateId, opts, seedStr } = data;\n" +
    "  try {\n" +
    "    const board = generateBoard(templateId, opts, seedStr);\n" +
    "    self.postMessage({ reqId, board });\n" +
    "  } catch (err) {\n" +
    "    self.postMessage({ reqId, error: err && err.message ? String(err.message) : 'Solver error' });\n" +
    "  }\n" +
    "};"
  );
  const rawWorker = sections.join('\n') + '\n';
  const minResult = esbuild.transformSync(rawWorker, {
    minify: true,
    target: 'es2020',
    loader: 'js'
  });
  const out = minResult.code;
  try {
    new vm.Script(out, { filename: 'solver.worker.js' });
  } catch (err) {
    throw new Error(`Error de sintaxis o colisión en solver.worker.js: ${err.message}`);
  }
  return { code: out, rawBytes: Buffer.byteLength(rawWorker, 'utf8') };
}

function buildFirebaseSdkBundle() {
  if (!fs.existsSync(FIREBASE_ENTRY_FILE)) {
    throw new Error(`Falta entry point de Firebase SDK: ${FIREBASE_ENTRY_FILE}`);
  }
  const result = esbuild.buildSync({
    entryPoints: [FIREBASE_ENTRY_FILE],
    bundle: true,
    format: 'esm',
    platform: 'browser',
    target: ['es2020'],
    mainFields: ['browser', 'module', 'main'],
    conditions: ['browser', 'import', 'module', 'default'],
    minify: true,
    treeShaking: true,
    legalComments: 'none',
    write: false
  });
  if (!result.outputFiles || !result.outputFiles.length) {
    throw new Error('esbuild no produjo salida para vendor/firebase-sdk.js');
  }
  return result.outputFiles[0].text;
}

function verifyAnchors(bundle) {
  const required = [
    ['BOARD_TEMPLATES', /\n    const BOARD_TEMPLATES =/],
    ['generateBoard', /\n    function generateBoard\(/],
    ['init IIFE', /\n    \(async function init\(\) \{/],
    ['getAvailableExpansions (columns.test.js)', /function getAvailableExpansions\(boardId\) \{[\s\S]*?\n      \}/],
    ['COLUMNS (columns.test.js)', /const COLUMNS = \[[\s\S]*?\n        \];/]
  ];
  for (const [label, regex] of required) {
    if (!regex.test(bundle)) {
      throw new Error(`Verificación de ancla fallida en el bundle: ${label}`);
    }
  }
  try {
    new vm.Script(bundle, { filename: 'main_monolith_v6.js' });
  } catch (err) {
    throw new Error(`Error de sintaxis o colisión top-level en el bundle: ${err.message}`);
  }
}

function buildStylesBundle() {
  if (!fs.existsSync(STYLES_DIR)) {
    throw new Error(`Falta directorio de estilos: ${STYLES_DIR}`);
  }
  const files = fs.readdirSync(STYLES_DIR)
    .filter(f => f.endsWith('.css'))
    .sort((a, b) => a.localeCompare(b));
  if (!files.length) {
    throw new Error('No se encontraron archivos .css en styles/');
  }
  const sections = [
    '/* ============================================================',
    '   ARCHIVO AUTOGENERADO POR scripts/build.js — NO EDITAR DIRECTAMENTE',
    '   Edita los archivos en styles/ y ejecuta: node scripts/build.js',
    '   ============================================================ */'
  ];
  for (const name of files) {
    const css = fs.readFileSync(path.join(STYLES_DIR, name), 'utf8').replace(/\r\n/g, '\n').replace(/^\n+/, '').replace(/\n+$/, '');
    sections.push(`\n/* >>> STYLE: styles/${name} */`);
    sections.push(css);
  }
  return { code: sections.join('\n') + '\n', count: files.length };
}

const bundle = buildBundle();
verifyAnchors(bundle);
const workerBuilt = buildWorkerBundle();
const workerBundle = workerBuilt.code;
const firebaseSdkBundle = buildFirebaseSdkBundle();
const stylesBuilt = buildStylesBundle();
const stylesBundle = stylesBuilt.code;

const htmlSource = fs.readFileSync(HTML_FILE, 'utf8').replace(/\r\n/g, '\n');
const genVerMatch = bundle.match(/const GENERATOR_VERSION = '(\d+)';/);
if (!genVerMatch) {
  throw new Error('No se encontró `const GENERATOR_VERSION = ...;` en el bundle.');
}
const genVer = genVerMatch[1];

const PRECACHE_URLS = [
  './',
  './index.html',
  './styles.css',
  './main_monolith_v6.js',
  './solver.worker.js',
  './vendor/firebase-sdk.js',
  './manifest.json',
  './privacy.html',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
  './fonts/fraunces-latin.woff2',
  './fonts/fraunces-latin-ext.woff2',
  './fonts/inter-latin.woff2',
  './fonts/inter-latin-ext.woff2'
];
const GENERATED_PRECACHE = new Set(['./', './index.html', './styles.css', './main_monolith_v6.js', './solver.worker.js', './vendor/firebase-sdk.js']);
const hasher = crypto.createHash('sha256')
  .update(bundle).update('\n')
  .update(workerBundle).update('\n')
  .update(firebaseSdkBundle).update('\n')
  .update(stylesBundle).update('\n')
  .update(htmlSource);
for (const url of PRECACHE_URLS) {
  if (GENERATED_PRECACHE.has(url)) continue;
  const relAsset = url.replace(/^\.\//, '');
  const absAsset = path.join(ROOT, relAsset);
  if (!fs.existsSync(absAsset)) {
    throw new Error(`Asset faltante en PRECACHE_URLS: ${relAsset}`);
  }
  hasher.update('\n' + relAsset + '\n').update(fs.readFileSync(absAsset));
}
const buildHash = hasher.digest('hex').slice(0, 8);
const expectedCacheName = `catan-pwa-v6-${genVer}-${buildHash}`;

function computeUpdatedSw(swRaw) {
  const precacheBlock = `const PRECACHE_URLS = [\n${PRECACHE_URLS.map(u => `  '${u}'`).join(',\n')}\n];`;
  let out = swRaw.replace(/const CACHE_NAME = 'catan-pwa-[^']+';/, `const CACHE_NAME = '${expectedCacheName}';`);
  if (!/const PRECACHE_URLS = \[[\s\S]*?\];/.test(out)) {
    throw new Error('No se encontró `const PRECACHE_URLS = [...];` en sw.js');
  }
  out = out.replace(/const PRECACHE_URLS = \[[\s\S]*?\];/, precacheBlock);
  return out;
}

if (process.argv.includes('--check')) {
  const current = fs.existsSync(OUT_FILE) ? fs.readFileSync(OUT_FILE, 'utf8').replace(/\r\n/g, '\n') : '';
  if (current !== bundle) {
    console.error('❌ main_monolith_v6.js está desactualizado respecto a src/. Ejecuta: node scripts/build.js');
    process.exit(1);
  }
  const currentWorker = fs.existsSync(WORKER_OUT_FILE) ? fs.readFileSync(WORKER_OUT_FILE, 'utf8').replace(/\r\n/g, '\n') : '';
  if (currentWorker !== workerBundle) {
    console.error('❌ solver.worker.js está desactualizado respecto a src/. Ejecuta: node scripts/build.js');
    process.exit(1);
  }
  const currentFb = fs.existsSync(FIREBASE_OUT_FILE) ? fs.readFileSync(FIREBASE_OUT_FILE, 'utf8').replace(/\r\n/g, '\n') : '';
  if (currentFb !== firebaseSdkBundle.replace(/\r\n/g, '\n')) {
    console.error('❌ vendor/firebase-sdk.js está desactualizado. Ejecuta: node scripts/build.js');
    process.exit(1);
  }
  const currentStyles = fs.existsSync(STYLES_OUT_FILE) ? fs.readFileSync(STYLES_OUT_FILE, 'utf8').replace(/\r\n/g, '\n') : '';
  if (currentStyles !== stylesBundle) {
    console.error('❌ styles.css está desactualizado respecto a styles/. Ejecuta: node scripts/build.js');
    process.exit(1);
  }
  const idxHtml = fs.existsSync(INDEX_FILE) ? fs.readFileSync(INDEX_FILE, 'utf8').replace(/\r\n/g, '\n') : '';
  if (!idxHtml) {
    console.error('❌ Falta index.html en la raíz del proyecto.');
    process.exit(1);
  }
  if (fs.existsSync(SW_FILE)) {
    const swCurrent = fs.readFileSync(SW_FILE, 'utf8').replace(/\r\n/g, '\n');
    const swExpected = computeUpdatedSw(swCurrent);
    if (swCurrent !== swExpected) {
      console.error(`❌ sw.js está desactualizado (CACHE_NAME o PRECACHE_URLS; esperado: ${expectedCacheName}). Ejecuta: node scripts/build.js`);
      process.exit(1);
    }
  }
  console.log('✅ main_monolith_v6.js, solver.worker.js, vendor/firebase-sdk.js, styles.css, index.html y sw.js están sincronizados con los', MODULE_ORDER.length, 'módulos de src/ y', stylesBuilt.count, 'archivos de styles/.');
  process.exit(0);
}

fs.writeFileSync(OUT_FILE, bundle, 'utf8');
fs.writeFileSync(WORKER_OUT_FILE, workerBundle, 'utf8');
fs.writeFileSync(STYLES_OUT_FILE, stylesBundle, 'utf8');
fs.mkdirSync(path.dirname(FIREBASE_OUT_FILE), { recursive: true });
fs.writeFileSync(FIREBASE_OUT_FILE, firebaseSdkBundle, 'utf8');
if (fs.existsSync(SW_FILE)) {
  const swCurrent = fs.readFileSync(SW_FILE, 'utf8').replace(/\r\n/g, '\n');
  fs.writeFileSync(SW_FILE, computeUpdatedSw(swCurrent), 'utf8');
}
const lineCount = bundle.split('\n').length;
const sizeKb = (Buffer.byteLength(bundle, 'utf8') / 1024).toFixed(1);
const workerSizeKb = (Buffer.byteLength(workerBundle, 'utf8') / 1024).toFixed(1);
const workerRawKb = (workerBuilt.rawBytes / 1024).toFixed(1);
const fbSizeKb = (Buffer.byteLength(firebaseSdkBundle, 'utf8') / 1024).toFixed(1);
const stylesSizeKb = (Buffer.byteLength(stylesBundle, 'utf8') / 1024).toFixed(1);
console.log(`✅ Bundle generado: main_monolith_v6.js (${MODULE_ORDER.length} módulos, ${lineCount} líneas, ${sizeKb} KB) + styles.css (${stylesBuilt.count} archivos, ${stylesSizeKb} KB) + solver.worker.js (${WORKER_MODULE_ORDER.length} módulos, ${workerSizeKb} KB min / ${workerRawKb} KB raw) + vendor/firebase-sdk.js (${fbSizeKb} KB min) + sw.js (${expectedCacheName})`);

if (process.argv.includes('--standalone')) {
  let html = htmlSource;
  const stylesTag = '<link rel="stylesheet" href="./styles.css" />';
  if (html.includes(stylesTag)) {
    html = html.replace(stylesTag, () => '<style>\n' + stylesBundle + '</style>');
  }
  const scriptTag = '<script src="main_monolith_v6.js"></script>';
  if (!html.includes(scriptTag)) {
    throw new Error(`No se encontró la etiqueta ${scriptTag} en index.html`);
  }
  // Incrustar fuentes locales .woff2 como data URI para que el archivo móvil único funcione 100 % offline
  html = html.replace(/url\(['"]\.\/(fonts\/[^'"]+\.woff2)['"]\)/g, (match, relPath) => {
    const absFont = path.join(ROOT, relPath);
    if (!fs.existsSync(absFont)) return match;
    const b64 = fs.readFileSync(absFont).toString('base64');
    return `url('data:font/woff2;base64,${b64}')`;
  });
  // Neutralizar enlaces relativos rotos en la versión autónoma de un solo archivo
  const iconSvgPath = path.join(ROOT, 'icons', 'icon.svg');
  const iconDataUri = fs.existsSync(iconSvgPath)
    ? `data:image/svg+xml;base64,${fs.readFileSync(iconSvgPath).toString('base64')}`
    : '';
  html = html.replace(/^\s*<link[^>]+href=["']\.\/manifest\.json["'][^>]*>\r?\n?/gm, '');
  html = html.replace(/^\s*<link[^>]+href=["']\.\/icons\/(?:apple-touch-icon|icon-\d+)\.png["'][^>]*>\r?\n?/gm, '');
  if (iconDataUri) {
    html = html.replace(/href=["']\.\/icons\/icon\.svg["']/g, `href="${iconDataUri}"`);
  } else {
    html = html.replace(/^\s*<link[^>]+href=["']\.\/icons\/icon\.svg["'][^>]*>\r?\n?/gm, '');
  }
  html = html.replace(/<a\s+href=["']\.\/privacy\.html(?:#[^"']*)?["'][^>]*>([\s\S]*?)<\/a>/g, '$1');
  const safeJs = bundle.replace(/<\/script>/gi, '<\\/script>');
  const standaloneHtml = html.replace(scriptTag, () => '<script>\n' + safeJs + '\n</script>');
  fs.mkdirSync(DIST_DIR, { recursive: true });
  fs.writeFileSync(STANDALONE_FILE, standaloneHtml, 'utf8');
  const standaloneKb = (Buffer.byteLength(standaloneHtml, 'utf8') / 1024).toFixed(1);
  console.log(`✅ Versión móvil todo-en-uno generada (con fuentes incrustadas): dist/Generador_CATAN_Movil_TodoEnUno.html (${standaloneKb} KB)`);
}

if (process.argv.includes('--mobile')) {
  fs.rmSync(WWW_DIR, { recursive: true, force: true });
  fs.mkdirSync(WWW_DIR, { recursive: true });
  const copyAsset = (rel) => {
    const src = path.join(ROOT, rel);
    const dst = path.join(WWW_DIR, rel);
    if (!fs.existsSync(src)) return;
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.copyFileSync(src, dst);
  };
  for (const url of PRECACHE_URLS) {
    if (url === './') continue;
    copyAsset(url.replace(/^\.\//, ''));
  }
  copyAsset('sw.js');
  copyAsset('_headers');
  copyAsset('icons/og-preview.png');
  console.log(`✅ Carpeta Capacitor www/ sincronizada (${PRECACHE_URLS.length - 1} archivos + sw.js + _headers + og-preview.png listos para cap sync android / Cloudflare Pages).`);
}
