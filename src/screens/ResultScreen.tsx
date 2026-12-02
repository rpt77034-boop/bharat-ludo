import React from 'react';
import { Award, Coins, Flame, Home, RotateCcw, Sparkles, Trophy } from 'lucide-react';
import { AvatarBadge } from '../components/AvatarBadge';
import { FestivalTheme } from '../data/themes';
import { computeRankings } from '../engine/ludoRules';
import { formatMultiplier } from '../services/storage';
import { MatchRewardSummary, MatchState } from '../types/ludo';

interface ResultScreenProps {
  finalState: MatchState;
  rewards: MatchRewardSummary | null;
  theme: FestivalTheme;
  onPlayAgain: () => void;
  onHome: () => void;
}

const RANK_LABELS_HI = ['प्रथम स्थान', 'द्वितीय स्थान', 'तृतीय स्थान', 'चतुर्थ स्थान'];

export const ResultScreen: React.FC<ResultScreenProps> = ({
  finalState,
  rewards,
  theme,
  onPlayAgain,
  onHome,
}) => {
  const rankings = computeRankings(finalState);
  const winner = rankings[0];
  const winnerColor = winner?.player.color ?? 'red';
  const zc = theme.zoneColors[winnerColor];

  return (
    <div
      className="w-full min-h-screen flex flex-col items-center justify-center px-4 py-6"
      style={{ background: theme.shellBg }}
    >
      <div
        className="w-full max-w-md rounded-3xl border p-5 sm:p-6 shadow-2xl"
        style={{ backgroundColor: theme.surfaceBg, borderColor: theme.surfaceBorder }}
      >
        {/* Winner Crown Header */}
        <div className="flex flex-col items-center text-center">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-300 via-amber-500 to-orange-600 flex items-center justify-center text-[#1C0D00] shadow-[0_8px_24px_rgba(245,158,11,0.45)] mb-3">
            <Trophy className="w-9 h-9" />
          </div>

          <h1 className="font-display text-3xl sm:text-4xl text-amber-200 leading-tight">
            {rewards?.humanWon ? 'आप जीत गए!' : 'खेल समाप्त!'}
          </h1>
          <p className="text-sm text-amber-100/80 mt-1">
            {winner?.player.name} ने सभी 4 गोटियाँ घर पहुँचाकर जीत हासिल की!
          </p>

          {winner && (
            <div className="mt-4 flex flex-col items-center">
              <AvatarBadge
                avatarId={winner.player.avatarId}
                size="xl"
                ringColor={zc.main}
                active
              />
              <span className="mt-2 text-base font-bold text-amber-50">
                {winner.player.name}
              </span>
            </div>
          )}
        </div>

        {/* Reward Summary Strip */}
        {rewards && (
          <div className="mt-5 p-3.5 rounded-2xl bg-black/30 border border-amber-400/25">
            <div className="flex items-center justify-around text-center">
              <div>
                <div className="flex items-center justify-center gap-1.5 font-bold text-lg text-amber-300 tabular-nums">
                  <Coins className="w-5 h-5" />
                  <span>+{rewards.coinsEarned}</span>
                </div>
                <div className="text-xs text-amber-100/75 mt-0.5">सिक्के मिले</div>
              </div>
              <div className="w-px h-9 bg-white/15" />
              <div>
                <div className="flex items-center justify-center gap-1.5 font-bold text-lg text-emerald-300 tabular-nums">
                  <Sparkles className="w-5 h-5" />
                  <span>+{rewards.xpEarned} XP</span>
                </div>
                <div className="text-xs text-amber-100/75 mt-0.5">
                  {rewards.leveledUp ? `नया लेवल ${rewards.newLevel}!` : 'अनुभव अंक'}
                </div>
              </div>
            </div>

            {rewards.streakMultiplier > 1 ? (
              <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-center gap-1.5 text-xs text-orange-200 tabular-nums">
                <Flame className="w-4 h-4 text-orange-400 shrink-0" />
                <span>
                  स्ट्रीक गुणक ({rewards.streakDays} दिन · {formatMultiplier(rewards.streakMultiplier)}): +{rewards.streakBonusCoins} सिक्के · +{rewards.streakBonusXp} XP बोनस
                </span>
              </div>
            ) : (
              <div className="mt-3 pt-2.5 border-t border-white/10 text-center text-[11px] text-amber-200/70">
                लगातार {rewards.streakDays} दिन · कल खेलकर 1.15× गुणक बोनस अनलॉक करें
              </div>
            )}

            {rewards.newlyUnlockedAchievements.length > 0 && (
              <div className="mt-2.5 pt-2.5 border-t border-white/10 flex items-center justify-center gap-2 text-xs text-amber-200">
                <Award className="w-4 h-4 text-amber-400 shrink-0" />
                <span>नई उपलब्धि: {rewards.newlyUnlockedAchievements.join(', ')}</span>
              </div>
            )}
          </div>
        )}

        {/* Full Standings Table */}
        <div className="mt-5 space-y-2">
          <h2 className="text-xs font-bold text-amber-200/80 mb-2">अंतिम परिणाम</h2>
          {rankings.map((entry) => {
            const c = theme.zoneColors[entry.player.color];
            return (
              <div
                key={entry.player.color}
                className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-black/25 border border-white/10"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-6 text-center font-bold text-sm text-amber-300 tabular-nums">
                    #{entry.rank}
                  </span>
                  <AvatarBadge avatarId={entry.player.avatarId} size="xs" ringColor={c.main} />
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-amber-50 truncate">
                      {entry.player.name}
                    </div>
                    <div className="text-[11px] text-amber-200/70">
                      {RANK_LABELS_HI[entry.rank - 1] ?? `स्थान ${entry.rank}`}
                    </div>
                  </div>
                </div>
                <div className="text-right text-xs text-amber-100/85 tabular-nums shrink-0">
                  <div>घर: {entry.tokensFinished}/4</div>
                  <div className="text-[11px] text-amber-200/65">
                    काटी: {entry.captures} · छक्के: {entry.sixes}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Action Buttons */}
        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onHome}
            className="min-h-[48px] rounded-xl font-bold text-sm text-amber-100 bg-white/10 border border-white/15 hover:bg-white/15 flex items-center justify-center gap-2 cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>मुख्य मेनू</span>
          </button>

          <button
            type="button"
            onClick={onPlayAgain}
            className="min-h-[48px] rounded-xl font-bold text-sm text-[#1C0D00] bg-gradient-to-b from-amber-300 via-amber-400 to-amber-500 hover:brightness-105 flex items-center justify-center gap-2 shadow-lg cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>दोबारा खेलें</span>
          </button>
        </div>
      </div>
    </div>
  );
};
