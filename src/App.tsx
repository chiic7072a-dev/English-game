import { useEffect, useState } from 'react';
import { audioManager } from '@/src/audio/audioManager';
import { HomeView } from '@/src/components/HomeView';
import { LessonEngine } from '@/src/components/LessonEngine';
import { MiniGamesHub } from '@/src/components/minigames/MiniGamesHub';
import { ParentDashboardView } from '@/src/components/ParentDashboardView';
import { RewardsAlbumView } from '@/src/components/RewardsAlbumView';
import { WorldDetailView } from '@/src/components/WorldDetailView';
import {
  AppScreen,
  AppSettings,
  ChildProgressState,
  VocabWord,
  WorldCategory,
} from '@/src/types/game';
import {
  evaluateUnlockedStickers,
  loadProgress,
  resetProgressStorage,
  saveProgress,
  WORLDS,
} from '@/src/utils/storage';

export default function App() {
  const [progress, setProgress] = useState<ChildProgressState>(() => loadProgress());
  const [screen, setScreen] = useState<AppScreen>('home');
  const [selectedWorld, setSelectedWorld] = useState<WorldCategory>(WORLDS[0]);
  const [lessonWords, setLessonWords] = useState<VocabWord[]>([]);
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  // Sync audioManager with all parent settings and persist progress
  useEffect(() => {
    audioManager.configure({
      soundEnabled: progress.settings.soundEnabled,
      voiceEnabled: progress.settings.voiceEnabled,
      musicEnabled: progress.settings.musicEnabled,
      musicVolume: progress.settings.musicVolume,
      sfxVolume: progress.settings.sfxVolume,
      voiceVolume: progress.settings.voiceVolume,
      arabicTtsFallback: progress.settings.arabicTtsFallback,
    });
    saveProgress(progress);
  }, [progress]);

  // Online/Offline listener for PWA
  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const recordWordResult = (wordId: string, correct: boolean) => {
    setProgress((prev) => {
      const existing = prev.words[wordId] || {
        learned: false,
        attempts: 0,
        correctCount: 0,
        mistakeCount: 0,
        lastPracticedAt: Date.now(),
      };
      return {
        ...prev,
        words: {
          ...prev.words,
          [wordId]: {
            learned: existing.learned || correct,
            attempts: existing.attempts + 1,
            correctCount: existing.correctCount + (correct ? 1 : 0),
            mistakeCount: existing.mistakeCount + (correct ? 0 : 1),
            lastPracticedAt: Date.now(),
          },
        },
      };
    });
  };

  const addStarsAndSyncWorlds = (starsToAdd: number) => {
    setProgress((prev) => {
      const nextStars = prev.stars + starsToAdd;
      const unlockedStickers = evaluateUnlockedStickers(nextStars, prev.unlockedStickers);
      if (unlockedStickers.length > prev.unlockedStickers.length) {
        audioManager.playSfx('unlockSticker');
      }
      const completedWorlds = WORLDS.filter((w) =>
        w.words.every((word) => prev.words[word.id]?.learned)
      ).map((w) => w.id);

      return {
        ...prev,
        stars: nextStars,
        unlockedStickers,
        completedWorlds,
      };
    });
  };

  const handleQuickPlay = () => {
    const nextWorld =
      WORLDS.find((w) => w.words.some((word) => !progress.words[word.id]?.learned)) ||
      WORLDS[0];
    const unlearned = nextWorld.words.filter((w) => !progress.words[w.id]?.learned);
    const learned = nextWorld.words.filter((w) => progress.words[w.id]?.learned);
    const words = [...unlearned, ...learned].slice(
      0,
      Math.min(progress.settings.lessonLengthWords, nextWorld.words.length)
    );
    setSelectedWorld(nextWorld);
    setLessonWords(words);
    setScreen('lesson');
  };

  const handleUpdateSettings = (partial: Partial<AppSettings>) => {
    setProgress((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...partial,
      },
    }));
  };

  const handlePracticeWordFromParent = (word: VocabWord) => {
    const world = WORLDS.find((w) => w.id === word.worldId) || WORLDS[0];
    setSelectedWorld(world);
    setLessonWords([word]);
    setScreen('lesson');
  };

  return (
    <div className="min-h-screen">
      {!isOnline && (
        <div className="fixed bottom-4 left-4 z-50 rounded-xl bg-amber-500 px-3 py-1.5 text-xs font-bold text-white shadow-lg">
          Offline Mode — Ready to play
        </div>
      )}

      {screen === 'home' && (
        <HomeView
          progress={progress}
          onQuickPlay={handleQuickPlay}
          onSelectWorld={(world) => {
            setSelectedWorld(world);
            setScreen('world');
          }}
          onOpenMiniGames={() => setScreen('minigames')}
          onOpenRewards={() => setScreen('rewards')}
          onOpenParent={() => setScreen('parent')}
          onToggleSound={() => {
            const next = !progress.settings.soundEnabled;
            handleUpdateSettings({ soundEnabled: next, voiceEnabled: next });
          }}
          onToggleMusic={() =>
            handleUpdateSettings({ musicEnabled: !progress.settings.musicEnabled })
          }
        />
      )}

      {screen === 'world' && (
        <WorldDetailView
          world={selectedWorld}
          progress={progress}
          onStartLesson={(words) => {
            audioManager.unlockFromUserGesture();
            setLessonWords(words);
            setScreen('lesson');
          }}
          onBack={() => setScreen('home')}
        />
      )}

      {screen === 'lesson' && (
        <LessonEngine
          world={selectedWorld}
          wordsToLearn={lessonWords}
          settings={progress.settings}
          onUpdateSettings={handleUpdateSettings}
          onWordResult={recordWordResult}
          onCompleteLesson={(starsEarned) => {
            addStarsAndSyncWorlds(Math.max(starsEarned, 1));
            setScreen('world');
          }}
          onExit={() => setScreen('world')}
        />
      )}

      {screen === 'minigames' && (
        <MiniGamesHub
          onWordResult={recordWordResult}
          onGameComplete={(starsEarned) => {
            setProgress((prev) => ({
              ...prev,
              miniGamesPlayed: prev.miniGamesPlayed + 1,
            }));
            addStarsAndSyncWorlds(starsEarned);
          }}
          onBack={() => setScreen('home')}
        />
      )}

      {screen === 'rewards' && (
        <RewardsAlbumView progress={progress} onBack={() => setScreen('home')} />
      )}

      {screen === 'parent' && (
        <ParentDashboardView
          progress={progress}
          onUpdateSettings={handleUpdateSettings}
          onPracticeWord={handlePracticeWordFromParent}
          onResetProgress={() => {
            const fresh = resetProgressStorage();
            setProgress(fresh);
          }}
          onBack={() => setScreen('home')}
        />
      )}
    </div>
  );
}
