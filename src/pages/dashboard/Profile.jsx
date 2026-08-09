import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { LogOut, User, Home, ArrowUpRight } from 'lucide-react';

export default function Profile() {
  const { user, logout, updateProfile, changePassword } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.displayName || '');
  const [email, setEmail] = useState(user?.email || '');
  
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const [profileMessage, setProfileMessage] = useState('');
  const [passwordMessage, setPasswordMessage] = useState('');

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleUpdateProfile = async (e) => {
      e.preventDefault();
      try {
          await updateProfile({ name, email });
          setProfileMessage({ type: 'success', text: 'Profile updated successfully' });
      } catch (err) {
          setProfileMessage({ type: 'error', text: 'Failed to update profile' });
      }
      setTimeout(() => setProfileMessage(''), 3000);
  }

  const handleChangePassword = async (e) => {
      e.preventDefault();
      if(!currentPassword || !newPassword) return;
      try {
          await changePassword(currentPassword, newPassword);
          setPasswordMessage({ type: 'success', text: 'Password changed successfully' });
          setCurrentPassword('');
          setNewPassword('');
      } catch (err) {
          setPasswordMessage({ type: 'error', text: err.message });
      }
      setTimeout(() => setPasswordMessage(''), 3000);
  }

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
          <Link to="/dashboard" className="flex items-center gap-3 hover:bg-white/5 px-4 py-3 rounded-lg text-white/70 hover:text-white transition font-medium">
            <Home size={18} /> Overview
          </Link>
          <Link to="/profile" className="flex items-center gap-3 bg-white/10 px-4 py-3 rounded-lg text-white font-medium">
            <User size={18} /> Profile
          </Link>
        </nav>

        <div className="pt-8 mt-8 border-t border-white/10">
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
        className="flex-1 max-w-3xl"
      >
        <header className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.32em] text-white/50 mb-2">Settings</p>
          <h1 className="font-serif text-5xl italic">Profile Details</h1>
        </header>

        <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="liquid-glass p-8 rounded-2xl mb-8"
        >
            <h2 className="font-serif text-3xl italic mb-6">Personal Information</h2>
            
            {profileMessage && (
                <div className={`mb-6 p-3 rounded-md text-sm border ${profileMessage.type === 'success' ? 'bg-green-500/10 border-green-500/20 text-green-400' : 'bg-red-500/10 border-red-500/20 text-red-400'}`}>
                    {profileMessage.text}
                </div>
            )}

            <form onSubmit={handleUpdateProfile} className="space-y-6 max-w-md">
                <div>
                  <label className="block text-xs uppercase tracking-widest text-white/50 mb-2 font-semibold">Full Name</label>
                  <input 
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-white/30 transition placeholder:text-white/20"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-widest text-white/50 mb-2 font-semibold">Email Address</label>
                  <input 
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-white/30 transition placeholder:text-white/20"
                  />
                </div>
                <button type="submit" className="bg-white text-black font-medium py-3 px-8 rounded-full hover:bg-white/90 transition flex items-center justify-center gap-2 mt-4 shadow-[0_0_20px_rgba(255,255,255,0.1)]">
                    Save Changes
                </button>
            </form>
        </motion.div>

        <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="liquid-glass p-8 rounded-2xl"
        >
            <h2 className="font-serif text-3xl italic mb-6">Change Password</h2>
            
            {passwordMessage && (
                <div className={`mb-6 p-3 rounded-md text-sm border ${passwordMessage.type === 'success' ? 'bg-green-500/10 border-green-500/20 text-green-400' : 'bg-red-500/10 border-red-500/20 text-red-400'}`}>
                    {passwordMessage.text}
                </div>
            )}

            <form onSubmit={handleChangePassword} className="space-y-6 max-w-md">
                <div>
                  <label className="block text-xs uppercase tracking-widest text-white/50 mb-2 font-semibold">Current Password</label>
                  <input 
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-white/30 transition"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-widest text-white/50 mb-2 font-semibold">New Password</label>
                  <input 
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-white/30 transition"
                  />
                </div>
                <button type="submit" className="bg-white text-black font-medium py-3 px-8 rounded-full hover:bg-white/90 transition flex items-center justify-center gap-2 mt-4 shadow-[0_0_20px_rgba(255,255,255,0.1)]">
                    Update Password
                </button>
            </form>
        </motion.div>
      </motion.main>
    </div>
  );
}
