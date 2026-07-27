import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ShoppingBag, CheckCircle, Clock } from 'lucide-react';
import { CartItem } from '../types';

interface OrdersSectionProps {
  cart: CartItem[];
  userEmail: string | null;
  onRemoveItem: (index: number) => void;
  onCheckout: () => void;
  isCheckingOut: boolean;
}

export default function OrdersSection({ cart, userEmail, onRemoveItem, onCheckout, isCheckingOut }: OrdersSectionProps) {
  const [history, setHistory] = useState<{ bookings: any[], orders: any[], event_requests: any[] }>({ bookings: [], orders: [], event_requests: [] });
  const [isLoading, setIsLoading] = useState(false);

  const fetchHistory = () => {
    if (userEmail) {
      setIsLoading(true);
      fetch(`/api/history?email=${encodeURIComponent(userEmail)}`)
        .then(res => res.json())
        .then(data => {
          setHistory(data);
          setIsLoading(false);
         })
        .catch(err => {
          console.error(err);
          setIsLoading(false);
        });
    }
  };

  const handleUpdateOrderStatus = (orderId: number, newStatus: string) => {
    if (userEmail) {
      fetch(`/api/orders/${orderId}/status`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email: userEmail, status: newStatus })
      })
        .then(res => {
          if (res.ok) {
            fetchHistory();
          }
        })
        .catch(err => console.error(err));
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [userEmail]);

  // Expose a way to refresh history if we just checked out
  useEffect(() => {
    if (!isCheckingOut) {
      fetchHistory();
    }
  }, [isCheckingOut]);

  const totalAmount = cart.reduce((sum, item) => sum + (item.menuItem.price * item.quantity), 0);

  return (
    <section id="orders" className="py-24 px-6 md:px-12 lg:px-24 bg-white relative z-10 border-b border-[#C68B59]/20">
      <div className="max-w-6xl mx-auto space-y-16">
        
        <div className="text-center space-y-4">
          <h2 className="font-serif text-4xl md:text-5xl font-extrabold text-[#2C1E16] tracking-tight">
            My Orders & Cart
          </h2>
          <p className="text-[#3E2723]/70 font-sans max-w-xl mx-auto text-sm leading-relaxed">
            Manage your current tray and review past handcrafted beverages.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          
          {/* Current Cart */}
          <div className="space-y-6">
            <h3 className="font-serif text-2xl font-bold text-[#2C1E16] flex items-center gap-2 border-b border-[#C68B59]/20 pb-4">
              <ShoppingBag className="w-6 h-6 text-[#C68B59]" /> Current Tray
            </h3>
            
            {cart.length === 0 ? (
              <div className="bg-[#FFF8E7] rounded-3xl p-10 text-center border border-[#C68B59]/20 shadow-sm">
                <ShoppingBag className="w-10 h-10 text-[#C68B59] mx-auto mb-4 opacity-50" />
                <p className="font-serif text-lg font-bold text-[#2C1E16]">Your tray is empty</p>
                <p className="text-sm text-[#3E2723]/60 mt-2">Explore the menu to add fresh items.</p>
              </div>
            ) : (
              <div className="bg-[#FFF8E7] rounded-3xl p-6 border border-[#C68B59]/20 shadow-sm space-y-6">
                <div className="space-y-4 max-h-[40vh] overflow-y-auto pr-2">
                  {cart.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-[#C68B59]/10">
                      <div>
                        <p className="font-bold font-serif text-[#2C1E16]">{item.menuItem.name}</p>
                        <p className="text-xs text-[#3E2723]/70 font-mono mt-1">
                          {item.selectedSize} • {item.milkType} Milk • Qty: {item.quantity}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <span className="font-bold text-[#8CA96B]">${(item.menuItem.price * item.quantity).toFixed(2)}</span>
                        <button 
                          onClick={() => onRemoveItem(idx)}
                          className="text-xs text-red-500 hover:text-red-700 underline font-semibold"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="pt-4 border-t border-[#C68B59]/20 flex justify-between items-center">
                  <span className="font-bold text-[#2C1E16] uppercase tracking-wider text-sm">Total</span>
                  <span className="font-bold text-2xl text-[#8CA96B]">${totalAmount.toFixed(2)}</span>
                </div>
                
                <button
                  onClick={onCheckout}
                  disabled={isCheckingOut}
                  className="w-full bg-[#2C1E16] text-[#FFF8E7] hover:bg-[#C68B59] transition-colors py-4 rounded-xl font-bold flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer uppercase tracking-wider"
                >
                  {isCheckingOut ? 'Processing Checkout...' : 'Proceed to Checkout Dashboard'}
                </button>
              </div>
            )}
          </div>
          
          {/* History */}
          <div className="space-y-6">
            <h3 className="font-serif text-2xl font-bold text-[#2C1E16] flex items-center gap-2 border-b border-[#C68B59]/20 pb-4">
              <Clock className="w-6 h-6 text-[#C68B59]" /> Past Orders & Events
            </h3>
                     {isLoading ? (
              <p className="text-[#3E2723]/70 font-mono text-center py-10">Loading past activity...</p>
            ) : !userEmail ? (
              <div className="bg-[#FFF8E7] rounded-3xl p-10 text-center border border-[#C68B59]/20 shadow-sm">
                <p className="font-serif text-lg font-bold text-[#2C1E16]">Please sign in</p>
                <p className="text-sm text-[#3E2723]/60 mt-2">Sign in to view your activity history.</p>
              </div>
            ) : (history.orders.length === 0 && history.event_requests.length === 0) ? (
              <div className="bg-[#FFF8E7] rounded-3xl p-10 text-center border border-[#C68B59]/20 shadow-sm">
                <p className="font-serif text-lg font-bold text-[#2C1E16]">No past activity</p>
                <p className="text-sm text-[#3E2723]/60 mt-2">Your completed orders and events will appear here.</p>
              </div>
            ) : (
              <div className="space-y-6">
                {history.orders.length > 0 && (
                  <div className="space-y-3">
                    <p className="text-[10px] font-bold text-[#C68B59] tracking-wider uppercase font-mono">Past Orders Receipts</p>
                    <div className="flex flex-row overflow-x-auto gap-4 pb-3 custom-scrollbar snap-x snap-mandatory">
                      {history.orders.map((order, i) => (
                        <div key={`order-${i}`} className="bg-[#FFF8E7] p-4 rounded-2xl border border-[#C68B59]/20 shadow-sm space-y-3 w-[290px] shrink-0 snap-start">
                          <div className="flex justify-between items-start border-b border-[#C68B59]/10 pb-2">
                            <div>
                              <span className="text-xs font-mono text-[#3E2723]/60 bg-white px-2 py-0.5 rounded shadow-sm border border-[#C68B59]/10">
                                Order #{order.id}
                              </span>
                              {order.customerEmail && order.customerEmail !== userEmail && (
                                <p className="text-[10px] text-gray-500 font-mono mt-1 font-semibold truncate max-w-[150px]">
                                  Cust: {order.customerEmail}
                                </p>
                              )}
                              <p className="text-[10px] text-[#3E2723]/50 mt-1 uppercase tracking-wider">
                                {new Date(order.created_at).toLocaleString()}
                              </p>
                            </div>
                            <span className="font-bold text-[#8CA96B]">${order.total_amount.toFixed(2)}</span>
                          </div>
                          
                          <ul className="space-y-1.5 pt-1 overflow-y-auto max-h-[80px] custom-scrollbar pr-1">
                            {order.items.map((item: any, idx: number) => (
                              <li key={idx} className="flex justify-between text-xs gap-2">
                                <span className="text-[#2C1E16] font-medium truncate max-w-[140px]">{item.quantity}x {item.item_name}</span>
                                <span className="text-[#3E2723]/60 font-mono text-[10px] shrink-0">
                                  {item.size} • {item.milk_type}
                                </span>
                              </li>
                            ))}
                          </ul>
                          
                          <div className="pt-2 flex items-center justify-between text-xs font-mono text-[#3E2723]/70 bg-white p-2 rounded-lg border border-[#C68B59]/10 shadow-sm">
                            <div className="flex flex-col">
                              <span>Status: <strong className="text-[#C68B59] uppercase">{order.status}</strong></span>
                              <span className="text-[9px] text-gray-400 capitalize">Method: {order.paymentMethod || 'card'}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              {order.status === 'pending_payment' ? (
                                userEmail === 'riddhimaheshwari26@gmail.com' ? (
                                  <button
                                    onClick={() => handleUpdateOrderStatus(order.id, 'paid')}
                                    className="bg-[#768F55] hover:bg-[#647c47] text-white font-bold text-[10px] px-2 py-1 rounded shadow transition-colors cursor-pointer"
                                  >
                                    💵 Mark Paid Done
                                  </button>
                                ) : (
                                  <span className="text-amber-600 font-bold animate-pulse text-[10px]">⏳ Pending Cash</span>
                                )
                              ) : (
                                <span className="flex items-center gap-1 text-[#8CA96B] font-bold text-[10px]"><CheckCircle className="w-3 h-3 text-[#8CA96B]" /> Paid Done</span>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {history.event_requests.length > 0 && (
                  <div className="space-y-3">
                    <p className="text-[10px] font-bold text-[#C68B59] tracking-wider uppercase font-mono">Submitted Event Requests</p>
                    <div className="flex flex-row overflow-x-auto gap-4 pb-3 custom-scrollbar snap-x snap-mandatory">
                      {history.event_requests.map((event, i) => (
                        <div key={`event-${i}`} className="bg-[#FFF8E7] p-4 rounded-2xl border border-[#C68B59]/20 shadow-sm space-y-3 w-[290px] shrink-0 snap-start">
                          <div className="flex justify-between items-start border-b border-[#C68B59]/10 pb-2">
                            <div>
                              <span className="text-xs font-mono text-[#3E2723]/60 bg-white px-2 py-0.5 rounded shadow-sm border border-[#C68B59]/10">
                                Event Request
                              </span>
                              <p className="text-[9px] text-[#3E2723]/50 mt-1 uppercase tracking-wider">
                                {new Date(event.createdAt || event.created_at).toLocaleString()}
                              </p>
                            </div>
                            <span className="font-bold text-[#2C1E16] text-xs text-right truncate max-w-[120px]">{event.eventType}</span>
                          </div>
                          
                          <div className="pt-2 space-y-1 text-xs">
                             <p className="font-bold text-[#2C1E16] truncate">{event.name}</p>
                             <p className="text-[#3E2723]/70 font-mono text-[10px]">Date: {event.eventDate}</p>
                             <p className="text-[#3E2723]/70 font-mono text-[10px]">Guests: {event.expectedGuests}</p>
                          </div>

                          <div className="pt-2 flex flex-col gap-1.5 text-xs font-mono text-[#3E2723]/70 bg-white p-2 rounded-lg border border-[#C68B59]/10 shadow-sm">
                            <div className="flex justify-between items-center text-[11px]">
                              <span>Status: <strong className="text-[#C68B59] uppercase">{event.status}</strong></span>
                            </div>
                            <button 
                              onClick={() => {
                                fetch(`/api/events/${event.id}/toggle-public`, {
                                  method: 'POST',
                                  headers: { 'Content-Type': 'application/json' },
                                  body: JSON.stringify({ email: userEmail })
                                })
                                  .then(res => res.json())
                                  .then(() => {
                                    fetchHistory();
                                  })
                                  .catch(err => console.error(err));
                              }}
                              className={`w-full py-1.5 rounded shadow-sm font-bold text-[10px] text-center transition-colors cursor-pointer ${event.isPublic ? 'bg-[#8CA96B] text-white hover:bg-[#7a955b]' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
                            >
                              {event.isPublic ? 'Publicly Visible' : 'Make Public'}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
            
          </div>
          
        </div>
      </div>
    </section>
  );
}
