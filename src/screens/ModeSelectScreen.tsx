import React from 'react';
import { ArrowLeft, Bot, ChevronRight, Globe, Users } from 'lucide-react';
import { FestivalTheme } from '../data/themes';
import { GameMode } from '../types/ludo';

interface ModeSelectScreenProps {
  theme: FestivalTheme;
  onBack: () => void;
  onSelectOfflineMode: (mode: GameMode) => void;
  onSelectOnline: () => void;
}

export const ModeSelectScreen: React.FC<ModeSelectScreenProps> = ({
  theme,
  onBack,
  onSelectOfflineMode,
  onSelectOnline,
}) => {
  return (
    <div className="w-full min-h-screen flex flex-col items-center px-4 py-5" style={{ background: theme.shellBg }}>
      <div className="w-full max-w-lg flex flex-col flex-1">
        {/* Top Bar */}
        <header className="flex items-center gap-3 mb-6">
          <button
            type="button"
            onClick={onBack}
            aria-label="वापस जाएँ"
            className="w-11 h-11 rounded-xl border flex items-center justify-center text-amber-100 hover:bg-white/10 cursor-pointer shrink-0"
            style={{ backgroundColor: theme.surfaceBg, borderColor: theme.surfaceBorder }}
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="font-display text-2xl sm:text-3xl text-amber-200 leading-tight">
              खेल का प्रकार चुनें
            </h1>
            <p className="text-xs text-amber-100/70">ऑफ़लाइन या ऑनलाइन मोड चुनकर खेल शुरू करें</p>
          </div>
        </header>

        {/* Mode Cards */}
        <div className="space-y-4">
          <button
            type="button"
            onClick={() => onSelectOfflineMode('computer')}
            className="w-full p-5 rounded-2xl border flex items-center justify-between gap-4 text-left hover:brightness-110 active:scale-[0.99] transition-all cursor-pointer"
            style={{ backgroundColor: theme.surfaceBg, borderColor: theme.surfaceBorder }}
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center text-white shadow-lg shrink-0">
                <Bot className="w-7 h-7" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-amber-50">कंप्यूटर के साथ खेलें</h2>
                <p className="text-sm text-amber-100/75 mt-0.5">
                  आसान, सामान्य या चतुर कंप्यूटर के विरुद्ध 2, 3 या 4 खिलाड़ियों का खेल।
                </p>
                <p className="text-xs text-amber-300 mt-1.5">जीत पर सिक्के और XP इनाम</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-amber-300 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => onSelectOfflineMode('local')}
            className="w-full p-5 rounded-2xl border flex items-center justify-between gap-4 text-left hover:brightness-110 active:scale-[0.99] transition-all cursor-pointer"
            style={{ backgroundColor: theme.surfaceBg, borderColor: theme.surfaceBorder }}
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-green-700 flex items-center justify-center text-white shadow-lg shrink-0">
                <Users className="w-7 h-7" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-amber-50">दोस्तों के साथ खेलें</h2>
                <p className="text-sm text-amber-100/75 mt-0.5">
                  एक ही फ़ोन या स्क्रीन पर परिवार व दोस्तों (2 से 4 खिलाड़ी) के साथ पास-एंड-प्ले।
                </p>
                <p className="text-xs text-emerald-300 mt-1.5">इंटरनेट के बिना पूर्ण ऑफ़लाइन खेल</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-amber-300 shrink-0" />
          </button>

          <button
            type="button"
            onClick={onSelectOnline}
            className="w-full p-5 rounded-2xl border flex items-center justify-between gap-4 text-left hover:brightness-110 active:scale-[0.99] transition-all cursor-pointer"
            style={{ backgroundColor: theme.surfaceBg, borderColor: theme.surfaceBorder }}
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-700 flex items-center justify-center text-white shadow-lg shrink-0">
                <Globe className="w-7 h-7" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-amber-50">ऑनलाइन मल्टीप्लेयर (Firebase)</h2>
                <p className="text-sm text-amber-100/75 mt-0.5">
                  कमरा बनाएँ, 6-अंकीय रूम कोड साझा करें और दूर बैठे दोस्तों के साथ जुड़ें।
                </p>
                <p className="text-xs text-blue-300 mt-1.5">Firebase सर्वर स्थिति और रूम आर्किटेक्चर</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-amber-300 shrink-0" />
          </button>
        </div>
      </div>
    </div>
  );
};
