// ============================================================
// AVATARES LOCALES DE JUGADORES (100 % INDEXEDDB, SIN EXIF, 0 NUBE)
// ============================================================
import { appState } from '../state/appState.js';
import { idbGet, idbSet } from './persistence.js';

const LOCAL_AVATARS_KEY = 'catan_player_avatars_local';
const MAX_AVATAR_DATAURL_LEN = 160000;
const ALLOWED_AVATAR_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']);

// ---------- Avatares locales de jugadores (100 % IndexedDB local, nunca nube) ----------
export function sanitizeAvatarDataUrl(val) {
  if (typeof val !== 'string') return '';
  const trimmed = val.trim();
  if (!trimmed || trimmed.length > MAX_AVATAR_DATAURL_LEN) return '';
  if (!/^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(trimmed)) return '';
  return trimmed;
}

function _sanitizeAvatarsMap(raw) {
  const clean = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return clean;
  for (const [pid, val] of Object.entries(raw)) {
    if (!pid || typeof pid !== 'string' || pid.length > 64) continue;
    const safe = sanitizeAvatarDataUrl(val);
    if (safe) clean[pid] = safe;
  }
  return clean;
}

async function _persistLocalAvatarsMap(map) {
  const clean = _sanitizeAvatarsMap(map);
  const prev = appState.playerAvatars || {};
  try {
    const res = await idbSet(LOCAL_AVATARS_KEY, clean);
    if (!res || !res.ok) {
      appState.playerAvatars = prev;
      return false;
    }
    appState.playerAvatars = clean;
    return true;
  } catch (_) {
    appState.playerAvatars = prev;
    return false;
  }
}

export async function loadLocalAvatars() {
  try {
    const raw = await idbGet(LOCAL_AVATARS_KEY);
    const clean = _sanitizeAvatarsMap(raw);
    appState.playerAvatars = clean;
    return clean;
  } catch (_) {
    appState.playerAvatars = {};
    return {};
  }
}

export function getPlayerAvatar(playerId) {
  if (!playerId || !appState.playerAvatars) return '';
  return appState.playerAvatars[playerId] || '';
}

export async function savePlayerAvatar(playerId, dataUrl) {
  if (!playerId) return false;
  const safe = sanitizeAvatarDataUrl(dataUrl);
  if (!safe) return false;
  const next = { ...(appState.playerAvatars || {}), [playerId]: safe };
  return _persistLocalAvatarsMap(next);
}

export async function deletePlayerAvatar(playerId) {
  if (!playerId || !appState.playerAvatars || !(playerId in appState.playerAvatars)) return true;
  const next = { ...appState.playerAvatars };
  delete next[playerId];
  return _persistLocalAvatarsMap(next);
}

export async function clearAllLocalAvatars() {
  return _persistLocalAvatarsMap({});
}

export async function pruneLocalAvatars(validPlayerIds) {
  const validSet = validPlayerIds instanceof Set
    ? validPlayerIds
    : new Set(Array.isArray(validPlayerIds) ? validPlayerIds : []);
  const cur = appState.playerAvatars || {};
  const next = {};
  let removed = 0;
  for (const [pid, url] of Object.entries(cur)) {
    if (validSet.has(pid)) next[pid] = url;
    else removed++;
  }
  if (removed === 0) return true;
  return _persistLocalAvatarsMap(next);
}

export async function remapLocalAvatars(idMap) {
  if (!idMap || typeof idMap !== 'object') return false;
  const cur = appState.playerAvatars || {};
  let changed = false;
  const next = { ...cur };
  for (const [oldId, newId] of Object.entries(idMap)) {
    if (!oldId || !newId || oldId === newId) continue;
    if (next[oldId]) {
      if (!next[newId]) next[newId] = next[oldId];
      delete next[oldId];
      changed = true;
    }
  }
  if (!changed) return false;
  return _persistLocalAvatarsMap(next);
}

