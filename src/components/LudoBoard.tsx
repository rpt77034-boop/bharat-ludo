import React, { useMemo } from 'react';
import { FestivalTheme } from '../data/themes';
import {
  getStackOffset,
  getTokenBoardPoint,
  getTokenCellKey,
  HOME_COLUMNS,
  MAIN_TRACK_CELLS,
  STAR_TRACK_INDICES,
  START_TRACK_OFFSET,
  YARD_SLOTS,
} from '../engine/boardGeometry';
import { PlayerColor, TokenState } from '../types/ludo';

export interface BoardBurstEffect {
  id: number;
  x: number;
  y: number;
  color: string;
}

interface LudoBoardProps {
  theme: FestivalTheme;
  tokens: TokenState[];
  activeColor: PlayerColor;
  movableTokenIds: string[];
  animatingTokenId: string | null;
  canInteract: boolean;
  onSelectToken: (tokenId: string) => void;
  burstEffect: BoardBurstEffect | null;
}

function renderSafeSymbol(
  motif: FestivalTheme['safeMotif'],
  cx: number,
  cy: number,
  strokeColor: string
) {
  if (motif === 'diya') {
    return (
      <g transform={`translate(${cx}, ${cy})`} pointerEvents="none">
        {/* Flame */}
        <path
          d="M0 -0.34 C0.12 -0.18 0.12 -0.02 0 0.04 C-0.12 -0.02 -0.12 -0.18 0 -0.34Z"
          fill="#F59E0B"
        />
        {/* Diya clay lamp */}
        <path
          d="M-0.3 0.04 Q0 0.34 0.3 0.04 Z"
          fill={strokeColor}
          opacity="0.88"
        />
      </g>
    );
  }
  if (motif === 'chakra') {
    return (
      <g transform={`translate(${cx}, ${cy})`} pointerEvents="none">
        <circle cx="0" cy="0" r="0.28" fill="none" stroke={strokeColor} strokeWidth="0.055" />
        <circle cx="0" cy="0" r="0.06" fill={strokeColor} />
        {Array.from({ length: 8 }).map((_, i) => (
          <line
            key={i}
            x1="0"
            y1="-0.27"
            x2="0"
            y2="0.27"
            stroke={strokeColor}
            strokeWidth="0.03"
            transform={`rotate(${i * 22.5})`}
          />
        ))}
      </g>
    );
  }
  if (motif === 'rangoli') {
    return (
      <g transform={`translate(${cx}, ${cy})`} pointerEvents="none">
        <path
          d="M0 -0.32 L0.1 -0.1 L0.32 0 L0.1 0.1 L0 0.32 L-0.1 0.1 L-0.32 0 L-0.1 -0.1 Z"
          fill={strokeColor}
          opacity="0.78"
        />
        <circle cx="0" cy="0" r="0.09" fill="#FDE047" />
      </g>
    );
  }
  // Heritage 8-point star
  return (
    <g transform={`translate(${cx}, ${cy})`} pointerEvents="none">
      <polygon
        points="0,-0.32 0.09,-0.1 0.31,-0.1 0.14,0.05 0.2,0.28 0,0.14 -0.2,0.28 -0.14,0.05 -0.31,-0.1 -0.09,-0.1"
        fill={strokeColor}
        opacity="0.82"
      />
    </g>
  );
}

