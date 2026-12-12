export interface PreviewSession {
  ctx: AudioContext;
  bus: GainNode;
  token: number;
}

class PreviewCoordinator {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private activeBus: GainNode | null = null;
  private currentToken = 0;
  private muted = false;

  get isMuted(): boolean {
    return this.muted;
  }

  setMuted(val: boolean): void {
    this.muted = val;
    if (val) {
      this.stopAll();
    }
  }

  getContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.85;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended' || (this.ctx.state as string) === 'interrupted') {
      void this.ctx.resume();
    }
    return this.ctx;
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
        oldBus.gain.linearRampToValueAtTime(0.0001, now + 0.045);
        setTimeout(() => {
          try {
            oldBus.disconnect();
          } catch {
            // already disconnected
          }
        }, 70);
      } catch {
        // ignore
      }
    }
  }

  beginSession(): PreviewSession | null {
    if (this.muted) return null;
    const ctx = this.getContext();
    this.stopAll();

    const bus = ctx.createGain();
    bus.gain.setValueAtTime(1, ctx.currentTime);
    if (this.masterGain) {
      bus.connect(this.masterGain);
    } else {
      bus.connect(ctx.destination);
    }
    this.activeBus = bus;
    return { ctx, bus, token: this.currentToken };
  }

  isCurrent(token: number): boolean {
    return token === this.currentToken && !this.muted;
  }
}

export const previewCoordinator = new PreviewCoordinator();

export function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}
