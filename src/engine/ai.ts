import { AIDifficulty, MatchState, PlayerColor, TokenState } from '../types/ludo';
import { getGlobalTrackIndex, SAFE_TRACK_INDICES } from './boardGeometry';
import { FINAL_HOME_STEP, getTargetSteps } from './ludoRules';

/**
 * Checks how many opponent tokens are 1..6 cells behind a given main-track square.
 */
function countThreatsBehind(
  tokens: TokenState[],
  myColor: PlayerColor,
  trackIndex: number
): number {
  if (SAFE_TRACK_INDICES.has(trackIndex)) return 0;

  let threats = 0;
  for (const t of tokens) {
    if (t.color === myColor || t.steps < 0 || t.steps > 50) continue;
    const oppTrack = getGlobalTrackIndex(t.color, t.steps);
    if (oppTrack === null) continue;
    const dist = (trackIndex - oppTrack + 52) % 52;
    if (dist >= 1 && dist <= 6 && t.steps + dist <= 50) {
      threats++;
    }
  }
  return threats;
}

/**
 * Evaluates a candidate token move with rich tactical Ludo heuristics.
 */
function scoreCandidateMove(
  state: MatchState,
  token: TokenState,
  diceValue: number
): number {
  const fromSteps = token.steps;
  const toSteps = getTargetSteps(fromSteps, diceValue);
  const myColor = token.color;
  let score = 0;

  // 1. Finishing a token into final home (huge bonus + extra turn)
  if (toSteps === FINAL_HOME_STEP) {
    score += 175;
  }

  // 2. Bringing a token out of yard on a 6
  if (fromSteps === -1 && diceValue === 6) {
    const tokensOnBoard = state.tokens.filter(
      (t) => t.color === myColor && t.steps >= 0 && t.steps < FINAL_HOME_STEP
    ).length;
    score += tokensOnBoard === 0 ? 150 : tokensOnBoard === 1 ? 115 : 78;
  }

  // 3. Entering protected colored home column (51..55)
  if (fromSteps <= 50 && toSteps >= 51 && toSteps < FINAL_HOME_STEP) {
    score += 110;
  }

  // 4. Main-track tactical analysis (captures, safe cells, threat avoidance)
  const targetTrackIdx = getGlobalTrackIndex(myColor, toSteps);
  if (targetTrackIdx !== null) {
    const isTargetSafe = SAFE_TRACK_INDICES.has(targetTrackIdx);

    // Capturing opponent token(s)!
    if (!isTargetSafe) {
      let captureScore = 0;
      for (const opp of state.tokens) {
        if (opp.color === myColor || opp.steps < 0 || opp.steps > 50) continue;
        const oppTrack = getGlobalTrackIndex(opp.color, opp.steps);
        if (oppTrack === targetTrackIdx) {
          // Capturing a token that has traveled far is extra valuable
          captureScore += 195 + opp.steps * 1.4;
        }
      }
      score += captureScore;
    }

    // Landing on a safe cell
    if (isTargetSafe) {
      score += 68;
    } else {
      // Penalty for stepping into danger right in front of opponent(s)
      const threatsAtDest = countThreatsBehind(state.tokens, myColor, targetTrackIdx);
      score -= threatsAtDest * 52;
    }
  }

  // 5. Escaping current danger vs leaving a safe square
  const currentTrackIdx = getGlobalTrackIndex(myColor, fromSteps);
  if (currentTrackIdx !== null) {
    const currentThreats = countThreatsBehind(state.tokens, myColor, currentTrackIdx);
    if (currentThreats > 0) {
      // Escaping imminent capture is smart!
      score += currentThreats * 62;
    }
    if (SAFE_TRACK_INDICES.has(currentTrackIdx) && toSteps <= 50) {
      // Slight reluctance to leave a safe cell unless capturing or reaching another safe cell
      score -= 22;
    }
  }

  // 6. General forward progression bias (prefer advancing further tokens smoothly)
  if (fromSteps >= 0) {
    score += fromSteps * 0.55;
  }

  return score;
}

/**
 * Selects which movable token the computer AI should play based on difficulty.
 */
export function chooseBestTokenMove(
  state: MatchState,
  difficulty: AIDifficulty
): string {
  const movableIds = state.movableTokenIds;
  if (movableIds.length === 0) {
    throw new Error('AI called with no movable tokens');
  }
  if (movableIds.length === 1) {
    return movableIds[0];
  }

  const candidates = movableIds
    .map((id) => state.tokens.find((t) => t.id === id))
    .filter((t): t is TokenState => Boolean(t));

  // Easy AI: 45% random pick, otherwise noisy heuristic
  if (difficulty === 'easy' && Math.random() < 0.45) {
    return candidates[Math.floor(Math.random() * candidates.length)].id;
  }

  const noiseRange = difficulty === 'easy' ? 75 : difficulty === 'medium' ? 24 : 3;

  let bestId = candidates[0].id;
  let bestScore = -Infinity;

  for (const token of candidates) {
    const baseScore = scoreCandidateMove(state, token, state.diceValue);
    const score = baseScore + (Math.random() * noiseRange - noiseRange / 2);
    if (score > bestScore) {
      bestScore = score;
      bestId = token.id;
    }
  }

  return bestId;
}
