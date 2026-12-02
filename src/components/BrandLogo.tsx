import React from 'react';

interface BrandLogoProps {
  compact?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ compact = false }) => {
  if (compact) {
    return (
      <div className="flex items-center gap-2 select-none">
        <svg viewBox="0 0 40 40" className="w-8 h-8 shrink-0" aria-hidden="true">
          <defs>
            <linearGradient id="goldMini" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFE58F" />
              <stop offset="55%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>
          </defs>
          <rect x="3" y="3" width="34" height="34" rx="9" fill="#2A1245" stroke="url(#goldMini)" strokeWidth="2.2" />
          <path d="M20 7 L33 20 L20 33 L7 20 Z" fill="none" stroke="url(#goldMini)" strokeWidth="1.5" />
          <polygon points="20,20 11,11 29,11" fill="#EAB308" />
          <polygon points="20,20 29,11 29,29" fill="#2563EB" />
          <polygon points="20,20 29,29 11,29" fill="#DC2626" />
          <polygon points="20,20 11,29 11,11" fill="#16A34A" />
          <circle cx="20" cy="20" r="3.4" fill="#FFF8EB" stroke="#B45309" strokeWidth="1.2" />
        </svg>
        <span className="font-display text-xl tracking-wide bg-gradient-to-b from-amber-100 via-amber-300 to-amber-500 bg-clip-text text-transparent whitespace-nowrap">
          भारत लूडो
        </span>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center select-none">
      {/* Bespoke Indian Royal Crown & Ludo Diamond Crest */}
      <svg viewBox="0 0 220 96" className="w-44 h-20 drop-shadow-[0_6px_18px_rgba(245,158,11,0.35)]" aria-hidden="true">
        <defs>
          <linearGradient id="royalGold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFF3C4" />
            <stop offset="48%" stopColor="#F5BD4D" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>
          <linearGradient id="saffronBand" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#FF9933" />
            <stop offset="50%" stopColor="#FFF8EB" />
            <stop offset="100%" stopColor="#138808" />
          </linearGradient>
        </defs>

        {/* Ornamental filigree wings */}
        <path
          d="M28 58 Q56 36 86 52 M192 58 Q164 36 134 52"
          stroke="url(#royalGold)"
          strokeWidth="2.2"
          fill="none"
          strokeLinecap="round"
        />
        <circle cx="24" cy="58" r="3" fill="#FDE68A" />
        <circle cx="196" cy="58" r="3" fill="#FDE68A" />

        {/* Royal Crown */}
        <path
          d="M84 34 L92 16 L104 27 L110 11 L116 27 L128 16 L136 34 Z"
          fill="url(#royalGold)"
          stroke="#78350F"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <circle cx="110" cy="10" r="3" fill="#FFFBEB" />
        <circle cx="92" cy="15" r="2.2" fill="#FEF08A" />
        <circle cx="128" cy="15" r="2.2" fill="#FEF08A" />

        {/* Ludo 4-color Jewel Medallion */}
        <g transform="translate(110, 62)">
          <rect
            x="-22"
            y="-22"
            width="44"
            height="44"
            rx="8"
            transform="rotate(45)"
            fill="#1E0E36"
            stroke="url(#royalGold)"
            strokeWidth="2.8"
          />
          <polygon points="0,0 -15,-15 15,-15" fill="#FACC15" />
          <polygon points="0,0 15,-15 15,15" fill="#2563EB" />
          <polygon points="0,0 15,15 -15,15" fill="#EF4444" />
          <polygon points="0,0 -15,15 -15,-15" fill="#22C55E" />
          <circle cx="0" cy="0" r="6" fill="#FFF8EB" stroke="#B45309" strokeWidth="1.6" />
          <circle cx="0" cy="0" r="2.5" fill="#D97706" />
        </g>

        {/* Subtle Indian Tricolor Filigree Bar */}
        <rect x="52" y="90" width="116" height="3" rx="1.5" fill="url(#saffronBand)" opacity="0.9" />
      </svg>

      <h1 className="font-display text-4xl sm:text-5xl tracking-wide bg-gradient-to-b from-[#FFF9E6] via-[#FCD34D] to-[#D97706] bg-clip-text text-transparent drop-shadow-[0_4px_12px_rgba(0,0,0,0.65)] mt-1 leading-tight">
        भारत लूडो
      </h1>
      <p className="text-xs sm:text-sm text-amber-200/85 tracking-wide mt-0.5">
        क्लासिक भारतीय शाही पासा खेल
      </p>
    </div>
  );
};
