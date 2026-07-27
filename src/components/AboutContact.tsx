import React, { useState } from 'react';
import { Calendar, Users, Clock, Send, Sparkles, MapPin, Phone, Mail, HelpCircle, ArrowRight, ThumbsUp, ThumbsDown } from 'lucide-react';
import { CAFE_GALLERY_IMAGES } from '../data';
import { motion } from 'motion/react';
import { Review, ReviewAspects } from '../types';

interface AboutContactProps {
  userEmail: string | null;
  onRequireLogin: () => void;
}

export default function AboutContact({ userEmail, onRequireLogin }: AboutContactProps) {
  const [resName, setResName] = useState('');
  const [resEmail, setResEmail] = useState(userEmail || '');

  React.useEffect(() => {
    if (userEmail) {
      setResEmail(userEmail);
    }
  }, [userEmail]);

  const [resGuests, setResGuests] = useState('2');
  const [resDateTime, setResDateTime] = useState('');
  const [resNotes, setResNotes] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Dynamic reviews state, initialized to empty as requested to keep blank until user submits
  const [reviews, setReviews] = useState<Review[]>(() => {
    try {
      const saved = localStorage.getItem('cafe_reviews');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewName, setReviewName] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [aspects, setAspects] = useState<ReviewAspects>({
    food: 'positive',
    place: 'positive',
    service: 'positive',
    peopleFun: 'positive',
    connections: 'positive',
  });

  const handleToggleAspect = (aspect: keyof ReviewAspects, value: 'positive' | 'negative') => {
    setAspects(prev => ({
      ...prev,
      [aspect]: value
    }));
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewName.trim() || !reviewComment.trim()) return;

    const newReview: Review = {
      id: Date.now().toString(),
      name: reviewName,
      comment: reviewComment,
      date: new Date().toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric'
      }),
      aspects: { ...aspects }
    };

    const updated = [newReview, ...reviews];
    setReviews(updated);
    localStorage.setItem('cafe_reviews', JSON.stringify(updated));

    // Reset fields
    setReviewName('');
    setReviewComment('');
    setAspects({
      food: 'positive',
      place: 'positive',
      service: 'positive',
      peopleFun: 'positive',
      connections: 'positive',
    });
    setShowReviewForm(false);
  };

  const handleReserve = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resName || !resEmail || !resDateTime) return;

    setIsSubmitting(true);
    
    try {
      // resDateTime format is usually "YYYY-MM-DDTHH:mm" for datetime-local
      const dateParts = resDateTime.split('T');
      const date = dateParts[0];
      const time = dateParts[1] || '';

      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: resEmail,
          date,
          time,
          guests: parseInt(resGuests, 10),
          special_requests: resNotes
        })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to submit reservation.');
      }

      setIsSubmitting(false);
      setIsSuccess(true);
      setTimeout(() => {
        setIsSuccess(false);
        setResName('');
        setResEmail('');
        setResGuests('2');
        setResDateTime('');
        setResNotes('');
      }, 5000);
    } catch (error: any) {
      console.error(error);
      setIsSubmitting(false);
      alert(error.message);
    }
  };

  return (
    <div className="space-y-16">
      {/* 2-Column Story Section */}
      <section id="about" className="scroll-mt-6 grid lg:grid-cols-2 gap-10 items-center">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#C68B59]/10 rounded-full text-xs font-semibold text-[#C68B59] font-mono">
            <Sparkles className="w-3.5 h-3.5" />
            <span>SINCE 2012</span>
          </div>

          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#3E2723] leading-tight max-w-lg">
            Where Slow Roasting Meets Fast Connections.
          </h2>

          <div className="text-[#3E2723]/80 space-y-4 text-sm sm:text-base leading-relaxed font-sans">
            <p>
              Born from a single sack of organic heirloom Arabica beans smuggled from the mountain altitudes of Sidamo, <strong className="font-semibold text-[#2C1E16]">The Caffeine Bar</strong> was established with a singular, high-fidelity mission: to reintroduce human pacing and artisan design back into our daily habits.
            </p>
            <p>
              We believe every culinary offering should nourish both soul and spirit. That's why we are a 100% vegetarian sanctuary, serving handpicked heirloom grains, eggless artisan baking, and custom organic plant-based creations. From rich, velvety oat milk coffees to crisp, refreshing botanical elixirs, our menu is crafted to elevate your day without compromise.
            </p>
          </div>

          {/* Sourcing Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-4">
            <div className="glass-card p-4 rounded-2xl">
              <span className="block font-serif text-2xl font-bold text-[#C68B59]">100%</span>
              <span className="block text-xs font-semibold text-[#3E2723]/60 uppercase tracking-widest mt-1">
                Heirloom Origins
              </span>
            </div>
            <div className="glass-card p-4 rounded-2xl">
              <span className="block font-serif text-2xl font-bold text-[#C68B59]">4 Lts</span>
              <span className="block text-xs font-semibold text-[#3E2723]/60 uppercase tracking-widest mt-1">
                Pressure Roast
              </span>
            </div>
            <div className="glass-card p-4 rounded-2xl col-span-2 sm:col-span-1">
              <span className="block font-serif text-2xl font-bold text-[#C68B59]">20+</span>
              <span className="block text-xs font-semibold text-[#3E2723]/60 uppercase tracking-widest mt-1">
                Local Farmers
              </span>
            </div>
          </div>
        </div>

        {/* Cafe Gallery Grid (Visual highlights) */}
        <div className="grid grid-cols-2 gap-4">
          {CAFE_GALLERY_IMAGES.map((url, i) => (
            <div key={i} className={`relative overflow-hidden rounded-3xl border border-[#C68B59]/20 shadow-md group aspect-[4/3]
              ${i === 1 ? 'mt-4' : ''} ${i === 2 ? '-mt-4' : ''}
            `}>
              <img
                src={url}
                alt="Cafe ambience space"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                <span className="text-white text-xs font-serif font-bold italic">The Cozy Barista Corner</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-[#2C1E16] text-[#FFF8E7] rounded-[2.5rem] p-6 sm:p-10 border border-[#C68B59]/20 relative overflow-hidden bg-grain">
        <div className="absolute -top-10 -right-10 w-44 h-44 bg-[#C68B59]/10 rounded-full blur-2xl" />
        <div className="relative space-y-8">
          <div className="text-center max-w-xl mx-auto space-y-4">
            <span className="text-[#C68B59] font-mono text-xs uppercase tracking-widest font-bold">• Feedback & Connections •</span>
            <h3 className="font-serif text-2xl sm:text-3xl font-extrabold text-[#FFF8E7]">What Our Patrons Say</h3>
            <p className="text-xs text-[#FFF8E7]/70 font-sans">
              We look forward to your unfiltered feedback! Rate us positive or negative on every aspect.
            </p>
            <button
              id="give-review-btn"
              onClick={() => setShowReviewForm(!showReviewForm)}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#C68B59] hover:bg-[#b07849] text-[#FFF8E7] text-xs font-bold font-sans rounded-full shadow-lg transition-all hover:-translate-y-0.5 active:scale-95 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {showReviewForm ? "Close Form" : "Give Review or Feedback"}
            </button>
          </div>

          {/* Expandable Review Form */}
          {showReviewForm && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="bg-white/5 border border-white/15 rounded-3xl p-5 sm:p-7 max-w-xl mx-auto space-y-5 relative overflow-hidden"
            >
              <h4 className="font-serif text-lg font-bold text-[#FFF8E7] text-center">Share Your Honest Experience</h4>
              <form onSubmit={handleSubmitReview} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <label className="block space-y-1">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-[#C68B59] font-bold">Your Name</span>
                    <input
                      id="rev-name-input"
                      type="text"
                      required
                      placeholder="e.g. Juliet Rivera"
                      value={reviewName}
                      onChange={(e) => setReviewName(e.target.value)}
                      className="w-full bg-[#1e150f] border border-white/10 rounded-xl px-4 py-2.5 text-xs text-[#FFF8E7] focus:outline-none focus:border-[#C68B59]/60 font-sans"
                    />
                  </label>
                  <div className="block space-y-1">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-[#C68B59] font-bold">Today's Date</span>
                    <div className="w-full bg-[#1e150f]/50 border border-white/5 rounded-xl px-4 py-2.5 text-xs text-[#FFF8E7]/50 font-mono">
                      {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                    </div>
                  </div>
                </div>

                {/* Aspects Grid */}
                <div className="space-y-3">
                  <span className="block text-[11px] font-mono uppercase tracking-wider text-[#C68B59] font-bold text-center sm:text-left">Rate Every Aspect</span>
                  
                  <div className="bg-[#1e150f]/60 p-4 rounded-2xl border border-white/5 space-y-3">
                    {(['food', 'place', 'service', 'peopleFun', 'connections'] as const).map((aspectKey) => {
                      const label = aspectKey === 'peopleFun' ? 'People Fun' : aspectKey.charAt(0).toUpperCase() + aspectKey.slice(1);
                      const val = aspects[aspectKey];
                      return (
                        <div key={aspectKey} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b border-white/5 last:border-0 pb-2.5 last:pb-0">
                          <span className="text-xs font-semibold text-[#FFF8E7] font-sans">{label}</span>
                          
                          <div className="flex items-center gap-2">
                            <button
                              id={`btn-${aspectKey}-pos`}
                              type="button"
                              onClick={() => handleToggleAspect(aspectKey, 'positive')}
                              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all cursor-pointer ${
                                val === 'positive'
                                  ? 'bg-[#768F55]/25 text-[#a3c37e] border-[#768F55]/50 font-bold'
                                  : 'bg-white/5 text-white/40 border-transparent hover:bg-white/10'
                              }`}
                            >
                              👍 Positive
                            </button>
                            <button
                              id={`btn-${aspectKey}-neg`}
                              type="button"
                              onClick={() => handleToggleAspect(aspectKey, 'negative')}
                              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all cursor-pointer ${
                                val === 'negative'
                                  ? 'bg-red-500/25 text-red-300 border-red-500/50 font-bold'
                                  : 'bg-white/5 text-white/40 border-transparent hover:bg-white/10'
                              }`}
                            >
                              👎 Negative
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <label className="block space-y-1">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-[#C68B59] font-bold">Review Comment</span>
                  <textarea
                    id="rev-comment-input"
                    required
                    rows={3}
                    placeholder="We would love to read your comments..."
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    className="w-full bg-[#1e150f] border border-white/10 rounded-xl p-3 text-xs text-[#FFF8E7] focus:outline-none focus:border-[#C68B59]/60 resize-none font-sans"
                  />
                </label>

                <button
                  id="submit-feedback-btn"
                  type="submit"
                  className="w-full py-3 bg-[#768F55] hover:bg-[#637a46] text-[#FFF8E7] rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-lg hover:shadow-xl hover:-translate-y-0.5 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  Submit Feedback
                </button>
              </form>
            </motion.div>
          )}

          {reviews.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {reviews.map((t) => (
                <div key={t.id} className="bg-white/5 rounded-2xl p-5 border border-white/10 hover:border-[#C68B59]/30 transition-all flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    {/* Render Aspect badges */}
                    <div className="flex flex-wrap gap-1.5">
                      {(Object.keys(t.aspects) as Array<keyof ReviewAspects>).map((key) => {
                        const isPositive = t.aspects[key] === 'positive';
                        const label = key === 'peopleFun' ? 'People Fun' : key.charAt(0).toUpperCase() + key.slice(1);
                        return (
                          <span
                            key={key}
                            className={`inline-flex items-center gap-0.5 text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                              isPositive
                                ? 'bg-[#768F55]/10 text-[#a3c37e] border-[#768F55]/20'
                                : 'bg-red-500/10 text-red-300 border-red-500/20'
                            }`}
                          >
                            {isPositive ? '👍' : '👎'} {label}
                          </span>
                        );
                      })}
                    </div>
                    <p className="text-xs sm:text-sm text-[#F5E6D3]/90 leading-relaxed italic font-sans break-words">
                      "{t.comment}"
                    </p>
                  </div>
                  <div className="flex justify-between items-center border-t border-white/5 pt-3 mt-auto">
                    <span className="font-serif text-xs font-bold text-[#FFF8E7]">{t.name}</span>
                    <span className="text-[9px] font-mono text-white/40">{t.date}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            // Totally blank (empty placeholder) when there are no reviews added.
            <div className="py-2 text-center text-xs text-[#FFF8E7]/30 italic font-mono transition-opacity duration-300">
              No testimonials yet. Click "Give Review or Feedback" above to share the first review!
            </div>
          )}
        </div>
      </section>

      {/* Contact Us + Table Reservation Map */}
      <section id="contact" className="scroll-mt-6 grid lg:grid-cols-2 gap-10 items-stretch">
        {/* Fast Reservation Box */}
        <div className="glass-card rounded-[2.5rem] p-6 sm:p-8 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-1 text-xs font-semibold text-[#768F55]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#768F55] animate-ping" />
              <span>Seat Reservations Available</span>
            </div>
            <h3 className="font-serif text-2xl sm:text-3xl font-extrabold text-[#3E2723]">
              Reserve Your Cozy Seat
            </h3>
            <p className="text-xs sm:text-sm text-[#3E2723]/85 leading-relaxed">
              Have an important meeting, family brunch, or simply want to guarantee an outlet-equipped desk? Lock your table reservation for free below!
            </p>

            {isSuccess ? (
              <div className="bg-[#768F55]/10 rounded-2xl p-6 text-center space-y-3 border border-[#768F55]/25">
                <span className="text-3xl inline-block animate-bounce">📅</span>
                <h4 className="font-serif font-bold text-lg text-[#2C1E16]">Reservation Confirmed!</h4>
                <p className="text-xs text-[#3E2723]/90 leading-relaxed font-sans max-w-sm mx-auto">
                  Yay, <strong>{resGuests} Seats</strong> are reserved for <strong>{resName}</strong> on <strong>{new Date(resDateTime).toLocaleString()}</strong>. A digital reservation token code has been transmitted to <strong>{resEmail}</strong>.
                </p>
                <p className="text-[10px] text-[#768F55] font-bold">No booking fees charged. We await your presence!</p>
              </div>
            ) : !userEmail ? (
              <div className="py-6 text-center space-y-4">
                <div className="bg-[#FFF8E7] w-12 h-12 mx-auto rounded-full flex items-center justify-center mb-2">
                  <Users className="w-5 h-5 text-[#C68B59]" />
                </div>
                <h4 className="font-serif text-lg font-bold text-[#3E2723]">Sign In Required</h4>
                <p className="text-xs text-[#3E2723]/70 pb-2">Please sign in to your account to reserve a table and unlock member features.</p>
                <button
                  onClick={onRequireLogin}
                  className="w-full sm:w-auto bg-[#2C1E16] text-[#FFF8E7] hover:bg-[#C68B59] hover:text-white transition-colors py-2.5 px-6 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer shadow-sm mx-auto"
                >
                  Sign In to Reserve
                </button>
              </div>
            ) : (
              <form onSubmit={handleReserve} className="space-y-3.5 pt-2">
                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[10px] font-bold text-[#3E2723]/70 uppercase tracking-widest mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={resName}
                      onChange={(e) => setResName(e.target.value)}
                      placeholder="e.g. Juliet Sterling"
                      className="w-full bg-white text-xs border border-[#C68B59]/25 rounded-xl py-2.5 px-3.5 text-[#3E2723] outline-none focus:border-[#C68B59] transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-[#3E2723]/70 uppercase tracking-widest mb-1">
                      Email address
                    </label>
                    <input
                      type="email"
                      required
                      value={resEmail}
                      onChange={(e) => setResEmail(e.target.value)}
                      placeholder="juliet@example.com"
                      className="w-full bg-white text-xs border border-[#C68B59]/25 rounded-xl py-2.5 px-3.5 text-[#3E2723] outline-none focus:border-[#C68B59] transition-all"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[10px] font-bold text-[#3E2723]/70 uppercase tracking-widest mb-1">
                      Guest Count
                    </label>
                    <div className="relative">
                      <select
                        value={resGuests}
                        onChange={(e) => setResGuests(e.target.value)}
                        className="w-full bg-white text-xs border border-[#C68B59]/25 rounded-xl py-2.5 px-3.5 text-[#3E2723] outline-none focus:border-[#C68B59] appearance-none"
                      >
                        <option value="1">1 Guest (Single Desk)</option>
                        <option value="2">2 Guests (Classic Table)</option>
                        <option value="4">4 Guests (Comfy Sofa)</option>
                        <option value="6">6 Guests (Generous Work Table)</option>
                        <option value="8">8+ Guests (Call Private Room)</option>
                      </select>
                      <Users className="w-4 h-4 text-[#C68B59] absolute right-3.5 top-3 pt-0.5 pointer-events-none" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-[#3E2723]/70 uppercase tracking-widest mb-1">
                      Date & Time slot
                    </label>
                    <input
                      type="datetime-local"
                      required
                      value={resDateTime}
                      onChange={(e) => setResDateTime(e.target.value)}
                      className="w-full bg-white text-xs border border-[#C68B59]/25 rounded-xl py-2 px-3.5 text-[#3E2723] outline-none focus:border-[#C68B59] transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-[#3E2723]/70 uppercase tracking-widest mb-1">
                    Special Instructions
                  </label>
                  <textarea
                    rows={2}
                    value={resNotes}
                    onChange={(e) => setResNotes(e.target.value)}
                    placeholder="e.g. Near window slot, need power outlet, allergic to walnuts..."
                    className="w-full bg-white text-xs border border-[#C68B59]/25 rounded-xl py-2.5 px-3.5 text-[#3E2723] outline-none focus:border-[#C68B59] transition-all resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-[#2C1E16] text-[#FFF8E7] hover:bg-[#C68B59] hover:text-white transition-colors py-3 px-4 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer shadow-sm active:scale-95"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Verifying Availability...</span>
                    </>
                  ) : (
                    <>
                      <span>Submit Free Reservation</span>
                      <Calendar className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Cafe Information + Beautiful Map Frame Mockup */}
        <div className="space-y-6 flex flex-col justify-between">
          <div className="bg-[#2C1E16] text-[#FFF8E7] rounded-[2.5rem] p-6 sm:p-8 border border-[#C68B59]/15 space-y-5 bg-grain flex-1 flex flex-col justify-between">
            <div className="space-y-4">
              <h4 className="font-serif text-xl sm:text-2xl font-bold text-[#FFF8E7]">
                Visit Our Sanctuary
              </h4>
              <p className="text-xs text-[#FFF8E7]/70 leading-relaxed">
                Enjoy aromatic pour-overs and premium slow-baked goods in an ambient oasis styled with live botanicals and customized mid-century seating.
              </p>
            </div>

            <div className="space-y-3.5 pt-4 border-t border-[#C68B59]/20">
              <div className="flex items-start gap-3.5 text-xs">
                <MapPin className="w-4 h-4 text-[#C68B59] shrink-0 mt-0.5" />
                <div>
                  <span className="block font-semibold">Our Coordinates</span>
                  <p className="text-[#FFF8E7]/75 mt-0.5">
                    128 Caramel Blvd, Suit A, Portland, OR 97201
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 text-xs">
                <Phone className="w-4 h-4 text-[#C68B59] shrink-0 mt-0.5" />
                <div>
                  <span className="block font-semibold">Give Us a Ring</span>
                  <p className="text-[#FFF8E7]/75 mt-0.5">(503) 555-0142</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 text-xs">
                <Mail className="w-4 h-4 text-[#C68B59] shrink-0 mt-0.5" />
                <div>
                  <span className="block font-semibold">Drop An Invitation</span>
                  <p className="text-[#FFF8E7]/75 mt-0.5">hello@thecaffeinebar.com</p>
                </div>
              </div>
            </div>

            <span className="block text-[11px] text-[#C68B59] font-mono pt-4 border-t border-[#C68B59]/10">
              ⚡ PARKING INFO: Free 2-hour underground parking validated for all cafe guests.
            </span>
          </div>

          {/* Interactive Map card (No real complex mapping API necessary, elegant map illustration looks beautiful!) */}
          <div className="bg-white rounded-3xl p-4 border border-[#C68B59]/20 shadow-md h-40 relative overflow-hidden group">
            {/* Map representation illustration with styling */}
            <div className="absolute inset-0 bg-[#E3E8E0] opacity-90" />
            
            {/* Scribing abstract streets as lines */}
            <div className="absolute inset-x-0 top-1/3 h-5 bg-white/60 pointer-events-none transform -rotate-12" />
            <div className="absolute inset-x-0 bottom-1/4 h-6 bg-white/60 pointer-events-none transform rotate-3" />
            <div className="absolute top-0 bottom-0 left-1/3 w-6 bg-white/60 pointer-events-none transform rotate-12" />
            <div className="absolute top-0 bottom-0 right-1/4 w-8 bg-white/60 pointer-events-none transform -rotate-6" />
            
            {/* Central Cafe Pin */}
            <div className="absolute top-[45%] left-[45%] flex flex-col items-center">
              <div className="w-8 h-8 rounded-full bg-[#2C1E16] flex items-center justify-center shadow-lg border-2 border-[#C68B59] text-xs pointer-events-none animate-bounce">
                ☕
              </div>
              <span className="bg-[#2C1E16] text-[#FFF8E7] text-[9px] font-serif font-bold py-0.5 px-2 rounded-md shadow-md border border-[#C68B59]/30 mt-1 pointer-events-none whitespace-nowrap">
                The Caffeine Bar
              </span>
            </div>

            {/* Quick directions link */}
            <a 
              href="https://maps.google.com" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="absolute bottom-2 right-2 bg-[#2C1E16] hover:bg-[#C68B59] text-[#FFF8E7] rounded-lg text-[10px] font-semibold py-1.5 px-2.5 shadow-md flex items-center gap-1 transition-all"
            >
              <span>Get Directions</span>
              <ArrowRight className="w-3 h-3" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
