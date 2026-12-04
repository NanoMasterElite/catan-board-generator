#!/usr/bin/env node
/**
 * Bundler sin dependencias para Generador CATAN.
 * Compila los módulos ES de `src/` en `main_monolith_v5.1.js` para mantener
 * ejecución 100% offline (doble clic por file:// sin servidor) y compatibilidad
 * con `Generador CATAN V5.1.html` y los scripts de pruebas.
 *
 * Uso:
 *   node scripts/build.js           -> compila main_monolith_v5.1.js
 *   node scripts/build.js --check   -> verifica que el bundle esté sincronizado con src/
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const OUT_FILE = path.join(ROOT, 'main_monolith_v5.1.js');

const MODULE_ORDER = [
  'src/config/constants.js',
  'src/state/appState.js',
  'src/engine/geometry.js',
  'src/templates/base.js',
  'src/templates/seafarers.js',
  'src/templates/traders_barbarians.js',
  'src/templates/explorers_pirates.js',
  'src/templates/normalize.js',
  'src/templates/index.js',
  'src/engine/solver.js',
  'src/renderer/svg.js',
  'src/storage/persistence.js',
  'src/ui/mapgen.js',
  'src/ui/stats.js',
  'src/main.js'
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

function buildBundle() {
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

function verifyAnchors(bundle) {
  const required = [
    ['BOARD_TEMPLATES', /\n    const BOARD_TEMPLATES =/],
    ['generateBoard', /\n    function generateBoard\(/],
    ['init IIFE', /\n    \(async function init\(\) \{/],
    ['getAvailableExpansions (test_v5.js)', /function getAvailableExpansions\(boardId\) \{[\s\S]*?\n      \}/],
    ['COLUMNS (test_v5.js)', /const COLUMNS = \[[\s\S]*?\n        \];/]
  ];
  for (const [label, regex] of required) {
    if (!regex.test(bundle)) {
      throw new Error(`Verificación de ancla fallida en el bundle: ${label}`);
    }
  }
}

const bundle = buildBundle();
verifyAnchors(bundle);

if (process.argv.includes('--check')) {
  const current = fs.existsSync(OUT_FILE) ? fs.readFileSync(OUT_FILE, 'utf8').replace(/\r\n/g, '\n') : '';
  if (current !== bundle) {
    console.error('❌ main_monolith_v5.1.js está desactualizado respecto a src/. Ejecuta: node scripts/build.js');
    process.exit(1);
  }
  console.log('✅ main_monolith_v5.1.js está sincronizado con los', MODULE_ORDER.length, 'módulos de src/.');
  process.exit(0);
}

fs.writeFileSync(OUT_FILE, bundle, 'utf8');
const lineCount = bundle.split('\n').length;
const sizeKb = (Buffer.byteLength(bundle, 'utf8') / 1024).toFixed(1);
console.log(`✅ Bundle generado: main_monolith_v5.1.js (${MODULE_ORDER.length} módulos, ${lineCount} líneas, ${sizeKb} KB)`);
