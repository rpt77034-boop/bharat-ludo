import React, { useState } from 'react';
import { getAvatarById } from '../data/avatars';

interface AvatarBadgeProps {
  avatarId: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  ringColor?: string;
  active?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AvatarBadgeProps['size']>, string> = {
  xs: 'w-8 h-8',
  sm: 'w-10 h-10',
  md: 'w-12 h-12',
  lg: 'w-16 h-16',
  xl: 'w-20 h-20',
};

function renderIndianEmblem(id: string) {
  switch (id) {
    case 'mor':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full p-1.5" aria-hidden="true">
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M32 10 C20 14 12 24 14 38 C18 32 24 30 32 30 C40 30 46 32 50 38 C52 24 44 14 32 10Z" fill="#0EA5E9" fillOpacity="0.35" stroke="#38BDF8" strokeWidth="2" />
            <circle cx="22" cy="23" r="3" fill="#FDE047" />
            <circle cx="32" cy="18" r="3.5" fill="#FDE047" />
            <circle cx="42" cy="23" r="3" fill="#FDE047" />
            <path d="M32 26 C27 32 27 42 32 52 C37 42 37 32 32 26Z" fill="#0284C7" stroke="#BAE6FD" strokeWidth="2" />
            <circle cx="32" cy="34" r="2" fill="#FFF" />
          </g>
        </svg>
      );
    case 'kamal':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full p-1.5" aria-hidden="true">
          <path d="M32 12 C25 22 25 36 32 46 C39 36 39 22 32 12Z" fill="#FB7185" stroke="#FFE4E6" strokeWidth="1.8" />
          <path d="M32 46 C20 40 15 29 19 20 C26 26 29 35 32 46Z" fill="#F43F5E" stroke="#FFE4E6" strokeWidth="1.5" />
          <path d="M32 46 C44 40 49 29 45 20 C38 26 35 35 32 46Z" fill="#F43F5E" stroke="#FFE4E6" strokeWidth="1.5" />
          <path d="M16 46 Q32 53 48 46" stroke="#FDE047" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        </svg>
      );
    case 'gajraj':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full p-1.5" aria-hidden="true">
          <ellipse cx="16" cy="30" rx="8" ry="12" fill="#D97706" stroke="#FDE68A" strokeWidth="1.8" />
          <ellipse cx="48" cy="30" rx="8" ry="12" fill="#D97706" stroke="#FDE68A" strokeWidth="1.8" />
          <circle cx="32" cy="29" r="14" fill="#F59E0B" stroke="#FEF3C7" strokeWidth="1.8" />
          <path d="M32 36 C32 46 37 51 42 48" stroke="#FEF3C7" strokeWidth="4" fill="none" strokeLinecap="round" />
          <circle cx="27" cy="27" r="2" fill="#1E1B4B" />
          <circle cx="37" cy="27" r="2" fill="#1E1B4B" />
          <path d="M29 21 L32 18 L35 21" stroke="#DC2626" strokeWidth="2" fill="none" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full p-1.5" aria-hidden="true">
          <circle cx="32" cy="32" r="13" fill="#F59E0B" stroke="#FEF08A" strokeWidth="2" />
          {Array.from({ length: 12 }).map((_, i) => (
            <line
              key={i}
              x1="32"
              y1="9"
              x2="32"
              y2="16"
              stroke="#FDE047"
              strokeWidth="2.4"
              strokeLinecap="round"
              transform={`rotate(${i * 30} 32 32)`}
            />
          ))}
          <circle cx="32" cy="32" r="5" fill="#FEF08A" />
        </svg>
      );
  }
}

export const AvatarBadge: React.FC<AvatarBadgeProps> = ({
  avatarId,
  size = 'md',
  ringColor = '#F5BD4D',
  active = false,
  className = '',
}) => {
  const avatar = getAvatarById(avatarId);
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div
      className={`relative rounded-full overflow-hidden shrink-0 bg-gradient-to-br ${avatar.bgGradient} flex items-center justify-center select-none ${SIZE_CLASSES[size]} ${className}`}
      style={{
        boxShadow: active
          ? `0 0 0 2.5px ${ringColor}, 0 0 16px ${ringColor}88`
          : `0 0 0 1.5px ${ringColor}88`,
      }}
    >
      {avatar.type === 'image' && avatar.imageSrc && !imgFailed ? (
        <img
          src={avatar.imageSrc}
          alt={avatar.labelHi}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        renderIndianEmblem(avatar.id)
      )}
    </div>
  );
};
