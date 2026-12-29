// ============================================================
// GENERADOR DE CÓDIGO QR EN SVG (ISO/IEC 18004 · 0 DEPENDENCIAS)
// ============================================================
import { escapeHtml, showToast, handleModalFocusTrap, setBodyModalScrollLock } from '../storage/persistence.js';
import { t } from '../i18n/i18n.js';

// GF(256) con polinomio primitivo x^8 + x^4 + x^3 + x^2 + 1 (0x11D)
const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11D;
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
})();

function gfMul(a, b) {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGeneratorPoly(degree) {
  let poly = [1];
  for (let i = 0; i < degree; i++) {
    const next = new Array(poly.length + 1).fill(0);
    const factor = GF_EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], factor);
    }
    poly = next;
  }
  return poly;
}

function rsComputeEcc(data, ecLen) {
  const gen = rsGeneratorPoly(ecLen);
  const res = new Uint8Array(ecLen);
  for (let i = 0; i < data.length; i++) {
    const factor = data[i] ^ res[0];
    res.copyWithin(0, 1);
    res[ecLen - 1] = 0;
    if (factor !== 0) {
      for (let j = 0; j < ecLen; j++) {
        res[j] ^= gfMul(gen[j + 1], factor);
      }
    }
  }
  return res;
}

// Tabla ISO/IEC 18004 Nivel L (Versiones 1–10, hasta 271 bytes UTF-8)
const QR_LEVEL_L = [
  null,
  { v: 1,  size: 21, total: 26,  ec: 7,  blocks: [[1, 19]],           align: [] },
  { v: 2,  size: 25, total: 44,  ec: 10, blocks: [[1, 34]],           align: [6, 18] },
  { v: 3,  size: 29, total: 70,  ec: 15, blocks: [[1, 55]],           align: [6, 22] },
  { v: 4,  size: 33, total: 100, ec: 20, blocks: [[1, 80]],           align: [6, 26] },
  { v: 5,  size: 37, total: 134, ec: 26, blocks: [[1, 108]],          align: [6, 30] },
  { v: 6,  size: 41, total: 172, ec: 18, blocks: [[2, 68]],           align: [6, 34] },
  { v: 7,  size: 45, total: 196, ec: 20, blocks: [[2, 78]],           align: [6, 22, 38] },
  { v: 8,  size: 49, total: 242, ec: 24, blocks: [[2, 97]],           align: [6, 24, 42] },
  { v: 9,  size: 53, total: 292, ec: 30, blocks: [[2, 116]],          align: [6, 26, 46] },
  { v: 10, size: 57, total: 346, ec: 18, blocks: [[2, 68], [2, 69]],  align: [6, 28, 50] }
];

const QR_VERSION_BITS = {
  7: 0x07C94,
  8: 0x085BC,
  9: 0x09A99,
  10: 0x0A4D3
};

function utf8Bytes(str) {
  if (typeof TextEncoder !== 'undefined') {
    return Array.from(new TextEncoder().encode(String(str)));
  }
  const s = unescape(encodeURIComponent(String(str)));
  const out = [];
  for (let i = 0; i < s.length; i++) out.push(s.charCodeAt(i));
  return out;
}

function getFormatBitsLevelL(maskIdx) {
  // Nivel L = 01 (2 bits) + máscara (3 bits) -> BCH(15,5) con 0x537, XOR 0x5412
  const data = (0b01 << 3) | (maskIdx & 7);
  let rem = data << 10;
  for (let i = 14; i >= 10; i--) {
    if ((rem >> i) & 1) rem ^= (0x537 << (i - 10));
  }
  return ((data << 10) | rem) ^ 0x5412;
}

function selectVersion(byteLen) {
  for (let v = 1; v < QR_LEVEL_L.length; v++) {
    const cfg = QR_LEVEL_L[v];
    const dataCap = cfg.blocks.reduce((acc, [cnt, cw]) => acc + cnt * cw, 0);
    const headerBits = 4 + (v >= 10 ? 16 : 8);
    if (headerBits + byteLen * 8 <= dataCap * 8) return cfg;
  }
  return null;
}

