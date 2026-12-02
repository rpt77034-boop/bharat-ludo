import {
  GameMode,
  MatchState,
  MoveOutcome,
  PlayerColor,
  PlayerConfig,
  PlayerMatchStats,
  PlayerRanking,
  TokenState,
} from '../types/ludo';
import { CLOCKWISE_COLORS, getGlobalTrackIndex, SAFE_TRACK_INDICES } from './boardGeometry';

export const FINAL_HOME_STEP = 56;
export const MAX_CONSECUTIVE_SIXES = 3;

export function createInitialMatchState(mode: GameMode, players: PlayerConfig[]): MatchState {
  const activeColors = CLOCKWISE_COLORS.filter((c) => players.some((p) => p.color === c && p.active));

  const tokens: TokenState[] = [];
  for (const color of activeColors) {
    for (let i = 0; i < 4; i++) {
      tokens.push({
        id: `${color}-${i}`,
        color,
        index: i,
        steps: -1,
      });
    }
  }

  const stats: Record<PlayerColor, PlayerMatchStats> = {
    red: { captures: 0, sixes: 0, tokensFinished: 0 },
    green: { captures: 0, sixes: 0, tokensFinished: 0 },
    yellow: { captures: 0, sixes: 0, tokensFinished: 0 },
    blue: { captures: 0, sixes: 0, tokensFinished: 0 },
  };

  return {
    mode,
    players,
    tokens,
    currentTurnIndex: 0,
    turnOrder: activeColors,
    phase: 'WAITING_FOR_ROLL',
    diceValue: 6,
    consecutiveSixes: 0,
    movableTokenIds: [],
    winnerColor: null,
    stats,
    turnCount: 1,
    lastEventMessage: 'खेल शुरू! पासा फेंकें।',
  };
}

export function getCurrentPlayerColor(state: MatchState): PlayerColor {
  return state.turnOrder[state.currentTurnIndex] ?? state.turnOrder[0];
}

export function getCurrentPlayer(state: MatchState): PlayerConfig {
  const color = getCurrentPlayerColor(state);
  return state.players.find((p) => p.color === color) ?? state.players[0];
}

/**
 * Generates a fair 1..6 dice value using crypto randomness when available.
 */
export function rollFairDice(): number {
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    const arr = new Uint32Array(1);
    window.crypto.getRandomValues(arr);
    return (arr[0] % 6) + 1;
  }
  return Math.floor(Math.random() * 6) + 1;
}

/**
 * Checks whether a single token can legally move for a given dice roll.
 * Classic Ludo rules:
 * - Yard (-1) requires a 6 to move out to start cell (0).
 * - On track / home column (0..55): exact landing required (steps + dice <= 56).
 * - Finished (56): cannot move.
 */
export function canTokenMove(token: TokenState, diceValue: number): boolean {
  if (token.steps === FINAL_HOME_STEP) return false;
  if (token.steps === -1) return diceValue === 6;
  return token.steps + diceValue <= FINAL_HOME_STEP;
}

/**
 * Returns all legal token IDs for the player color given the rolled dice value.
 */
export function getMovableTokenIds(tokens: TokenState[], color: PlayerColor, diceValue: number): string[] {
  return tokens
    .filter((t) => t.color === color && canTokenMove(t, diceValue))
    .map((t) => t.id);
}

/**
 * Computes destination step for a valid token move.
 */
export function getTargetSteps(fromSteps: number, diceValue: number): number {
  if (fromSteps === -1 && diceValue === 6) return 0;
  return fromSteps + diceValue;
}

/**
 * Returns the sequence of intermediate step numbers for smooth cell-by-cell hopping animation.
 */
export function getStepAnimationSequence(fromSteps: number, diceValue: number): number[] {
  if (fromSteps === -1 && diceValue === 6) {
    return [0];
  }
  const seq: number[] = [];
  for (let s = fromSteps + 1; s <= fromSteps + diceValue; s++) {
    seq.push(s);
  }
  return seq;
}

/**
 * Applies a dice roll outcome to the match state (handles 3-sixes forfeiture and movable token calculation).
 */
