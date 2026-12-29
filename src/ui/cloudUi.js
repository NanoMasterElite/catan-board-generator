// ============================================================
// INTERFAZ DE CUENTA Y SINCRONIZACIÓN LOCAL-FIRST EN LA NUBE (V7)
// ============================================================
import { appState } from '../state/appState.js';
import {
  escapeHtml,
  showToast,
  handleModalFocusTrap,
  setBodyModalScrollLock
} from '../storage/persistence.js';
import { registerBackupCloudRenderer } from '../storage/backup.js';
import {
  getCloudSyncState,
  onCloudSyncStateChange,
  initCloudSync,
  syncNow,
  fetchCloudSummary,
  pushAllLocalToCloud,
  replaceLocalWithCloud,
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

function _mapAuthError(err) {
  const code = err && err.code;
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
    return t('cloudErrCredentials');
  }
  if (code === 'auth/invalid-email') return t('cloudErrNeedEmail');
  if (code === 'auth/network-request-failed') return t('cloudToastOffline');
  if (code === 'auth/requires-recent-login') return t('cloudDeleteReauthHint');
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') return t('cloudDeleteCancelled');
  return t('cloudErrGeneric');
}

function _requestPasswordModal(email) {
  return new Promise((resolve) => {
    const overlay = document.getElementById('reauthModalOverlay');
    const form = document.getElementById('reauthForm');
    const input = document.getElementById('reauthPasswordInput');
    const hint = document.getElementById('reauthEmailHint');
    const closeBtn = document.getElementById('btnCloseReauthModal');
    const cancelBtn = document.getElementById('btnCancelReauth');
    if (!overlay || !form || !input) {
      resolve(null);
      return;
    }
    const prevFocus = document.activeElement;
    if (hint) hint.textContent = t('cloudDeletePasswordPrompt', { email: email || '' });
    input.value = '';
    overlay.style.display = 'flex';
    setBodyModalScrollLock();
    input.focus({ preventScroll: true });

    let done = false;
    const finish = (val) => {
      if (done) return;
      done = true;
      input.value = '';
      overlay.style.display = 'none';
      setBodyModalScrollLock();
      form.removeEventListener('submit', onSubmit);
      closeBtn?.removeEventListener('click', onCancel);
      cancelBtn?.removeEventListener('click', onCancel);
      overlay.removeEventListener('click', onBackdrop);
      overlay.removeEventListener('keydown', onKeydown);
      if (prevFocus && typeof prevFocus.focus === 'function') {
        try { prevFocus.focus({ preventScroll: true }); } catch (_) {}
      }
      resolve(val);
    };
    const onSubmit = (e) => {
      e.preventDefault();
      finish(input.value || null);
    };
    const onCancel = () => finish(null);
    const onBackdrop = (e) => { if (e.target === overlay) finish(null); };
    const onKeydown = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); finish(null); return; }
      handleModalFocusTrap(overlay, e);
    };
    form.addEventListener('submit', onSubmit);
    closeBtn?.addEventListener('click', onCancel);
    cancelBtn?.addEventListener('click', onCancel);
    overlay.addEventListener('click', onBackdrop);
    overlay.addEventListener('keydown', onKeydown);
  });
}

export function closeCloudAuthModal() {
  if (typeof document === 'undefined') return;
  const overlay = document.getElementById('cloudAuthModalOverlay');
  if (!overlay) return;
  const pwdIn = document.getElementById('cloudPasswordInput');
  if (pwdIn) pwdIn.value = '';
  overlay.style.display = 'none';
  setBodyModalScrollLock();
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
  setBodyModalScrollLock();
  const emailIn = document.getElementById('cloudEmailInput');
  if (emailIn) emailIn.focus({ preventScroll: true });
}

