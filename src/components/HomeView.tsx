import React, { useState } from 'react';
import { Award, Gamepad2, Lock, Music, Play, Star, Volume2, VolumeX } from 'lucide-react';
import { audioManager } from '@/src/audio/audioManager';
import { DARIJA_SYSTEM_TEXT, MASCOT_AUDIO_ASSETS } from '@/src/audio/audioManifest';
import { CartoonIllustration } from '@/src/components/CartoonIllustration';
import { PWAInstallButton } from '@/src/components/PWAInstallButton';
import { ChildProgressState, WorldCategory } from '@/src/types/game';
import { ALL_WORDS, getWorldProgressSummary, WORLDS } from '@/src/utils/storage';

interface HomeViewProps {
  progress: ChildProgressState;
  onQuickPlay: () => void;
  onSelectWorld: (world: WorldCategory) => void;
  onOpenMiniGames: () => void;
  onOpenRewards: () => void;
  onOpenParent: () => void;
  onToggleSound: () => void;
  onToggleMusic: () => void;
}

const BIBO_WELCOME_IMG = '/src/assets/images/bibo_mascot_welcome_1797091191591.jpg';

export const HomeView: React.FC<HomeViewProps> = ({
  progress,
  onQuickPlay,
  onSelectWorld,
  onOpenMiniGames,
  onOpenRewards,
  onOpenParent,
  onToggleSound,
  onToggleMusic,
}) => {
  const [biboError, setBiboError] = useState(false);
  const [bannerErrors, setBannerErrors] = useState<Record<string, boolean>>({});

  const learnedTotal = ALL_WORDS.filter((w) => progress.words[w.id]?.learned).length;

  const triggerBiboWelcome = () => {
    audioManager.unlockFromUserGesture();
    audioManager.playSfx('biboWelcome');
    audioManager.playMascotPhrase('homeWelcome', DARIJA_SYSTEM_TEXT.biboWelcome);
  };

  return (
    <div className="min-h-screen bg-[#FFF9EE] pb-12">
      {/* Compact Kid-Friendly Top Bar */}
      <header className="max-w-6xl mx-auto px-4 pt-4 pb-2 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              audioManager.unlockFromUserGesture();
              audioManager.playSfx('collectStar');
              onOpenRewards();
            }}
            className="min-h-[52px] px-4 rounded-2xl bg-amber-300 border-3 border-[#1E3A5F] shadow-[0_4px_0_#1E3A5F] active:translate-y-1 flex items-center gap-2 font-display text-lg font-bold text-[#1E3A5F] tabular-nums cursor-pointer"
            aria-label="Open stickers and rewards"
          >
            <Star className="w-6 h-6 fill-white text-[#1E3A5F]" />
            <span>{progress.stars}</span>
          </button>

          <span className="hidden sm:inline font-display text-sm font-bold text-slate-600 tabular-nums">
            {learnedTotal} / {ALL_WORDS.length} words
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Music On/Off Quick Toggle */}
          <button
            type="button"
            onClick={() => {
              audioManager.unlockFromUserGesture();
              onToggleMusic();
            }}
            className={`min-h-[52px] min-w-[52px] px-3.5 rounded-2xl border-3 border-[#1E3A5F] shadow-[0_4px_0_#1E3A5F] active:translate-y-1 flex items-center justify-center gap-1.5 font-display text-xs font-bold cursor-pointer ${
              progress.settings.musicEnabled
                ? 'bg-sky-100 text-[#1E3A5F]'
                : 'bg-slate-200 text-slate-500'
            }`}
            aria-label={progress.settings.musicEnabled ? 'Turn music off' : 'Turn music on'}
          >
            <Music className="w-5 h-5" />
            <span className="hidden sm:inline">
              {progress.settings.musicEnabled ? 'Music' : 'No Music'}
            </span>
          </button>

          {/* Voice/SFX Toggle */}
          <button
            type="button"
            onClick={() => {
              audioManager.unlockFromUserGesture();
              onToggleSound();
            }}
            className={`min-h-[52px] min-w-[52px] px-4 rounded-2xl border-3 border-[#1E3A5F] shadow-[0_4px_0_#1E3A5F] active:translate-y-1 flex items-center justify-center gap-2 font-display font-bold cursor-pointer ${
              progress.settings.soundEnabled
                ? 'bg-white text-[#1E3A5F]'
                : 'bg-slate-200 text-slate-600'
            }`}
            aria-label={progress.settings.soundEnabled ? 'Mute sound' : 'Turn sound on'}
          >
            {progress.settings.soundEnabled ? (
              <Volume2 className="w-6 h-6 text-[#0284C7]" />
            ) : (
              <VolumeX className="w-6 h-6 text-slate-500" />
            )}
          </button>

          <PWAInstallButton variant="header" />

          <button
            type="button"
            onClick={() => {
              audioManager.playSfx('tapObject');
              onOpenParent();
            }}
            className="min-h-[52px] px-4 rounded-2xl bg-white border-3 border-[#1E3A5F] shadow-[0_4px_0_#1E3A5F] active:translate-y-1 flex items-center gap-2 font-display text-sm font-bold text-[#1E3A5F] cursor-pointer"
            aria-label="Parent Area"
          >
            <Lock className="w-4 h-4" />
            <span>Parents</span>
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 space-y-8 mt-2">
        {/* Hero Welcome Card with BIBO & Big PLAY CTA */}
        <section className="bg-white border-4 border-[#1E3A5F] rounded-[2.25rem] p-5 sm:p-8 shadow-[0_10px_0_#E2D5BE] grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-5 flex justify-center">
            <button
              type="button"
              onClick={triggerBiboWelcome}
              className="w-48 h-48 sm:w-60 sm:h-60 rounded-[2rem] overflow-hidden border-4 border-[#1E3A5F] bg-[#FFF4DC] shadow-[0_6px_0_#1E3A5F] active:scale-95 transition-transform cursor-pointer"
              aria-label="Tap Bibo to hear welcome"
            >
              {!biboError ? (
                <img
                  src={BIBO_WELCOME_IMG}
                  alt="Bibo mascot waving hello"
                  referrerPolicy="no-referrer"
                  onError={() => setBiboError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-sky-200 font-display text-3xl font-bold text-[#1E3A5F]">
                  BIBO
                </div>
              )}
            </button>
          </div>

          <div className="md:col-span-7 flex flex-col items-center md:items-start text-center md:text-left gap-4">
            <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#1E3A5F] leading-tight">
              My Little English Adventure
            </h1>

            <button
              type="button"
              onClick={triggerBiboWelcome}
              className="w-full bg-[#FFF9EE] border-3 border-[#1E3A5F] rounded-2xl px-4 py-3 flex items-center justify-between gap-3 cursor-pointer"
            >
              <span
                className="font-darija text-xl sm:text-2xl font-extrabold text-[#1E293B] text-right flex-1"
                dir="rtl"
              >
                {DARIJA_SYSTEM_TEXT.biboWelcome}
              </span>
              <Volume2 className="w-6 h-6 text-[#FF8A00] shrink-0" />
            </button>

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 w-full pt-1">
              <button
                type="button"
                onClick={async () => {
                  audioManager.unlockFromUserGesture();
                  await audioManager.playSfx('openGame');
                  audioManager.playDarija(
                    DARIJA_SYSTEM_TEXT.startGame,
                    MASCOT_AUDIO_ASSETS.startGame
                  );
                  onQuickPlay();
                }}
                className="flex-1 sm:flex-none min-h-[72px] px-10 rounded-3xl bg-[#FF8A00] hover:bg-[#F57C00] text-white font-display text-3xl font-bold border-4 border-[#1E3A5F] shadow-[0_7px_0_#1E3A5F] active:translate-y-1 active:shadow-[0_2px_0_#1E3A5F] flex items-center justify-center gap-3 cursor-pointer"
              >
                <Play className="w-8 h-8 fill-white" />
                <span>PLAY</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  audioManager.unlockFromUserGesture();
                  audioManager.playSfx('selectWorld');
                  onOpenMiniGames();
                }}
                className="min-h-[72px] px-7 rounded-3xl bg-[#14B8A6] hover:bg-[#0D9488] text-white font-display text-2xl font-bold border-4 border-[#1E3A5F] shadow-[0_7px_0_#1E3A5F] active:translate-y-1 active:shadow-[0_2px_0_#1E3A5F] flex items-center justify-center gap-2.5 cursor-pointer"
              >
                <Gamepad2 className="w-7 h-7" />
                <span>Games</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  audioManager.unlockFromUserGesture();
                  audioManager.playSfx('unlockSticker');
                  onOpenRewards();
                }}
                className="min-h-[72px] px-6 rounded-3xl bg-[#FACC15] hover:bg-[#EAB308] text-[#1E3A5F] font-display text-2xl font-bold border-4 border-[#1E3A5F] shadow-[0_7px_0_#1E3A5F] active:translate-y-1 active:shadow-[0_2px_0_#1E3A5F] flex items-center justify-center gap-2 cursor-pointer"
              >
                <Award className="w-7 h-7" />
                <span>Stickers</span>
              </button>
            </div>
          </div>
        </section>

        {/* 7 Illustrated Learning Worlds */}
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1E3A5F]">
              Learning Worlds
            </h2>
            <p className="font-darija text-lg sm:text-xl font-extrabold text-slate-600" dir="rtl">
              اختار عالم باش تبدا!
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {WORLDS.map((world) => {
              const summary = getWorldProgressSummary(progress, world.id);
              const showBanner = world.bannerImage && !bannerErrors[world.id];

              return (
                <button
                  key={world.id}
                  type="button"
                  onClick={() => {
                    audioManager.unlockFromUserGesture();
                    audioManager.playSfx('selectWorld');
                    onSelectWorld(world);
                  }}
                  style={{ backgroundColor: world.themeBg }}
                  className="group rounded-[2rem] border-4 border-[#1E3A5F] p-5 shadow-[0_8px_0_#1E3A5F] active:translate-y-1 active:shadow-[0_3px_0_#1E3A5F] flex flex-col gap-4 text-left transition-transform cursor-pointer"
                >
                  <div className="w-full aspect-[4/3] rounded-2xl overflow-hidden border-3 border-[#1E3A5F] bg-white flex items-center justify-center">
                    {showBanner ? (
                      <img
                        src={world.bannerImage}
                        alt={world.englishTitle}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setBannerErrors((prev) => ({ ...prev, [world.id]: true }))
                        }
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="grid grid-cols-2 gap-3 p-4">
                        {world.words.slice(0, 4).map((w) => (
                          <CartoonIllustration
                            key={w.id}
                            wordId={w.id}
                            className="w-20 h-20 sm:w-24 sm:h-24"
                          />
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-3 w-full">
                    <div>
                      <h3 className="font-display text-2xl font-bold text-[#1E3A5F]">
                        {world.englishTitle}
                      </h3>
                      <p className="text-xs font-bold text-slate-600 tabular-nums mt-0.5">
                        {summary.learnedCount} / {summary.totalCount} learned
                      </p>
                    </div>
                    <span className="font-darija text-2xl font-extrabold text-[#1E293B]" dir="rtl">
                      {world.darijaTitle}
                    </span>
                  </div>

                  <div className="w-full h-3 bg-white border-2 border-[#1E3A5F] rounded-full overflow-hidden">
                    <div
                      className="h-full transition-all"
                      style={{
                        width: `${Math.round((summary.learnedCount / summary.totalCount) * 100)}%`,
                        backgroundColor: world.themeAccent,
                      }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
};
