import React, { useEffect, useState } from 'react';
import { CheckCircle2, ExternalLink, MessageCircle, X } from 'lucide-react';
import { ContactInquiry } from '../types/store';
import { STORE_ORIGIN } from '../utils/delivery';

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitInquiry: (inquiry: Omit<ContactInquiry, 'id' | 'createdAt'>) => void;
}

export function ContactModal({
  isOpen,
  onClose,
  onSubmitInquiry,
}: ContactModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [interest, setInterest] = useState('Bespoke Diamond Ring');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || !message.trim()) {
      setError('Please enter your name, a valid email address, and your inquiry details.');
      return;
    }
    setError('');
    onSubmitInquiry({
      name: name.trim(),
      email: email.trim(),
      interest,
      message: message.trim(),
    });
    setSubmitted(true);
  };

  const resetAndClose = () => {
    setSubmitted(false);
    setName('');
    setEmail('');
    setMessage('');
    setError('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-modal-title"
      className="backdrop-fade-enter fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-md"
      onClick={resetAndClose}
    >
      <div
        className="modal-panel-enter relative w-full max-w-lg bg-white/95 backdrop-blur-2xl border border-white/60 shadow-[0_32px_80px_-20px_rgba(0,0,0,0.38)] p-7 sm:p-9"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={resetAndClose}
          aria-label="Close contact dialog"
          className="absolute top-4 right-4 w-9 h-9 rounded-full border border-neutral-200 flex items-center justify-center text-neutral-700 hover:bg-black hover:text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {submitted ? (
          <div className="py-6 text-center">
            <div className="w-12 h-12 mx-auto rounded-full bg-[#FCE7DC] flex items-center justify-center text-neutral-950">
              <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
            </div>
            <h2 id="contact-modal-title" className="mt-4 font-serif text-2xl text-neutral-950">
              Private Concierge Notified
            </h2>
            <p className="mt-2 text-sm text-neutral-600">
              Our senior gemologist will respond to your consultation request within two business
              hours.
            </p>
            <button
              type="button"
              onClick={resetAndClose}
              className="mt-6 px-8 py-3 rounded-full bg-black text-white text-sm font-medium hover:bg-neutral-800 transition-colors"
            >
              Return to Solid Jewellery
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-widest text-[#9A5E3B]">
              <span aria-hidden="true" className="w-6 h-[1.5px] bg-[#9A5E3B]" />
              <span>Private Concierge</span>
            </div>
            <h2 id="contact-modal-title" className="mt-2 font-serif text-2xl text-neutral-950">
              Schedule a Private Consultation
            </h2>
            <p className="mt-1.5 text-sm text-neutral-600">
              Speak directly with our Mumbai (Zaveri Bazaar) &amp; Jaipur gemologists regarding
              custom sizing, BIS-hallmarked gold, GIA diamonds, or private salon viewings.
            </p>

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
              <div>
                <label htmlFor="contact-name" className="block text-xs font-medium text-neutral-700 mb-1">
                  Full Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg focus:border-black"
                />
              </div>

              <div>
                <label htmlFor="contact-email" className="block text-xs font-medium text-neutral-700 mb-1">
                  Email Address
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.com"
                  className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg focus:border-black"
                />
              </div>

              <div>
                <label htmlFor="contact-interest" className="block text-xs font-medium text-neutral-700 mb-1">
                  Area of Interest
                </label>
                <select
                  id="contact-interest"
                  value={interest}
                  onChange={(e) => setInterest(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg bg-white focus:border-black"
                >
                  <option>Bespoke Diamond Ring</option>
                  <option>High Jewelry Earrings</option>
                  <option>Bridal &amp; Engagement Consultation</option>
                  <option>Private Escrow Acquisition</option>
                </select>
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-xs font-medium text-neutral-700 mb-1">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us about the piece, carat preference, or desired viewing date..."
                  className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg focus:border-black resize-none"
                />
              </div>

              {error && (
                <p role="alert" className="text-xs text-red-600">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="w-full py-3.5 px-6 rounded-full bg-black text-white text-sm font-medium hover:bg-neutral-800 transition-colors"
              >
                Send Consultation Request
              </button>

              <a
                href={`https://wa.me/${STORE_ORIGIN.whatsappNumber}?text=${encodeURIComponent('Hello Solid Jewellery Salon, I would like to request a WhatsApp quotation or private viewing.')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-6 rounded-full border border-emerald-700/35 bg-[#F3FBF6] text-emerald-950 text-xs font-semibold hover:bg-[#15803D] hover:text-white transition-colors"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Message Salon Directly on WhatsApp ({STORE_ORIGIN.whatsappDisplay})</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
