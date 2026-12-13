import React, { useEffect, useState } from 'react';
import { Star, ArrowRight, RotateCcw } from 'lucide-react';
import { audioManager } from '@/src/audio/audioManager';

interface CelebrationOverlayProps {
  titleDarija: string;
  titleEnglish: string;
  starsEarned: number;
  onContinue: () => void;
  onReplay?: () => void;
}

const CELEBRATE_IMG = '/src/assets/images/bibo_mascot_celebrate_1797091191032.jpg';

export const CelebrationOverlay: React.FC<CelebrationOverlayProps> = ({
  titleDarija,
  titleEnglish,
  starsEarned,
  onContinue,
  onReplay,
}) => {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    audioManager.playSfx('completeChallenge');
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-[#FFF9EE] border-4 border-[#1E3A5F] rounded-[2rem] p-6 sm:p-8 shadow-[0_10px_0_#1E3A5F] text-center">
        <div className="mx-auto w-36 h-36 rounded-3xl overflow-hidden border-4 border-[#1E3A5F] bg-white shadow-[0_5px_0_#E2D5BE] mb-5">
          {!imgError ? (
            <img
              src={CELEBRATE_IMG}
              alt="Bibo celebrating"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-amber-100 flex items-center justify-center font-display text-2xl font-bold text-[#1E3A5F]">
              BRAVO!
            </div>
          )}
        </div>

        <h2 className="font-darija text-2xl sm:text-3xl font-extrabold text-[#1E293B]" dir="rtl">
          {titleDarija}
        </h2>
        <p className="font-display text-xl sm:text-2xl font-bold text-[#0284C7] mt-1">
          {titleEnglish}
        </p>

        <div className="my-5 flex items-center justify-center gap-3">
          {Array.from({ length: Math.min(starsEarned, 3) }).map((_, idx) => (
            <div
              key={idx}
              className="w-12 h-12 rounded-2xl bg-amber-300 border-3 border-[#1E3A5F] flex items-center justify-center shadow-[0_3px_0_#1E3A5F]"
            >
              <Star className="w-7 h-7 fill-white text-[#1E3A5F]" />
            </div>
          ))}
        </div>
        <p className="font-display text-lg font-bold text-amber-700 mb-6">
          +{starsEarned} Stars
        </p>

        <div className="flex flex-col sm:flex-row gap-3">
          {onReplay && (
            <button
              type="button"
              onClick={onReplay}
              className="flex-1 min-h-[56px] rounded-2xl bg-white hover:bg-slate-50 text-[#1E3A5F] font-display text-lg font-bold border-3 border-[#1E3A5F] shadow-[0_4px_0_#1E3A5F] active:translate-y-1 active:shadow-[0_1px_0_#1E3A5F] flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-5 h-5" />
              <span>Play Again</span>
            </button>
          )}
          <button
            type="button"
            onClick={onContinue}
            className="flex-1 min-h-[56px] rounded-2xl bg-[#22C55E] hover:bg-[#16A34A] text-white font-display text-xl font-bold border-3 border-[#1E3A5F] shadow-[0_4px_0_#1E3A5F] active:translate-y-1 active:shadow-[0_1px_0_#1E3A5F] flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Continue</span>
            <ArrowRight className="w-6 h-6" />
          </button>
        </div>
      </div>
    </div>
  );
};
