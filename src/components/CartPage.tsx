import React, { useState } from 'react';
import { ShoppingBag, Minus, Plus, Trash2, ArrowRight, Sparkles, AlertCircle, ShoppingCart } from 'lucide-react';
import { CartItem } from '../types';

interface CartPageProps {
  cart: CartItem[];
  onUpdateQuantity: (index: number, newQty: number) => void;
  onRemoveItem: (index: number) => void;
  onClearCart: () => void;
  userEmail: string | null;
  onRequireLogin: () => void;
  setViewMode: (mode: 'home' | 'menu' | 'about' | 'contact' | 'orders-events' | 'cart') => void;
}

export default function CartPage({
  cart,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  userEmail,
  onRequireLogin,
  setViewMode,
}: CartPageProps) {
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [checkoutComplete, setCheckoutComplete] = useState(false);
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('credit_card');
  const [cardNumber, setCardNumber] = useState('');
  const [paymentError, setPaymentError] = useState('');

  // Calculate Subtotal including customizations
  const subtotal = cart.reduce((acc, item) => {
    let basePrice = item.menuItem.price;
    if (item.selectedSize === 'Tall') basePrice += 0.50;
    if (item.selectedSize === 'Grande') basePrice += 1.00;
    if (item.milkType === 'Oat' || item.milkType === 'Almond') basePrice += 0.50;
    
    return acc + (basePrice * item.quantity);
  }, 0);

  const tax = subtotal * 0.0825; // 8.25% TAX
  const total = subtotal + tax + (subtotal > 0 ? 1.50 : 0); // $1.50 packaging/convenience fee

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPaymentError('');

    if (paymentMethod === 'credit_card' && (!cardNumber || cardNumber.length < 15)) {
      setPaymentError('Please enter a valid credit card number (15+ digits).');
      return;
    }

    setIsCheckingOut(true);

    try {
      const resp = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: userEmail,
          totalAmount: total,
          items: cart,
          address,
          notes,
          paymentMethod,
          cardNumber
        })
      });

      if (!resp.ok) {
        const body = await resp.json();
        setPaymentError(body.error || 'Checkout failed!');
        setIsCheckingOut(false);
        return;
      }

      setIsCheckingOut(false);
      setCheckoutComplete(true);
      
      // Cleanup after success
      setTimeout(() => {
        onClearCart();
        setCheckoutComplete(false);
        setAddress('');
        setNotes('');
        setCardNumber('');
        setPaymentMethod('credit_card');
        setViewMode('orders-events');
      }, 3500);
    } catch (error) {
      console.error(error);
      setIsCheckingOut(false);
      setPaymentError('Network error. Checkout failed!');
    }
  };

  if (checkoutComplete) {
    return (
      <div id="cart-success-view" className="bg-white rounded-3xl p-8 sm:p-16 border border-[#C68B59]/20 shadow-xl max-w-2xl mx-auto flex flex-col items-center justify-center text-center space-y-6 bg-grain">
        <div className="w-20 h-20 bg-[#768F55] text-[#FFF8E7] rounded-full flex items-center justify-center shadow-lg text-3xl font-bold animate-bounce">
          🎉
        </div>
        <h3 className="font-serif text-3xl sm:text-4xl font-extrabold text-[#2C1E16]">Order Placed Successfully!</h3>
        <p className="text-sm sm:text-base text-[#3E2723]/85 leading-relaxed max-w-md">
          Your fresh artisan beverages and bakery goods are being handcrafted by our master baristas right now.
        </p>
        
        <div className="bg-[#2C1E16] text-[#FFF8E7] p-6 rounded-2xl w-full border border-[#C68B59]/30 text-left space-y-3 font-mono">
          <p className="text-xs sm:text-sm flex justify-between">
            <span>ORDER STATUS:</span>
            <span className="text-[#8CA96B] font-bold">BREWING / HANDCRAFTING</span>
          </p>
          <p className="text-xs sm:text-sm flex justify-between">
            <span>ESTIMATED TIME:</span>
            <span className="text-[#FFF8E7] font-bold">10 - 15 MINUTES</span>
          </p>
          {address && (
            <p className="text-xs sm:text-sm text-[#FFF8E7]/80 italic border-t border-[#C68B59]/20 pt-2 line-clamp-2">
              Pickup/Delivery point: {address}
            </p>
          )}
        </div>
        <p className="text-xs text-[#3E2723]/50 animate-pulse font-sans">
          Navigating to your Past Orders & Events Ledger shortly...
        </p>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div id="cart-empty-view" className="bg-white rounded-3xl p-10 sm:p-20 border border-[#C68B59]/15 shadow-xl max-w-2xl mx-auto flex flex-col items-center justify-center text-center space-y-6 bg-grain">
        <div className="w-20 h-20 bg-[#F5E6D3] rounded-full flex items-center justify-center text-[#C68B59] shadow-sm">
          <ShoppingBag className="w-10 h-10 opacity-75" />
        </div>
        <h3 className="font-serif text-2xl font-extrabold text-[#3E2723]">Your Tray is Empty</h3>
        <p className="text-sm sm:text-base text-[#3E2723]/70 max-w-md leading-relaxed font-sans">
          Explore our menu of specialty pour-overs, organic matcha lattes, and warm baked pastry layers to start filling your order tray.
        </p>
        <button
          onClick={() => setViewMode('menu')}
          className="bg-[#2C1E16] hover:bg-[#C68B59] text-[#FFF8E7] text-xs sm:text-sm font-bold uppercase tracking-wider px-8 py-3.5 rounded-xl transition-all cursor-pointer shadow-md hover:shadow-lg hover:scale-[1.02] active:scale-95"
        >
          Browse Our Menu
        </button>
      </div>
    );
  }

  return (
    <div id="cart-page-container" className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#C68B59]/25 pb-5">
        <div className="flex items-center gap-3">
          <div className="bg-[#2C1E16] text-[#FFF8E7] p-3 rounded-2xl border border-[#C68B59]/20">
            <ShoppingCart className="w-6 h-6 text-[#C68B59]" />
          </div>
          <div>
            <h2 className="font-serif text-3xl font-extrabold text-[#2C1E16]">Your Order Tray</h2>
            <p className="text-xs text-[#3E2723]/60 font-sans uppercase tracking-wider mt-0.5">
              Review selected delicacies & preferences
            </p>
          </div>
        </div>
        
        <button
          onClick={onClearCart}
          className="self-start sm:self-center px-4 py-2 border border-red-900/20 text-red-700 hover:bg-red-50 hover:text-red-900 text-xs uppercase tracking-wider font-bold rounded-xl transition-all cursor-pointer"
        >
          Clear Entire Tray
        </button>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Cart Items (8 Cols) */}
        <div className="lg:col-span-7 space-y-4">
          <h3 className="text-xs font-bold text-[#3E2723]/60 uppercase tracking-widest flex items-center gap-2 mb-2">
            <span>Selected Delicacies</span>
            <span className="bg-[#C68B59] text-white text-[10px] font-bold font-mono px-2 py-0.5 rounded-full">
              {cart.reduce((sum, item) => sum + item.quantity, 0)} items
            </span>
          </h3>

          <div className="space-y-4">
            {cart.map((item, index) => {
              let customizedPrice = item.menuItem.price;
              if (item.selectedSize === 'Tall') customizedPrice += 0.50;
              if (item.selectedSize === 'Grande') customizedPrice += 1.00;
              if (item.milkType && item.milkType !== 'None' && (item.milkType === 'Oat' || item.milkType === 'Almond')) {
                customizedPrice += 0.50;
              }

              return (
                <div
                  key={`${item.menuItem.id}-${index}`}
                  className="bg-white rounded-2xl p-4 border border-[#C68B59]/15 flex gap-4 shadow-sm hover:shadow-md transition-all group relative overflow-hidden bg-grain"
                >
                  <img
                    src={item.menuItem.image}
                    alt={item.menuItem.name}
                    referrerPolicy="no-referrer"
                    className="w-20 h-20 rounded-xl object-cover border border-[#C68B59]/10 self-center"
                  />
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start">
                        <h4 className="font-serif text-base font-bold text-[#2C1E16] group-hover:text-[#C68B59] transition-colors leading-tight">
                          {item.menuItem.name}
                        </h4>
                        <button
                          onClick={() => onRemoveItem(index)}
                          className="text-[#3E2723]/40 hover:text-red-600 p-1 rounded-lg hover:bg-red-50 transition-all absolute top-4 right-4"
                          title="Remove delicacy"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      
                      {/* Options badge list info */}
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        <span className="text-[10px] font-bold bg-[#F5E6D3] text-[#3E2723] px-2.5 py-1 rounded-md border border-[#C68B59]/10">
                          Size: {item.selectedSize}
                        </span>
                        {item.milkType && item.milkType !== 'None' && (
                          <span className="text-[10px] font-bold bg-[#E8F0E2] text-[#4A5D31] px-2.5 py-1 rounded-md border border-[#768F55]/10">
                            Milk: {item.milkType}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex justify-between items-center mt-4">
                      <span className="text-sm font-mono font-bold text-[#C68B59]">
                        ${(customizedPrice * item.quantity).toFixed(2)}
                      </span>

                      <div className="flex items-center bg-[#F5E6D3] rounded-xl p-1 border border-[#C68B59]/15">
                        <button
                          onClick={() => onUpdateQuantity(index, item.quantity - 1)}
                          className="text-[#3E2723] hover:bg-white p-1 rounded-lg transition-all"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3 text-xs font-bold font-mono text-[#2C1E16] min-w-[24px] text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => onUpdateQuantity(index, item.quantity + 1)}
                          className="text-[#3E2723] hover:bg-white p-1 rounded-lg transition-all"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Checkout Preferences (5 Cols) */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-[#C68B59]/15 shadow-md space-y-6 bg-grain">
          <div>
            <h3 className="font-serif text-lg font-bold text-[#2C1E16] mb-1 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#C68B59]" />
              Checkout & Payment
            </h3>
            <p className="text-xs text-[#3E2723]/60">Customize coordinates for preparation</p>
          </div>

          <form onSubmit={handleCheckoutSubmit} className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-[#3E2723]/70 uppercase tracking-wider mb-1.5">
                Table pickup or Delivery Address
              </label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder='e.g., Table 4-A, Bar counter, or "128 Bean Blvd"'
                className="w-full bg-[#FFF8E7]/30 text-xs border border-[#C68B59]/25 rounded-xl py-2.5 px-3.5 text-[#3E2723] outline-none focus:border-[#C68B59] focus:bg-white transition-all font-sans shadow-inner"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-[#3E2723]/70 uppercase tracking-wider mb-1.5">
                Barista Notes / Special instructions
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. extra espresso shot, caramel drizzle, extra hot"
                className="w-full bg-[#FFF8E7]/30 text-xs border border-[#C68B59]/25 rounded-xl py-2.5 px-3.5 text-[#3E2723] outline-none focus:border-[#C68B59] focus:bg-white transition-all font-sans shadow-inner"
              />
            </div>

            <div className="p-3 bg-[#FFF8E7] rounded-xl border border-[#C68B59]/10 text-[11px] text-[#3E2723]/70 flex gap-2">
              <AlertCircle className="w-4 h-4 text-[#C68B59] shrink-0" />
              <span>We hold our drinks for up to 45 mins. Fresh temperature is absolutely guaranteed.</span>
            </div>

            <div className="border-t border-[#C68B59]/15 pt-4 space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-[#3E2723]/70 uppercase tracking-wider mb-1.5">
                  Payment Method
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full bg-white text-xs border border-[#C68B59]/25 rounded-xl py-2.5 px-3 text-[#3E2723] outline-none focus:border-[#C68B59] transition-all cursor-pointer font-sans"
                >
                  <option value="credit_card">Credit / Debit Card</option>
                  <option value="cash">Pay on Counter (Cash)</option>
                </select>
              </div>

              {paymentMethod === 'credit_card' && (
                <div>
                  <label className="block text-[10px] font-bold text-[#3E2723]/70 uppercase tracking-wider mb-1.5">
                    Card Number
                  </label>
                  <input
                    type="text"
                    required={paymentMethod === 'credit_card'}
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    placeholder="4000 1234 5678 9010"
                    className="w-full bg-[#FFF8E7]/30 text-xs border border-[#C68B59]/25 rounded-xl py-2.5 px-3.5 text-[#3E2723] outline-none focus:border-[#C68B59] focus:bg-white transition-all font-mono shadow-inner"
                  />
                </div>
              )}
            </div>

            {paymentError && (
              <div className="bg-red-50 text-red-600 p-3 rounded-xl border border-red-150 text-xs text-center font-medium">
                {paymentError}
              </div>
            )}

            {/* Summary Box */}
            <div className="bg-[#FFF8E7]/50 rounded-2xl p-4 border border-[#C68B59]/15 space-y-2.5 text-xs shadow-inner">
              <div className="flex justify-between text-[#3E2723]/80">
                <span>Items Subtotal</span>
                <span className="font-mono font-bold">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-[#3E2723]/80">
                <span>Oregon Sales Tax (8.25%)</span>
                <span className="font-mono font-bold">${tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-[#3E2723]/80">
                <span>Packaging & Biobox Fee</span>
                <span className="font-mono font-bold">$1.50</span>
              </div>
              <div className="border-t border-[#C68B59]/20 pt-2.5 flex justify-between font-extrabold text-sm text-[#2C1E16]">
                <span>Total Amount</span>
                <span className="font-mono text-[#C68B59] text-base">${total.toFixed(2)}</span>
              </div>
            </div>

            {!userEmail ? (
              <button
                type="button"
                onClick={onRequireLogin}
                className="w-full bg-[#2C1E16] text-[#FFF8E7] hover:bg-[#C68B59] transition-colors py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 cursor-pointer active:scale-95 text-xs uppercase tracking-wider shadow"
              >
                <span>Access Account to Checkout</span>
              </button>
            ) : (
              <button
                type="submit"
                disabled={isCheckingOut}
                className="w-full bg-[#2C1E16] text-[#FFF8E7] hover:bg-[#C68B59] transition-colors py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 cursor-pointer active:scale-95 text-xs uppercase tracking-wider shadow"
              >
                {isCheckingOut ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Transmitting Order...</span>
                  </>
                ) : (
                  <>
                    <span>Submit Coffee Order</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
