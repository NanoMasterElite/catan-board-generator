#!/usr/bin/env node
/**
 * Servidor local ligero (0 dependencias) para abrir el Generador de Catán
 * en http://localhost:4173/index.html con soporte completo de PWA y Nube Firebase.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const PORT = parseInt(process.env.PORT, 10) || 4173;
const HOST = '127.0.0.1';
const URL = `http://localhost:${PORT}/index.html`;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2'
};

function openBrowser(targetUrl) {
  if (process.argv.includes('--no-open')) return;
  if (process.platform === 'win32') {
    spawn('cmd', ['/c', 'start', '', targetUrl], { detached: true, stdio: 'ignore' }).unref();
  } else if (process.platform === 'darwin') {
    spawn('open', [targetUrl], { detached: true, stdio: 'ignore' }).unref();
  } else {
    spawn('xdg-open', [targetUrl], { detached: true, stdio: 'ignore' }).unref();
  }
}

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  let rel;
  try {
    rel = decodeURIComponent(urlPath);
  } catch (_) {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('URL inválida');
    return;
  }
  if (rel === '/' || rel === '') rel = '/index.html';
  const normalizedParts = rel.replace(/\\/g, '/').split('/').filter(Boolean);
  if (normalizedParts.some(seg => seg.startsWith('.'))) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Acceso denegado');
    return;
  }
  const filePath = path.resolve(ROOT, '.' + path.sep + normalizedParts.join(path.sep));

  if (filePath !== ROOT && !filePath.startsWith(ROOT + path.sep)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Acceso denegado');
    return;
  }

  fs.stat(filePath, (err, st) => {
    if (err || !st.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('No encontrado');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': 'no-cache'
    });
    fs.createReadStream(filePath).pipe(res);
  });
});

server.on('error', (err) => {
  if (err && err.code === 'EADDRINUSE') {
    console.log(`✅ El servidor local ya está activo. Abriendo ${URL} ...`);
    openBrowser(URL);
    process.exit(0);
  }
  console.error('❌ Error iniciando servidor local:', err.message);
  process.exit(1);
});

server.listen(PORT, HOST, () => {
  console.log('============================================================');
  console.log('  Generador de Mapas de Catan — Servidor Local (con Nube)');
  console.log(`  URL: ${URL}`);
  console.log('  Cierra esta ventana cuando termines de usar la app.');
  console.log('============================================================');
  openBrowser(URL);
});
