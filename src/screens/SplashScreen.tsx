import React, { useEffect, useState } from 'react';
import { BrandLogo } from '../components/BrandLogo';
import { BACKDROP_IMAGE_SRC } from '../data/avatars';

interface SplashScreenProps {
  onComplete: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(12);
  const [bgFailed, setBgFailed] = useState(false);

  useEffect(() => {
    const start = performance.now();
    const duration = 1650;
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(pct);
      if (elapsed < duration) {
        rafId = requestAnimationFrame(tick);
      } else {
        onComplete();
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [onComplete]);

  return (
    <div
      onClick={onComplete}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') onComplete();
      }}
      className="relative w-full h-full min-h-screen flex flex-col items-center justify-center overflow-hidden bg-[#120822] cursor-pointer select-none px-6"
    >
      {/* Atmospheric Royal Key-Art Backdrop */}
      {!bgFailed && (
        <img
          src={BACKDROP_IMAGE_SRC}
          alt="भारत लूडो शाही पृष्ठभूमि"
          referrerPolicy="no-referrer"
          onError={() => setBgFailed(true)}
          className="absolute inset-0 w-full h-full object-cover opacity-55"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-b from-[#120822]/70 via-[#120822]/55 to-[#0B0415]/92" />

      {/* Subtle Spinning Golden Mandala Ring */}
      <svg
        viewBox="0 0 240 240"
        className="absolute w-72 h-72 sm:w-96 sm:h-96 opacity-20 animate-mandala-slow pointer-events-none"
        aria-hidden="true"
      >
        <circle cx="120" cy="120" r="108" fill="none" stroke="#F5BD4D" strokeWidth="1.2" strokeDasharray="6 6" />
        <circle cx="120" cy="120" r="88" fill="none" stroke="#F5BD4D" strokeWidth="1" />
        {Array.from({ length: 16 }).map((_, i) => (
          <path
            key={i}
            d="M120 18 Q132 56 120 76 Q108 56 120 18 Z"
            fill="none"
            stroke="#FDE68A"
            strokeWidth="1"
            transform={`rotate(${i * 22.5} 120 120)`}
          />
        ))}
      </svg>

      {/* Center Brand Lockup */}
      <div className="relative z-10 flex flex-col items-center text-center">
        <BrandLogo />

        {/* Sleek Golden Loading Bar */}
        <div className="w-56 sm:w-64 mt-10">
          <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden border border-amber-400/25">
            <div
              className="h-full rounded-full bg-gradient-to-r from-orange-500 via-amber-300 to-emerald-500 transition-transform duration-100 origin-left"
              style={{ transform: `scaleX(${progress / 100})` }}
            />
          </div>
          <p className="text-xs text-amber-200/80 mt-2.5 tabular-nums">
            खेल तैयार हो रहा है... {progress}%
          </p>
        </div>
      </div>
    </div>
  );
};
