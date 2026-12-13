// This file plays audio chimes using the browser Web Audio API.
// It generates sound mathematically without requiring any external audio files.

interface ToneSpec {
  freq: number;
  durationSeconds: number;
  delaySeconds?: number;
  type?: OscillatorType;
  gainMultiplier?: number;
}

export class AudioService {
  private audioContext: AudioContext | null = null;
  private isMuted: boolean = false;

  constructor() {
    // Check if muted preference was saved previously.
    try {
      const saved = typeof localStorage !== 'undefined' ? localStorage.getItem('poker_clock_muted') : null;
      if (saved !== null) {
        this.isMuted = saved === 'true';
      }
    } catch {
      // Ignore storage error when localStorage is unavailable.
    }
  }

  // Lazily create the Web Audio context without resuming it yet.
  private getOrCreateContext(): AudioContext | null {
    if (typeof window === 'undefined') {
      return null;
    }
    if (!this.audioContext) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.audioContext = new AudioCtx();
      }
    }
    return this.audioContext;
  }

  // Unlock and resume Web Audio during a user click or key press.
  // Browsers block sound from background timers unless unlocked by user action first.
  public unlock(): void {
    const ctx = this.getOrCreateContext();
    if (!ctx) {
      return;
    }

    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {
        // Ignore if the browser still requires a user gesture.
      });
    }

    // Play a silent 1-sample buffer to unlock audio on iOS Safari and WebKit.
    try {
      const buffer = ctx.createBuffer(1, 1, 22050);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      source.start(0);
    } catch {
      // Ignore if buffer playback is not supported in this environment.
    }
  }

  // Returns whether sounds are currently muted.
  public getMuted(): boolean {
    return this.isMuted;
  }

  // Toggle mute on or off and remember the setting.
  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    if (!muted) {
      this.unlock();
    }
    try {
      localStorage.setItem('poker_clock_muted', String(muted));
    } catch {
      // Ignore storage error.
    }
  }

  // Schedule one or more tones on a running Web Audio context.
  private emitTones(ctx: AudioContext, tones: ReadonlyArray<ToneSpec>): void {
    const baseTime = ctx.currentTime;

    for (const tone of tones) {
      const startTime = baseTime + (tone.delaySeconds ?? 0);
      const type = tone.type ?? 'sine';
      const gainMultiplier = tone.gainMultiplier ?? 0.3;

      try {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(tone.freq, startTime);

        // Smooth attack and decay to prevent audio clicks.
        gain.gain.setValueAtTime(0.001, startTime);
        gain.gain.exponentialRampToValueAtTime(gainMultiplier, startTime + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + tone.durationSeconds);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(startTime);
        osc.stop(startTime + tone.durationSeconds);
      } catch {
        // Browser audio restriction safeguard.
      }
    }
  }

  // Resume a suspended context if needed, then play the requested tones.
  private scheduleTones(tones: ReadonlyArray<ToneSpec>): void {
    if (this.isMuted) {
      return;
    }

    const ctx = this.getOrCreateContext();
    if (!ctx) {
      return;
    }

    if (ctx.state === 'suspended') {
      ctx.resume()
        .then(() => {
          this.emitTones(ctx, tones);
        })
        .catch(() => {
          // Browser may block resume outside a user gesture.
        });
      return;
    }

    this.emitTones(ctx, tones);
  }

  // Play a short warning beep (e.g. 60 seconds remaining).
  public playWarningAlert(): void {
    this.scheduleTones([
      { freq: 880, durationSeconds: 0.25, type: 'triangle', gainMultiplier: 0.65 }, // High A note
    ]);
  }

  // Play a clear, loud double chime when blinds advance to the next level.
  public playLevelAdvanceAlert(): void {
    // Schedule both notes on Web Audio time so background tab throttling cannot delay them.
    this.scheduleTones([
      { freq: 523.25, durationSeconds: 0.45, delaySeconds: 0, type: 'triangle', gainMultiplier: 0.85 },
      { freq: 783.99, durationSeconds: 0.75, delaySeconds: 0.2, type: 'triangle', gainMultiplier: 0.9 },
    ]);
  }

  // Play a test chime for the settings dialog.
  public playTestSound(): void {
    this.unlock();
    this.playLevelAdvanceAlert();
  }
}

// Export singleton audio service.
export const audioService = new AudioService();
