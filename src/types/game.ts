export type WorldId =
  | 'animals'
  | 'fruits'
  | 'colors'
  | 'vehicles'
  | 'body'
  | 'family'
  | 'objects';

export type MiniGameId =
  | 'find-picture'
  | 'listen-learn'
  | 'matching'
  | 'what-is-this'
  | 'color-world';

export type QuestionType =
  | 'identify'        // Type A: What is this? (1 picture, 3 spoken choices)
  | 'find'            // Type B: Where is the APPLE? (3 pictures)
  | 'listen-select'   // Type C: Listen carefully! DOG! (audio-first, 3 pictures)
  | 'repeat'          // Type D: Repeat after me! (listen & repeat)
  | 'whats-its-name'; // Type E: What is its name? (wait -> It's a CAR!)

export interface VocabWord {
  id: string;
  worldId: WorldId;
  english: string;
  darija: string;
  darijaTranslit: string;
  darijaIntro: string;
  darijaAssoc: string;
  darijaFindPrompt: string;
  darijaRetryPrompt: string;
  darijaBravo: string;
  colorHex?: string;
  audio: {
    english: string;
    darijaIntro: string;
    darijaAssoc: string;
    darijaFind: string;
  };
}

export interface WorldCategory {
  id: WorldId;
  englishTitle: string;
  darijaTitle: string;
  themeBg: string;
  themeCard: string;
  themeBorder: string;
  themeAccent: string;
  bannerImage?: string;
  words: VocabWord[];
}

export interface StickerReward {
  id: string;
  titleEn: string;
  titleDarija: string;
  iconKey: string;
  requiredStars: number;
}

export interface WordProgress {
  learned: boolean;
  attempts: number;
  correctCount: number;
  mistakeCount: number;
  lastPracticedAt: number;
}

export interface AppSettings {
  soundEnabled: boolean;         // Sound effects on/off
  voiceEnabled: boolean;         // Voice narration on/off
  musicEnabled: boolean;         // Background music on/off
  musicVolume: number;           // 0..1
  sfxVolume: number;             // 0..1
  voiceVolume: number;           // 0..1
  arabicTtsFallback: boolean;    // Use Arabic browser voice if present
  autoReplayInstructions: boolean;
  challengeWaitSeconds: 3 | 5 | 8;
  lessonLengthWords: 3 | 4 | 5;
}

export interface ChildProgressState {
  stars: number;
  unlockedStickers: string[];
  completedWorlds: WorldId[];
  miniGamesPlayed: number;
  words: Record<string, WordProgress>;
  settings: AppSettings;
}

export type AppScreen =
  | 'home'
  | 'world'
  | 'lesson'
  | 'minigames'
  | 'rewards'
  | 'parent';
