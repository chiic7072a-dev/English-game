import {
  EFFECT_AUDIO_ASSETS,
  MASCOT_AUDIO_ASSETS,
  MUSIC_AUDIO_ASSETS,
  SYSTEM_AUDIO_ASSETS,
} from './audioManifest';

export type SoundEffectType =
  | 'openGame'
  | 'biboWelcome'
  | 'selectWorld'
  | 'tapObject'
  | 'newWord'
  | 'correct'
  | 'wrong'
  | 'completeChallenge'
  | 'unlockSticker'
  | 'collectStar'
  | 'nextLesson'
  // Legacy aliases kept for backwards compatibility
  | 'pop'
  | 'success'
  | 'tryAgain'
  | 'celebrate'
  | 'paint'
  | 'star';

export interface SpeakingState {
  isSpeaking: boolean;
  role: 'bibo' | 'english' | null;
}

type SpeakingListener = (state: SpeakingState) => void;

interface QueueTask {
  id: number;
  priority: 1 | 2 | 3; // 1 = BIBO narration, 2 = English pronunciation, 3 = SFX
  run: (isCancelled: () => boolean) => Promise<void>;
}

class AudioManager {
  // User settings
  private soundEnabled = true; // SFX
  private voiceEnabled = true; // Narration
  private musicEnabled = true;
  private musicVolume = 0.35;
  private sfxVolume = 0.75;
  private voiceVolume = 1.0;
  private arabicTtsFallback = true;

  // Engine state
  private unlocked = false;
  private audioCtx: AudioContext | null = null;
  private availabilityCache = new Map<string, boolean>();
  private activeVoiceAudio: HTMLAudioElement | null = null;

  // Priority queue & cancellation
  private queue: QueueTask[] = [];
  private isProcessingQueue = false;
  private currentGeneration = 0;
  private taskIdCounter = 0;

  // Speaking state listeners (for BIBO animated mouth!)
  private speakingState: SpeakingState = { isSpeaking: false, role: null };
  private listeners = new Set<SpeakingListener>();

  // Background Music Controller
  private musicAudio: HTMLAudioElement | null = null;
  private musicUsingFile = false;
  private musicPaused = false;
  private musicPlaying = false;
  private synthMusicTimer: number | null = null;
  private synthStep = 0;
  private isDucked = false;
  private musicGainNode: GainNode | null = null;

  public subscribe(listener: SpeakingListener): () => void {
    this.listeners.add(listener);
    listener(this.speakingState);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private setSpeaking(isSpeaking: boolean, role: 'bibo' | 'english' | null) {
    this.speakingState = { isSpeaking, role };
    this.applyMusicDucking(isSpeaking);
    this.listeners.forEach((fn) => fn(this.speakingState));
  }

  public configure(options: {
    soundEnabled: boolean;
    voiceEnabled?: boolean;
    musicEnabled?: boolean;
    musicVolume?: number;
    sfxVolume?: number;
    voiceVolume?: number;
    arabicTtsFallback: boolean;
  }) {
    this.soundEnabled = options.soundEnabled;
    if (typeof options.voiceEnabled === 'boolean') this.voiceEnabled = options.voiceEnabled;
    if (typeof options.musicEnabled === 'boolean') this.musicEnabled = options.musicEnabled;
    if (typeof options.musicVolume === 'number') this.musicVolume = options.musicVolume;
    if (typeof options.sfxVolume === 'number') this.sfxVolume = options.sfxVolume;
    if (typeof options.voiceVolume === 'number') this.voiceVolume = options.voiceVolume;
    this.arabicTtsFallback = options.arabicTtsFallback;

    if (!this.voiceEnabled) {
      this.stopNarration();
    }

    if (!this.musicEnabled || this.musicPaused) {
      this.stopMusicLoop();
    } else if (this.unlocked && this.musicEnabled && !this.musicPaused) {
      this.startMusic();
    }

    this.updateMusicOutputVolume();
  }

  /**
   * Must be called on the child's first deliberate tap (e.g. PLAY button or Bibo tap)
   * to satisfy Android/iOS Web Audio and speechSynthesis autoplay policies.
   */
  public unlockFromUserGesture() {
    this.unlocked = true;
    const ctx = this.getAudioContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    if (this.musicEnabled && !this.musicPaused) {
      this.startMusic();
    }
  }

  private getAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.audioCtx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (Ctx) {
        this.audioCtx = new Ctx();
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended' && this.unlocked) {
      this.audioCtx.resume().catch(() => {});
    }
    return this.audioCtx;
  }

