import type { SoundEffectName } from '../types';

class GameAudioEngine {
  private ctx: AudioContext | null = null;
  private masterVolume = 0.65;
  private muted = false;
  private bgmPlaying = false;
  private bgmTimer: number | null = null;
  private bgmStep = 0;
  private listeners = new Set<() => void>();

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

  startMusic() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (this.bgmPlaying) return;
    this.bgmPlaying = true;
    this.emit();

    const bassPattern = [110, 110, 146.83, 164.81, 130.81, 130.81, 146.83, 196];
    const leadPattern = [440, 0, 523.25, 587.33, 659.25, 0, 587.33, 523.25];

    const playStep = () => {
      if (!this.bgmPlaying || this.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const idx = this.bgmStep % bassPattern.length;
      this.bgmStep += 1;

      const bassFreq = bassPattern[idx];
      this.playToneAt(bassFreq, now, 0.22, 'triangle', 0.08 * this.masterVolume);

      const leadFreq = leadPattern[idx];
      if (leadFreq > 0) {
        this.playToneAt(leadFreq, now + 0.02, 0.14, 'sine', 0.05 * this.masterVolume);
      }
    };

    playStep();
    this.bgmTimer = window.setInterval(playStep, 280);
  }

  stopMusic() {
    this.bgmPlaying = false;
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    this.stopSpeech();
    this.emit();
  }

  stopSpeech() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  speakBankerOffer(amountPeso: number) {
    if (this.muted || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }
    const synth = window.speechSynthesis;
    synth.cancel();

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

    synth.speak(utterance);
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

  play(effect: SoundEffectName) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const vol = this.masterVolume;

    switch (effect) {
      case 'tick': {
        this.playToneAt(920, now, 0.055, 'sine', 0.16 * vol, 700);
        break;
      }
      case 'buzzer': {
        this.playToneAt(587.33, now, 0.11, 'square', 0.22 * vol);
        this.playToneAt(880, now + 0.07, 0.18, 'sawtooth', 0.24 * vol);
        break;
      }
      case 'correct': {
        this.playToneAt(523.25, now, 0.14, 'triangle', 0.28 * vol);
        this.playToneAt(659.25, now + 0.09, 0.16, 'triangle', 0.28 * vol);
        this.playToneAt(783.99, now + 0.18, 0.24, 'triangle', 0.3 * vol);
        this.playToneAt(1046.5, now + 0.28, 0.36, 'sine', 0.3 * vol);
        break;
      }
      case 'reveal': {
        this.playToneAt(659.25, now, 0.12, 'triangle', 0.24 * vol);
        this.playToneAt(987.77, now + 0.08, 0.24, 'sine', 0.26 * vol);
        break;
      }
      case 'wrong': {
        this.playToneAt(196, now, 0.22, 'sawtooth', 0.24 * vol, 140);
        this.playToneAt(146.83, now + 0.18, 0.32, 'sawtooth', 0.24 * vol, 110);
        break;
      }
      case 'strike': {
        // Classic game-show harsh X buzzer
        this.playToneAt(135, now, 0.52, 'sawtooth', 0.3 * vol, 125);
        this.playToneAt(142, now, 0.52, 'square', 0.2 * vol, 130);
        break;
      }
      case 'daily_double': {
        const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
        notes.forEach((n, i) => {
          this.playToneAt(n, now + i * 0.07, 0.22, 'triangle', 0.25 * vol);
        });
        break;
      }
      case 'final_answer': {
        // Dramatic low suspense pulse for Millionaire lock-in
        this.playToneAt(130.81, now, 0.45, 'triangle', 0.24 * vol);
        this.playToneAt(196.0, now + 0.14, 0.5, 'sine', 0.22 * vol);
        this.playToneAt(261.63, now + 0.28, 0.55, 'triangle', 0.18 * vol);
        break;
      }
      case 'sad_trombone': {
        this.playToneAt(311.13, now, 0.32, 'sawtooth', 0.18 * vol, 293.66);
        this.playToneAt(293.66, now + 0.34, 0.32, 'sawtooth', 0.18 * vol, 277.18);
        this.playToneAt(277.18, now + 0.68, 0.32, 'sawtooth', 0.18 * vol, 261.63);
        this.playToneAt(261.63, now + 1.02, 0.72, 'sawtooth', 0.22 * vol, 210);
        break;
      }
      case 'applause': {
        // Filtered noise bursts simulating warm studio audience applause
        const bufferSize = Math.floor(ctx.sampleRate * 1.4);
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          const env = Math.sin((i / bufferSize) * Math.PI);
          data[i] = (Math.random() * 2 - 1) * env * 0.55;
        }
        const source = ctx.createBufferSource();
        source.buffer = buffer;

        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1400, now);
        filter.Q.setValueAtTime(0.8, now);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.28 * vol, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 1.4);

