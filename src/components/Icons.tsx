import React from 'react';

export function SolidJewelleryLogo({
  className = '',
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <span className="relative inline-flex items-center justify-center w-28 h-12 shrink-0">
        <svg
          viewBox="0 0 124 58"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full"
          aria-hidden="true"
        >
          {/* Faceted white diamond sitting atop the ring */}
          <path
            d="M55 7H69L74 13L62 22L50 13L55 7Z"
            fill="#FFFFFF"
            fillOpacity="0.95"
          />
          <path
            d="M55 7L58 13L62 22L66 13L69 7M50 13H74"
            stroke="#111111"
            strokeWidth="0.9"
            strokeLinejoin="round"
          />
          {/* Double intertwined antique-gold & rose-blush band */}
          <ellipse
            cx="62"
            cy="35"
            rx="22"
            ry="17"
            stroke="#DFBE7B"
            strokeWidth="1.6"
          />
          <ellipse
            cx="62"
            cy="36"
            rx="18.5"
            ry="14"
            stroke="#FBD6C0"
            strokeWidth="0.9"
            strokeOpacity="0.8"
          />
        </svg>
        <span
          className={`absolute inset-x-0 top-[21px] text-center font-display font-bold tracking-[0.06em] text-white whitespace-nowrap drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)] ${
            compact ? 'text-[12px]' : 'text-[14px]'
          }`}
        >
          Solid Jewellery
        </span>
      </span>
    </span>
  );
}

export function IndianLotusDivider({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`flex items-center justify-center gap-3 select-none ${className}`}
    >
      <span className="h-[1px] w-14 sm:w-20 bg-gradient-to-r from-transparent via-[#C69749]/70 to-[#C69749]" />
      <svg
        viewBox="0 0 48 22"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-10 h-5 shrink-0"
      >
        <path
          d="M24 2C26.4 6.5 27.6 10.5 24 17.5C20.4 10.5 21.6 6.5 24 2Z"
          fill="#DFBE7B"
          fillOpacity="0.32"
          stroke="#9A6D27"
          strokeWidth="1.15"
        />
        <path
          d="M24 17.5C18.5 14.5 14.2 10.2 12 6.5C16.2 7.2 20.5 10.2 24 17.5Z"
          fill="#FBD6C0"
          fillOpacity="0.45"
          stroke="#9A6D27"
          strokeWidth="1.05"
        />
        <path
          d="M24 17.5C29.5 14.5 33.8 10.2 36 6.5C31.8 7.2 27.5 10.2 24 17.5Z"
          fill="#FBD6C0"
          fillOpacity="0.45"
          stroke="#9A6D27"
          strokeWidth="1.05"
        />
        <circle cx="7" cy="11.5" r="1.5" fill="#C69749" />
        <circle cx="41" cy="11.5" r="1.5" fill="#C69749" />
        <path d="M16 19.5H32" stroke="#C69749" strokeWidth="1" strokeLinecap="round" />
      </svg>
      <span className="h-[1px] w-14 sm:w-20 bg-gradient-to-l from-transparent via-[#C69749]/70 to-[#C69749]" />
    </div>
  );
}

export function JharokhaCorner({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 44 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M2 42V14C2 7.37258 7.37258 2 14 2H42"
        stroke="#C69749"
        strokeWidth="1.2"
        strokeOpacity="0.7"
      />
      <path
        d="M7 35V16C7 11.0294 11.0294 7 16 7H35"
        stroke="#C69749"
        strokeWidth="0.8"
        strokeOpacity="0.45"
      />
      <path
        d="M12 12C15 12 17 14 17 17C14 17 12 15 12 12Z"
        fill="#DFBE7B"
        fillOpacity="0.55"
      />
      <circle cx="7" cy="7" r="1.5" fill="#C69749" fillOpacity="0.75" />
    </svg>
  );
}

export function RingCollectionIcon({ className = 'w-12 h-12' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Left ring with diamond */}
      <circle cx="25" cy="36" r="14" stroke="#141414" strokeWidth="2.2" />
      <circle cx="25" cy="36" r="10.2" stroke="#141414" strokeWidth="1.5" />
      <path
        d="M20 17L23 13H27L30 17L25 22L20 17Z"
        stroke="#141414"
        strokeWidth="2"
        strokeLinejoin="round"
        fill="#FFFFFF"
      />
      {/* Interlocking right band */}
      <circle cx="40" cy="40" r="12.5" stroke="#141414" strokeWidth="2.2" />
      <circle cx="40" cy="40" r="9" stroke="#141414" strokeWidth="1.4" />
    </svg>
  );
}

export function EarRingsIcon({ className = 'w-12 h-12' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Left earring */}
      <path
        d="M22 25V16C22 13 18 11 16 14C15 15.5 15.5 17 17 17.5"
        stroke="#141414"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <circle cx="22" cy="27.5" r="2.2" stroke="#141414" strokeWidth="1.8" />
      <path
        d="M22 30L28 38L25.5 47H18.5L16 38L22 30Z"
        stroke="#141414"
        strokeWidth="2"
        strokeLinejoin="round"
        fill="#FFFFFF"
      />
      <path d="M19 38H25M22 30V47" stroke="#141414" strokeWidth="1.3" />
      {/* Right earring */}
      <path
        d="M42 25V16C42 13 38 11 36 14C35 15.5 35.5 17 37 17.5"
        stroke="#141414"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <circle cx="42" cy="27.5" r="2.2" stroke="#141414" strokeWidth="1.8" />
      <path
        d="M42 30L48 38L45.5 47H38.5L36 38L42 30Z"
        stroke="#141414"
        strokeWidth="2"
        strokeLinejoin="round"
        fill="#FFFFFF"
      />
      <path d="M39 38H45M42 30V47" stroke="#141414" strokeWidth="1.3" />
    </svg>
  );
}

export function DiamondIcon({ className = 'w-12 h-12' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M17 16H47L54 27L32 51L10 27L17 16Z"
        stroke="#141414"
        strokeWidth="2.2"
        strokeLinejoin="round"
        fill="#FFFFFF"
      />
      <path d="M10 27H54" stroke="#141414" strokeWidth="1.9" />
      <path
        d="M17 16L24 27L32 51L40 27L47 16"
        stroke="#141414"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M24 27L32 16L40 27"
        stroke="#141414"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="14" cy="44" r="1.4" fill="#141414" />
      <circle cx="50" cy="43" r="1.4" fill="#141414" />
    </svg>
  );
}

export function NecklaceIcon({ className = 'w-12 h-12' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M14 15C14 29 22 39 32 39C42 39 50 29 50 15"
        stroke="#141414"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M19 16C20 26 25 33 32 33C39 33 44 26 45 16"
        stroke="#141414"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      {/* Pendant drops */}
      <circle cx="32" cy="43" r="3" stroke="#141414" strokeWidth="1.9" fill="#FFFFFF" />
      <circle cx="24.5" cy="40.5" r="2.2" stroke="#141414" strokeWidth="1.7" fill="#FFFFFF" />
      <circle cx="39.5" cy="40.5" r="2.2" stroke="#141414" strokeWidth="1.7" fill="#FFFFFF" />
      <path d="M32 46L30 51H34L32 46Z" stroke="#141414" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}
