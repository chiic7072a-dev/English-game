import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, Play, Volume2 } from 'lucide-react';
import { audioManager } from '@/src/audio/audioManager';
import { CartoonIllustration } from '@/src/components/CartoonIllustration';
import { ChildProgressState, VocabWord, WorldCategory } from '@/src/types/game';

interface WorldDetailViewProps {
  world: WorldCategory;
  progress: ChildProgressState;
  onStartLesson: (words: VocabWord[]) => void;
  onBack: () => void;
}

export const WorldDetailView: React.FC<WorldDetailViewProps> = ({
  world,
  progress,
  onStartLesson,
  onBack,
}) => {
  const [bannerError, setBannerError] = useState(false);

  const handleStartSmartLesson = () => {
    audioManager.playSfx('pop');
    const maxLen = progress.settings.lessonLengthWords;
    // Prioritize unlearned words first, then fill up to lessonLengthWords
    const unlearned = world.words.filter((w) => !progress.words[w.id]?.learned);
    const learned = world.words.filter((w) => progress.words[w.id]?.learned);
    const selected = [...unlearned, ...learned].slice(0, Math.min(maxLen, world.words.length));
    onStartLesson(selected);
  };

  return (
    <div
      className="min-h-screen px-4 py-5 sm:px-6 sm:py-8"
      style={{ backgroundColor: world.themeBg }}
    >
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => {
              audioManager.playSfx('pop');
              onBack();
            }}
            className="min-h-[52px] px-5 rounded-2xl bg-white border-3 border-[#1E3A5F] shadow-[0_4px_0_#1E3A5F] active:translate-y-1 active:shadow-[0_1px_0_#1E3A5F] flex items-center gap-2 font-display font-bold text-[#1E3A5F] cursor-pointer"
          >
            <ArrowLeft className="w-6 h-6" />
            <span>Home</span>
          </button>

          <div className="text-right" dir="rtl">
            <h1 className="font-darija text-2xl sm:text-3xl font-extrabold text-[#1E293B]">
              {world.darijaTitle}
            </h1>
            <p className="font-display text-base sm:text-lg font-bold text-slate-600" dir="ltr">
              {world.englishTitle}
            </p>
          </div>
        </div>

        {/* Hero World Banner & Big Start Lesson Button */}
        <div className="bg-white border-4 border-[#1E3A5F] rounded-[2rem] p-5 sm:p-6 shadow-[0_8px_0_#E2D5BE] grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          {world.bannerImage && !bannerError ? (
            <div className="md:col-span-5 rounded-2xl overflow-hidden border-3 border-[#1E3A5F] aspect-[4/3]">
              <img
                src={world.bannerImage}
                alt={world.englishTitle}
                referrerPolicy="no-referrer"
                onError={() => setBannerError(true)}
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <div
              className="md:col-span-5 rounded-2xl border-3 border-[#1E3A5F] aspect-[4/3] flex items-center justify-center p-6"
              style={{ backgroundColor: world.themeBg }}
            >
              <CartoonIllustration wordId={world.words[0].id} className="w-36 h-36" />
            </div>
          )}

          <div className="md:col-span-7 flex flex-col items-center md:items-start text-center md:text-left gap-4">
            <div dir="rtl" className="w-full md:text-right">
              <p className="font-darija text-2xl sm:text-3xl font-extrabold text-[#1E293B]">
                يالله نتعلمو كلمات جداد مع بيبو!
              </p>
              <p className="font-display text-lg font-bold text-slate-500 mt-1" dir="ltr">
                Tap PLAY to start a {Math.min(progress.settings.lessonLengthWords, world.words.length)}-word adventure
              </p>
            </div>

            <button
              type="button"
              onClick={handleStartSmartLesson}
              className="w-full sm:w-auto min-h-[68px] px-10 rounded-3xl bg-[#FF8A00] hover:bg-[#F57C00] text-white font-display text-2xl sm:text-3xl font-bold border-4 border-[#1E3A5F] shadow-[0_6px_0_#1E3A5F] active:translate-y-1 active:shadow-[0_2px_0_#1E3A5F] flex items-center justify-center gap-3 cursor-pointer"
            >
              <Play className="w-8 h-8 fill-white" />
              <span>START LESSON</span>
            </button>
          </div>
        </div>

        {/* Tap-to-Hear Word Exploration Grid */}
        <div>
          <h2 className="font-darija text-xl font-extrabold text-[#1E293B] mb-3 text-right" dir="rtl">
            ورك على أي صورة باش تسمعها:
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {world.words.map((word) => {
              const isLearned = !!progress.words[word.id]?.learned;
              return (
                <button
                  key={word.id}
                  type="button"
                  onClick={() => {
                    audioManager.playSfx('pop');
                    audioManager.playDarija(word.darijaAssoc, word.audio.darijaAssoc, word.english);
                  }}
                  className="relative bg-white hover:bg-amber-50/40 border-4 border-[#1E3A5F] rounded-3xl p-4 shadow-[0_6px_0_#E2D5BE] active:translate-y-1 active:shadow-[0_2px_0_#E2D5BE] flex flex-col items-center gap-2 transition-transform cursor-pointer"
                >
                  {isLearned && (
                    <CheckCircle2
                      className="absolute top-2.5 right-2.5 w-6 h-6 text-[#22C55E]"
                      aria-label="Learned"
                    />
                  )}
                  <CartoonIllustration wordId={word.id} className="w-24 h-24 sm:w-28 sm:h-28" />
                  <p className="font-display text-xl font-bold text-[#0284C7] uppercase">
                    {word.english}
                  </p>
                  <p className="font-darija text-lg font-bold text-slate-700" dir="rtl">
                    {word.darija}
                  </p>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#FF8A00]">
                    <Volume2 className="w-4 h-4" />
                    Listen
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