  // =========================================================================
  // 1. BACKGROUND MUSIC CONTROLLER (Soft Xylophone / Piano / Marimba + Ducking)
  // =========================================================================

  private getEffectiveMusicVolume(): number {
    if (!this.musicEnabled || this.musicPaused) return 0;
    const duckFactor = this.isDucked ? 0.12 : 1.0; // 12% during narration
    return Math.max(0, Math.min(1, this.musicVolume * duckFactor));
  }

  private applyMusicDucking(ducked: boolean) {
    this.isDucked = ducked;
    this.updateMusicOutputVolume();
  }

  private updateMusicOutputVolume() {
    const target = this.getEffectiveMusicVolume();
    if (this.musicAudio && this.musicUsingFile) {
      this.musicAudio.volume = target;
    }
    if (this.musicGainNode && this.audioCtx) {
      const now = this.audioCtx.currentTime;
      this.musicGainNode.gain.cancelScheduledValues(now);
      this.musicGainNode.gain.setTargetAtTime(target * 0.22, now, 0.18);
    }
  }

  public async startMusic() {
    if (!this.musicEnabled || this.musicPaused || this.musicPlaying || typeof window === 'undefined') {
      return;
    }
    this.musicPlaying = true;

    const hasTrack = await this.hasRecordedAudio(MUSIC_AUDIO_ASSETS.backgroundTheme);
    if (!this.musicEnabled || this.musicPaused) {
      this.musicPlaying = false;
      return;
    }

    if (hasTrack) {
      this.musicUsingFile = true;
      if (!this.musicAudio) {
        this.musicAudio = new Audio(MUSIC_AUDIO_ASSETS.backgroundTheme);
        this.musicAudio.loop = true;
      }
      this.musicAudio.volume = this.getEffectiveMusicVolume();
      this.musicAudio.play().catch(() => {
        // Fallback to synthesized children's soundtrack if blocked
        this.musicUsingFile = false;
        this.startSynthMusicLoop();
      });
    } else {
      this.musicUsingFile = false;
      this.startSynthMusicLoop();
    }
  }

