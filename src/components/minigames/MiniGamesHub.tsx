import React, { useState } from 'react';
import { ArrowLeft, Ear, Grid2X2, HelpCircle, Paintbrush, Search } from 'lucide-react';
import { audioManager } from '@/src/audio/audioManager';
import { BiboCompanion } from '@/src/components/BiboCompanion';
import { ColorTheWorldGame } from '@/src/components/minigames/ColorTheWorldGame';
import { FindPictureGame } from '@/src/components/minigames/FindPictureGame';
import { ListenAndLearnGame } from '@/src/components/minigames/ListenAndLearnGame';
import { MatchingGame } from '@/src/components/minigames/MatchingGame';
import { WhatIsThisGame } from '@/src/components/minigames/WhatIsThisGame';
import { MiniGameId } from '@/src/types/game';

interface MiniGamesHubProps {
  onWordResult: (wordId: string, correct: boolean) => void;
  onGameComplete: (stars: number) => void;
  onBack: () => void;
}

const MINI_GAME_CARDS: {
  id: MiniGameId;
  titleEn: string;
  titleDarija: string;
  bgColor: string;
  iconBg: string;
  Icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'find-picture',
    titleEn: 'Find the Picture',
    titleDarija: 'قلب على الصورة',
    bgColor: '#EFF6FF',
    iconBg: '#3B82F6',
    Icon: Search,
  },
  {
    id: 'listen-learn',
    titleEn: 'Listen & Learn',
    titleDarija: 'سمع وتعلم',
    bgColor: '#FFF7ED',
    iconBg: '#F97316',
    Icon: Ear,
  },
  {
    id: 'matching',
    titleEn: 'Matching Pairs',
    titleDarija: 'جمع بحال بحال',
    bgColor: '#F0FDFA',
    iconBg: '#14B8A6',
    Icon: Grid2X2,
  },
  {
    id: 'what-is-this',
    titleEn: 'What Is This?',
    titleDarija: 'شنو هادا؟',
    bgColor: '#FFF1F2',
    iconBg: '#F43F5E',
    Icon: HelpCircle,
  },
  {
    id: 'color-world',
    titleEn: 'Color the World',
    titleDarija: 'لون العالم',
    bgColor: '#FDF2F8',
    iconBg: '#EC4899',
    Icon: Paintbrush,
  },
];

export const MiniGamesHub: React.FC<MiniGamesHubProps> = ({
  onWordResult,
  onGameComplete,
  onBack,
}) => {
  const [activeGame, setActiveGame] = useState<MiniGameId | null>(null);

  const handleFinish = (stars: number) => {
    onGameComplete(stars);
    setActiveGame(null);
  };

  if (activeGame === 'find-picture') {
    return (
      <FindPictureGame
        onWordResult={onWordResult}
        onComplete={handleFinish}
        onBack={() => setActiveGame(null)}
      />
    );
  }
  if (activeGame === 'listen-learn') {
    return (
      <ListenAndLearnGame
        onComplete={handleFinish}
        onBack={() => setActiveGame(null)}
      />
    );
  }
  if (activeGame === 'matching') {
    return (
      <MatchingGame
        onComplete={handleFinish}
        onBack={() => setActiveGame(null)}
      />
    );
  }
  if (activeGame === 'what-is-this') {
    return (
      <WhatIsThisGame
        onWordResult={onWordResult}
        onComplete={handleFinish}
        onBack={() => setActiveGame(null)}
      />
    );
  }
  if (activeGame === 'color-world') {
    return (
      <ColorTheWorldGame
        onWordResult={onWordResult}
        onComplete={handleFinish}
        onBack={() => setActiveGame(null)}
      />
    );
  }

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

          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1E3A5F]">
            Mini-Games
          </h1>
        </div>

        <BiboCompanion
          darijaText="اختار اللعبة اللي بغيتي تلعب مع بيبو!"
          onSpeak={() =>
            audioManager.playDarija('اختار اللعبة اللي بغيتي تلعب مع بيبو!')
          }
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {MINI_GAME_CARDS.map((card) => {
            const Icon = card.Icon;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => {
                  audioManager.playSfx('pop');
                  setActiveGame(card.id);
                }}
                style={{ backgroundColor: card.bgColor }}
                className="min-h-[175px] rounded-[2rem] border-4 border-[#1E3A5F] p-6 shadow-[0_8px_0_#1E3A5F] active:translate-y-1 active:shadow-[0_3px_0_#1E3A5F] flex flex-col items-center justify-center gap-3 text-center transition-transform cursor-pointer"
              >
                <div
                  className="w-16 h-16 rounded-2xl border-3 border-[#1E3A5F] flex items-center justify-center text-white shadow-[0_3px_0_#1E3A5F]"
                  style={{ backgroundColor: card.iconBg }}
                >
                  <Icon className="w-9 h-9" />
                </div>
                <h2 className="font-display text-2xl font-bold text-[#1E3A5F]">
                  {card.titleEn}
                </h2>
                <p className="font-darija text-xl font-extrabold text-slate-700" dir="rtl">
                  {card.titleDarija}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
