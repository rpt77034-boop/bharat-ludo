import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Home,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  MessageSquare,
  MessageSquareOff,
} from 'lucide-react';
import { AvatarBadge } from '../components/AvatarBadge';
import { Dice3D } from '../components/Dice3D';
import { BoardBurstEffect, LudoBoard } from '../components/LudoBoard';
import { RulesModal } from '../components/RulesModal';
import { FestivalTheme } from '../data/themes';
import { chooseBestTokenMove } from '../engine/ai';
import { getTokenBoardPoint } from '../engine/boardGeometry';
import {
  advanceTurn,
  applyDiceRoll,
  createInitialMatchState,
  executeTokenMove,
  getCurrentPlayer,
  getCurrentPlayerColor,
  getStepAnimationSequence,
  rollFairDice,
} from '../engine/ludoRules';
import { audioService } from '../services/audio';
import {
  GameMode,
  GameSettings,
  MatchState,
  PlayerColor,
  PlayerConfig,
} from '../types/ludo';

interface GameplayScreenProps {
  mode: GameMode;
  initialPlayers: PlayerConfig[];
  theme: FestivalTheme;
  settings: GameSettings;
  onUpdateSettings: (next: GameSettings) => void;
  onMatchFinish: (finalState: MatchState) => void;
  onExitHome: () => void;
}

interface ToastBanner {
  id: number;
  text: string;
  tone: 'gold' | 'green' | 'red';
}

