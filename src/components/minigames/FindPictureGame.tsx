import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Star, Volume2 } from 'lucide-react';
import { audioManager } from '@/src/audio/audioManager';
import { DARIJA_SYSTEM_TEXT, SYSTEM_AUDIO_ASSETS } from '@/src/audio/audioManifest';
import { BiboCompanion } from '@/src/components/BiboCompanion';
import { CartoonIllustration } from '@/src/components/CartoonIllustration';
import { CelebrationOverlay } from '@/src/components/CelebrationOverlay';
import { VocabWord } from '@/src/types/game';
import { ALL_WORDS } from '@/src/utils/storage';

interface FindPictureGameProps {
  onWordResult: (wordId: string, correct: boolean) => void;
  onComplete: (stars: number) => void;
  onBack: () => void;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const TOTAL_ROUNDS = 5;

export const FindPictureGame: React.FC<FindPictureGameProps> = ({
  onWordResult,
  onComplete,
  onBack,
}) => {
  const [round, setRound] = useState(0);
  const [seed, setSeed] = useState(0);
  const [status, setStatus] = useState<'idle' | 'correct' | 'retry'>('idle');
  const [wrongId, setWrongId] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);

  const rounds = useMemo(() => {
    const pool = ALL_WORDS.filter((w) => w.worldId !== 'colors');
    return shuffle(pool).slice(0, TOTAL_ROUNDS);
  }, [seed]);

  const target = rounds[round];

  const options = useMemo(() => {
    if (!target) return [];
    const others = shuffle(
      ALL_WORDS.filter((w) => w.id !== target.id && w.worldId !== 'colors')
    ).slice(0, 3);
    return shuffle([target, ...others]);
  }, [target]);

  useEffect(() => {
    if (!target || finished) return;
    audioManager.runSequence([
      { type: 'darija', text: DARIJA_SYSTEM_TEXT.lookAtPictures },
      { type: 'pause', ms: 250 },
      { type: 'darija', text: target.darijaFindPrompt, url: target.audio.darijaFind },
      { type: 'pause', ms: 220 },
      { type: 'english', text: target.english, url: target.audio.english },
    ]);
  }, [target, finished]);

  const handleTap = async (word: VocabWord) => {
    if (!target || status === 'correct') return;
    audioManager.unlockFromUserGesture();
    if (word.id === target.id) {
      setStatus('correct');
      setWrongId(null);
      onWordResult(target.id, true);
      await audioManager.runSequence([
        { type: 'sfx', sfx: 'correct' },
        { type: 'darija', text: target.darijaBravo },
        { type: 'pause', ms: 200 },
        { type: 'english', text: target.english, url: target.audio.english },
      ]);
      setStatus('idle');
      if (round + 1 < TOTAL_ROUNDS) {
        setRound((r) => r + 1);
      } else {
        setFinished(true);
      }
    } else {
      setStatus('retry');
      setWrongId(word.id);
      onWordResult(target.id, false);
      await audioManager.runSequence([
        { type: 'sfx', sfx: 'wrong' },
        { type: 'darija', text: DARIJA_SYSTEM_TEXT.biboRetry },
        { type: 'pause', ms: 200 },
        { type: 'english', text: `That's ${word.english}. Find ${target.english}!`, url: target.audio.english },
      ]);
    }
  };

  if (!target) return null;

  return (
    <div className="min-h-screen bg-[#EFF6FF] px-4 py-5 sm:px-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => {
              audioManager.stopAll();
              onBack();
            }}
            className="min-h-[48px] px-4 rounded-2xl bg-white border-3 border-[#1E3A5F] shadow-[0_4px_0_#1E3A5F] flex items-center gap-2 font-display font-bold text-[#1E3A5F] cursor-pointer"
          >
            <ArrowLeft className="w-6 h-6" />
            <span>Games</span>
          </button>

          <div className="flex items-center gap-2">
            {Array.from({ length: TOTAL_ROUNDS }).map((_, i) => (
              <Star
                key={i}
                className={`w-7 h-7 ${
                  i < round || finished ? 'fill-amber-400 text-[#1E3A5F]' : 'text-slate-300'
                }`}
              />
            ))}
          </div>
        </div>

        <BiboCompanion
          darijaText={
            status === 'correct'
              ? target.darijaBravo
              : status === 'retry'
                ? target.darijaRetryPrompt
                : DARIJA_SYSTEM_TEXT.gameFindPrompt
          }
          mood={status === 'correct' ? 'celebrate' : 'welcome'}
          onSpeak={() =>
            audioManager.playDarija(
              target.darijaFindPrompt,
              SYSTEM_AUDIO_ASSETS.gameFindPrompt,
              target.english
            )
          }
        />

        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => audioManager.playEnglish(target.english, target.audio.english)}
            className="min-h-[64px] px-8 rounded-3xl bg-[#FF8A00] hover:bg-[#F57C00] text-white border-4 border-[#1E3A5F] shadow-[0_6px_0_#1E3A5F] active:translate-y-1 flex items-center gap-3 font-display text-3xl font-bold uppercase cursor-pointer"
          >
            <Volume2 className="w-8 h-8" />
            <span>{target.english}</span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:gap-6">
          {options.map((opt) => {
            const isWin = status === 'correct' && opt.id === target.id;
            const isWrong = wrongId === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleTap(opt)}
                className={`min-h-[165px] sm:min-h-[210px] rounded-[2rem] border-4 border-[#1E3A5F] p-5 flex flex-col items-center justify-center gap-2 transition-all cursor-pointer ${
                  isWin
                    ? 'bg-emerald-100 shadow-[0_8px_0_#16A34A] scale-[1.03]'
                    : isWrong
                      ? 'bg-amber-50 animate-gentle-wiggle'
                      : 'bg-white hover:bg-amber-50/40 shadow-[0_8px_0_#1E3A5F] active:translate-y-1'
                }`}
              >
                <CartoonIllustration wordId={opt.id} className="w-28 h-28 sm:w-36 sm:h-36" />
                {isWin && (
                  <span className="inline-flex items-center gap-1 font-display font-bold text-xl text-emerald-700">
                    <CheckCircle2 className="w-6 h-6" />
                    {opt.english}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {finished && (
        <CelebrationOverlay
          titleDarija="برافو عليك! لقيتيهم كاملين!"
          titleEnglish="You found every picture!"
          starsEarned={3}
          onContinue={() => onComplete(3)}
          onReplay={() => {
            setFinished(false);
            setRound(0);
            setSeed((s) => s + 1);
          }}
        />
      )}
    </div>
  );
};