export function applyDiceRoll(
  state: MatchState,
  diceValue: number
): {
  nextState: MatchState;
  forfeitedThreeSixes: boolean;
  hasMoves: boolean;
} {
  const color = getCurrentPlayerColor(state);
  const nextConsecutiveSixes = diceValue === 6 ? state.consecutiveSixes + 1 : 0;

  const updatedStats: Record<PlayerColor, PlayerMatchStats> = {
    ...state.stats,
    [color]: {
      ...state.stats[color],
      sixes: state.stats[color].sixes + (diceValue === 6 ? 1 : 0),
    },
  };

  // Classic Indian Ludo rule: 3 consecutive 6s forfeit turn
  if (nextConsecutiveSixes >= MAX_CONSECUTIVE_SIXES) {
    const nextTurnIndex = (state.currentTurnIndex + 1) % state.turnOrder.length;
    return {
      nextState: {
        ...state,
        diceValue,
        consecutiveSixes: 0,
        movableTokenIds: [],
        currentTurnIndex: nextTurnIndex,
        phase: 'WAITING_FOR_ROLL',
        stats: updatedStats,
        turnCount: state.turnCount + 1,
        lastEventMessage: 'लगातार तीन छक्के! बारी समाप्त।',
      },
      forfeitedThreeSixes: true,
      hasMoves: false,
    };
  }

  const movableTokenIds = getMovableTokenIds(state.tokens, color, diceValue);

  if (movableTokenIds.length === 0) {
    return {
      nextState: {
        ...state,
        diceValue,
        consecutiveSixes: 0,
        movableTokenIds: [],
        phase: 'SELECTING_TOKEN', // Brief pause before passing turn handled by controller
        stats: updatedStats,
        lastEventMessage: 'कोई वैध चाल नहीं है।',
      },
      forfeitedThreeSixes: false,
      hasMoves: false,
    };
  }

  return {
    nextState: {
      ...state,
      diceValue,
      consecutiveSixes: nextConsecutiveSixes,
      movableTokenIds,
      phase: 'SELECTING_TOKEN',
      stats: updatedStats,
      lastEventMessage: diceValue === 6 ? 'छक्का! अपनी गोटी चुनें।' : 'चलने के लिए गोटी चुनें।',
    },
    forfeitedThreeSixes: false,
    hasMoves: true,
  };
}

/**
 * Advances to the next player's turn (used when no moves exist).
 */
export function advanceTurn(state: MatchState): MatchState {
  const nextTurnIndex = (state.currentTurnIndex + 1) % state.turnOrder.length;
  return {
    ...state,
    currentTurnIndex: nextTurnIndex,
    consecutiveSixes: 0,
    movableTokenIds: [],
    phase: 'WAITING_FOR_ROLL',
    turnCount: state.turnCount + 1,
  };
}

/**
 * Executes a validated token move, resolves captures, safe cells, extra turns, and win conditions.
 */
