import React, { useState } from 'react';
import { CheckCircle2, Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'compact' | 'settings';
  surfaceBg?: string;
  surfaceBorder?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'compact',
  surfaceBg = 'rgba(42, 8, 69, 0.72)',
  surfaceBorder = 'rgba(245, 198, 72, 0.35)',
}) => {
  const { isInstallable, isInstalled, isIOS, promptInstall } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  const handleInstallClick = async () => {
    if (isIOS) {
      setShowIOSGuide(true);
      return;
    }
    await promptInstall();
  };

  if (variant === 'compact') {
    if (isInstalled || (!isInstallable && !isIOS)) {
      return null;
    }

    return (
      <>
        <button
          type="button"
          onClick={handleInstallClick}
          className="w-full min-h-[52px] px-4 py-2.5 rounded-2xl border flex items-center justify-between gap-3 hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer"
          style={{
            background: 'linear-gradient(135deg, rgba(66, 17, 108, 0.92), rgba(31, 7, 56, 0.95))',
            borderColor: 'rgba(251, 191, 36, 0.45)',
          }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/pwa-192x192.png"
              alt="भारत लूडो आइकन"
              className="w-9 h-9 rounded-xl border border-amber-300/40 shrink-0 object-cover"
            />
            <div className="text-left min-w-0">
              <div className="text-sm font-bold text-amber-100 truncate">ऐप इंस्टॉल करें</div>
              <div className="text-xs text-amber-200/75 truncate">
                होम स्क्रीन पर जोड़ें · बिना इंटरनेट खेलें
              </div>
            </div>
          </div>
          <span className="min-h-[36px] px-3 rounded-xl font-bold text-xs text-[#1C0D00] bg-gradient-to-b from-amber-300 to-amber-500 flex items-center gap-1.5 shrink-0 whitespace-nowrap">
            <Download className="w-3.5 h-3.5" />
            <span>इंस्टॉल</span>
          </span>
        </button>

        {showIOSGuide && <IOSInstallModal onClose={() => setShowIOSGuide(false)} />}
      </>
    );
  }

  return (
    <>
      <section
        className="rounded-2xl border p-4 flex items-center justify-between gap-3"
        style={{ backgroundColor: surfaceBg, borderColor: surfaceBorder }}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-purple-950/80 border border-amber-400/35 flex items-center justify-center shrink-0 overflow-hidden">
            {isInstalled ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-300" />
            ) : (
              <Smartphone className="w-5 h-5 text-amber-300" />
            )}
          </div>
          <div className="min-w-0">
            <div className="text-sm font-bold text-amber-50">
              {isInstalled ? 'भारत लूडो ऐप इंस्टॉल है' : 'मोबाइल ऐप इंस्टॉल करें (PWA)'}
            </div>
            <div className="text-xs text-amber-200/75 mt-0.5">
              {isInstalled
                ? 'आप स्टैंडअलोन ऐप मोड में ऑफ़लाइन समर्थन के साथ खेल रहे हैं।'
                : isInstallable || isIOS
                ? 'होम स्क्रीन पर जोड़ें और बिना इंटरनेट तेज़ी से खेलें।'
                : 'Android Chrome मेनू (⋮) से "ऐप इंस्टॉल करें" चुनें।'}
            </div>
          </div>
        </div>

        {!isInstalled && (isInstallable || isIOS) && (
          <button
            type="button"
            onClick={handleInstallClick}
            className="min-h-[42px] px-3.5 rounded-xl font-bold text-xs text-[#1C0D00] bg-gradient-to-b from-amber-300 to-amber-500 hover:brightness-105 flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>इंस्टॉल करें</span>
          </button>
        )}
      </section>

      {showIOSGuide && <IOSInstallModal onClose={() => setShowIOSGuide(false)} />}
    </>
  );
};

const IOSInstallModal: React.FC<{ onClose: () => void }> = ({ onClose }) => (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75"
    role="dialog"
    aria-modal="true"
    aria-label="होम स्क्रीन पर जोड़ें"
    onClick={onClose}
  >
    <div
      className="w-full max-w-sm rounded-2xl bg-[#1D0A33] border border-amber-400/45 shadow-2xl p-5 space-y-4"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-display text-2xl text-amber-200">ऐप इंस्टॉल करें</h3>
        <button
          type="button"
          onClick={onClose}
          aria-label="बंद करें"
          className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/15 flex items-center justify-center text-amber-100 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <p className="text-xs text-amber-100/80 leading-relaxed">
        भारत लूडो को अपने फ़ोन की होम स्क्रीन पर जोड़ने के लिए नीचे दिए गए सरल चरण अपनाएँ:
      </p>

      <ol className="space-y-2.5 text-sm text-amber-50">
        <li className="flex items-start gap-2.5 bg-white/5 rounded-xl p-2.5 border border-white/10">
          <span className="w-6 h-6 rounded-lg bg-amber-400/20 text-amber-300 font-bold text-xs flex items-center justify-center shrink-0">
            1
          </span>
          <span className="text-xs leading-relaxed">
            Safari में नीचे दिए गए <Share className="inline w-3.5 h-3.5 text-amber-300 mx-0.5" /> शेयर बटन पर टैप करें।
          </span>
        </li>
        <li className="flex items-start gap-2.5 bg-white/5 rounded-xl p-2.5 border border-white/10">
          <span className="w-6 h-6 rounded-lg bg-amber-400/20 text-amber-300 font-bold text-xs flex items-center justify-center shrink-0">
            2
          </span>
          <span className="text-xs leading-relaxed">
            नीचे स्क्रॉल करें और <strong>"Add to Home Screen"</strong> चुनें।
          </span>
        </li>
        <li className="flex items-start gap-2.5 bg-white/5 rounded-xl p-2.5 border border-white/10">
          <span className="w-6 h-6 rounded-lg bg-amber-400/20 text-amber-300 font-bold text-xs flex items-center justify-center shrink-0">
            3
          </span>
          <span className="text-xs leading-relaxed">
            ऊपर दाईं ओर <strong>"Add"</strong> पर टैप करें — ऐप तैयार है!
          </span>
        </li>
      </ol>

      <button
        type="button"
        onClick={onClose}
        className="w-full min-h-[44px] rounded-xl font-bold text-sm text-[#1C0D00] bg-gradient-to-b from-amber-300 to-amber-500 hover:brightness-105 cursor-pointer"
      >
        समझ गया
      </button>
    </div>
  </div>
);
