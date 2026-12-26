import type { GameMode, SoundEffectName } from '../types';

interface ThemeStep {
  bass?: number;
  chord?: number[];
  lead?: number;
  kick?: boolean;
  hat?: boolean;
  snare?: boolean;
  pad?: number[];
}

interface GameShowTheme {
  stepMs: number;
  bassType: OscillatorType;
  leadType: OscillatorType;
  chordType: OscillatorType;
  filterHz: number;
  steps: ThemeStep[];
}

// Notes in Hz
const N = {
  A1: 55.0,
  Bb1: 58.27,
  B1: 61.74,
  C2: 65.41,
  D2: 73.42,
  E2: 82.41,
  F2: 87.31,
  G2: 98.0,
  Ab2: 103.83,
  A2: 110.0,
  Bb2: 116.54,
  B2: 123.47,
  C3: 130.81,
  D3: 146.83,
  Eb3: 155.56,
  E3: 164.81,
  F3: 174.61,
  Fs3: 185.0,
  G3: 196.0,
  Ab3: 207.65,
  A3: 220.0,
  Bb3: 233.08,
  B3: 246.94,
  C4: 261.63,
  Cs4: 277.18,
  D4: 293.66,
  Eb4: 311.13,
  E4: 329.63,
  F4: 349.23,
  Fs4: 369.99,
  G4: 392.0,
  Ab4: 415.3,
  A4: 440.0,
  Bb4: 466.16,
  B4: 493.88,
  C5: 523.25,
  Cs5: 554.37,
  D5: 587.33,
  Eb5: 622.25,
  E5: 659.25,
  F5: 698.46,
  Fs5: 739.99,
  G5: 783.99,
  A5: 880.0,
};

