import React, { useState, useEffect } from 'react';
import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  onAuthStateChanged,
  signOut
} from 'firebase/auth';

// ─── Paste your exact config here ───────────────────────────────────────────
const firebaseConfig = {
  apiKey: "AIzaSyCD-xC-UnXVmrgPr71BXeGgtmwhd1lzuEI",
  authDomain: "gen-lang-client-0738785796.firebaseapp.com",
  projectId: "gen-lang-client-0738785796",
  storageBucket: "gen-lang-client-0738785796.firebasestorage.app",
  messagingSenderId: "948674757854",
  appId: "1:948674757854:web:d7f6752133b9bcbdfcae4f"
};
// ─────────────────────────────────────────────────────────────────────────────

function Check({ label, status, detail }) {
  const color = status === 'ok' ? '#4ade80' : status === 'fail' ? '#f87171' : '#facc15';
  const icon = status === 'ok' ? '✅' : status === 'fail' ? '❌' : '⏳';
  return (
    <div style={{ marginBottom: 12, padding: '10px 14px', background: 'rgba(255,255,255,0.05)', borderRadius: 8, borderLeft: `3px solid ${color}` }}>
      <div style={{ fontWeight: 600, color }}>{icon} {label}</div>
      {detail && <div style={{ marginTop: 4, fontSize: 13, color: '#a3a3a3', wordBreak: 'break-all' }}>{detail}</div>}
    </div>
  );
}

