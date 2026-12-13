import React from 'react';
import { ArrowLeft, Award, Lock, Star } from 'lucide-react';
import { audioManager } from '@/src/audio/audioManager';
import { BiboCompanion } from '@/src/components/BiboCompanion';
import { CartoonIllustration } from '@/src/components/CartoonIllustration';
import { ChildProgressState } from '@/src/types/game';
import { getWorldProgressSummary, STICKERS, WORLDS } from '@/src/utils/storage';

interface RewardsAlbumViewProps {
  progress: ChildProgressState;
  onBack: () => void;
}

export const RewardsAlbumView: React.FC<RewardsAlbumViewProps> = ({ progress, onBack }) => {
  return (
    <div className="min-h-screen bg-[#FFF9EE] px-4 py-5 sm:px-6 sm:py-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => {
              audioManager.playSfx('pop');
              onBack();
            }}
            className="min-h-[52px] px-5 rounded-2xl bg-white border-3 border-[#1E3A5F] shadow-[0_4px_0_#1E3A5F] flex items-center gap-2 font-display font-bold text-[#1E3A5F] cursor-pointer"
          >
            <ArrowLeft className="w-6 h-6" />
            <span>Home</span>
          </button>

          <div className="min-h-[52px] px-5 rounded-2xl bg-amber-300 border-3 border-[#1E3A5F] flex items-center gap-2 font-display text-xl font-bold text-[#1E3A5F] tabular-nums">
            <Star className="w-6 h-6 fill-white text-[#1E3A5F]" />
            <span>{progress.stars} Stars</span>
          </div>
        </div>

        <BiboCompanion
          darijaText="شوف النجوم والملصقات اللي ربحتي!"
          mood="celebrate"
          onSpeak={() =>
            audioManager.playDarija('شوف النجوم والملصقات اللي ربحتي!')
          }
        />

        {/* Sticker Collection */}
        <div>
          <h2 className="font-display text-2xl font-bold text-[#1E3A5F] mb-4">
            My Sticker Book
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-5">
            {STICKERS.map((sticker) => {
              const unlocked =
                progress.unlockedStickers.includes(sticker.id) ||
                progress.stars >= sticker.requiredStars;

              return (
                <button
                  key={sticker.id}
                  type="button"
                  onClick={() => {
                    if (unlocked) {
                      audioManager.playSfx('star');
                      audioManager.playEnglish(sticker.titleEn);
                    } else {
                      audioManager.playSfx('pop');
                    }
                  }}
                  className={`rounded-[2rem] border-4 border-[#1E3A5F] p-5 flex flex-col items-center gap-2 text-center transition-transform cursor-pointer ${
                    unlocked
                      ? 'bg-white shadow-[0_7px_0_#FBBF24] active:translate-y-1'
                      : 'bg-slate-100 opacity-75'
                  }`}
                >
                  <div className="relative">
                    <div className={unlocked ? '' : 'grayscale opacity-40'}>
                      <CartoonIllustration
                        wordId={sticker.iconKey}
                        className="w-24 h-24 sm:w-28 sm:h-28"
                      />
                    </div>
                    {!unlocked && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-11 h-11 rounded-full bg-white/90 border-2 border-[#1E3A5F] flex items-center justify-center">
                          <Lock className="w-5 h-5 text-[#1E3A5F]" />
                        </div>
                      </div>
                    )}
                  </div>

                  <p className="font-display text-lg font-bold text-[#1E3A5F]">
                    {sticker.titleEn}
                  </p>
                  <p className="font-darija text-base font-bold text-slate-600" dir="rtl">
                    {sticker.titleDarija}
                  </p>
                  {!unlocked && (
                    <span className="text-xs font-bold text-amber-700 tabular-nums">
                      {sticker.requiredStars} stars needed
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* World Trophies */}
        <div>
          <h2 className="font-display text-2xl font-bold text-[#1E3A5F] mb-4">
            World Badges
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {WORLDS.map((world) => {
              const summary = getWorldProgressSummary(progress, world.id);
              return (
                <div
                  key={world.id}
                  className={`rounded-3xl border-3 border-[#1E3A5F] p-4 flex flex-col items-center gap-2 text-center ${
                    summary.isCompleted ? 'bg-emerald-100' : 'bg-white'
                  }`}
                >
                  <Award
                    className={`w-10 h-10 ${
                      summary.isCompleted ? 'text-amber-500' : 'text-slate-300'
                    }`}
                  />
                  <p className="font-display font-bold text-[#1E3A5F]">
                    {world.englishTitle}
                  </p>
                  <p className="text-xs font-bold text-slate-600 tabular-nums">
                    {summary.learnedCount} / {summary.totalCount} words
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