        source.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        source.start(now);
        break;
      }
      case 'ball_spin': {
        // Tactile roulette tumble + bright ball pop sound
        const pops = [330, 392, 493.88, 659.25, 880];
        pops.forEach((f, idx) => {
          this.playToneAt(f, now + idx * 0.065, 0.08, 'triangle', 0.16 * vol);
        });
        this.playToneAt(1046.5, now + 0.36, 0.24, 'sine', 0.26 * vol);
        break;
      }
      case 'dond_phone_ring': {
        // 3 full classic Banker telephone rings before offer reveal (~2.2s)
        [0, 0.85, 1.7].forEach((offset) => {
          this.playToneAt(1318.5, now + offset, 0.16, 'triangle', 0.22 * vol);
          this.playToneAt(1567.98, now + offset + 0.03, 0.16, 'sine', 0.2 * vol);
          this.playToneAt(1318.5, now + offset + 0.2, 0.18, 'triangle', 0.22 * vol);
          this.playToneAt(1567.98, now + offset + 0.23, 0.18, 'sine', 0.2 * vol);
        });
        break;
      }
      case 'dond_suspense': {
        // Dramatic heartbeat pulse + rising latch tension shimmer
        [0, 0.28, 0.56, 0.84, 1.12].forEach((t, i) => {
          this.playToneAt(98 + i * 10, now + t, 0.22, 'triangle', 0.26 * vol, 75);
          this.playToneAt(293.66 + i * 32, now + t + 0.05, 0.24, 'sine', 0.14 * vol);
        });
        break;
      }
      case 'dond_case_good': {
        // Uplifting relief chime & crowd cheer sparkle when knocking out a tiny amount
        const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
        notes.forEach((f, idx) => {
          this.playToneAt(f, now + idx * 0.06, 0.22, 'triangle', 0.25 * vol);
        });
        break;
      }
      case 'dond_case_bad': {
        // Heavy minor drop & brass groan when knocking out a top cash tier
        this.playToneAt(220, now, 0.28, 'sawtooth', 0.22 * vol, 175);
        this.playToneAt(164.81, now + 0.24, 0.34, 'sawtooth', 0.24 * vol, 125);
        this.playToneAt(110, now + 0.52, 0.65, 'triangle', 0.28 * vol, 82);
        break;
      }
      case 'victory': {
        const fanfare = [
          { f: 523.25, t: 0, d: 0.16 },
          { f: 659.25, t: 0.14, d: 0.16 },
          { f: 783.99, t: 0.28, d: 0.16 },
          { f: 1046.5, t: 0.44, d: 0.48 },
          { f: 783.99, t: 0.76, d: 0.16 },
          { f: 1046.5, t: 0.94, d: 0.65 },
        ];
        fanfare.forEach((n) => {
          this.playToneAt(n.f, now + n.t, n.d, 'triangle', 0.28 * vol);
          this.playToneAt(n.f * 0.5, now + n.t, n.d, 'sine', 0.18 * vol);
        });
        break;
      }
    }
  }
}

export const soundEngine = new GameAudioEngine();
