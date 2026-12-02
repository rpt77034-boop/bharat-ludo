import React, { useMemo, useState } from 'react';
import { ArrowLeft, Bot, Play, RefreshCw, User } from 'lucide-react';
import { AvatarBadge } from '../components/AvatarBadge';
import { AVATARS, DEFAULT_BOT_PROFILES, DEFAULT_LOCAL_PLAYERS } from '../data/avatars';
import { FestivalTheme } from '../data/themes';
import { CLOCKWISE_COLORS, getColorsForPlayerCount } from '../engine/boardGeometry';
import { AIDifficulty, GameMode, PlayerColor, PlayerConfig, PlayerProfile } from '../types/ludo';

interface PlayerSetupScreenProps {
  mode: GameMode;
  profile: PlayerProfile;
  theme: FestivalTheme;
  onBack: () => void;
  onStartMatch: (players: PlayerConfig[], difficulty: AIDifficulty) => void;
}

const DIFFICULTY_OPTIONS: Array<{ id: AIDifficulty; labelHi: string; descHi: string }> = [
  { id: 'easy', labelHi: 'आसान', descHi: 'आरामदायक खेल' },
  { id: 'medium', labelHi: 'सामान्य', descHi: 'संतुलित चुनौती' },
  { id: 'smart', labelHi: 'चतुर', descHi: 'तेज़ रणनीति' },
];