/** Valida y decodifica un archivo de imagen local a HTMLImageElement. */
export async function loadImageFromAvatarFile(file) {
  if (!file || typeof file !== 'object') throw new Error('Archivo inválido');
  if (file.type && !ALLOWED_AVATAR_MIMES.has(file.type.toLowerCase())) {
    throw new Error('Formato de imagen no soportado');
  }
  if (typeof file.size === 'number' && file.size > 15 * 1024 * 1024) {
    throw new Error('Imagen demasiado grande (máx. 15 MB)');
  }
  const objUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('No se pudo leer la imagen'));
      el.src = objUrl;
    });
    const w = img.naturalWidth || img.width;
    const h = img.naturalHeight || img.height;
    if (!w || !h) throw new Error('Dimensiones inválidas');
    return img;
  } finally {
    try { URL.revokeObjectURL(objUrl); } catch (_) {}
  }
}

/** Normaliza los parámetros de encuadre del avatar (zoom 1..3, pan -1..1, rotación 0/90/180/270). */
export function normalizeAvatarCropParams({ zoom = 1, panX = 0, panY = 0, rotation = 0 } = {}) {
  const zNum = Number(zoom);
  const pxNum = Number(panX);
  const pyNum = Number(panY);
  const rNum = Number(rotation);
  const z = Math.max(1, Math.min(3, Number.isFinite(zNum) ? zNum : 1));
  const px = Math.max(-1, Math.min(1, Number.isFinite(pxNum) ? pxNum : 0));
  const py = Math.max(-1, Math.min(1, Number.isFinite(pyNum) ? pyNum : 0));
  const snapped = Number.isFinite(rNum) ? Math.round(rNum / 90) * 90 : 0;
  const rot = ((snapped % 360) + 360) % 360;
  return { zoom: z, panX: px, panY: py, rotation: rot };
}

/** Valida y decodifica un data URL de avatar local a HTMLImageElement. */
export async function loadImageFromDataUrl(dataUrl) {
  const safe = sanitizeAvatarDataUrl(dataUrl);
  if (!safe) throw new Error('Imagen inválida');
  const img = await new Promise((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('No se pudo leer la imagen'));
    el.src = safe;
  });
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;
  if (!w || !h) throw new Error('Dimensiones inválidas');
  return img;
}

/** Recorta con zoom/encuadre/rotación manual en canvas local (destruye 100 % EXIF/GPS). */
export function renderCroppedAvatarFromImage(img, { zoom = 1, panX = 0, panY = 0, rotation = 0, size = 192, quality = 0.82, targetCanvas = null } = {}) {
  const w = img && (img.naturalWidth || img.width);
  const h = img && (img.naturalHeight || img.height);
  if (!w || !h) throw new Error('Dimensiones inválidas');
  const { zoom: z, panX: px, panY: py, rotation: rot } = normalizeAvatarCropParams({ zoom, panX, panY, rotation });
  const effW = (rot % 180 === 0) ? w : h;
  const effH = (rot % 180 === 0) ? h : w;
  const cropSide = Math.min(effW, effH) / z;
  const maxOffX = Math.max(0, (effW - cropSide) / 2);
  const maxOffY = Math.max(0, (effH - cropSide) / 2);
  const centerX = effW / 2 + px * maxOffX;
  const centerY = effH / 2 + py * maxOffY;

  const canvas = targetCanvas || document.createElement('canvas');
  if (canvas.width !== size) canvas.width = size;
  if (canvas.height !== size) canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas no disponible');
  ctx.clearRect(0, 0, size, size);
  ctx.save();
  const scale = size / cropSide;
  ctx.translate(size / 2, size / 2);
  ctx.scale(scale, scale);
  ctx.translate(-centerX, -centerY);
  ctx.translate(effW / 2, effH / 2);
  ctx.rotate((rot * Math.PI) / 180);
  ctx.drawImage(img, -w / 2, -h / 2, w, h);
  ctx.restore();
  let dataUrl = '';
  try {
    const webp = canvas.toDataURL('image/webp', quality);
    if (webp && webp.startsWith('data:image/webp;base64,')) dataUrl = webp;
  } catch (_) {}
  if (!dataUrl) {
    dataUrl = canvas.toDataURL('image/jpeg', quality);
  }
  const safe = sanitizeAvatarDataUrl(dataUrl);
  if (!safe) throw new Error('No se pudo comprimir la foto');
  return safe;
}
