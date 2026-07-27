import { Home, Coffee, BookOpen, MessageSquare, LogIn, User, LogOut, Menu, X, Landmark, Clock, Calendar, Columns } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SidebarProps {
  activeSection: string;
  setActiveSection: (id: string) => void;
  userEmail: string | null;
  userName: string | null;
  onOpenAuth: () => void;
  onLogout: () => void;
  isOpenMobile: boolean;
  setIsOpenMobile: (isOpen: boolean) => void;
  cartCount: number;
  onOpenCart: () => void;
  onOpenHistory?: () => void;
  onToggleCompanion?: () => void;
  companionOpen?: boolean;
}

export default function Sidebar({
  activeSection,
  setActiveSection,
  userEmail,
  userName,
  onOpenAuth,
  onLogout,
  isOpenMobile,
  setIsOpenMobile,
  cartCount,
  onOpenCart,
  onOpenHistory,
  onToggleCompanion,
  companionOpen
}: SidebarProps) {
  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'menu', label: 'Our Menu', icon: Coffee },
    { id: 'companion', label: 'Side-by-Side Panel', icon: Columns },
    { id: 'events', label: 'Events', icon: Calendar },
    { id: 'about', label: 'About Us', icon: BookOpen },
    { id: 'orders', label: 'Orders & Cart', icon: Landmark },
    { id: 'contact', label: 'Contact', icon: MessageSquare },
  ];

  const handleNavClick = (sectionId: string) => {
    if (sectionId === 'companion') {
      if (onToggleCompanion) {
        onToggleCompanion();
      }
      setIsOpenMobile(false);
      return;
    }
    setActiveSection(sectionId);
    setIsOpenMobile(false);
    
    // Smooth scroll to element
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-[#2C1E16] text-[#FFF8E7] px-4 flex items-center justify-between z-40 shadow-md">
        <button
          id="btn-sidebar-toggle-mobile"
          onClick={() => setIsOpenMobile(!isOpenMobile)}
          className="p-2 text-[#F5E6D3] hover:text-[#C68B59] transition-colors"
          aria-label="Toggle side panel navigation menu"
        >
          {isOpenMobile ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>

        <div className="flex items-center gap-2">
          <span className="text-xl inline-block">🫘</span>
          <h1 className="font-serif font-extrabold text-[#FFF8E7] tracking-tight uppercase text-sm">
            the caffeine bar
          </h1>
        </div>

        <div className="flex items-center gap-1.5">
          {userEmail ? (
            <button
              id="btn-profile-mobile"
              onClick={onOpenHistory || onOpenCart}
              className="w-8 h-8 bg-[#C68B59] text-white rounded-full flex items-center justify-center font-bold text-[11px] uppercase border border-[#FFF8E7]/20 shadow-sm transition-all hover:scale-105 cursor-pointer"
              title="My History & Account"
            >
              {(userName || userEmail).substring(0, 2)}
            </button>
          ) : (
            <button
              id="btn-signin-mobile"
              onClick={onOpenAuth}
              className="p-2 text-[#F5E6D3] hover:text-[#C68B59] transition-all cursor-pointer"
              title="Access Account"
            >
              <User className="w-5 h-5" />
            </button>
          )}

          <button
            id="btn-cart-mobile"
            onClick={onOpenCart}
            className="relative p-2 text-[#FFF8E7] hover:text-[#C68B59] transition-all cursor-pointer"
            aria-label="View shopping cart"
          >
            <span className="text-xl">🛒</span>
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-[#C68B59] text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center font-mono">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Backdrop for mobile */}
      <AnimatePresence>
        {isOpenMobile && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpenMobile(false)}
            className="fixed inset-0 bg-black/60 z-[45] lg:hidden backdrop-blur-xs"
          />
        )}
      </AnimatePresence>

      {/* Side Panel Drawer */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 bg-[#2C1E16] text-[#FFF8E7] p-6 flex flex-col justify-between transition-transform duration-300 border-r border-[#C68B59]/20 bg-grain overflow-y-auto custom-scrollbar
          ${isOpenMobile ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          lg:static lg:h-screen lg:shrink-0`}
      >
        {/* Upper Side: Espresso Brand & Navigation links */}
        <div className="space-y-8">
          {/* Logo Brand Header */}
          <div className="text-center py-4 border-b border-[#C68B59]/15">
            <div className="inline-flex relative mb-2">
              <span className="text-4xl select-none leading-none animate-bounce">🫘</span>
              <div className="absolute -top-3 -right-2 bg-[#C68B59] text-white text-[10px] font-bold py-0.5 px-1.5 rounded-full rotate-12 uppercase tracking-wide">
                Fresh
              </div>
            </div>
            <h1 className="font-serif text-2xl font-extrabold text-[#FFF8E7] tracking-tight leading-none pt-1">
              The Caffeine Bar
            </h1>
            <p className="font-mono text-[10px] text-[#C68B59] uppercase tracking-widest mt-1.5 font-semibold">
              • Artisan Cup & Crust •
            </p>
          </div>

          {/* Navigation Items */}
          <nav className="space-y-2">
            <p className="text-[10px] font-bold text-[#C68B59] tracking-widest uppercase mb-3 pl-3">
              Explore Neighborhood
            </p>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = item.id === 'companion' ? companionOpen : activeSection === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-link-${item.id}`}
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-2xl text-sm font-medium transition-all group relative cursor-pointer
                    ${isActive
                      ? 'bg-[#C68B59] text-white font-semibold shadow-md border-r-4 border-white'
                      : 'hover:bg-[#FFF8E7]/5 hover:text-[#FFF8E7] text-[#F5E6D3]/75'
                    }`}
                >
                  <Icon className={`w-4 h-4 transition-transform group-hover:scale-110 ${isActive ? 'text-white' : 'text-[#C68B59]'}`} />
                  <span>{item.label}</span>

                  {!isActive && (
                    <span className="absolute right-4 w-1.5 h-1.5 bg-[#C68B59] rounded-full scale-0 group-hover:scale-100 transition-all duration-300" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Lower Side: Client Info Card & Actions */}
        <div className="border-t border-[#C68B59]/15 pt-5 space-y-4">
          {/* Quick Schedule Widget */}
          <div className="bg-[#FFF8E7]/5 rounded-2xl p-3 border border-[#C68B59]/10 space-y-2">
            <div className="flex items-center gap-2 text-xs text-[#FFF8E7]/70">
              <Clock className="w-3.5 h-3.5 text-[#C68B59]" />
              <span className="font-semibold">Today's Hours</span>
            </div>
            <p className="text-[11px] font-mono pl-5 text-[#F5E6D3]/90">
              07:00 AM – 09:00 PM
            </p>
          </div>

          {/* User Sign In and profile status */}
          <div className="p-3 bg-[#E8F0E2]/5 rounded-2xl border border-[#768F55]/20">
            {userEmail ? (
              <div className="space-y-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 bg-[#C68B59] text-[#FFF8E7] rounded-full flex items-center justify-center font-bold text-sm shadow-md uppercase">
                    {(userName || userEmail).substring(0, 2)}
                  </div>
                  <div className="overflow-hidden">
                    <p className="text-xs font-serif font-bold text-[#FFF8E7] truncate">
                      Hello, {userName || 'Explorer'}!
                    </p>
                    <p className="text-[10px] text-white/50 tracking-wider truncate">
                      Loyalty: <span className="text-[#8CA96B] font-bold">★ GOLD STATUS</span>
                    </p>
                  </div>
                </div>

                <button
                  onClick={onOpenHistory}
                  className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-[#FFF8E7]/5 text-[#FFF8E7]/80 hover:text-[#FFF8E7] hover:bg-[#FFF8E7]/10 text-xs font-semibold border border-[#C68B59]/25 transition-all"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>My History</span>
                </button>

                <button
                  id="btn-sidebar-logout"
                  onClick={onLogout}
                  className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-red-950/40 text-red-300/80 hover:text-red-200 hover:bg-red-900/50 text-xs font-semibold border border-red-900/25 transition-all"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Exit Session</span>
                </button>
              </div>
            ) : (
              <div className="text-center space-y-2.5 py-1">
                <p className="text-[10px] text-[#F5E6D3]/60 italic font-sans leading-tight">
                  Unlock rewards points and place speed pickup orders!
                </p>
                <button
                  id="btn-sidebar-signin"
                  onClick={onOpenAuth}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#C68B59] text-white hover:bg-[#A05C30] text-xs font-bold uppercase tracking-wider shadow-md hover:shadow-lg transition-all"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Access Account</span>
                </button>
              </div>
            )}
          </div>

          <div className="text-center text-[10px] text-white/30 font-mono">
            &copy; 2026 THE CAFFEINE BAR
          </div>
        </div>
      </aside>
    </>
  );
}