export const PlayerSetupScreen: React.FC<PlayerSetupScreenProps> = ({
  mode,
  profile,
  theme,
  onBack,
  onStartMatch,
}) => {
  const [playerCount, setPlayerCount] = useState<2 | 3 | 4>(mode === 'computer' ? 2 : 4);
  const [difficulty, setDifficulty] = useState<AIDifficulty>('medium');

  const [namesByColor, setNamesByColor] = useState<Record<PlayerColor, string>>({
    red: profile.name || 'खिलाड़ी 1',
    green: mode === 'computer' ? DEFAULT_BOT_PROFILES[0].name : DEFAULT_LOCAL_PLAYERS[1].name,
    yellow: mode === 'computer' ? DEFAULT_BOT_PROFILES[1].name : DEFAULT_LOCAL_PLAYERS[2].name,
    blue: mode === 'computer' ? DEFAULT_BOT_PROFILES[2].name : DEFAULT_LOCAL_PLAYERS[3].name,
  });

  const [avatarsByColor, setAvatarsByColor] = useState<Record<PlayerColor, string>>({
    red: profile.avatarId,
    green: mode === 'computer' ? DEFAULT_BOT_PROFILES[0].avatarId : DEFAULT_LOCAL_PLAYERS[1].avatarId,
    yellow: mode === 'computer' ? DEFAULT_BOT_PROFILES[1].avatarId : DEFAULT_LOCAL_PLAYERS[2].avatarId,
    blue: mode === 'computer' ? DEFAULT_BOT_PROFILES[2].avatarId : DEFAULT_LOCAL_PLAYERS[3].avatarId,
  });

  // In local mode, players can also mix in bots for any slot except Player 1 (red)
  const [botFlagsByColor, setBotFlagsByColor] = useState<Record<PlayerColor, boolean>>({
    red: false,
    green: mode === 'computer',
    yellow: mode === 'computer',
    blue: mode === 'computer',
  });

  const activeColors = useMemo(() => getColorsForPlayerCount(playerCount), [playerCount]);

  const cycleAvatar = (color: PlayerColor) => {
    setAvatarsByColor((prev) => {
      const idx = AVATARS.findIndex((a) => a.id === prev[color]);
      const next = AVATARS[(idx + 1) % AVATARS.length];
      return { ...prev, [color]: next.id };
    });
  };

  const toggleSlotBot = (color: PlayerColor) => {
    if (color === 'red' || mode === 'computer') return;
    setBotFlagsByColor((prev) => ({ ...prev, [color]: !prev[color] }));
  };

  const handleStart = () => {
    const players: PlayerConfig[] = CLOCKWISE_COLORS.map((color) => {
      const isActive = activeColors.includes(color);
      const isBot = color === 'red' ? false : mode === 'computer' ? true : botFlagsByColor[color];
      const fallbackName =
        color === 'red'
          ? profile.name || 'खिलाड़ी 1'
          : isBot
          ? `${theme.zoneColors[color].nameHi} बॉट`
          : `${theme.zoneColors[color].nameHi} खिलाड़ी`;
      const trimmed = namesByColor[color].trim();

      return {
        color,
        name: trimmed.length > 0 ? trimmed.slice(0, 18) : fallbackName,
        avatarId: avatarsByColor[color],
        isBot,
        difficulty,
        active: isActive,
      };
    });

    onStartMatch(players, difficulty);
  };

  return (
    <div className="w-full min-h-screen flex flex-col items-center px-4 py-5" style={{ background: theme.shellBg }}>
      <div className="w-full max-w-lg flex flex-col flex-1">
        {/* Header */}
        <header className="flex items-center gap-3 mb-5">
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
              {mode === 'computer' ? 'कंप्यूटर के साथ खेलें' : 'दोस्तों के साथ खेलें'}
            </h1>
            <p className="text-xs text-amber-100/70">खिलाड़ियों की संख्या और नाम चुनें</p>
          </div>
        </header>

        {/* Player Count Selector */}
        <section
          className="rounded-2xl border p-4 mb-4"
          style={{ backgroundColor: theme.surfaceBg, borderColor: theme.surfaceBorder }}
        >
          <h2 className="text-sm font-bold text-amber-200 mb-3">खिलाड़ियों की संख्या</h2>
          <div className="grid grid-cols-3 gap-2">
            {([2, 3, 4] as const).map((cnt) => {
              const selected = playerCount === cnt;
              return (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => setPlayerCount(cnt)}
                  className={`min-h-[46px] rounded-xl font-bold text-sm transition-all cursor-pointer border ${
                    selected
                      ? 'bg-gradient-to-b from-amber-300 to-amber-500 text-[#1C0D00] border-amber-200 shadow-md'
                      : 'bg-white/5 text-amber-100 border-white/15 hover:bg-white/10'
                  }`}
                >
                  {cnt} खिलाड़ी
                </button>
              );
            })}
          </div>
        </section>

        {/* Difficulty Selector (Computer Mode) */}
        {mode === 'computer' && (
          <section
            className="rounded-2xl border p-4 mb-4"
            style={{ backgroundColor: theme.surfaceBg, borderColor: theme.surfaceBorder }}
          >
            <h2 className="text-sm font-bold text-amber-200 mb-3">कंप्यूटर की कठिनाई</h2>
            <div className="grid grid-cols-3 gap-2">
              {DIFFICULTY_OPTIONS.map((opt) => {
                const selected = difficulty === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setDifficulty(opt.id)}
                    className={`min-h-[54px] px-2 py-2 rounded-xl transition-all cursor-pointer border flex flex-col items-center justify-center ${
                      selected
                        ? 'bg-gradient-to-b from-amber-300 to-amber-500 text-[#1C0D00] border-amber-200 shadow-md'
                        : 'bg-white/5 text-amber-100 border-white/15 hover:bg-white/10'
                    }`}
                  >
                    <span className="text-sm font-bold">{opt.labelHi}</span>
                    <span className={`text-[11px] ${selected ? 'text-[#1C0D00]/80' : 'text-amber-200/70'}`}>
                      {opt.descHi}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Active Player Slots */}
        <section
          className="rounded-2xl border p-4 mb-5 space-y-3"
          style={{ backgroundColor: theme.surfaceBg, borderColor: theme.surfaceBorder }}
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-amber-200">खिलाड़ी सूची</h2>
            <span className="text-xs text-amber-200/70">अवतार बदलने के लिए टैप करें</span>
          </div>

          {activeColors.map((color, idx) => {
            const zc = theme.zoneColors[color];
            const isBot = color === 'red' ? false : mode === 'computer' ? true : botFlagsByColor[color];

            return (
              <div
                key={color}
                className="flex items-center gap-3 p-2.5 rounded-xl bg-black/25 border border-white/10"
              >
                <button
                  type="button"
                  onClick={() => cycleAvatar(color)}
                  aria-label={`${zc.nameHi} अवतार बदलें`}
                  className="relative group cursor-pointer shrink-0"
                >
                  <AvatarBadge avatarId={avatarsByColor[color]} size="md" ringColor={zc.main} />
                  <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-[#1C1034] border border-amber-300/60 flex items-center justify-center text-amber-200">
                    <RefreshCw className="w-3 h-3" />
                  </span>
                </button>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: zc.main }}
                    />
                    <span className="text-xs text-amber-200/80">
                      {idx === 0 ? 'आप (पहला खिलाड़ी)' : `${zc.nameHi} घर`}
                    </span>
                  </div>
                  <input
                    type="text"
                    maxLength={18}
                    value={namesByColor[color]}
                    onChange={(e) =>
                      setNamesByColor((prev) => ({ ...prev, [color]: e.target.value }))
                    }
                    placeholder="खिलाड़ी का नाम"
                    className="w-full h-9 px-2.5 rounded-lg bg-white/10 border border-white/15 text-sm text-white placeholder:text-amber-100/40 focus:outline-none focus:border-amber-400"
                  />
                </div>

                {mode === 'local' && color !== 'red' ? (
                  <button
                    type="button"
                    onClick={() => toggleSlotBot(color)}
                    className="min-h-[40px] px-2.5 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 text-xs font-medium text-amber-100 flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    {isBot ? <Bot className="w-4 h-4 text-orange-300" /> : <User className="w-4 h-4 text-emerald-300" />}
                    <span>{isBot ? 'कंप्यूटर' : 'मनुष्य'}</span>
                  </button>
                ) : (
                  <div className="px-2.5 py-1.5 text-xs text-amber-200/80 flex items-center gap-1 shrink-0">
                    {isBot ? <Bot className="w-4 h-4 text-orange-300" /> : <User className="w-4 h-4 text-emerald-300" />}
                    <span>{isBot ? 'बॉट' : 'आप'}</span>
                  </div>
                )}
              </div>
            );
          })}
        </section>

        {/* Start Game Primary CTA */}
        <div className="mt-auto pb-2">
          <button
            type="button"
            onClick={handleStart}
            className="w-full min-h-[56px] rounded-2xl font-bold text-lg text-[#1C0D00] bg-gradient-to-b from-[#FFE082] via-[#F5B041] to-[#D97706] shadow-[0_10px_28px_rgba(245,158,11,0.38)] hover:brightness-105 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Play className="w-5 h-5 fill-current" />
            <span>खेल शुरू करें</span>
          </button>
        </div>
      </div>
    </div>
  );
};
