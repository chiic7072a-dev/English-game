import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Mic,
  Music,
  Pause,
  Play,
  RotateCcw,
  Star,
  Volume2,
} from 'lucide-react';
import { audioManager } from '@/src/audio/audioManager';
import { DARIJA_SYSTEM_TEXT, MASCOT_AUDIO_ASSETS } from '@/src/audio/audioManifest';
import { BiboCompanion } from '@/src/components/BiboCompanion';
import { CartoonIllustration } from '@/src/components/CartoonIllustration';
import { CelebrationOverlay } from '@/src/components/CelebrationOverlay';
import { AppSettings, QuestionType, VocabWord, WorldCategory } from '@/src/types/game';
import { ALL_WORDS } from '@/src/utils/storage';

type LessonStage =
  | 'STEP_1_INTRO'
  | 'STEP_2_ENGLISH'
  | 'STEP_3_ASSOCIATION'
  | 'STEP_4_CHALLENGE'
  | 'STEP_6_REPETITION'
  | 'COMPLETED';

interface LessonEngineProps {
  world: WorldCategory;
  wordsToLearn: VocabWord[];
  settings: AppSettings;
  onUpdateSettings: (partial: Partial<AppSettings>) => void;
  onWordResult: (wordId: string, correct: boolean) => void;
  onCompleteLesson: (starsEarned: number) => void;
  onExit: () => void;
}

