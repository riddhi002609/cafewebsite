import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Calendar, Users, X, Share2, Instagram, Twitter, Facebook, Link as LinkIcon, Music, Briefcase, PartyPopper, Book, Trash2 } from 'lucide-react';

const getEventIcon = (type: string) => {
  switch (type) {
    case 'Live Music Concert': return Music;
    case 'Community': return Users;
    case 'Book Club/Meetup': return Book;
    case 'Private Party': return PartyPopper;
    default: return Calendar;
  }
};

const formatDateToBlock = (dateString: string) => {
  if (!dateString) return { month: 'TBD', day: '' };
  try {
    const d = new Date(dateString);
    const month = d.toLocaleString('default', { month: 'short' }).toUpperCase();
    const day = d.getDate().toString().padStart(2, '0');
    return { month, day };
  } catch {
    return { month: 'TBD', day: '' };
  }
};

interface EventsSectionProps {
  userEmail: string | null;
}

export default function EventsSection({ userEmail }: EventsSectionProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [events, setEvents] = useState<any[]>([]);
  const [isLoadingEvents, setIsLoadingEvents] = useState(true);
  
  const [formState, setFormState] = useState({
    name: '',
    email: '',
    phone: '',
    eventType: 'Private Party',
    date: '',
    guests: '10',
    requests: ''
  });
  const [isCopied, setIsCopied] = useState<{ [key: number]: boolean }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleCopyLink = (id: number) => {
    // In a real app this would copy the event URL
    navigator.clipboard.writeText(`https://caffeinebar.com/events/${id}`);
    setIsCopied({ ...isCopied, [id]: true });
    setTimeout(() => {
      setIsCopied({ ...isCopied, [id]: false });
    }, 2000);
  };

  const handleShare = (platform: string, id: number) => {
    // Mock sharing
    console.log(`Shared event ${id} to ${platform}`);
  };

  const fetchEvents = async () => {
    try {
      setIsLoadingEvents(true);
      const url = userEmail 
        ? `/api/events?email=${encodeURIComponent(userEmail)}` 
        : '/api/events';
      const response = await fetch(url);
      if (response.ok) {
        const data = await response.json();
        setEvents(data);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoadingEvents(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, [userEmail]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const response = await fetch('/api/events', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formState),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to submit event request');
      }

      alert('Thank you! Your event request has been submitted. We will contact you shortly.');
      setIsModalOpen(false);
      setFormState({
        name: '',
        email: '',
        phone: '',
        eventType: 'Private Party',
        date: '',
        guests: '10',
        requests: ''
      });
      fetchEvents();
    } catch (error: any) {
      console.error(error);
      alert(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="events" className="py-24 px-6 md:px-12 lg:px-24 bg-[#FFF8E7] relative z-10 border-b border-[#C68B59]/20">
      <div className="max-w-5xl mx-auto space-y-16">
        
        {/* Header */}
        <div className="text-center space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex flex-col items-center gap-4"
          >
            <div className="bg-[#C2DA8B]/20 p-3 rounded-full border border-[#C2DA8B]/40">
              <Calendar className="w-8 h-8 text-[#2C1E16]" />
            </div>
            <h2 className="font-serif text-4xl md:text-5xl font-extrabold text-[#2C1E16] tracking-tight">
              What's Brewing: Upcoming Events
            </h2>
            <p className="text-sm text-[#3E2723]/70 max-w-2xl font-serif italic text-balance">
              From intimate acoustic sessions to private cuppings, discover our curated gatherings 
              or reserve our space for your own moments.
            </p>
          </motion.div>
        </div>

        {/* Events List */}
        <div className="space-y-6">
          {userEmail === 'riddhimaheshwari26@gmail.com' && events.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col sm:flex-row justify-between items-center bg-[#FFF1F1] border border-red-200 p-4 rounded-2xl gap-3 shadow-xs"
            >
              <div className="space-y-0.5">
                <span className="text-sm font-bold text-red-900 flex items-center gap-1.5">
                  🛡️ Owner Portal
                </span>
                <p className="text-xs text-red-700">
                  You are viewing the private/public event queue. Clear the calendar or manage individual requests below.
                </p>
              </div>
              <button
                onClick={async () => {
                  if (confirm("⚠️ WARNING: Are you sure you want to clear ALL event requests? This action is permanent and cannot be undone.")) {
                    try {
                      const res = await fetch('/api/events/clear', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ email: userEmail })
                      });
                      if (res.ok) {
                        fetchEvents();
                      } else {
                        const data = await res.json();
                        alert(data.error || "Failed to clear events");
                      }
                    } catch (err) {
                      console.error(err);
                      alert("Network error: Failed to clear events");
                    }
                  }
                }}
                className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-4 py-2 rounded-xl shadow-xs transition-colors shrink-0 flex items-center gap-1.5 cursor-pointer"
                id="btn-clear-all-events"
              >
                <Trash2 className="w-3.5 h-3.5" /> Clear All Events
              </button>
            </motion.div>
          )}

          {isLoadingEvents ? (
            <div className="text-center text-[#3E2723]/60 italic font-serif py-12">
              Loading upcoming events...
            </div>
          ) : events.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#C68B59]/20 p-12 text-center shadow-sm">
              <Calendar className="w-12 h-12 text-[#C68B59] mx-auto mb-4 opacity-50" />
              <h3 className="font-serif text-xl font-bold text-[#2C1E16] mb-2">No upcoming events</h3>
              <p className="text-sm font-serif italic text-[#3E2723]/70">
                Our calendar is open. Be the first to host an unforgettable gathering.
              </p>
            </div>
          ) : (
            events.map((event, i) => {
              const EventIcon = getEventIcon(event.event_type || event.eventType);
              const dateBlock = formatDateToBlock(event.event_date || event.eventDate);
              const isOwner = userEmail === 'riddhimaheshwari26@gmail.com';
              const isRequest = !event.isPublic && !event.is_public;
              
              return (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className={`rounded-2xl border overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col md:flex-row group relative ${
                  isRequest 
                    ? 'border-dashed border-[#C68B59]/40 bg-[#FFFDF9]/60' 
                    : 'border-[#C68B59]/20 bg-white'
                }`}
              >
                {/* Date Block */}
                <div className="bg-[#2C1E16] text-[#FFF8E7] p-6 md:w-32 flex flex-col justify-center items-center shrink-0 border-b md:border-b-0 md:border-r border-[#C68B59]/20">
                  <span className="font-sans font-bold text-2xl tracking-widest text-[#C2DA8B] text-center">
                    {dateBlock.month}<br />
                    <span className="text-[#FFF8E7]">{dateBlock.day}</span>
                  </span>
                </div>
                
                {/* Content */}
                <div className="p-6 flex-1 flex flex-col justify-center space-y-3 relative pr-6 md:pr-56">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center gap-1.5 bg-[#C2DA8B]/30 px-2.5 py-1 rounded-full border border-[#C2DA8B]/50">
                      <EventIcon className="w-3.5 h-3.5 text-[#2C1E16]" />
                      <span className="text-[10px] font-bold text-[#2C1E16] uppercase tracking-wider">{event.event_type || event.eventType}</span>
                    </div>

                    {isRequest && (
                      <span className="text-[10px] font-mono font-bold bg-[#C48B59]/15 text-[#5C3E21] border border-[#C68B59]/25 px-2.5 py-1 rounded-full shadow-sm">
                        PRIVATE REQUEST
                      </span>
                    )}

                    {(isOwner || isRequest || event.email === userEmail) && (
                      <span className={`text-[10px] font-mono font-bold px-2.5 py-1 rounded-full border shadow-sm ${
                        event.status === 'approved'
                          ? 'bg-[#8CA96B]/15 border-[#8CA96B]/25 text-[#2E4218]'
                          : event.status === 'rejected'
                          ? 'bg-red-50 border-red-100 text-red-700'
                          : 'bg-amber-50 border-amber-200 text-amber-700'
                      }`}>
                        STATUS: {event.status?.toUpperCase() || 'PENDING'}
                      </span>
                    )}
                  </div>
                  
                  <h3 className="font-serif text-xl font-bold text-[#2C1E16]">
                    {event.event_type || event.eventType} by {event.name?.split(' ')[0]}
                  </h3>
                  <p className="text-sm font-serif italic text-[#3E2723]/80">
                    {event.special_requests || event.specialRequests || `Join us for an upcoming ${(event.event_type || event.eventType)?.toLowerCase()} event.`}
                  </p>

                  {isOwner && (
                    <div className="text-[11px] text-[#3E2723]/60 font-mono space-y-0.5 mt-2 bg-white/60 p-2 rounded-lg border border-[#C68B59]/10">
                      <p><strong>Contact:</strong> {event.email} / {event.phone}</p>
                      <p><strong>Guests:</strong> {event.expected_guests || event.expectedGuests}</p>
                    </div>
                  )}
                  
                  {/* Social Sharing - Only if listed public event */}
                  {!isRequest && (
                    <div className="pt-4 flex items-center justify-end gap-2 md:absolute md:bottom-6 md:right-6 md:pt-0">
                      <button 
                        onClick={() => handleShare('instagram', event.id)}
                        className="w-8 h-8 rounded-full border border-[#C68B59]/30 flex items-center justify-center text-[#2C1E16] hover:bg-[#C2DA8B] hover:border-[#C2DA8B] hover:text-[#2C1E16] hover:scale-110 transition-all"
                        title="Share to Instagram"
                      >
                        <Instagram className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleShare('twitter', event.id)}
                        className="w-8 h-8 rounded-full border border-[#C68B59]/30 flex items-center justify-center text-[#2C1E16] hover:bg-[#C2DA8B] hover:border-[#C2DA8B] hover:text-[#2C1E16] hover:scale-110 transition-all"
                        title="Share to Twitter/X"
                      >
                        <Twitter className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleShare('facebook', event.id)}
                        className="w-8 h-8 rounded-full border border-[#C68B59]/30 flex items-center justify-center text-[#2C1E16] hover:bg-[#C2DA8B] hover:border-[#C2DA8B] hover:text-[#2C1E16] hover:scale-110 transition-all"
                        title="Share to Facebook"
                      >
                        <Facebook className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleCopyLink(event.id)}
                        className={`w-8 h-8 rounded-full border border-[#C68B59]/30 flex items-center justify-center text-[#2C1E16] hover:bg-[#C2DA8B] hover:border-[#C2DA8B] hover:text-[#2C1E16] hover:scale-110 transition-all ${isCopied[event.id] ? 'bg-[#C2DA8B] border-[#C2DA8B]' : ''}`}
                        title="Copy Link"
                      >
                        <LinkIcon className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  {/* Owner Controls Panel */}
                  {isOwner && (
                    <div className="pt-4 md:absolute md:top-1/2 md:right-6 md:-translate-y-1/2 md:pt-0 flex flex-col gap-2 w-full md:w-auto items-stretch md:items-end z-10">
                      {/* Publicity Shift */}
                      <button
                        onClick={async (e) => {
                          e.stopPropagation();
                          try {
                            const res = await fetch(`/api/events/${event.id}/toggle-public`, {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ email: userEmail })
                            });
                            if (res.ok) fetchEvents();
                          } catch (err) {
                            console.error(err);
                          }
                        }}
                        className={`text-xs font-bold px-3 py-1.5 rounded-xl border shadow-sm transition-all text-center ${
                          (event.is_public || event.isPublic)
                            ? 'bg-[#8CA96B] text-white hover:bg-[#7a955b] border-[#8CA96B]'
                            : 'bg-white text-[#2C1E16] hover:bg-[#C68B59]/10 border-[#C68B59]/30'
                        }`}
                      >
                        {(event.is_public || event.isPublic) ? '✓ Listed Publicly' : '➕ Publish Publicly'}
                      </button>

                      {/* Status select dropdown */}
                      <div className="flex items-center gap-1.5 bg-[#FFF8E7] p-1.5 rounded-xl border border-[#C68B59]/20 w-full md:w-auto font-sans">
                        <span className="text-[10px] font-mono font-bold text-[#3E2723]/60 pl-1 uppercase">Set Status:</span>
                        <select
                          value={event.status || 'pending'}
                          onChange={async (e) => {
                            const newStatus = e.target.value;
                            try {
                              const res = await fetch(`/api/events/${event.id}/status`, {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ email: userEmail, status: newStatus })
                              });
                              if (res.ok) fetchEvents();
                            } catch (err) {
                              console.error(err);
                            }
                          }}
                          className="bg-white border border-[#C68B59]/20 rounded-lg text-xs font-bold text-[#2C1E16] p-1 focus:outline-none"
                        >
                          <option value="pending">Pending</option>
                          <option value="approved">Approved</option>
                          <option value="rejected">Rejected</option>
                        </select>
                      </div>

                      {/* Delete Individual Event */}
                      <button
                        onClick={async (e) => {
                          e.stopPropagation();
                          if (confirm(`Are you sure you want to delete the event: "${event.event_type || event.eventType}"?`)) {
                            try {
                              const res = await fetch(`/api/events/${event.id}`, {
                                method: 'DELETE',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ email: userEmail })
                              });
                              if (res.ok) {
                                fetchEvents();
                              } else {
                                const data = await res.json();
                                alert(data.error || "Failed to delete event");
                              }
                            } catch (err) {
                              console.error(err);
                              alert("Network error: Failed to delete event");
                            }
                          }
                        }}
                        className="text-xs font-bold px-3 py-1.5 rounded-xl border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 transition-all text-center flex items-center justify-center gap-1 w-full cursor-pointer"
                        title="Delete Event"
                        id={`btn-delete-event-${event.id}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete Request
                      </button>
                    </div>
                  )}

                </div>
              </motion.div>
              );
            })
          )}
        </div>

        {/* CTA */}
        <div className="pt-8 text-center flex flex-col items-center space-y-4">
          <p className="font-serif text-[#3E2723]/80 italic">Have a vision for your own gathering?</p>
          <button
            onClick={() => setIsModalOpen(true)}
            className="group relative bg-[#2C1E16] text-[#FFF8E7] px-8 py-4 rounded-xl font-bold uppercase tracking-widest text-sm overflow-hidden hover:shadow-xl hover:shadow-[#C68B59]/20 transition-all duration-300"
          >
            <span className="relative z-10 flex items-center gap-2">
              <PartyPopper className="w-4 h-4 group-hover:rotate-12 transition-transform" />
              Host Your Event
            </span>
            <div className="absolute inset-0 bg-[#C68B59] translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-in-out z-0" />
          </button>
        </div>

      </div>

      {/* Organize Event Modal */}
      {createPortal(
        <AnimatePresence>
          {isModalOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4"
                onClick={() => setIsModalOpen(false)}
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg bg-[#FFF8E7] rounded-3xl shadow-2xl z-[101] overflow-hidden border border-[#C68B59]/20 flex flex-col max-h-[90vh]"
              >
              <div className="p-6 border-b border-[#C68B59]/15 flex items-center justify-between bg-[#2C1E16] text-[#FFF8E7]">
                <div className="flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-[#C2DA8B]" />
                  <h3 className="font-serif font-bold text-xl tracking-wide">Organize an Event</h3>
                </div>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="text-[#FFF8E7]/70 hover:text-[#C2DA8B] transition-colors p-1"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 md:p-8 overflow-y-auto custom-scrollbar">
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid md:grid-cols-2 gap-5">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-[#3E2723]/70 uppercase tracking-widest pl-1">Name</label>
                      <input
                        required
                        type="text"
                        value={formState.name}
                        onChange={e => setFormState({...formState, name: e.target.value})}
                        className="w-full bg-white text-sm border border-[#2C1E16] rounded-xl py-2.5 px-4 text-[#3E2723] outline-none focus:border-[1.5px] focus:shadow-[0_0_8px_rgba(44,30,22,0.2)] transition-all placeholder:text-[#3E2723]/30"
                        placeholder="John Doe"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-[#3E2723]/70 uppercase tracking-widest pl-1">Phone</label>
                      <input
                        required
                        type="tel"
                        value={formState.phone}
                        onChange={e => setFormState({...formState, phone: e.target.value})}
                        className="w-full bg-white text-sm border border-[#2C1E16] rounded-xl py-2.5 px-4 text-[#3E2723] outline-none focus:border-[1.5px] focus:shadow-[0_0_8px_rgba(44,30,22,0.2)] transition-all placeholder:text-[#3E2723]/30"
                        placeholder="(555) 000-0000"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#3E2723]/70 uppercase tracking-widest pl-1">Email</label>
                    <input
                      required
                      type="email"
                      value={formState.email}
                      onChange={e => setFormState({...formState, email: e.target.value})}
                      className="w-full bg-white text-sm border border-[#2C1E16] rounded-xl py-2.5 px-4 text-[#3E2723] outline-none focus:border-[1.5px] focus:shadow-[0_0_8px_rgba(44,30,22,0.2)] transition-all placeholder:text-[#3E2723]/30"
                      placeholder="john@example.com"
                    />
                  </div>

                  <div className="grid md:grid-cols-2 gap-5">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-[#3E2723]/70 uppercase tracking-widest pl-1">Event Type</label>
                      <div className="relative">
                        <select
                          value={formState.eventType}
                          onChange={e => setFormState({...formState, eventType: e.target.value})}
                          className="w-full bg-white text-sm border border-[#2C1E16] rounded-xl py-2.5 px-4 text-[#3E2723] outline-none focus:border-[1.5px] focus:shadow-[0_0_8px_rgba(44,30,22,0.2)] transition-all appearance-none cursor-pointer"
                        >
                          <option value="Private Party">Private Party</option>
                          <option value="Live Music Concert">Live Music Concert</option>
                          <option value="Book Club/Meetup">Book Club/Meetup</option>
                          <option value="Corporate Event">Corporate Event</option>
                        </select>
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-[#2C1E16]">
                          <svg width="12" height="8" viewBox="0 0 12 8" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M1 1.5L6 6.5L11 1.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-[#3E2723]/70 uppercase tracking-widest pl-1">Expected Guests</label>
                      <input
                        required
                        type="number"
                        min="1"
                        max="150"
                        value={formState.guests}
                        onChange={e => setFormState({...formState, guests: e.target.value})}
                        className="w-full bg-white text-sm border border-[#2C1E16] rounded-xl py-2.5 px-4 text-[#3E2723] outline-none focus:border-[1.5px] focus:shadow-[0_0_8px_rgba(44,30,22,0.2)] transition-all"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#3E2723]/70 uppercase tracking-widest pl-1">Date & Time</label>
                    <input
                      required
                      type="datetime-local"
                      value={formState.date}
                      onChange={e => setFormState({...formState, date: e.target.value})}
                      className="w-full bg-white text-sm border border-[#2C1E16] rounded-xl py-2.5 px-4 text-[#3E2723] outline-none focus:border-[1.5px] focus:shadow-[0_0_8px_rgba(44,30,22,0.2)] transition-all cursor-text font-sans"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#3E2723]/70 uppercase tracking-widest pl-1">Special Requests</label>
                    <textarea
                      rows={3}
                      value={formState.requests}
                      onChange={e => setFormState({...formState, requests: e.target.value})}
                      className="w-full bg-white text-sm border border-[#2C1E16] rounded-xl py-2.5 px-4 text-[#3E2723] outline-none focus:border-[1.5px] focus:shadow-[0_0_8px_rgba(44,30,22,0.2)] transition-all placeholder:text-[#3E2723]/30 resize-none"
                      placeholder="e.g., Catering, Audio/Visual needs, accessibility requirements..."
                    />
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full bg-[#C2DA8B] hover:bg-[#aecd6b] disabled:opacity-50 disabled:cursor-not-allowed text-[#2C1E16] py-3.5 rounded-xl font-bold uppercase tracking-widest text-sm transition-colors shadow-sm flex justify-center items-center gap-2"
                    >
                      {isSubmitting ? (
                        <>
                          <div className="w-4 h-4 border-2 border-[#2C1E16]/30 border-t-[#2C1E16] rounded-full animate-spin" />
                          Submitting...
                        </>
                      ) : (
                        'Submit Request'
                      )}
                    </button>
                    <p className="text-center text-[10px] text-[#3E2723]/50 mt-3 uppercase tracking-widest font-bold">
                      Our events team will contact you within 24 hours.
                    </p>
                  </div>
                </form>
              </div>
            </motion.div>
            </>
          )}
        </AnimatePresence>,
        document.body
      )}
    </section>
  );
}
