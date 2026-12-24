// ============================================================
// INTERFAZ DE CUENTA Y SINCRONIZACIÓN LOCAL-FIRST EN LA NUBE (V7)
// ============================================================
import {
  escapeHtml,
  showToast,
  handleModalFocusTrap,
  registerBackupCloudRenderer
} from '../storage/persistence.js';
import {
  getCloudSyncState,
  onCloudSyncStateChange,
  initCloudSync,
  syncNow,
  signInCloudWithGoogle,
  signInCloudWithEmail,
  sendCloudPasswordReset,
  signOutCloud,
  setCloudSyncPrefsEnabled,
  deleteCloudAccountAndData,
  restoreSyncConflictLocal,
  dismissSyncConflict
} from '../storage/cloudSync.js';
import { t, getLang } from '../i18n/i18n.js';

let _cloudUiInitialized = false;
let _cloudPrevFocus = null;
let _authMode = 'signin'; // 'signin' | 'signup'

function _formatCloudStatusBadge(state) {
  if (state.status === 'syncing') return { cls: 'cloud-badge is-syncing', text: t('cloudStatusSyncing') };
  if (state.status === 'error') return { cls: 'cloud-badge is-error', text: t('cloudStatusError') };
  if (state.status === 'pending') return { cls: 'cloud-badge is-pending', text: t('cloudStatusPending', { n: state.pendingCount }) };
  if (state.user) return { cls: 'cloud-badge is-ok', text: t('cloudStatusSynced') };
  if (state.status === 'unconfigured') return { cls: 'cloud-badge is-local', text: t('cloudStatusLocal') };
  return { cls: 'cloud-badge is-local', text: t('cloudStatusLocal') };
}

export function closeCloudAuthModal() {
  if (typeof document === 'undefined') return;
  const overlay = document.getElementById('cloudAuthModalOverlay');
  if (!overlay) return;
  overlay.style.display = 'none';
  if (_cloudPrevFocus && typeof _cloudPrevFocus.focus === 'function') {
    try { _cloudPrevFocus.focus({ preventScroll: true }); } catch (_) {}
  }
  _cloudPrevFocus = null;
}

export function openCloudAuthModal(mode = 'signin') {
  if (typeof document === 'undefined') return;
  const overlay = document.getElementById('cloudAuthModalOverlay');
  if (!overlay) return;
  _authMode = mode === 'signup' ? 'signup' : 'signin';
  _cloudPrevFocus = document.activeElement;
  _syncAuthModalCopy();
  overlay.style.display = 'flex';
  const emailIn = document.getElementById('cloudEmailInput');
  if (emailIn) emailIn.focus({ preventScroll: true });
}

function _syncAuthModalCopy() {
  const titleEl = document.getElementById('cloudAuthTitle');
  const submitBtn = document.getElementById('btnCloudEmailSubmit');
  const toggleBtn = document.getElementById('btnCloudToggleAuthMode');
  const errEl = document.getElementById('cloudAuthError');
  if (titleEl) titleEl.textContent = _authMode === 'signup' ? t('cloudAuthSignUpTitle') : t('cloudAuthSignInTitle');
  if (submitBtn) submitBtn.textContent = _authMode === 'signup' ? t('cloudBtnCreateAccount') : t('cloudBtnSignInEmail');
  if (toggleBtn) toggleBtn.textContent = _authMode === 'signup' ? t('cloudSwitchToSignIn') : t('cloudSwitchToSignUp');
  if (errEl) { errEl.textContent = ''; errEl.style.display = 'none'; }
}

function _showAuthError(msg) {
  const errEl = document.getElementById('cloudAuthError');
  if (!errEl) return;
  errEl.textContent = msg;
  errEl.style.display = 'block';
}