const QUESTION_ROTATION: QuestionType[] = [
  'find',           // Type B
  'identify',       // Type A
  'listen-select',  // Type C
  'repeat',         // Type D
  'whats-its-name', // Type E
];

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const LessonEngine: React.FC<LessonEngineProps> = ({
  world,
  wordsToLearn,
  settings,
  onUpdateSettings,
  onWordResult,
  onCompleteLesson,
  onExit,
}) => {
  const [wordIndex, setWordIndex] = useState(0);
  const [stage, setStage] = useState<LessonStage>('STEP_1_INTRO');
  const [repIndex, setRepIndex] = useState(0);
  const [feedbackState, setFeedbackState] = useState<'idle' | 'correct' | 'retry'>('idle');
  const [wrongTappedWord, setWrongTappedWord] = useState<VocabWord | null>(null);
  const [starsEarned, setStarsEarned] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Type A spoken choice highlight
  const [speakingChoiceIdx, setSpeakingChoiceIdx] = useState<number | null>(null);
  // Type E "What is its name?" reveal state
  const [revealedName, setRevealedName] = useState(false);

  const waitTimerRef = useRef<number | null>(null);
  const autoReplayTimerRef = useRef<number | null>(null);

  const activeWord =
    stage === 'STEP_6_REPETITION'
      ? wordsToLearn[repIndex] || wordsToLearn[0]
      : wordsToLearn[wordIndex] || wordsToLearn[0];

  // Rotate through all 5 audio-led question types across the session
  const questionType: QuestionType =
    stage === 'STEP_6_REPETITION'
      ? repIndex % 2 === 0
        ? 'listen-select'
        : 'find'
      : QUESTION_ROTATION[wordIndex % QUESTION_ROTATION.length];

  // Build 3 choices for interactive & repetition stages
  const choices = useMemo(() => {
    if (!activeWord) return [];
    const sameWorldPool = world.words.filter((w) => w.id !== activeWord.id);
    const fallbackPool = ALL_WORDS.filter((w) => w.id !== activeWord.id);
    const pool = sameWorldPool.length >= 2 ? sameWorldPool : fallbackPool;
    const distractors = shuffle(pool).slice(0, 2);
    return shuffle([activeWord, ...distractors]);
  }, [activeWord, world.words, stage, wordIndex, repIndex]);

  const clearTimers = () => {
    if (waitTimerRef.current !== null) {
      window.clearTimeout(waitTimerRef.current);
      waitTimerRef.current = null;
    }
    if (autoReplayTimerRef.current !== null) {
      window.clearTimeout(autoReplayTimerRef.current);
      autoReplayTimerRef.current = null;
    }
  };

  // Pause background music when lesson completes or pauses
  useEffect(() => {
    if (stage === 'COMPLETED' || isPaused) {
      audioManager.pauseMusic();
    } else {
      audioManager.resumeMusic();
    }
    return () => {
      audioManager.resumeMusic();
    };
  }, [stage, isPaused]);

  const playCurrentStageNarration = async (cancelledCheck?: () => boolean) => {
    if (!activeWord || isPaused) return;
    const isCancelled = cancelledCheck || (() => false);

    if (stage === 'STEP_1_INTRO') {
      await audioManager.runSequence([
        { type: 'sfx', sfx: 'newWord' },
        { type: 'darija', text: activeWord.darijaIntro, url: activeWord.audio.darijaIntro },
        { type: 'pause', ms: 350 },
        { type: 'english', text: `In English, it's a ${activeWord.english}!` },
      ]);
      return;
    }

    if (stage === 'STEP_2_ENGLISH') {
      await audioManager.runSequence([
        { type: 'english', text: activeWord.english, url: activeWord.audio.english },
        { type: 'pause', ms: 550 },
        { type: 'darija', text: DARIJA_SYSTEM_TEXT.listenCarefully, url: MASCOT_AUDIO_ASSETS.listenCarefully },
        { type: 'pause', ms: 300 },
        { type: 'english', text: activeWord.english, url: activeWord.audio.english },
      ]);
      return;
    }

    if (stage === 'STEP_3_ASSOCIATION') {
      await audioManager.runSequence([
        { type: 'darija', text: activeWord.darijaAssoc, url: activeWord.audio.darijaAssoc },
        { type: 'pause', ms: 320 },
        { type: 'english', text: activeWord.english, url: activeWord.audio.english },
      ]);
      return;
    }

    if (stage === 'STEP_4_CHALLENGE' || stage === 'STEP_6_REPETITION') {
      if (questionType === 'identify') {
        await audioManager.runSequence([
          { type: 'darija', text: DARIJA_SYSTEM_TEXT.questionIdentify, url: MASCOT_AUDIO_ASSETS.questionIdentify },
          { type: 'pause', ms: 250 },
          { type: 'english', text: 'What is this?' },
        ]);
        // Speak all 3 choices one by one with highlight
        for (let i = 0; i < choices.length; i++) {
          if (isCancelled()) return;
          setSpeakingChoiceIdx(i);
          await audioManager.runSequence(
            [
              { type: 'english', text: choices[i].english, url: choices[i].audio.english },
              { type: 'pause', ms: 260 },
            ],
            false
          );
        }
        setSpeakingChoiceIdx(null);
      } else if (questionType === 'find') {
        await audioManager.runSequence([
          { type: 'darija', text: DARIJA_SYSTEM_TEXT.lookAtPictures, url: MASCOT_AUDIO_ASSETS.lookAtPictures },
          { type: 'pause', ms: 300 },
          { type: 'darija', text: activeWord.darijaFindPrompt, url: activeWord.audio.darijaFind },
          { type: 'pause', ms: 250 },
          { type: 'english', text: `Where is the ${activeWord.english}?`, url: activeWord.audio.english },
        ]);
      } else if (questionType === 'listen-select') {
        await audioManager.runSequence([
          { type: 'darija', text: DARIJA_SYSTEM_TEXT.listenCarefully, url: MASCOT_AUDIO_ASSETS.questionListenSelect },
          { type: 'pause', ms: 250 },
          { type: 'english', text: `Listen carefully! ${activeWord.english}!`, url: activeWord.audio.english },
        ]);
      } else if (questionType === 'repeat') {
        await audioManager.runSequence([
          { type: 'darija', text: DARIJA_SYSTEM_TEXT.repeatAfterMe, url: MASCOT_AUDIO_ASSETS.questionRepeat },
          { type: 'pause', ms: 350 },
          { type: 'english', text: activeWord.english, url: activeWord.audio.english },
          { type: 'pause', ms: 600 },
          { type: 'english', text: activeWord.english, url: activeWord.audio.english },
        ]);
      } else if (questionType === 'whats-its-name') {
        setRevealedName(false);
        await audioManager.runSequence([
          { type: 'darija', text: DARIJA_SYSTEM_TEXT.questionWhatsItsName, url: MASCOT_AUDIO_ASSETS.questionWhatsItsName },
        ]);
        if (isCancelled()) return;
        waitTimerRef.current = window.setTimeout(async () => {
          if (isCancelled()) return;
          setRevealedName(true);
          await audioManager.runSequence([
            { type: 'sfx', sfx: 'newWord' },
            { type: 'english', text: `It's a ${activeWord.english}!` },
            { type: 'pause', ms: 250 },
            { type: 'english', text: activeWord.english, url: activeWord.audio.english },
          ]);
        }, settings.challengeWaitSeconds * 1000);
      }
    }
  };

  // Trigger audio sequence when stage, word, or repetition step changes
  useEffect(() => {
    if (!activeWord || stage === 'COMPLETED' || isPaused) return;
    let cancelled = false;
    clearTimers();
    setRevealedName(false);
    setSpeakingChoiceIdx(null);

    playCurrentStageNarration(() => cancelled);

    // Optional gentle auto-replay for interactive challenges
    if (
      settings.autoReplayInstructions &&
      (stage === 'STEP_4_CHALLENGE' || stage === 'STEP_6_REPETITION') &&
      (questionType === 'find' || questionType === 'listen-select' || questionType === 'identify')
    ) {
      autoReplayTimerRef.current = window.setTimeout(() => {
        if (!cancelled && feedbackState === 'idle') {
          audioManager.playEnglish(activeWord.english, activeWord.audio.english);
        }
      }, (settings.challengeWaitSeconds + 5) * 1000);
    }

    return () => {
      cancelled = true;
      clearTimers();
    };
  }, [activeWord?.id, stage, wordIndex, repIndex, isPaused]);

  const advanceAfterCorrect = () => {
    setFeedbackState('idle');
    setWrongTappedWord(null);
    if (stage === 'STEP_4_CHALLENGE') {
      if (wordIndex + 1 < wordsToLearn.length) {
        audioManager.playSfx('nextLesson');
        setWordIndex((idx) => idx + 1);
        setStage('STEP_1_INTRO');
      } else {
        audioManager.playSfx('nextLesson');
        setRepIndex(0);
        setStage('STEP_6_REPETITION');
      }
    } else if (stage === 'STEP_6_REPETITION') {
      if (repIndex + 1 < wordsToLearn.length) {
        audioManager.playSfx('nextLesson');
        setRepIndex((idx) => idx + 1);
      } else {
        setStage('COMPLETED');
      }
    }
  };

  const handleNextStep = () => {
    audioManager.unlockFromUserGesture();
    audioManager.playSfx('nextLesson');
    setFeedbackState('idle');
    setWrongTappedWord(null);

    if (stage === 'STEP_1_INTRO') {
      setStage('STEP_2_ENGLISH');
    } else if (stage === 'STEP_2_ENGLISH') {
      setStage('STEP_3_ASSOCIATION');
    } else if (stage === 'STEP_3_ASSOCIATION') {
      setStage('STEP_4_CHALLENGE');
    }
  };

  const handleCorrectAction = async () => {
    if (!activeWord || feedbackState === 'correct') return;
    clearTimers();
    setFeedbackState('correct');
    setWrongTappedWord(null);
    setStarsEarned((s) => s + 1);
    onWordResult(activeWord.id, true);

    await audioManager.runSequence([
      { type: 'sfx', sfx: 'correct' },
      { type: 'sfx', sfx: 'collectStar' },
      { type: 'darija', text: activeWord.darijaBravo, url: MASCOT_AUDIO_ASSETS.correctBravo },
      { type: 'pause', ms: 200 },
      { type: 'english', text: activeWord.english, url: activeWord.audio.english },
      { type: 'pause', ms: 350 },
    ]);

    advanceAfterCorrect();
  };

  const handleWrongAction = async (chosen: VocabWord) => {
    if (!activeWord || feedbackState === 'correct') return;
    clearTimers();
    setFeedbackState('retry');
    setWrongTappedWord(chosen);
    onWordResult(activeWord.id, false);

    // Personalized audio feedback: "أوووه! هادي DOG. ولكن أنا كنقلبو على CAT. جرب مرة أخرى!"
    await audioManager.runSequence([
      { type: 'sfx', sfx: 'wrong' },
      { type: 'darija', text: DARIJA_SYSTEM_TEXT.biboRetry, url: MASCOT_AUDIO_ASSETS.wrongTryAgain },
      { type: 'pause', ms: 200 },
      { type: 'english', text: `That's ${chosen.english}. Find ${activeWord.english}!`, url: activeWord.audio.english },
    ]);
  };

  const handleChoiceTap = (chosen: VocabWord) => {
    audioManager.unlockFromUserGesture();
    if (chosen.id === activeWord.id) {
      handleCorrectAction();
    } else {
      handleWrongAction(chosen);
    }
  };

  if (!activeWord) return null;

  const totalSegments = wordsToLearn.length * 2;
  const currentSegment =
    stage === 'STEP_6_REPETITION'
      ? wordsToLearn.length + repIndex + 1
      : stage === 'COMPLETED'
        ? totalSegments
        : wordIndex + 1;

  const biboPromptText = (() => {
    if (feedbackState === 'correct') return activeWord.darijaBravo;
    if (feedbackState === 'retry' && wrongTappedWord) {
      return `أوووه! هادي ${wrongTappedWord.english.toUpperCase()}! ولكن حنا كنقلبو على ${activeWord.english.toUpperCase()}. جرب مرة أخرى!`;
    }
    if (stage === 'STEP_1_INTRO') return activeWord.darijaIntro;
    if (stage === 'STEP_2_ENGLISH') return `${DARIJA_SYSTEM_TEXT.listenCarefully} ${activeWord.english.toUpperCase()}!`;
    if (stage === 'STEP_3_ASSOCIATION') return activeWord.darijaAssoc;
    if (stage === 'STEP_4_CHALLENGE' || stage === 'STEP_6_REPETITION') {
      switch (questionType) {
        case 'identify':
          return DARIJA_SYSTEM_TEXT.questionIdentify;
        case 'find':
          return `${DARIJA_SYSTEM_TEXT.lookAtPictures} ${activeWord.darijaFindPrompt}`;
        case 'listen-select':
          return `${DARIJA_SYSTEM_TEXT.listenCarefully} ${activeWord.english.toUpperCase()}!`;
        case 'repeat':
          return DARIJA_SYSTEM_TEXT.repeatAfterMe;
        case 'whats-its-name':
          return revealedName
            ? `It's a ${activeWord.english.toUpperCase()}!`
            : DARIJA_SYSTEM_TEXT.questionWhatsItsName;
      }
    }
    return DARIJA_SYSTEM_TEXT.wordComplete;
  })();

  return (
    <div
      className="min-h-screen flex flex-col px-4 py-4 sm:px-6 sm:py-6"
      style={{ backgroundColor: world.themeBg }}
    >
      {/* Top Lesson HUD */}
      <div className="max-w-4xl w-full mx-auto flex items-center justify-between gap-3 mb-5">
        <button
          type="button"
          onClick={() => {
            clearTimers();
            audioManager.stopNarration();
            onExit();
          }}
          className="min-h-[48px] min-w-[48px] px-4 rounded-2xl bg-white border-3 border-[#1E3A5F] shadow-[0_4px_0_#1E3A5F] active:translate-y-1 flex items-center gap-2 font-display font-bold text-[#1E3A5F] cursor-pointer"
          aria-label="Back to world"
        >
          <ArrowLeft className="w-6 h-6" />
          <span className="hidden sm:inline">Back</span>
        </button>

        {/* Progress Dots */}
        <div className="flex-1 max-w-md flex items-center gap-2 bg-white/85 border-3 border-[#1E3A5F] rounded-2xl px-3 py-2">
          {Array.from({ length: totalSegments }).map((_, idx) => (
            <div
              key={idx}
              className={`h-3.5 flex-1 rounded-full transition-colors ${
                idx < currentSegment ? 'bg-[#22C55E]' : 'bg-slate-200'
              }`}
            />
          ))}
        </div>

        {/* Music Play/Pause + Star Count */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              audioManager.unlockFromUserGesture();
              if (settings.musicEnabled && !isPaused) {
                setIsPaused(true);
              } else {
                onUpdateSettings({ musicEnabled: true });
                setIsPaused(false);
              }
            }}
            className="min-h-[48px] min-w-[48px] px-3 rounded-2xl bg-white border-3 border-[#1E3A5F] shadow-[0_4px_0_#1E3A5F] flex items-center justify-center gap-1.5 text-[#1E3A5F] cursor-pointer"
            aria-label={isPaused || !settings.musicEnabled ? 'Resume music' : 'Pause music'}
          >
            <Music className="w-5 h-5 text-sky-600" />
            {isPaused || !settings.musicEnabled ? (
              <Play className="w-4 h-4" />
            ) : (
              <Pause className="w-4 h-4" />
            )}
          </button>

          <div className="min-h-[48px] px-4 rounded-2xl bg-amber-300 border-3 border-[#1E3A5F] flex items-center gap-1.5 font-display font-bold text-[#1E3A5F] tabular-nums">
            <Star className="w-5 h-5 fill-white text-[#1E3A5F]" />
            <span>{starsEarned}</span>
          </div>
        </div>
      </div>

      {/* Main Stage */}
      <div className="max-w-4xl w-full mx-auto flex-1 flex flex-col justify-between gap-6 pb-4">
        <BiboCompanion
          darijaText={biboPromptText}
          mood={feedbackState === 'correct' ? 'celebrate' : 'welcome'}
          onSpeak={() => playCurrentStageNarration()}
        />

        {/* STAGES 1, 2, 3: Structured Smart Audio Introduction */}
        {(stage === 'STEP_1_INTRO' ||
          stage === 'STEP_2_ENGLISH' ||
          stage === 'STEP_3_ASSOCIATION') && (
          <div className="flex-1 flex flex-col items-center justify-center">
            <button
              type="button"
              onClick={() => {
                audioManager.playSfx('tapObject');
                playCurrentStageNarration();
              }}
              className="w-full max-w-md bg-white border-4 border-[#1E3A5F] rounded-[2.5rem] p-6 sm:p-10 shadow-[0_10px_0_#E2D5BE] flex flex-col items-center justify-center gap-4 active:scale-[0.98] transition-transform cursor-pointer"
            >
              <CartoonIllustration
                wordId={activeWord.id}
                className="w-44 h-44 sm:w-56 sm:h-56 animate-float-slow"
              />

              {stage === 'STEP_1_INTRO' && (
                <p className="font-darija text-4xl sm:text-5xl font-extrabold text-[#1E293B]" dir="rtl">
                  {activeWord.darija}
                </p>
              )}

              {stage === 'STEP_2_ENGLISH' && (
                <div className="flex flex-col items-center gap-2">
                  <p className="font-display text-5xl sm:text-6xl font-bold tracking-wide text-[#0284C7] uppercase">
                    {activeWord.english}
                  </p>
                  <span className="inline-flex items-center gap-2 text-sm font-bold text-slate-500">
                    <Volume2 className="w-5 h-5 text-[#FF8A00]" />
                    Tap to hear again
                  </span>
                </div>
              )}

              {stage === 'STEP_3_ASSOCIATION' && (
                <div className="flex flex-col items-center gap-2">
                  <p className="font-darija text-3xl font-extrabold text-slate-700" dir="rtl">
                    {activeWord.darija}
                  </p>
                  <p className="font-display text-5xl sm:text-6xl font-bold text-[#16A34A] uppercase">
                    {activeWord.english}
                  </p>
                </div>
              )}
            </button>

            <div className="mt-6 flex items-center gap-4 w-full max-w-md">
              <button
                type="button"
                onClick={() => playCurrentStageNarration()}
                className="min-h-[64px] px-6 rounded-3xl bg-white hover:bg-amber-50 border-4 border-[#1E3A5F] shadow-[0_6px_0_#1E3A5F] active:translate-y-1 flex items-center justify-center gap-2 font-display text-lg font-bold text-[#1E3A5F] cursor-pointer"
                aria-label="Hear again"
              >
                <RotateCcw className="w-6 h-6" />
              </button>

              <button
                type="button"
                onClick={handleNextStep}
                className="flex-1 min-h-[64px] rounded-3xl bg-[#22C55E] hover:bg-[#16A34A] text-white border-4 border-[#1E3A5F] shadow-[0_6px_0_#1E3A5F] active:translate-y-1 flex items-center justify-center gap-3 font-display text-2xl font-bold cursor-pointer"
              >
                <span>{stage === 'STEP_3_ASSOCIATION' ? 'Challenge!' : 'Next'}</span>
                <ArrowRight className="w-7 h-7" />
              </button>
            </div>
          </div>
        )}

        {/* STAGE 4 & 6: Audio-Led Challenges (Types A, B, C, D, E) */}
        {(stage === 'STEP_4_CHALLENGE' || stage === 'STEP_6_REPETITION') && (
          <div className="flex-1 flex flex-col items-center justify-center gap-6">
            {/* QUESTION TYPE A — IDENTIFY THE OBJECT (1 picture + 3 spoken options) */}
            {questionType === 'identify' && (
              <>
                <div className="bg-white border-4 border-[#1E3A5F] rounded-[2.5rem] p-6 sm:p-8 shadow-[0_8px_0_#E2D5BE] flex flex-col items-center gap-3">
                  <CartoonIllustration
                    wordId={activeWord.id}
                    className="w-40 h-40 sm:w-48 sm:h-48 animate-float-slow"
                  />
                  <button
                    type="button"
                    onClick={() => playCurrentStageNarration()}
                    className="min-h-[48px] px-5 rounded-2xl bg-[#FF8A00] text-white border-2 border-[#1E3A5F] font-display font-bold flex items-center gap-2 cursor-pointer"
                  >
                    <Volume2 className="w-5 h-5" />
                    <span>Hear Choices</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full">
                  {choices.map((choice, idx) => {
                    const isWin = feedbackState === 'correct' && choice.id === activeWord.id;
                    const isWrong = wrongTappedWord?.id === choice.id;
                    const isSpeaking = speakingChoiceIdx === idx;
                    const speakerColors = ['bg-sky-500', 'bg-violet-500', 'bg-rose-500'];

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
                          onClick={() => {
                            setSpeakingChoiceIdx(idx);
                            audioManager
                              .playEnglish(choice.english, choice.audio.english)
                              .finally(() => setSpeakingChoiceIdx(null));
                          }}
                          className={`w-16 h-16 shrink-0 rounded-2xl ${speakerColors[idx % 3]} text-white border-3 border-[#1E3A5F] flex items-center justify-center cursor-pointer`}
                          aria-label={`Hear choice ${choice.english}`}
                        >
                          <Volume2 className="w-8 h-8" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleChoiceTap(choice)}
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
              </>
            )}

            {/* QUESTION TYPE B (FIND) & TYPE C (LISTEN & SELECT) */}
            {(questionType === 'find' || questionType === 'listen-select') && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    audioManager.playEnglish(activeWord.english, activeWord.audio.english)
                  }
                  className="min-h-[64px] px-8 rounded-3xl bg-[#FF8A00] hover:bg-[#F57C00] text-white border-4 border-[#1E3A5F] shadow-[0_6px_0_#1E3A5F] active:translate-y-1 flex items-center gap-3 font-display text-3xl font-bold uppercase cursor-pointer"
                >
                  <Volume2 className="w-8 h-8" />
                  <span>
                    {questionType === 'listen-select' && feedbackState !== 'correct'
                      ? 'Listen!'
                      : activeWord.english}
                  </span>
                </button>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 w-full">
                  {choices.map((choice) => {
                    const isWin = feedbackState === 'correct' && choice.id === activeWord.id;
                    const isWrong = wrongTappedWord?.id === choice.id;

                    return (
                      <button
                        key={choice.id}
                        type="button"
                        onClick={() => handleChoiceTap(choice)}
                        className={`min-h-[165px] sm:min-h-[220px] rounded-[2rem] border-4 border-[#1E3A5F] p-5 flex flex-col items-center justify-center gap-3 transition-all cursor-pointer ${
                          isWin
                            ? 'bg-emerald-100 shadow-[0_8px_0_#16A34A] scale-[1.03]'
                            : isWrong
                              ? 'bg-amber-50 animate-gentle-wiggle'
                              : 'bg-white hover:bg-amber-50/40 shadow-[0_8px_0_#1E3A5F] active:translate-y-1'
                        }`}
                      >
                        <CartoonIllustration
                          wordId={choice.id}
                          className="w-32 h-32 sm:w-40 sm:h-40"
                        />
                        {isWin && (
                          <div className="flex items-center gap-1.5 text-emerald-700 font-display font-bold text-xl">
                            <CheckCircle2 className="w-6 h-6" />
                            <span>{choice.english}</span>
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {/* QUESTION TYPE D — REPEAT AFTER ME */}
            {questionType === 'repeat' && (
              <div className="w-full max-w-md flex flex-col items-center gap-6">
                <button
                  type="button"
                  onClick={() =>
                    audioManager.playEnglish(activeWord.english, activeWord.audio.english)
                  }
                  className="w-full bg-white border-4 border-[#1E3A5F] rounded-[2.5rem] p-8 shadow-[0_10px_0_#E2D5BE] flex flex-col items-center gap-4 active:scale-[0.98] cursor-pointer"
                >
                  <CartoonIllustration
                    wordId={activeWord.id}
                    className="w-40 h-40 sm:w-48 sm:h-48 animate-float-slow"
                  />
                  <p className="font-display text-5xl font-bold text-[#0284C7] uppercase">
                    {activeWord.english}
                  </p>
                  <span className="inline-flex items-center gap-2 text-base font-bold text-[#FF8A00]">
                    <Mic className="w-5 h-5" />
                    Say "{activeWord.english}" aloud!
                  </span>
                </button>

                <div className="flex items-center gap-4 w-full">
                  <button
                    type="button"
                    onClick={() =>
                      audioManager.playEnglish(activeWord.english, activeWord.audio.english)
                    }
                    className="min-h-[64px] px-6 rounded-3xl bg-white border-4 border-[#1E3A5F] shadow-[0_6px_0_#1E3A5F] flex items-center justify-center gap-2 font-display font-bold text-[#1E3A5F] cursor-pointer"
                    aria-label="Listen again"
                  >
                    <Volume2 className="w-7 h-7 text-[#FF8A00]" />
                  </button>
                  <button
                    type="button"
                    onClick={handleCorrectAction}
                    className="flex-1 min-h-[64px] rounded-3xl bg-[#22C55E] hover:bg-[#16A34A] text-white border-4 border-[#1E3A5F] shadow-[0_6px_0_#1E3A5F] active:translate-y-1 font-display text-2xl font-bold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <CheckCircle2 className="w-7 h-7" />
                    <span>I Said It!</span>
                  </button>
                </div>
              </div>
            )}

            {/* QUESTION TYPE E — WHAT IS ITS NAME? */}
            {questionType === 'whats-its-name' && (
              <div className="w-full max-w-md flex flex-col items-center gap-6">
                <button
                  type="button"
                  onClick={() => {
                    if (revealedName) {
                      handleCorrectAction();
                    } else {
                      setRevealedName(true);
                      audioManager.playEnglish(
                        `It's a ${activeWord.english}!`,
                        activeWord.audio.english
                      );
                    }
                  }}
                  className="w-full bg-white border-4 border-[#1E3A5F] rounded-[2.5rem] p-8 shadow-[0_10px_0_#E2D5BE] flex flex-col items-center gap-4 cursor-pointer"
                >
                  <CartoonIllustration
                    wordId={activeWord.id}
                    className="w-44 h-44 sm:w-52 sm:h-52 animate-float-slow"
                  />
                  {revealedName ? (
                    <p className="font-display text-4xl sm:text-5xl font-bold text-[#16A34A] uppercase">
                      It's a {activeWord.english}!
                    </p>
                  ) : (
                    <p className="font-darija text-2xl font-extrabold text-[#FF8A00]" dir="rtl">
                      فكر شوية... شنو سميتها؟
                    </p>
                  )}
                </button>

                {revealedName && (
                  <button
                    type="button"
                    onClick={handleCorrectAction}
                    className="w-full min-h-[64px] rounded-3xl bg-[#22C55E] hover:bg-[#16A34A] text-white border-4 border-[#1E3A5F] shadow-[0_6px_0_#1E3A5F] active:translate-y-1 font-display text-2xl font-bold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Star className="w-7 h-7 fill-white" />
                    <span>Great! Next</span>
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {stage === 'COMPLETED' && (
        <CelebrationOverlay
          titleDarija={DARIJA_SYSTEM_TEXT.wordComplete}
          titleEnglish={`Great job learning ${world.englishTitle}!`}
          starsEarned={starsEarned}
          onContinue={() => onCompleteLesson(starsEarned)}
          onReplay={() => {
            setWordIndex(0);
            setRepIndex(0);
            setStarsEarned(0);
            setStage('STEP_1_INTRO');
          }}
        />
      )}
    </div>
  );
};
