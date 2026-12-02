import React, { useState } from 'react';
import {
  ArrowLeft,
  MessageSquare,
  RotateCcw,
  Smartphone,
  Volume2,
  Zap,
  Sparkles,
} from 'lucide-react';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { FestivalTheme } from '../data/themes';
import { audioService } from '../services/audio';
import { GameSettings } from '../types/ludo';

interface SettingsScreenProps {
  settings: GameSettings;
  theme: FestivalTheme;
  onBack: () => void;
  onUpdateSettings: (next: GameSettings) => void;
  onResetProgress: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  settings,
  theme,
  onBack,
  onUpdateSettings,
  onResetProgress,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  const toggle = (key: keyof GameSettings) => {
    const updated = { ...settings, [key]: !settings[key] };
    onUpdateSettings(updated);
    if (key !== 'soundEnabled' || updated.soundEnabled) {
      audioService.playClick(updated);
    }
  };

  const rows: Array<{
    key: keyof GameSettings;
    titleHi: string;
    descHi: string;
    icon: React.ReactNode;
  }> = [
    {
      key: 'soundEnabled',
      titleHi: 'खेल ध्वनि प्रभाव',
      descHi: 'पासा, गोटी चाल, काटना और जीत की ध्वनि',
      icon: <Volume2 className="w-5 h-5 text-amber-300" />,
    },
    {
      key: 'voiceEnabled',
      titleHi: 'हिंदी आवाज़ घोषणाएँ',
      descHi: '"आपकी बारी है", "छक्का!", "आपने गोटी काट दी!"',
      icon: <MessageSquare className="w-5 h-5 text-emerald-300" />,
    },
    {
      key: 'vibrationEnabled',
      titleHi: 'मोबाइल कंपन (Vibration)',
      descHi: 'पासा फेंकने और गोटी काटने पर हल्का कंपन',
      icon: <Smartphone className="w-5 h-5 text-sky-300" />,
    },
    {
      key: 'autoMoveSingle',
      titleHi: 'एक चाल होने पर ऑटो-चाल',
      descHi: 'जब केवल 1 गोटी चल सके तो अपने आप चल जाए',
      icon: <Sparkles className="w-5 h-5 text-amber-300" />,
    },
    {
      key: 'fastAnimation',
      titleHi: 'तेज़ खेल गति',
      descHi: 'पासा और गोटी की चाल को अधिक तेज़ बनाएँ',
      icon: <Zap className="w-5 h-5 text-orange-300" />,
    },
  ];

  return (
    <div className="w-full min-h-[100dvh] flex flex-col items-center px-4 py-5 pt-safe pb-safe" style={{ background: theme.shellBg }}>
      <div className="w-full max-w-lg space-y-4 pb-8">
        <header className="flex items-center gap-3">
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
              सेटिंग्स
            </h1>
            <p className="text-xs text-amber-100/70">ध्वनि, हिंदी आवाज़ और खेल प्राथमिकताएँ</p>
          </div>
        </header>

        <section
          className="rounded-2xl border divide-y divide-white/10 overflow-hidden"
          style={{ backgroundColor: theme.surfaceBg, borderColor: theme.surfaceBorder }}
        >
          {rows.map((row) => {
            const active = settings[row.key];
            return (
              <div key={row.key} className="p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-black/25 border border-white/10 flex items-center justify-center shrink-0">
                    {row.icon}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-amber-50">{row.titleHi}</div>
                    <div className="text-xs text-amber-200/70 mt-0.5">{row.descHi}</div>
                  </div>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={active}
                  onClick={() => toggle(row.key)}
                  className={`relative w-13 h-7 rounded-full transition-colors shrink-0 cursor-pointer ${
                    active ? 'bg-emerald-500' : 'bg-white/20'
                  }`}
                >
                  <span
                    className={`block w-5 h-5 rounded-full bg-white shadow transition-transform duration-150 ${
                      active ? 'translate-x-7' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </section>

        {/* Test Hindi Voice Button */}
        <section
          className="rounded-2xl border p-4 flex items-center justify-between gap-3"
          style={{ backgroundColor: theme.surfaceBg, borderColor: theme.surfaceBorder }}
        >
          <div>
            <div className="text-sm font-bold text-amber-100">हिंदी आवाज़ परीक्षण</div>
            <div className="text-xs text-amber-200/70">सुनकर जांचें कि आपके डिवाइस पर हिंदी आवाज़ चल रही है</div>
          </div>
          <button
            type="button"
            onClick={() => {
              const testSettings = { ...settings, voiceEnabled: true };
              audioService.playSixFanfare(settings);
              audioService.speakHindi('भारत लूडो में आपका स्वागत है। शानदार चाल!', testSettings);
            }}
            className="min-h-[42px] px-3.5 rounded-xl font-bold text-xs text-[#1C0D00] bg-gradient-to-b from-amber-300 to-amber-500 hover:brightness-105 whitespace-nowrap shrink-0 cursor-pointer"
          >
            आवाज़ सुनें
          </button>
        </section>

        {/* PWA Install Status & Action */}
        <PWAInstallButton
          variant="settings"
          surfaceBg={theme.surfaceBg}
          surfaceBorder={theme.surfaceBorder}
        />

        {/* Local Progress Reset with Two-Step Confirmation */}
        <section
          className="rounded-2xl border p-4"
          style={{ backgroundColor: theme.surfaceBg, borderColor: 'rgba(248, 113, 113, 0.35)' }}
        >
          <div className="text-sm font-bold text-red-200">स्थानीय डेटा रीसेट करें</div>
          <p className="text-xs text-amber-100/70 mt-1">
            इससे आपके सिक्के, जीत के आँकड़े, उपलब्धियाँ और अनलॉक की गई थीम शुरुआती स्थिति में आ जाएँगी।
          </p>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="mt-3 min-h-[44px] px-4 rounded-xl text-sm font-semibold text-red-200 bg-red-950/60 border border-red-400/35 hover:bg-red-900/60 flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>प्रगति रीसेट करें</span>
            </button>
          ) : (
            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
                className="flex-1 min-h-[44px] rounded-xl text-sm font-bold text-white bg-red-600 hover:bg-red-500 cursor-pointer"
              >
                हाँ, सब रीसेट करें
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="flex-1 min-h-[44px] rounded-xl text-sm font-semibold text-amber-100 bg-white/10 hover:bg-white/15 cursor-pointer"
              >
                रद्द करें
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
