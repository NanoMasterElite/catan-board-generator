// ============================================================
// PUENTE NATIVO CAPACITOR ANDROID (V7.5 · 0 dependencias en Web)
// Detecta window.Capacitor en tiempo de ejecución; en web/file:// es no-op.
// ============================================================
import { t } from '../i18n/i18n.js';

export function isNativeCapacitor() {
  try {
    return typeof window !== 'undefined'
      && !!window.Capacitor
      && typeof window.Capacitor.isNativePlatform === 'function'
      && window.Capacitor.isNativePlatform() === true;
  } catch (_) {
    return false;
  }
}

export function getNativePlugin(name) {
  if (!isNativeCapacitor()) return null;
  try {
    const plugins = window.Capacitor && window.Capacitor.Plugins;
    return (plugins && plugins[name]) ? plugins[name] : null;
  } catch (_) {
    return null;
  }
}

export function nativeHaptic(pattern) {
  const haptics = getNativePlugin('Haptics');
  if (haptics) {
    try {
      if (Array.isArray(pattern)) {
        const total = pattern.reduce((acc, v, idx) => acc + (idx % 2 === 0 ? (Number(v) || 0) : 0), 0);
        if (typeof haptics.notification === 'function' && total >= 150) {
          haptics.notification({ type: 'WARNING' }).catch(() => {});
          return true;
        }
        if (typeof haptics.vibrate === 'function') {
          haptics.vibrate({ duration: Math.min(400, Math.max(25, total || 40)) }).catch(() => {});
          return true;
        }
      }
      const ms = Number(pattern) || 20;
      if (typeof haptics.impact === 'function' && ms <= 40) {
        haptics.impact({ style: ms <= 18 ? 'LIGHT' : 'MEDIUM' }).catch(() => {});
        return true;
      }
      if (typeof haptics.vibrate === 'function') {
        haptics.vibrate({ duration: Math.min(400, Math.max(20, ms)) }).catch(() => {});
        return true;
      }
    } catch (_) {}
  }
  try {
    if (
      typeof navigator !== 'undefined'
      && typeof navigator.vibrate === 'function'
      && (!navigator.userActivation || navigator.userActivation.hasBeenActive)
    ) {
      navigator.vibrate(pattern);
      return true;
    }
  } catch (_) {}
  return false;
}

function _blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const res = typeof reader.result === 'string' ? reader.result : '';
      const idx = res.indexOf(',');
      resolve(idx >= 0 ? res.slice(idx + 1) : res);
    };
    reader.onerror = () => reject(reader.error || new Error('FileReader error'));
    reader.readAsDataURL(blob);
  });
}

/**
 * En Android nativo (Capacitor), escribe el archivo en caché y abre la hoja nativa de compartir/guardar.
 * Devuelve true si lo manejó de forma nativa; false en web para usar descarga normal.
 */
export async function nativeShareOrSaveFile({ filename, blob = null, textContent = null, title = 'SettlerLab' } = {}) {
  if (!isNativeCapacitor()) return false;
  const fsPlugin = getNativePlugin('Filesystem');
  const sharePlugin = getNativePlugin('Share');
  if (!fsPlugin || !sharePlugin) return false;
  try {
    const safeName = String(filename || 'settlerlab-export.txt').replace(/[^a-zA-Z0-9._-]/g, '_');
    let writeRes;
    if (blob) {
      const b64 = await _blobToBase64(blob);
      writeRes = await fsPlugin.writeFile({
        path: safeName,
        data: b64,
        directory: 'CACHE'
      });
    } else {
      writeRes = await fsPlugin.writeFile({
        path: safeName,
        data: String(textContent || ''),
        directory: 'CACHE',
        encoding: 'utf8'
      });
    }
    const uri = writeRes && writeRes.uri;
    if (!uri) return false;
    await sharePlugin.share({
      title: String(title || 'SettlerLab'),
      files: [uri],
      dialogTitle: String(title || 'SettlerLab')
    });
    return true;
  } catch (err) {
    // Si el usuario canceló la hoja de compartir nativa, lo tratamos como manejado sin error.
    const msg = String(err && err.message || '');
    if (/cancel/i.test(msg)) return true;
    console.warn('nativeShareOrSaveFile fallback:', err);
    return false;
  }
}

export async function nativeSignInWithGoogle() {
  const fbAuth = getNativePlugin('FirebaseAuthentication');
  if (!fbAuth || typeof fbAuth.signInWithGoogle !== 'function') return null;
  const result = await fbAuth.signInWithGoogle();
  const idToken = result && result.credential && result.credential.idToken;
  if (!idToken) {
    throw new Error(t('nativeGoogleNoToken'));
  }
  return { idToken, user: result.user || null };
}

export async function nativeSignOut() {
  const fbAuth = getNativePlugin('FirebaseAuthentication');
  if (!fbAuth || typeof fbAuth.signOut !== 'function') return;
  try { await fbAuth.signOut(); } catch (_) {}
}

let _nativeBackInit = false;

export function initNativeAndroidHooks() {
  if (_nativeBackInit || !isNativeCapacitor()) return;
  const appPlugin = getNativePlugin('App');
  if (!appPlugin || typeof appPlugin.addListener !== 'function') return;
  _nativeBackInit = true;
  try {
    appPlugin.addListener('backButton', () => {
      if (typeof document === 'undefined') return;
      // 1. Cerrar cualquier modal o modo foco abierto antes de salir
      const modalCloseMap = [
        ['reauthModalOverlay', 'btnCloseReauthModal'],
        ['playerProfileModalOverlay', 'btnClosePlayerProfileModal'],
        ['cloudAuthModalOverlay', 'btnCloseCloudAuthModal'],
        ['tabletopModalOverlay', 'btnCloseTabletopModal'],
        ['qrModalOverlay', 'btnCloseQrModal']
      ];
      for (const [overlayId, closeBtnId] of modalCloseMap) {
        const ov = document.getElementById(overlayId);
        if (ov && ov.style.display && ov.style.display !== 'none') {
          document.getElementById(closeBtnId)?.click();
          return;
        }
      }
      const editModal = document.getElementById('editModal');
      if (editModal && editModal.style.display === 'block') {
        document.getElementById('btnCloseEditModal')?.click();
        return;
      }
      const swapBanner = document.getElementById('swapBanner');
      if (swapBanner && swapBanner.style.display && swapBanner.style.display !== 'none') {
        document.getElementById('btnCancelSwap')?.click();
        return;
      }
      const editToggle = document.getElementById('btnToggleEdit');
      if (editToggle && editToggle.classList.contains('active')) {
        editToggle.click();
        return;
      }
      const buildGuideBtn = document.getElementById('btnBuildGuide');
      if (buildGuideBtn && buildGuideBtn.classList.contains('active')) {
        buildGuideBtn.click();
        return;
      }
      if (document.body && document.body.classList.contains('board-focus-mode')) {
        document.getElementById('btnBoardFullscreen')?.click();
        return;
      }
      // 2. Si está en Jugadores/Partidas, regresar al Generador de mapas
      const statsView = document.getElementById('view-stats');
      if (statsView && statsView.style.display !== 'none') {
        document.querySelector('#topTabs button[data-tab="mapgen"]')?.click();
        return;
      }
      // 3. Minimizar / salir de la app en pantalla raíz
      if (typeof appPlugin.minimizeApp === 'function') {
        appPlugin.minimizeApp();
      } else if (typeof appPlugin.exitApp === 'function') {
        appPlugin.exitApp();
      }
    });
  } catch (_) {}
}
