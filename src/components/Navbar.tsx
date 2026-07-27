import React, { useState } from 'react';
import { Home, Coffee, BookOpen, MessageSquare, LogIn, User, LogOut, Menu, X, Landmark, Clock, ShoppingBag } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface NavbarProps {
  viewMode: 'home' | 'menu' | 'about' | 'contact' | 'orders-events' | 'cart';
  setViewMode: (mode: 'home' | 'menu' | 'about' | 'contact' | 'orders-events' | 'cart') => void;
  userEmail: string | null;
  userName: string | null;
  onOpenAuth: () => void;
  onLogout: () => void;
  cartCount: number;
}

export default function Navbar({
  viewMode,
  setViewMode,
  userEmail,
  userName,
  onOpenAuth,
  onLogout,
  cartCount,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const desktopNavItems = [
    { id: 'home', label: 'Home' },
    { id: 'menu', label: 'Our Menu' },
    { id: 'about', label: 'About Us' },
    { id: 'contact', label: 'Contact' },
    { id: 'cart', label: 'My Cart' },
  ];

  const handleNavClick = (sectionId: 'home' | 'menu' | 'about' | 'contact' | 'cart') => {
    setViewMode(sectionId);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLedgerClick = () => {
    setViewMode('orders-events');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      {/* Sticky Top Horizontal Navigation Bar */}
      <header className="fixed top-0 left-0 right-0 h-20 bg-[#2C1E16] text-[#FFF8E7] z-45 border-b border-[#C68B59]/20 shadow-lg bg-grain px-4 sm:px-8 lg:px-16 flex items-center justify-between">
        
        {/* Brand Logo and Name */}
        <button
          onClick={() => {
            setViewMode('home');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="flex items-center gap-2.5 text-left group cursor-pointer"
        >
          <span className="text-3xl select-none leading-none group-hover:rotate-12 transition-transform duration-300">🫘</span>
          <div>
            <h1 className="font-serif text-lg sm:text-xl font-extrabold text-[#FFF8E7] tracking-tight uppercase leading-none">
              The Caffeine Bar
            </h1>
            <span className="font-mono text-[9px] text-[#C68B59] uppercase tracking-widest mt-0.5 block font-semibold">
              Artisan Cup & Crust
            </span>
          </div>
        </button>

        {/* Desktop Links (Hidden on Mobile) */}
        <nav className="hidden lg:flex items-center gap-1">
          {desktopNavItems.map((item) => {
            const isActive = viewMode === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id as any)}
                className={`px-4 py-2 rounded-xl text-xs uppercase tracking-wider font-bold transition-all cursor-pointer
                  ${isActive 
                    ? 'bg-[#C68B59] text-white shadow-md' 
                    : 'text-[#F5E6D3]/85 hover:text-white hover:bg-white/5'
                  }`}
              >
                {item.label}
              </button>
            );
          })}

          {/* DEDICATED BUTTON ON NAV BAR FOR PAST ORDERS & EVENTS (horizontal page switch) */}
          <button
            onClick={handleLedgerClick}
            className={`px-4 py-2 rounded-xl text-xs uppercase tracking-wider font-bold transition-all cursor-pointer flex items-center gap-1.5
              ${viewMode === 'orders-events'
                ? 'bg-[#768F55] text-white shadow-md'
                : 'text-[#8CA96B] hover:text-[#9fcb78] hover:bg-[#8CA96B]/10 border border-[#8CA96B]/30'
              }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Past Orders & Events</span>
          </button>
        </nav>

        {/* Right side Account Profile Controls + Cart Action */}
        <div className="flex items-center gap-2 sm:gap-4">
          
          {/* Quick Access Account Option */}
          <div className="hidden sm:block">
            {userEmail ? (
              <div className="flex items-center gap-3 bg-white/5 pl-3 pr-2 py-1 rounded-full border border-[#C68B59]/20">
                <span className="text-[10px] font-mono text-[#F5E6D3]/60 truncate max-w-[100px]">
                  Hello, {userName || userEmail.split('@')[0]}
                </span>
                <button
                  onClick={onLogout}
                  className="p-1 px-2.5 bg-red-950/40 text-red-300 hover:text-red-100 hover:bg-red-900/50 rounded-full text-[10px] uppercase font-bold transition-all cursor-pointer border border-red-900/20"
                  title="Log out of session"
                >
                  Exit
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenAuth}
                className="bg-[#C68B59] hover:bg-[#A05C30] text-white px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider shadow transition-all cursor-pointer flex items-center gap-1.5"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Access Account</span>
              </button>
            )}
          </div>

          {/* Mobile Profile Indicator (Hidden on Desktop) */}
          <div className="sm:hidden flex items-center">
            {userEmail ? (
              <button
                onClick={handleLedgerClick}
                className="w-8 h-8 bg-[#C68B59] text-white rounded-full flex items-center justify-center font-bold text-[11px] uppercase border border-[#FFF8E7]/20 shadow-sm transition-all"
                title="My Ledger Ledger"
              >
                {(userName || userEmail).substring(0, 2)}
              </button>
            ) : (
              <button
                onClick={onOpenAuth}
                className="p-2 text-[#F5E6D3] hover:text-[#C68B59] transition-all cursor-pointer"
                title="Connect Account"
              >
                <User className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* Floating Cart Launcher */}
          <button
            onClick={() => setViewMode('cart')}
            className={`relative p-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-center
              ${viewMode === 'cart' 
                ? 'bg-[#C68B59] border-white text-white' 
                : 'bg-white/5 border-[#C68B59]/30 text-[#FFF8E7] hover:bg-[#C68B59]/10'
              }`}
            aria-label="Toggle Shopping Tray"
          >
            <ShoppingBag className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-[#768F55] text-white text-[9px] font-bold w-4.5 h-4.5 rounded-full flex items-center justify-center font-mono animate-pulse">
                {cartCount}
              </span>
            )}
          </button>

          {/* Mobile hamburger menu toggle button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 text-[#F5E6D3] hover:text-[#C68B59] transition-all cursor-pointer"
            aria-label="Toggle Navigation Drawer"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer Overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            {/* Backdrop slide shadow */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-black z-40 lg:hidden backdrop-blur-xs"
            />

            {/* Mobile links slide-down body */}
            <motion.div
              initial={{ y: '-100%', opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: '-100%', opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-20 left-0 right-0 z-40 bg-[#2C1E16] text-[#FFF8E7] p-6 shadow-2xl border-b border-[#C68B59]/20 bg-grain lg:hidden flex flex-col space-y-4"
            >
              <p className="text-[9px] font-bold text-[#C68B59] tracking-widest uppercase mb-1">
                Explore Neighborhood
              </p>
              
              {desktopNavItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id as any)}
                  className="w-full text-left text-sm py-2 px-3 hover:bg-white/5 rounded-xl text-[#F5E6D3]/90 hover:text-white font-medium transition-all cursor-pointer flex items-center gap-2"
                >
                  <Coffee className="w-4 h-4 text-[#C68B59]" />
                  <span>{item.label}</span>
                </button>
              ))}

              <button
                onClick={handleLedgerClick}
                className="w-full text-left text-sm py-2.5 px-3 bg-[#8CA96B]/15 hover:bg-[#8CA96B]/25 rounded-xl text-[#8CA96B] font-bold transition-all cursor-pointer flex items-center gap-2 border border-[#8CA96B]/20"
              >
                <Clock className="w-4 h-4 text-[#8CA96B]" />
                <span>Past Orders & Events Ledger</span>
              </button>

              {/* Account Options inside Mobile layout */}
              <div className="border-t border-[#C68B59]/15 pt-4">
                {userEmail ? (
                  <div className="space-y-3">
                    <p className="text-xs text-white/50 truncate">Logged in as {userEmail}</p>
                    <button
                      onClick={() => {
                        onLogout();
                        setMobileMenuOpen(false);
                      }}
                      className="w-full py-2 px-4 rounded-xl bg-red-950/40 text-red-300/80 text-xs font-bold font-mono text-center hover:bg-red-900/50 transition-all border border-red-900/15"
                    >
                      Exit Session coordinates
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      onOpenAuth();
                      setMobileMenuOpen(false);
                    }}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#C68B59] text-white text-xs font-bold uppercase tracking-widest text-center shadow hover:bg-[#A05C30] transition-all"
                  >
                    Access Regular Account
                  </button>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
