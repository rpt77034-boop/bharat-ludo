import React from 'react';
import { ArrowLeft, Check, Coins, Lock } from 'lucide-react';
import { FestivalTheme, THEME_LIST } from '../data/themes';
import { PlayerProfile, ThemeId } from '../types/ludo';

interface ThemesScreenProps {
  profile: PlayerProfile;
  currentTheme: FestivalTheme;
  onBack: () => void;
  onSelectTheme: (id: ThemeId) => void;
  onUnlockTheme: (id: ThemeId, cost: number) => void;
}

export const ThemesScreen: React.FC<ThemesScreenProps> = ({
  profile,
  currentTheme,
  onBack,
  onSelectTheme,
  onUnlockTheme,
}) => {
  return (
    <div
      className="w-full min-h-screen flex flex-col items-center px-4 py-5"
      style={{ background: currentTheme.shellBg }}
    >
      <div className="w-full max-w-lg pb-8 space-y-4">
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              aria-label="वापस जाएँ"
              className="w-11 h-11 rounded-xl border flex items-center justify-center text-amber-100 hover:bg-white/10 cursor-pointer shrink-0"
              style={{
                backgroundColor: currentTheme.surfaceBg,
                borderColor: currentTheme.surfaceBorder,
              }}
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="font-display text-2xl sm:text-3xl text-amber-200 leading-tight">
                भारतीय उत्सव थीम
              </h1>
              <p className="text-xs text-amber-100/70">अपने पसंदीदा भारतीय त्योहार का रंग चुनें</p>
            </div>
          </div>

          <div
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl border tabular-nums"
            style={{
              backgroundColor: currentTheme.surfaceBg,
              borderColor: currentTheme.surfaceBorder,
            }}
          >
            <Coins className="w-4 h-4 text-amber-400" />
            <span className="text-sm font-bold text-amber-100">{profile.coins}</span>
          </div>
        </header>

        <div className="space-y-3.5">
          {THEME_LIST.map((t) => {
            const isUnlocked = profile.unlockedThemes.includes(t.id);
            const isSelected = profile.selectedTheme === t.id;
            const canAfford = profile.coins >= t.cost;

            return (
              <div
                key={t.id}
                className="rounded-2xl border overflow-hidden transition-all"
                style={{
                  background: t.shellBg,
                  borderColor: isSelected ? '#FDE047' : t.surfaceBorder,
                  boxShadow: isSelected ? '0 0 0 1.5px #FDE047' : 'none',
                }}
              >
                <div className="p-4 flex items-center gap-4">
                  {/* Mini Board Palette Preview */}
                  <div
                    className="w-20 h-20 rounded-xl p-1.5 shrink-0 shadow-lg"
                    style={{
                      background: `linear-gradient(135deg, ${t.boardFrameBorder}, ${t.boardFrameBg})`,
                    }}
                  >
                    <div className="w-full h-full rounded-lg bg-white grid grid-cols-2 grid-rows-2 gap-1 p-1">
                      <div className="rounded-sm" style={{ backgroundColor: t.zoneColors.green.main }} />
                      <div className="rounded-sm" style={{ backgroundColor: t.zoneColors.yellow.main }} />
                      <div className="rounded-sm" style={{ backgroundColor: t.zoneColors.red.main }} />
                      <div className="rounded-sm" style={{ backgroundColor: t.zoneColors.blue.main }} />
                    </div>
                  </div>

                  {/* Theme Details */}
                  <div className="flex-1 min-w-0">
                    <h2 className="font-display text-xl text-amber-100 leading-snug">
                      {t.nameHi}
                    </h2>
                    <p className="text-xs text-amber-100/80 mt-0.5 leading-relaxed">
                      {t.subtitleHi}
                    </p>

                    <div className="mt-3">
                      {isSelected ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                          <Check className="w-4 h-4" /> वर्तमान में सक्रिय
                        </span>
                      ) : isUnlocked ? (
                        <button
                          type="button"
                          onClick={() => onSelectTheme(t.id)}
                          className="min-h-[40px] px-4 rounded-xl font-bold text-xs text-[#1C0D00] bg-gradient-to-b from-amber-300 to-amber-500 hover:brightness-105 cursor-pointer"
                        >
                          थीम चुनें
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={!canAfford}
                          onClick={() => onUnlockTheme(t.id, t.cost)}
                          className={`min-h-[40px] px-4 rounded-xl font-bold text-xs inline-flex items-center gap-1.5 transition-all ${
                            canAfford
                              ? 'text-[#1C0D00] bg-gradient-to-b from-amber-300 to-amber-500 hover:brightness-105 cursor-pointer'
                              : 'text-amber-100/50 bg-black/35 border border-white/15 cursor-not-allowed'
                          }`}
                        >
                          <Lock className="w-3.5 h-3.5" />
                          <span>
                            {canAfford
                              ? `अनलॉक करें (${t.cost} सिक्के)`
                              : `${t.cost} सिक्के चाहिए`}
                          </span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
