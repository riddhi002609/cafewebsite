import React, { useState } from 'react';
import { Search, ShoppingBag, Filter, Star, Sparkles, Check, ChevronDown, ListFilter, HelpCircle, X } from 'lucide-react';
import { MENU_ITEMS } from '../data';
import { MenuItem, CartItem } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface MenuSectionProps {
  onAddToCart: (item: MenuItem, size: 'Standard' | 'Tall' | 'Grande', milk: 'Whole' | 'Oat' | 'Almond' | 'None') => void;
}

export default function MenuSection({ onAddToCart }: MenuSectionProps) {
  // Search and Category state
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedTag, setSelectedTag] = useState<string>('all');
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  // Customize Item state
  const [customizingItem, setCustomizingItem] = useState<MenuItem | null>(null);
  const [selectedSize, setSelectedSize] = useState<'Standard' | 'Tall' | 'Grande'>('Standard');
  const [selectedMilk, setSelectedMilk] = useState<'Whole' | 'Oat' | 'Almond' | 'None'>('Whole');

  // Categories helper
  const categories = [
    { id: 'all', name: 'Full Menu', icon: '📖' },
    { id: 'coffee', name: 'Slow Coffee', icon: '☕' },
    { id: 'matcha', name: 'Uji Matcha', icon: '🍵' },
    { id: 'pastry', name: 'Sweet Bakery', icon: '🥐' },
    { id: 'sandwich', name: 'Savory Toast', icon: '🥪' },
  ];

  // Specific tags helper
  const allTags = ['all', 'Warm', 'Iced', 'Vegan', 'Sweet', 'Savory', 'Fresh'];

  // Filter items
  const filteredItems = MENU_ITEMS.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          item.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    
    const matchesTag = selectedTag === 'all' || (item.tags && item.tags.includes(selectedTag));

    return matchesSearch && matchesCategory && matchesTag;
  });

  const handleOpenCustomize = (item: MenuItem) => {
    // If it's a food item, we don't need milk options:
    if (item.category === 'pastry' || item.category === 'sandwich') {
      setSelectedMilk('None');
    } else {
      setSelectedMilk('Whole');
    }
    setSelectedSize('Standard');
    setCustomizingItem(item);
  };

  const handleConfirmAdd = () => {
    if (!customizingItem) return;
    
    onAddToCart(customizingItem, selectedSize, selectedMilk);
    
    // Play quick visual success feedback on matching card
    const itemId = customizingItem.id;
    setJustAddedId(itemId);
    setTimeout(() => setJustAddedId(null), 1500);

    setCustomizingItem(null);
  };

  return (
    <div id="menu" className="scroll-mt-6 space-y-10">
      {/* Search and Category filters Box */}
      <div className="glass-card rounded-[2.5rem] p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="font-serif text-2xl font-bold text-[#2C1E16]">
              THE GASTRONOMY
            </h3>
            <p className="text-xs text-[#3E2723]/70 font-sans">
              Hand-pressed pour overs, single-batches, and warm layered pastries baked at dawn.
            </p>
          </div>

          {/* Search bar input with custom layout styling */}
          <div className="relative max-w-sm w-full">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#C68B59]">
              <Search className="w-4 h-4" />
            </span>
            <input
              id="menu-search-input"
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search coffee or sandwiches..."
              className="w-full bg-[#FFF8E7]/40 text-xs text-[#2C1E16] border border-[#C68B59]/25 rounded-xl py-3 pl-10 pr-4 outline-none focus:border-[#C68B59] focus:ring-1 focus:ring-[#C68B59]/30 transition-all font-medium"
            />
          </div>
        </div>

        {/* Category Pill Filters */}
        <div className="flex overflow-x-auto gap-3 pb-2 scrollbar-none">
          {categories.map((c) => (
            <button
              key={c.id}
              id={`filter-category-${c.id}`}
              onClick={() => {
                setSelectedCategory(c.id);
                // Reset tag when category changes
                setSelectedTag('all');
              }}
              className={`flex items-center gap-2 px-5 py-3 rounded-2xl text-xs font-semibold whitespace-nowrap transition-all border cursor-pointer
                ${selectedCategory === c.id
                  ? 'bg-[#2C1E16] text-[#FFF8E7] border-transparent shadow-md'
                  : 'bg-[#FFF8E7]/35 text-[#3E2723] hover:bg-[#FFF8E7]/80 border-[#C68B59]/15'
                }`}
            >
              <span>{c.icon}</span>
              <span>{c.name}</span>
            </button>
          ))}
        </div>

        {/* Tag Filters (Warm/Iced/Vegan etc) */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#C68B59]/10">
          <span className="text-[10px] uppercase font-bold tracking-wider text-[#3E2723]/60 mr-2 flex items-center gap-1">
            <ListFilter className="w-3 h-3 text-[#C68B59]" />
            Dietary Preferences:
          </span>
          {allTags.map((t) => (
            <button
              key={t}
              onClick={() => setSelectedTag(t)}
              className={`px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer
                ${selectedTag === t
                  ? 'bg-[#C68B59] text-white border-transparent'
                  : 'bg-transparent text-[#3E2723]/70 border border-[#C68B59]/15 hover:border-[#C68B59]'
                }`}
            >
              {t === 'all' ? 'All Specifications' : t}
            </button>
          ))}
        </div>
      </div>

      {/* Grid Menu Cards */}
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
        <AnimatePresence mode="popLayout">
          {filteredItems.map((item) => (
            <motion.div
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.25 }}
              key={item.id}
              className="glass-card rounded-[2.5rem] p-5 flex flex-col justify-between transition-all hover:-translate-y-1 hover:shadow-xl group relative overflow-hidden"
            >
              {/* Image Container with Absolute ribbon tags */}
              <div className="relative aspect-[4/3] rounded-2xl overflow-hidden border border-[#C68B59]/10">
                <img
                  src={item.image}
                  alt={item.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-750 group-hover:scale-105"
                />

                {/* Popular Badge overlay */}
                {item.popular && (
                  <span className="absolute top-3 left-3 bg-[#E8F0E2] text-[#4A5D31] text-[9px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full shadow-md flex items-center gap-1 font-mono">
                    <Star className="w-2.5 h-2.5 fill-current" />
                    <span>Popular Selection</span>
                  </span>
                )}

                {/* Categories ribbon overlay */}
                <span className="absolute bottom-3 right-3 bg-black/60 text-[#FFF8E7] text-[9px] font-bold uppercase tracking-wider px-2 py-1 rounded-md backdrop-blur-xs">
                  {item.category}
                </span>
              </div>

              {/* Text Description */}
              <div className="mt-4 space-y-1.5 flex-1">
                <div className="flex justify-between items-start gap-2">
                  <h4 className="font-serif text-lg font-bold text-[#3E2723] group-hover:text-[#C68B59] transition-colors leading-tight">
                    {item.name}
                  </h4>
                  <div className="flex items-center gap-1 text-[#C68B59] shrink-0 font-semibold text-xs">
                    <span>★</span>
                    <span className="text-[#3E2723]/80 font-mono">{item.rating}</span>
                  </div>
                </div>

                <p className="text-xs text-[#3E2723]/75 italic leading-relaxed line-clamp-2">
                  {item.description}
                </p>

                {/* Pill specifications tags */}
                {item.tags && (
                  <div className="flex flex-wrap gap-1 pt-1.5">
                    {item.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-[9px] font-semibold bg-[#F5E6D3]/40 text-[#3E2723]/70 px-2 py-0.5 rounded-md border border-[#C68B59]/10"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Lower Section (Price & Add order Trigger) */}
              <div className="flex items-center justify-between mt-5 pt-3.5 border-t border-[#C68B59]/10">
                <div>
                  <span className="text-[10px] block font-bold text-[#3E2723]/50 uppercase tracking-wider">Price</span>
                  <span className="font-serif text-lg font-extrabold text-[#C68B59] font-mono">
                    ${item.price.toFixed(2)}
                  </span>
                </div>

                <button
                  id={`btn-add-item-${item.id}`}
                  onClick={() => handleOpenCustomize(item)}
                  className={`relative overflow-hidden w-11 h-11 rounded-full flex items-center justify-center transition-all shadow-md group/btn cursor-pointer active:scale-90
                    ${justAddedId === item.id
                      ? 'bg-[#768F55] text-white'
                      : 'bg-[#2C1E16] text-[#FFF8E7] hover:bg-[#C68B59] hover:text-white'
                    }`}
                  title="Configure specifications and add to tray"
                >
                  {justAddedId === item.id ? (
                    <Check className="w-5 h-5 animate-scale" />
                  ) : (
                    <ShoppingBag className="w-5 h-5 group-hover/btn:translate-y-[-2px] transition-transform duration-350" />
                  )}
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {filteredItems.length === 0 && (
          <div className="col-span-full py-16 text-center space-y-4 bg-white rounded-3xl border border-[#C68B59]/15">
            <span className="text-4xl inline-block opacity-45">☕</span>
            <h4 className="font-serif text-lg font-bold text-[#2C1E16]">No specialty delicacies match your filters</h4>
            <p className="text-xs text-[#3E2723]/60 max-w-sm mx-auto">
              Try updating search queries or resetting preferred tags. Our baristas stand ready with our daily slow-batch selections.
            </p>
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('all');
                setSelectedTag('all');
              }}
              className="bg-[#2C1E16] text-[#FFF8E7] px-4 py-2 rounded-xl text-xs font-semibold hover:bg-[#C68B59] transition-all"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>

      {/* Customize Item Modal (Pristine layout design) */}
      <AnimatePresence>
        {customizingItem && (
          <div id="customize-item-overlay" className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#FFF8E7] rounded-3xl overflow-hidden max-w-md w-full shadow-2xl border border-[#C68B59]/20 flex flex-col relative bg-grain"
            >
              <div className="absolute top-3 right-3 z-10">
                <button
                  id="btn-close-customize"
                  onClick={() => setCustomizingItem(null)}
                  className="bg-[#2C1E16] text-[#FFF8E7] hover:text-[#C68B59] p-2 rounded-full transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Decorative Cover */}
              <div className="relative h-44 border-b border-[#C68B59]/15">
                <img
                  src={customizingItem.image}
                  alt={customizingItem.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#2C1E16] to-[#2C1E16]/30 flex items-end p-5">
                  <div>
                    <span className="bg-[#C68B59] text-white text-[9px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full font-mono mb-1.5 inline-block">
                      {customizingItem.category} Customization
                    </span>
                    <h3 className="font-serif text-2xl font-bold text-white leading-tight">
                      {customizingItem.name}
                    </h3>
                  </div>
                </div>
              </div>

              <div className="p-5 space-y-5">
                {/* Size Selection */}
                <div className="space-y-2">
                  <label className="block text-[10px] font-bold text-[#3E2723]/60 uppercase tracking-widest">
                    Select Your Vessel Size
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'Standard', desc: 'Standard Size', addon: '+$0.00' },
                      { id: 'Tall', desc: 'Tall Dose', addon: '+$0.50' },
                      { id: 'Grande', desc: 'Generous Cup', addon: '+$1.00' }
                    ].map((sz) => (
                      <button
                        key={sz.id}
                        type="button"
                        onClick={() => setSelectedSize(sz.id as any)}
                        className={`p-2.5 rounded-xl border text-left flex flex-col justify-between transition-all cursor-pointer
                          ${selectedSize === sz.id
                            ? 'bg-[#2C1E16] text-[#FFF8E7] border-transparent shadow-xs'
                            : 'bg-white text-[#3E2723] hover:bg-white/85 border-[#C68B59]/15'
                          }`}
                      >
                        <span className="text-xs font-bold">{sz.id}</span>
                        <span className="text-[10px] opacity-75 mt-0.5 font-mono">{sz.addon}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Milk Selection (only appropriate for non-food) */}
                {customizingItem.category !== 'pastry' && customizingItem.category !== 'sandwich' && (
                  <div className="space-y-2">
                    <label className="block text-[10px] font-bold text-[#3E2723]/60 uppercase tracking-widest">
                      Milk Formulation (Plant/Dairy)
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: 'Whole', desc: 'Whole Creamy', addon: '+$0.00' },
                        { id: 'Oat', desc: 'Organic Oat', addon: '+$0.50' },
                        { id: 'Almond', desc: 'Toasted Almond', addon: '+$0.50' }
                      ].map((ml) => (
                        <button
                          key={ml.id}
                          type="button"
                          onClick={() => setSelectedMilk(ml.id as any)}
                          className={`p-2.5 rounded-xl border text-left flex flex-col justify-between transition-all cursor-pointer
                            ${selectedMilk === ml.id
                              ? 'bg-[#2C1E16] text-[#FFF8E7] border-transparent shadow-xs'
                              : 'bg-white text-[#3E2723] hover:bg-white/85 border-[#C68B59]/15'
                            }`}
                        >
                          <span className="text-xs font-bold">{ml.id}</span>
                          <span className="text-[10px] opacity-75 mt-0.5 font-mono">{ml.addon}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Sourcing/Quality Guarantee badge */}
                <div className="p-3 bg-[#E8F0E2]/50 border border-[#768F55]/20 rounded-2xl text-[11px] text-[#4A5D31] flex gap-2">
                  <span className="text-base">🌾</span>
                  <span>
                    Our organic milk alternatives are loaded with cold-pressed vitamins and contain zero processed sucrose.
                  </span>
                </div>

                {/* Calculate Customize Price and Add Button */}
                <div className="flex items-center justify-between border-t border-[#C68B59]/15 pt-4">
                  <div>
                    <span className="text-[10px] block font-bold text-[#3E2723]/50 uppercase tracking-widest">Calculated Subtotal</span>
                    <span className="font-serif text-xl font-extrabold text-[#C68B59] font-mono">
                      ${(
                        customizingItem.price +
                        (selectedSize === 'Tall' ? 0.50 : selectedSize === 'Grande' ? 1.00 : 0) +
                        (selectedMilk === 'Oat' || selectedMilk === 'Almond' ? 0.50 : 0)
                      ).toFixed(2)}
                    </span>
                  </div>

                  <button
                    id="btn-confirm-customize"
                    onClick={handleConfirmAdd}
                    className="bg-[#2C1E16] hover:bg-[#C68B59] text-[#FFF8E7] font-bold text-xs uppercase tracking-wider py-3.5 px-6 rounded-xl transition-all shadow-md active:scale-95 flex items-center gap-2"
                  >
                    <span>Secure in Basket</span>
                    <span>→</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
