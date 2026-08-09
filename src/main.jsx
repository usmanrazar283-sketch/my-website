import React, { Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'motion/react';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import WhatsAppButton from './components/WhatsAppButton';
import './styles.css';

// ─── Lazy-loaded pages ────────────────────────────────────────────────────────
const LandingPage       = lazy(() => import('./pages/LandingPage'));
const Login             = lazy(() => import('./pages/auth/Login'));
const Register          = lazy(() => import('./pages/auth/Register'));
const ForgotPassword    = lazy(() => import('./pages/auth/ForgotPassword'));
const ResetPassword     = lazy(() => import('./pages/auth/ResetPassword'));
const Dashboard         = lazy(() => import('./pages/dashboard/Dashboard'));
const Profile           = lazy(() => import('./pages/dashboard/Profile'));
const FirebaseDiagnostics = lazy(() => import('./pages/FirebaseDiagnostics'));

// ─── Loading spinner ──────────────────────────────────────────────────────────
const PageLoader = () => (
  <div className="min-h-screen bg-black flex items-center justify-center">
    <div className="w-16 h-16 border-4 border-white/20 border-t-white rounded-full animate-spin" />
  </div>
);

// ─── Routes with animation ────────────────────────────────────────────────────
const AnimatedRoutes = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        {/* Public */}
        <Route path="/"               element={<LandingPage />} />
        <Route path="/login"          element={<Login />} />
        <Route path="/register"       element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* Protected */}
        <Route path="/dashboard" element={
          <ProtectedRoute><Dashboard /></ProtectedRoute>
        } />
        <Route path="/profile" element={
          <ProtectedRoute><Profile /></ProtectedRoute>
        } />

        {/* Diagnostics — remove after auth is confirmed working */}
        <Route path="/firebase-diagnostics" element={<FirebaseDiagnostics />} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  );
};

// ─── App root ─────────────────────────────────────────────────────────────────
function App() {
  return (
    <AuthProvider>
        <BrowserRouter basename="/my-website">
        <Suspense fallback={<PageLoader />}>
          <AnimatedRoutes />
          <WhatsAppButton />
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  );
}

createRoot(document.getElementById('root')).render(<App />);