const GAME_THEMES: Record<GameMode | 'default', GameShowTheme> = {
  // Jeopardy: Classic ticking "Think!" marimba/vibraphone chordal countdown
  jeopardy: {
    stepMs: 255,
    bassType: 'triangle',
    leadType: 'sine',
    chordType: 'triangle',
    filterHz: 2400,
    steps: [
      { bass: N.C3, lead: N.G4, chord: [N.C4, N.E4], hat: true },
      { lead: N.C5, hat: true },
      { bass: N.G2, lead: N.G4, chord: [N.C4, N.E4], hat: true },
      { lead: N.C4, hat: true },
      { bass: N.C3, lead: N.G4, chord: [N.C4, N.E4], hat: true },
      { lead: N.C5, hat: true },
      { bass: N.G2, lead: N.G4, chord: [N.B3, N.D4, N.F4], hat: true },
      { hat: true },
      { bass: N.C3, lead: N.G4, chord: [N.C4, N.E4], hat: true },
      { lead: N.C5, hat: true },
      { bass: N.A2, lead: N.G4, chord: [N.C4, N.E4], hat: true },
      { lead: N.C5, hat: true },
      { bass: N.D3, lead: N.A4, chord: [N.D4, N.F4], hat: true },
      { lead: N.G4, hat: true },
      { bass: N.G2, lead: N.F4, chord: [N.B3, N.D4], hat: true },
      { lead: N.E4, hat: true },
      { bass: N.F2, lead: N.F4, chord: [N.A3, N.C4], hat: true },
      { lead: N.D4, hat: true },
      { bass: N.G2, lead: N.E4, chord: [N.B3, N.D4], hat: true },
      { lead: N.C4, hat: true },
      { bass: N.A2, lead: N.D4, chord: [N.C4, N.E4], hat: true },
      { lead: N.E4, hat: true },
      { bass: N.G2, lead: N.C4, chord: [N.B3, N.D4], hat: true },
      { hat: true },
    ],
  },

  // Family Feud: Punchy upbeat studio brass & slap-bass funk groove
  family_feud: {
    stepMs: 230,
    bassType: 'sawtooth',
    leadType: 'sawtooth',
    chordType: 'sawtooth',
    filterHz: 1850,
    steps: [
      { bass: N.G2, chord: [N.G3, N.B3, N.D4, N.F4], lead: N.D5, kick: true },
      { hat: true },
      { bass: N.G2, lead: N.B4, snare: true },
      { bass: N.Bb2, chord: [N.G3, N.B3, N.D4], lead: N.D5, hat: true },
      { bass: N.B2, kick: true, lead: N.E5 },
      { hat: true },
      { bass: N.D3, chord: [N.C4, N.E4, N.G4], lead: N.G5, snare: true },
      { bass: N.C3, hat: true },
      { bass: N.G2, chord: [N.G3, N.B3, N.D4], lead: N.D5, kick: true },
      { hat: true },
      { bass: N.A2, lead: N.C5, snare: true },
      { bass: N.Bb2, lead: N.B4, hat: true },
      { bass: N.D3, chord: [N.D4, N.Fs4, N.A4], lead: N.A4, kick: true },
      { hat: true },
      { bass: N.D3, chord: [N.D4, N.Fs4, N.A4], lead: N.D5, snare: true },
      { bass: N.Fs3, hat: true },
    ],
  },

  // Who Wants to Be a Millionaire: Dark atmospheric orchestral heartbeat & sonar tension
  millionaire: {
    stepMs: 340,
    bassType: 'sine',
    leadType: 'sine',
    chordType: 'triangle',
    filterHz: 1200,
    steps: [
      { bass: N.E2, pad: [N.E3, N.G3, N.B3], kick: true },
      { lead: N.B4 },
      { bass: N.E2, kick: true },
      { lead: N.E5 },
      { bass: N.E2, pad: [N.E3, N.G3, N.C4], kick: true },
      { lead: N.G5 },
      { bass: N.B1, kick: true },
      { lead: N.Fs5 },
      { bass: N.A1, pad: [N.A3, N.C4, N.E4], kick: true },
      { lead: N.E5 },
      { bass: N.A1, kick: true },
      { lead: N.C5 },
      { bass: N.B1, pad: [N.B3, N.Eb4, N.Fs4], kick: true },
      { lead: N.B4 },
      { bass: N.B1, kick: true },
      { lead: N.G4 },
    ],
  },

  // The Floor: High-tempo electronic clockwork duel pulse
  the_floor: {
    stepMs: 195,
    bassType: 'sawtooth',
    leadType: 'triangle',
    chordType: 'sawtooth',
    filterHz: 2100,
    steps: [
      { bass: N.D2, lead: N.D4, chord: [N.D4, N.F4, N.A4], kick: true },
      { bass: N.D3, lead: N.A4, hat: true },
      { bass: N.D2, lead: N.F4, snare: true },
      { bass: N.D3, lead: N.A4, hat: true },
      { bass: N.Bb2, lead: N.D4, chord: [N.D4, N.F4, N.Bb4], kick: true },
      { bass: N.Bb2, lead: N.Bb4, hat: true },
      { bass: N.C3, lead: N.G4, snare: true },
      { bass: N.C3, lead: N.C5, hat: true },
      { bass: N.A2, lead: N.E4, chord: [N.Cs4, N.E4, N.A4], kick: true },
      { bass: N.A2, lead: N.A4, hat: true },
      { bass: N.G2, lead: N.G4, snare: true },
      { bass: N.A2, lead: N.E5, hat: true },
      { bass: N.D2, lead: N.D5, chord: [N.D4, N.F4, N.A4], kick: true },
      { bass: N.D3, lead: N.A4, hat: true },
      { bass: N.C3, lead: N.G4, snare: true },
      { bass: N.A2, lead: N.E4, hat: true },
    ],
  },

  // Bingo: Cheerful, bouncy game-hall swing & bright glockenspiel
  bingo: {
    stepMs: 250,
    bassType: 'triangle',
    leadType: 'sine',
    chordType: 'triangle',
    filterHz: 2600,
    steps: [
      { bass: N.F2, chord: [N.F3, N.A3, N.C4], lead: N.C5, kick: true },
      { hat: true },
      { bass: N.A2, lead: N.A4, snare: true },
      { chord: [N.F3, N.A3, N.C4], lead: N.C5, hat: true },
      { bass: N.C3, chord: [N.G3, N.Bb3, N.D4], lead: N.D5, kick: true },
      { hat: true },
      { bass: N.G2, lead: N.Bb4, snare: true },
      { lead: N.G4, hat: true },
      { bass: N.F2, chord: [N.F3, N.A3, N.C4], lead: N.A4, kick: true },
      { lead: N.C5, hat: true },
      { bass: N.D3, lead: N.F5, snare: true },
      { lead: N.D5, hat: true },
      { bass: N.C3, chord: [N.E3, N.G3, N.Bb3, N.C4], lead: N.C5, kick: true },
      { hat: true },
      { bass: N.G2, lead: N.G4, snare: true },
      { lead: N.A4, hat: true },
    ],
  },

  // Deal or No Deal: Dramatic metallic chimes & briefcase tension pulse
  deal_or_no_deal: {
    stepMs: 280,
    bassType: 'triangle',
    leadType: 'sine',
    chordType: 'sine',
    filterHz: 1650,
    steps: [
      { bass: N.A1, pad: [N.A3, N.C4, N.E4, N.B4], lead: N.E5, kick: true },
      { hat: true },
      { bass: N.A1, lead: N.C5, hat: true },
      { snare: true },
      { bass: N.F2, pad: [N.F3, N.A3, N.C4, N.E4], lead: N.A4, kick: true },
      { hat: true },
      { bass: N.G2, lead: N.B4, hat: true },
      { lead: N.G4, snare: true },
      { bass: N.A1, pad: [N.A3, N.C4, N.E4], lead: N.E5, kick: true },
      { hat: true },
      { bass: N.E2, lead: N.B4, hat: true },
      { lead: N.G4, snare: true },
      { bass: N.D2, pad: [N.D3, N.F3, N.A3, N.E4], lead: N.A4, kick: true },
      { hat: true },
      { bass: N.E2, chord: [N.E3, N.Ab3, N.B3], lead: N.B4, snare: true },
      { lead: N.E5, hat: true },
    ],
  },

  // Are You Smarter Than a 5th Grader?: Bright schoolhouse xylophone & marching brass groove
  smarter_5th_grader: {
    stepMs: 240,
    bassType: 'triangle',
    leadType: 'triangle',
    chordType: 'sawtooth',
    filterHz: 2300,
    steps: [
      { bass: N.C3, chord: [N.C4, N.E4, N.G4], lead: N.C5, kick: true },
      { lead: N.E5, hat: true },
      { bass: N.G2, lead: N.G5, snare: true },
      { lead: N.E5, hat: true },
      { bass: N.F2, chord: [N.F3, N.A3, N.C4], lead: N.F5, kick: true },
      { lead: N.D5, hat: true },
      { bass: N.G2, chord: [N.G3, N.B3, N.D4], lead: N.D5, snare: true },
      { lead: N.B4, hat: true },
      { bass: N.C3, chord: [N.C4, N.E4, N.G4], lead: N.C5, kick: true },
      { lead: N.G4, hat: true },
      { bass: N.A2, chord: [N.A3, N.C4, N.E4], lead: N.A4, snare: true },
      { lead: N.C5, hat: true },
      { bass: N.F2, chord: [N.F3, N.A3, N.C4], lead: N.D5, kick: true },
      { lead: N.E5, hat: true },
      { bass: N.G2, chord: [N.G3, N.B3, N.D4], lead: N.G5, snare: true },
      { lead: N.D5, hat: true },
    ],
  },

  // Mafia & Werewolf: Moody midnight noir bassline & minor string tension
  mafia_werewolf: {
    stepMs: 360,
    bassType: 'triangle',
    leadType: 'sine',
    chordType: 'sine',
    filterHz: 980,
    steps: [
      { bass: N.D2, pad: [N.D3, N.F3, N.A3], kick: true },
      { lead: N.A4 },
      { bass: N.D2, hat: true },
      { lead: N.Bb4 },
      { bass: N.Bb1, pad: [N.Bb2, N.D3, N.F3], kick: true },
      { lead: N.A4 },
      { bass: N.A1, pad: [N.A2, N.Cs4, N.E4], hat: true },
      { lead: N.E4 },
      { bass: N.G2, pad: [N.G3, N.Bb3, N.D4], kick: true },
      { lead: N.F4 },
      { bass: N.G2, hat: true },
      { lead: N.G4 },
      { bass: N.A1, pad: [N.A2, N.E3, N.A3], kick: true },
      { lead: N.E4 },
      { bass: N.A1, snare: true },
      { lead: N.Cs4 },
    ],
  },

  // Scattergories: Crisp retro-modern tabletop marimba & snappy brush groove
  scattergories: {
    stepMs: 225,
    bassType: 'triangle',
    leadType: 'triangle',
    chordType: 'sine',
    filterHz: 2500,
    steps: [
      { bass: N.C3, chord: [N.C4, N.E4, N.G4], lead: N.E5, kick: true },
      { lead: N.G4, hat: true },
      { bass: N.E3, lead: N.C5, snare: true },
      { lead: N.D5, hat: true },
      { bass: N.F2, chord: [N.F3, N.A3, N.C4], lead: N.F5, kick: true },
      { lead: N.C5, hat: true },
      { bass: N.G2, lead: N.D5, snare: true },
      { lead: N.B4, hat: true },
      { bass: N.A2, chord: [N.A3, N.C4, N.E4], lead: N.E5, kick: true },
      { lead: N.C5, hat: true },
      { bass: N.D3, lead: N.A4, snare: true },
      { lead: N.F4, hat: true },
      { bass: N.G2, chord: [N.G3, N.B3, N.D4], lead: N.D5, kick: true },
      { lead: N.G4, hat: true },
      { bass: N.G2, lead: N.B4, snare: true },
      { lead: N.D5, hat: true },
    ],
  },

  // Default Broadcast Stage Lobby Theme
  default: {
    stepMs: 260,
    bassType: 'triangle',
    leadType: 'sine',
    chordType: 'triangle',
    filterHz: 2100,
    steps: [
      { bass: N.C3, chord: [N.C4, N.E4, N.G4], lead: N.G4, kick: true },
      { hat: true },
      { bass: N.G2, lead: N.C5, snare: true },
      { hat: true },
      { bass: N.A2, chord: [N.A3, N.C4, N.E4], lead: N.E5, kick: true },
      { hat: true },
      { bass: N.G2, lead: N.D5, snare: true },
      { lead: N.C5, hat: true },
      { bass: N.F2, chord: [N.F3, N.A3, N.C4], lead: N.A4, kick: true },
      { hat: true },
      { bass: N.G2, chord: [N.G3, N.B3, N.D4], lead: N.B4, snare: true },
      { lead: N.D5, hat: true },
    ],
  },
};

class GameAudioEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private masterVolume = 0.65;
  private muted = false;
  private bgmPlaying = false;
  private bgmTimer: number | null = null;
  private bgmStep = 0;
  private currentMode: GameMode | null = null;
  private listeners = new Set<() => void>();
  private speechDelayTimer: number | null = null;
  private activeUtterance: SpeechSynthesisUtterance | null = null;
  private lastSpokenMafiaKey: string | null = null;

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.getVoices();
        window.speechSynthesis.addEventListener?.('voiceschanged', () => {
          window.speechSynthesis.getVoices();
        });
      } catch {
        // ignore environments without full speechSynthesis support
      }
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    if (!this.noiseBuffer && this.ctx) {
      const len = Math.floor(this.ctx.sampleRate * 1.6);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buf;
    }
    return this.ctx;
  }

  subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  private emit() {
    this.listeners.forEach((fn) => fn());
  }

  getMasterVolume(): number {
    return this.masterVolume;
  }

  setMasterVolume(vol: number) {
    this.masterVolume = Math.max(0, Math.min(1, vol));
    this.emit();
  }

  isMuted(): boolean {
    return this.muted;
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (muted) {
      if (this.bgmPlaying) {
        this.stopMusic();
      }
      this.stopSpeech();
    }
    this.emit();
  }

  getGameMode(): GameMode | null {
    return this.currentMode;
  }

  setGameMode(mode: GameMode | null) {
    if (this.currentMode === mode) return;
    this.currentMode = mode;
    if (this.bgmPlaying) {
      this.stopMusic();
      this.startMusic(mode ?? undefined);
    } else {
      this.emit();
    }
  }

  isMusicPlaying(): boolean {
    return this.bgmPlaying;
  }

  toggleMusic() {
    if (this.bgmPlaying) {
      this.stopMusic();
    } else {
      this.startMusic();
    }
  }

  startMusic(modeOverride?: GameMode) {
    if (modeOverride) {
      this.currentMode = modeOverride;
    }
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (this.bgmPlaying) return;

    this.bgmPlaying = true;
    this.bgmStep = 0;
    this.emit();

    const theme = GAME_THEMES[this.currentMode ?? 'default'] || GAME_THEMES.default;

    const playStep = () => {
      if (!this.bgmPlaying || this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const step = theme.steps[this.bgmStep % theme.steps.length];
      this.bgmStep += 1;
      const vol = this.masterVolume;

      if (step.kick) {
        this.playKickAt(now, 0.14 * vol);
      }
      if (step.snare) {
        this.playNoiseHitAt(now, 0.085, 1900, 0.055 * vol);
      }
      if (step.hat) {
        this.playNoiseHitAt(now, 0.032, 6500, 0.025 * vol);
      }
      if (step.bass) {
        this.playFilteredToneAt(
          step.bass,
          now,
          (theme.stepMs / 1000) * 0.92,
          theme.bassType,
          0.085 * vol,
          Math.min(750, theme.filterHz)
        );
      }
      if (step.pad && step.pad.length > 0) {
        const padDur = (theme.stepMs / 1000) * 3.5;
        step.pad.forEach((f) => {
          this.playFilteredToneAt(f, now, padDur, theme.chordType, 0.026 * vol, theme.filterHz);
        });
      }
      if (step.chord && step.chord.length > 0) {
        const chordDur = (theme.stepMs / 1000) * 0.72;
        step.chord.forEach((f) => {
          this.playFilteredToneAt(f, now + 0.01, chordDur, theme.chordType, 0.025 * vol, theme.filterHz);
        });
      }
      if (step.lead) {
        this.playFilteredToneAt(
          step.lead,
          now + 0.015,
          (theme.stepMs / 1000) * 0.75,
          theme.leadType,
          0.05 * vol,
          theme.filterHz + 600
        );
      }
    };

    playStep();
    this.bgmTimer = window.setInterval(playStep, theme.stepMs);
  }

  stopMusic(keepSpeech = false) {
    this.bgmPlaying = false;
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    if (!keepSpeech) {
      this.stopSpeech();
    }
    this.emit();
  }

  stopSpeech() {
    if (this.speechDelayTimer !== null) {
      window.clearTimeout(this.speechDelayTimer);
      this.speechDelayTimer = null;
    }
    this.activeUtterance = null;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  resetMafiaNarrationHistory() {
    this.lastSpokenMafiaKey = null;
  }

  speakBankerOffer(amountPeso: number) {
    if (this.muted || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }
    const synth = window.speechSynthesis;
    if (this.speechDelayTimer !== null) {
      window.clearTimeout(this.speechDelayTimer);
      this.speechDelayTimer = null;
    }
    if (synth.speaking || synth.pending) {
      synth.cancel();
    }

    const formatted = Math.round(amountPeso).toLocaleString('en-US');
    const utterance = new SpeechSynthesisUtterance(
      `The Banker is offering you ${formatted} pesos. Deal, or No Deal?`
    );
    utterance.lang = 'en-US';
    utterance.pitch = 0.62;
    utterance.rate = 0.88;
    utterance.volume = this.masterVolume;

    const voices = synth.getVoices();
    const englishVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
    const deepMalePattern =
      /david|daniel|george|mark|alex|arthur|oliver|thomas|james|ryan|guy|male|baritone/i;
    const femalePattern = /zira|samantha|victoria|karen|fiona|kate|susan|aria|jenny|female/i;
    const preferred =
      englishVoices.find((v) => deepMalePattern.test(v.name)) ||
      englishVoices.find((v) => !femalePattern.test(v.name)) ||
      englishVoices[0];
    if (preferred) {
      utterance.voice = preferred;
    }

    this.activeUtterance = utterance;
    utterance.onend = () => {
      if (this.activeUtterance === utterance) this.activeUtterance = null;
    };
    utterance.onerror = () => {
      if (this.activeUtterance === utterance) this.activeUtterance = null;
    };

    this.speechDelayTimer = window.setTimeout(() => {
      this.speechDelayTimer = null;
      if (this.muted) return;
      try {
        if (synth.paused) synth.resume();
        synth.speak(utterance);
      } catch {
        // ignore speech failure
      }
    }, 80);
  }

  speakMafiaNarration(
    text: string,
    theme: 'mafia' | 'werewolf' = 'mafia',
    opts?: { delayMs?: number; rate?: number; dedupeKey?: string; force?: boolean }
  ) {
    if (this.muted || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }
    const cleaned = text.trim();
    if (!cleaned) return;

    if (!opts?.force && opts?.dedupeKey && this.lastSpokenMafiaKey === opts.dedupeKey) {
      return;
    }
    if (opts?.dedupeKey) {
      this.lastSpokenMafiaKey = opts.dedupeKey;
    }

    const synth = window.speechSynthesis;
    if (this.speechDelayTimer !== null) {
      window.clearTimeout(this.speechDelayTimer);
      this.speechDelayTimer = null;
    }

    const wasBusy = synth.speaking || synth.pending;
    if (wasBusy) {
      synth.cancel();
    }

    const targetRate =
      typeof opts?.rate === 'number' && Number.isFinite(opts.rate)
        ? Math.max(0.7, Math.min(1.2, opts.rate))
        : 0.9;

    const utterance = new SpeechSynthesisUtterance(cleaned);
    utterance.lang = 'en-US';
    utterance.pitch = theme === 'werewolf' ? 0.68 : 0.76;
    utterance.rate = targetRate;
    utterance.volume = Math.min(1, this.masterVolume * 1.1);

    const voices = synth.getVoices();
    const englishVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
    const dramaticPattern =
      /daniel|arthur|david|george|oliver|thomas|james|ryan|guy|alex|baritone|natural|male/i;
    const preferred =
      englishVoices.find((v) => dramaticPattern.test(v.name)) ||
      englishVoices[0];
    if (preferred) {
      utterance.voice = preferred;
    }

    this.activeUtterance = utterance;
    utterance.onend = () => {
      if (this.activeUtterance === utterance) this.activeUtterance = null;
    };
    utterance.onerror = () => {
      if (this.activeUtterance === utterance) this.activeUtterance = null;
    };

    // Wait cleanly after audio cues and Chrome cancel() ticks so opening words never clip
    const delayMs = Math.max(wasBusy ? 90 : 40, opts?.delayMs ?? 0);
    this.speechDelayTimer = window.setTimeout(() => {
      this.speechDelayTimer = null;
      if (this.muted) return;
      try {
        if (synth.paused) synth.resume();
        synth.speak(utterance);
      } catch {
        // ignore speech failure
      }
    }, delayMs);
  }

  private playToneAt(
    freq: number,
    startTime: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    endFreq?: number
  ) {
    if (!this.ctx || this.muted || volume <= 0) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), startTime + duration);
    }

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  private playFilteredToneAt(
    freq: number,
    startTime: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    cutoffHz: number
  ) {
    if (!this.ctx || this.muted || volume <= 0) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoffHz, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.03);
  }

  private playKickAt(startTime: number, volume: number) {
    if (!this.ctx || this.muted || volume <= 0) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(128, startTime);
    osc.frequency.exponentialRampToValueAtTime(38, startTime + 0.14);

    gain.gain.setValueAtTime(volume, startTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.16);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + 0.17);
  }

  private playNoiseHitAt(startTime: number, duration: number, freqHz: number, volume: number) {
    if (!this.ctx || !this.noiseBuffer || this.muted || volume <= 0) return;
    const source = this.ctx.createBufferSource();
    source.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(freqHz, startTime);
    filter.Q.setValueAtTime(1.1, startTime);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, startTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    source.start(startTime);
    source.stop(startTime + duration + 0.02);
  }

  play(effect: SoundEffectName) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const vol = this.masterVolume;

    switch (effect) {
      case 'tick': {
        this.playFilteredToneAt(1080, now, 0.045, 'triangle', 0.15 * vol, 2400);
        this.playNoiseHitAt(now, 0.02, 4200, 0.04 * vol);
        break;
      }
      case 'buzzer': {
        // Crisp broadcast quiz lock-in buzzer
        this.playFilteredToneAt(587.33, now, 0.12, 'sawtooth', 0.22 * vol, 2600);
        this.playFilteredToneAt(880, now + 0.045, 0.24, 'triangle', 0.28 * vol, 3400);
        this.playToneAt(1174.66, now + 0.05, 0.22, 'sine', 0.16 * vol);
        break;
      }
      case 'correct': {
        // Classic bright TV chime ding-ding-ding-da-ding!
        this.playToneAt(523.25, now, 0.14, 'triangle', 0.24 * vol);
        this.playToneAt(659.25, now + 0.075, 0.16, 'triangle', 0.26 * vol);
        this.playToneAt(783.99, now + 0.15, 0.22, 'triangle', 0.28 * vol);
        this.playToneAt(1046.5, now + 0.23, 0.42, 'sine', 0.3 * vol);
        this.playToneAt(1567.98, now + 0.24, 0.35, 'sine', 0.12 * vol);
        break;
      }
      case 'reveal': {
        // Sleek tile flip / board reveal shimmer
        this.playToneAt(587.33, now, 0.11, 'triangle', 0.2 * vol);
        this.playToneAt(880, now + 0.06, 0.16, 'sine', 0.24 * vol);
        this.playToneAt(1174.66, now + 0.12, 0.24, 'sine', 0.16 * vol);
        break;
      }
      case 'wrong': {
        // Two-tone TV wrong-answer buzzer drop
        this.playFilteredToneAt(207.65, now, 0.24, 'sawtooth', 0.25 * vol, 1400);
        this.playFilteredToneAt(155.56, now + 0.18, 0.38, 'sawtooth', 0.28 * vol, 1100);
        this.playToneAt(77.78, now + 0.18, 0.38, 'triangle', 0.2 * vol);
        break;
      }
      case 'strike': {
        // Family Feud iconic double-layered X buzz
        this.playFilteredToneAt(130.81, now, 0.56, 'sawtooth', 0.34 * vol, 1400);
        this.playFilteredToneAt(138.59, now, 0.56, 'square', 0.22 * vol, 1200);
        this.playToneAt(65.41, now, 0.56, 'triangle', 0.26 * vol);
        break;
      }
      case 'daily_double': {
        // Laser-like Jeopardy Daily Double sweep + bright brass chord
        this.playToneAt(320, now, 0.26, 'sawtooth', 0.18 * vol, 1320);
        const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
        notes.forEach((n, i) => {
          this.playToneAt(n, now + 0.06 + i * 0.055, 0.28, 'triangle', 0.22 * vol);
        });
        break;
      }
      case 'final_answer': {
        // Millionaire dramatic deep low lock-in boom + shimmer
        this.playKickAt(now, 0.36 * vol);
        this.playToneAt(110.0, now, 0.65, 'triangle', 0.26 * vol);
        this.playToneAt(164.81, now + 0.1, 0.7, 'sine', 0.22 * vol);
        this.playToneAt(246.94, now + 0.22, 0.75, 'triangle', 0.18 * vol);
        break;
      }
      case 'sad_trombone': {
        // Classic Wah-Wah-Wah-Waaah
        this.playFilteredToneAt(311.13, now, 0.3, 'sawtooth', 0.2 * vol, 1600);
        this.playFilteredToneAt(293.66, now + 0.33, 0.3, 'sawtooth', 0.2 * vol, 1500);
        this.playFilteredToneAt(277.18, now + 0.66, 0.3, 'sawtooth', 0.2 * vol, 1400);
        this.playFilteredToneAt(261.63, now + 0.99, 0.78, 'sawtooth', 0.24 * vol, 1250);
        this.playToneAt(250, now + 1.15, 0.62, 'sawtooth', 0.14 * vol, 198);
        break;
      }
      case 'applause': {
        // Multi-band filtered studio audience applause + cheering warmth
        const dur = 1.55;
        this.playNoiseHitAt(now, dur, 1350, 0.28 * vol);
        this.playNoiseHitAt(now + 0.06, dur - 0.1, 2200, 0.18 * vol);
        this.playToneAt(523.25, now, 0.25, 'sine', 0.1 * vol);
        this.playToneAt(659.25, now + 0.08, 0.35, 'sine', 0.1 * vol);
        break;
      }
      case 'ball_spin': {
        // Crisp 3D bingo ball cage clicks + popped ping-pong chime
        const pops = [293.66, 369.99, 440, 587.33, 739.99];
        pops.forEach((f, idx) => {
          this.playNoiseHitAt(now + idx * 0.055, 0.03, 3800, 0.09 * vol);
          this.playToneAt(f, now + idx * 0.055, 0.08, 'triangle', 0.16 * vol);
        });
        this.playToneAt(1046.5, now + 0.34, 0.28, 'sine', 0.28 * vol);
        this.playToneAt(1567.98, now + 0.36, 0.24, 'sine', 0.14 * vol);
        break;
      }
      case 'dond_phone_ring': {
        // 3 full classic Banker telephone rings before offer reveal (~2.3s)
        [0, 0.82, 1.64].forEach((offset) => {
          this.playToneAt(1318.5, now + offset, 0.17, 'triangle', 0.22 * vol);
          this.playToneAt(1567.98, now + offset + 0.025, 0.17, 'sine', 0.2 * vol);
          this.playToneAt(1318.5, now + offset + 0.21, 0.19, 'triangle', 0.22 * vol);
          this.playToneAt(1567.98, now + offset + 0.235, 0.19, 'sine', 0.2 * vol);
        });
        break;
      }
      case 'dond_suspense': {
        // Dramatic heartbeat pulse + rising latch tension shimmer
        [0, 0.26, 0.52, 0.78, 1.04].forEach((t, i) => {
          this.playKickAt(now + t, 0.28 * vol);
          this.playToneAt(98 + i * 10, now + t, 0.22, 'triangle', 0.24 * vol, 75);
          this.playToneAt(293.66 + i * 36, now + t + 0.04, 0.24, 'sine', 0.15 * vol);
        });
        break;
      }
      case 'dond_case_good': {
        // Uplifting relief chime & bright sparkle when knocking out a tiny amount
        const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
        notes.forEach((f, idx) => {
          this.playToneAt(f, now + idx * 0.055, 0.25, 'triangle', 0.25 * vol);
        });
        this.playNoiseHitAt(now + 0.12, 0.7, 1600, 0.15 * vol);
        break;
      }
      case 'dond_case_bad': {
        // Heavy minor drop & brass groan when knocking out a top cash tier
        this.playFilteredToneAt(220, now, 0.28, 'sawtooth', 0.24 * vol, 1400);
        this.playFilteredToneAt(164.81, now + 0.22, 0.34, 'sawtooth', 0.26 * vol, 1200);
        this.playToneAt(110, now + 0.48, 0.7, 'triangle', 0.3 * vol, 78);
        break;
      }
      case 'drumroll': {
        // Rapid accelerating snare drumroll ending in a crisp cymbal crash
        for (let i = 0; i < 16; i++) {
          const t = i * 0.065;
          const intensity = 0.06 + (i / 16) * 0.14;
          this.playNoiseHitAt(now + t, 0.05, 2400, intensity * vol);
          this.playToneAt(140 + i * 2, now + t, 0.04, 'triangle', 0.07 * vol);
        }
        this.playNoiseHitAt(now + 1.06, 0.65, 4500, 0.28 * vol);
        this.playKickAt(now + 1.06, 0.3 * vol);
        break;
      }
      case 'chime_think': {
        // Soft glass vibraphone thinking shimmer
        [523.25, 659.25, 783.99, 987.77].forEach((f, i) => {
          this.playToneAt(f, now + i * 0.11, 0.45, 'sine', 0.18 * vol);
        });
        break;
      }
      case 'crowd_gasp': {
        // Dramatic downward breathy crowd gasp chord
        this.playNoiseHitAt(now, 0.45, 950, 0.22 * vol);
        this.playFilteredToneAt(392, now, 0.45, 'sawtooth', 0.14 * vol, 1100);
        this.playFilteredToneAt(370, now + 0.06, 0.45, 'sawtooth', 0.14 * vol, 900);
        break;
      }
      case 'school_bell': {
        // Classic elementary brass school bell ring (5th Grader classroom cue!)
        for (let i = 0; i < 10; i++) {
          const t = now + i * 0.055;
          this.playToneAt(1567.98, t, 0.08, 'triangle', 0.2 * vol);
          this.playToneAt(2349.32, t, 0.07, 'sine', 0.15 * vol);
        }
        this.playToneAt(1567.98, now + 0.56, 0.45, 'sine', 0.18 * vol);
        break;
      }
      case 'cash_register': {
        // Crisp "Cha-Ching!" prize payout chime
        this.playNoiseHitAt(now, 0.05, 4800, 0.12 * vol);
        this.playToneAt(1318.51, now + 0.04, 0.14, 'triangle', 0.22 * vol);
        this.playToneAt(2093.0, now + 0.14, 0.52, 'sine', 0.28 * vol);
        this.playToneAt(2637.02, now + 0.15, 0.48, 'sine', 0.18 * vol);
        break;
      }
      case 'mafia_night': {
        // Deep midnight clock chime + ominous minor swell
        this.playToneAt(146.83, now, 0.9, 'triangle', 0.24 * vol);
        this.playToneAt(220.0, now + 0.18, 0.85, 'sine', 0.18 * vol);
        this.playToneAt(174.61, now + 0.36, 1.0, 'sine', 0.22 * vol);
        break;
      }
      case 'mafia_morning': {
        // Dawn church/rooster bell arpeggio
        [392.0, 493.88, 587.33, 783.99].forEach((f, idx) => {
          this.playToneAt(f, now + idx * 0.12, 0.55, 'triangle', 0.22 * vol);
        });
        break;
      }
      case 'mafia_save': {
        // Relieved harmonic shield chime
        [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
          this.playToneAt(f, now + idx * 0.08, 0.4, 'sine', 0.2 * vol);
        });
        break;
      }
      case 'dice_roll': {
        // Crisp 20-sided plastic/wooden die rattle settling onto tabletop
        const offsets = [0, 0.08, 0.15, 0.22, 0.3, 0.39, 0.5, 0.62, 0.78, 0.98];
        offsets.forEach((t, idx) => {
          const pitch = 680 + (idx % 3) * 190 - idx * 24;
          this.playNoiseHitAt(now + t, 0.038, 2200 + (idx % 2) * 900, (0.14 - idx * 0.008) * vol);
          this.playToneAt(pitch, now + t, 0.042, 'triangle', 0.1 * vol, pitch * 0.72);
        });
        this.playToneAt(587.33, now + 1.15, 0.16, 'triangle', 0.18 * vol);
        this.playToneAt(880, now + 1.24, 0.32, 'sine', 0.24 * vol);
        break;
      }
      case 'paper_scratch': {
        // Quick pencil strike-through scratch
        this.playNoiseHitAt(now, 0.09, 3400, 0.18 * vol);
        this.playNoiseHitAt(now + 0.07, 0.08, 4200, 0.14 * vol);
        break;
      }
      case 'stamp_duplicate': {
        // Rubber stamp thud + scratch
        this.playKickAt(now, 0.28 * vol);
        this.playNoiseHitAt(now + 0.02, 0.11, 1600, 0.2 * vol);
        this.playFilteredToneAt(196, now, 0.18, 'sawtooth', 0.14 * vol, 900);
        break;
      }
      case 'round_buzzer': {
        // Loud classic tabletop "pencils down!" buzzer
        this.playFilteredToneAt(220, now, 0.58, 'sawtooth', 0.26 * vol, 1450);
        this.playFilteredToneAt(233.08, now, 0.58, 'square', 0.16 * vol, 1250);
        this.playToneAt(110, now, 0.58, 'triangle', 0.22 * vol);
        break;
      }
      case 'victory': {
        const fanfare = [
          { f: 523.25, t: 0, d: 0.16 },
          { f: 659.25, t: 0.13, d: 0.16 },
          { f: 783.99, t: 0.26, d: 0.16 },
          { f: 1046.5, t: 0.4, d: 0.44 },
          { f: 783.99, t: 0.72, d: 0.16 },
          { f: 1046.5, t: 0.9, d: 0.75 },
        ];
        fanfare.forEach((n) => {
          this.playFilteredToneAt(n.f, now + n.t, n.d, 'sawtooth', 0.2 * vol, 2600);
          this.playToneAt(n.f, now + n.t, n.d, 'triangle', 0.24 * vol);
          this.playToneAt(n.f * 0.5, now + n.t, n.d, 'sine', 0.18 * vol);
        });
        this.playNoiseHitAt(now + 0.9, 0.8, 3500, 0.15 * vol);
        break;
      }
    }
  }
}

export const soundEngine = new GameAudioEngine();
