import {
  AchievementProgress,
  AIDifficulty,
  GameMode,
  GameSettings,
  MatchRewardSummary,
  PlayerProfile,
  StreakStatus,
  StreakTier,
  ThemeId,
} from '../types/ludo';

const PROFILE_STORAGE_KEY = 'bharat_ludo_profile_v1';
const SETTINGS_STORAGE_KEY = 'bharat_ludo_settings_v1';

export const DAILY_REWARD_SCHEDULE = [50, 75, 100, 150, 200, 300, 500];

export const STREAK_MULTIPLIER_TIERS: StreakTier[] = [
  { minDays: 1, multiplier: 1.0, labelHi: 'शुरुआत' },
  { minDays: 2, multiplier: 1.15, labelHi: 'नियमित खिलाड़ी' },
  { minDays: 3, multiplier: 1.3, labelHi: 'उत्साही योद्धा' },
  { minDays: 5, multiplier: 1.5, labelHi: 'समर्पित रणनीतिकार' },
  { minDays: 7, multiplier: 1.75, labelHi: 'साप्ताहिक विजेता' },
  { minDays: 14, multiplier: 2.0, labelHi: 'अजेय सम्राट' },
];

export const LEVEL_TITLES_HI = [
  'नवशिष्य',
  'चतुर खिलाड़ी',
  'रणनीतिकार',
  'महारथी',
  'लूडो सम्राट',
  'चक्रवर्ती विजेता',
];

export const DEFAULT_PROFILE: PlayerProfile = {
  name: 'खिलाड़ी',
  avatarId: 'maharaja',
  coins: 300,
  xp: 0,
  totalGames: 0,
  totalWins: 0,
  totalCaptures: 0,
  totalSixes: 0,
  smartAiWins: 0,
  selectedTheme: 'diwali',
  unlockedThemes: ['diwali', 'rajasthan'],
  dailyStreak: 1,
  bestStreak: 1,
  totalDaysPlayed: 1,
  lastActiveDate: null,
  lastClaimDate: null,
  claimedAchievements: [],
};

export const DEFAULT_SETTINGS: GameSettings = {
  soundEnabled: true,
  voiceEnabled: true,
  vibrationEnabled: true,
  autoMoveSingle: false,
  fastAnimation: false,
};

export function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodayKey(now: Date = new Date()): string {
  return formatDateKey(now);
}

export function getYesterdayKey(now: Date = new Date()): string {
  const copy = new Date(now.getTime());
  copy.setDate(copy.getDate() - 1);
  return formatDateKey(copy);
}

/**
 * Returns the reward multiplier for a given consecutive daily login streak count.
 */
export function getStreakMultiplier(streakDays: number): number {
  const safeDays = Math.max(1, Math.floor(streakDays));
  let matched = STREAK_MULTIPLIER_TIERS[0].multiplier;
  for (const tier of STREAK_MULTIPLIER_TIERS) {
    if (safeDays >= tier.minDays) {
      matched = tier.multiplier;
    }
  }
  return matched;
}

/**
 * Formats a multiplier cleanly for UI display (e.g. 1.0 -> "1×", 1.15 -> "1.15×", 1.5 -> "1.5×").
 */
export function formatMultiplier(multiplier: number): string {
  const rounded = Math.round(multiplier * 100) / 100;
  return `${Number.isInteger(rounded) ? rounded.toFixed(0) : rounded}×`;
}

/**
 * Returns rich streak status including active multiplier, best streak, and progress toward next tier.
 */
export function getStreakStatus(profile: PlayerProfile): StreakStatus {
  const currentStreak = Math.max(1, profile.dailyStreak || 1);
  const bestStreak = Math.max(currentStreak, profile.bestStreak || 1);

  let currentTier = STREAK_MULTIPLIER_TIERS[0];
  let nextTier: StreakTier | null = null;

  for (let i = 0; i < STREAK_MULTIPLIER_TIERS.length; i++) {
    const tier = STREAK_MULTIPLIER_TIERS[i];
    if (currentStreak >= tier.minDays) {
      currentTier = tier;
      nextTier = STREAK_MULTIPLIER_TIERS[i + 1] ?? null;
    }
  }

  const daysToNextTier = nextTier ? Math.max(0, nextTier.minDays - currentStreak) : 0;
  let progressToNextPercent = 100;
  if (nextTier) {
    const span = Math.max(1, nextTier.minDays - currentTier.minDays);
    const done = Math.max(0, currentStreak - currentTier.minDays);
    progressToNextPercent = Math.min(100, Math.round((done / span) * 100));
  }

  return {
    currentStreak,
    bestStreak,
    multiplier: currentTier.multiplier,
    tierLabelHi: currentTier.labelHi,
    nextTier,
    daysToNextTier,
    progressToNextPercent,
    tiers: STREAK_MULTIPLIER_TIERS,
  };
}

