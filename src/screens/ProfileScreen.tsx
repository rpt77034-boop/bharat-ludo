import React, { useState } from 'react';
import { ArrowLeft, Award, Check, Coins, Flame, Gift, Save } from 'lucide-react';
import { AvatarBadge } from '../components/AvatarBadge';
import { AVATARS } from '../data/avatars';
import { FestivalTheme } from '../data/themes';
import {
  canClaimDailyReward,
  formatMultiplier,
  getAchievements,
  getLevelInfo,
  getStreakStatus,
  getWinPercentage,
} from '../services/storage';
import { PlayerProfile } from '../types/ludo';

interface ProfileScreenProps {
  profile: PlayerProfile;
  theme: FestivalTheme;
  onBack: () => void;
  onSaveIdentity: (name: string, avatarId: string) => void;
  onClaimAchievement: (achievementId: string) => void;
  onOpenDailyReward: () => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  profile,
  theme,
  onBack,
  onSaveIdentity,
  onClaimAchievement,
  onOpenDailyReward,
}) => {
  const [nameInput, setNameInput] = useState(profile.name);
  const [selectedAvatar, setSelectedAvatar] = useState(profile.avatarId);
  const [savedNotice, setSavedNotice] = useState(false);

  const levelInfo = getLevelInfo(profile.xp);
  const winPct = getWinPercentage(profile);
  const streak = getStreakStatus(profile);
  const hasDailyReward = canClaimDailyReward(profile);
  const achievements = getAchievements(profile);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = nameInput.trim().slice(0, 18) || 'खिलाड़ी';
    setNameInput(cleaned);
    onSaveIdentity(cleaned, selectedAvatar);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1800);
  };

  return (
    <div className="w-full min-h-screen flex flex-col items-center px-4 py-5" style={{ background: theme.shellBg }}>
      <div className="w-full max-w-lg pb-8 space-y-4">
        {/* Header */}
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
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
                खिलाड़ी प्रोफ़ाइल
              </h1>
              <p className="text-xs text-amber-100/70">
                लेवल {levelInfo.level} · {levelInfo.titleHi}
              </p>
            </div>
          </div>

          <div
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl border tabular-nums"
            style={{ backgroundColor: theme.surfaceBg, borderColor: theme.surfaceBorder }}
          >
            <Coins className="w-4 h-4 text-amber-400" />
            <span className="text-sm font-bold text-amber-100">{profile.coins}</span>
          </div>
        </header>

        {/* Identity & Avatar Editor */}
        <form
          onSubmit={handleSave}
          className="rounded-2xl border p-4 space-y-4"
          style={{ backgroundColor: theme.surfaceBg, borderColor: theme.surfaceBorder }}
        >
          <div className="flex items-center gap-4">
            <AvatarBadge avatarId={selectedAvatar} size="xl" ringColor={theme.accentGold} active />
            <div className="flex-1 min-w-0">
              <label htmlFor="player-name-input" className="block text-xs text-amber-200/80 mb-1">
                आपका नाम
              </label>
              <input
                id="player-name-input"
                type="text"
                maxLength={18}
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="w-full h-11 px-3 rounded-xl bg-black/30 border border-white/15 text-base font-semibold text-white focus:outline-none focus:border-amber-400"
              />
            </div>
          </div>

          {/* Level XP Progress */}
          <div>
            <div className="flex items-center justify-between text-xs text-amber-200/80 mb-1.5 tabular-nums">
              <span>लेवल {levelInfo.level} ({levelInfo.titleHi})</span>
              <span>
                {levelInfo.currentLevelXp} / {levelInfo.nextLevelXp} XP
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-black/35 overflow-hidden border border-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-500 via-amber-300 to-emerald-400 transition-all"
                style={{ width: `${levelInfo.progressPercent}%` }}
              />
            </div>
          </div>

          {/* Avatar Grid */}
          <div>
            <p className="text-xs font-semibold text-amber-200/85 mb-2">अवतार चुनें</p>
            <div className="grid grid-cols-4 gap-2.5">
              {AVATARS.map((av) => {
                const chosen = selectedAvatar === av.id;
                return (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => setSelectedAvatar(av.id)}
                    className={`p-2 rounded-xl border flex flex-col items-center gap-1 transition-all cursor-pointer ${
                      chosen
                        ? 'bg-amber-400/20 border-amber-300'
                        : 'bg-black/20 border-white/10 hover:bg-white/10'
                    }`}
                  >
                    <AvatarBadge avatarId={av.id} size="md" ringColor={chosen ? '#FDE047' : av.accentColor} />
                    <span className="text-[11px] text-amber-100 truncate max-w-full">
                      {av.labelHi}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            className="w-full min-h-[46px] rounded-xl font-bold text-sm text-[#1C0D00] bg-gradient-to-b from-amber-300 to-amber-500 hover:brightness-105 flex items-center justify-center gap-2 cursor-pointer"
          >
            {savedNotice ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            <span>{savedNotice ? 'प्रोफ़ाइल सहेजी गई!' : 'बदलाव सहेजें'}</span>
          </button>
        </form>

        {/* Daily Login Streak & Multiplier Bonuses */}
        <section
          className="rounded-2xl border p-4 space-y-3.5"
          style={{ backgroundColor: theme.surfaceBg, borderColor: theme.surfaceBorder }}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-orange-500/20 border border-orange-400/35 flex items-center justify-center text-orange-300 shrink-0">
                <Flame className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-amber-100">दैनिक लॉगिन स्ट्रीक</h2>
                <p className="text-xs text-amber-200/75 tabular-nums">
                  {streak.tierLabelHi} · सर्वश्रेष्ठ: {streak.bestStreak} दिन · कुल दिन: {profile.totalDaysPlayed}
                </p>
              </div>
            </div>
            <div className="text-right tabular-nums shrink-0">
              <div className="text-xl font-extrabold text-amber-300">
                {formatMultiplier(streak.multiplier)}
              </div>
              <div className="text-[11px] text-emerald-300">सक्रिय गुणक</div>
            </div>
          </div>

          {/* Current Streak Metric + Next Tier Progress */}
          <div className="p-3 rounded-xl bg-black/25 border border-white/10 space-y-2">
            <div className="flex items-center justify-between text-xs tabular-nums">
              <span className="font-bold text-amber-50">
                लगातार {streak.currentStreak} दिन सक्रिय
              </span>
              <span className="text-amber-200/80">
                {streak.nextTier
                  ? `${formatMultiplier(streak.nextTier.multiplier)} के लिए ${streak.daysToNextTier} दिन शेष`
                  : 'अधिकतम स्तर प्राप्त!'}
              </span>
            </div>
            <div className="h-2 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-orange-500 via-amber-400 to-emerald-400 transition-all"
                style={{ width: `${streak.progressToNextPercent}%` }}
              />
            </div>
          </div>

          {/* 6-Tier Multiplier Ladder */}
          <div className="grid grid-cols-3 gap-2 tabular-nums">
            {streak.tiers.map((tier) => {
              const reached = streak.currentStreak >= tier.minDays;
              const isCurrent = tier.multiplier === streak.multiplier;
              return (
                <div
                  key={tier.minDays}
                  className={`p-2 rounded-xl border text-center ${
                    isCurrent
                      ? 'bg-amber-400/20 border-amber-300 text-amber-100'
                      : reached
                      ? 'bg-emerald-950/45 border-emerald-500/35 text-emerald-200'
                      : 'bg-black/20 border-white/10 text-amber-100/60'
                  }`}
                >
                  <div className="text-sm font-bold">{formatMultiplier(tier.multiplier)}</div>
                  <div className="text-[11px] mt-0.5">{tier.minDays}+ दिन</div>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onOpenDailyReward}
            className={`w-full min-h-[44px] rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer ${
              hasDailyReward
                ? 'text-[#1C0D00] bg-gradient-to-b from-amber-300 to-amber-500 hover:brightness-105'
                : 'text-amber-100 bg-white/10 border border-white/15 hover:bg-white/15'
            }`}
          >
            <Gift className="w-4 h-4" />
            <span>
              {hasDailyReward
                ? `आज का दैनिक इनाम लें (${formatMultiplier(streak.multiplier)} गुणक सहित)`
                : 'दैनिक इनाम कैलेंडर देखें'}
            </span>
          </button>
        </section>

        {/* Stats Summary */}
        <section
          className="rounded-2xl border p-4"
          style={{ backgroundColor: theme.surfaceBg, borderColor: theme.surfaceBorder }}
        >
          <h2 className="text-sm font-bold text-amber-200 mb-3">खेल के आँकड़े</h2>
          <div className="grid grid-cols-3 gap-2.5 text-center tabular-nums">
            <div className="p-3 rounded-xl bg-black/25 border border-white/10">
              <div className="text-xl font-bold text-amber-100">{profile.totalGames}</div>
              <div className="text-xs text-amber-200/75 mt-0.5">कुल खेल</div>
            </div>
            <div className="p-3 rounded-xl bg-black/25 border border-white/10">
              <div className="text-xl font-bold text-emerald-300">{profile.totalWins}</div>
              <div className="text-xs text-amber-200/75 mt-0.5">कुल जीत</div>
            </div>
            <div className="p-3 rounded-xl bg-black/25 border border-white/10">
              <div className="text-xl font-bold text-amber-300">{winPct}%</div>
              <div className="text-xs text-amber-200/75 mt-0.5">जीत प्रतिशत</div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2.5 mt-2.5 text-center tabular-nums">
            <div className="p-2.5 rounded-xl bg-black/20 border border-white/10">
              <span className="text-sm font-bold text-amber-100">{profile.totalCaptures}</span>
              <span className="text-xs text-amber-200/75 ml-1.5">गोटियाँ काटीं</span>
            </div>
            <div className="p-2.5 rounded-xl bg-black/20 border border-white/10">
              <span className="text-sm font-bold text-amber-100">{profile.totalSixes}</span>
              <span className="text-xs text-amber-200/75 ml-1.5">कुल छक्के</span>
            </div>
          </div>
        </section>

        {/* Achievements List */}
        <section
          className="rounded-2xl border p-4 space-y-3"
          style={{ backgroundColor: theme.surfaceBg, borderColor: theme.surfaceBorder }}
        >
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-400" />
            <h2 className="text-sm font-bold text-amber-200">उपलब्धियाँ और इनाम</h2>
          </div>

          {achievements.map((ach) => {
            const pct = Math.round((ach.current / ach.target) * 100);
            return (
              <div
                key={ach.id}
                className="p-3 rounded-xl bg-black/25 border border-white/10 space-y-2"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold text-amber-50">{ach.titleHi}</div>
                    <div className="text-xs text-amber-200/75 mt-0.5">{ach.descriptionHi}</div>
                  </div>
                  {ach.claimed ? (
                    <span className="text-xs font-semibold text-emerald-300 whitespace-nowrap shrink-0 flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" /> प्राप्त
                    </span>
                  ) : ach.unlocked ? (
                    <button
                      type="button"
                      onClick={() => onClaimAchievement(ach.id)}
                      className="min-h-[36px] px-3 rounded-lg font-bold text-xs text-[#1C0D00] bg-gradient-to-b from-amber-300 to-amber-500 hover:brightness-105 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      +{ach.rewardCoins} लें
                    </button>
                  ) : (
                    <span className="text-xs text-amber-300/80 whitespace-nowrap shrink-0 tabular-nums">
                      +{ach.rewardCoins} सिक्के
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        ach.unlocked ? 'bg-emerald-400' : 'bg-amber-400'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="text-[11px] text-amber-200/75 tabular-nums">
                    {ach.current}/{ach.target}
                  </span>
                </div>
              </div>
            );
          })}
        </section>
      </div>
    </div>
  );
};