function buildCodewords(bytes, cfg) {
  const dataCap = cfg.blocks.reduce((acc, [cnt, cw]) => acc + cnt * cw, 0);
  const bits = [];
  const pushBits = (val, len) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
  };
  pushBits(0b0100, 4); // Modo Byte
  pushBits(bytes.length, cfg.v >= 10 ? 16 : 8);
  for (let i = 0; i < bytes.length; i++) pushBits(bytes[i], 8);
  // Terminador (hasta 4 ceros)
  const capBits = dataCap * 8;
  for (let i = 0; i < 4 && bits.length < capBits; i++) bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);

  const data = [];
  for (let i = 0; i < bits.length; i += 8) {
    let b = 0;
    for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
    data.push(b);
  }
  let padToggle = 0;
  while (data.length < dataCap) {
    data.push(padToggle === 0 ? 0xEC : 0x11);
    padToggle ^= 1;
  }

  // Dividir en bloques y calcular Reed-Solomon
  const dataBlocks = [];
  const ecBlocks = [];
  let offset = 0;
  cfg.blocks.forEach(([cnt, cwLen]) => {
    for (let i = 0; i < cnt; i++) {
      const slice = data.slice(offset, offset + cwLen);
      offset += cwLen;
      dataBlocks.push(slice);
      ecBlocks.push(rsComputeEcc(slice, cfg.ec));
    }
  });

  // Intercalar palabras de datos y luego palabras de corrección
  const out = [];
  const maxDataLen = Math.max(...dataBlocks.map(b => b.length));
  for (let i = 0; i < maxDataLen; i++) {
    for (let b = 0; b < dataBlocks.length; b++) {
      if (i < dataBlocks[b].length) out.push(dataBlocks[b][i]);
    }
  }
  for (let i = 0; i < cfg.ec; i++) {
    for (let b = 0; b < ecBlocks.length; b++) {
      out.push(ecBlocks[b][i]);
    }
  }
  return out;
}

function maskCondition(maskIdx, r, c) {
  switch (maskIdx) {
    case 0: return (r + c) % 2 === 0;
    case 1: return r % 2 === 0;
    case 2: return c % 3 === 0;
    case 3: return (r + c) % 3 === 0;
    case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
    case 5: return ((r * c) % 2 + (r * c) % 3) === 0;
    case 6: return (((r * c) % 2 + (r * c) % 3) % 2) === 0;
    case 7: return (((r + c) % 2 + (r * c) % 3) % 2) === 0;
    default: return false;
  }
}

function penaltyScore(mat, size) {
  let score = 0;
  // 1. Filas y columnas consecutivas del mismo color
  for (let r = 0; r < size; r++) {
    let runR = 1, runC = 1;
    for (let c = 1; c < size; c++) {
      if (mat[r][c] === mat[r][c - 1]) {
        runR++;
        if (runR === 5) score += 3;
        else if (runR > 5) score += 1;
      } else runR = 1;
      if (mat[c][r] === mat[c - 1][r]) {
        runC++;
        if (runC === 5) score += 3;
        else if (runC > 5) score += 1;
      } else runC = 1;
    }
  }
  // 2. Bloques 2×2
  for (let r = 0; r < size - 1; r++) {
    for (let c = 0; c < size - 1; c++) {
      const v = mat[r][c];
      if (v === mat[r][c + 1] && v === mat[r + 1][c] && v === mat[r + 1][c + 1]) score += 3;
    }
  }
  // 3. Proporción de módulos oscuros
  let dark = 0;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) if (mat[r][c]) dark++;
  }
  const pct = (dark * 100) / (size * size);
  score += Math.floor(Math.abs(pct - 50) / 5) * 10;
  return score;
}