/**
 * Synchronizes consecutive daily login streak against today's date (idempotent per day).
 * Consecutive day -> streak + 1; same day -> unchanged; gap > 1 day -> resets to 1.
 */
export function syncDailyLoginStreak(
  profile: PlayerProfile,
  now: Date = new Date()
): { updated: PlayerProfile; streakIncreased: boolean; streakReset: boolean } {
  const today = getTodayKey(now);
  const yesterday = getYesterdayKey(now);

  if (profile.lastActiveDate === today) {
    const normalizedStreak = Math.max(1, profile.dailyStreak || 1);
    const normalizedBest = Math.max(normalizedStreak, profile.bestStreak || 1);
    if (normalizedStreak !== profile.dailyStreak || normalizedBest !== profile.bestStreak) {
      const normalized = {
        ...profile,
        dailyStreak: normalizedStreak,
        bestStreak: normalizedBest,
      };
      saveProfile(normalized);
      return { updated: normalized, streakIncreased: false, streakReset: false };
    }
    return { updated: profile, streakIncreased: false, streakReset: false };
  }

  let nextStreak = 1;
  let streakIncreased = false;
  let streakReset = false;

  if (profile.lastActiveDate === yesterday) {
    nextStreak = Math.max(1, profile.dailyStreak || 0) + 1;
    streakIncreased = true;
  } else if (profile.lastActiveDate !== null && profile.dailyStreak > 1) {
    nextStreak = 1;
    streakReset = true;
  } else if (profile.lastClaimDate === yesterday) {
    // Migration support for existing saved profiles created before lastActiveDate existed
    nextStreak = Math.max(1, profile.dailyStreak || 0) + 1;
    streakIncreased = true;
  } else if (profile.lastClaimDate === today) {
    nextStreak = Math.max(1, profile.dailyStreak || 1);
  }

  const nextBest = Math.max(profile.bestStreak || 1, nextStreak);
  const nextTotalDays =
    profile.lastActiveDate === null ? Math.max(1, profile.totalDaysPlayed || 1) : (profile.totalDaysPlayed || 0) + 1;

  const updated: PlayerProfile = {
    ...profile,
    dailyStreak: nextStreak,
    bestStreak: nextBest,
    totalDaysPlayed: nextTotalDays,
    lastActiveDate: today,
  };

  saveProfile(updated);
  return { updated, streakIncreased, streakReset };
}

export function loadProfile(): PlayerProfile {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) {
      return syncDailyLoginStreak({ ...DEFAULT_PROFILE }).updated;
    }
    const parsed = JSON.parse(raw) as Partial<PlayerProfile>;
    const merged: PlayerProfile = {
      ...DEFAULT_PROFILE,
      ...parsed,
      dailyStreak: Math.max(1, parsed.dailyStreak ?? DEFAULT_PROFILE.dailyStreak),
      bestStreak: Math.max(
        parsed.bestStreak ?? 1,
        parsed.dailyStreak ?? 1
      ),
      totalDaysPlayed: Math.max(1, parsed.totalDaysPlayed ?? 1),
      unlockedThemes: Array.isArray(parsed.unlockedThemes)
        ? (Array.from(new Set(['diwali', 'rajasthan', ...parsed.unlockedThemes])) as ThemeId[])
        : [...DEFAULT_PROFILE.unlockedThemes],
      claimedAchievements: Array.isArray(parsed.claimedAchievements)
        ? parsed.claimedAchievements
        : [],
    };
    return syncDailyLoginStreak(merged).updated;
  } catch {
    return { ...DEFAULT_PROFILE, lastActiveDate: getTodayKey() };
  }
}

export function saveProfile(profile: PlayerProfile): void {
  try {
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota issues
  }
}

export function loadSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<GameSettings>;
    return { ...DEFAULT_SETTINGS, ...parsed };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: GameSettings): void {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota issues
  }
}

export function resetAllLocalProgress(): { profile: PlayerProfile; settings: GameSettings } {
  const freshProfile: PlayerProfile = {
    ...DEFAULT_PROFILE,
    lastActiveDate: getTodayKey(),
  };
  const freshSettings = { ...DEFAULT_SETTINGS };
  saveProfile(freshProfile);
  saveSettings(freshSettings);
  return { profile: freshProfile, settings: freshSettings };
}

