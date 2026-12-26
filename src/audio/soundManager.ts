import { YEAHH_VOICE_BASE64, KHEL_KHATAM_VOICE_BASE64 } from './voiceClips';

/**
 * Khel Khatam Audio & Sound Effects Engine
 * 
 * - Plays crisp, high-energy "Yeahhhh!" voice on every hurdle cleared.
 * - Scales the playback speed of "Yeahhhh!" dynamically as game pace increases.
 * - Plays dramatic "Khel Khatam!" voice when the character hits an obstacle.
 * - Multi-stage audio unlocking specifically engineered for mobile iOS & Android browsers.
 */
class SoundManager {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private isMusicPlaying: boolean = false;
  private musicInterval: number | null = null;
  private lastSuccessSoundTime: number = 0;
  private musicStep: number = 0;
  private isUnlocked: boolean = false;

  // Pre-decoded memory buffers for zero-latency Web Audio playback
  private successBuffer: AudioBuffer | null = null;
  private gameOverBuffer: AudioBuffer | null = null;
  private isDecodingBuffers: boolean = false;

  // Instant data-URI HTMLAudio fallback elements
  private successAudioEl: HTMLAudioElement | null = null;
  private gameOverAudioEl: HTMLAudioElement | null = null;

  constructor() {
    // Load saved mute preference
    try {
      const savedMute = localStorage.getItem('khel_khatam_muted');
      if (savedMute !== null) {
        this.isMuted = savedMute === 'true';
      }
    } catch {
      this.isMuted = false;
    }

    if (typeof window !== 'undefined') {
      try {
        // Create pre-loaded audio elements directly from memory data URIs
        this.successAudioEl = new Audio('data:audio/mp3;base64,' + YEAHH_VOICE_BASE64);
        this.successAudioEl.preload = 'auto';

        this.gameOverAudioEl = new Audio('data:audio/mp3;base64,' + KHEL_KHATAM_VOICE_BASE64);
        this.gameOverAudioEl.preload = 'auto';
      } catch {
        // Fallback
      }

      // Pre-warm Web Speech voices in background if available
      if (window.speechSynthesis) {
        window.speechSynthesis.getVoices();
        window.speechSynthesis.onvoiceschanged = () => {
          window.speechSynthesis.getVoices();
        };
      }

      // Mobile Touch Audio Unlocking: Listen on first interaction anywhere
      const unlockEvents = ['touchstart', 'touchend', 'pointerdown', 'click'];
      const unlockHandler = () => {
        this.unlockAudio();
        unlockEvents.forEach(evt => window.removeEventListener(evt, unlockHandler, { capture: true } as EventListenerOptions));
      };
      unlockEvents.forEach(evt => {
        window.addEventListener(evt, unlockHandler, { capture: true, passive: true });
      });
    }
  }

  // Helper to convert base64 to ArrayBuffer for Web Audio decoding
  private base64ToArrayBuffer(base64: string): ArrayBuffer {
    const binaryString = window.atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes.buffer;
  }

  public init() {
    this.unlockAudio();
  }