export const LudoBoard: React.FC<LudoBoardProps> = ({
  theme,
  tokens,
  activeColor,
  movableTokenIds,
  animatingTokenId,
  canInteract,
  onSelectToken,
  burstEffect,
}) => {
  const movableSet = useMemo(() => new Set(movableTokenIds), [movableTokenIds]);

  // Group tokens occupying the exact same square so stacked pawns offset cleanly
  const positionedTokens = useMemo(() => {
    const cellGroups = new Map<string, TokenState[]>();
    for (const token of tokens) {
      const key = getTokenCellKey(token);
      if (!key) continue;
      const list = cellGroups.get(key) ?? [];
      list.push(token);
      cellGroups.set(key, list);
    }

    return tokens.map((token) => {
      const base = getTokenBoardPoint(token.color, token.index, token.steps);
      const key = getTokenCellKey(token);
      let dx = 0;
      let dy = 0;
      let scale = token.steps === 56 ? 0.68 : 1;

      if (key) {
        const group = cellGroups.get(key) ?? [token];
        const idx = group.findIndex((g) => g.id === token.id);
        const offset = getStackOffset(idx, group.length);
        dx = offset.dx;
        dy = offset.dy;
        scale = offset.scale;
      }

      return {
        token,
        x: base.x + dx,
        y: base.y + dy,
        scale,
        isMovable: canInteract && movableSet.has(token.id),
      };
    });
  }, [tokens, canInteract, movableSet]);

  // Render movable tokens on top so they are never obscured by opponent pawns on safe cells
  const sortedTokens = useMemo(() => {
    return [...positionedTokens].sort((a, b) => {
      if (a.token.id === animatingTokenId) return 1;
      if (b.token.id === animatingTokenId) return -1;
      if (a.isMovable && !b.isMovable) return 1;
      if (!a.isMovable && b.isMovable) return -1;
      if (a.token.color === activeColor && b.token.color !== activeColor) return 1;
      if (b.token.color === activeColor && a.token.color !== activeColor) return -1;
      return 0;
    });
  }, [positionedTokens, animatingTokenId, activeColor]);

  const yards: Array<{ color: PlayerColor; x: number; y: number }> = [
    { color: 'green', x: 0, y: 0 },
    { color: 'yellow', x: 9, y: 0 },
    { color: 'blue', x: 9, y: 9 },
    { color: 'red', x: 0, y: 9 },
  ];

  const startCellByTrackIndex: Record<number, PlayerColor> = {
    [START_TRACK_OFFSET.green]: 'green',
    [START_TRACK_OFFSET.yellow]: 'yellow',
    [START_TRACK_OFFSET.blue]: 'blue',
    [START_TRACK_OFFSET.red]: 'red',
  };

  return (
    <div
      className="relative w-full aspect-square rounded-2xl p-1.5 sm:p-2 shadow-[0_14px_38px_rgba(0,0,0,0.55)] select-none"
      style={{
        background: `linear-gradient(145deg, ${theme.boardFrameBorder} 0%, ${theme.boardFrameBg} 38%, ${theme.boardFrameBg} 62%, ${theme.boardFrameBorder} 100%)`,
      }}
    >
      <div className="w-full h-full rounded-xl overflow-hidden bg-white shadow-inner">
        <svg
          viewBox="0 0 15 15"
          className="w-full h-full block"
          role="img"
          aria-label="भारत लूडो खेल बोर्ड"
        >
          <defs>
            <radialGradient id="tokenGloss" cx="35%" cy="30%" r="65%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.85" />
              <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0.28" />
            </radialGradient>
            <filter id="pawnShadow" x="-30%" y="-30%" width="160%" height="160%">
              <feDropShadow dx="0" dy="0.08" stdDeviation="0.06" floodColor="#000000" floodOpacity="0.45" />
            </filter>
          </defs>

          {/* Base Board Canvas */}
          <rect x="0" y="0" width="15" height="15" fill={theme.boardCellLight} />

          {/* 52 Main Track Cells */}
          {MAIN_TRACK_CELLS.map(([row, col], trackIdx) => {
            const startColor = startCellByTrackIndex[trackIdx];
            const isStar = STAR_TRACK_INDICES.has(trackIdx);
            const fill = startColor
              ? theme.zoneColors[startColor].main
              : isStar
              ? theme.safeCellBg
              : (row + col) % 2 === 0
              ? theme.boardCellLight
              : theme.boardCellAlt;

            return (
              <g key={`track-${trackIdx}`}>
                <rect
                  x={col}
                  y={row}
                  width="1"
                  height="1"
                  fill={fill}
                  stroke={theme.boardGridStroke}
                  strokeWidth="0.04"
                />
                {startColor &&
                  renderSafeSymbol(theme.safeMotif, col + 0.5, row + 0.5, '#FFFFFF')}
                {isStar &&
                  renderSafeSymbol(theme.safeMotif, col + 0.5, row + 0.5, theme.safeCellStroke)}
              </g>
            );
          })}

          {/* 4 Colored Home Columns (5 cells each) */}
          {(['green', 'yellow', 'blue', 'red'] as PlayerColor[]).map((color) =>
            HOME_COLUMNS[color].map(([row, col], idx) => (
              <rect
                key={`homecol-${color}-${idx}`}
                x={col}
                y={row}
                width="1"
                height="1"
                fill={theme.zoneColors[color].main}
                fillOpacity={0.86}
                stroke={theme.boardGridStroke}
                strokeWidth="0.04"
              />
            ))
          )}

          {/* Subtle Directional Home Entry Arrows */}
          {/* Green -> right from (7,0) */}
          <polygon points="0.28,7.32 0.76,7.5 0.28,7.68" fill={theme.zoneColors.green.main} opacity="0.85" />
          {/* Yellow -> down from (0,7) */}
          <polygon points="7.32,0.28 7.5,0.76 7.68,0.28" fill={theme.zoneColors.yellow.main} opacity="0.85" />
          {/* Blue -> left from (7,14) */}
          <polygon points="14.72,7.32 14.24,7.5 14.72,7.68" fill={theme.zoneColors.blue.main} opacity="0.85" />
          {/* Red -> up from (14,7) */}
          <polygon points="7.32,14.72 7.5,14.24 7.68,14.72" fill={theme.zoneColors.red.main} opacity="0.85" />

          {/* 4 Corner Player Yards with Indian Ornamental Frames */}
          {yards.map(({ color, x, y }) => {
            const zc = theme.zoneColors[color];
            const isCurrentTurn = color === activeColor;
            return (
              <g key={`yard-${color}`}>
                <rect
                  x={x}
                  y={y}
                  width="6"
                  height="6"
                  fill={zc.main}
                  stroke={theme.boardGridStroke}
                  strokeWidth="0.06"
                />
                {/* Subtle traditional corner filigree border */}
                <rect
                  x={x + 0.3}
                  y={y + 0.3}
                  width="5.4"
                  height="5.4"
                  rx="0.45"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeOpacity={isCurrentTurn ? 0.72 : 0.3}
                  strokeWidth={isCurrentTurn ? 0.08 : 0.045}
                  strokeDasharray={isCurrentTurn ? 'none' : '0.22 0.14'}
                />
                {/* Inner Ivory Yard Courtyard */}
                <rect
                  x={x + 0.85}
                  y={y + 0.85}
                  width="4.3"
                  height="4.3"
                  rx="0.55"
                  fill={theme.boardCellLight}
                  stroke={zc.dark}
                  strokeWidth="0.06"
                />
                {/* Tiny central decorative diamond */}
                <polygon
                  points={`${x + 3},${y + 2.68} ${x + 3.32},${y + 3} ${x + 3},${y + 3.32} ${x + 2.68},${y + 3}`}
                  fill={zc.light}
                  stroke={zc.main}
                  strokeWidth="0.04"
                />
                {/* 4 Token Resting Pedestals */}
                {YARD_SLOTS[color].map((slot, sIdx) => (
                  <g key={`slot-${color}-${sIdx}`}>
                    <circle
                      cx={slot.x}
                      cy={slot.y}
                      r="0.52"
                      fill={zc.light}
                      stroke={zc.main}
                      strokeWidth="0.07"
                    />
                    <circle
                      cx={slot.x}
                      cy={slot.y}
                      r="0.34"
                      fill="none"
                      stroke={zc.main}
                      strokeOpacity="0.35"
                      strokeWidth="0.035"
                    />
                  </g>
                ))}
              </g>
            );
          })}

          {/* Center 3x3 Winning Shrine (4 Colored Triangles + Royal Lotus Mandala) */}
          <g>
            {/* Green Left Triangle */}
            <polygon points="6,6 7.5,7.5 6,9" fill={theme.zoneColors.green.main} stroke="#FFFFFF" strokeWidth="0.04" />
            {/* Yellow Top Triangle */}
            <polygon points="6,6 9,6 7.5,7.5" fill={theme.zoneColors.yellow.main} stroke="#FFFFFF" strokeWidth="0.04" />
            {/* Blue Right Triangle */}
            <polygon points="9,6 9,9 7.5,7.5" fill={theme.zoneColors.blue.main} stroke="#FFFFFF" strokeWidth="0.04" />
            {/* Red Bottom Triangle */}
            <polygon points="6,9 9,9 7.5,7.5" fill={theme.zoneColors.red.main} stroke="#FFFFFF" strokeWidth="0.04" />

            {/* Ornate Golden Center Medallion */}
            <circle cx="7.5" cy="7.5" r="0.56" fill={theme.centerBg} stroke={theme.accentGold} strokeWidth="0.08" />
            <circle cx="7.5" cy="7.5" r="0.36" fill="none" stroke={theme.accentGold} strokeWidth="0.04" strokeDasharray="0.12 0.08" />
            <polygon
              points="7.5,7.14 7.62,7.38 7.86,7.5 7.62,7.62 7.5,7.86 7.38,7.62 7.14,7.5 7.38,7.38"
              fill={theme.accentGold}
            />
          </g>

          {/* Animated Indian Ludo Tokens (Gotiyan) */}
          {sortedTokens.map(({ token, x, y, scale, isMovable }) => {
            const zc = theme.zoneColors[token.color];
            const isHopping = token.id === animatingTokenId;
            return (
              <g
                key={token.id}
                style={{
                  transform: `translate(${x}px, ${y}px)`,
                  transition: 'transform 140ms cubic-bezier(0.22, 1, 0.36, 1)',
                  cursor: isMovable ? 'pointer' : 'default',
                }}
                onClick={isMovable ? () => onSelectToken(token.id) : undefined}
                role={isMovable ? 'button' : undefined}
                aria-label={isMovable ? `${zc.nameHi} गोटी ${token.index + 1} चलें` : undefined}
              >
                {/* Larger invisible hit area for mobile thumb comfort */}
                {isMovable && <circle cx="0" cy="0" r="0.58" fill="transparent" />}

                {/* Pulsing Golden Valid-Move Ring */}
                {isMovable && (
                  <circle
                    cx="0"
                    cy="0"
                    r={0.46 * scale}
                    fill="none"
                    stroke="#FDE047"
                    strokeWidth="0.11"
                    className="animate-token-ring"
                  />
                )}

                <g
                  className={isHopping ? 'animate-token-hop' : undefined}
                  style={{ transform: `scale(${scale})` }}
                  filter="url(#pawnShadow)"
                >
                  {/* Pawn Base Rim */}
                  <circle
                    cx="0"
                    cy="0.04"
                    r="0.36"
                    fill={zc.dark}
                    stroke="#FFFFFF"
                    strokeWidth="0.065"
                  />
                  {/* Pawn Colored Body */}
                  <circle cx="0" cy="0" r="0.32" fill={zc.tokenFill} />
                  {/* Inner Metallic Ring */}
                  <circle
                    cx="0"
                    cy="0"
                    r="0.21"
                    fill={zc.tokenRim}
                    fillOpacity="0.92"
                    stroke={zc.dark}
                    strokeWidth="0.035"
                  />
                  {/* Center Jewel Dot */}
                  <circle cx="0" cy="0" r="0.11" fill={zc.main} />
                  {/* Gloss Overlay */}
                  <circle cx="0" cy="0" r="0.32" fill="url(#tokenGloss)" />
                </g>
              </g>
            );
          })}

          {/* Capture / Home Reached Particle Burst */}
          {burstEffect && (
            <g key={burstEffect.id} transform={`translate(${burstEffect.x}, ${burstEffect.y})`} pointerEvents="none">
              {Array.from({ length: 10 }).map((_, idx) => {
                const angle = (idx / 10) * Math.PI * 2;
                const dist = 0.72 + (idx % 2) * 0.25;
                const dx = `${Math.cos(angle) * dist}px`;
                const dy = `${Math.sin(angle) * dist}px`;
                return (
                  <circle
                    key={idx}
                    cx="0"
                    cy="0"
                    r="0.11"
                    fill={idx % 2 === 0 ? '#FDE047' : burstEffect.color}
                    className="animate-particle"
                    style={{ '--dx': dx, '--dy': dy } as React.CSSProperties}
                  />
                );
              })}
            </g>
          )}
        </svg>
      </div>
    </div>
  );
};
