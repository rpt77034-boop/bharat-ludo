import React from 'react';

interface Dice3DProps {
  value: number;
  rolling: boolean;
  canRoll: boolean;
  accentColor: string;
  size?: number;
  onClick?: () => void;
}

const PIP_LAYOUT: Record<number, number[]> = {
  1: [4],
  2: [2, 6],
  3: [2, 4, 6],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

// Rotations to display face 1..6 facing the viewer
const FACE_TRANSFORMS: Record<number, string> = {
  1: 'rotateX(0deg) rotateY(0deg)',
  2: 'rotateX(-90deg) rotateY(0deg)',
  3: 'rotateX(0deg) rotateY(-90deg)',
  4: 'rotateX(0deg) rotateY(90deg)',
  5: 'rotateX(90deg) rotateY(0deg)',
  6: 'rotateX(180deg) rotateY(0deg)',
};

function renderFacePips(faceValue: number) {
  const activeIndices = PIP_LAYOUT[faceValue] ?? PIP_LAYOUT[1];
  return Array.from({ length: 9 }).map((_, idx) => {
    const filled = activeIndices.includes(idx);
    if (!filled) return <span key={idx} className="block" />;
    const isOne = faceValue === 1;
    const isSix = faceValue === 6;
    return (
      <span
        key={idx}
        className="block rounded-full w-full h-full"
        style={{
          background: isOne
            ? 'radial-gradient(circle at 35% 35%, #EF4444, #991B1B)'
            : isSix
            ? 'radial-gradient(circle at 35% 35%, #D97706, #78350F)'
            : 'radial-gradient(circle at 35% 35%, #334155, #0F172A)',
          boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.45)',
          transform: isOne ? 'scale(1.22)' : 'scale(0.92)',
        }}
      />
    );
  });
}

export const Dice3D: React.FC<Dice3DProps> = ({
  value,
  rolling,
  canRoll,
  accentColor,
  size = 58,
  onClick,
}) => {
  const half = size / 2;
  const clampedValue = Math.min(6, Math.max(1, value));

  const faceBaseStyle: React.CSSProperties = {
    background: 'linear-gradient(145deg, #FFFDF8 0%, #F8EED8 60%, #EAD6B2 100%)',
    border: '1.5px solid #D4A959',
  };

  return (
    <button
      type="button"
      onClick={canRoll && !rolling ? onClick : undefined}
      disabled={!canRoll || rolling}
      aria-label={canRoll ? 'पासा फेंकें' : `पासा: ${clampedValue}`}
      className={`relative flex items-center justify-center rounded-2xl transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-amber-300 ${
        canRoll && !rolling
          ? 'cursor-pointer active:scale-95 hover:scale-105'
          : 'cursor-default'
      }`}
      style={{
        width: size + 18,
        height: size + 18,
        background: canRoll
          ? `radial-gradient(circle, ${accentColor}38 0%, transparent 72%)`
          : 'transparent',
        boxShadow: canRoll && !rolling ? `0 0 22px ${accentColor}66` : 'none',
      }}
    >
      {/* Active golden corner frame cue when user can roll */}
      {canRoll && !rolling && (
        <span
          className="pointer-events-none absolute inset-0 rounded-2xl border-2 animate-pulse"
          style={{ borderColor: accentColor }}
        />
      )}

      <div className="dice-scene" style={{ width: size, height: size }}>
        <div
          className={`dice-cube ${rolling ? 'rolling' : ''}`}
          style={{
            transform: rolling ? undefined : FACE_TRANSFORMS[clampedValue],
          }}
        >
          {/* Face 1: Front */}
          <div
            className="dice-face"
            style={{ ...faceBaseStyle, transform: `translateZ(${half}px)` }}
          >
            {renderFacePips(1)}
          </div>
          {/* Face 6: Back */}
          <div
            className="dice-face"
            style={{ ...faceBaseStyle, transform: `rotateX(180deg) translateZ(${half}px)` }}
          >
            {renderFacePips(6)}
          </div>
          {/* Face 3: Right */}
          <div
            className="dice-face"
            style={{ ...faceBaseStyle, transform: `rotateY(90deg) translateZ(${half}px)` }}
          >
            {renderFacePips(3)}
          </div>
          {/* Face 4: Left */}
          <div
            className="dice-face"
            style={{ ...faceBaseStyle, transform: `rotateY(-90deg) translateZ(${half}px)` }}
          >
            {renderFacePips(4)}
          </div>
          {/* Face 2: Top */}
          <div
            className="dice-face"
            style={{ ...faceBaseStyle, transform: `rotateX(90deg) translateZ(${half}px)` }}
          >
            {renderFacePips(2)}
          </div>
          {/* Face 5: Bottom */}
          <div
            className="dice-face"
            style={{ ...faceBaseStyle, transform: `rotateX(-90deg) translateZ(${half}px)` }}
          >
            {renderFacePips(5)}
          </div>
        </div>
      </div>
    </button>
  );
};
