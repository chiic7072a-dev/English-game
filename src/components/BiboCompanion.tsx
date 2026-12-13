import React, { useEffect, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { audioManager } from '@/src/audio/audioManager';

interface BiboCompanionProps {
  darijaText: string;
  englishHint?: string;
  mood?: 'welcome' | 'celebrate';
  onSpeak?: () => void;
  size?: 'sm' | 'md' | 'lg';
}

const WELCOME_IMG = '/src/assets/images/bibo_mascot_welcome_1797091191591.jpg';
const CELEBRATE_IMG = '/src/assets/images/bibo_mascot_celebrate_1797091191032.jpg';

export const BiboCompanion: React.FC<BiboCompanionProps> = ({
  darijaText,
  englishHint,
  mood = 'welcome',
  onSpeak,
  size = 'md',
}) => {
  const [imgError, setImgError] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    return audioManager.subscribe((state) => {
      setIsSpeaking(state.isSpeaking);
    });
  }, []);

  const imgSrc = mood === 'celebrate' ? CELEBRATE_IMG : WELCOME_IMG;
  const avatarSize =
    size === 'lg'
      ? 'w-28 h-28 sm:w-36 sm:h-36'
      : size === 'sm'
        ? 'w-16 h-16 sm:w-20 sm:h-20'
        : 'w-20 h-20 sm:w-24 sm:h-24';

  const motionClass =
    mood === 'celebrate'
      ? 'animate-bibo-jump'
      : isSpeaking
        ? 'animate-bibo-talk'
        : '';

  return (
    <div className="flex flex-col sm:flex-row items-center gap-4 w-full">
      <button
        type="button"
        onClick={() => {
          audioManager.unlockFromUserGesture();
          onSpeak?.();
        }}
        className={`relative shrink-0 rounded-3xl overflow-hidden border-4 border-[#1E3A5F] bg-[#FFF4DC] shadow-[0_6px_0_#1E3A5F] active:translate-y-1 active:shadow-[0_2px_0_#1E3A5F] transition-transform cursor-pointer ${avatarSize} ${motionClass}`}
        aria-label="Hear Bibo"
      >
        {!imgError ? (
          <img
            src={imgSrc}
            alt="Bibo the bird mascot"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-sky-200 font-display font-bold text-[#1E3A5F] text-lg">
            BIBO
          </div>
        )}

        {/* Synchronized Animated Talking Mouth / Beak Indicator while Bibo speaks */}
        {isSpeaking && (
          <div className="absolute bottom-1.5 right-1.5 w-8 h-8 rounded-full bg-[#FF8A00] border-2 border-[#1E3A5F] flex items-center justify-center shadow-sm">
            <svg viewBox="0 0 24 24" className="w-5 h-5">
              <ellipse
                cx="12"
                cy="12"
                rx="6"
                ry="5"
                fill="#FFFFFF"
                className="animate-bibo-mouth"
              />
            </svg>
          </div>
        )}
      </button>

      <div
        className={`relative flex-1 bg-white border-4 border-[#1E3A5F] rounded-3xl px-5 py-4 shadow-[0_5px_0_#E2D5BE] flex items-center justify-between gap-3 w-full transition-transform ${
          isSpeaking ? 'ring-4 ring-amber-300/70' : ''
        }`}
      >
        <div className="flex-1 text-right" dir="rtl">
          <p className="font-darija text-xl sm:text-2xl font-extrabold text-[#1E293B] leading-snug">
            {darijaText}
          </p>
          {englishHint && (
            <p className="font-display text-base sm:text-lg font-bold text-[#0284C7] mt-1 text-left" dir="ltr">
              {englishHint}
            </p>
          )}
        </div>

        {onSpeak && (
          <button
            type="button"
            onClick={() => {
              audioManager.unlockFromUserGesture();
              onSpeak();
            }}
            className={`shrink-0 w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-[#FF8A00] hover:bg-[#F57C00] text-white border-2 border-[#1E3A5F] shadow-[0_4px_0_#1E3A5F] active:translate-y-1 active:shadow-[0_1px_0_#1E3A5F] flex items-center justify-center transition-all cursor-pointer ${
              isSpeaking ? 'scale-105' : ''
            }`}
            aria-label="Replay voice"
          >
            <Volume2 className="w-6 h-6 sm:w-7 sm:h-7" />
          </button>
        )}
      </div>
    </div>
  );
};