function _syncAuthModalCopy() {
  const titleEl = document.getElementById('cloudAuthTitle');
  const submitBtn = document.getElementById('btnCloudEmailSubmit');
  const toggleBtn = document.getElementById('btnCloudToggleAuthMode');
  const pwdIn = document.getElementById('cloudPasswordInput');
  const errEl = document.getElementById('cloudAuthError');
  if (titleEl) titleEl.textContent = _authMode === 'signup' ? t('cloudAuthSignUpTitle') : t('cloudAuthSignInTitle');
  if (submitBtn) submitBtn.textContent = _authMode === 'signup' ? t('cloudBtnCreateAccount') : t('cloudBtnSignInEmail');
  if (toggleBtn) toggleBtn.textContent = _authMode === 'signup' ? t('cloudSwitchToSignIn') : t('cloudSwitchToSignUp');
  if (pwdIn) pwdIn.setAttribute('autocomplete', _authMode === 'signup' ? 'new-password' : 'current-password');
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
        const sr = document.createElement('span');
        sr.className = 'sr-only';
        dot.appendChild(sr);
        statsTab.appendChild(dot);
      }
      dot.dataset.state = mode;
      const statusLabel = mode === 'error'
        ? t('cloudStatusError')
        : t('cloudStatusPending', { n: state.pendingCount });
      const srEl = dot.querySelector('.sr-only');
      if (srEl) srEl.textContent = ` (${statusLabel})`;
      statsTab.title = statusLabel;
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
        <p class="cloud-privacy-link"><a href="./privacy.html" target="_blank" rel="noopener">${escapeHtml(t('cloudPrivacyLink'))}</a> · <a href="./privacy.html#delete-account" target="_blank" rel="noopener">${escapeHtml(t('cloudDeleteAccountLink'))}</a></p>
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
        <p class="cloud-privacy-link"><a href="./privacy.html" target="_blank" rel="noopener">${escapeHtml(t('cloudPrivacyLink'))}</a> · <a href="./privacy.html#delete-account" target="_blank" rel="noopener">${escapeHtml(t('cloudDeleteAccountLink'))}</a></p>
      </div>`;

    document.getElementById('btnCloudGoogle')?.addEventListener('click', async (ev) => {
      const btn = ev.currentTarget;
      if (btn) btn.disabled = true;
      try {
        await signInCloudWithGoogle();
        showToast(t('cloudToastSignedIn'), 'ok', 3500);
      } catch (err) {
        showToast(t('cloudToastAuthErr', { msg: _mapAuthError(err) }), 'error', 6000);
      } finally {
        if (btn) btn.disabled = false;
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
            const locPts = Array.isArray(loc.entries) ? loc.entries.map(e => `${e.name || e.playerName || '?'}:${e.points ?? 0}`).join(', ') : '';
            const remPts = Array.isArray(rem.entries) ? rem.entries.map(e => `${e.name || e.playerName || '?'}:${e.points ?? 0}`).join(', ') : '';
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

  const localSummary = t('cloudCountsSummary', {
    p: (appState.players || []).length,
    g: (appState.groups || []).length,
    m: (appState.games || []).length
  });
  const cloudSummary = state.cloudCounts
    ? t('cloudCountsSummary', {
      p: state.cloudCounts.players,
      g: state.cloudCounts.groups,
      m: state.cloudCounts.games
    })
    : t('cloudCountsUnknown');
  const countsMismatch = Boolean(state.cloudCounts && (
    state.cloudCounts.players !== (appState.players || []).length
    || state.cloudCounts.groups !== (appState.groups || []).length
    || state.cloudCounts.games !== (appState.games || []).length
  ));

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
      <div class="cloud-compare-grid${countsMismatch ? ' is-diff' : ''}">
        <div class="cloud-compare-col">
          <span class="cloud-compare-lbl">${escapeHtml(t('cloudLocalLabel'))}</span>
          <span class="cloud-compare-val">${escapeHtml(localSummary)}</span>
        </div>
        <div class="cloud-compare-col">
          <span class="cloud-compare-lbl">${escapeHtml(t('cloudRemoteLabel'))}</span>
          <span class="cloud-compare-val">${escapeHtml(cloudSummary)}</span>
        </div>
      </div>
      ${errLine}
      ${conflictLine}
      <label class="checkbox-row cloud-prefs-toggle">
        <input type="checkbox" id="cbCloudSyncPrefs" ${state.syncPrefs ? 'checked' : ''}>
        <span>${escapeHtml(t('cloudSyncPrefsLabel'))}</span>
      </label>
      <div class="cloud-actions">
        <button type="button" class="btn btn-primary" id="btnCloudSyncNow" ${state.status === 'syncing' ? 'disabled' : ''}>${escapeHtml(t('cloudBtnSyncNow'))}</button>
        <button type="button" class="btn btn-secondary" id="btnCloudRefreshSummary" ${state.status === 'syncing' ? 'disabled' : ''}>${escapeHtml(t('cloudBtnInspect'))}</button>
        <button type="button" class="btn btn-secondary" id="btnCloudSignOut">${escapeHtml(t('cloudBtnSignOut'))}</button>
      </div>
      <details class="cloud-advanced-box">
        <summary>${escapeHtml(t('cloudAdvancedSummary'))}</summary>
        <p class="cloud-advanced-hint">${escapeHtml(t('cloudAdvancedHint'))}</p>
        <div class="cloud-actions">
          <button type="button" class="btn btn-secondary" id="btnCloudReconcileAll" ${state.status === 'syncing' ? 'disabled' : ''}>${escapeHtml(t('cloudBtnReconcileAll'))}</button>
          <button type="button" class="btn btn-secondary" id="btnCloudPushAllLocal" ${state.status === 'syncing' ? 'disabled' : ''}>${escapeHtml(t('cloudBtnPushAllLocal'))}</button>
          <button type="button" class="btn btn-secondary" id="btnCloudReplaceLocal" ${state.status === 'syncing' ? 'disabled' : ''}>${escapeHtml(t('cloudBtnReplaceLocal'))}</button>
          <button type="button" class="btn btn-secondary cloud-danger-btn" id="btnCloudDeleteAccount">${escapeHtml(t('cloudBtnDeleteAccount'))}</button>
        </div>
      </details>
      <p class="cloud-privacy-link"><a href="./privacy.html" target="_blank" rel="noopener">${escapeHtml(t('cloudPrivacyLink'))}</a> · <a href="./privacy.html#delete-account" target="_blank" rel="noopener">${escapeHtml(t('cloudDeleteAccountLink'))}</a></p>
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
    const res = await syncNow({ fullReconcile: false });
    if (res && res.ok) showToast(t('cloudToastSynced'), 'ok', 2800);
    else if (res && res.offline) showToast(t('cloudToastOffline'), 'warn', 3500);
  });
  document.getElementById('btnCloudRefreshSummary')?.addEventListener('click', async () => {
    const counts = await fetchCloudSummary();
    if (counts) {
      showToast(t('cloudToastInspected', { p: counts.players, g: counts.groups, m: counts.games }), 'info', 3500);
    } else {
      showToast(t('cloudToastOffline'), 'warn', 3500);
    }
  });
  document.getElementById('btnCloudReconcileAll')?.addEventListener('click', async () => {
    const res = await syncNow({ fullReconcile: true });
    if (res && res.ok) showToast(t('cloudToastSynced'), 'ok', 3000);
    else if (res && res.offline) showToast(t('cloudToastOffline'), 'warn', 3500);
  });
  document.getElementById('btnCloudPushAllLocal')?.addEventListener('click', async () => {
    const msg = t('cloudConfirmPushAll', {
      p: (appState.players || []).length,
      g: (appState.groups || []).length,
      m: (appState.games || []).length
    });
    if (typeof confirm === 'function' && !confirm(msg)) return;
    const res = await pushAllLocalToCloud();
    if (res && res.ok) showToast(t('cloudToastPushedAll', { n: res.uploaded }), 'ok', 3500);
    else if (res && res.offline) showToast(t('cloudToastOffline'), 'warn', 3500);
  });
  document.getElementById('btnCloudReplaceLocal')?.addEventListener('click', async () => {
    const c = state.cloudCounts;
    const msg = t('cloudConfirmReplaceLocal', {
      p0: (appState.players || []).length,
      m0: (appState.games || []).length,
      p1: c ? c.players : '?',
      m1: c ? c.games : '?'
    });
    if (typeof confirm === 'function' && !confirm(msg)) return;
    const res = await replaceLocalWithCloud();
    if (res && res.ok) showToast(t('cloudToastReplacedLocal', { p: res.players, g: res.groups, m: res.games }), 'ok', 4000);
    else if (res && res.offline) showToast(t('cloudToastOffline'), 'warn', 3500);
  });
  document.getElementById('btnCloudSignOut')?.addEventListener('click', async () => {
    const clearLocal = typeof confirm === 'function' ? confirm(t('cloudSignOutClearPrompt')) : false;
    await signOutCloud({ clearLocalData: clearLocal });
    showToast(t('cloudToastSignedOut'), 'info', 3000);
  });
  document.getElementById('btnCloudDeleteAccount')?.addEventListener('click', async () => {
    if (typeof confirm === 'function' && !confirm(t('cloudDeleteConfirm'))) return;
    const clearLocal = typeof confirm === 'function' ? confirm(t('cloudDeleteClearLocalPrompt')) : false;
    try {
      const res = await deleteCloudAccountAndData({
        clearLocalData: clearLocal,
        onRequestPassword: (email) => _requestPasswordModal(email)
      });
      if (res && res.cancelled) {
        showToast(t('cloudDeleteCancelled'), 'info', 3500);
        return;
      }
      if (res && res.ok) {
        showToast(t(clearLocal ? 'cloudToastDeletedAll' : 'cloudToastDeleted'), 'ok', 4500);
      }
    } catch (err) {
      showToast(t('cloudToastAuthErr', { msg: _mapAuthError(err) }), 'error', 6500);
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
          _showAuthError(_mapAuthError(err));
        }
      });
      document.getElementById('cloudAuthForm')?.addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const email = (document.getElementById('cloudEmailInput')?.value || '').trim();
        const pwdIn = document.getElementById('cloudPasswordInput');
        const pwd = pwdIn?.value || '';
        if (!email || pwd.length < 6) {
          _showAuthError(t('cloudErrCredentials'));
          return;
        }
        const submitBtn = document.getElementById('btnCloudEmailSubmit');
        if (submitBtn) submitBtn.disabled = true;
        try {
          await signInCloudWithEmail(email, pwd, { createAccount: _authMode === 'signup' });
          if (pwdIn) pwdIn.value = '';
          closeCloudAuthModal();
          showToast(t('cloudToastSignedIn'), 'ok', 3500);
        } catch (err) {
          _showAuthError(_mapAuthError(err));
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