  /**
   * Specifically unlocks AudioContext and HTMLAudio on iOS Safari and Android Chrome
   */
  public unlockAudio() {
    if (typeof window === 'undefined') return;

    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }

    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }

      if (!this.isUnlocked) {
        try {
          // Play silent 1-sample buffer to unlock AudioContext on iOS/Android
          const buffer = this.ctx.createBuffer(1, 1, 22050);
          const source = this.ctx.createBufferSource();
          source.buffer = buffer;
          source.connect(this.ctx.destination);
          source.start(0);
          this.isUnlocked = true;
        } catch {
          // ignore
        }
      }
    }

    // Also prime HTMLAudio elements for mobile Safari
    if (this.successAudioEl) {
      this.successAudioEl.play().then(() => {
        this.successAudioEl?.pause();
        if (this.successAudioEl) this.successAudioEl.currentTime = 0;
      }).catch(() => {});
    }
    if (this.gameOverAudioEl) {
      this.gameOverAudioEl.play().then(() => {
        this.gameOverAudioEl?.pause();
        if (this.gameOverAudioEl) this.gameOverAudioEl.currentTime = 0;
      }).catch(() => {});
    }

    // Decode voice clips directly from memory into Web Audio buffers
    if (this.ctx && !this.isDecodingBuffers && (!this.successBuffer || !this.gameOverBuffer)) {
      this.decodeVoiceBuffers();
    }
  }

  private decodeVoiceBuffers() {
    if (!this.ctx || this.isDecodingBuffers) return;
    this.isDecodingBuffers = true;

    try {
      const successAb = this.base64ToArrayBuffer(YEAHH_VOICE_BASE64);
      const gameOverAb = this.base64ToArrayBuffer(KHEL_KHATAM_VOICE_BASE64);

      this.ctx.decodeAudioData(
        successAb,
        (decoded) => {
          this.successBuffer = decoded;
        },
        () => {}
      );

      this.ctx.decodeAudioData(
        gameOverAb,
        (decoded) => {
          this.gameOverBuffer = decoded;
        },
        () => {}
      );
    } catch {
      // Decode fallback handled gracefully
    }
  }

  public toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    try {
      localStorage.setItem('khel_khatam_muted', String(this.isMuted));
    } catch {
      // ignore
    }
    if (this.isMuted) {
      this.stopMusic();
    }
    return this.isMuted;
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  // --- Sound: Jump ---
  public playJump() {
    if (this.isMuted) return;
    this.unlockAudio();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.16);

      gain.gain.setValueAtTime(0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.18);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.19);
    } catch {
      // Audio error fallback
    }
  }

  // --- Sound: Crouch / Slide ---
  public playCrouch() {
    if (this.isMuted) return;
    this.unlockAudio();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const bufferSize = this.ctx.sampleRate * 0.12;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(800, now);
      filter.frequency.exponentialRampToValueAtTime(200, now + 0.12);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.25, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      noise.start(now);
    } catch {
      // Audio error fallback
    }
  }

  /**
   * Voice: "Yeahhhh!" (Obstacle Crossed)
   * As game pace increases, the voice plays noticeably faster!
   */
  public playSuccessVoice(gameSpeed = 5.8) {
    if (this.isMuted) return;
    const nowMs = Date.now();
    // Debounce slightly to prevent sound piling up
    if (nowMs - this.lastSuccessSoundTime < 300) return;
    this.lastSuccessSoundTime = nowMs;

    this.unlockAudio();

    const baseSpeed = 5.8;
    const paceFactor = Math.min(1.8, Math.max(1.0, 1.0 + (gameSpeed - baseSpeed) * 0.1));

    let played = false;

    // 1. Instant zero-latency playback via decoded Web Audio buffer
    if (this.ctx && this.successBuffer) {
      try {
        const source = this.ctx.createBufferSource();
        source.buffer = this.successBuffer;
        source.playbackRate.setValueAtTime(paceFactor, this.ctx.currentTime);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(1.0, this.ctx.currentTime);
        source.connect(gain);
        gain.connect(this.ctx.destination);

        source.start(0);
        played = true;
      } catch {
        played = false;
      }
    }

    // 2. High-speed clone of HTMLAudioElement data URI if Web Audio buffer wasn't ready
    if (!played && this.successAudioEl) {
      try {
        const clone = this.successAudioEl.cloneNode(true) as HTMLAudioElement;
        clone.playbackRate = paceFactor;
        clone.volume = 1.0;
        clone.play().then(() => {
          played = true;
        }).catch(() => {});
      } catch {
        played = false;
      }
    }

    // 3. Spoken voice via Web Speech API as fallback if audio buffer not ready
    if (!played) {
      this.speakVoice('Yeahhhh!', Math.min(1.6, 1.05 * paceFactor), Math.min(2.0, 1.15 * paceFactor));
    }
  }

  /**
   * Voice: "Khel Khatam!" (Game Over)
   */
  public playGameOverVoice() {
    if (this.isMuted) return;
    this.unlockAudio();

    let played = false;

    // 1. Instant zero-latency playback via decoded Web Audio buffer
    if (this.ctx && this.gameOverBuffer) {
      try {
        const source = this.ctx.createBufferSource();
        source.buffer = this.gameOverBuffer;
        source.playbackRate.setValueAtTime(1.0, this.ctx.currentTime);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(1.0, this.ctx.currentTime);
        source.connect(gain);
        gain.connect(this.ctx.destination);

        source.start(0);
        played = true;
      } catch {
        played = false;
      }
    }

    // 2. Fallback to HTMLAudioElement data URI
    if (!played && this.gameOverAudioEl) {
      try {
        const clone = this.gameOverAudioEl.cloneNode(true) as HTMLAudioElement;
        clone.playbackRate = 1.0;
        clone.volume = 1.0;
        clone.play().then(() => {
          played = true;
        }).catch(() => {});
      } catch {
        played = false;
      }
    }

    // 3. Fallback to Web Speech API
    if (!played) {
      this.speakVoice('Khel Khatam!', 0.95, 0.95);
    }

    this.playImpactThud();
  }

  private speakVoice(phrase: string, pitch = 1.0, rate = 1.0) {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;
    try {
      const utterance = new SpeechSynthesisUtterance(phrase);
      utterance.pitch = pitch;
      utterance.rate = rate;
      utterance.volume = 1.0;

      const voices = window.speechSynthesis.getVoices();
      const hindiVoice = voices.find(v => 
        v.lang.startsWith('hi') || 
        v.name.includes('India') || 
        v.lang.includes('IN') ||
        v.lang.includes('en-IN')
      );
      if (hindiVoice) {
        utterance.voice = hindiVoice;
      }
      window.speechSynthesis.speak(utterance);
    } catch {
      // Speech synthesis error fallback
    }
  }

  private playImpactThud() {
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime + 0.05;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(35, now + 0.25);

      gain.gain.setValueAtTime(0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.29);
    } catch {
      // ignore
    }
  }

  // --- Background Music ---
  public startMusic() {
    if (this.isMuted || this.isMusicPlaying) return;
    this.unlockAudio();
    if (!this.ctx) return;

    this.isMusicPlaying = true;
    this.musicStep = 0;

    const melody = [261.63, 293.66, 329.63, 392.00, 440.00, 392.00, 329.63, 293.66];
    const tempoMs = 180;

    this.musicInterval = window.setInterval(() => {
      if (this.isMuted || !this.ctx) return;
      try {
        const now = this.ctx.currentTime;
        const noteFreq = melody[this.musicStep % melody.length];

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(noteFreq, now);

        gain.gain.setValueAtTime(0.035, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.15);

        if (this.musicStep % 2 === 0) {
          const drumOsc = this.ctx.createOscillator();
          const drumGain = this.ctx.createGain();
          drumOsc.type = 'triangle';
          drumOsc.frequency.setValueAtTime(110, now);
          drumOsc.frequency.exponentialRampToValueAtTime(45, now + 0.08);

          drumGain.gain.setValueAtTime(0.035, now);
          drumGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

          drumOsc.connect(drumGain);
          drumGain.connect(this.ctx.destination);

          drumOsc.start(now);
          drumOsc.stop(now + 0.09);
        }

        this.musicStep++;
      } catch {
        // ignore
      }
    }, tempoMs);
  }

  public stopMusic() {
    this.isMusicPlaying = false;
    if (this.musicInterval !== null) {
      clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
  }
}

export const soundManager = new SoundManager();
