import lessonsData from '@/src/data/lessons.json';
import { ChildProgressState, StickerReward, VocabWord, WorldCategory, WorldId } from '@/src/types/game';

const STORAGE_KEY = 'bibo_english_adventure_v1';

export const WORLDS: WorldCategory[] = lessonsData.worlds as WorldCategory[];
export const STICKERS: StickerReward[] = lessonsData.stickers as StickerReward[];
export const ALL_WORDS: VocabWord[] = WORLDS.flatMap((w) => w.words);

export const DEFAULT_PROGRESS: ChildProgressState = {
  stars: 0,
  unlockedStickers: [],
  completedWorlds: [],
  miniGamesPlayed: 0,
  words: {},
  settings: {
    soundEnabled: true,
    voiceEnabled: true,
    musicEnabled: true,
    musicVolume: 0.35,
    sfxVolume: 0.75,
    voiceVolume: 1.0,
    arabicTtsFallback: true,
    autoReplayInstructions: true,
    challengeWaitSeconds: 5,
    lessonLengthWords: 4,
  },
};

export function loadProgress(): ChildProgressState {
  if (typeof window === 'undefined') return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<ChildProgressState>;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      settings: {
        ...DEFAULT_PROGRESS.settings,
        ...(parsed.settings || {}),
      },
      words: parsed.words || {},
      unlockedStickers: parsed.unlockedStickers || [],
      completedWorlds: parsed.completedWorlds || [],
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(state: ChildProgressState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function resetProgressStorage(): ChildProgressState {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(STORAGE_KEY);
  }
  return DEFAULT_PROGRESS;
}

export function evaluateUnlockedStickers(stars: number, existing: string[]): string[] {
  const unlocked = new Set(existing);
  for (const sticker of STICKERS) {
    if (stars >= sticker.requiredStars) {
      unlocked.add(sticker.id);
    }
  }
  return Array.from(unlocked);
}

export function getWorldProgressSummary(state: ChildProgressState, worldId: WorldId) {
  const world = WORLDS.find((w) => w.id === worldId);
  if (!world) return { learnedCount: 0, totalCount: 0, isCompleted: false };
  const learnedCount = world.words.filter((w) => state.words[w.id]?.learned).length;
  return {
    learnedCount,
    totalCount: world.words.length,
    isCompleted: learnedCount >= world.words.length || state.completedWorlds.includes(worldId),
  };
}

export function getWordsNeedingRepetition(state: ChildProgressState): VocabWord[] {
  return ALL_WORDS.filter((word) => {
    const wp = state.words[word.id];
    if (!wp) return false;
    return wp.mistakeCount > 0 && wp.mistakeCount >= wp.correctCount;
  });
}
