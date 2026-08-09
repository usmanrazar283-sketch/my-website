import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  updateProfile as fbUpdateProfile,
  updateEmail as fbUpdateEmail,
  updatePassword as fbUpdatePassword,
  EmailAuthProvider,
  reauthenticateWithCredential,
} from 'firebase/auth';
import { auth, googleProvider } from '../firebase';

// ─── Types ────────────────────────────────────────────────────────────────────
const AuthContext = React.createContext(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}

// ─── Provider ─────────────────────────────────────────────────────────────────
export function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined); // undefined = not yet known
  const [authError, setAuthError] = useState(null);

  useEffect(() => {
    console.log('[Auth] Subscribing to onAuthStateChanged');
    const unsub = onAuthStateChanged(
      auth,
      (firebaseUser) => {
        console.log('[Auth] State changed:', firebaseUser ? `uid=${firebaseUser.uid}` : 'null');
        setUser(firebaseUser ?? null);
        setAuthError(null);
      },
      (err) => {
        console.error('[Auth] onAuthStateChanged error:', err);
        setAuthError(err);
        setUser(null);
      }
    );
    return () => {
      console.log('[Auth] Unsubscribing');
      unsub();
    };
  }, []);

  async function signInWithGoogle() {
    console.log('[Auth] signInWithGoogle called');
    console.log('[Auth] auth instance:', auth);
    console.log('[Auth] current auth.app.options:', auth.app.options);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      console.log('[Auth] signInWithPopup SUCCESS:', result.user.email);
      return result;
    } catch (err) {
      console.error('[Auth] signInWithPopup FAILED');
      console.error('[Auth]   code:', err.code);
      console.error('[Auth]   message:', err.message);
      console.error('[Auth]   full error:', err);
      throw err;
    }
  }

  async function logout() {
    console.log('[Auth] logout called');
    try {
      await signOut(auth);
      console.log('[Auth] logout SUCCESS');
    } catch (err) {
      console.error('[Auth] logout FAILED:', err);
      throw err;
    }
  }

  async function updateUserProfile({ name, email }) {
    console.log('[Auth] updateUserProfile called', { name, email });
    const currentUser = auth.currentUser;
    if (!currentUser) throw new Error('No user logged in');
    try {
      if (name && name !== currentUser.displayName) {
        await fbUpdateProfile(currentUser, { displayName: name });
      }
      console.log('[Auth] updateUserProfile SUCCESS');
    } catch (err) {
      console.error('[Auth] updateUserProfile FAILED:', err);
      throw err;
    }
  }

  async function changePassword(currentPassword, newPassword) {
    console.log('[Auth] changePassword called');
    const currentUser = auth.currentUser;
    if (!currentUser) throw new Error('No user logged in');
    try {
      const credential = EmailAuthProvider.credential(currentUser.email, currentPassword);
      await reauthenticateWithCredential(currentUser, credential);
      await fbUpdatePassword(currentUser, newPassword);
      console.log('[Auth] changePassword SUCCESS');
    } catch (err) {
      console.error('[Auth] changePassword FAILED:', err);
      throw err;
    }
  }

  // user === undefined means Firebase hasn't responded yet (initial load)
  const loading = user === undefined;

  const value = {
    user: user ?? null,
    loading,
    authError,
    signInWithGoogle,
    logout,
    updateProfile: updateUserProfile,
    changePassword,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