export default function FirebaseDiagnostics() {
  const [checks, setChecks] = useState([]);
  const [authState, setAuthState] = useState('checking...');
  const [signInResult, setSignInResult] = useState(null);
  const [signInLoading, setSignInLoading] = useState(false);

  const addCheck = (label, status, detail) => {
    setChecks(prev => [...prev.filter(c => c.label !== label), { label, status, detail }]);
  };

  useEffect(() => {
    // ── Check 1: Firebase app initializes ────────────────────────────────────
    let app, auth;
    try {
      const existing = getApps().find(a => a.options.appId === firebaseConfig.appId);
      app = existing || initializeApp(firebaseConfig, 'diagnostic-' + Date.now());
      auth = getAuth(app);
      addCheck('Firebase App Initialized', 'ok', `App name: ${app.name}`);
    } catch (e) {
      addCheck('Firebase App Initialized', 'fail', e.message);
      return;
    }

    // ── Check 2: API Key format ───────────────────────────────────────────────
    if (firebaseConfig.apiKey && firebaseConfig.apiKey.startsWith('AIza')) {
      addCheck('API Key Format', 'ok', firebaseConfig.apiKey.slice(0, 10) + '...');
    } else {
      addCheck('API Key Format', 'fail', 'API key does not start with "AIza" — check your config');
    }

    // ── Check 3: Auth Domain ──────────────────────────────────────────────────
    if (firebaseConfig.authDomain && firebaseConfig.authDomain.includes('.firebaseapp.com')) {
      addCheck('Auth Domain Format', 'ok', firebaseConfig.authDomain);
    } else {
      addCheck('Auth Domain Format', 'fail', `Unexpected authDomain: ${firebaseConfig.authDomain}`);
    }

    // ── Check 4: Current host vs authorized domains ───────────────────────────
    const currentHost = window.location.hostname;
    const currentOrigin = window.location.origin;
    addCheck(
      'Current Browser Host',
      currentHost === 'localhost' || currentHost === '127.0.0.1' ? 'ok' : 'warn',
      `Host: ${currentHost} | Origin: ${currentOrigin}\n⚠️ Make sure "${currentHost}" is in Firebase Console → Authentication → Settings → Authorized Domains`
    );

    // ── Check 5: Google Provider ──────────────────────────────────────────────
    let provider;
    try {
      provider = new GoogleAuthProvider();
      provider.addScope('email');
      provider.addScope('profile');
      provider.setCustomParameters({ prompt: 'select_account' });
      addCheck('GoogleAuthProvider Created', 'ok', 'Provider instantiated with email + profile scopes');
    } catch (e) {
      addCheck('GoogleAuthProvider Created', 'fail', e.message);
    }

    // ── Check 6: Auth state observer ─────────────────────────────────────────
    try {
      const unsub = onAuthStateChanged(auth, (user) => {
        if (user) {
          setAuthState(`Signed in as: ${user.displayName} (${user.email})`);
          addCheck('Auth State Observer', 'ok', `Current user: ${user.email}`);
        } else {
          setAuthState('No user signed in');
          addCheck('Auth State Observer', 'ok', 'Observer active. No user currently signed in.');
        }
      }, (err) => {
        setAuthState('Observer error: ' + err.message);
        addCheck('Auth State Observer', 'fail', err.code + ': ' + err.message);
      });
      return () => unsub();
    } catch (e) {
      addCheck('Auth State Observer', 'fail', e.message);
    }
  }, []);

  const handleTestSignIn = async () => {
    setSignInLoading(true);
    setSignInResult(null);
    try {
      const existing = getApps().find(a => a.options.apiKey === firebaseConfig.apiKey);
      const app = existing || initializeApp(firebaseConfig, 'diag-signin-' + Date.now());
      const auth = getAuth(app);
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });

      addCheck('Sign-In Attempt', 'warn', 'Opening Google popup...');
      console.log('[DIAG] Calling signInWithPopup...');
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      console.log('[DIAG] SUCCESS:', user);
      addCheck('Sign-In Attempt', 'ok', `Logged in as: ${user.displayName} | ${user.email} | uid: ${user.uid}`);
      setSignInResult({ success: true, user: { name: user.displayName, email: user.email, photo: user.photoURL } });
    } catch (err) {
      console.error('[DIAG] SIGN-IN ERROR:', err);
      const msg = `Code: ${err.code}\nMessage: ${err.message}`;
      addCheck('Sign-In Attempt', 'fail', msg);
      setSignInResult({ success: false, code: err.code, message: err.message });

      // ── Explain common error codes ────────────────────────────────────────
      const fixes = {
        'auth/unauthorized-domain': '🔧 FIX: Go to Firebase Console → Authentication → Settings → Authorized Domains → Add "localhost" and "127.0.0.1"',
        'auth/operation-not-allowed': '🔧 FIX: Go to Firebase Console → Authentication → Sign-in Method → Enable "Google" provider',
        'auth/popup-blocked': '🔧 FIX: Your browser blocked the popup. Allow popups for localhost in browser settings.',
        'auth/popup-closed-by-user': '🔧 FIX: You closed the popup before completing sign-in. Try again.',
        'auth/cancelled-popup-request': '🔧 FIX: Multiple popup requests fired. Ignore and try again.',
        'auth/network-request-failed': '🔧 FIX: Network error. Check your internet connection.',
        'auth/invalid-api-key': '🔧 FIX: Your Firebase API key is invalid. Check your firebaseConfig.',
        'auth/app-deleted': '🔧 FIX: Firebase app was deleted. Refresh the page.',
      };

      const fix = fixes[err.code];
      if (fix) addCheck('Suggested Fix', 'warn', fix);
    } finally {
      setSignInLoading(false);
    }
  };

  const style = {
    page: { background: '#0a0a0a', color: '#fff', minHeight: '100vh', padding: 24, fontFamily: 'monospace' },
    h1: { fontSize: 24, fontWeight: 700, marginBottom: 4, color: '#fff' },
    sub: { color: '#666', marginBottom: 24, fontSize: 14 },
    section: { marginBottom: 32 },
    sectionTitle: { fontSize: 14, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#555', marginBottom: 12 },
    btn: { background: '#fff', color: '#000', border: 'none', borderRadius: 999, padding: '12px 28px', fontSize: 14, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10 },
    authState: { padding: '10px 14px', background: 'rgba(255,255,255,0.05)', borderRadius: 8, color: '#a3a3a3', fontSize: 13, marginBottom: 16 },
    result: (ok) => ({ marginTop: 16, padding: 16, borderRadius: 8, background: ok ? 'rgba(74,222,128,0.08)' : 'rgba(248,113,113,0.08)', border: `1px solid ${ok ? '#4ade8040' : '#f8717140'}` }),
  };

  return (
    <div style={style.page}>
      <h1 style={style.h1}>🔥 Firebase Auth Diagnostics</h1>
      <p style={style.sub}>Running automated checks on your Firebase configuration...</p>

      <div style={style.section}>
        <div style={style.sectionTitle}>Configuration Checks</div>
        {checks.filter(c => c.label !== 'Sign-In Attempt' && c.label !== 'Suggested Fix').map(c => (
          <Check key={c.label} {...c} />
        ))}
      </div>

      <div style={style.section}>
        <div style={style.sectionTitle}>Live Auth State</div>
        <div style={style.authState}>{authState}</div>
      </div>

      <div style={style.section}>
        <div style={style.sectionTitle}>Test Google Sign-In</div>
        <p style={{ color: '#666', fontSize: 13, marginBottom: 12 }}>
          Click below to test the real popup. Any Firebase error code will appear instantly.
        </p>
        <button style={style.btn} onClick={handleTestSignIn} disabled={signInLoading}>
          <svg style={{ height: 18, width: 18 }} viewBox="0 0 24 24">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
          </svg>
          {signInLoading ? 'Opening popup...' : 'Test: Continue with Google'}
        </button>

        {checks.filter(c => c.label === 'Sign-In Attempt' || c.label === 'Suggested Fix').map(c => (
          <div key={c.label} style={{ marginTop: 12 }}>
            <Check {...c} />
          </div>
        ))}

        {signInResult && (
          <div style={style.result(signInResult.success)}>
            {signInResult.success ? (
              <div>
                <div style={{ color: '#4ade80', fontWeight: 700, marginBottom: 8 }}>✅ SIGN-IN SUCCESS</div>
                {signInResult.user.photo && <img src={signInResult.user.photo} style={{ width: 48, height: 48, borderRadius: '50%', marginBottom: 8 }} alt="avatar" />}
                <div style={{ fontSize: 13, color: '#a3a3a3' }}>Name: {signInResult.user.name}</div>
                <div style={{ fontSize: 13, color: '#a3a3a3' }}>Email: {signInResult.user.email}</div>
              </div>
            ) : (
              <div>
                <div style={{ color: '#f87171', fontWeight: 700, marginBottom: 8 }}>❌ SIGN-IN FAILED</div>
                <div style={{ fontSize: 13, color: '#f87171' }}>Code: <strong>{signInResult.code}</strong></div>
                <div style={{ fontSize: 12, color: '#a3a3a3', marginTop: 4, wordBreak: 'break-all' }}>{signInResult.message}</div>
              </div>
            )}
          </div>
        )}
      </div>

      <div style={style.section}>
        <div style={style.sectionTitle}>Manual Checklist</div>
        {[
          ['Firebase Console → Authentication → Sign-in Method', 'Is "Google" enabled? It must be turned ON.'],
          ['Firebase Console → Authentication → Settings → Authorized Domains', 'Does the list contain "localhost"? Add it if missing.'],
          ['Firebase Console → Project Settings → General', 'Is your Web App registered and apiKey/appId correct?'],
          ['Browser Settings', 'Are popups allowed for localhost? Check browser settings (popups should not be blocked).'],
          ['Browser Console', 'Open DevTools (F12) → Console tab and look for red errors when clicking the button.'],
        ].map(([title, desc]) => (
          <div key={title} style={{ marginBottom: 10, padding: '10px 14px', background: 'rgba(255,255,255,0.03)', borderRadius: 8, borderLeft: '3px solid #555' }}>
            <div style={{ fontWeight: 600, fontSize: 13 }}>📋 {title}</div>
            <div style={{ fontSize: 12, color: '#666', marginTop: 3 }}>{desc}</div>
          </div>
        ))}
      </div>

      <div style={{ color: '#333', fontSize: 12, marginTop: 32 }}>
        Project ID: {firebaseConfig.projectId} | AuthDomain: {firebaseConfig.authDomain}
      </div>
    </div>
  );
}