  private startSynthMusicLoop() {
    if (this.synthMusicTimer !== null || typeof window === 'undefined') return;
    const ctx = this.getAudioContext();
    if (!ctx) return;

    if (!this.musicGainNode) {
      this.musicGainNode = ctx.createGain();
      this.musicGainNode.gain.value = this.getEffectiveMusicVolume() * 0.22;
      this.musicGainNode.connect(ctx.destination);
    }

    // Playful, gentle 16-beat C-major preschool melody (xylophone + warm marimba chords)
    const melody = [
      523.25, 659.25, 783.99, 659.25,
      880.00, 783.99, 659.25, 587.33,
      523.25, 587.33, 659.25, 783.99,
      659.25, 587.33, 523.25, 0,
    ];
    const bass = [
      261.63, 0, 392.00, 0,
      349.23, 0, 261.63, 0,
      261.63, 0, 392.00, 0,
      392.00, 0, 261.63, 0,
    ];

    this.synthMusicTimer = window.setInterval(() => {
      if (!this.musicEnabled || this.musicPaused || !this.musicPlaying) {
        this.stopMusicLoop();
        return;
      }
      const audioContext = this.getAudioContext();
      if (!audioContext || audioContext.state !== 'running' || !this.musicGainNode) return;

      const idx = this.synthStep % melody.length;
      this.synthStep += 1;
      const now = audioContext.currentTime;

      const note = melody[idx];
      if (note > 0) {
        // Soft xylophone / bell tone
        const osc = audioContext.createOscillator();
        const env = audioContext.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(note, now);
        env.gain.setValueAtTime(0.001, now);
        env.gain.exponentialRampToValueAtTime(0.32, now + 0.02);
        env.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
        osc.connect(env);
        env.connect(this.musicGainNode);
        osc.start(now);
        osc.stop(now + 0.45);
      }

      const bassNote = bass[idx];
      if (bassNote > 0) {
        // Warm marimba bass pulse
        const osc = audioContext.createOscillator();
        const env = audioContext.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(bassNote, now);
        env.gain.setValueAtTime(0.001, now);
        env.gain.exponentialRampToValueAtTime(0.28, now + 0.03);
        env.gain.exponentialRampToValueAtTime(0.001, now + 0.58);
        osc.connect(env);
        env.connect(this.musicGainNode);
        osc.start(now);
        osc.stop(now + 0.6);
      }
    }, 520);
  }

