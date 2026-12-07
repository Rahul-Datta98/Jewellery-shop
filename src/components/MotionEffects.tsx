import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp } from 'lucide-react';

/**
 * Ultra-slim champagne-peach scroll progress indicator pinned to the header bottom.
 * Uses compositor-only transform: scaleX() via rAF-throttled scroll listening.
 */
export function ScrollProgressBar() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - window.innerHeight;
      const progress = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="absolute inset-x-0 bottom-0 h-[2px] bg-white/5 overflow-hidden pointer-events-none"
    >
      <div
        ref={barRef}
        className="h-full w-full origin-left bg-gradient-to-r from-[#C88A65] via-[#FBD6C0] to-white"
        style={{ transform: 'scaleX(0)' }}
      />
    </div>
  );
}

/**
 * Floating Liquid Glass Drop scroll-to-top control with live SVG radial scroll ring.
 */
export function ScrollToTopGlassDrop() {
  const [visible, setVisible] = useState(false);
  const circleRef = useRef<SVGCircleElement>(null);
  const circumference = 2 * Math.PI * 19;

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const scrollY = window.scrollY;
      setVisible(scrollY > 360);
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - window.innerHeight;
      const progress = scrollable > 0 ? Math.min(1, Math.max(0, scrollY / scrollable)) : 0;
      if (circleRef.current) {
        circleRef.current.style.strokeDashoffset = `${(circumference * (1 - progress)).toFixed(2)}`;
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [circumference]);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Scroll back to top"
      className="glass-drop animate-glass-drop fixed bottom-6 left-6 z-40 w-12 h-12 rounded-full flex items-center justify-center text-neutral-950"
    >
      <svg
        className="absolute inset-0 w-12 h-12 -rotate-90 pointer-events-none"
        viewBox="0 0 44 44"
        aria-hidden="true"
      >
        <circle
          cx="22"
          cy="22"
          r="19"
          fill="none"
          stroke="rgba(200, 138, 101, 0.2)"
          strokeWidth="1.8"
        />
        <circle
          ref={circleRef}
          cx="22"
          cy="22"
          r="19"
          fill="none"
          stroke="#111111"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference}
        />
      </svg>
      <ArrowUp className="w-4 h-4 relative z-10" aria-hidden="true" />
    </button>
  );
}

/**
 * Compositor-only IntersectionObserver scroll reveal with staggered delay & glass-drop physics.
 * Elements already within the viewport on load become visible immediately.
 */
export function ScrollReveal({
  children,
  className = '',
  delay = 0,
  direction = 'up',
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  direction?: 'up' | 'left' | 'right' | 'scale' | 'drop';
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (
      typeof window === 'undefined' ||
      typeof IntersectionObserver === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setVisible(true);
      return;
    }

    const rect = node.getBoundingClientRect();
    if (rect.top < window.innerHeight + 60) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.01, rootMargin: '0px 0px 40px 0px' },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      data-direction={direction}
      style={{ transitionDelay: visible ? `${delay}ms` : '0ms' }}
      className={`scroll-reveal ${visible ? 'is-visible' : ''} ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * Interactive luxury glass panel with 60fps pointer-tracked specular spotlight
 * and optional restrained 3D perspective micro-tilt.
 */
export function InteractivePanel({
  children,
  className = '',
  tilt = false,
  maxTilt = 2.6,
}: {
  children: React.ReactNode;
  className?: string;
  tilt?: boolean;
  maxTilt?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    el.style.setProperty('--mx', `${x.toFixed(1)}px`);
    el.style.setProperty('--my', `${y.toFixed(1)}px`);

    if (
      tilt &&
      rect.width > 0 &&
      rect.height > 0 &&
      typeof window !== 'undefined' &&
      window.matchMedia('(hover: hover)').matches
    ) {
      const px = (x / rect.width - 0.5) * 2;
      const py = (y / rect.height - 0.5) * 2;
      const rotateY = (px * maxTilt).toFixed(2);
      const rotateX = (-py * maxTilt).toFixed(2);
      el.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
    }
  };

  const handleMouseLeave = () => {
    const el = ref.current;
    if (!el) return;
    if (tilt) {
      el.style.transform = '';
    }
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`interactive-panel ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * Lightweight rAF scroll parallax hook returning a ref to attach to a visual layer.
 * Only writes compositor transform: translate3d(0, y, 0).
 */
export function useScrollParallax<T extends HTMLElement>(factor = 0.08, maxOffset = 30) {
  const ref = useRef<T>(null);

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    let rafId = 0;

    const update = () => {
      rafId = 0;
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const viewportCenter = window.innerHeight / 2;
      const elementCenter = rect.top + rect.height / 2;
      const delta = (elementCenter - viewportCenter) * factor;
      const clamped = Math.max(-maxOffset, Math.min(maxOffset, delta));
      el.style.transform = `translate3d(0, ${clamped.toFixed(1)}px, 0)`;
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [factor, maxOffset]);

  return ref;
}
