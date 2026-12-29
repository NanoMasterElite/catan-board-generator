// ============================================================
// ADAPTADOR PEREZOSO DE FIREBASE AUTH + CLOUD FIRESTORE (V7)
// Carga el SDK modular solo bajo https/localhost y cuando el usuario activa nube.
// ============================================================
import { isNativeCapacitor, nativeSignInWithGoogle, nativeSignOut } from './nativeBridge.js';

const FIREBASE_SDK_VERSION = '11.4.0';

// Configuración web pública del proyecto Firebase (plan Spark gratuito).
// La seguridad real reside en Firebase Auth + firestore.rules + restricción HTTP Referrer.
export const FIREBASE_WEB_CONFIG = {
  apiKey: 'AIzaSyAbI3mq_xazr4omryU7eLvP5U4kRwt0U3c',
  authDomain: 'catan-board-gensync.firebaseapp.com',
  projectId: 'catan-board-gensync',
  storageBucket: 'catan-board-gensync.firebasestorage.app',
  messagingSenderId: '399542430218',
  appId: '1:399542430218:web:15a439664ab30c8770cdf3'
};

let _firebaseAdapterOverride = null;
let _liveAdapterPromise = null;

export function setFirebaseAdapterOverride(adapter) {
  _firebaseAdapterOverride = adapter || null;
  if (!adapter) _liveAdapterPromise = null;
}

export function isCloudOriginSupported() {
  if (_firebaseAdapterOverride) return true;
  if (typeof window === 'undefined' || !window.location) return false;
  const proto = window.location.protocol;
  const host = window.location.hostname;
  return proto === 'https:' || host === 'localhost' || host === '127.0.0.1';
}

export function getEffectiveFirebaseConfig() {
  const rawWin = (typeof window !== 'undefined' && window.CATAN_FIREBASE_CONFIG) ? window.CATAN_FIREBASE_CONFIG : null;
  const fromWin = (rawWin && typeof rawWin === 'object' && (typeof Element === 'undefined' || !(rawWin instanceof Element))) ? rawWin : null;
  const cfg = fromWin || FIREBASE_WEB_CONFIG;
  if (cfg && typeof cfg === 'object' && cfg.apiKey && cfg.projectId) return cfg;
  return null;
}

export function isCloudConfigured() {
  if (_firebaseAdapterOverride) return true;
  return isCloudOriginSupported() && !!getEffectiveFirebaseConfig();
}

function _mapAuthUser(u) {
  if (!u) return null;
  const providerIds = Array.isArray(u.providerData)
    ? u.providerData.map(p => p && p.providerId).filter(Boolean)
    : [];
  return {
    uid: u.uid,
    email: u.email || '',
    displayName: u.displayName || '',
    photoURL: u.photoURL || '',
    providerIds
  };
}