export function getLevelInfo(xp: number): {
  level: number;
  titleHi: string;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPercent: number;
} {
  const xpPerLevel = 250;
  const level = Math.floor(xp / xpPerLevel) + 1;
  const currentLevelXp = xp % xpPerLevel;
  const titleHi = LEVEL_TITLES_HI[Math.min(level - 1, LEVEL_TITLES_HI.length - 1)];
  return {
    level,
    titleHi,
    currentLevelXp,
    nextLevelXp: xpPerLevel,
    progressPercent: Math.min(100, Math.round((currentLevelXp / xpPerLevel) * 100)),
  };
}

export function getWinPercentage(profile: PlayerProfile): number {
  if (profile.totalGames <= 0) return 0;
  return Math.round((profile.totalWins / profile.totalGames) * 100);
}

export function canClaimDailyReward(profile: PlayerProfile, now: Date = new Date()): boolean {
  return profile.lastClaimDate !== getTodayKey(now);
}

/**
 * Returns the 1..7 day slot in the weekly daily-reward cycle based on the player's current streak.
 */
export function getDailyRewardCycleDay(profile: PlayerProfile): number {
  const streak = Math.max(1, profile.dailyStreak || 1);
  return ((streak - 1) % 7) + 1;
}

/**
 * Computes today's daily login reward breakdown including the streak multiplier bonus.
 */
export function previewDailyReward(profile: PlayerProfile): {
  dayNumber: number;
  streakDays: number;
  baseCoins: number;
  multiplier: number;
  bonusCoins: number;
  totalCoins: number;
} {
  const streakDays = Math.max(1, profile.dailyStreak || 1);
  const dayNumber = getDailyRewardCycleDay(profile);
  const baseCoins = DAILY_REWARD_SCHEDULE[dayNumber - 1] ?? 50;
  const multiplier = getStreakMultiplier(streakDays);
  const totalCoins = Math.round(baseCoins * multiplier);
  const bonusCoins = Math.max(0, totalCoins - baseCoins);

  return {
    dayNumber,
    streakDays,
    baseCoins,
    multiplier,
    bonusCoins,
    totalCoins,
  };
}

export function claimDailyReward(
  profile: PlayerProfile,
  now: Date = new Date()
): {
  updated: PlayerProfile;
  baseCoins: number;
  multiplier: number;
  bonusCoins: number;
  coinsAwarded: number;
  dayNumber: number;
  streakDays: number;
} {
  const synced = syncDailyLoginStreak(profile, now).updated;
  const preview = previewDailyReward(synced);

  if (!canClaimDailyReward(synced, now)) {
    return {
      updated: synced,
      baseCoins: 0,
      multiplier: preview.multiplier,
      bonusCoins: 0,
      coinsAwarded: 0,
      dayNumber: preview.dayNumber,
      streakDays: preview.streakDays,
    };
  }

  const updated: PlayerProfile = {
    ...synced,
    coins: synced.coins + preview.totalCoins,
    lastClaimDate: getTodayKey(now),
  };
  saveProfile(updated);

  return {
    updated,
    baseCoins: preview.baseCoins,
    multiplier: preview.multiplier,
    bonusCoins: preview.bonusCoins,
    coinsAwarded: preview.totalCoins,
    dayNumber: preview.dayNumber,
    streakDays: preview.streakDays,
  };
}

export function getAchievements(profile: PlayerProfile): AchievementProgress[] {
  const bestStreak = Math.max(profile.dailyStreak || 1, profile.bestStreak || 1);
  const defs = [
    {
      id: 'first_win',
      titleHi: 'पहली जीत',
      descriptionHi: 'अपना पहला लूडो खेल जीतें',
      rewardCoins: 100,
      target: 1,
      current: profile.totalWins,
    },
    {
      id: 'streak_three_days',
      titleHi: 'निरंतर विजेता',
      descriptionHi: 'लगातार 3 दिन खेलकर 1.3× गुणक अनलॉक करें',
      rewardCoins: 150,
      target: 3,
      current: bestStreak,
    },
    {
      id: 'first_capture',
      titleHi: 'चतुर शिकारी',
      descriptionHi: 'प्रतिद्वंद्वी की पहली गोटी काटें',
      rewardCoins: 75,
      target: 1,
      current: profile.totalCaptures,
    },
    {
      id: 'ten_sixes',
      titleHi: 'छक्कों का बादशाह',
      descriptionHi: 'पासे पर कुल 10 बार छक्का लाएँ',
      rewardCoins: 100,
      target: 10,
      current: profile.totalSixes,
    },
    {
      id: 'streak_seven_days',
      titleHi: 'साप्ताहिक तपस्वी',
      descriptionHi: 'लगातार 7 दिन खेलकर 1.75× गुणक बोनस पाएँ',
      rewardCoins: 350,
      target: 7,
      current: bestStreak,
    },
    {
      id: 'five_wins',
      titleHi: 'अजेय योद्धा',
      descriptionHi: 'कुल 5 खेल जीतकर महारत दिखाएँ',
      rewardCoins: 250,
      target: 5,
      current: profile.totalWins,
    },
    {
      id: 'beat_smart_ai',
      titleHi: 'कंप्यूटर विजेता',
      descriptionHi: 'चतुर कंप्यूटर को हराकर जीत दर्ज करें',
      rewardCoins: 300,
      target: 1,
      current: profile.smartAiWins,
    },
    {
      id: 'theme_collector',
      titleHi: 'उत्सव प्रेमी',
      descriptionHi: 'कोई एक अतिरिक्त भारतीय उत्सव थीम अनलॉक करें',
      rewardCoins: 100,
      target: 3,
      current: profile.unlockedThemes.length,
    },
  ];

  return defs.map((d) => ({
    ...d,
    current: Math.min(d.current, d.target),
    unlocked: d.current >= d.target,
    claimed: profile.claimedAchievements.includes(d.id),
  }));
}

