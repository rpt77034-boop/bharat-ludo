import React from 'react';
import { Check, Coins, Flame, Gift, X } from 'lucide-react';
import {
  DAILY_REWARD_SCHEDULE,
  canClaimDailyReward,
  formatMultiplier,
  getStreakStatus,
  previewDailyReward,
} from '../services/storage';
import { PlayerProfile } from '../types/ludo';

interface DailyRewardModalProps {
  profile: PlayerProfile;
  onClaim: () => void;
  onClose: () => void;
}

export const DailyRewardModal: React.FC<DailyRewardModalProps> = ({
  profile,
  onClaim,
  onClose,
}) => {
  const claimable = canClaimDailyReward(profile);
  const streak = getStreakStatus(profile);
  const preview = previewDailyReward(profile);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75"
      role="dialog"
      aria-modal="true"
      aria-label="दैनिक इनाम और स्ट्रीक गुणक"
    >
      <div className="w-full max-w-md max-h-[90vh] flex flex-col rounded-2xl bg-[#1D1036] border border-amber-400/40 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-amber-400/20 shrink-0">
          <div className="flex items-center gap-2.5">
            <Gift className="w-5 h-5 text-amber-400 shrink-0" />
            <h2 className="font-display text-2xl text-amber-200">दैनिक लॉगिन इनाम</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="बंद करें"
            className="w-10 h-10 rounded-xl flex items-center justify-center text-amber-100/80 hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          {/* Active Streak & Multiplier Summary */}
          <div className="p-3.5 rounded-xl bg-black/30 border border-amber-400/30">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-orange-500/20 border border-orange-400/40 flex items-center justify-center text-orange-300 shrink-0">
                  <Flame className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-amber-50 tabular-nums">
                    {streak.currentStreak} दिन की लगातार स्ट्रीक
                  </div>
                  <div className="text-xs text-amber-200/75">
                    {streak.tierLabelHi} · सर्वश्रेष्ठ: {streak.bestStreak} दिन
                  </div>
                </div>
              </div>
              <div className="text-right tabular-nums shrink-0">
                <div className="text-xl font-extrabold text-amber-300">
                  {formatMultiplier(streak.multiplier)}
                </div>
                <div className="text-[11px] text-emerald-300">इनाम गुणक</div>
              </div>
            </div>

            {streak.nextTier ? (
              <div className="mt-3">
                <div className="flex items-center justify-between text-[11px] text-amber-200/80 mb-1 tabular-nums">
                  <span>
                    अगला स्तर: {formatMultiplier(streak.nextTier.multiplier)} ({streak.nextTier.minDays} दिन)
                  </span>
                  <span>{streak.daysToNextTier} दिन शेष</span>
                </div>
                <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-orange-400 to-amber-300"
                    style={{ width: `${streak.progressToNextPercent}%` }}
                  />
                </div>
              </div>
            ) : (
              <p className="mt-2.5 text-xs text-emerald-300">
                अधिकतम 2× गुणक सक्रिय है — हर खेल और दैनिक इनाम पर दोगुने सिक्के और XP!
              </p>
            )}
          </div>

          <p className="text-xs text-amber-100/80 leading-relaxed">
            लगातार प्रतिदिन खेलने पर आपका गुणक बढ़ता है और यह दैनिक इनाम व हर मैच के सिक्कों व XP दोनों पर लागू होता है।
          </p>

          {/* 7-Day Reward Calendar with Applied Multiplier */}
          <div className="grid grid-cols-4 gap-2.5">
            {DAILY_REWARD_SCHEDULE.map((baseCoins, idx) => {
              const day = idx + 1;
              const isPast = claimable ? day < preview.dayNumber : day <= preview.dayNumber;
              const isToday = day === preview.dayNumber;
              const isDaySeven = day === 7;
              const multipliedCoins = Math.round(baseCoins * streak.multiplier);

              return (
                <div
                  key={day}
                  className={`rounded-xl p-2.5 flex flex-col items-center justify-center text-center border transition-colors ${
                    isDaySeven ? 'col-span-2' : ''
                  } ${
                    isToday && claimable
                      ? 'bg-amber-500/20 border-amber-400 text-amber-100'
                      : isPast
                      ? 'bg-emerald-900/35 border-emerald-500/40 text-emerald-200'
                      : 'bg-white/5 border-white/10 text-amber-100/75'
                  }`}
                >
                  <span className="text-xs opacity-85">दिन {day}</span>
                  <div className="flex items-center gap-1 mt-1 font-bold tabular-nums text-sm">
                    {isPast ? (
                      <Check className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Coins className="w-4 h-4 text-amber-400" />
                    )}
                    <span>+{multipliedCoins}</span>
                  </div>
                  {streak.multiplier > 1 && !isPast && (
                    <span className="text-[10px] text-amber-300/80 tabular-nums mt-0.5">
                      {baseCoins} × {formatMultiplier(streak.multiplier)}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Claim Button */}
          {claimable ? (
            <button
              type="button"
              onClick={onClaim}
              className="w-full min-h-[50px] px-4 py-2.5 rounded-xl font-bold text-sm sm:text-base text-[#1A0D00] bg-gradient-to-b from-amber-300 via-amber-400 to-amber-500 hover:brightness-105 active:scale-[0.98] transition-all shadow-lg cursor-pointer tabular-nums"
            >
              {preview.bonusCoins > 0
                ? `आज का इनाम लें (+${preview.totalCoins} सिक्के · +${preview.bonusCoins} बोनस)`
                : `आज का इनाम लें (+${preview.totalCoins} सिक्के)`}
            </button>
          ) : (
            <div className="text-center py-3 rounded-xl bg-emerald-950/60 border border-emerald-500/30 text-emerald-200 text-sm font-medium">
              आज का इनाम मिल चुका है। कल खेलकर अपनी {streak.currentStreak + 1} दिन की स्ट्रीक बढ़ाएँ!
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