export function executeTokenMove(
  state: MatchState,
  tokenId: string
): {
  nextState: MatchState;
  outcome: MoveOutcome;
} {
  const mover = state.tokens.find((t) => t.id === tokenId);
  if (!mover || !canTokenMove(mover, state.diceValue)) {
    throw new Error(`Invalid move attempted for token ${tokenId} with dice ${state.diceValue}`);
  }

  const fromSteps = mover.steps;
  const toSteps = getTargetSteps(fromSteps, state.diceValue);
  const targetTrackIdx = getGlobalTrackIndex(mover.color, toSteps);
  const isSafeCell = targetTrackIdx === null || SAFE_TRACK_INDICES.has(targetTrackIdx);

  const capturedTokenIds: string[] = [];

  const updatedTokens = state.tokens.map((t) => {
    if (t.id === tokenId) {
      return { ...t, steps: toSteps };
    }
    // Check capture: opponent token on same main-track cell, and cell is NOT safe
    if (!isSafeCell && t.color !== mover.color && t.steps >= 0 && t.steps <= 50) {
      const oppTrackIdx = getGlobalTrackIndex(t.color, t.steps);
      if (oppTrackIdx === targetTrackIdx) {
        capturedTokenIds.push(t.id);
        return { ...t, steps: -1 };
      }
    }
    return t;
  });

  const reachedHome = toSteps === FINAL_HOME_STEP;
  const finishedCount = updatedTokens.filter(
    (t) => t.color === mover.color && t.steps === FINAL_HOME_STEP
  ).length;
  const wonGame = finishedCount === 4;

  // Classic extra turn rules: rolled 6, OR captured an opponent token, OR reached final home
  const extraTurn = !wonGame && (state.diceValue === 6 || capturedTokenIds.length > 0 || reachedHome);

  const updatedStats: Record<PlayerColor, PlayerMatchStats> = {
    ...state.stats,
    [mover.color]: {
      ...state.stats[mover.color],
      captures: state.stats[mover.color].captures + capturedTokenIds.length,
      tokensFinished: finishedCount,
    },
  };

  let nextTurnIndex = state.currentTurnIndex;
  let nextConsecutiveSixes = state.consecutiveSixes;

  if (!extraTurn && !wonGame) {
    nextTurnIndex = (state.currentTurnIndex + 1) % state.turnOrder.length;
    nextConsecutiveSixes = 0;
  } else if (extraTurn && state.diceValue !== 6) {
    // Extra turn due to capture or home entry resets 6-streak
    nextConsecutiveSixes = 0;
  }

  let message = 'शानदार चाल!';
  if (wonGame) {
    message = 'आप विजेता हैं!';
  } else if (capturedTokenIds.length > 0) {
    message = 'आपने गोटी काट दी! अतिरिक्त बारी मिली।';
  } else if (reachedHome) {
    message = 'गोटी घर पहुँच गई! अतिरिक्त बारी मिली।';
  } else if (state.diceValue === 6) {
    message = 'छक्का! एक और बारी खेलें।';
  }

  const nextState: MatchState = {
    ...state,
    tokens: updatedTokens,
    currentTurnIndex: nextTurnIndex,
    consecutiveSixes: nextConsecutiveSixes,
    movableTokenIds: [],
    phase: wonGame ? 'GAME_OVER' : 'WAITING_FOR_ROLL',
    winnerColor: wonGame ? mover.color : null,
    stats: updatedStats,
    turnCount: extraTurn ? state.turnCount : state.turnCount + 1,
    lastEventMessage: message,
  };

  return {
    nextState,
    outcome: {
      tokenId,
      moverColor: mover.color,
      fromSteps,
      toSteps,
      capturedTokenIds,
      reachedHome,
      extraTurn,
      wonGame,
    },
  };
}

/**
 * Computes final 1st..Nth standings based on finished tokens, total progress steps, and captures.
 */
export function computeRankings(state: MatchState): PlayerRanking[] {
  const activePlayers = state.turnOrder
    .map((color) => state.players.find((p) => p.color === color))
    .filter((p): p is PlayerConfig => Boolean(p));

  const scored = activePlayers.map((player) => {
    const playerTokens = state.tokens.filter((t) => t.color === player.color);
    const tokensFinished = playerTokens.filter((t) => t.steps === FINAL_HOME_STEP).length;
    const totalProgress = playerTokens.reduce((sum, t) => sum + (t.steps < 0 ? 0 : t.steps + 1), 0);
    const stats = state.stats[player.color];
    return {
      player,
      tokensFinished,
      totalProgress,
      captures: stats.captures,
      sixes: stats.sixes,
    };
  });

  scored.sort((a, b) => {
    if (state.winnerColor === a.player.color) return -1;
    if (state.winnerColor === b.player.color) return 1;
    if (b.tokensFinished !== a.tokensFinished) return b.tokensFinished - a.tokensFinished;
    if (b.totalProgress !== a.totalProgress) return b.totalProgress - a.totalProgress;
    return b.captures - a.captures;
  });

  return scored.map((entry, idx) => ({
    rank: idx + 1,
    ...entry,
  }));
}