export function claimAchievementReward(
  profile: PlayerProfile,
  achievementId: string
): { updated: PlayerProfile; coinsAwarded: number } {
  const list = getAchievements(profile);
  const found = list.find((a) => a.id === achievementId);
  if (!found || !found.unlocked || found.claimed) {
    return { updated: profile, coinsAwarded: 0 };
  }
  const updated: PlayerProfile = {
    ...profile,
    coins: profile.coins + found.rewardCoins,
    claimedAchievements: [...profile.claimedAchievements, achievementId],
  };
  saveProfile(updated);
  return { updated, coinsAwarded: found.rewardCoins };
}

export function recordMatchOutcome(
  profile: PlayerProfile,
  params: {
    mode: GameMode;
    humanWon: boolean;
    difficulty: AIDifficulty;
    humanCaptures: number;
    humanSixes: number;
    humanTokensHome: number;
  },
  now: Date = new Date()
): { updated: PlayerProfile; summary: MatchRewardSummary } {
  const synced = syncDailyLoginStreak(profile, now).updated;
  const prevLevel = getLevelInfo(synced.xp).level;
  const prevUnlocked = new Set(
    getAchievements(synced)
      .filter((a) => a.unlocked)
      .map((a) => a.id)
  );

  let baseCoins = 40;
  if (params.mode === 'computer') {
    if (params.humanWon) {
      baseCoins =
        params.difficulty === 'smart' ? 350 : params.difficulty === 'medium' ? 225 : 150;
    } else {
      baseCoins = 35 + params.humanTokensHome * 10;
    }
  } else {
    baseCoins = 100;
  }

  const baseXp =
    (params.humanWon ? 120 : 45) + params.humanCaptures * 12 + params.humanTokensHome * 15;

  const streakDays = Math.max(1, synced.dailyStreak || 1);
  const streakMultiplier = getStreakMultiplier(streakDays);
  const coinsEarned = Math.round(baseCoins * streakMultiplier);
  const xpEarned = Math.round(baseXp * streakMultiplier);
  const streakBonusCoins = Math.max(0, coinsEarned - baseCoins);
  const streakBonusXp = Math.max(0, xpEarned - baseXp);

  const updated: PlayerProfile = {
    ...synced,
    coins: synced.coins + coinsEarned,
    xp: synced.xp + xpEarned,
    totalGames: synced.totalGames + 1,
    totalWins: synced.totalWins + (params.humanWon ? 1 : 0),
    totalCaptures: synced.totalCaptures + params.humanCaptures,
    totalSixes: synced.totalSixes + params.humanSixes,
    smartAiWins:
      synced.smartAiWins +
      (params.mode === 'computer' && params.humanWon && params.difficulty === 'smart' ? 1 : 0),
  };

  saveProfile(updated);

  const newLevel = getLevelInfo(updated.xp).level;
  const newlyUnlockedAchievements = getAchievements(updated)
    .filter((a) => a.unlocked && !prevUnlocked.has(a.id))
    .map((a) => a.titleHi);

  return {
    updated,
    summary: {
      baseCoins,
      baseXp,
      streakDays,
      streakMultiplier,
      streakBonusCoins,
      streakBonusXp,
      coinsEarned,
      xpEarned,
      leveledUp: newLevel > prevLevel,
      newLevel,
      newlyUnlockedAchievements,
      humanWon: params.humanWon,
    },
  };
}