export function generateQrMatrix(text) {
  const bytes = utf8Bytes(text);
  const cfg = selectVersion(bytes.length);
  if (!cfg) return null;
  const size = cfg.size;
  const codewords = buildCodewords(bytes, cfg);

  const isFunc = Array.from({ length: size }, () => new Uint8Array(size));
  const base = Array.from({ length: size }, () => new Uint8Array(size));

  const setFunc = (r, c, val) => {
    if (r < 0 || r >= size || c < 0 || c >= size) return;
    isFunc[r][c] = 1;
    base[r][c] = val ? 1 : 0;
  };

  // 3 patrones de búsqueda + separadores
  const placeFinder = (tr, tc) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const r = tr + dr, c = tc + dc;
        if (r < 0 || r >= size || c < 0 || c >= size) continue;
        const inBorder = dr === 0 || dr === 6 || dc === 0 || dc === 6;
        const inCenter = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
        const inSep = dr === -1 || dr === 7 || dc === -1 || dc === 7;
        setFunc(r, c, !inSep && (inBorder || inCenter));
      }
    }
  };
  placeFinder(0, 0);
  placeFinder(0, size - 7);
  placeFinder(size - 7, 0);

  // Patrones de temporización
  for (let i = 8; i < size - 8; i++) {
    setFunc(6, i, i % 2 === 0);
    setFunc(i, 6, i % 2 === 0);
  }

  // Patrones de alineación
  const aligns = cfg.align;
  for (let i = 0; i < aligns.length; i++) {
    for (let j = 0; j < aligns.length; j++) {
      const cr = aligns[i], cc = aligns[j];
      const overlapsTopLeft = cr <= 8 && cc <= 8;
      const overlapsTopRight = cr <= 8 && cc >= size - 9;
      const overlapsBotLeft = cr >= size - 9 && cc <= 8;
      if (overlapsTopLeft || overlapsTopRight || overlapsBotLeft) continue;
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const dist = Math.max(Math.abs(dr), Math.abs(dc));
          setFunc(cr + dr, cc + dc, dist !== 1);
        }
      }
    }
  }

  // Módulo oscuro fijo y reserva de información de formato
  setFunc(size - 8, 8, 1);
  for (let i = 0; i < 9; i++) {
    if (!isFunc[8][i]) setFunc(8, i, 0);
    if (!isFunc[i][8]) setFunc(i, 8, 0);
  }
  for (let i = 0; i < 8; i++) {
    setFunc(8, size - 1 - i, 0);
    if (i < 7) setFunc(size - 1 - i, 8, 0);
  }

  // Información de versión (v >= 7)
  if (cfg.v >= 7 && QR_VERSION_BITS[cfg.v]) {
    const vBits = QR_VERSION_BITS[cfg.v];
    for (let i = 0; i < 18; i++) {
      const bit = (vBits >> i) & 1;
      const r = Math.floor(i / 3);
      const c = size - 11 + (i % 3);
      setFunc(r, c, bit);
      setFunc(c, r, bit);
    }
  }

  // Colocación de bits en zigzag (saltando columna 6)
  let bitIdx = 0;
  const totalBits = codewords.length * 8;
  let upward = true;
  for (let col = size - 1; col >= 1; col -= 2) {
    if (col === 6) col--;
    for (let step = 0; step < size; step++) {
      const r = upward ? (size - 1 - step) : step;
      for (let dx = 0; dx < 2; dx++) {
        const c = col - dx;
        if (isFunc[r][c]) continue;
        let bit = 0;
        if (bitIdx < totalBits) {
          bit = (codewords[bitIdx >> 3] >> (7 - (bitIdx & 7))) & 1;
          bitIdx++;
        }
        base[r][c] = bit;
      }
    }
    upward = !upward;
  }

  // Evaluar las 8 máscaras y elegir la de menor penalización
  let bestMat = null;
  let bestScore = Infinity;
  for (let m = 0; m < 8; m++) {
    const mat = base.map((row, r) => row.map((v, c) => (isFunc[r][c] ? v : (maskCondition(m, r, c) ? (v ^ 1) : v))));
    const fmt = getFormatBitsLevelL(m);
    for (let i = 0; i <= 5; i++) mat[8][i] = (fmt >> (14 - i)) & 1;
    mat[8][7] = (fmt >> 8) & 1;
    mat[8][8] = (fmt >> 7) & 1;
    mat[7][8] = (fmt >> 6) & 1;
    for (let i = 9; i < 15; i++) mat[14 - i][8] = (fmt >> (14 - i)) & 1;
    for (let i = 0; i < 8; i++) mat[8][size - 1 - i] = (fmt >> i) & 1;
    for (let i = 0; i < 7; i++) mat[size - 1 - i][8] = (fmt >> (14 - i)) & 1;

    const sc = penaltyScore(mat, size);
    if (sc < bestScore) {
      bestScore = sc;
      bestMat = mat;
    }
  }
  return { version: cfg.v, size, modules: bestMat };
}

