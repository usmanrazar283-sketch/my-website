import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ArrowLeft } from 'lucide-react';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email) return;
    
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
    }, 1000);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="min-h-screen bg-black text-white flex items-center justify-center p-4 relative overflow-hidden"
    >
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-white/5 rounded-full blur-[100px] pointer-events-none" />
      
      <div className="w-full max-w-md z-10">
        <Link to="/login" className="inline-flex items-center gap-2 text-white/50 hover:text-white transition text-sm mb-8">
          <ArrowLeft size={16} /> Back to Login
        </Link>
        
        <div className="liquid-glass p-8 sm:p-10">
          <h1 className="font-serif text-5xl italic mb-2">Reset Password</h1>
          
          {!submitted ? (
            <>
              <p className="text-white/60 mb-8 font-light">Enter your email and we'll send you a link to reset your password.</p>
              
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-xs uppercase tracking-widest text-white/50 mb-2 font-semibold">Email Address</label>
                  <input 
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-white/30 transition placeholder:text-white/20"
                    placeholder="you@example.com"
                  />
                </div>

                <button 
                  type="submit" 
                  disabled={loading || !email}
                  className="w-full bg-white text-black font-medium py-3 rounded-full hover:bg-white/90 transition flex items-center justify-center gap-2 mt-4 disabled:opacity-70 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(255,255,255,0.1)]"
                >
                  {loading ? 'Sending...' : 'Send Reset Link'}
                  {!loading && <ArrowUpRight size={16} />}
                </button>
              </form>
            </>
          ) : (
             <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-4">
                <div className="size-16 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-6">
                    <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 19v-8.93a2 2 0 01.89-1.664l7-4.666a2 2 0 012.22 0l7 4.666A2 2 0 0121 10.07V19M3 19a2 2 0 002 2h14a2 2 0 002-2M3 19l6.75-4.5M21 19l-6.75-4.5M3 10l6.75 4.5M21 10l-6.75 4.5m0 0l-1.14.76a2 2 0 01-2.22 0l-1.14-.76" />
                    </svg>
                </div>
                <h3 className="font-serif text-3xl italic mb-3">Check your email</h3>
                <p className="text-white/60 mb-8 font-light">We sent a password reset link to <br/> <span className="text-white">{email}</span></p>
                <Link to="/reset-password">
                  <span className="text-sm text-white/50 hover:text-white transition">(Simulate Reset Link Click)</span>
                </Link>
             </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
