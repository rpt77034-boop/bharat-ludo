import React, { useState } from 'react';
import { ArrowLeft, Bot, CheckCircle2, Database, Info, ShieldCheck, Users } from 'lucide-react';
import { FestivalTheme } from '../data/themes';
import {
  FIREBASE_ARCHITECTURE_BLUEPRINT,
  getFirebaseOnlineStatus,
} from '../multiplayer/firebaseArchitecture';
import { GameMode } from '../types/ludo';

interface OnlineLobbyScreenProps {
  theme: FestivalTheme;
  onBack: () => void;
  onJumpToOffline: (mode: GameMode) => void;
}

export const OnlineLobbyScreen: React.FC<OnlineLobbyScreenProps> = ({
  theme,
  onBack,
  onJumpToOffline,
}) => {
  const status = getFirebaseOnlineStatus();
  const [showBlueprint, setShowBlueprint] = useState(true);

  return (
    <div className="w-full min-h-screen flex flex-col items-center px-4 py-5" style={{ background: theme.shellBg }}>
      <div className="w-full max-w-lg pb-8 space-y-4">
        <header className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="वापस जाएँ"
            className="w-11 h-11 rounded-xl border flex items-center justify-center text-amber-100 hover:bg-white/10 cursor-pointer shrink-0"
            style={{ backgroundColor: theme.surfaceBg, borderColor: theme.surfaceBorder }}
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="font-display text-2xl sm:text-3xl text-amber-200 leading-tight">
              ऑनलाइन मल्टीप्लेयर
            </h1>
            <p className="text-xs text-amber-100/70">Firebase रूम कोड और रीयल-टाइम आर्किटेक्चर</p>
          </div>
        </header>

        {/* Honest Backend Configuration Check — Zero Fake Online Functionality */}
        <section
          className="rounded-2xl border p-5 space-y-3"
          style={{
            backgroundColor: theme.surfaceBg,
            borderColor: status.configured
              ? 'rgba(52, 211, 153, 0.45)'
              : 'rgba(251, 191, 36, 0.45)',
          }}
        >
          <div className="flex items-start gap-3">
            {status.configured ? (
              <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <Info className="w-6 h-6 text-amber-400 shrink-0 mt-0.5" />
            )}
            <div>
              <h2 className="text-base font-bold text-amber-50">
                {status.configured
                  ? 'Firebase सर्वर जुड़ा हुआ है'
                  : 'ऑनलाइन सर्वर कॉन्फ़िगर नहीं है'}
              </h2>
              <p className="text-sm text-amber-100/80 mt-1 leading-relaxed">
                {status.configured
                  ? `प्रोजेक्ट (${status.projectId}) सक्रिय है।`
                  : 'अभी इस ऐप में Firebase बैकएंड कुंजियाँ नहीं जुड़ी हैं, इसलिए नकली ऑनलाइन मैच नहीं दिखाया गया है। नीचे दिया गया रूम आर्किटेक्चर Firebase जोड़ने के लिए तैयार है।'}
              </p>
            </div>
          </div>

          {!status.configured && (
            <div className="p-3 rounded-xl bg-black/30 border border-white/10 text-xs text-amber-200/85 space-y-1.5">
              <div className="font-semibold text-amber-300">आवश्यक Firebase एनवायरनमेंट वेरिएबल:</div>
              <ul className="space-y-1 font-mono text-[11px] text-amber-100/75">
                {status.missingKeys.map((key) => (
                  <li key={key}>• {key}</li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {/* Toggleable Firebase Architecture Blueprint */}
        <section
          className="rounded-2xl border overflow-hidden"
          style={{ backgroundColor: theme.surfaceBg, borderColor: theme.surfaceBorder }}
        >
          <button
            type="button"
            onClick={() => setShowBlueprint((s) => !s)}
            className="w-full p-4 flex items-center justify-between text-left hover:bg-white/5 cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <Database className="w-5 h-5 text-blue-300 shrink-0" />
              <span className="text-sm font-bold text-amber-100">
                Firebase रूम और रूम-कोड आर्किटेक्चर
              </span>
            </div>
            <span className="text-xs text-amber-300">{showBlueprint ? 'छुपाएँ' : 'देखें'}</span>
          </button>

          {showBlueprint && (
            <div className="px-4 pb-4 space-y-3 border-t border-white/10 pt-3">
              <div className="text-xs text-amber-100/80 leading-relaxed">
                ऑनलाइन मोड के लिए <code className="text-amber-300">src/multiplayer/firebaseArchitecture.ts</code> में कमरा बनाने (Create Room), 6-अंकीय रूम कोड (जैसे <span className="font-mono text-amber-200">BHR742</span>) जनरेट करने, कमरा जॉइन करने और Firestore रीयल-टाइम सिंक का पूरा डेटा कॉन्ट्रैक्ट तैयार है।
              </div>

              <div className="space-y-2">
                {FIREBASE_ARCHITECTURE_BLUEPRINT.collections.map((col) => (
                  <div
                    key={col.path}
                    className="p-2.5 rounded-xl bg-black/25 border border-white/10"
                  >
                    <div className="font-mono text-xs text-sky-300">{col.path}</div>
                    <div className="text-xs text-amber-100/75 mt-0.5">{col.purposeHi}</div>
                  </div>
                ))}
              </div>

              <div className="flex items-start gap-2 text-xs text-emerald-200/85 pt-1">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  बैकएंड कॉन्फ़िगर होते ही Firebase Auth + Firestore Security Rules के साथ सुरक्षित रूम-कोड मल्टीप्लेयर सक्रिय किया जा सकता है।
                </span>
              </div>
            </div>
          )}
        </section>

        {/* Immediate Working Offline Play Actions */}
        <section
          className="rounded-2xl border p-4 space-y-3"
          style={{ backgroundColor: theme.surfaceBg, borderColor: theme.surfaceBorder }}
        >
          <h2 className="text-sm font-bold text-amber-200">अभी खेलें (पूर्ण ऑफ़लाइन मोड)</h2>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => onJumpToOffline('computer')}
              className="min-h-[48px] px-3 rounded-xl font-bold text-sm text-[#1C0D00] bg-gradient-to-b from-amber-300 to-amber-500 hover:brightness-105 flex items-center justify-center gap-2 cursor-pointer"
            >
              <Bot className="w-4 h-4 shrink-0" />
              <span>कंप्यूटर मोड</span>
            </button>

            <button
              type="button"
              onClick={() => onJumpToOffline('local')}
              className="min-h-[48px] px-3 rounded-xl font-bold text-sm text-amber-50 bg-emerald-700 hover:bg-emerald-600 flex items-center justify-center gap-2 cursor-pointer"
            >
              <Users className="w-4 h-4 shrink-0" />
              <span>दोस्तों के साथ</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
