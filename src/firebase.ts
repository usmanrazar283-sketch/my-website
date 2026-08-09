import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCD-xC-UnXVmrgPr71BXeGgtmwhd1lzuEI",
  authDomain: "gen-lang-client-0738785796.firebaseapp.com",
  projectId: "gen-lang-client-0738785796",
  storageBucket: "gen-lang-client-0738785796.firebasestorage.app",
  messagingSenderId: "948674757854",
  appId: "1:948674757854:web:d7f6752133b9bcbdfcae4f"
};

// Prevent "Firebase App named '[DEFAULT]' already exists" error on HMR
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);

export const googleProvider = new GoogleAuthProvider();
googleProvider.addScope('email');
googleProvider.addScope('profile');
// Force Google to show account selector every time
googleProvider.setCustomParameters({ prompt: 'select_account' });
