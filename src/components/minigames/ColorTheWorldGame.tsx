import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Paintbrush, Star } from 'lucide-react';
import { audioManager } from '@/src/audio/audioManager';
import { DARIJA_SYSTEM_TEXT, SYSTEM_AUDIO_ASSETS } from '@/src/audio/audioManifest';
import { BiboCompanion } from '@/src/components/BiboCompanion';
import { CartoonIllustration } from '@/src/components/CartoonIllustration';
import { CelebrationOverlay } from '@/src/components/CelebrationOverlay';
import { WORLDS } from '@/src/utils/storage';

interface ColorTheWorldGameProps {
  onWordResult: (wordId: string, correct: boolean) => void;
  onComplete: (stars: number) => void;
  onBack: () => void;
}

const COLORABLE_ITEMS = ['car', 'apple', 'ball', 'cup', 'shoes', 'cat'];

export const ColorTheWorldGame: React.FC<ColorTheWorldGameProps> = ({
  onWordResult,
  onComplete,
  onBack,
}) => {
  const colorWords = useMemo(
    () => WORLDS.find((w) => w.id === 'colors')?.words || [],
    []
  );

  const [round, setRound] = useState(0);
  const [appliedColor, setAppliedColor] = useState<string>('#E2E8F0');
  const [status, setStatus] = useState<'idle' | 'correct' | 'retry'>('idle');
  const [finished, setFinished] = useState(false);

  const rounds = useMemo(() => {
    return [...colorWords].sort(() => Math.random() - 0.5).slice(0, 5);
  }, [colorWords]);

  const targetColorWord = rounds[round];
  const objectId = COLORABLE_ITEMS[round % COLORABLE_ITEMS.length];

  useEffect(() => {
    if (!targetColorWord || finished) return;
    setAppliedColor('#E2E8F0');
    audioManager.playDarija(
      `لونها ب ${targetColorWord.english.toUpperCase()}!`,
      SYSTEM_AUDIO_ASSETS.gameColorWorldPrompt,
      targetColorWord.english
    );
  }, [targetColorWord, finished]);

  const handlePaintTap = (chosenColorWord: (typeof colorWords)[number]) => {
    if (!targetColorWord || status === 'correct') return;
    audioManager.playSfx('paint');
    setAppliedColor(chosenColorWord.colorHex || '#EF4444');
    audioManager.playEnglish(chosenColorWord.english, chosenColorWord.audio.english);

    if (chosenColorWord.id === targetColorWord.id) {
      setStatus('correct');
      onWordResult(targetColorWord.id, true);
      setTimeout(() => {
        audioManager.playSfx('success');
        audioManager.playDarija(targetColorWord.darijaBravo, undefined, targetColorWord.english);
      }, 300);

      setTimeout(() => {
        setStatus('idle');
        if (round + 1 < rounds.length) {
          setRound((r) => r + 1);
        } else {
          setFinished(true);
        }
      }, 1500);
    } else {
      setStatus('retry');
      onWordResult(targetColorWord.id, false);
    }
  };

  if (!targetColorWord) return null;

  return (
    <div className="min-h-screen bg-[#FDF2F8] px-4 py-5 sm:px-6">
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
            {Array.from({ length: rounds.length }).map((_, i) => (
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
              ? targetColorWord.darijaBravo
              : status === 'retry'
                ? `جرب مرة أخرى! فين هو ${targetColorWord.english.toUpperCase()}؟`
                : `لون الصورة باللون ${targetColorWord.darija} (${targetColorWord.english.toUpperCase()})!`
          }
          mood={status === 'correct' ? 'celebrate' : 'welcome'}
          onSpeak={() =>
            audioManager.playDarija(
              DARIJA_SYSTEM_TEXT.gameColorWorldPrompt,
              SYSTEM_AUDIO_ASSETS.gameColorWorldPrompt,
              targetColorWord.english
            )
          }
        />

        {/* Coloring Canvas */}
        <div className="flex justify-center">
          <div className="bg-white border-4 border-[#1E3A5F] rounded-[2.5rem] p-6 sm:p-8 shadow-[0_8px_0_#E2D5BE] flex flex-col items-center gap-3">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-500">
              <Paintbrush className="w-5 h-5 text-[#EC4899]" />
              <span className="font-display text-2xl font-bold uppercase text-[#1E3A5F]">
                {targetColorWord.english}
              </span>
            </div>
            <CartoonIllustration
              wordId={objectId}
              tintColor={appliedColor}
              className="w-44 h-44 sm:w-52 sm:h-52 transition-transform"
            />
          </div>
        </div>

        {/* Paint Bucket Buttons */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 sm:gap-4">
          {colorWords.map((cw) => (
            <button
              key={cw.id}
              type="button"
              onClick={() => handlePaintTap(cw)}
              className="min-h-[88px] rounded-3xl border-4 border-[#1E3A5F] p-3 flex flex-col items-center justify-center gap-1.5 shadow-[0_5px_0_#1E3A5F] active:translate-y-1 active:shadow-[0_1px_0_#1E3A5F] bg-white cursor-pointer"
            >
              <span
                className="w-11 h-11 rounded-full border-3 border-[#1E3A5F]"
                style={{ backgroundColor: cw.colorHex }}
              />
              <span className="font-display text-sm font-bold text-[#1E3A5F] uppercase">
                {cw.english}
              </span>
            </button>
          ))}
        </div>
      </div>

      {finished && (
        <CelebrationOverlay
          titleDarija="فنان رائع! لونت كلشي!"
          titleEnglish="What a colorful world!"
          starsEarned={3}
          onContinue={() => onComplete(3)}
          onReplay={() => {
            setFinished(false);
            setRound(0);
            setAppliedColor('#E2E8F0');
          }}
        />
      )}
    </div>
  );
};
