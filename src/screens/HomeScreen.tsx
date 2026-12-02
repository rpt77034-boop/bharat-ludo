import React, { useState } from 'react';
import {
  Bot,
  Coins,
  Gift,
  Globe,
  Palette,
  Play,
  Settings,
  User,
  Users,
} from 'lucide-react';
import { AvatarBadge } from '../components/AvatarBadge';
import { BrandLogo } from '../components/BrandLogo';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { BACKDROP_IMAGE_SRC } from '../data/avatars';
import { FestivalTheme } from '../data/themes';
import { canClaimDailyReward, formatMultiplier, getLevelInfo, getStreakStatus } from '../services/storage';
import { AppScreen, PlayerProfile } from '../types/ludo';

interface HomeScreenProps {
  profile: PlayerProfile;
  theme: FestivalTheme;
  onNavigate: (screen: AppScreen) => void;
  onQuickMode: (mode: 'computer' | 'local') => void;
  onOpenDailyReward: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  profile,
  theme,
  onNavigate,
  onQuickMode,
  onOpenDailyReward,
}) => {
  const [bgFailed, setBgFailed] = useState(false);
  const levelInfo = getLevelInfo(profile.xp);
  const streak = getStreakStatus(profile);
  const hasDailyReward = canClaimDailyReward(profile);

  return (
    <div className="relative w-full min-h-[100dvh] flex flex-col items-center justify-between overflow-hidden">
      {/* Subtle Heritage Backdrop Image with Theme Tinting */}
      {!bgFailed && (
        <img
          src={BACKDROP_IMAGE_SRC}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          onError={() => setBgFailed(true)}
          className="absolute inset-0 w-full h-full object-cover opacity-30 pointer-events-none"
        />
      )}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: theme.shellBg, opacity: 0.86 }}
      />

      {/* Centered Mobile-First Shell Container (Regal Full-Viewport Presence on Desktop Too) */}
      <div className="relative z-10 w-full max-w-lg min-h-[100dvh] flex flex-col justify-between px-4 py-4 sm:py-6 pt-safe pb-safe">
        {/* Top HUD Strip: Player Profile + Coins + Settings */}
        <header className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onNavigate('PROFILE')}
            className="flex items-center gap-2.5 min-h-[48px] pr-3 pl-1.5 py-1.5 rounded-2xl border transition-colors hover:bg-white/10 active:scale-[0.98] cursor-pointer text-left"
            style={{
              backgroundColor: theme.surfaceBg,
              borderColor: theme.surfaceBorder,
            }}
          >
            <AvatarBadge avatarId={profile.avatarId} size="sm" ringColor={theme.accentGold} />
            <div className="min-w-0">
              <div className="text-sm font-bold text-amber-50 truncate max-w-[140px]">
                {profile.name}
              </div>
              <div className="text-xs text-amber-200/80 whitespace-nowrap tabular-nums">
                लेवल {levelInfo.level} · {streak.currentStreak} दिन ({formatMultiplier(streak.multiplier)})
              </div>
            </div>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenDailyReward}
              className="flex items-center gap-1.5 min-h-[44px] px-3 rounded-xl border transition-colors hover:bg-white/10 cursor-pointer tabular-nums"
              style={{
                backgroundColor: theme.surfaceBg,
                borderColor: theme.surfaceBorder,
              }}
              aria-label="सिक्के और दैनिक इनाम"
            >
              <Coins className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="text-sm font-bold text-amber-100">{profile.coins}</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('SETTINGS')}
              aria-label="सेटिंग्स"
              className="w-11 h-11 rounded-xl border flex items-center justify-center text-amber-100 hover:bg-white/10 active:scale-95 transition-all cursor-pointer"
              style={{
                backgroundColor: theme.surfaceBg,
                borderColor: theme.surfaceBorder,
              }}
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Center Hero Title Lockup & Primary Play Action */}
        <main className="flex-1 flex flex-col items-center justify-center py-5">
          <BrandLogo />

          {/* Primary CTA: नया खेल */}
          <div className="w-full mt-7 space-y-3">
            <button
              type="button"
              onClick={() => onNavigate('MODE_SELECT')}
              className="w-full min-h-[58px] px-6 py-3.5 rounded-2xl font-bold text-lg text-[#1C0D00] bg-gradient-to-b from-[#FFE082] via-[#F5B041] to-[#D97706] shadow-[0_10px_28px_rgba(245,158,11,0.38)] hover:brightness-105 active:scale-[0.98] transition-all flex items-center justify-center gap-2.5 cursor-pointer"
            >
              <Play className="w-5 h-5 fill-current shrink-0" />
              <span>नया खेल</span>
            </button>

            {/* Quick Direct Mode Actions */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => onQuickMode('computer')}
                className="min-h-[82px] p-3.5 rounded-2xl border flex flex-col items-start justify-between text-left hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer"
                style={{
                  backgroundColor: theme.surfaceBg,
                  borderColor: theme.surfaceBorder,
                }}
              >
                <div className="w-9 h-9 rounded-xl bg-orange-500/20 border border-orange-400/35 flex items-center justify-center text-orange-300">
                  <Bot className="w-5 h-5" />
                </div>
                <div className="mt-2">
                  <div className="text-sm font-bold text-amber-50">कंप्यूटर के साथ खेलें</div>
                  <div className="text-xs text-amber-200/70">चतुर AI प्रतिद्वंद्वी</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onQuickMode('local')}
                className="min-h-[82px] p-3.5 rounded-2xl border flex flex-col items-start justify-between text-left hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer"
                style={{
                  backgroundColor: theme.surfaceBg,
                  borderColor: theme.surfaceBorder,
                }}
              >
                <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/35 flex items-center justify-center text-emerald-300">
                  <Users className="w-5 h-5" />
                </div>
                <div className="mt-2">
                  <div className="text-sm font-bold text-amber-50">दोस्तों के साथ खेलें</div>
                  <div className="text-xs text-amber-200/70">2, 3 या 4 खिलाड़ी</div>
                </div>
              </button>
            </div>

            {/* Online Multiplayer (Firebase Architecture Entry) */}
            <button
              type="button"
              onClick={() => onNavigate('ONLINE_LOBBY')}
              className="w-full min-h-[54px] px-4 py-3 rounded-2xl border flex items-center justify-between hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer"
              style={{
                backgroundColor: theme.surfaceBg,
                borderColor: theme.surfaceBorder,
              }}
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-blue-500/20 border border-blue-400/35 flex items-center justify-center text-blue-300 shrink-0">
                  <Globe className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <div className="text-sm font-bold text-amber-50">ऑनलाइन कमरा (Firebase)</div>
                  <div className="text-xs text-amber-200/70">रूम कोड बनाएँ या जुड़ें</div>
                </div>
              </div>
              <span className="text-xs font-medium text-amber-300 whitespace-nowrap">देखें →</span>
            </button>

            {/* In-App PWA Install Prompt (hidden automatically once installed) */}
            <PWAInstallButton variant="compact" />
          </div>
        </main>

        {/* Bottom Compact Dock: Themes, Daily Reward, Profile */}
        <footer className="pt-2">
          <div
            className="grid grid-cols-3 gap-2 p-1.5 rounded-2xl border"
            style={{
              backgroundColor: theme.surfaceBg,
              borderColor: theme.surfaceBorder,
            }}
          >
            <button
              type="button"
              onClick={() => onNavigate('THEMES')}
              className="min-h-[48px] rounded-xl flex flex-col items-center justify-center gap-1 text-amber-100 hover:bg-white/10 transition-colors cursor-pointer"
            >
              <Palette className="w-4 h-4 text-amber-300" />
              <span className="text-xs font-medium whitespace-nowrap">उत्सव थीम</span>
            </button>

            <button
              type="button"
              onClick={onOpenDailyReward}
              className="relative min-h-[48px] rounded-xl flex flex-col items-center justify-center gap-1 text-amber-100 hover:bg-white/10 transition-colors cursor-pointer"
            >
              <Gift className={`w-4 h-4 ${hasDailyReward ? 'text-amber-300' : 'text-amber-200/75'}`} />
              <span className="text-xs font-medium whitespace-nowrap">
                {hasDailyReward ? 'दैनिक इनाम!' : 'दैनिक इनाम'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('PROFILE')}
              className="min-h-[48px] rounded-xl flex flex-col items-center justify-center gap-1 text-amber-100 hover:bg-white/10 transition-colors cursor-pointer"
            >
              <User className="w-4 h-4 text-amber-300" />
              <span className="text-xs font-medium whitespace-nowrap">प्रोफ़ाइल</span>
            </button>
          </div>
          <p className="text-center text-xs text-amber-200/60 mt-2.5">
            थीम: {theme.nameHi} · स्पर्श या कीबोर्ड (Space) से खेलें
          </p>
        </footer>
      </div>
    </div>
  );
};
