import React, { useState } from 'react';
import { Mail, Lock, User, X, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (email: string, userName?: string) => void;
}

export default function AuthModal({ isOpen, onClose, onLoginSuccess }: AuthModalProps) {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || (isRegister && !name)) {
      setErrorMsg('Please fill in all fields with valid information.');
      return;
    }

    setErrorMsg('');
    
    try {
      const response = await fetch('/api/signin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email,
          name: isRegister ? name : undefined
        })
      });

      if (!response.ok) {
        throw new Error('Sign in failed');
      }

      const data = await response.json();
      setIsSuccess(true);

      setTimeout(() => {
        onLoginSuccess(data.user.email, data.user.name);
        setIsSuccess(false);
        onClose();
        // Reset forms
        setEmail('');
        setPassword('');
        setName('');
      }, 1000);
    } catch (error) {
      console.error(error);
      setErrorMsg('Failed to connect to the server.');
      setIsSuccess(false);
    }
  };

  return (
    <div id="auth-modal-overlay" className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <AnimatePresence mode="wait">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.3 }}
          className="relative bg-[#FFF8E7] rounded-3xl overflow-hidden max-w-md w-full shadow-2xl border border-[#C68B59]/20"
        >
          {/* Top Decorative Banner */}
          <div className="bg-[#2C1E16] px-6 py-8 text-center relative overflow-hidden bg-grain">
            <div className="absolute top-2 right-2">
              <button
                id="btn-close-auth"
                onClick={onClose}
                className="text-white/60 hover:text-[#FFF8E7] transition-all bg-white/5 hover:bg-white/10 p-1.5 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <h3 className="font-serif text-3xl font-bold text-[#FFF8E7] tracking-tight">
              {isRegister ? 'Create Your Account' : 'Welcome Back'}
            </h3>
            <p className="text-[#F5E6D3]/80 text-sm mt-1.5 font-sans">
              {isRegister ? 'Join the Caffeine Club for exclusive perks' : 'Enter your coordinates to fetch fresh brews'}
            </p>
          </div>

          {/* Form Area */}
          <div className="p-6 sm:p-8">
            {isSuccess ? (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center py-8 text-center"
              >
                <div className="w-16 h-16 bg-[#768F55]/10 rounded-full flex items-center justify-center text-[#768F55] mb-4">
                  <CheckCircle className="w-10 h-10 animate-pulse" />
                </div>
                <h4 className="font-serif text-xl font-bold text-[#3E2723]">Successfully Authorized</h4>
                <p className="text-[#3E2723]/75 mt-2 text-sm leading-relaxed max-w-xs">
                  {isRegister ? 'Preparing your personalized account credentials now...' : 'Authenticating securely. Preparing your fresh menu experience...'}
                </p>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {errorMsg && (
                  <p className="text-red-600 bg-red-50 px-3 py-2 rounded-lg text-xs font-semibold text-center mt-[-10px]">
                    {errorMsg}
                  </p>
                )}

                {isRegister && (
                  <div>
                    <label className="block text-xs font-semibold text-[#3E2723]/80 uppercase tracking-wider mb-1.5">
                      Your Full Name
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#3E2723]/50">
                        <User className="w-4 h-4" />
                      </div>
                      <input
                        id="auth-input-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="John Doe"
                        className="w-full bg-white border border-[#C68B59]/25 text-[#3E2723] rounded-xl pl-10 pr-4 py-2.5 outline-none focus:border-[#C68B59] focus:ring-1 focus:ring-[#C68B59]/40 text-sm transition-all"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-[#3E2723]/80 uppercase tracking-wider mb-1.5">
                    Email Address
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#3E2723]/50">
                      <Mail className="w-4 h-4" />
                    </div>
                    <input
                      id="auth-input-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full bg-white border border-[#C68B59]/25 text-[#3E2723] rounded-xl pl-10 pr-4 py-2.5 outline-none focus:border-[#C68B59] focus:ring-1 focus:ring-[#C68B59]/40 text-sm transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#3E2723]/80 uppercase tracking-wider mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#3E2723]/50">
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      id="auth-input-password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-white border border-[#C68B59]/25 text-[#3E2723] rounded-xl pl-10 pr-4 py-2.5 outline-none focus:border-[#C68B59] focus:ring-1 focus:ring-[#C68B59]/40 text-sm transition-all"
                    />
                  </div>
                </div>

                {!isRegister && (
                  <div className="flex items-center justify-between text-xs font-medium text-[#3E2723]/70 pt-1">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input type="checkbox" className="rounded text-[#C68B59] accent-[#C68B59]" />
                      <span>Remember coffee preferences</span>
                    </label>
                    <button type="button" className="hover:text-[#C68B59] hover:underline transition-all">
                      Forgot Password?
                    </button>
                  </div>
                )}

                <button
                  id="auth-btn-submit"
                  type="submit"
                  className="w-full mt-2 bg-[#2C1E16] text-[#FFF8E7] font-semibold py-3 px-4 rounded-xl border border-[#C68B59]/30 hover:bg-[#C68B59] hover:text-white transition-all active:scale-95 shadow-md flex items-center justify-center gap-2"
                >
                  {isRegister ? 'Complete Registration' : 'Secure Sign In'}
                </button>

                <div className="relative my-4 flex items-center justify-center">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-[#C68B59]/20" />
                  </div>
                  <span className="relative px-3 bg-[#FFF8E7] text-xs font-medium text-[#3E2723]/50 uppercase tracking-wider">
                    Or Continue With Any
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setEmail('guest@thecaffeinebar.com');
                      setPassword('guestPass123');
                      setName('Guest Explorer');
                      setIsRegister(false);
                    }}
                    className="flex justify-center items-center py-2 px-4 rounded-xl border border-[#C68B59]/20 text-xs font-medium text-[#3E2723]/80 hover:bg-[#F5E6D3]/50 transition-all"
                  >
                    Load Guest Account
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEmail('riddhimaheshwari26@gmail.com');
                      setPassword('caffeine2026');
                      setName('Riddhi');
                      setIsRegister(false);
                    }}
                    className="flex justify-center items-center py-2 px-4 rounded-xl border border-[#C68B59]/20 text-xs font-medium text-[#3E2723]/80 hover:bg-[#F5E6D3]/50 transition-all font-mono"
                  >
                    Load Riddhi Prefs
                  </button>
                </div>

                <p className="text-center text-xs text-[#3E2723]/60 pt-4">
                  {isRegister ? 'Already have a seat reserved?' : 'First time at the Bar?'}
                  <button
                    type="button"
                    onClick={() => setIsRegister(!isRegister)}
                    className="text-[#C68B59] font-semibold underline hover:text-[#2C1E16] ml-1.5 transition-all"
                  >
                    {isRegister ? 'Sign In Instead' : 'Register a New Account'}
                  </button>
                </p>
              </form>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
