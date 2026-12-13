export interface PreviewSession {
  ctx: AudioContext;
  bus: GainNode;
  token: number;
}

/**
 * Tiny valid 44.1kHz mono 1-sample silent WAV data URI.
 * Playing this via an HTML5 <audio> element inside a user click gesture switches
 * iOS Safari / Chrome from "Ambient" (muted by iPhone hardware silent switch)
 * into "Playback" (audible even when iPhone silent switch is ON, like YouTube/Spotify).
 */
const SILENT_WAV_DATA_URI =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

class PreviewCoordinator {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private activeBus: GainNode | null = null;
  private currentToken = 0;
  private muted = false;
  private htmlAudioUnlocked = false;
  private unlockAudioEl: HTMLAudioElement | null = null;

  get isMuted(): boolean {
    return this.muted;
  }

  setMuted(val: boolean): void {
    this.muted = val;
    if (val) {
      this.stopAll();
    }
  }

  private unlockMobileAudioSessionSync(): void {
    try {
      // W3C / iOS 17+ AudioSession API: forces playback through speaker even in Silent Mode
      const nav = navigator as unknown as { audioSession?: { type: string } };
      if (nav.audioSession && nav.audioSession.type !== 'playback') {
        nav.audioSession.type = 'playback';
      }
    } catch {
      // ignore if unsupported
    }

    if (!this.htmlAudioUnlocked && typeof Audio !== 'undefined') {
      try {
        if (!this.unlockAudioEl) {
          this.unlockAudioEl = new Audio(SILENT_WAV_DATA_URI);
          this.unlockAudioEl.setAttribute('playsinline', 'true');
          this.unlockAudioEl.volume = 0.01;
        }
        const p = this.unlockAudioEl.play();
        if (p && typeof p.then === 'function') {
          p.then(() => {
            this.htmlAudioUnlocked = true;
          }).catch(() => {
            // will retry next tap
          });
        }
      } catch {
        // ignore
      }
    }
  }

  private ensureContextSync(): { ctx: AudioContext; resumePromise: Promise<void> } {
    this.unlockMobileAudioSessionSync();

    if (!this.ctx || (this.ctx.state as string) === 'closed') {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();

      // Master gain + studio limiter/compressor for loud, clear phone & laptop playback
      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -14;
      compressor.knee.value = 18;
      compressor.ratio.value = 4;
      compressor.attack.value = 0.003;
      compressor.release.value = 0.15;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 1.15;

      this.masterGain.connect(compressor);
      compressor.connect(this.ctx.destination);
    }

    const ctx = this.ctx;

    // Synchronous 1-sample buffer kick inside user gesture to unlock WebKit AudioContext
    if (ctx.state !== 'running') {
      try {
        const silentBuf = ctx.createBuffer(1, 1, 22050);
        const src = ctx.createBufferSource();
        src.buffer = silentBuf;
        src.connect(ctx.destination);
        src.start(0);
      } catch {
        // ignore
      }
    }

    const resumePromise =
      ctx.state !== 'running'
        ? ctx.resume().catch(() => undefined)
        : Promise.resolve();

    return { ctx, resumePromise };
  }

  stopAll(): void {
    this.currentToken += 1;
    if (this.ctx && this.activeBus) {
      const oldBus = this.activeBus;
      this.activeBus = null;
      const now = this.ctx.currentTime;
      try {
        oldBus.gain.cancelScheduledValues(now);
        oldBus.gain.setValueAtTime(oldBus.gain.value, now);
        oldBus.gain.linearRampToValueAtTime(0.0001, now + 0.04);
        window.setTimeout(() => {
          try {
            oldBus.disconnect();
          } catch {
            // already disconnected
          }
        }, 65);
      } catch {
        // ignore
      }
    }
  }

  /**
   * Must be invoked directly from a user click/tap handler:
   * runs synchronous gesture unlock immediately, then awaits ctx.resume()
   * so ctx.currentTime is guaranteed active before notes are scheduled!
   */
  async beginSessionAsync(): Promise<PreviewSession | null> {
    if (this.muted) return null;

    // 1. Synchronous unlock inside user gesture stack frame!
    const { ctx, resumePromise } = this.ensureContextSync();
    this.stopAll();
    const myToken = this.currentToken;

    // 2. Wait for hardware audio thread to enter 'running' state
    await resumePromise;
    if (myToken !== this.currentToken || this.muted) return null;

    const bus = ctx.createGain();
    bus.gain.setValueAtTime(1, ctx.currentTime);
    if (this.masterGain) {
      bus.connect(this.masterGain);
    } else {
      bus.connect(ctx.destination);
    }
    this.activeBus = bus;
    return { ctx, bus, token: myToken };
  }

  isCurrent(token: number): boolean {
    return token === this.currentToken && !this.muted;
  }
}

export const previewCoordinator = new PreviewCoordinator();

export function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}
