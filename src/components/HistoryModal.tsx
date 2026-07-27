import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Calendar, ShoppingBag, Clock } from 'lucide-react';

interface HistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  userEmail: string | null;
}

export default function HistoryModal({ isOpen, onClose, userEmail }: HistoryModalProps) {
  const [history, setHistory] = useState<{ bookings: any[], orders: any[] }>({ bookings: [], orders: [] });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen && userEmail) {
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
  }, [isOpen, userEmail]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 15 }}
          className="bg-[#FFF8E7] w-full max-w-2xl rounded-3xl shadow-xl border border-[#C68B59]/20 flex flex-col max-h-[80vh] overflow-hidden bg-grain"
        >
          {/* Header */}
          <div className="px-6 py-4 bg-[#2C1E16] text-[#FFF8E7] flex items-center justify-between">
            <h3 className="font-serif text-xl font-bold tracking-tight">Your History</h3>
            <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-all">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6 overflow-y-auto flex-1 space-y-8">
            {isLoading ? (
              <div className="text-center py-10 font-mono text-[#3E2723]/60">Loading your securely stored history...</div>
            ) : (!history.bookings.length && !history.orders.length) ? (
              <div className="text-center py-10 font-mono text-[#3E2723]/60">No history found for {userEmail}. Start exploring our menu or reserve a table!</div>
            ) : (
              <>
                {history.bookings.length > 0 && (
                  <div className="space-y-4">
                    <h4 className="font-serif text-lg font-bold text-[#3E2723] flex items-center gap-2 border-b border-[#C68B59]/20 pb-2">
                      <Calendar className="w-5 h-5 text-[#C68B59]" /> Table Reservations
                    </h4>
                    <div className="flex flex-row overflow-x-auto gap-4 pb-3 custom-scrollbar snap-x snap-mandatory">
                      {history.bookings.map((b, i) => (
                        <div key={i} className="bg-white p-4 rounded-xl border border-[#C68B59]/15 shadow-sm space-y-1 w-[260px] shrink-0 snap-start">
                          <div className="flex justify-between items-start">
                            <span className="font-semibold text-[#2C1E16] text-sm">Reserved for {b.guests} Guests</span>
                            <span className="text-[10px] font-mono bg-[#E8F0E2] text-[#4A5D31] px-2 py-0.5 rounded-full uppercase">{b.status}</span>
                          </div>
                          <p className="text-xs text-[#3E2723]/70 flex items-center gap-1.5 pt-1">
                            <Clock className="w-3.5 h-3.5" />
                            {b.date} at {b.time}
                          </p>
                          {b.special_requests && (
                            <p className="text-[11px] text-[#C68B59] mt-2 italic font-serif truncate" title={b.special_requests}>Note: "{b.special_requests}"</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {history.orders.length > 0 && (
                  <div className="space-y-4">
                    <h4 className="font-serif text-lg font-bold text-[#3E2723] flex items-center gap-2 border-b border-[#C68B59]/20 pb-2">
                      <ShoppingBag className="w-5 h-5 text-[#C68B59]" /> Past Orders
                    </h4>
                    <div className="flex flex-row overflow-x-auto gap-4 pb-3 custom-scrollbar snap-x snap-mandatory">
                      {history.orders.map((o, i) => (
                        <div key={i} className="bg-white p-4 rounded-xl border border-[#C68B59]/15 shadow-sm space-y-3 w-[280px] shrink-0 snap-start">
                          <div className="flex justify-between items-center text-sm">
                            <span className="font-semibold text-[#2C1E16]">Order #{o.id}</span>
                            <span className="font-mono text-[#C68B59] font-bold">${o.total_amount.toFixed(2)}</span>
                          </div>
                          <div className="text-[10px] text-[#3E2723]/50 font-mono tracking-wide uppercase border-b border-[#C68B59]/10 pb-2">
                            {new Date(o.created_at + 'Z').toLocaleString()} • STATUS: {o.status}
                          </div>
                          <div className="space-y-1.5 pt-1 text-xs text-[#3E2723]/80 overflow-y-auto max-h-[85px] custom-scrollbar pr-1">
                            {o.items.map((item: any, idx: number) => (
                              <div key={idx} className="flex justify-between items-center bg-[#FFF8E7] p-2 rounded-lg border border-[#C68B59]/5">
                                <span className="truncate max-w-[130px]">{item.quantity}x {item.item_name} {item.size && `(${item.size})`}</span>
                                <span className="font-mono">${(item.price * item.quantity).toFixed(2)}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
