import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check, Star, Volume2 } from 'lucide-react';
import { audioManager } from '@/src/audio/audioManager';
import { DARIJA_SYSTEM_TEXT, SYSTEM_AUDIO_ASSETS } from '@/src/audio/audioManifest';
import { BiboCompanion } from '@/src/components/BiboCompanion';
import { CartoonIllustration } from '@/src/components/CartoonIllustration';
import { CelebrationOverlay } from '@/src/components/CelebrationOverlay';
import { VocabWord } from '@/src/types/game';
import { ALL_WORDS } from '@/src/utils/storage';

interface WhatIsThisGameProps {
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

export const WhatIsThisGame: React.FC<WhatIsThisGameProps> = ({
  onWordResult,
  onComplete,
  onBack,
}) => {
  const [round, setRound] = useState(0);
  const [seed, setSeed] = useState(0);
  const [listeningIndex, setListeningIndex] = useState<number | null>(null);
  const [status, setStatus] = useState<'idle' | 'correct' | 'retry'>('idle');
  const [wrongId, setWrongId] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);

  const rounds = useMemo(() => {
    const pool = ALL_WORDS.filter((w) => w.worldId !== 'colors');
    return shuffle(pool).slice(0, TOTAL_ROUNDS);
  }, [seed]);

  const target = rounds[round];

  const choices = useMemo(() => {
    if (!target) return [];
    const distractors = shuffle(
      ALL_WORDS.filter((w) => w.id !== target.id && w.worldId !== 'colors')
    ).slice(0, 2);
    return shuffle([target, ...distractors]);
  }, [target]);

  const playAllChoicesSequentially = async () => {
    for (let i = 0; i < choices.length; i++) {
      setListeningIndex(i);
      await audioManager.runSequence(
        [
          { type: 'english', text: choices[i].english, url: choices[i].audio.english },
          { type: 'pause', ms: 280 },
        ],
        i === 0
      );
    }
    setListeningIndex(null);
  };

  useEffect(() => {
    if (!target || finished) return;
    let active = true;
    const intro = async () => {
      await audioManager.runSequence([
        {
          type: 'darija',
          text: DARIJA_SYSTEM_TEXT.gameWhatIsThisPrompt,
          url: SYSTEM_AUDIO_ASSETS.gameWhatIsThisPrompt,
        },
      ]);
      if (active) {
        await playAllChoicesSequentially();
      }
    };
    intro();
    return () => {
      active = false;
    };
  }, [target, finished]);

  const handleHearChoice = (word: VocabWord, idx: number) => {
    audioManager.unlockFromUserGesture();
    setListeningIndex(idx);
    audioManager.playEnglish(word.english, word.audio.english).finally(() => {
      setListeningIndex(null);
    });
  };

  const handleSelectChoice = async (word: VocabWord) => {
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
        { type: 'english', text: word.english, url: word.audio.english },
      ]);
    }
  };

  if (!target) return null;

  const buttonColors = ['bg-sky-500', 'bg-violet-500', 'bg-rose-500'];

  return (
    <div className="min-h-screen bg-[#FFF1F2] px-4 py-5 sm:px-6">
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
                ? 'جرب مرة أخرى! سمع مزيان!'
                : DARIJA_SYSTEM_TEXT.gameWhatIsThisPrompt
          }
          mood={status === 'correct' ? 'celebrate' : 'welcome'}
          onSpeak={playAllChoicesSequentially}
        />

        {/* Mystery Illustration */}
        <div className="flex justify-center">
          <div className="bg-white border-4 border-[#1E3A5F] rounded-[2.5rem] p-6 sm:p-8 shadow-[0_8px_0_#E2D5BE] flex flex-col items-center gap-2">
            <CartoonIllustration wordId={target.id} className="w-40 h-40 sm:w-48 sm:h-48 animate-float-slow" />
            <p className="font-darija text-xl font-bold text-slate-500" dir="rtl">
              {target.darija}
            </p>
          </div>
        </div>

        {/* 3 Spoken Audio Choices (No reading needed!) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {choices.map((choice, idx) => {
            const isWin = status === 'correct' && choice.id === target.id;
            const isWrong = wrongId === choice.id;
            const isSpeaking = listeningIndex === idx;

            return (
              <div
                key={choice.id}
                className={`rounded-3xl border-4 border-[#1E3A5F] p-3 flex items-center gap-3 transition-all ${
                  isWin
                    ? 'bg-emerald-200 shadow-[0_6px_0_#16A34A]'
                    : isWrong
                      ? 'bg-amber-100 animate-gentle-wiggle'
                      : isSpeaking
                        ? 'bg-amber-200 shadow-[0_6px_0_#FF8A00] scale-[1.03]'
                        : 'bg-white shadow-[0_6px_0_#1E3A5F]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleHearChoice(choice, idx)}
                  className={`w-16 h-16 shrink-0 rounded-2xl ${buttonColors[idx % 3]} text-white border-3 border-[#1E3A5F] flex items-center justify-center cursor-pointer active:scale-95`}
                  aria-label={`Hear option ${idx + 1}`}
                >
                  <Volume2 className="w-8 h-8" />
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectChoice(choice)}
                  className="flex-1 min-h-[64px] rounded-2xl bg-slate-50 hover:bg-emerald-50 border-2 border-slate-200 px-3 flex items-center justify-between gap-2 cursor-pointer"
                >
                  <span className="font-display text-xl font-bold text-[#1E3A5F] uppercase">
                    {choice.english}
                  </span>
                  <span className="w-10 h-10 rounded-xl bg-[#22C55E] text-white flex items-center justify-center shrink-0">
                    <Check className="w-6 h-6" />
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {finished && (
        <CelebrationOverlay
          titleDarija="هايل! عرفتي كلشي!"
          titleEnglish="Amazing listening skills!"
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
