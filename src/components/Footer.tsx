import React from 'react';
import { AppView, ProductCategory } from '../types/store';
import { SolidJewelleryLogo } from './Icons';

interface FooterProps {
  onNavigate: (view: AppView, sectionId?: string) => void;
  onSelectCategory: (category?: ProductCategory) => void;
  onOpenContact: () => void;
}

export function Footer({
  onNavigate,
  onSelectCategory,
  onOpenContact,
}: FooterProps) {
  return (
    <footer className="indian-art-obsidian-soft text-neutral-200 border-t border-[#DFBE7B]/35">
      <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              aria-label="Solid Jewellery Home"
            >
              <SolidJewelleryLogo />
            </button>
            <p className="mt-4 font-serif text-[17px] leading-relaxed text-neutral-300 max-w-xs">
              Royal Indian fine jewellery handcrafted by master karigars in BIS-hallmarked gold
              and 950 platinum with GIA-certified natural diamonds.
            </p>
          </div>

          <div className="lg:col-span-3">
            <h3 className="font-display text-xs font-bold uppercase tracking-[0.16em] text-[#ECD49D]">
              Collections
            </h3>
            <ul className="mt-4 space-y-2.5 font-serif text-[16px]">
              {(
                [
                  'Ring Collection',
                  'Ear Rings',
                  'Diamond',
                  'Necklace',
                  'Bangles Collection',
                ] as ProductCategory[]
              ).map((cat) => (
                <li key={cat}>
                  <button
                    type="button"
                    onClick={() => onSelectCategory(cat)}
                    className="text-neutral-300 hover:text-[#ECD49D] transition-colors"
                  >
                    {cat}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="font-display text-xs font-bold uppercase tracking-[0.16em] text-[#ECD49D]">
              Atelier
            </h3>
            <ul className="mt-4 space-y-2.5 font-serif text-[16px]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="text-neutral-300 hover:text-[#ECD49D] transition-colors"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('gallery')}
                  className="text-neutral-300 hover:text-[#ECD49D] transition-colors"
                >
                  Store Gallery
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('tracking')}
                  className="text-neutral-300 hover:text-[#ECD49D] transition-colors"
                >
                  Track Delivery
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('dashboard')}
                  className="text-neutral-300 hover:text-[#ECD49D] transition-colors"
                >
                  Client Dashboard
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenContact}
                  className="text-neutral-300 hover:text-[#ECD49D] transition-colors"
                >
                  Private Salon
                </button>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="font-display text-xs font-bold uppercase tracking-[0.16em] text-[#ECD49D]">
              Indian Salons &amp; Security
            </h3>
            <p className="mt-4 font-serif text-[16px] text-neutral-300 leading-relaxed">
              Zaveri Bazaar &amp; Kala Ghoda, Mumbai 400001
              <br />
              Johari Bazaar Heritage House, Jaipur 302003
            </p>
            <p className="mt-3 text-xs text-neutral-400 leading-relaxed">
              BIS Hallmarked · GIA Certified · Direct WhatsApp INR Quotations, Bank NEFT Escrow,
              and Razorpay-ready gateway checkout.
            </p>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#DFBE7B]/25 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-400">
          <p>&copy; {new Date().getFullYear()} Solid Jewellery · Royal Indian Atelier. All rights reserved.</p>
          <p>BIS Hallmarked · GIA Certified · Insured Pan-India Delivery · SOLID15 / DIAMOND35</p>
        </div>
      </div>
    </footer>
  );
}
