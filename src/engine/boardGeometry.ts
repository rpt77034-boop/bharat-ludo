import { PlayerColor, TokenState } from '../types/ludo';

export interface BoardPoint {
  x: number; // 0..15 in SVG board units
  y: number; // 0..15 in SVG board units
}

/**
 * 52-cell clockwise outer Ludo track in [row, col] (0..14).
 * Orientation:
 *   Top-Left = Green (start index 0)
 *   Top-Right = Yellow (start index 13)
 *   Bottom-Right = Blue (start index 26)
 *   Bottom-Left = Red (start index 39) — Player 1 thumb-side!
 */
export const MAIN_TRACK_CELLS: ReadonlyArray<readonly [number, number]> = [
  // 0..4: Green arm going right
  [6, 1],
  [6, 2],
  [6, 3],
  [6, 4],
  [6, 5],
  // 5..10: Top arm left column going up
  [5, 6],
  [4, 6],
  [3, 6],
  [2, 6],
  [1, 6],
  [0, 6],
  // 11..12: Top edge going right
  [0, 7],
  [0, 8],
  // 13..17: Top arm right column going down (Yellow start = 13)
  [1, 8],
  [2, 8],
  [3, 8],
  [4, 8],
  [5, 8],
  // 18..23: Right arm top row going right
  [6, 9],
  [6, 10],
  [6, 11],
  [6, 12],
  [6, 13],
  [6, 14],
  // 24..25: Right edge going down
  [7, 14],
  [8, 14],
  // 26..30: Right arm bottom row going left (Blue start = 26)
  [8, 13],
  [8, 12],
  [8, 11],
  [8, 10],
  [8, 9],
  // 31..36: Bottom arm right column going down
  [9, 8],
  [10, 8],
  [11, 8],
  [12, 8],
  [13, 8],
  [14, 8],
  // 37..38: Bottom edge going left
  [14, 7],
  [14, 6],
  // 39..43: Bottom arm left column going up (Red start = 39)
  [13, 6],
  [12, 6],
  [11, 6],
  [10, 6],
  [9, 6],
  // 44..49: Left arm bottom row going left
  [8, 5],
  [8, 4],
  [8, 3],
  [8, 2],
  [8, 1],
  [8, 0],
  // 50..51: Left edge going up
  [7, 0],
  [6, 0],
];

export const START_TRACK_OFFSET: Record<PlayerColor, number> = {
  green: 0,
  yellow: 13,
  blue: 26,
  red: 39,
};

/**
 * 8 Classic Safe Cells on the 52-cell main track:
 * 4 colored start cells (0, 13, 26, 39) + 4 star cells (8, 21, 34, 47)
 */
export const SAFE_TRACK_INDICES = new Set<number>([0, 8, 13, 21, 26, 34, 39, 47]);
export const STAR_TRACK_INDICES = new Set<number>([8, 21, 34, 47]);

export const HOME_COLUMNS: Record<PlayerColor, ReadonlyArray<readonly [number, number]>> = {
  green: [
    [7, 1],
    [7, 2],
    [7, 3],
    [7, 4],
    [7, 5],
  ],
  yellow: [
    [1, 7],
    [2, 7],
    [3, 7],
    [4, 7],
    [5, 7],
  ],
  blue: [
    [7, 13],
    [7, 12],
    [7, 11],
    [7, 10],
    [7, 9],
  ],
  red: [
    [13, 7],
    [12, 7],
    [11, 7],
    [10, 7],
    [9, 7],
  ],
};

export const YARD_SLOTS: Record<PlayerColor, ReadonlyArray<BoardPoint>> = {
  green: [
    { x: 1.95, y: 1.95 },
    { x: 4.05, y: 1.95 },
    { x: 1.95, y: 4.05 },
    { x: 4.05, y: 4.05 },
  ],
  yellow: [
    { x: 10.95, y: 1.95 },
    { x: 13.05, y: 1.95 },
    { x: 10.95, y: 4.05 },
    { x: 13.05, y: 4.05 },
  ],
  blue: [
    { x: 10.95, y: 10.95 },
    { x: 13.05, y: 10.95 },
    { x: 10.95, y: 13.05 },
    { x: 13.05, y: 13.05 },
  ],
  red: [
    { x: 1.95, y: 10.95 },
    { x: 4.05, y: 10.95 },
    { x: 1.95, y: 13.05 },
    { x: 4.05, y: 13.05 },
  ],
};