function _syncCloudTabIndicators(state) {
  if (typeof document === 'undefined') return;
  const statsTab = document.querySelector('#topTabs button[data-tab="stats"]');
  if (statsTab) {
    let dot = statsTab.querySelector('.cloud-tab-dot');
    const mode = state.user
      ? (state.status === 'error' ? 'error' : (state.pendingCount > 0 ? 'pending' : ''))
      : '';
    if (mode) {
      if (!dot) {
        dot = document.createElement('span');
        dot.className = 'cloud-tab-dot';
        dot.setAttribute('aria-hidden', 'true');
        statsTab.appendChild(dot);
      }
      dot.dataset.state = mode;
      statsTab.title = mode === 'error'
        ? t('cloudStatusError')
        : t('cloudStatusPending', { n: state.pendingCount });
    } else if (dot) {
      dot.remove();
      statsTab.removeAttribute('title');
    }
  }
  const backupBtn = document.querySelector('#statsSubnav button[data-sub="backup"]');
  if (backupBtn && state.user) {
    if (state.status === 'error') backupBtn.dataset.cloudState = 'error';
    else if (state.pendingCount > 0) backupBtn.dataset.cloudState = 'pending';
    else backupBtn.dataset.cloudState = 'ok';
  } else if (backupBtn) {
    delete backupBtn.dataset.cloudState;
  }
}

