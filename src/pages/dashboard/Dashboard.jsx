import React from 'react';
import { motion } from 'motion/react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { LogOut, User, Home, Settings, ArrowUpRight } from 'lucide-react';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  const displayName = user?.displayName || user?.email?.split('@')[0] || 'User';

  return (
    <div className="min-h-screen bg-black text-white p-4 sm:p-8 flex flex-col md:flex-row gap-8">
      {/* Sidebar */}
      <motion.aside 
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="liquid-glass w-full md:w-64 flex flex-col p-6 rounded-2xl h-auto md:min-h-[calc(100vh-4rem)]"
      >
        <Link to="/" className="font-serif text-3xl italic mb-12 hover:text-white/80 transition">Usman Raza</Link>
        
        <nav className="flex-1 space-y-2">
          <Link to="/dashboard" className="flex items-center gap-3 bg-white/10 px-4 py-3 rounded-lg text-white font-medium">
            <Home size={18} /> Overview
          </Link>
          <Link to="/profile" className="flex items-center gap-3 hover:bg-white/5 px-4 py-3 rounded-lg text-white/70 hover:text-white transition font-medium">
            <User size={18} /> Profile
          </Link>
        </nav>

        <div className="pt-8 mt-8 border-t border-white/10">
          <div className="flex items-center gap-3 mb-6">
             {user?.photoURL ? (
                 <img src={user.photoURL} alt={displayName} className="size-10 rounded-full object-cover" />
             ) : (
                 <div className="size-10 rounded-full bg-white text-black flex items-center justify-center font-serif text-xl italic font-bold">
                     {displayName.charAt(0).toUpperCase()}
                 </div>
             )}
             <div className="overflow-hidden">
                 <p className="font-medium truncate">{displayName}</p>
                 <p className="text-xs text-white/50 truncate">{user?.email}</p>
             </div>
          </div>
          <button onClick={handleLogout} className="flex items-center gap-3 text-red-400 hover:text-red-300 transition w-full px-4 py-2 text-sm font-medium">
            <LogOut size={18} /> Sign Out
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <motion.main 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex-1"
      >
        <header className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.32em] text-white/50 mb-2">Dashboard</p>
          <h1 className="font-serif text-5xl italic">Welcome back, {displayName.split(' ')[0]}</h1>
        </header>

        <div className="grid gap-6 md:grid-cols-3 mb-12">
            {[
              { label: 'Active Projects', value: '2', trend: '+1 this month' },
              { label: 'Unread Messages', value: '5', trend: 'From last week' },
              { label: 'Account Status', value: 'Pro', trend: 'Active' },
            ].map((stat, i) => (
                <motion.div 
                  key={stat.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + i * 0.1 }}
                  className="liquid-glass p-6 rounded-2xl hover:scale-[1.02] transition-transform"
                >
                    <p className="text-xs uppercase tracking-widest text-white/50 mb-4 font-semibold">{stat.label}</p>
                    <p className="font-serif text-4xl italic mb-2">{stat.value}</p>
                    <p className="text-xs text-white/40">{stat.trend}</p>
                </motion.div>
            ))}
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="liquid-glass p-8 rounded-2xl"
        >
            <h2 className="font-serif text-3xl italic mb-6">Recent Activity</h2>
            <div className="space-y-6">
                {[
                    { title: 'Logged in with Google', time: 'Just now' },
                    { title: 'Project "Finlytic" started', time: '2 hours ago' },
                    { title: 'New message from Usman', time: 'Yesterday' },
                ].map((act, i) => (
                    <div key={i} className="flex items-center justify-between border-b border-white/5 pb-4 last:border-0 last:pb-0">
                        <div className="flex items-center gap-4">
                            <div className="size-2 rounded-full bg-white/30" />
                            <p className="text-white/80">{act.title}</p>
                        </div>
                        <span className="text-sm text-white/40">{act.time}</span>
                    </div>
                ))}
            </div>
        </motion.div>
      </motion.main>
    </div>
  );
}
