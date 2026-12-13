import React, { useEffect, useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, Volume2 } from 'lucide-react';
import { audioManager } from '@/src/audio/audioManager';
import { DARIJA_SYSTEM_TEXT, SYSTEM_AUDIO_ASSETS } from '@/src/audio/audioManifest';
import { BiboCompanion } from '@/src/components/BiboCompanion';
import { CartoonIllustration } from '@/src/components/CartoonIllustration';
import { WORLDS } from '@/src/utils/storage';

interface ListenAndLearnGameProps {
  onComplete: (stars: number) => void;
  onBack: () => void;
}

export const ListenAndLearnGame: React.FC<ListenAndLearnGameProps> = ({
  onComplete,
  onBack,
}) => {
  const [worldIdx, setWorldIdx] = useState(0);
  const [wordIdx, setWordIdx] = useState(0);
  const [listenedIds, setListenedIds] = useState<Set<string>>(new Set());

  const world = WORLDS[worldIdx];
  const word = world.words[wordIdx];

  useEffect(() => {
    audioManager.playSystemDarija('gameListenPrompt', DARIJA_SYSTEM_TEXT.gameListenPrompt);
  }, []);

  const playCurrentWord = () => {
    audioManager.playSfx('pop');
    audioManager.playEnglish(word.english, word.audio.english);
    setListenedIds((prev) => {
      const next = new Set(prev);
      next.add(word.id);
      return next;
    });
  };

  const playBothLanguages = () => {
    audioManager.playSfx('pop');
    audioManager.playDarija(word.darijaAssoc, word.audio.darijaAssoc, word.english);
    setListenedIds((prev) => {
      const next = new Set(prev);
      next.add(word.id);
      return next;
    });
  };

  const nextCard = () => {
    audioManager.playSfx('pop');
    if (wordIdx + 1 < world.words.length) {
      setWordIdx(wordIdx + 1);
    } else {
      const nextW = (worldIdx + 1) % WORLDS.length;
      setWorldIdx(nextW);
      setWordIdx(0);
    }
  };

  const prevCard = () => {
    audioManager.playSfx('pop');
    if (wordIdx > 0) {
      setWordIdx(wordIdx - 1);
    } else {
      const prevW = (worldIdx - 1 + WORLDS.length) % WORLDS.length;
      setWorldIdx(prevW);
      setWordIdx(WORLDS[prevW].words.length - 1);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF7ED] px-4 py-5 sm:px-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => {
              audioManager.stopAll();
              if (listenedIds.size >= 3) {
                onComplete(2);
              } else {
                onBack();
              }
            }}
            className="min-h-[48px] px-4 rounded-2xl bg-white border-3 border-[#1E3A5F] shadow-[0_4px_0_#1E3A5F] flex items-center gap-2 font-display font-bold text-[#1E3A5F] cursor-pointer"
          >
            <ArrowLeft className="w-6 h-6" />
            <span>{listenedIds.size >= 3 ? 'Finish (+2 Stars)' : 'Games'}</span>
          </button>

          {/* World switcher */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {WORLDS.map((w, idx) => (
              <button
                key={w.id}
                type="button"
                onClick={() => {
                  setWorldIdx(idx);
                  setWordIdx(0);
                  audioManager.playSfx('pop');
                }}
                className={`min-h-[44px] px-4 rounded-2xl font-display font-bold text-sm border-2 border-[#1E3A5F] whitespace-nowrap shrink-0 cursor-pointer ${
                  idx === worldIdx ? 'bg-[#FF8A00] text-white' : 'bg-white text-[#1E3A5F]'
                }`}
              >
                {w.englishTitle}
              </button>
            ))}
          </div>
        </div>

        <BiboCompanion
          darijaText={word.darijaAssoc}
          onSpeak={playBothLanguages}
        />

        <div className="flex items-center justify-center gap-3 sm:gap-6">
          <button
            type="button"
            onClick={prevCard}
            className="min-h-[64px] min-w-[56px] rounded-3xl bg-white border-4 border-[#1E3A5F] shadow-[0_5px_0_#1E3A5F] active:translate-y-1 flex items-center justify-center cursor-pointer"
            aria-label="Previous picture"
          >
            <ChevronLeft className="w-8 h-8 text-[#1E3A5F]" />
          </button>

          <button
            type="button"
            onClick={playCurrentWord}
            className="flex-1 max-w-md bg-white border-4 border-[#1E3A5F] rounded-[2.5rem] p-6 sm:p-10 shadow-[0_10px_0_#E2D5BE] active:scale-[0.98] transition-transform flex flex-col items-center gap-4 cursor-pointer"
          >
            <CartoonIllustration wordId={word.id} className="w-44 h-44 sm:w-56 sm:h-56 animate-float-slow" />
            <p className="font-display text-4xl sm:text-5xl font-bold text-[#0284C7] uppercase">
              {word.english}
            </p>
            <p className="font-darija text-2xl font-extrabold text-slate-700" dir="rtl">
              {word.darija}
            </p>
            <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#22C55E] text-white font-display font-bold text-lg border-2 border-[#1E3A5F]">
              <Volume2 className="w-6 h-6" />
              Tap to Replay
            </span>
          </button>

          <button
            type="button"
            onClick={nextCard}
            className="min-h-[64px] min-w-[56px] rounded-3xl bg-white border-4 border-[#1E3A5F] shadow-[0_5px_0_#1E3A5F] active:translate-y-1 flex items-center justify-center cursor-pointer"
            aria-label="Next picture"
          >
            <ChevronRight className="w-8 h-8 text-[#1E3A5F]" />
          </button>
        </div>
      </div>
    </div>
  );
};