export const GameplayScreen: React.FC<GameplayScreenProps> = ({
  mode,
  initialPlayers,
  theme,
  settings,
  onUpdateSettings,
  onMatchFinish,
  onExitHome,
}) => {
  const [match, setMatch] = useState<MatchState>(() =>
    createInitialMatchState(mode, initialPlayers)
  );
  const [isPaused, setIsPaused] = useState(false);
  const [showRules, setShowRules] = useState(false);
  const [animatingTokenId, setAnimatingTokenId] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastBanner | null>(null);
  const [burst, setBurst] = useState<BoardBurstEffect | null>(null);

  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const isPausedRef = useRef(isPaused);
  isPausedRef.current = isPaused;

  const matchRef = useRef(match);
  matchRef.current = match;

  // Session generation counter cancels stale timers cleanly on restart/unmount
  const sessionRef = useRef(1);
  const timersRef = useRef<number[]>([]);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const currentSession = sessionRef.current;
    const id = window.setTimeout(() => {
      if (sessionRef.current !== currentSession) return;
      fn();
    }, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      sessionRef.current += 1;
      clearTimers();
    };
  }, [clearTimers]);

  const showBanner = useCallback((text: string, tone: ToastBanner['tone'] = 'gold') => {
    setToast({ id: Date.now() + Math.random(), text, tone });
  }, []);

  const triggerBurst = useCallback((x: number, y: number, color: string) => {
    setBurst({ id: Date.now() + Math.random(), x, y, color });
  }, []);

  // Announce initial player turn
  useEffect(() => {
    schedule(() => {
      audioService.speakHindi('आपकी बारी है।', settingsRef.current);
    }, 320);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const executeAnimatedMove = useCallback(
    (tokenId: string) => {
      const currentMatch = matchRef.current;
      if (currentMatch.phase !== 'SELECTING_TOKEN') return;
      if (!currentMatch.movableTokenIds.includes(tokenId)) return;

      const token = currentMatch.tokens.find((t) => t.id === tokenId);
      if (!token) return;

      const stepSeq = getStepAnimationSequence(token.steps, currentMatch.diceValue);
      const stepDelay = settingsRef.current.fastAnimation ? 85 : 135;

      // Enter animating phase
      setMatch((prev) => ({
        ...prev,
        phase: 'ANIMATING',
        movableTokenIds: [],
      }));
      setAnimatingTokenId(tokenId);

      // Animate token hopping step-by-step
      stepSeq.forEach((stepVal, idx) => {
        schedule(() => {
          audioService.playStepHop(settingsRef.current, idx);
          setMatch((prev) => ({
            ...prev,
            tokens: prev.tokens.map((t) =>
              t.id === tokenId ? { ...t, steps: stepVal } : t
            ),
          }));
        }, idx * stepDelay);
      });

      // Commit final rules outcome right after last hop
      schedule(() => {
        setAnimatingTokenId(null);
        const { nextState, outcome } = executeTokenMove(currentMatch, tokenId);
        setMatch(nextState);

        const destPoint = getTokenBoardPoint(
          outcome.moverColor,
          token.index,
          outcome.toSteps
        );
        const moverColorHex = theme.zoneColors[outcome.moverColor].main;

        if (outcome.wonGame) {
          triggerBurst(destPoint.x, destPoint.y, '#FDE047');
          audioService.playVictory(settingsRef.current);
          const winner = nextState.players.find((p) => p.color === outcome.moverColor);
          const winText =
            winner && !winner.isBot ? 'आप विजेता हैं!' : `${winner?.name ?? ''} विजेता!`;
          showBanner(winText, 'gold');
          audioService.speakHindi(
            winner && !winner.isBot ? 'आप विजेता हैं!' : `${winner?.name ?? ''} जीत गए!`,
            settingsRef.current
          );
          schedule(() => {
            onMatchFinish(nextState);
          }, 1500);
          return;
        }

        if (outcome.capturedTokenIds.length > 0) {
          triggerBurst(destPoint.x, destPoint.y, moverColorHex);
          audioService.playCapture(settingsRef.current);
          showBanner('आपने गोटी काट दी! अतिरिक्त बारी!', 'red');
          audioService.speakHindi('आपने गोटी काट दी!', settingsRef.current);
        } else if (outcome.reachedHome) {
          triggerBurst(destPoint.x, destPoint.y, '#FDE047');
          audioService.playHomeReached(settingsRef.current);
          showBanner('शानदार चाल! गोटी घर पहुँची!', 'green');
          audioService.speakHindi('शानदार चाल!', settingsRef.current);
        } else if (outcome.fromSteps === -1 && outcome.toSteps === 0) {
          showBanner('शानदार चाल! गोटी बाहर निकली!', 'gold');
          audioService.speakHindi('शानदार चाल!', settingsRef.current);
        } else if (!outcome.extraTurn) {
          const nextPlayer = getCurrentPlayer(nextState);
          if (!nextPlayer.isBot) {
            schedule(() => {
              audioService.speakHindi('आपकी बारी है।', settingsRef.current);
            }, 220);
          }
        }
      }, stepSeq.length * stepDelay + 60);
    },
    [onMatchFinish, schedule, showBanner, theme.zoneColors, triggerBurst]
  );

  const handleRollDice = useCallback(() => {
    const current = matchRef.current;
    if (isPausedRef.current) return;
    if (current.phase !== 'WAITING_FOR_ROLL') return;

    const rolled = rollFairDice();
    audioService.playDiceRoll(settingsRef.current);

    setMatch((prev) => ({
      ...prev,
      phase: 'ROLLING',
    }));

    const rollDuration = settingsRef.current.fastAnimation ? 340 : 500;

    schedule(() => {
      const latest = matchRef.current;
      if (latest.phase !== 'ROLLING') return;

      const { nextState, forfeitedThreeSixes, hasMoves } = applyDiceRoll(latest, rolled);
      setMatch(nextState);

      if (forfeitedThreeSixes) {
        showBanner('लगातार तीन छक्के! बारी समाप्त।', 'red');
        const nextPlayer = getCurrentPlayer(nextState);
        if (!nextPlayer.isBot) {
          schedule(() => audioService.speakHindi('आपकी बारी है।', settingsRef.current), 450);
        }
        return;
      }

      if (rolled === 6) {
        audioService.playSixFanfare(settingsRef.current);
        showBanner('छक्का! शानदार!', 'gold');
        audioService.speakHindi('छक्का!', settingsRef.current);
      }

      if (!hasMoves) {
        showBanner('कोई वैध चाल नहीं', 'red');
        schedule(() => {
          setMatch((prev) => {
            if (prev.phase !== 'SELECTING_TOKEN' || prev.movableTokenIds.length > 0) {
              return prev;
            }
            const advanced = advanceTurn(prev);
            const nextPlayer = getCurrentPlayer(advanced);
            if (!nextPlayer.isBot) {
              schedule(
                () => audioService.speakHindi('आपकी बारी है।', settingsRef.current),
                200
              );
            }
            return advanced;
          });
        }, 820);
        return;
      }

      // Optional auto-move for human player when only 1 legal choice exists
      const activePlayer = getCurrentPlayer(nextState);
      if (
        !activePlayer.isBot &&
        settingsRef.current.autoMoveSingle &&
        nextState.movableTokenIds.length === 1
      ) {
        schedule(() => {
          executeAnimatedMove(nextState.movableTokenIds[0]);
        }, 280);
      }
    }, rollDuration);
  }, [executeAnimatedMove, schedule, showBanner]);

  // Computer Bot Turn Automation (respects pause state cleanly!)
  useEffect(() => {
    if (isPaused || match.phase === 'GAME_OVER') return;
    const activePlayer = getCurrentPlayer(match);
    if (!activePlayer.isBot) return;

    if (match.phase === 'WAITING_FOR_ROLL') {
      const delay = settings.fastAnimation ? 420 : 680;
      const id = schedule(() => {
        if (!isPausedRef.current && matchRef.current.phase === 'WAITING_FOR_ROLL') {
          handleRollDice();
        }
      }, delay);
      return () => window.clearTimeout(id);
    }

    if (match.phase === 'SELECTING_TOKEN' && match.movableTokenIds.length > 0) {
      const delay = settings.fastAnimation ? 360 : 580;
      const id = schedule(() => {
        if (
          !isPausedRef.current &&
          matchRef.current.phase === 'SELECTING_TOKEN' &&
          matchRef.current.movableTokenIds.length > 0
        ) {
          const chosen = chooseBestTokenMove(matchRef.current, activePlayer.difficulty);
          executeAnimatedMove(chosen);
        }
      }, delay);
      return () => window.clearTimeout(id);
    }
  }, [
    match.phase,
    match.currentTurnIndex,
    match.turnCount,
    match.movableTokenIds,
    isPaused,
    settings.fastAnimation,
    schedule,
    handleRollDice,
    executeAnimatedMove,
  ]);

  // Keyboard Controls: Space/Enter rolls dice or moves single choice; Escape toggles Pause
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showRules) {
          setShowRules(false);
        } else {
          setIsPaused((p) => !p);
        }
        return;
      }
      if (isPaused || showRules) return;
      if (e.key === ' ' || e.key === 'Enter') {
        const current = matchRef.current;
        const player = getCurrentPlayer(current);
        if (player.isBot) return;

        if (current.phase === 'WAITING_FOR_ROLL') {
          e.preventDefault();
          handleRollDice();
        } else if (
          current.phase === 'SELECTING_TOKEN' &&
          current.movableTokenIds.length === 1
        ) {
          e.preventDefault();
          executeAnimatedMove(current.movableTokenIds[0]);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [executeAnimatedMove, handleRollDice, isPaused, showRules]);

  const handleRestartMatch = () => {
    sessionRef.current += 1;
    clearTimers();
    setAnimatingTokenId(null);
    setBurst(null);
    setToast(null);
    setIsPaused(false);
    setMatch(createInitialMatchState(mode, initialPlayers));
    schedule(() => {
      audioService.speakHindi('आपकी बारी है।', settingsRef.current);
    }, 300);
  };

  const activeColor = getCurrentPlayerColor(match);
  const currentPlayer = getCurrentPlayer(match);
  const isHumanTurn = !currentPlayer.isBot;
  const canHumanRoll = isHumanTurn && match.phase === 'WAITING_FOR_ROLL' && !isPaused;
  const canHumanPickToken = isHumanTurn && match.phase === 'SELECTING_TOKEN' && !isPaused;

  const playersByColor = useMemo(() => {
    const map: Partial<Record<PlayerColor, PlayerConfig>> = {};
    for (const p of match.players) {
      if (p.active) map[p.color] = p;
    }
    return map;
  }, [match.players]);

  const renderPlayerCard = (color: PlayerColor, align: 'left' | 'right') => {
    const player = playersByColor[color];
    const zc = theme.zoneColors[color];
    if (!player) {
      return <div className="h-[58px] rounded-xl border border-white/5 bg-black/15 opacity-30" />;
    }

    const isTurn = activeColor === color && match.phase !== 'GAME_OVER';
    const finished = match.tokens.filter((t) => t.color === color && t.steps === 56).length;

    return (
      <div
        className={`h-[58px] px-2.5 rounded-xl border flex items-center gap-2 transition-all duration-200 ${
          align === 'right' ? 'flex-row-reverse text-right' : 'flex-row text-left'
        }`}
        style={{
          backgroundColor: isTurn ? `${zc.main}36` : theme.surfaceBg,
          borderColor: isTurn ? zc.main : theme.surfaceBorder,
          boxShadow: isTurn ? `0 0 18px ${zc.main}55` : 'none',
        }}
      >
        <AvatarBadge
          avatarId={player.avatarId}
          size="sm"
          ringColor={zc.main}
          active={isTurn}
        />
        <div className="min-w-0 flex-1">
          <div className="text-xs sm:text-sm font-bold text-amber-50 truncate">
            {player.name}
          </div>
          <div
            className={`text-[11px] tabular-nums flex items-center gap-1.5 ${
              align === 'right' ? 'justify-end' : 'justify-start'
            }`}
          >
            <span className="text-amber-200/80">घर: {finished}/4</span>
            {isTurn && (
              <span className="font-bold" style={{ color: '#FDE047' }}>
                · बारी
              </span>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div
      className="relative w-full h-[100dvh] min-h-[560px] flex flex-col items-center justify-between overflow-hidden px-3 py-2.5 sm:py-3 pt-safe pb-safe"
      style={{ background: theme.shellBg }}
    >
      <div className="w-full max-w-[540px] h-full flex flex-col justify-between gap-2">
        {/* Top Compact HUD Bar */}
        <header className="flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                audioService.playClick(settings);
                setIsPaused(true);
              }}
              aria-label="खेल रोकें"
              className="w-11 h-11 rounded-xl border flex items-center justify-center text-amber-100 hover:bg-white/10 active:scale-95 transition-all cursor-pointer"
              style={{ backgroundColor: theme.surfaceBg, borderColor: theme.surfaceBorder }}
            >
              <Pause className="w-5 h-5" />
            </button>

            <div className="min-w-0">
              <div className="text-sm font-bold text-amber-100 truncate">
                {isHumanTurn ? 'आपकी बारी' : `${currentPlayer.name} की बारी`}
              </div>
              <div className="text-[11px] text-amber-200/75 truncate">
                {match.lastEventMessage}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() =>
                onUpdateSettings({ ...settings, soundEnabled: !settings.soundEnabled })
              }
              aria-label={settings.soundEnabled ? 'ध्वनि बंद करें' : 'ध्वनि चालू करें'}
              className="w-10 h-10 rounded-xl border flex items-center justify-center text-amber-100 hover:bg-white/10 cursor-pointer"
              style={{ backgroundColor: theme.surfaceBg, borderColor: theme.surfaceBorder }}
            >
              {settings.soundEnabled ? (
                <Volume2 className="w-4 h-4 text-amber-300" />
              ) : (
                <VolumeX className="w-4 h-4 text-amber-200/45" />
              )}
            </button>

            <button
              type="button"
              onClick={() =>
                onUpdateSettings({ ...settings, voiceEnabled: !settings.voiceEnabled })
              }
              aria-label={settings.voiceEnabled ? 'हिंदी आवाज़ बंद करें' : 'हिंदी आवाज़ चालू करें'}
              className="w-10 h-10 rounded-xl border flex items-center justify-center text-amber-100 hover:bg-white/10 cursor-pointer"
              style={{ backgroundColor: theme.surfaceBg, borderColor: theme.surfaceBorder }}
            >
              {settings.voiceEnabled ? (
                <MessageSquare className="w-4 h-4 text-emerald-300" />
              ) : (
                <MessageSquareOff className="w-4 h-4 text-amber-200/45" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setShowRules(true)}
              aria-label="नियम देखें"
              className="w-10 h-10 rounded-xl border flex items-center justify-center text-amber-100 hover:bg-white/10 cursor-pointer"
              style={{ backgroundColor: theme.surfaceBg, borderColor: theme.surfaceBorder }}
            >
              <BookOpen className="w-4 h-4 text-amber-300" />
            </button>
          </div>
        </header>

        {/* Top 2 Corner Player Cards (Green TL, Yellow TR) */}
        <div className="grid grid-cols-2 gap-2.5 shrink-0">
          {renderPlayerCard('green', 'left')}
          {renderPlayerCard('yellow', 'right')}
        </div>

        {/* Center Responsive 15x15 SVG Ludo Board */}
        <div className="relative flex-1 min-h-0 flex items-center justify-center">
          <div className="w-full max-w-[min(94vw,52dvh,480px)] mx-auto relative">
            <LudoBoard
              theme={theme}
              tokens={match.tokens}
              activeColor={activeColor}
              movableTokenIds={match.movableTokenIds}
              animatingTokenId={animatingTokenId}
              canInteract={canHumanPickToken}
              onSelectToken={executeAnimatedMove}
              burstEffect={burst}
            />

            {/* Floating Non-Blocking Hindi Celebration Toast */}
            {toast && (
              <div
                key={toast.id}
                className="pointer-events-none absolute top-3 left-1/2 z-20 animate-toast-pop"
              >
                <div
                  className={`px-4 py-1.5 rounded-xl font-bold text-sm shadow-xl border whitespace-nowrap ${
                    toast.tone === 'red'
                      ? 'bg-[#7F1D1D]/95 border-red-300/60 text-red-50'
                      : toast.tone === 'green'
                      ? 'bg-[#14532D]/95 border-emerald-300/60 text-emerald-50'
                      : 'bg-[#451A03]/95 border-amber-300/80 text-amber-100'
                  }`}
                >
                  {toast.text}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Bottom 2 Corner Player Cards (Red BL, Blue BR) */}
        <div className="grid grid-cols-2 gap-2.5 shrink-0">
          {renderPlayerCard('red', 'left')}
          {renderPlayerCard('blue', 'right')}
        </div>

        {/* Ergonomic Bottom Dice Tray & Action Bar */}
        <div
          className="shrink-0 rounded-2xl border px-4 py-2.5 flex items-center justify-between gap-3"
          style={{
            backgroundColor: theme.surfaceBg,
            borderColor: theme.zoneColors[activeColor].main,
          }}
        >
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span
                className="w-3 h-3 rounded-full shrink-0"
                style={{ backgroundColor: theme.zoneColors[activeColor].main }}
              />
              <span className="text-sm font-bold text-amber-50 truncate">
                {currentPlayer.name}
              </span>
            </div>
            <p className="text-xs text-amber-200/85 mt-0.5 truncate">
              {match.phase === 'ROLLING'
                ? 'पासा घूम रहा है...'
                : canHumanRoll
                ? 'अपनी बारी — पासा फेंकें!'
                : canHumanPickToken
                ? `पासा ${match.diceValue} आया — चमकती गोटी चुनें`
                : currentPlayer.isBot
                ? 'कंप्यूटर अपनी चाल चल रहा है...'
                : 'गोटी आगे बढ़ रही है...'}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Dice3D
              value={match.diceValue}
              rolling={match.phase === 'ROLLING'}
              canRoll={canHumanRoll}
              accentColor={theme.zoneColors[activeColor].main}
              size={50}
              onClick={handleRollDice}
            />

            <button
              type="button"
              onClick={handleRollDice}
              disabled={!canHumanRoll}
              className={`min-h-[48px] px-4 rounded-xl font-bold text-sm whitespace-nowrap transition-all ${
                canHumanRoll
                  ? 'bg-gradient-to-b from-amber-300 via-amber-400 to-amber-500 text-[#1C0D00] shadow-lg hover:brightness-105 active:scale-95 cursor-pointer'
                  : 'bg-white/10 text-amber-100/45 border border-white/10 cursor-not-allowed'
              }`}
            >
              पासा फेंकें
            </button>
          </div>
        </div>
      </div>

      {/* Pause Menu Modal */}
      {isPaused && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/75"
          role="dialog"
          aria-modal="true"
          aria-label="खेल रुका हुआ है"
        >
          <div className="w-full max-w-sm rounded-2xl bg-[#1D1036] border border-amber-400/45 shadow-2xl p-5 space-y-3">
            <h2 className="font-display text-3xl text-center text-amber-200 mb-1">
              खेल रुका हुआ है
            </h2>
            <p className="text-xs text-center text-amber-100/70 pb-2">
              {currentPlayer.name} की बारी · चाल #{match.turnCount}
            </p>

            <button
              type="button"
              onClick={() => {
                audioService.playClick(settings);
                setIsPaused(false);
              }}
              className="w-full min-h-[48px] rounded-xl font-bold text-[#1C0D00] bg-gradient-to-b from-amber-300 to-amber-500 flex items-center justify-center gap-2 hover:brightness-105 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>खेल जारी रखें</span>
            </button>

            <button
              type="button"
              onClick={handleRestartMatch}
              className="w-full min-h-[46px] rounded-xl font-semibold text-amber-100 bg-white/10 border border-white/15 hover:bg-white/15 flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>दोबारा शुरू करें</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsPaused(false);
                setShowRules(true);
              }}
              className="w-full min-h-[46px] rounded-xl font-semibold text-amber-100 bg-white/10 border border-white/15 hover:bg-white/15 flex items-center justify-center gap-2 cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              <span>खेल के नियम</span>
            </button>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({ ...settings, soundEnabled: !settings.soundEnabled })
                }
                className="min-h-[44px] rounded-xl text-xs font-semibold text-amber-100 bg-white/5 border border-white/15 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {settings.soundEnabled ? <Volume2 className="w-4 h-4 text-amber-300" /> : <VolumeX className="w-4 h-4" />}
                <span>ध्वनि: {settings.soundEnabled ? 'चालू' : 'बंद'}</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({ ...settings, voiceEnabled: !settings.voiceEnabled })
                }
                className="min-h-[44px] rounded-xl text-xs font-semibold text-amber-100 bg-white/5 border border-white/15 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {settings.voiceEnabled ? <MessageSquare className="w-4 h-4 text-emerald-300" /> : <MessageSquareOff className="w-4 h-4" />}
                <span>आवाज़: {settings.voiceEnabled ? 'चालू' : 'बंद'}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                audioService.playClick(settings);
                onExitHome();
              }}
              className="w-full min-h-[46px] rounded-xl font-semibold text-red-200 bg-red-950/50 border border-red-400/30 hover:bg-red-900/50 flex items-center justify-center gap-2 cursor-pointer mt-1"
            >
              <Home className="w-4 h-4" />
              <span>मुख्य मेनू पर जाएँ</span>
            </button>
          </div>
        </div>
      )}

      {/* Rules Modal */}
      {showRules && <RulesModal onClose={() => setShowRules(false)} />}
    </div>
  );
};