export async function getFirebaseAdapter() {
  if (_firebaseAdapterOverride) return _firebaseAdapterOverride;
  if (!isCloudConfigured()) {
    throw new Error('Firebase no está configurado en este entorno.');
  }
  if (_liveAdapterPromise) return _liveAdapterPromise;

  _liveAdapterPromise = (async () => {
    const cfg = getEffectiveFirebaseConfig();
    const base = `https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSION}`;
    const [appMod, authMod, fsMod] = await Promise.all([
      import(`${base}/firebase-app.js`),
      import(`${base}/firebase-auth.js`),
      import(`${base}/firebase-firestore.js`)
    ]);

    const app = appMod.getApps().length ? appMod.getApps()[0] : appMod.initializeApp(cfg);
    const auth = authMod.getAuth(app);
    const db = fsMod.getFirestore(app);

    const isLocalHost = typeof window !== 'undefined' && window.location && (
      window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    );
    const useEmulator = isLocalHost && (
      window.CATAN_USE_EMULATOR ||
      (window.location.search && window.location.search.includes('emulator=1'))
    );
    if (useEmulator) {
      try { authMod.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true }); } catch (_) {}
      try { fsMod.connectFirestoreEmulator(db, '127.0.0.1', 8080); } catch (_) {}
    }

    const googleProvider = new authMod.GoogleAuthProvider();
    googleProvider.setCustomParameters({ prompt: 'select_account' });

    const BATCH_LIMIT = 450;

    async function commitOpsInChunks(uid, ops) {
      for (let i = 0; i < ops.length; i += BATCH_LIMIT) {
        const chunk = ops.slice(i, i + BATCH_LIMIT);
        const batch = fsMod.writeBatch(db);
        for (const op of chunk) {
          const ref = op.col === '__profile'
            ? fsMod.doc(db, 'users', uid)
            : fsMod.doc(db, 'users', uid, op.col, op.docId);
          if (op.hardDelete) {
            batch.delete(ref);
          } else {
            batch.set(ref, op.data, { merge: false });
          }
        }
        await batch.commit();
      }
    }

    return {
      onAuthStateChanged(cb) {
        return authMod.onAuthStateChanged(auth, (u) => cb(_mapAuthUser(u)));
      },
      async checkRedirectResult() {
        try {
          const res = await authMod.getRedirectResult(auth);
          return res && res.user ? _mapAuthUser(res.user) : null;
        } catch (_) {
          return null;
        }
      },
      async signInWithGoogle() {
        if (isNativeCapacitor()) {
          const nativeRes = await nativeSignInWithGoogle();
          if (!nativeRes || !nativeRes.idToken) {
            const err = new Error('El inicio de sesión nativo con Google no está disponible.');
            err.code = 'auth/operation-not-supported-in-this-environment';
            throw err;
          }
          try {
            const cred = authMod.GoogleAuthProvider.credential(nativeRes.idToken);
            const res = await authMod.signInWithCredential(auth, cred);
            return _mapAuthUser(res.user);
          } catch (credErr) {
            await nativeSignOut();
            throw credErr;
          }
        }
        try {
          const res = await authMod.signInWithPopup(auth, googleProvider);
          return _mapAuthUser(res.user);
        } catch (err) {
          const code = err && err.code;
          if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') {
            try { sessionStorage.setItem('catan_auth_redirect_pending', '1'); } catch (_) {}
            await authMod.signInWithRedirect(auth, googleProvider);
            return null;
          }
          throw err;
        }
      },
      async signInWithEmail(email, password) {
        const res = await authMod.signInWithEmailAndPassword(auth, email, password);
        return _mapAuthUser(res.user);
      },
      async signUpWithEmail(email, password) {
        const res = await authMod.createUserWithEmailAndPassword(auth, email, password);
        return _mapAuthUser(res.user);
      },
      async sendPasswordReset(email) {
        await authMod.sendPasswordResetEmail(auth, email);
      },
      async signOut() {
        await nativeSignOut();
        await authMod.signOut(auth);
      },
      async fetchProfileDoc(uid) {
        const snap = await fsMod.getDoc(fsMod.doc(db, 'users', uid));
        return snap.exists() ? snap.data() : null;
      },
      async saveProfileDoc(uid, data) {
        await fsMod.setDoc(fsMod.doc(db, 'users', uid), data, { merge: false });
      },
      async fetchCollection(uid, col, sinceIso = null) {
        const colRef = fsMod.collection(db, 'users', uid, col);
        const q = sinceIso
          ? fsMod.query(colRef, fsMod.where('updatedAt', '>', sinceIso), fsMod.orderBy('updatedAt', 'asc'))
          : colRef;
        const snap = await fsMod.getDocs(q);
        const out = [];
        snap.forEach(docSnap => {
          const d = docSnap.data();
          if (d) out.push({ ...d, id: d.id || docSnap.id });
        });
        return out;
      },
      async batchWriteOps(uid, ops) {
        if (!Array.isArray(ops) || ops.length === 0) return;
        await commitOpsInChunks(uid, ops);
      },
      async deleteAllUserDocs(uid) {
        const ops = [];
        for (const col of ['players', 'groups', 'games']) {
          const snap = await fsMod.getDocs(fsMod.collection(db, 'users', uid, col));
          snap.forEach(docSnap => ops.push({ col, docId: docSnap.id, hardDelete: true }));
        }
        ops.push({ col: '__profile', docId: uid, hardDelete: true });
        await commitOpsInChunks(uid, ops);
      },
      needsRecentLogin(maxAgeMs = 4 * 60 * 1000) {
        const u = auth.currentUser;
        if (!u || !u.metadata || !u.metadata.lastSignInTime) return true;
        const ts = Date.parse(u.metadata.lastSignInTime);
        if (!Number.isFinite(ts)) return true;
        return (Date.now() - ts) > maxAgeMs;
      },
      async reauthenticate({ password = null } = {}) {
        const u = auth.currentUser;
        if (!u) throw new Error('No hay usuario autenticado.');
        const providers = Array.isArray(u.providerData)
          ? u.providerData.map(p => p && p.providerId).filter(Boolean)
          : [];
        if (providers.includes('password') || password) {
          if (!password) {
            const err = new Error('Se requiere tu contraseña actual para confirmar la eliminación.');
            err.code = 'auth/missing-password';
            throw err;
          }
          const cred = authMod.EmailAuthProvider.credential(u.email, password);
          await authMod.reauthenticateWithCredential(u, cred);
          return true;
        }
        if (isNativeCapacitor()) {
          const nativeRes = await nativeSignInWithGoogle();
          if (!nativeRes || !nativeRes.idToken) {
            const err = new Error('La reautenticación nativa con Google no está disponible.');
            err.code = 'auth/operation-not-supported-in-this-environment';
            throw err;
          }
          const cred = authMod.GoogleAuthProvider.credential(nativeRes.idToken);
          await authMod.reauthenticateWithCredential(u, cred);
          return true;
        }
        await authMod.reauthenticateWithPopup(u, googleProvider);
        return true;
      },
      async deleteAccount() {
        if (!auth.currentUser) throw new Error('No hay usuario autenticado.');
        await authMod.deleteUser(auth.currentUser);
      }
    };
  })().catch((err) => {
    _liveAdapterPromise = null;
    throw err;
  });

  return _liveAdapterPromise;
}
