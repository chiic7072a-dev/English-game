import React, { useEffect, useState } from 'react';
import { ArrowLeft, Star } from 'lucide-react';
import { audioManager } from '@/src/audio/audioManager';
import { DARIJA_SYSTEM_TEXT, SYSTEM_AUDIO_ASSETS } from '@/src/audio/audioManifest';
import { BiboCompanion } from '@/src/components/BiboCompanion';
import { CartoonIllustration } from '@/src/components/CartoonIllustration';
import { CelebrationOverlay } from '@/src/components/CelebrationOverlay';
import { VocabWord } from '@/src/types/game';
import { ALL_WORDS } from '@/src/utils/storage';

interface MatchingCard {
  uid: string;
  word: VocabWord;
  flipped: boolean;
  matched: boolean;
}

interface MatchingGameProps {
  onComplete: (stars: number) => void;
  onBack: () => void;
}

function buildDeck(): MatchingCard[] {
  const pool = ALL_WORDS.filter((w) => w.worldId !== 'colors');
  const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, 3);
  const pairs = [...shuffled, ...shuffled].map((word, index) => ({
    uid: `${word.id}_${index}_${Math.random().toString(36).slice(2, 6)}`,
    word,
    flipped: false,
    matched: false,
  }));
  return pairs.sort(() => Math.random() - 0.5);
}

export const MatchingGame: React.FC<MatchingGameProps> = ({ onComplete, onBack }) => {
  const [cards, setCards] = useState<MatchingCard[]>(() => buildDeck());
  const [selectedUids, setSelectedUids] = useState<string[]>([]);
  const [locked, setLocked] = useState(false);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    audioManager.playSystemDarija('gameMatchPrompt', DARIJA_SYSTEM_TEXT.gameMatchPrompt);
  }, []);

  const handleCardTap = (card: MatchingCard) => {
    if (locked || card.flipped || card.matched) return;

    audioManager.playSfx('pop');
    audioManager.playEnglish(card.word.english, card.word.audio.english);

    const updated = cards.map((c) => (c.uid === card.uid ? { ...c, flipped: true } : c));
    setCards(updated);

    const nextSelected = [...selectedUids, card.uid];
    setSelectedUids(nextSelected);

    if (nextSelected.length === 2) {
      setLocked(true);
      const [firstUid, secondUid] = nextSelected;
      const firstCard = updated.find((c) => c.uid === firstUid)!;
      const secondCard = updated.find((c) => c.uid === secondUid)!;

      if (firstCard.word.id === secondCard.word.id) {
        setTimeout(() => {
          audioManager.playSfx('success');
          const matchedDeck = updated.map((c) =>
            c.uid === firstUid || c.uid === secondUid ? { ...c, matched: true } : c
          );
          setCards(matchedDeck);
          setSelectedUids([]);
          setLocked(false);

          if (matchedDeck.every((c) => c.matched)) {
            setFinished(true);
          }
        }, 450);
      } else {
        setTimeout(() => {
          setCards((prev) =>
            prev.map((c) =>
              c.uid === firstUid || c.uid === secondUid ? { ...c, flipped: false } : c
            )
          );
          setSelectedUids([]);
          setLocked(false);
        }, 900);
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#F0FDFA] px-4 py-5 sm:px-6">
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

          <p className="font-display text-xl font-bold text-[#1E3A5F]">Matching Pairs</p>
        </div>

        <BiboCompanion
          darijaText={DARIJA_SYSTEM_TEXT.gameMatchPrompt}
          onSpeak={() =>
            audioManager.playDarija(
              DARIJA_SYSTEM_TEXT.gameMatchPrompt,
              SYSTEM_AUDIO_ASSETS.gameMatchPrompt
            )
          }
        />

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-6 max-w-2xl mx-auto">
          {cards.map((card) => {
            const isOpen = card.flipped || card.matched;
            return (
              <button
                key={card.uid}
                type="button"
                onClick={() => handleCardTap(card)}
                className={`min-h-[155px] sm:min-h-[185px] rounded-[2rem] border-4 border-[#1E3A5F] p-4 flex flex-col items-center justify-center gap-2 transition-all cursor-pointer ${
                  card.matched
                    ? 'bg-emerald-100 shadow-[0_6px_0_#16A34A]'
                    : isOpen
                      ? 'bg-white shadow-[0_6px_0_#0284C7]'
                      : 'bg-[#FF8A00] hover:bg-[#F57C00] shadow-[0_8px_0_#1E3A5F] active:translate-y-1'
                }`}
              >
                {isOpen ? (
                  <>
                    <CartoonIllustration wordId={card.word.id} className="w-24 h-24 sm:w-28 sm:h-28" />
                    <span className="font-display text-lg font-bold text-[#0284C7] uppercase">
                      {card.word.english}
                    </span>
                  </>
                ) : (
                  <Star className="w-14 h-14 fill-amber-200 text-[#1E3A5F]" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {finished && (
        <CelebrationOverlay
          titleDarija="برافو! جمعتي كلشي!"
          titleEnglish="You matched all the pairs!"
          starsEarned={3}
          onContinue={() => onComplete(3)}
          onReplay={() => {
            setFinished(false);
            setCards(buildDeck());
            setSelectedUids([]);
            setLocked(false);
          }}
        />
      )}
    </div>
  );
};
