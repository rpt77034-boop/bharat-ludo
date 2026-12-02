import React from 'react';
import { BookOpen, X } from 'lucide-react';

interface RulesModalProps {
  onClose: () => void;
}

const RULES_HI = [
  {
    title: '1. गोटी बाहर निकालना',
    body: 'घर (यार्ड) से अपनी गोटी को बाहर निकालने के लिए पासे पर 6 (छक्का) आना आवश्यक है।',
  },
  {
    title: '2. अतिरिक्त बारी (Extra Turn)',
    body: 'पासे पर 6 आने पर, किसी प्रतिद्वंद्वी की गोटी काटने पर, या अपनी गोटी को अंतिम घर पहुँचाने पर एक अतिरिक्त बारी मिलती है।',
  },
  {
    title: '3. लगातार तीन छक्के',
    body: 'क्लासिक भारतीय नियम के अनुसार लगातार 3 बार छक्का आने पर तीसरी बारी रद्द हो जाती है और अगली बारी अगले खिलाड़ी को जाती है।',
  },
  {
    title: '4. सुरक्षित खाने (Safe Cells)',
    body: 'सभी रंगीन शुरुआती खाने और प्रतीक चिह्न (दीया / तारा / चक्र) वाले 8 खाने सुरक्षित होते हैं। यहाँ कोई भी गोटी काटी नहीं जा सकती।',
  },
  {
    title: '5. गोटी काटना और जीतना',
    body: 'असुरक्षित खाने पर प्रतिद्वंद्वी की गोटी पर पहुँचने से वह वापस उसके घर चली जाती है। जो खिलाड़ी सबसे पहले अपनी चारों गोटियाँ सटीक अंक से बीच के घर में पहुँचाता है, वह विजेता बनता है।',
  },
];

export const RulesModal: React.FC<RulesModalProps> = ({ onClose }) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75"
      role="dialog"
      aria-modal="true"
      aria-label="खेल के नियम"
    >
      <div className="w-full max-w-md max-h-[85vh] flex flex-col rounded-2xl bg-[#1D1036] border border-amber-400/40 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-amber-400/20 shrink-0">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-amber-400 shrink-0" />
            <h2 className="font-display text-2xl text-amber-200">क्लासिक लूडो नियम</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="बंद करें"
            className="w-10 h-10 rounded-xl flex items-center justify-center text-amber-100/80 hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto">
          {RULES_HI.map((rule) => (
            <div key={rule.title} className="border-b border-white/10 pb-3 last:border-b-0 last:pb-0">
              <h3 className="text-sm font-bold text-amber-300">{rule.title}</h3>
              <p className="text-sm text-amber-50/85 mt-1 leading-relaxed">{rule.body}</p>
            </div>
          ))}
        </div>

        <div className="p-4 border-t border-amber-400/20 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[44px] rounded-xl font-bold text-[#1A0D00] bg-gradient-to-b from-amber-300 to-amber-500 hover:brightness-105 transition-all cursor-pointer"
          >
            समझ गया
          </button>
        </div>
      </div>
    </div>
  );
};
