import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed left-1/2 -translate-x-1/2 z-50 pointer-events-none"
      style={{ top: 'max(0.65rem, env(safe-area-inset-top))' }}
    >
      <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#2A0845]/95 border border-amber-400/55 shadow-lg text-amber-100 text-xs font-semibold whitespace-nowrap">
        <WifiOff className="w-3.5 h-3.5 text-amber-300 shrink-0" />
        <span>ऑफ़लाइन मोड · बिना इंटरनेट खेलें</span>
      </div>
    </div>
  );
};