export function renderQrSvg(text, { margin = 4, darkColor = '#1C1712', lightColor = '#FFFFFF' } = {}) {
  const qr = generateQrMatrix(text);
  if (!qr) return '';
  const dim = qr.size + margin * 2;
  let d = '';
  for (let r = 0; r < qr.size; r++) {
    const row = qr.modules[r];
    for (let c = 0; c < qr.size; c++) {
      if (row[c]) d += `M${c + margin},${r + margin}h1v1h-1z`;
    }
  }
  return `<svg class="qr-svg" viewBox="0 0 ${dim} ${dim}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escapeHtml(t('qrAriaLabel'))}"><rect width="${dim}" height="${dim}" rx="2" fill="${lightColor}"/><path d="${d}" fill="${darkColor}"/></svg>`;
}

let _qrPrevFocus = null;

export function closeQrModal() {
  if (typeof document === 'undefined') return;
  const overlay = document.getElementById('qrModalOverlay');
  if (!overlay) return;
  overlay.style.display = 'none';
  setBodyModalScrollLock();
  if (_qrPrevFocus && typeof _qrPrevFocus.focus === 'function') {
    try { _qrPrevFocus.focus({ preventScroll: true }); } catch (_) {}
  }
  _qrPrevFocus = null;
}

export function openQrModal(payloadText, seedDisplay = '') {
  if (typeof document === 'undefined') return false;
  const overlay = document.getElementById('qrModalOverlay');
  const box = document.getElementById('qrSvgHost');
  const codeEl = document.getElementById('qrSeedText');
  const hintEl = document.getElementById('qrModalHint');
  if (!overlay || !box) return false;

  const svg = renderQrSvg(payloadText);
  if (!svg) {
    showToast(t('qrTooLongErr'), 'error', 3500);
    return false;
  }
  _qrPrevFocus = document.activeElement;
  box.innerHTML = svg;
  if (codeEl) codeEl.textContent = seedDisplay || payloadText;
  if (hintEl) {
    const isFile = typeof window !== 'undefined' && window.location && window.location.protocol === 'file:';
    hintEl.textContent = isFile ? t('qrHintFile') : t('qrHintUrl');
  }
  overlay.style.display = 'flex';
  setBodyModalScrollLock();
  const closeBtn = document.getElementById('btnCloseQrModal');
  if (closeBtn) closeBtn.focus({ preventScroll: true });
  return true;
}

let _qrModalInitialized = false;

export function initQrModal() {
  if (_qrModalInitialized) return;
  if (typeof document === 'undefined') return;
  const overlay = document.getElementById('qrModalOverlay');
  if (!overlay) return;
  _qrModalInitialized = true;
  document.getElementById('btnCloseQrModal')?.addEventListener('click', closeQrModal);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeQrModal();
  });
  overlay.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      closeQrModal();
      return;
    }
    if (overlay.style.display && overlay.style.display !== 'none') {
      handleModalFocusTrap(overlay, e);
    }
  });
}
