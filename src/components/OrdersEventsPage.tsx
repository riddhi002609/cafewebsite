import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ShoppingBag, Calendar, Clock, Key, RefreshCw, CheckCircle, Eye, EyeOff, LayoutGrid, ChevronLeft } from 'lucide-react';

interface OrdersEventsPageProps {
  userEmail: string | null;
  onBack: () => void;
  onOpenAuth: () => void;
}

export default function OrdersEventsPage({ userEmail, onBack, onOpenAuth }: OrdersEventsPageProps) {
  const [history, setHistory] = useState<{ bookings: any[], orders: any[], event_requests: any[] }>({
    bookings: [],
    orders: [],
    event_requests: []
  });
  const [isLoading, setIsLoading] = useState(false);

  const fetchHistory = () => {
    if (userEmail) {
      setIsLoading(true);
      fetch(`/api/history?email=${encodeURIComponent(userEmail)}`)
        .then((res) => res.json())
        .then((data) => {
          setHistory(data);
          setIsLoading(false);
        })
        .catch((err) => {
          console.error('Failed to load ledger history:', err);
          setIsLoading(false);
        });
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [userEmail]);

  const handleUpdateOrderStatus = (orderId: number, newStatus: string) => {
    if (userEmail) {
      fetch(`/api/orders/${orderId}/status`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email: userEmail, status: newStatus })
      })
        .then((res) => {
          if (res.ok) {
            fetchHistory();
          }
        })
        .catch((err) => console.error(err));
    }
  };

  const handleToggleEventPublic = (eventId: number) => {
    if (userEmail) {
      fetch(`/api/events/${eventId}/toggle-public`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: userEmail })
      })
        .then((res) => res.json())
        .then(() => fetchHistory())
        .catch((err) => console.error(err));
    }
  };

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-12 bg-grain text-[#3E2723]">
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Breadcrumb / Back button */}
        <div className="flex justify-between items-center bg-[#2C1E16] p-4 rounded-2xl text-[#FFF8E7] border border-[#C68B59]/20 shadow-md">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-xs uppercase tracking-widest font-bold hover:text-[#C68B59] transition-all cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5 text-[#C68B59]" />
            <span>Return to Cafe Home</span>
          </button>
          
          <div className="flex items-center gap-2">
            {userEmail && (
              <button
                onClick={fetchHistory}
                disabled={isLoading}
                className="p-2 text-white/70 hover:text-white bg-white/5 hover:bg-white/10 rounded-xl transition-all cursor-pointer"
                title="Refresh Records"
              >
                <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              </button>
            )}
            <span className="text-[10px] font-mono bg-[#768F55] text-white py-1 px-3 rounded-full uppercase font-bold tracking-wider">
              Secure Ledger View
            </span>
          </div>
        </div>

        {/* Dynamic Title */}
        <div className="space-y-3">
          <h2 className="font-serif text-3xl sm:text-4xl font-extrabold text-[#2C1E16] tracking-tight">
            My Historic Logs & Receipts
          </h2>
          <p className="text-sm text-[#3E2723]/70 font-sans max-w-2xl leading-relaxed">
            Review your digital coffee bar history: including past roast beverage receipts, active co-work table holds, and custom group party reservations.
          </p>
        </div>

        {!userEmail ? (
          <div className="bg-[#FFF8E7] rounded-3xl p-12 text-center border border-[#C68B59]/20 shadow-md max-w-lg mx-auto space-y-6">
            <div className="w-16 h-16 bg-[#C68B59]/10 rounded-full flex items-center justify-center text-[#C68B59] mx-auto">
              <Key className="w-8 h-8" />
            </div>
            <h3 className="font-serif text-xl font-bold text-[#2C1E16]">Interactive Portal Locked</h3>
            <p className="text-xs text-[#3E2723]/75 leading-relaxed">
              Connect with your regular regular account coordinates to securely download receipts, check co-work desks and table times, and unlock VIP Gold Club points!
            </p>
            <button
              onClick={onOpenAuth}
              className="bg-[#C68B59] hover:bg-[#A05C30] text-white font-bold text-xs uppercase tracking-widest px-6 py-3.5 rounded-xl transition-all shadow-md hover:shadow-lg cursor-pointer"
            >
              Unlock Access & Login
            </button>
          </div>
        ) : isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-3 text-center">
            <div className="w-12 h-12 border-2 border-[#C68B59] border-t-transparent rounded-full animate-spin" />
            <p className="text-xs font-mono text-[#3E2723]/60">Downloading secure receipts stack...</p>
          </div>
        ) : (history.orders.length === 0 && history.bookings.length === 0 && history.event_requests.length === 0) ? (
          <div className="bg-[#FFF8E7] rounded-3xl p-12 text-center border border-[#C68B59]/20 shadow-md max-w-lg mx-auto space-y-4">
            <h3 className="font-serif text-lg font-bold text-[#2C1E16]">Your Ledger is Freshly Brewed</h3>
            <p className="text-xs text-[#3E2723]/70">
              There are no orders, tables, or events submitted under <strong className="text-[#2C1E16] underline">{userEmail}</strong> yet.
            </p>
            <p className="text-xs text-[#3E2723]/50 italic">
              Order some espresso pods, custom bakes, or book a table hold from our main menu to build up points!
            </p>
            <button
              onClick={onBack}
              className="bg-[#2C1E16] text-[#FFF8E7] hover:bg-[#C68B59] text-xs font-bold uppercase tracking-widest px-5 py-3 rounded-xl transition-all cursor-pointer"
            >
              Order Now
            </button>
          </div>
        ) : (
          <div className="space-y-12">
            {/* 1. PAST ORDERS (HORIZONTAL ROW VIEW) */}
            {history.orders.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 border-b border-[#C68B59]/20 pb-2">
                  <ShoppingBag className="w-5 h-5 text-[#C68B59]" />
                  <h3 className="font-serif text-lg font-bold text-[#2C1E16]">Past Orders & Beverage Receipts</h3>
                  <span className="text-[10px] font-mono bg-[#FFF8E7] px-2 py-0.5 rounded border border-[#C68B59]/10 text-[#3E2723]/60 ml-auto font-bold">
                    {history.orders.length} orders
                  </span>
                </div>

                <div className="flex flex-row overflow-x-auto gap-6 pb-4 custom-scrollbar snap-x snap-mandatory scroll-smooth">
                  {history.orders.map((order, i) => (
                    <div
                      key={`order-${i}`}
                      className="bg-[#FFFBF4] p-5 rounded-2xl border border-[#C68B59]/20 shadow-md space-y-4 w-[320px] sm:w-[350px] shrink-0 snap-start transition-all hover:scale-[1.01]"
                    >
                      <div className="flex justify-between items-start border-b border-[#C68B59]/10 pb-2">
                        <div>
                          <span className="text-xs font-mono text-[#3E2723]/70 bg-white px-2 py-0.5 rounded shadow-xs border border-[#C68B59]/10">
                            Ticket #{order.id}
                          </span>
                          <p className="text-[10px] text-[#3E2723]/50 mt-1 uppercase tracking-wider font-mono">
                            {new Date(order.created_at).toLocaleString()}
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="font-extrabold text-md text-[#768F55]">${order.total_amount.toFixed(2)}</span>
                        </div>
                      </div>

                      <ul className="space-y-2 max-h-[100px] overflow-y-auto custom-scrollbar pr-2.5">
                        {order.items.map((item: any, idx: number) => (
                          <li key={idx} className="flex justify-between text-xs gap-3">
                            <span className="text-[#2C1E16] font-semibold truncate max-w-[180px]">
                              {item.quantity}x {item.item_name}
                            </span>
                            <span className="text-[#3E2723]/60 font-mono text-[10px] shrink-0">
                              {item.size} • {item.milk_type}
                            </span>
                          </li>
                        ))}
                      </ul>

                      {order.address && (
                        <p className="text-[10px] text-gray-500 font-sans italic truncate">
                          To: {order.address}
                        </p>
                      )}

                      <div className="pt-2 flex items-center justify-between text-xs font-mono text-[#3E2723]/75 bg-[#FFF8E7] p-2.5 rounded-xl border border-[#C68B59]/10 shadow-inner">
                        <div className="flex flex-col">
                          <span>Status: <strong className="text-[#C68B59] uppercase">{order.status}</strong></span>
                          <span className="text-[9px] text-gray-400 font-mono tracking-wide">Method: {order.paymentMethod || 'card'}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          {order.status === 'pending_payment' ? (
                            userEmail === 'riddhimaheshwari26@gmail.com' ? (
                              <button
                                onClick={() => handleUpdateOrderStatus(order.id, 'paid')}
                                className="bg-[#768F55] hover:bg-[#647c47] text-white font-bold text-[10px] px-2.5 py-1 rounded shadow transition-colors cursor-pointer"
                              >
                                Mark Paid Done
                              </button>
                            ) : (
                              <span className="text-amber-600 font-bold animate-pulse text-[10px]">⏳ Pending Cash</span>
                            )
                          ) : (
                            <span className="flex items-center gap-1 text-[#768F55] font-bold text-[10px]">
                              <CheckCircle className="w-3.5 h-3.5 text-[#768F55]" />
                              Paid Done
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 2. TABLE RESERVATIONS (HORIZONTAL ROW VIEW) */}
            {history.bookings.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 border-b border-[#C68B59]/20 pb-2">
                  <Calendar className="w-5 h-5 text-[#C68B59]" />
                  <h3 className="font-serif text-lg font-bold text-[#2C1E16]">Table Reservations & Co-Work Holds</h3>
                  <span className="text-[10px] font-mono bg-[#FFF8E7] px-2 py-0.5 rounded border border-[#C68B59]/10 text-[#3E2723]/60 ml-auto font-bold">
                    {history.bookings.length} reservations
                  </span>
                </div>

                <div className="flex flex-row overflow-x-auto gap-6 pb-4 custom-scrollbar snap-x snap-mandatory scroll-smooth">
                  {history.bookings.map((b, i) => (
                    <div
                      key={`booking-${i}`}
                      className="bg-white p-5 rounded-2xl border border-[#C68B59]/15 shadow-md space-y-3 w-[280px] sm:w-[310px] shrink-0 snap-start"
                    >
                      <div className="flex justify-between items-start">
                        <span className="font-serif font-bold text-[#2C1E16] text-sm">
                          Reserved for {b.guests} Guests
                        </span>
                        <span className="text-[9px] font-mono bg-[#E8F0E2] text-[#4A5D31] px-2.5 py-0.5 rounded-full uppercase font-bold tracking-wider">
                          {b.status}
                        </span>
                      </div>

                      <div className="space-y-1 pt-1 text-xs">
                        <p className="text-[#3E2723]/80 font-semibold flex items-center gap-1.5 leading-relaxed">
                          <Clock className="w-3.5 h-3.5 text-[#C68B59]" />
                          Date: {b.date}
                        </p>
                        <p className="text-[#3E2723]/60 font-mono text-[11px] pl-5">
                          Time Slot: {b.time}
                        </p>
                      </div>

                      {(b.specialRequests || b.special_requests) && (
                        <p className="text-[11px] text-[#C68B59] italic font-serif bg-[#FFF8E7]/50 p-2 rounded-lg border border-[#C68B59]/5 truncate" title={b.specialRequests || b.special_requests}>
                          Notes: "{b.specialRequests || b.special_requests}"
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 2.5 EVENT REQUESTS SECTION */}
            {history.event_requests.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 border-b border-[#C68B59]/20 pb-2">
                  <LayoutGrid className="w-5 h-5 text-[#C68B59]" />
                  <h3 className="font-serif text-lg font-bold text-[#2C1E16]">Submitted Event Requests</h3>
                  <span className="text-[10px] font-mono bg-[#FFF8E7] px-2 py-0.5 rounded border border-[#C68B59]/10 text-[#3E2723]/60 ml-auto font-bold">
                    {history.event_requests.length} requests
                  </span>
                </div>

                <div className="flex flex-row overflow-x-auto gap-6 pb-4 custom-scrollbar snap-x snap-mandatory scroll-smooth">
                  {history.event_requests.map((event, i) => (
                    <div
                      key={`event-req-${i}`}
                      className="bg-[#FFFBF4] p-5 rounded-2xl border border-[#C68B59]/20 shadow-md space-y-4 w-[300px] sm:w-[330px] shrink-0 snap-start"
                    >
                      <div className="flex justify-between items-start border-b border-[#C68B59]/10 pb-2">
                        <div>
                          <span className="text-xs font-mono text-[#3E2723]/60 bg-white px-2 py-0.5 rounded border border-[#C68B59]/10 font-bold shadow-xs">
                            Event Request
                          </span>
                          <p className="text-[9px] text-[#3E2723]/50 mt-1 uppercase font-mono">
                            {new Date(event.createdAt || event.created_at).toLocaleString()}
                          </p>
                        </div>
                        <span className="font-serif font-bold text-[#C68B59] text-xs text-right truncate max-w-[130px]" title={event.eventType}>
                          {event.eventType}
                        </span>
                      </div>

                      <div className="space-y-1.5 text-xs">
                        <p className="font-bold text-[#2C1E16] truncate">{event.name}</p>
                        <p className="text-[#3E2723]/70 font-semibold font-sans">Date Slot: {event.eventDate}</p>
                        <p className="text-[#3E2723]/60 font-mono text-[10px]">Expected Guests: {event.expectedGuests}</p>
                      </div>

                      {(event.specialRequests || event.special_requests || event.requests) && (
                        <p className="text-[11px] text-gray-500 italic truncate" title={event.specialRequests || event.special_requests || event.requests}>
                          Client notes: {event.specialRequests || event.special_requests || event.requests}
                        </p>
                      )}

                      <div className="pt-2 flex flex-col gap-2 font-mono text-[#3E2723]/70 bg-white p-3 rounded-xl border border-[#C68B59]/10 shadow-sm">
                        <div className="flex justify-between items-center text-[10px]">
                          <span>Status: <strong className="text-[#C68B59] uppercase">{event.status}</strong></span>
                          <span className="text-[9px] text-gray-400">Public: {event.isPublic ? 'YES' : 'NO'}</span>
                        </div>
                        <button
                          onClick={() => handleToggleEventPublic(event.id)}
                          className={`w-full py-2 rounded-lg shadow-xs font-bold text-[10px] text-center transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                            event.isPublic
                              ? 'bg-[#768F55] text-white hover:bg-[#647c47]'
                              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          }`}
                        >
                          {event.isPublic ? (
                            <>
                              <EyeOff className="w-3.5 h-3.5" />
                              <span>Publicly Highlighted</span>
                            </>
                          ) : (
                            <>
                              <Eye className="w-3.5 h-3.5" />
                              <span>Render Publicly</span>
                            </>
                          )}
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
  );
}