export const FINISHED_HOME_SLOTS: Record<PlayerColor, ReadonlyArray<BoardPoint>> = {
  green: [
    { x: 6.32, y: 7.1 },
    { x: 6.32, y: 7.9 },
    { x: 6.72, y: 7.3 },
    { x: 6.72, y: 7.7 },
  ],
  yellow: [
    { x: 7.1, y: 6.32 },
    { x: 7.9, y: 6.32 },
    { x: 7.3, y: 6.72 },
    { x: 7.7, y: 6.72 },
  ],
  blue: [
    { x: 8.68, y: 7.1 },
    { x: 8.68, y: 7.9 },
    { x: 8.28, y: 7.3 },
    { x: 8.28, y: 7.7 },
  ],
  red: [
    { x: 7.1, y: 8.68 },
    { x: 7.9, y: 8.68 },
    { x: 7.3, y: 8.28 },
    { x: 7.7, y: 8.28 },
  ],
};

/**
 * Clockwise seat order starting from Player 1 (Red, Bottom-Left)
 */
export const CLOCKWISE_COLORS: PlayerColor[] = ['red', 'green', 'yellow', 'blue'];

/**
 * Seat selection based on player count (2P uses diagonal opposites: Red BL vs Yellow TR)
 */
export function getColorsForPlayerCount(count: 2 | 3 | 4): PlayerColor[] {
  if (count === 2) return ['red', 'yellow'];
  if (count === 3) return ['red', 'green', 'yellow'];
  return ['red', 'green', 'yellow', 'blue'];
}

/**
 * Maps a token's relative step (0..50) to global 52-cell track index (0..51).
 * Returns null if token is in yard (-1), home column (51..55), or finished (56).
 */
export function getGlobalTrackIndex(color: PlayerColor, steps: number): number | null {
  if (steps < 0 || steps > 50) return null;
  return (START_TRACK_OFFSET[color] + steps) % 52;
}

/**
 * Returns the exact SVG board coordinate (0..15) for a token at a given step count.
 */
export function getTokenBoardPoint(color: PlayerColor, tokenIndex: number, steps: number): BoardPoint {
  if (steps < 0) {
    return YARD_SLOTS[color][tokenIndex] ?? YARD_SLOTS[color][0];
  }
  if (steps <= 50) {
    const trackIdx = (START_TRACK_OFFSET[color] + steps) % 52;
    const [row, col] = MAIN_TRACK_CELLS[trackIdx];
    return { x: col + 0.5, y: row + 0.5 };
  }
  if (steps <= 55) {
    const colIdx = steps - 51;
    const [row, col] = HOME_COLUMNS[color][colIdx];
    return { x: col + 0.5, y: row + 0.5 };
  }
  return FINISHED_HOME_SLOTS[color][tokenIndex] ?? FINISHED_HOME_SLOTS[color][0];
}

/**
 * Computes a unique cell key for grouping stacked tokens that share a board square.
 */
export function getTokenCellKey(token: TokenState): string | null {
  if (token.steps < 0 || token.steps >= 56) return null;
  if (token.steps <= 50) {
    return `track-${getGlobalTrackIndex(token.color, token.steps)}`;
  }
  return `home-${token.color}-${token.steps}`;
}

/**
 * Micro-offsets for multiple tokens sharing a single cell so every token remains visible & tappable.
 */
export function getStackOffset(indexInGroup: number, groupSize: number): { dx: number; dy: number; scale: number } {
  if (groupSize <= 1) return { dx: 0, dy: 0, scale: 1 };
  if (groupSize === 2) {
    const offsets = [
      { dx: -0.18, dy: -0.08 },
      { dx: 0.18, dy: 0.08 },
    ];
    return { ...offsets[indexInGroup % 2], scale: 0.8 };
  }
  if (groupSize === 3) {
    const offsets = [
      { dx: 0, dy: -0.18 },
      { dx: -0.19, dy: 0.14 },
      { dx: 0.19, dy: 0.14 },
    ];
    return { ...offsets[indexInGroup % 3], scale: 0.74 };
  }
  const offsets = [
    { dx: -0.19, dy: -0.17 },
    { dx: 0.19, dy: -0.17 },
    { dx: -0.19, dy: 0.17 },
    { dx: 0.19, dy: 0.17 },
  ];
  return { ...offsets[indexInGroup % 4], scale: 0.7 };
}
