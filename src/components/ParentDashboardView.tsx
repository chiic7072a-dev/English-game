import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Lock,
  Mic,
  Music,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { audioManager } from '@/src/audio/audioManager';
import { DARIJA_SYSTEM_TEXT, MASCOT_AUDIO_ASSETS } from '@/src/audio/audioManifest';
import { PWAInstallButton } from '@/src/components/PWAInstallButton';
import { AppSettings, ChildProgressState, VocabWord } from '@/src/types/game';
import {
  ALL_WORDS,
  getWordsNeedingRepetition,
  getWorldProgressSummary,
  WORLDS,
} from '@/src/utils/storage';

interface ParentDashboardViewProps {
  progress: ChildProgressState;
  onUpdateSettings: (next: Partial<AppSettings>) => void;
  onPracticeWord: (word: VocabWord) => void;
  onResetProgress: () => void;
  onBack: () => void;
}

export const ParentDashboardView: React.FC<ParentDashboardViewProps> = ({
  progress,
  onUpdateSettings,
  onPracticeWord,
  onResetProgress,
  onBack,
}) => {
  const [unlocked, setUnlocked] = useState(false);
  const [gateError, setGateError] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [musicPausedPreview, setMusicPausedPreview] = useState(false);

  const mathChallenge = useMemo(() => {
    const a = 4 + Math.floor(Math.random() * 5);
    const b = 3 + Math.floor(Math.random() * 5);
    const answer = a + b;
    const options = Array.from(new Set([answer, answer + 2, answer - 1, answer + 4])).sort(
      () => Math.random() - 0.5
    );
    return { a, b, answer, options };
  }, []);

  const learnedWords = useMemo(
    () => ALL_WORDS.filter((w) => progress.words[w.id]?.learned),
    [progress.words]
  );

  const repetitionWords = useMemo(
    () => getWordsNeedingRepetition(progress),
    [progress]
  );

  const completedWorldsCount = WORLDS.filter(
    (w) => getWorldProgressSummary(progress, w.id).isCompleted
  ).length;

  const voiceDiag = audioManager.getAvailableVoiceDiagnostics();

  if (!unlocked) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] px-4 py-8 flex flex-col items-center justify-center">
        <div className="w-full max-w-md bg-white border-2 border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <button
              type="button"
              onClick={onBack}
              className="min-h-[44px] px-3 rounded-xl text-slate-600 hover:bg-slate-100 flex items-center gap-1.5 font-semibold text-sm cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back to Game</span>
            </button>
            <Lock className="w-5 h-5 text-slate-400" />
          </div>

          <h1 className="font-display text-2xl font-bold text-slate-900">
            Parent Area
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            To keep little fingers in play mode, please solve this quick question:
          </p>

          <div className="my-6 py-5 rounded-2xl bg-slate-50 border border-slate-200 text-center">
            <p className="font-display text-3xl font-bold text-slate-900 tabular-nums">
              {mathChallenge.a} + {mathChallenge.b} = ?
            </p>
          </div>

          {gateError && (
            <p className="text-sm text-amber-700 font-semibold text-center mb-3">
              Not quite — try another answer.
            </p>
          )}

          <div className="grid grid-cols-2 gap-3">
            {mathChallenge.options.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  if (opt === mathChallenge.answer) {
                    setGateError(false);
                    setUnlocked(true);
                  } else {
                    setGateError(true);
                  }
                }}
                className="min-h-[54px] rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-display text-xl font-bold tabular-nums cursor-pointer"
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] px-4 py-6 sm:px-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              className="min-h-[44px] px-4 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 font-semibold text-sm flex items-center gap-2 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Return to Child Mode</span>
            </button>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              Parent Dashboard
            </h1>
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
            <ShieldCheck className="w-4 h-4" />
            <span>Local-only storage · No ads · No tracking</span>
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-4">
            <p className="text-xs font-semibold text-slate-500">Learned Words</p>
            <p className="font-display text-3xl font-bold text-slate-900 mt-1 tabular-nums">
              {learnedWords.length} / {ALL_WORDS.length}
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-4">
            <p className="text-xs font-semibold text-slate-500">Completed Worlds</p>
            <p className="font-display text-3xl font-bold text-slate-900 mt-1 tabular-nums">
              {completedWorldsCount} / {WORLDS.length}
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-4">
            <p className="text-xs font-semibold text-slate-500">Stars Collected</p>
            <p className="font-display text-3xl font-bold text-amber-600 mt-1 tabular-nums">
              {progress.stars}
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-4">
            <p className="text-xs font-semibold text-slate-500">Mini-Games Played</p>
            <p className="font-display text-3xl font-bold text-sky-600 mt-1 tabular-nums">
              {progress.miniGamesPlayed}
            </p>
          </div>
        </div>

        {/* Audio Mixing & Learning Pacing Controls */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-5">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Audio Mixing & Music Player
            </h2>

            {/* Music Enable + Play/Pause + Volume */}
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-semibold text-sm text-slate-800">Background Music</p>
                  <p className="text-xs text-slate-500">
                    Auto-ducks to ~12% whenever BIBO speaks
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      audioManager.unlockFromUserGesture();
                      if (musicPausedPreview) {
                        audioManager.resumeMusic();
                        setMusicPausedPreview(false);
                      } else {
                        audioManager.pauseMusic();
                        setMusicPausedPreview(true);
                      }
                    }}
                    className="min-h-[40px] px-3 rounded-xl bg-white border border-slate-300 text-slate-700 text-xs font-bold flex items-center gap-1 cursor-pointer"
                    aria-label="Play or pause background music"
                  >
                    {musicPausedPreview ? (
                      <>
                        <Play className="w-3.5 h-3.5" />
                        <span>Play</span>
                      </>
                    ) : (
                      <>
                        <Pause className="w-3.5 h-3.5" />
                        <span>Pause</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      audioManager.unlockFromUserGesture();
                      onUpdateSettings({ musicEnabled: !progress.settings.musicEnabled });
                    }}
                    className={`min-h-[40px] px-3.5 rounded-xl font-semibold text-xs flex items-center gap-1.5 cursor-pointer ${
                      progress.settings.musicEnabled
                        ? 'bg-sky-600 text-white'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    <Music className="w-3.5 h-3.5" />
                    <span>{progress.settings.musicEnabled ? 'On' : 'Off'}</span>
                  </button>
                </div>
              </div>

              <label className="block space-y-1">
                <div className="flex justify-between text-xs font-semibold text-slate-600">
                  <span>Music Volume</span>
                  <span className="tabular-nums">
                    {Math.round(progress.settings.musicVolume * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(progress.settings.musicVolume * 100)}
                  onChange={(e) =>
                    onUpdateSettings({ musicVolume: Number(e.target.value) / 100 })
                  }
                  className="w-full accent-sky-600 cursor-pointer"
                />
              </label>
            </div>

            {/* Sound Effects Toggle & Volume */}
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-semibold text-sm text-slate-800">Sound Effects</p>
                  <p className="text-xs text-slate-500">Sparkles, chimes, gentle feedback</p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSettings({ soundEnabled: !progress.settings.soundEnabled })
                  }
                  className={`min-h-[40px] px-3.5 rounded-xl font-semibold text-xs flex items-center gap-1.5 cursor-pointer ${
                    progress.settings.soundEnabled
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {progress.settings.soundEnabled ? (
                    <>
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>On</span>
                    </>
                  ) : (
                    <>
                      <VolumeX className="w-3.5 h-3.5" />
                      <span>Off</span>
                    </>
                  )}
                </button>
              </div>

              <label className="block space-y-1">
                <div className="flex justify-between text-xs font-semibold text-slate-600">
                  <span>Sound Effects Volume</span>
                  <span className="tabular-nums">
                    {Math.round(progress.settings.sfxVolume * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(progress.settings.sfxVolume * 100)}
                  onChange={(e) =>
                    onUpdateSettings({ sfxVolume: Number(e.target.value) / 100 })
                  }
                  className="w-full accent-emerald-600 cursor-pointer"
                />
              </label>
            </div>

            {/* Voice Narration Toggle & Volume */}
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-semibold text-sm text-slate-800">Voice Narration</p>
                  <p className="text-xs text-slate-500">BIBO Darija & English spoken prompts</p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSettings({ voiceEnabled: !progress.settings.voiceEnabled })
                  }
                  className={`min-h-[40px] px-3.5 rounded-xl font-semibold text-xs flex items-center gap-1.5 cursor-pointer ${
                    progress.settings.voiceEnabled
                      ? 'bg-amber-500 text-white'
                      : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  <Mic className="w-3.5 h-3.5" />
                  <span>{progress.settings.voiceEnabled ? 'On' : 'Off'}</span>
                </button>
              </div>

              <label className="block space-y-1">
                <div className="flex justify-between text-xs font-semibold text-slate-600">
                  <span>Voice Volume</span>
                  <span className="tabular-nums">
                    {Math.round(progress.settings.voiceVolume * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(progress.settings.voiceVolume * 100)}
                  onChange={(e) =>
                    onUpdateSettings({ voiceVolume: Number(e.target.value) / 100 })
                  }
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </label>
            </div>
          </div>

          {/* Pacing, Voice Diagnostics & Asset Folders */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-5">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Pacing & Voice Asset Setup
            </h2>

            {/* Auto-replay instructions */}
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-semibold text-sm text-slate-800">
                  Auto-Replay Instructions
                </p>
                <p className="text-xs text-slate-500">
                  Gently repeats the question if child is still thinking
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({
                    autoReplayInstructions: !progress.settings.autoReplayInstructions,
                  })
                }
                className={`min-h-[40px] px-4 rounded-xl text-xs font-semibold cursor-pointer ${
                  progress.settings.autoReplayInstructions
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-200 text-slate-700'
                }`}
              >
                {progress.settings.autoReplayInstructions ? 'On' : 'Off'}
              </button>
            </div>

            {/* Challenge Waiting Time */}
            <div>
              <p className="font-semibold text-sm text-slate-800 mb-2">
                Challenge Thinking Wait Time
              </p>
              <div className="grid grid-cols-3 gap-2">
                {([3, 5, 8] as const).map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => onUpdateSettings({ challengeWaitSeconds: sec })}
                    className={`min-h-[44px] rounded-xl text-sm font-semibold border cursor-pointer tabular-nums ${
                      progress.settings.challengeWaitSeconds === sec
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {sec} seconds
                  </button>
                ))}
              </div>
            </div>

            {/* Lesson Duration Selector */}
            <div>
              <p className="font-semibold text-sm text-slate-800 mb-2">
                Lesson Duration (Words per Session)
              </p>
              <div className="grid grid-cols-3 gap-2">
                {([3, 4, 5] as const).map((len) => (
                  <button
                    key={len}
                    type="button"
                    onClick={() => onUpdateSettings({ lessonLengthWords: len })}
                    className={`min-h-[44px] rounded-xl text-sm font-semibold border cursor-pointer ${
                      progress.settings.lessonLengthWords === len
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {len} words (~{len} min)
                  </button>
                ))}
              </div>
            </div>

            {/* Audio Asset Folder & Diagnostics */}
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2 text-xs">
              <p className="font-bold text-slate-800">
                Replaceable Audio Directory: <code>/public/audio/</code>
              </p>
              <p className="text-slate-600">
                Folders: <code>/darija/</code> · <code>/english/</code> · <code>/mascot/</code> ·{' '}
                <code>/music/</code> · <code>/effects/</code>
              </p>
              <p className="text-slate-700">
                <strong>English Voice:</strong> {voiceDiag.englishVoiceName}
              </p>
              <p className="text-slate-700">
                <strong>Arabic Voice:</strong> {voiceDiag.arabicVoiceName}
              </p>

              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    audioManager.unlockFromUserGesture();
                    audioManager.playEnglish('Cat', '/audio/english/cat.mp3');
                  }}
                  className="min-h-[40px] px-3 rounded-xl bg-sky-50 border border-sky-200 text-sky-800 font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  Test English
                </button>
                <button
                  type="button"
                  onClick={() => {
                    audioManager.unlockFromUserGesture();
                    audioManager.playMascotPhrase(
                      'homeWelcome',
                      DARIJA_SYSTEM_TEXT.biboWelcome
                    );
                  }}
                  className="min-h-[40px] px-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  Test Bibo
                </button>
                <button
                  type="button"
                  onClick={() => {
                    audioManager.unlockFromUserGesture();
                    audioManager.playSfx('correct');
                  }}
                  className="min-h-[40px] px-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  Test SFX
                </button>
              </div>
            </div>

            {/* PWA Install & Reset */}
            <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <PWAInstallButton />

              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="min-h-[44px] px-4 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 text-sm font-semibold flex items-center gap-2 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Reset Progress</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onResetProgress();
                      setConfirmReset(false);
                    }}
                    className="min-h-[44px] px-4 rounded-xl bg-rose-600 text-white text-sm font-semibold cursor-pointer"
                  >
                    Confirm Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="min-h-[44px] px-3 rounded-xl bg-slate-100 text-slate-700 text-sm font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Category Completion & Words Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Categories Progress
            </h2>
            <div className="space-y-3">
              {WORLDS.map((w) => {
                const s = getWorldProgressSummary(progress, w.id);
                const pct = Math.round((s.learnedCount / s.totalCount) * 100);
                return (
                  <div key={w.id} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-semibold text-slate-800">
                        {w.englishTitle} ({w.darijaTitle})
                      </span>
                      <span className="text-xs font-bold text-slate-600 tabular-nums">
                        {s.learnedCount} / {s.totalCount}
                      </span>
                    </div>
                    <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 rounded-full transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Words Needing Repetition
            </h2>
            {repetitionWords.length === 0 ? (
              <p className="text-sm text-slate-500">
                No words flagged for extra repetition yet. As your child plays, any tricky words will appear here.
              </p>
            ) : (
              <div className="space-y-2">
                {repetitionWords.map((word) => (
                  <div
                    key={word.id}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl bg-amber-50 border border-amber-200"
                  >
                    <div>
                      <p className="font-bold text-slate-900">
                        {word.english} · <span className="font-darija">{word.darija}</span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onPracticeWord(word)}
                      className="min-h-[40px] px-3 rounded-xl bg-amber-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Practice
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="pt-3 border-t border-slate-100">
              <h3 className="font-semibold text-sm text-slate-800 mb-2">
                Learned Words ({learnedWords.length})
              </h3>
              {learnedWords.length === 0 ? (
                <p className="text-xs text-slate-500">
                  Start any lesson with Bibo to unlock learned words!
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {learnedWords.map((w) => (
                    <span
                      key={w.id}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      {w.english} ({w.darija})
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
