import React, { useEffect, useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { AppView } from '../types/store';
import { SolidJewelleryLogo } from './Icons';
import { ScrollProgressBar } from './MotionEffects';

interface HeaderProps {
  activeView: AppView;
  onNavigate: (view: AppView, sectionId?: string) => void;
  onOpenCart: () => void;
  onOpenContact: () => void;
  cartCount: number;
}

export function Header({
  activeView,
  onNavigate,
  onOpenCart,
  onOpenContact,
  cartCount,
}: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navItems: Array<{
    id: string;
    label: string;
    active: boolean;
    action: () => void;
  }> = [
    {
      id: 'home',
      label: 'Home',
      active: activeView === 'home',
      action: () => {
        setMobileMenuOpen(false);
        onNavigate('home');
      },
    },
    {
      id: 'products',
      label: 'Products',
      active: activeView === 'gallery',
      action: () => {
        setMobileMenuOpen(false);
        onNavigate('gallery');
      },
    },
    {
      id: 'tracking',
      label: 'Track Order',
      active: activeView === 'tracking',
      action: () => {
        setMobileMenuOpen(false);
        onNavigate('tracking');
      },
    },
    {
      id: 'dashboard',
      label: 'Dashboard',
      active: activeView === 'dashboard',
      action: () => {
        setMobileMenuOpen(false);
        onNavigate('dashboard');
      },
    },
    {
      id: 'contact',
      label: 'Contact Us',
      active: false,
      action: () => {
        setMobileMenuOpen(false);
        onOpenContact();
      },
    },
  ];

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-all duration-300 border-b border-[#DFBE7B]/20 ${
        scrolled ? 'glass-dark shadow-[0_12px_36px_rgba(0,0,0,0.36)]' : 'bg-[#080706]'
      }`}
    >
      <div className="max-w-[1160px] mx-auto px-4 sm:px-6 h-[74px] flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => {
            setMobileMenuOpen(false);
            onNavigate('home');
          }}
          className="inline-flex items-center whitespace-nowrap shrink-0 focus-visible:outline-[#F2BFA4] transition-transform duration-200 hover:scale-[1.02]"
          aria-label="Solid Jewellery Home"
        >
          <SolidJewelleryLogo />
        </button>

        {/* Zone 2: 5 Clean Single-Line Navigation Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-7 lg:gap-8"
        >
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={item.action}
              className={`group relative py-1.5 font-serif text-[17px] font-medium tracking-[0.05em] whitespace-nowrap shrink-0 transition-colors duration-200 ${
                item.active
                  ? 'text-[#ECD49D]'
                  : 'text-white/92 hover:text-[#ECD49D]'
              }`}
            >
              {item.label}
              <span
                className={`absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-gradient-to-r from-[#C69749] via-[#ECD49D] to-[#FBD6C0] transition-transform duration-250 ease-out origin-left ${
                  item.active ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                }`}
              />
            </button>
          ))}
        </nav>

        {/* Zone 3: 1 Primary Action (Shopping Bag) + Mobile Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open shopping bag, ${cartCount} items`}
            className="specular-sheen inline-flex items-center gap-2.5 px-4 py-2 rounded-full border border-[#DFBE7B]/35 bg-white/10 backdrop-blur-md text-white text-xs font-medium tracking-wide hover:bg-[#ECD49D] hover:text-black hover:border-[#ECD49D] hover:-translate-y-0.5 transition-all duration-200 whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="font-serif text-[15px] tracking-wide">Bag</span>
            <span
              data-testid="header-cart-count"
              className="font-mono tabular-nums text-[11px] px-1.5 py-0.5 rounded-full bg-[#DFBE7B] text-black font-semibold leading-none"
            >
              {cartCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-white/15 text-white hover:bg-white/10 transition-colors"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      <ScrollProgressBar />

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="md:hidden bg-neutral-950/95 backdrop-blur-xl border-t border-white/10 px-6 py-4"
        >
          <div className="flex flex-col gap-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={item.action}
                className={`w-full text-left py-3 px-2 font-serif text-base border-b border-white/5 last:border-none transition-colors ${
                  item.active ? 'text-[#FBD6C0]' : 'text-white/90 hover:text-[#FBD6C0]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