export function renderCloudSyncCard() {
  if (typeof document === 'undefined') return;
  const state = getCloudSyncState();
  _syncCloudTabIndicators(state);
  const host = document.getElementById('cloudSyncCardHost');
  if (!host) return;

  // En modo archivo local (file://), ocultar completamente para mantener 0 ruido offline
  if (!state.supportedOrigin) {
    host.innerHTML = '';
    return;
  }

  const badge = _formatCloudStatusBadge(state);
  const locale = getLang() === 'en' ? 'en-US' : 'es-MX';
  const lastSyncTxt = state.lastSyncAt ? new Date(state.lastSyncAt).toLocaleString(locale) : t('backupNever');

  if (!state.configured) {
    host.innerHTML = `
      <div class="game-card backup-card cloud-card">
        <div class="cloud-card-head">
          <h2 class="backup-title">${escapeHtml(t('cloudTitle'))}</h2>
          <span class="${badge.cls}" aria-live="polite">${escapeHtml(badge.text)}</span>
        </div>
        <p class="backup-text">${escapeHtml(t('cloudUnconfiguredHint'))}</p>
        <p class="cloud-privacy-link"><a href="./privacy.html" target="_blank" rel="noopener">${escapeHtml(t('cloudPrivacyLink'))}</a></p>
      </div>`;
    return;
  }

  if (!state.user) {
    host.innerHTML = `
      <div class="game-card backup-card cloud-card">
        <div class="cloud-card-head">
          <h2 class="backup-title">${escapeHtml(t('cloudTitle'))}</h2>
          <span class="${badge.cls}" aria-live="polite">${escapeHtml(badge.text)}</span>
        </div>
        <p class="backup-text">${escapeHtml(t('cloudDesc'))}</p>
        <div class="cloud-actions">
          <button type="button" class="btn btn-primary" id="btnCloudGoogle">${escapeHtml(t('cloudBtnGoogle'))}</button>
          <button type="button" class="btn btn-secondary" id="btnCloudEmail">${escapeHtml(t('cloudBtnEmail'))}</button>
        </div>
        <p class="cloud-privacy-link"><a href="./privacy.html" target="_blank" rel="noopener">${escapeHtml(t('cloudPrivacyLink'))}</a></p>
      </div>`;

    document.getElementById('btnCloudGoogle')?.addEventListener('click', async () => {
      try {
        await signInCloudWithGoogle();
        showToast(t('cloudToastSignedIn'), 'ok', 3500);
      } catch (err) {
        showToast(t('cloudToastAuthErr', { msg: err?.message || '' }), 'error', 6000);
      }
    });
    document.getElementById('btnCloudEmail')?.addEventListener('click', () => openCloudAuthModal('signin'));
    return;
  }

  const userLabel = state.user.displayName || state.user.email || state.user.uid;
  const userSub = state.user.displayName && state.user.email ? ` (${state.user.email})` : '';
  const errLine = state.lastError
    ? `<p class="cloud-err-note" role="alert">${escapeHtml(state.lastError)}</p>`
    : '';
  const conflictLine = state.conflicts.length > 0
    ? `<details class="cloud-conflicts-box">
        <summary>${escapeHtml(t('cloudConflictsNote', { n: state.conflicts.length }))}</summary>
        <ul class="cloud-conflicts-list">
          ${state.conflicts.map((c, idx) => {
            const loc = c && c.local ? c.local : {};
            const rem = c && c.remote ? c.remote : {};
            const dateStr = loc.date || rem.date || t('noDate');
            const expStr = loc.expansion || rem.expansion || '';
            const locPts = Array.isArray(loc.entries) ? loc.entries.map(e => `${e.playerName || '?'}:${e.points ?? 0}`).join(', ') : '';
            const remPts = Array.isArray(rem.entries) ? rem.entries.map(e => `${e.playerName || '?'}:${e.points ?? 0}`).join(', ') : '';
            return `<li class="cloud-conflict-item">
              <div class="cloud-conflict-meta">
                <strong>${escapeHtml(dateStr)}</strong>${expStr ? ` · ${escapeHtml(expStr)}` : ''}
                <div class="cloud-conflict-diff">
                  <span>${escapeHtml(t('cloudConflictLocalLabel'))}: ${escapeHtml(locPts || '—')}</span>
                  <span>${escapeHtml(t('cloudConflictRemoteLabel'))}: ${escapeHtml(remPts || '—')}</span>
                </div>
              </div>
              <div class="cloud-conflict-actions">
                <button type="button" class="btn-small-primary" data-restore-conflict="${idx}">${escapeHtml(t('cloudConflictRestoreBtn'))}</button>
                <button type="button" class="btn-icon" data-dismiss-conflict="${idx}" title="${escapeHtml(t('cloudConflictDismissBtn'))}" aria-label="${escapeHtml(t('cloudConflictDismissBtn'))}">✕</button>
              </div>
            </li>`;
          }).join('')}
        </ul>
      </details>`
    : '';

  host.innerHTML = `
    <div class="game-card backup-card cloud-card">
      <div class="cloud-card-head">
        <h2 class="backup-title">${escapeHtml(t('cloudTitle'))}</h2>
        <span class="${badge.cls}" aria-live="polite">${escapeHtml(badge.text)}</span>
      </div>
      <p class="backup-text">
        <b>${escapeHtml(userLabel)}</b>${escapeHtml(userSub)}<br>
        ${escapeHtml(t('cloudLastSync'))}: <b>${escapeHtml(lastSyncTxt)}</b>
        ${state.pendingCount > 0 ? ` · ${escapeHtml(t('cloudStatusPending', { n: state.pendingCount }))}` : ''}
      </p>
      ${errLine}
      ${conflictLine}
      <label class="checkbox-row cloud-prefs-toggle">
        <input type="checkbox" id="cbCloudSyncPrefs" ${state.syncPrefs ? 'checked' : ''}>
        <span>${escapeHtml(t('cloudSyncPrefsLabel'))}</span>
      </label>
      <div class="cloud-actions">
        <button type="button" class="btn btn-primary" id="btnCloudSyncNow" ${state.status === 'syncing' ? 'disabled' : ''}>${escapeHtml(t('cloudBtnSyncNow'))}</button>
        <button type="button" class="btn btn-secondary" id="btnCloudSignOut">${escapeHtml(t('cloudBtnSignOut'))}</button>
        <button type="button" class="btn btn-secondary cloud-danger-btn" id="btnCloudDeleteAccount">${escapeHtml(t('cloudBtnDeleteAccount'))}</button>
      </div>
      <p class="cloud-privacy-link"><a href="./privacy.html" target="_blank" rel="noopener">${escapeHtml(t('cloudPrivacyLink'))}</a></p>
    </div>`;

  document.getElementById('cbCloudSyncPrefs')?.addEventListener('change', (ev) => {
    setCloudSyncPrefsEnabled(!!ev.target.checked);
  });
  host.querySelectorAll('button[data-restore-conflict]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const idx = parseInt(btn.dataset.restoreConflict, 10);
      const res = await restoreSyncConflictLocal(idx);
      if (res && res.ok) showToast(t('cloudConflictRestoredToast'), 'ok', 3500);
    });
  });
  host.querySelectorAll('button[data-dismiss-conflict]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const idx = parseInt(btn.dataset.dismissConflict, 10);
      await dismissSyncConflict(idx);
    });
  });
  document.getElementById('btnCloudSyncNow')?.addEventListener('click', async () => {
    const res = await syncNow();
    if (res && res.ok) showToast(t('cloudToastSynced'), 'ok', 2800);
    else if (res && res.offline) showToast(t('cloudToastOffline'), 'warn', 3500);
  });
  document.getElementById('btnCloudSignOut')?.addEventListener('click', async () => {
    const clearLocal = typeof confirm === 'function' ? confirm(t('cloudSignOutClearPrompt')) : false;
    await signOutCloud({ clearLocalData: clearLocal });
    showToast(t('cloudToastSignedOut'), 'info', 3000);
  });
  document.getElementById('btnCloudDeleteAccount')?.addEventListener('click', async () => {
    if (typeof confirm === 'function' && !confirm(t('cloudDeleteConfirm'))) return;
    try {
      await deleteCloudAccountAndData();
      showToast(t('cloudToastDeleted'), 'ok', 4500);
    } catch (err) {
      showToast(t('cloudToastAuthErr', { msg: err?.message || '' }), 'error', 6500);
    }
  });
}

