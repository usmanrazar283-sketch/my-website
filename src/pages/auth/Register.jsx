import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { ArrowUpRight, ArrowLeft, Eye, EyeOff } from 'lucide-react';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { register } = useAuth();
  const navigate = useNavigate();

  const getPasswordStrength = (pass) => {
      let score = 0;
      if (!pass) return { score: 0, text: '', color: 'bg-white/10' };
      if (pass.length > 6) score += 1;
      if (pass.length > 10) score += 1;
      if (/[A-Z]/.test(pass)) score += 1;
      if (/[0-9]/.test(pass)) score += 1;
      if (/[^A-Za-z0-9]/.test(pass)) score += 1;

      if (score <= 2) return { score, text: 'Weak', color: 'bg-red-500' };
      if (score <= 4) return { score, text: 'Good', color: 'bg-yellow-500' };
      return { score, text: 'Strong', color: 'bg-green-500' };
  }

  const strength = getPasswordStrength(password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!name || !email || !password) {
      setError('Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      await register(name, email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Failed to create account.');
    } finally {
      setLoading(false);
    }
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
        <Link to="/" className="inline-flex items-center gap-2 text-white/50 hover:text-white transition text-sm mb-8">
          <ArrowLeft size={16} /> Back to Home
        </Link>
        
        <div className="liquid-glass p-8 sm:p-10">
          <h1 className="font-serif text-5xl italic mb-2">Create Account</h1>
          <p className="text-white/60 mb-8 font-light">Join us to experience the premium web.</p>

          {error && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mb-6 p-3 rounded-md bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
              {error}
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs uppercase tracking-widest text-white/50 mb-2 font-semibold">Full Name</label>
              <input 
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-white/30 transition placeholder:text-white/20"
                placeholder="Usman Raza"
              />
            </div>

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
            
            <div>
              <label className="block text-xs uppercase tracking-widest text-white/50 mb-2 font-semibold">Password</label>
              <div className="relative">
                <input 
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-white/30 transition placeholder:text-white/20 pr-10"
                  placeholder="••••••••"
                />
                <button 
                  type="button" 
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white transition"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              
              {/* Password Strength Indicator */}
              <div className="mt-3 flex items-center gap-2">
                <div className="flex-1 flex gap-1 h-1">
                    {[1,2,3,4,5].map(i => (
                        <div key={i} className={`flex-1 rounded-full ${i <= strength.score ? strength.color : 'bg-white/10'} transition-colors duration-300`} />
                    ))}
                </div>
                <span className="text-[10px] text-white/50 uppercase tracking-wider w-12 text-right">{strength.text}</span>
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-white text-black font-medium py-3 rounded-full hover:bg-white/90 transition flex items-center justify-center gap-2 mt-4 disabled:opacity-70 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(255,255,255,0.1)]"
            >
              {loading ? 'Creating Account...' : 'Sign Up'}
              {!loading && <ArrowUpRight size={16} />}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-white/50">
            Already have an account? <Link to="/login" className="text-white hover:underline transition">Sign in</Link>
          </p>
        </div>
      </div>
    </motion.div>
  );
}
