import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

export default function Login() {
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { signInWithGoogle, user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/dashboard';

  // No automatic redirect on login

  const handleGoogleSignIn = async () => {
    if (loading) return;
    setError('');
    setLoading(true);
    console.log('[Login] handleGoogleSignIn triggered');

    try {
      const result = await signInWithGoogle();
      console.log('[Login] signInWithGoogle resolved:', result?.user?.email);
      // Stay on current page / modal
    } catch (err) {
      const code = err?.code || 'unknown';
      const msg  = err?.message || String(err);
      console.error('[Login] Error code:', code);
      console.error('[Login] Error message:', msg);

      // Human-readable explanations
      const explanations = {
        'auth/unauthorized-domain':   '⛔ Your domain is not authorized. Go to Firebase Console → Authentication → Settings → Authorized Domains and add "127.0.0.1" and "localhost".',
        'auth/operation-not-allowed': '⛔ Google Sign-In is not enabled. Go to Firebase Console → Authentication → Sign-in Method → Enable Google.',
        'auth/popup-blocked':         '⛔ Popup was blocked by the browser. Allow popups for this site in your browser settings.',
        'auth/popup-closed-by-user':  '⚠️ You closed the Google popup. Please try again.',
        'auth/cancelled-popup-request':'⚠️ Another sign-in popup was already open.',
        'auth/network-request-failed':'⛔ Network error. Check your internet connection.',
        'auth/invalid-api-key':       '⛔ Invalid Firebase API key. Check your firebase.ts config.',
      };

      const friendly = explanations[code] || `Firebase error [${code}]: ${msg}`;
      setError(friendly);
    } finally {
      setLoading(false);
    }
  };

  // Show a spinner while we wait for the initial auth state check
  if (authLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-white/20 border-t-white rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-white/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="w-full max-w-md z-10">
        <Link to="/" className="inline-flex items-center gap-2 text-white/50 hover:text-white transition text-sm mb-8">
          ← Back to Home
        </Link>

        <div className="liquid-glass p-8 sm:p-10">
          <h1 className="font-serif text-5xl italic mb-2">Welcome</h1>
          <p className="text-white/60 mb-8 font-light">Sign in with your Google account to continue.</p>

          {/* Error display — shows EXACT Firebase error code */}
          {error && (
            <div className="mb-6 p-4 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm leading-relaxed">
              {error}
            </div>
          )}

          <button
            id="google-signin-btn"
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full bg-white text-black font-semibold py-3 rounded-full hover:bg-white/90 active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-60 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(255,255,255,0.15)]"
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-black/20 border-t-black rounded-full animate-spin" />
                Signing in…
              </>
            ) : (
              <>
                {/* Official Google G logo */}
                <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                </svg>
                Continue with Google
              </>
            )}
          </button>

          <p className="mt-8 text-center text-xs text-white/30">
            By signing in you agree to our Terms of Service and Privacy Policy.
          </p>
        </div>
      </div>
    </div>
  );
}
