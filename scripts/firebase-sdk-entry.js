// Entry point tree-shaken para empaquetar Firebase SDK localmente en vendor/firebase-sdk.js
// Evita cargas de scripts remotos desde https://www.gstatic.com (P0 #4).
export { getApps, initializeApp } from 'firebase/app';
export {
  getAuth,
  connectAuthEmulator,
  GoogleAuthProvider,
  EmailAuthProvider,
  onAuthStateChanged,
  getRedirectResult,
  signInWithCredential,
  signInWithPopup,
  signInWithRedirect,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  deleteUser
} from 'firebase/auth';
export {
  getFirestore,
  connectFirestoreEmulator,
  writeBatch,
  doc,
  getDoc,
  setDoc,
  collection,
  query,
  where,
  orderBy,
  getDocs
} from 'firebase/firestore';
