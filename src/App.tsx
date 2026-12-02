/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useState } from 'react';
import { DailyRewardModal } from './components/DailyRewardModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { getThemeById } from './data/themes';
import { GameplayScreen } from './screens/GameplayScreen';
import { HomeScreen } from './screens/HomeScreen';
import { ModeSelectScreen } from './screens/ModeSelectScreen';
import { OnlineLobbyScreen } from './screens/OnlineLobbyScreen';
import { PlayerSetupScreen } from './screens/PlayerSetupScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { ResultScreen } from './screens/ResultScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { SplashScreen } from './screens/SplashScreen';
import { ThemesScreen } from './screens/ThemesScreen';
import { audioService } from './services/audio';
import {
  claimAchievementReward,
  claimDailyReward,
  loadProfile,
  loadSettings,
  recordMatchOutcome,
  resetAllLocalProgress,
  saveProfile,
  saveSettings,
} from './services/storage';
import {
  AIDifficulty,
  AppScreen,
  GameMode,
  GameSettings,
  MatchRewardSummary,
  MatchState,
  PlayerConfig,
  PlayerProfile,
  ThemeId,
} from './types/ludo';

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#140A24] text-amber-100 p-6 text-center">
          <h1 className="font-display text-3xl text-amber-300 mb-2">भारत लूडो</h1>
          <p className="text-sm text-amber-100/80 mb-5 max-w-sm">
            खेल में अचानक तकनीकी समस्या आ गई। कृपया नीचे दिए गए बटन से खेल दोबारा शुरू करें।
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="min-h-[46px] px-6 rounded-xl font-bold text-[#1C0D00] bg-gradient-to-b from-amber-300 to-amber-500 cursor-pointer"
          >
            पुनः लोड करें
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const [screen, setScreen] = useState<AppScreen>('SPLASH');
  const [profile, setProfile] = useState<PlayerProfile>(() => loadProfile());
  const [settings, setSettings] = useState<GameSettings>(() => loadSettings());

  const [selectedMode, setSelectedMode] = useState<GameMode>('computer');
  const [selectedDifficulty, setSelectedDifficulty] = useState<AIDifficulty>('medium');
  const [matchPlayers, setMatchPlayers] = useState<PlayerConfig[]>([]);
  const [matchKey, setMatchKey] = useState(1);

  const [lastFinalState, setLastFinalState] = useState<MatchState | null>(null);
  const [lastRewards, setLastRewards] = useState<MatchRewardSummary | null>(null);
  const [showDailyModal, setShowDailyModal] = useState(false);

  const activeTheme = getThemeById(profile.selectedTheme);

  const navigate = useCallback(
    (next: AppScreen) => {
      audioService.playClick(settings);
      setScreen(next);
    },
    [settings]
  );

  const handleUpdateSettings = useCallback((next: GameSettings) => {
    setSettings(next);
    saveSettings(next);
  }, []);

  const handleQuickMode = useCallback(
    (mode: GameMode) => {
      audioService.playClick(settings);
      setSelectedMode(mode);
      setScreen('PLAYER_SETUP');
    },
    [settings]
  );

  const handleStartMatch = useCallback(
    (players: PlayerConfig[], difficulty: AIDifficulty) => {
      audioService.playClick(settings);
      setMatchPlayers(players);
      setSelectedDifficulty(difficulty);
      setMatchKey((k) => k + 1);
      setScreen('PLAYING');
    },
    [settings]
  );

  const handleMatchFinish = useCallback(
    (finalState: MatchState) => {
      setLastFinalState(finalState);
      const winner = finalState.players.find((p) => p.color === finalState.winnerColor);
      const humanWon =
        finalState.mode === 'computer'
          ? finalState.winnerColor === 'red'
          : Boolean(winner && !winner.isBot);

      const p1Stats = finalState.stats.red;
      const { updated, summary } = recordMatchOutcome(profile, {
        mode: finalState.mode,
        humanWon,
        difficulty: selectedDifficulty,
        humanCaptures: p1Stats.captures,
        humanSixes: p1Stats.sixes,
        humanTokensHome: p1Stats.tokensFinished,
      });

      setProfile(updated);
      setLastRewards(summary);
      setScreen('RESULT');
    },
    [profile, selectedDifficulty]
  );

  const handlePlayAgain = useCallback(() => {
    audioService.playClick(settings);
    setMatchKey((k) => k + 1);
    setScreen('PLAYING');
  }, [settings]);

  const handleSaveIdentity = useCallback(
    (name: string, avatarId: string) => {
      audioService.playClick(settings);
      const updated: PlayerProfile = { ...profile, name, avatarId };
      setProfile(updated);
      saveProfile(updated);
    },
    [profile, settings]
  );

  const handleClaimDaily = useCallback(() => {
    const { updated, coinsAwarded } = claimDailyReward(profile);
    if (coinsAwarded > 0) {
      audioService.playCoinReward(settings);
      setProfile(updated);
    }
  }, [profile, settings]);

  const handleClaimAchievement = useCallback(
    (achievementId: string) => {
      const { updated, coinsAwarded } = claimAchievementReward(profile, achievementId);
      if (coinsAwarded > 0) {
        audioService.playCoinReward(settings);
        setProfile(updated);
      }
    },
    [profile, settings]
  );

  const handleSelectTheme = useCallback(
    (id: ThemeId) => {
      audioService.playClick(settings);
      const updated: PlayerProfile = { ...profile, selectedTheme: id };
      setProfile(updated);
      saveProfile(updated);
    },
    [profile, settings]
  );

  const handleUnlockTheme = useCallback(
    (id: ThemeId, cost: number) => {
      if (profile.coins < cost || profile.unlockedThemes.includes(id)) return;
      audioService.playCoinReward(settings);
      const updated: PlayerProfile = {
        ...profile,
        coins: profile.coins - cost,
        unlockedThemes: [...profile.unlockedThemes, id],
        selectedTheme: id,
      };
      setProfile(updated);
      saveProfile(updated);
    },
    [profile, settings]
  );

  const handleResetProgress = useCallback(() => {
    const { profile: freshProfile, settings: freshSettings } = resetAllLocalProgress();
    setProfile(freshProfile);
    setSettings(freshSettings);
  }, []);

  return (
    <AppErrorBoundary>
      <div className="min-h-[100dvh] w-full text-amber-50">
        <OfflineIndicator />
        {screen === 'SPLASH' && (
          <SplashScreen onComplete={() => setScreen('HOME')} />
        )}

        {screen === 'HOME' && (
          <HomeScreen
            profile={profile}
            theme={activeTheme}
            onNavigate={navigate}
            onQuickMode={handleQuickMode}
            onOpenDailyReward={() => {
              audioService.playClick(settings);
              setShowDailyModal(true);
            }}
          />
        )}

        {screen === 'MODE_SELECT' && (
          <ModeSelectScreen
            theme={activeTheme}
            onBack={() => navigate('HOME')}
            onSelectOfflineMode={handleQuickMode}
            onSelectOnline={() => navigate('ONLINE_LOBBY')}
          />
        )}

        {screen === 'PLAYER_SETUP' && (
          <PlayerSetupScreen
            mode={selectedMode}
            profile={profile}
            theme={activeTheme}
            onBack={() => navigate('MODE_SELECT')}
            onStartMatch={handleStartMatch}
          />
        )}

        {screen === 'PLAYING' && matchPlayers.length > 0 && (
          <GameplayScreen
            key={matchKey}
            mode={selectedMode}
            initialPlayers={matchPlayers}
            theme={activeTheme}
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onMatchFinish={handleMatchFinish}
            onExitHome={() => navigate('HOME')}
          />
        )}

        {screen === 'RESULT' && lastFinalState && (
          <ResultScreen
            finalState={lastFinalState}
            rewards={lastRewards}
            theme={activeTheme}
            onPlayAgain={handlePlayAgain}
            onHome={() => navigate('HOME')}
          />
        )}

        {screen === 'PROFILE' && (
          <ProfileScreen
            profile={profile}
            theme={activeTheme}
            onBack={() => navigate('HOME')}
            onSaveIdentity={handleSaveIdentity}
            onClaimAchievement={handleClaimAchievement}
            onOpenDailyReward={() => {
              audioService.playClick(settings);
              setShowDailyModal(true);
            }}
          />
        )}

        {screen === 'SETTINGS' && (
          <SettingsScreen
            settings={settings}
            theme={activeTheme}
            onBack={() => navigate('HOME')}
            onUpdateSettings={handleUpdateSettings}
            onResetProgress={handleResetProgress}
          />
        )}

        {screen === 'THEMES' && (
          <ThemesScreen
            profile={profile}
            currentTheme={activeTheme}
            onBack={() => navigate('HOME')}
            onSelectTheme={handleSelectTheme}
            onUnlockTheme={handleUnlockTheme}
          />
        )}

        {screen === 'ONLINE_LOBBY' && (
          <OnlineLobbyScreen
            theme={activeTheme}
            onBack={() => navigate('MODE_SELECT')}
            onJumpToOffline={handleQuickMode}
          />
        )}

        {showDailyModal && (
          <DailyRewardModal
            profile={profile}
            onClaim={handleClaimDaily}
            onClose={() => {
              audioService.playClick(settings);
              setShowDailyModal(false);
            }}
          />
        )}
      </div>
    </AppErrorBoundary>
  );
}