export async function initCloudUi({ onRefreshViews = null, onApplyPrefs = null } = {}) {
  registerBackupCloudRenderer(renderCloudSyncCard);

  if (!_cloudUiInitialized && typeof document !== 'undefined') {
    _cloudUiInitialized = true;
    const overlay = document.getElementById('cloudAuthModalOverlay');
    if (overlay) {
      document.getElementById('btnCloseCloudAuthModal')?.addEventListener('click', closeCloudAuthModal);
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeCloudAuthModal();
      });
      overlay.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          closeCloudAuthModal();
          return;
        }
        if (overlay.style.display && overlay.style.display !== 'none') {
          handleModalFocusTrap(overlay, e);
        }
      });
      document.getElementById('btnCloudToggleAuthMode')?.addEventListener('click', () => {
        _authMode = _authMode === 'signin' ? 'signup' : 'signin';
        _syncAuthModalCopy();
      });
      document.getElementById('btnCloudForgotPwd')?.addEventListener('click', async () => {
        const email = (document.getElementById('cloudEmailInput')?.value || '').trim();
        if (!email) { _showAuthError(t('cloudErrNeedEmail')); return; }
        try {
          await sendCloudPasswordReset(email);
          showToast(t('cloudToastResetSent'), 'ok', 4500);
        } catch (err) {
          _showAuthError(err?.message || t('cloudErrGeneric'));
        }
      });
      document.getElementById('cloudAuthForm')?.addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const email = (document.getElementById('cloudEmailInput')?.value || '').trim();
        const pwd = document.getElementById('cloudPasswordInput')?.value || '';
        if (!email || pwd.length < 6) {
          _showAuthError(t('cloudErrCredentials'));
          return;
        }
        const submitBtn = document.getElementById('btnCloudEmailSubmit');
        if (submitBtn) submitBtn.disabled = true;
        try {
          await signInCloudWithEmail(email, pwd, { createAccount: _authMode === 'signup' });
          closeCloudAuthModal();
          showToast(t('cloudToastSignedIn'), 'ok', 3500);
        } catch (err) {
          _showAuthError(err?.message || t('cloudErrGeneric'));
        } finally {
          if (submitBtn) submitBtn.disabled = false;
        }
      });
    }

    onCloudSyncStateChange(() => {
      renderCloudSyncCard();
    });
  }

  await initCloudSync({
    onDataUpdated: () => {
      if (typeof onRefreshViews === 'function') onRefreshViews();
      renderCloudSyncCard();
    },
    onPrefsUpdated: (prefs) => {
      if (typeof onApplyPrefs === 'function') onApplyPrefs(prefs);
    },
    onCollisionPrompt: async (collisions) => {
      if (typeof confirm !== 'function') return true;
      const names = collisions.map(c => c.name).slice(0, 5).join(', ');
      return confirm(t('cloudMergeNameCollisionPrompt', { names }));
    }
  });
  renderCloudSyncCard();
}