  public stopMusicLoop() {
    this.musicPlaying = false;
    if (this.musicAudio) {
      this.musicAudio.pause();
    }
    if (this.synthMusicTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.synthMusicTimer);
      this.synthMusicTimer = null;
    }
  }

  public pauseMusic() {
    this.musicPaused = true;
    this.stopMusicLoop();
  }

  public resumeMusic() {
    this.musicPaused = false;
    if (this.musicEnabled && this.unlocked) {
      this.startMusic();
    }
  }

  public isMusicActive(): boolean {
    return this.musicEnabled && !this.musicPaused && this.musicPlaying;
  }

  // =========================================================================
  // 2. SOUND EFFECTS CONTROLLER (11 Named Preschool SFX + File Overrides)
  // =========================================================================

  private normalizeSfxType(type: SoundEffectType): keyof typeof EFFECT_AUDIO_ASSETS {
    switch (type) {
      case 'pop':
        return 'tapObject';
      case 'paint':
        return 'tapObject';
      case 'success':
        return 'correct';
      case 'tryAgain':
        return 'wrong';
      case 'celebrate':
        return 'completeChallenge';
      case 'star':
        return 'collectStar';
      default:
        return type;
    }
  }

  public async playSfx(type: SoundEffectType): Promise<void> {
    if (!this.soundEnabled || this.sfxVolume <= 0.01) return;
    const normalized = this.normalizeSfxType(type);
    const fileUrl = EFFECT_AUDIO_ASSETS[normalized];

    if (fileUrl) {
      const played = await this.playOneShotFile(fileUrl, this.sfxVolume);
      if (played) return;
    }

    this.playSynthesizedSfx(normalized);
  }

  private playSynthesizedSfx(type: keyof typeof EFFECT_AUDIO_ASSETS) {
    const ctx = this.getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const vol = Math.max(0.02, this.sfxVolume * 0.16);

    const tone = (
      freq: number,
      startOffset: number,
      duration: number,
      oscType: OscillatorType = 'sine',
      gainMult = 1
    ) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = oscType;
      osc.frequency.setValueAtTime(freq, now + startOffset);
      gain.gain.setValueAtTime(0.001, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(vol * gainMult, now + startOffset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + startOffset + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration + 0.02);
    };

    switch (type) {
      case 'openGame':
        tone(392, 0, 0.14, 'triangle', 0.9);
        tone(523.25, 0.09, 0.14, 'triangle', 1);
        tone(659.25, 0.18, 0.22, 'triangle', 1.1);
        break;
      case 'biboWelcome':
        tone(587.33, 0, 0.1, 'sine', 0.9);
        tone(783.99, 0.08, 0.12, 'sine', 1);
        tone(1046.5, 0.17, 0.16, 'triangle', 0.9);
        break;
      case 'selectWorld':
        tone(440, 0, 0.08, 'triangle', 0.9);
        tone(587.33, 0.06, 0.12, 'triangle', 1);
        break;
      case 'tapObject':
        tone(520, 0, 0.08, 'sine', 0.85);
        tone(680, 0.04, 0.08, 'triangle', 0.7);
        break;
      case 'newWord':
        tone(523.25, 0, 0.1, 'sine', 0.8);
        tone(659.25, 0.07, 0.1, 'sine', 0.9);
        tone(783.99, 0.14, 0.16, 'triangle', 1);
        tone(1046.5, 0.22, 0.2, 'sine', 0.8);
        break;
      case 'correct':
        // Sparkle + happy chime
        tone(523.25, 0, 0.12, 'triangle', 1);
        tone(659.25, 0.09, 0.12, 'triangle', 1);
        tone(783.99, 0.18, 0.16, 'triangle', 1.1);
        tone(1046.5, 0.27, 0.28, 'sine', 1.1);
        break;
      case 'wrong':
        // Gentle funny boing (soft warm pitch glide, never harsh!)
        {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(340, now);
          osc.frequency.exponentialRampToValueAtTime(240, now + 0.16);
          osc.frequency.exponentialRampToValueAtTime(290, now + 0.26);
          gain.gain.setValueAtTime(0.001, now);
          gain.gain.exponentialRampToValueAtTime(vol * 0.8, now + 0.03);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.3);
        }
        break;
      case 'completeChallenge':
        [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
          tone(f, i * 0.09, 0.26, 'triangle', 1);
        });
        break;
      case 'unlockSticker':
        [587.33, 739.99, 880, 1174.66].forEach((f, i) => {
          tone(f, i * 0.08, 0.24, 'sine', 0.95);
        });
        break;
      case 'collectStar':
        tone(783.99, 0, 0.1, 'triangle', 0.95);
        tone(1174.66, 0.08, 0.18, 'triangle', 1);
        break;
      case 'nextLesson':
        tone(440, 0, 0.09, 'sine', 0.8);
        tone(659.25, 0.08, 0.15, 'triangle', 0.9);
        break;
    }
  }

  // =========================================================================
  // 3. FILE AVAILABILITY & VOICE PLAYBACK PRIMITIVES
  // =========================================================================

  public async hasRecordedAudio(url: string): Promise<boolean> {
    if (this.availabilityCache.has(url)) {
      return this.availabilityCache.get(url)!;
    }
    try {
      const res = await fetch(url, { method: 'HEAD' });
      const contentType = res.headers.get('content-type') || '';
      const exists =
        res.ok && (contentType.startsWith('audio/') || contentType.includes('octet-stream'));
      this.availabilityCache.set(url, exists);
      return exists;
    } catch {
      this.availabilityCache.set(url, false);
      return false;
    }
  }

  private async playOneShotFile(url: string, volume: number): Promise<boolean> {
    const exists = await this.hasRecordedAudio(url);
    if (!exists) return false;
    return new Promise((resolve) => {
      try {
        const audio = new Audio(url);
        audio.volume = Math.max(0, Math.min(1, volume));
        audio.onended = () => resolve(true);
        audio.onerror = () => resolve(false);
        audio.play().catch(() => resolve(false));
      } catch {
        resolve(false);
      }
    });
  }

  private async playVoiceFile(url: string, isCancelled: () => boolean): Promise<boolean> {
    if (!this.voiceEnabled || this.voiceVolume <= 0.01) return false;
    const exists = await this.hasRecordedAudio(url);
    if (!exists || isCancelled()) return false;

    return new Promise((resolve) => {
      try {
        if (this.activeVoiceAudio) {
          this.activeVoiceAudio.pause();
        }
        const audio = new Audio(url);
        audio.volume = Math.max(0, Math.min(1, this.voiceVolume));
        this.activeVoiceAudio = audio;
        audio.onended = () => {
          if (this.activeVoiceAudio === audio) this.activeVoiceAudio = null;
          resolve(true);
        };
        audio.onerror = () => {
          if (this.activeVoiceAudio === audio) this.activeVoiceAudio = null;
          resolve(false);
        };
        audio.play().catch(() => resolve(false));
      } catch {
        resolve(false);
      }
    });
  }

  private pickBestVoice(langPrefix: string): SpeechSynthesisVoice | null {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return null;

    const matching = voices.filter((v) =>
      v.lang.toLowerCase().startsWith(langPrefix.toLowerCase())
    );
    if (!matching.length) return null;

    if (langPrefix.toLowerCase() === 'ar') {
      const maVoice = matching.find((v) => v.lang.toLowerCase() === 'ar-ma');
      if (maVoice) return maVoice;
    }

    const preferred = matching.find((v) =>
      /natural|google|samantha|daniel|karen|serena|aria/i.test(v.name)
    );
    return preferred || matching[0];
  }

  private speakTts(
    text: string,
    lang: 'en-US' | 'ar-MA',
    rate: number,
    pitch: number,
    isCancelled: () => boolean
  ): Promise<boolean> {
    if (!this.voiceEnabled || this.voiceVolume <= 0.01 || isCancelled()) {
      return Promise.resolve(false);
    }
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return Promise.resolve(false);
    }

    const prefix = lang.startsWith('ar') ? 'ar' : 'en';
    const voice = this.pickBestVoice(prefix);

    // Never read Arabic/Darija with a non-Arabic voice
    if (prefix === 'ar' && (!voice || !this.arabicTtsFallback)) {
      return Promise.resolve(false);
    }

    return new Promise((resolve) => {
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = voice ? voice.lang : lang;
        if (voice) utterance.voice = voice;
        utterance.rate = rate;
        utterance.pitch = pitch;
        utterance.volume = Math.max(0, Math.min(1, this.voiceVolume));
        utterance.onend = () => resolve(true);
        utterance.onerror = () => resolve(false);
        window.speechSynthesis.speak(utterance);
      } catch {
        resolve(false);
      }
    });
  }

  // =========================================================================
  // 4. PRIORITY QUEUE & MIXING ENGINE (No Overlapping Voices!)
  // =========================================================================

  public stopNarration() {
    this.currentGeneration += 1;
    this.queue = [];
    if (this.activeVoiceAudio) {
      this.activeVoiceAudio.pause();
      this.activeVoiceAudio.currentTime = 0;
      this.activeVoiceAudio = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this.setSpeaking(false, null);
  }

  public stopAll() {
    this.stopNarration();
    this.stopMusicLoop();
  }

  private enqueue(priority: 1 | 2 | 3, run: (isCancelled: () => boolean) => Promise<void>): Promise<void> {
    const gen = this.currentGeneration;
    const isCancelled = () => gen !== this.currentGeneration;

    return new Promise<void>((resolve) => {
      this.queue.push({
        id: ++this.taskIdCounter,
        priority,
        run: async (cancelledCheck) => {
          try {
            await run(() => isCancelled() || cancelledCheck());
          } finally {
            resolve();
          }
        },
      });
      this.processQueue();
    });
  }

  private async processQueue() {
    if (this.isProcessingQueue) return;
    this.isProcessingQueue = true;

    while (this.queue.length > 0) {
      const task = this.queue.shift()!;
      const gen = this.currentGeneration;
      await task.run(() => gen !== this.currentGeneration);
    }

    this.isProcessingQueue = false;
    this.setSpeaking(false, null);
  }

  /**
   * Cancels any conflicting narration and runs a sequential audio script cleanly.
   * Ensures music ducks to ~12% while BIBO or English voices speak.
   */
  public async runSequence(
    steps: Array<{
      type: 'darija' | 'english' | 'sfx' | 'pause';
      text?: string;
      url?: string;
      sfx?: SoundEffectType;
      ms?: number;
    }>,
    interruptExisting = true
  ): Promise<void> {
    if (interruptExisting) {
      this.stopNarration();
    }

    await this.enqueue(1, async (isCancelled) => {
      for (const step of steps) {
        if (isCancelled()) return;

        if (step.type === 'pause') {
          await new Promise((r) => setTimeout(r, step.ms ?? 450));
          continue;
        }

        if (step.type === 'sfx' && step.sfx) {
          await this.playSfx(step.sfx);
          continue;
        }

        if (step.type === 'english' && step.text) {
          if (!this.voiceEnabled) continue;
          this.setSpeaking(true, 'english');
          let played = false;
          if (step.url) {
            played = await this.playVoiceFile(step.url, isCancelled);
          }
          if (!played && !isCancelled()) {
            played = await this.speakTts(step.text, 'en-US', 0.82, 1.08, isCancelled);
          }
          if (!played && !isCancelled()) {
            await this.playSfx('tapObject');
          }
          this.setSpeaking(false, null);
        }

        if (step.type === 'darija' && step.text) {
          if (!this.voiceEnabled) continue;
          this.setSpeaking(true, 'bibo');
          let played = false;
          if (step.url) {
            played = await this.playVoiceFile(step.url, isCancelled);
          }
          if (!played && !isCancelled()) {
            played = await this.speakTts(step.text, 'ar-MA', 0.9, 1.05, isCancelled);
          }
          if (!played && !isCancelled()) {
            // Visual Darija bubble animates while gentle Bibo chime sounds
            await this.playSfx('tapObject');
            await new Promise((r) => setTimeout(r, 650));
          }
          this.setSpeaking(false, null);
        }
      }
    });
  }

  // Convenience single-call helpers built on top of the Priority Queue & Ducking engine
  public async playEnglish(wordText: string, recordedUrl?: string): Promise<void> {
    await this.runSequence([{ type: 'english', text: wordText, url: recordedUrl }], true);
  }

  public async playDarija(
    darijaText: string,
    recordedUrl?: string,
    englishFollowUp?: string,
    englishUrl?: string
  ): Promise<void> {
    const steps: Parameters<AudioManager['runSequence']>[0] = [
      { type: 'darija', text: darijaText, url: recordedUrl },
    ];
    if (englishFollowUp) {
      steps.push({ type: 'pause', ms: 260 });
      steps.push({ type: 'english', text: englishFollowUp, url: englishUrl });
    }
    await this.runSequence(steps, true);
  }

  public async playSystemDarija(
    key: keyof typeof SYSTEM_AUDIO_ASSETS,
    text: string
  ): Promise<void> {
    await this.playDarija(text, SYSTEM_AUDIO_ASSETS[key]);
  }

  public async playMascotPhrase(
    key: keyof typeof MASCOT_AUDIO_ASSETS,
    darijaText: string,
    englishFollowUp?: string,
    englishUrl?: string
  ): Promise<void> {
    await this.playDarija(darijaText, MASCOT_AUDIO_ASSETS[key], englishFollowUp, englishUrl);
  }

  public getAvailableVoiceDiagnostics() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return {
        hasEnglishVoice: false,
        hasArabicVoice: false,
        englishVoiceName: 'None',
        arabicVoiceName: 'None',
      };
    }
    const en = this.pickBestVoice('en');
    const ar = this.pickBestVoice('ar');
    return {
      hasEnglishVoice: !!en,
      hasArabicVoice: !!ar,
      englishVoiceName: en ? `${en.name} (${en.lang})` : 'Browser default',
      arabicVoiceName: ar
        ? `${ar.name} (${ar.lang})`
        : 'Not installed (visual Darija + chime active)',
    };
  }
}

export const audioManager = new AudioManager();
