import React, { useState, useEffect } from 'react';
import { Sparkles, ShoppingBag, Coffee, Star, Quote, ArrowRight, CheckCircle2, Award, Clock, Heart, Users } from 'lucide-react';
import { MenuItem, CartItem } from './types';
import { MENU_ITEMS } from './data';
import Navbar from './components/Navbar';
import MenuSection from './components/MenuSection';
import AboutContact from './components/AboutContact';
import ContactPage from './components/ContactPage';
import CartPage from './components/CartPage';
import AuthModal from './components/AuthModal';
import HistoryModal from './components/HistoryModal';
import AiChatbot from './components/AiChatbot';
import OrdersEventsPage from './components/OrdersEventsPage';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [viewMode, setViewMode] = useState<'home' | 'menu' | 'about' | 'contact' | 'orders-events' | 'cart'>('home');
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userName, setUserName] = useState<string | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [alertMsg, setAlertMsg] = useState<string | null>(null);

  // Load state from local storage on mount (optional)
  useEffect(() => {
    const savedEmail = localStorage.getItem('caffeine_email');
    const savedName = localStorage.getItem('caffeine_name');
    if (savedEmail) {
      setUserEmail(savedEmail);
    }
    if (savedName) {
      setUserName(savedName);
    }

    const savedCart = localStorage.getItem('caffeine_cart');
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (e) {
        console.error("Cart retrieval failed:", e);
      }
    }
  }, []);

  // Update cart in local storage
  const saveCartToStorage = (updatedCart: CartItem[]) => {
    setCart(updatedCart);
    localStorage.setItem('caffeine_cart', JSON.stringify(updatedCart));
  };

  const handleLoginSuccess = (email: string, name?: string) => {
    setUserEmail(email);
    const displayName = name || email.split('@')[0];
    setUserName(displayName);
    localStorage.setItem('caffeine_email', email);
    localStorage.setItem('caffeine_name', displayName);
    triggerAlert(`Logged in nicely as ${displayName}!`);
  };

  const handleLogout = () => {
    setUserEmail(null);
    setUserName(null);
    localStorage.removeItem('caffeine_email');
    localStorage.removeItem('caffeine_name');
    triggerAlert('Logged out successfully from section.');
  };

  const triggerAlert = (msg: string) => {
    setAlertMsg(msg);
    setTimeout(() => {
      setAlertMsg(null);
    }, 4000);
  };

  const handleAddToCart = (
    item: MenuItem,
    size: 'Standard' | 'Tall' | 'Grande',
    milk: 'Whole' | 'Oat' | 'Almond' | 'None'
  ) => {
    const existingIndex = cart.findIndex(
      (c) => c.menuItem.id === item.id && c.selectedSize === size && c.milkType === milk
    );

    let updatedCart = [...cart];
    if (existingIndex > -1) {
      updatedCart[existingIndex].quantity += 1;
    } else {
      updatedCart.push({
        menuItem: item,
        quantity: 1,
        selectedSize: size,
        milkType: milk
      });
    }

    saveCartToStorage(updatedCart);
    triggerAlert(`Added ${item.name} (${size}) to your order cabinet!`);
  };

  const handleUpdateQuantity = (index: number, newQty: number) => {
    let updatedCart = [...cart];
    if (newQty <= 0) {
      updatedCart.splice(index, 1);
    } else {
      updatedCart[index].quantity = newQty;
    }
    saveCartToStorage(updatedCart);
  };

  const handleRemoveItem = (index: number) => {
    let updatedCart = [...cart];
    const removedName = updatedCart[index].menuItem.name;
    updatedCart.splice(index, 1);
    saveCartToStorage(updatedCart);
    triggerAlert(`Removed ${removedName} from cup list.`);
  };

  const handleClearCart = () => {
    saveCartToStorage([]);
  };

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen cafe-texture vignette text-[#3E2723] flex flex-col relative selection:bg-[#C68B59] selection:text-white bg-grain transition-colors duration-300">
      
      {/* Absolute Dynamic Alerts banner */}
      <AnimatePresence>
        {alertMsg && (
          <motion.div
            initial={{ opacity: 0, y: -50, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: -50, x: '-50%' }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-50 bg-[#2C1E16] text-[#FFF8E7] border border-[#C68B59]/40 py-3 px-6 rounded-2xl shadow-xl flex items-center gap-3 text-xs sm:text-sm font-semibold max-w-sm w-[90%] font-serif"
          >
            <span className="text-lg">✨</span>
            <span className="flex-1">{alertMsg}</span>
            <div className="w-1.5 h-1.5 rounded-full bg-[#768F55] animate-ping" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Cart Button (Desktop only, elegant badge) */}
      <div className="hidden lg:block fixed top-6 right-6 z-35">
        <button
          id="floating-cart-btn"
          onClick={() => setViewMode('cart')}
          className="bg-[#2C1E16] hover:bg-[#C68B59] text-[#FFF8E7] p-4 rounded-full shadow-lg hover:shadow-xl border border-[#C68B59]/30 flex items-center gap-3 transition-all transform hover:scale-105 active:scale-95 group cursor-pointer"
        >
          <div className="relative">
            <ShoppingBag className="w-5 h-5 group-hover:animate-swing" />
            {totalCartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-[#768F55] text-white text-[9px] font-bold w-4.5 h-4.5 rounded-full flex items-center justify-center font-mono">
                {totalCartCount}
              </span>
            )}
          </div>
          <span className="text-xs font-bold uppercase tracking-widest font-mono">My Tray</span>
        </button>
      </div>

      {/* Top Navbar navigation */}
      <Navbar
        viewMode={viewMode}
        setViewMode={setViewMode}
        userEmail={userEmail}
        userName={userName}
        onOpenAuth={() => setAuthModalOpen(true)}
        onLogout={handleLogout}
        cartCount={totalCartCount}
      />

      {/* Dynamic Content Views */}
      <div className="flex-1 w-full lg:max-w-6xl mx-auto px-4 sm:px-6 lg:px-12 pt-28 pb-16">
        <AnimatePresence mode="wait">
          <motion.div
            key={viewMode}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="space-y-12"
          >
            {viewMode === 'home' && (
              <div className="space-y-12">
                {/* Main Hero Banner with custom Typography */}
                <div className="relative rounded-3xl overflow-hidden bg-[#2C1E16] text-[#FFF8E7] p-6 sm:p-12 lg:p-16 border border-[#C68B59]/25 shadow-xl bg-grain">
                  <div className="absolute top-0 right-0 w-96 h-96 bg-[#C68B59]/10 rounded-full blur-3xl pointer-events-none" />
                  <div className="relative z-10 max-w-2xl space-y-6">
                    
                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#C68B59]/15 rounded-full text-xs font-semibold text-[#C68B59] font-sans">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>The Neighborhood Sanctuary</span>
                    </div>

                    <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1]">
                      Where slow roasts spark wild thoughts.
                    </h2>

                    <p className="text-sm sm:text-base text-[#F5E6D3]/90 font-sans leading-relaxed">
                      Welcome to <strong className="text-white">The Caffeine Bar</strong>. Nestled on the high-fidelity corners of Portland, we roast small batches, brew ceremonial tea layers, bake crisp pastries, and host quiet, organic spaces for creators, coders, and morning dreamers.
                    </p>

                    {/* Call-to-actions */}
                    <div className="flex flex-wrap gap-4 pt-4">
                      <button
                        onClick={() => setViewMode('menu')}
                        className="bg-[#C68B59] hover:bg-[#FFF8E7] hover:text-[#2C1E16] text-white px-6 py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider shadow-md hover:shadow-lg transition-all flex items-center gap-2 cursor-pointer"
                      >
                        <span>Order Fresh Beverages</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => setViewMode('about')}
                        className="border border-[#FFF8E7]/30 hover:border-[#FFF8E7] text-[#FFF8E7]/90 hover:text-white px-6 py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all cursor-pointer"
                      >
                        Reserve Co-work Seat
                      </button>
                    </div>

                  </div>

                  {/* Micro aesthetic stats strip inside the hero */}
                  <div className="mt-12 pt-6 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-6 text-center sm:text-left relative z-10">
                    <div>
                      <span className="block text-xl">🥬</span>
                      <span className="block font-serif text-lg font-bold text-white mt-1">100% Vegetarian</span>
                      <span className="block text-[10px] text-white/50 uppercase tracking-widest mt-0.5">Pure Veg Haven</span>
                    </div>
                    <div>
                      <span className="block text-xl">🔥</span>
                      <span className="block font-serif text-lg font-bold text-white mt-1">Small Batch Roasts</span>
                      <span className="block text-[10px] text-white/50 uppercase tracking-widest mt-0.5">Roasted In-House</span>
                    </div>
                    <div>
                      <span className="block text-xl">🥐</span>
                      <span className="block font-serif text-lg font-bold text-white mt-1">Bakes at Dawn</span>
                      <span className="block text-[10px] text-white/50 uppercase tracking-widest mt-0.5">Fresh French Yeast</span>
                    </div>
                    <div>
                      <span className="block text-xl">🔋</span>
                      <span className="block font-serif text-lg font-bold text-white mt-1">Fully Connected</span>
                      <span className="block text-[10px] text-white/50 uppercase tracking-widest mt-0.5">Booths + Free WiFi</span>
                    </div>
                  </div>
                </div>

                {/* Special Feature Section: Daily Brew Showcase */}
                <div className="grid lg:grid-cols-3 gap-6 items-stretch">
                  
                  {/* Specialty Coffee Card highlight */}
                  <div className="lg:col-span-2 bg-white rounded-3xl p-6 sm:p-8 border border-[#C68B59]/15 flex flex-col sm:flex-row gap-6 justify-between items-center shadow-md">
                    <div className="space-y-4 max-w-sm">
                      <span className="text-[10px] uppercase font-bold tracking-widest text-[#C68B59] flex items-center gap-1">
                        <Award className="w-3.5 h-3.5" />
                        Barista Specialty of the Hour
                      </span>
                      <h3 className="font-serif text-xl sm:text-2xl font-extrabold text-[#3E2723]">
                        Heirloom Blueberry Honey Cold Brew
                      </h3>
                      <p className="text-xs text-[#3E2723]/80 leading-relaxed font-sans">
                        Slow-extracted for 24 hours using spring water, then infused with raw mountain honey and wild Oregon blueberries. Soft, sweet, and incredibly refreshing.
                      </p>
                      <div className="flex items-center gap-1.5 text-xs text-[#768F55] font-semibold">
                        <span>● Brewing Now</span>
                        <span className="text-[#3E2723]/50">•</span>
                        <span>9 available cup batches remaining</span>
                      </div>
                    </div>

                    <div className="relative group shrink-0 w-44 h-44 rounded-2xl overflow-hidden border border-[#C68B59]/15">
                      <img
                        src="https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=400&auto=format&fit=crop&q=80"
                        alt="Cold Brew Blueberry Honey"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute top-2 right-2 bg-[#2C1E16] text-[#FFF8E7] text-[10px] font-mono py-1 px-2 rounded-md border border-[#C68B59]/20 font-bold">
                        $4.75
                      </div>
                    </div>
                  </div>

                  {/* Cafe Quote / Atmosphere */}
                  <div className="bg-[#FFF8E7] rounded-3xl p-6 sm:p-8 border border-[#C68B59]/20 flex flex-col justify-between shadow-xs relative overflow-hidden">
                    <div className="absolute -top-10 -right-10 text-[100px] text-[#C68B59]/5 font-serif select-none pointer-events-none">
                      “
                    </div>
                    <div className="space-y-4 relative z-10">
                      <Quote className="w-6 h-6 text-[#C68B59]" />
                      <p className="font-serif text-sm sm:text-base text-[#3E2723]/95 italic leading-relaxed">
                        "The Caffeine Bar is where code flows and lattes stay hot. Their custom oat milk matches are incredibly smooth, and the wood fireplace aroma makes the cold mornings heavenly."
                      </p>
                    </div>
                    <div className="border-t border-[#C68B59]/15 pt-4 flex justify-between items-center mt-6">
                      <div>
                        <span className="block font-serif text-xs font-bold text-[#3E2723]">Riddhi Maheshwari</span>
                        <span className="block text-[9px] font-mono text-[#3E2723]/50">Regular Patron since 2024</span>
                      </div>
                      <div className="flex gap-0.5 text-yellow-600 text-xs">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <span key={i}>★</span>
                        ))}
                      </div>
                    </div>
                  </div>

                </div>

                {/* High Fidelity Highlight Section with checklist icons */}
                <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#C68B59]/15 grid sm:grid-cols-3 gap-6 shadow-xs">
                  <div className="flex gap-3 items-start">
                    <div className="bg-[#FFF8E7] p-2.5 rounded-xl text-[#C68B59] shrink-0 border border-[#C68B59]/10">
                      <Coffee className="w-5 h-5" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="font-serif text-sm font-bold text-[#2C1E16]">
                        Aromatic Perfection
                      </h4>
                      <p className="text-xs text-[#3E2723]/70 leading-relaxed font-sans">
                        Slow roasted at uniform pressures for beautiful aromatics and sweet, cocoa textures.
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3 items-start">
                    <div className="bg-[#E8F0E2] p-2.5 rounded-xl text-[#768F55] shrink-0 border border-[#768F55]/15">
                      <Award className="w-5 h-5" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="font-serif text-sm font-bold text-[#2C1E16]">
                        Kyoto Traditional Whisk
                      </h4>
                      <p className="text-xs text-[#3E2723]/70 leading-relaxed font-sans">
                        Shade-grown standard organic matcha leaf stone-ground and traditionally whisked with care.
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3 items-start">
                    <div className="bg-[#FFF8E7] p-2.5 rounded-xl text-[#C68B59] shrink-0 border border-[#C68B59]/10">
                      <Users className="w-5 h-5" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="font-serif text-sm font-bold text-[#2C1E16]">
                        Quiet Shared Desks
                      </h4>
                      <p className="text-xs text-[#3E2723]/70 leading-relaxed font-sans">
                        Sofa booths and wooden tables equipped with robust power setups for safe work streams.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {viewMode === 'menu' && (
              <MenuSection onAddToCart={handleAddToCart} />
            )}

            {viewMode === 'about' && (
              <AboutContact 
                userEmail={userEmail}
                onRequireLogin={() => setAuthModalOpen(true)}
              />
            )}

            {viewMode === 'contact' && (
              <ContactPage 
                userEmail={userEmail}
                onRequireLogin={() => setAuthModalOpen(true)}
              />
            )}

            {viewMode === 'orders-events' && (
              <OrdersEventsPage
                userEmail={userEmail}
                onBack={() => setViewMode('home')}
                onOpenAuth={() => setAuthModalOpen(true)}
              />
            )}

            {viewMode === 'cart' && (
              <CartPage
                cart={cart}
                onUpdateQuantity={handleUpdateQuantity}
                onRemoveItem={handleRemoveItem}
                onClearCart={handleClearCart}
                userEmail={userEmail}
                onRequireLogin={() => setAuthModalOpen(true)}
                setViewMode={setViewMode}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Sign In & Auth modal */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />

      {/* History modal */}
      <HistoryModal
        isOpen={historyModalOpen}
        onClose={() => setHistoryModalOpen(false)}
        userEmail={userEmail}
      />

      {/* Persistent floating AI helper accessible across views */}
      <AiChatbot />
      
    </div>
  );
}
