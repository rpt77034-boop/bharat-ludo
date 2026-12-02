export type PlayerColor = 'red' | 'green' | 'yellow' | 'blue';

export type GameMode = 'computer' | 'local';

export type AIDifficulty = 'easy' | 'medium' | 'smart';

export type ThemeId = 'diwali' | 'holi' | 'independence' | 'rajasthan';

export type AppScreen =
  | 'SPLASH'
  | 'HOME'
  | 'MODE_SELECT'
  | 'PLAYER_SETUP'
  | 'PLAYING'
  | 'RESULT'
  | 'PROFILE'
  | 'SETTINGS'
  | 'THEMES'
  | 'ONLINE_LOBBY';

export type TurnPhase = 'WAITING_FOR_ROLL' | 'ROLLING' | 'SELECTING_TOKEN' | 'ANIMATING' | 'GAME_OVER';

export interface TokenState {
  id: string; // e.g. 'red-0'
  color: PlayerColor;
  index: number; // 0..3
  /**
   * -1 = inside home yard
   * 0..50 = on the 52-cell main track (relative steps from player's start square)
   * 51..55 = on player's 5-cell colored home column
   * 56 = reached final center home
   */
  steps: number;
}

export interface PlayerConfig {
  color: PlayerColor;
  name: string;
  avatarId: string;
  isBot: boolean;
  difficulty: AIDifficulty;
  active: boolean;
}

export interface PlayerMatchStats {
  captures: number;
  sixes: number;
  tokensFinished: number;
}

export interface MoveOutcome {
  tokenId: string;
  moverColor: PlayerColor;
  fromSteps: number;
  toSteps: number;
  capturedTokenIds: string[];
  reachedHome: boolean;
  extraTurn: boolean;
  wonGame: boolean;
}

export interface MatchState {
  mode: GameMode;
  players: PlayerConfig[];
  tokens: TokenState[];
  currentTurnIndex: number; // index into activePlayers order
  turnOrder: PlayerColor[];
  phase: TurnPhase;
  diceValue: number;
  consecutiveSixes: number;
  movableTokenIds: string[];
  winnerColor: PlayerColor | null;
  stats: Record<PlayerColor, PlayerMatchStats>;
  turnCount: number;
  lastEventMessage: string;
}

export interface PlayerRanking {
  rank: number;
  player: PlayerConfig;
  tokensFinished: number;
  totalProgress: number;
  captures: number;
  sixes: number;
}

export interface GameSettings {
  soundEnabled: boolean;
  voiceEnabled: boolean;
  vibrationEnabled: boolean;
  autoMoveSingle: boolean;
  fastAnimation: boolean;
}

export interface AchievementProgress {
  id: string;
  titleHi: string;
  descriptionHi: string;
  rewardCoins: number;
  target: number;
  current: number;
  unlocked: boolean;
  claimed: boolean;
}

export interface StreakTier {
  minDays: number;
  multiplier: number;
  labelHi: string;
}

export interface StreakStatus {
  currentStreak: number;
  bestStreak: number;
  multiplier: number;
  tierLabelHi: string;
  nextTier: StreakTier | null;
  daysToNextTier: number;
  progressToNextPercent: number;
  tiers: StreakTier[];
}

export interface PlayerProfile {
  name: string;
  avatarId: string;
  coins: number;
  xp: number;
  totalGames: number;
  totalWins: number;
  totalCaptures: number;
  totalSixes: number;
  smartAiWins: number;
  selectedTheme: ThemeId;
  unlockedThemes: ThemeId[];
  dailyStreak: number; // consecutive days played/logged in
  bestStreak: number; // highest streak ever achieved
  totalDaysPlayed: number;
  lastActiveDate: string | null; // YYYY-MM-DD
  lastClaimDate: string | null; // YYYY-MM-DD
  claimedAchievements: string[];
}

export interface MatchRewardSummary {
  baseCoins: number;
  baseXp: number;
  streakDays: number;
  streakMultiplier: number;
  streakBonusCoins: number;
  streakBonusXp: number;
  coinsEarned: number;
  xpEarned: number;
  leveledUp: boolean;
  newLevel: number;
  newlyUnlockedAchievements: string[];
  humanWon: boolean;
}
