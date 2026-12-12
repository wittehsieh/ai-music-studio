import { Soundfont } from 'smplr';
import { ArticulationStyle, InstrumentItem, TimbreFxConfig, TimbreSticker } from '../types/music';
import { midiToFreq, previewCoordinator } from './previewCoordinator';

interface SmplrLike {
  start: (opts: { note: number; velocity?: number; time?: number; duration?: number }) => unknown;
  stop?: () => void;
  load?: Promise<unknown>;
  ready?: Promise<unknown>;
}

interface CachedSoundfont {
  instance: SmplrLike;
  outBus: GainNode;
  loaded: boolean;
  loadPromise: Promise<boolean>;
}

const sfCache = new Map<string, CachedSoundfont>();
let cachedImpulse: AudioBuffer | null = null;

function getReverbImpulse(ctx: AudioContext): AudioBuffer {
  if (cachedImpulse && cachedImpulse.sampleRate === ctx.sampleRate) {
    return cachedImpulse;
  }
  const length = Math.floor(ctx.sampleRate * 1.9);
  const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = impulse.getChannelData(ch);
    for (let i = 0; i < length; i++) {
      const decay = Math.pow(1 - i / length, 2.6);
      data[i] = (Math.random() * 2 - 1) * decay;
    }
  }
  cachedImpulse = impulse;
  return impulse;
}

function makeDriveCurve(amount: number): Float32Array<ArrayBuffer> {
  const k = amount * 65;
  const samples = 512;
  const curve = new Float32Array(new ArrayBuffer(samples * 4));
  for (let i = 0; i < samples; i++) {
    const x = (i * 2) / samples - 1;
    curve[i] = ((3 + k) * x * 20 * (Math.PI / 180)) / (Math.PI + k * Math.abs(x));
  }
  return curve;
}

function buildTimbreFxChain(ctx: AudioContext, destination: AudioNode, fx: TimbreFxConfig): AudioNode {
  let tail: AudioNode = destination;

  // Space Reverb stage
  const wetAmount = fx.reverb ?? 0.22;
  if (wetAmount > 0.02) {
    const split = ctx.createGain();
    const dry = ctx.createGain();
    const wet = ctx.createGain();
    const convolver = ctx.createConvolver();
    convolver.buffer = getReverbImpulse(ctx);

    dry.gain.value = Math.max(0.45, 1 - wetAmount * 0.45);
    wet.gain.value = wetAmount * 0.75;

    split.connect(dry);
    dry.connect(tail);
    split.connect(convolver);
    convolver.connect(wet);
    wet.connect(tail);
    tail = split;
  }

  // Chorus / Tape Wobble modulation stage
  if (fx.chorus || fx.wobble) {
    const modInput = ctx.createGain();
    const dryMod = ctx.createGain();
    const delay = ctx.createDelay(0.1);
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();

    delay.delayTime.value = fx.wobble ? 0.018 : 0.024;
    lfo.frequency.value = fx.wobble ? 2.4 : 1.3;
    lfoGain.gain.value = fx.wobble ? 0.0035 : 0.0022;

    lfo.connect(lfoGain);
    lfoGain.connect(delay.delayTime);
    lfo.start();

    if (fx.wobble) {
      modInput.connect(delay);
      delay.connect(tail);
    } else {
      dryMod.gain.value = 0.75;
      const wetMod = ctx.createGain();
      wetMod.gain.value = 0.55;
      modInput.connect(dryMod);
      dryMod.connect(tail);
      modInput.connect(delay);
      delay.connect(wetMod);
      wetMod.connect(tail);
    }
    tail = modInput;
  }

  // Soft Tube / Fuzz Drive stage
  if (fx.drive && fx.drive > 0.02) {
    const shaper = ctx.createWaveShaper();
    const trim = ctx.createGain();
    shaper.curve = makeDriveCurve(fx.drive);
    shaper.oversample = '2x';
    trim.gain.value = Math.max(0.45, 0.9 - fx.drive * 0.55);
    shaper.connect(trim);
    trim.connect(tail);
    tail = shaper;
  }

  // Tone Lowpass stage
  if (fx.filterFreq) {
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = fx.filterFreq;
    lp.Q.value = 0.9;
    lp.connect(tail);
    tail = lp;
  }

  // Tone Highpass stage
  if (fx.highpassFreq) {
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = fx.highpassFreq;
    hp.connect(tail);
    tail = hp;
  }

  return tail;
}

function getOrLoadSoundfont(ctx: AudioContext, gmProgram: string): CachedSoundfont {
  const existing = sfCache.get(gmProgram);
  if (existing) return existing;

  const outBus = ctx.createGain();
  outBus.gain.value = 0.95;

  const SfCtor = Soundfont as unknown as {
    new (c: AudioContext, o: Record<string, unknown>): SmplrLike;
    (c: AudioContext, o: Record<string, unknown>): SmplrLike;
  };

  let instance: SmplrLike;
  try {
    instance = new SfCtor(ctx, { instrument: gmProgram, destination: outBus });
  } catch {
    instance = SfCtor(ctx, { instrument: gmProgram, destination: outBus });
  }

  const rawReady = instance.load ?? instance.ready ?? Promise.resolve();
  const entry: CachedSoundfont = {
    instance,
    outBus,
    loaded: false,
    loadPromise: Promise.resolve(rawReady)
      .then(() => {
        entry.loaded = true;
        return true;
      })
      .catch(() => false),
  };

  sfCache.set(gmProgram, entry);
  return entry;
}

function buildPhraseNotes(baseMidi: number, articulation: ArticulationStyle): Array<{ midi: number; offset: number; dur: number; vel: number }> {
  switch (articulation) {
    case 'chord':
      return [0, 4, 7, 11].map((semi, i) => ({
        midi: baseMidi + semi,
        offset: i * 0.035,
        dur: 0.95,
        vel: 86,
      }));
    case 'strum':
      return [0, 4, 7, 12, 16].map((semi, i) => ({
        midi: baseMidi + semi,
        offset: i * 0.028,
        dur: 0.85,
        vel: 88,
      }));
    case 'arpeggio':
      return [0, 4, 7, 11, 12].map((semi, i) => ({
        midi: baseMidi + semi,
        offset: i * 0.13,
        dur: 0.55,
        vel: 88,
      }));
    case 'staccato':
    case 'pluck':
      return [0, 4, 7, 12, 7].map((semi, i) => ({
        midi: baseMidi + semi,
        offset: i * 0.14,
        dur: 0.14,
        vel: 94,
      }));
    case 'bassline':
      return [
        { midi: baseMidi, offset: 0, dur: 0.24, vel: 98 },
        { midi: baseMidi, offset: 0.26, dur: 0.16, vel: 88 },
        { midi: baseMidi + 7, offset: 0.46, dur: 0.2, vel: 92 },
        { midi: baseMidi + 10, offset: 0.68, dur: 0.2, vel: 92 },
        { midi: baseMidi + 12, offset: 0.9, dur: 0.35, vel: 96 },
      ];
    case 'legato':
    default:
      return [
        { midi: baseMidi, offset: 0, dur: 0.42, vel: 88 },
        { midi: baseMidi + 2, offset: 0.38, dur: 0.38, vel: 90 },
        { midi: baseMidi + 7, offset: 0.72, dur: 0.75, vel: 94 },
      ];
  }
}

function playDrumKitPreview(ctx: AudioContext, fxInput: AudioNode, kitId: string): void {
  const now = ctx.currentTime + 0.015;

  const triggerKick = (t: number, deep808 = false, punch909 = false) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(punch909 ? 165 : 135, t);
    osc.frequency.exponentialRampToValueAtTime(deep808 ? 36 : 46, t + (deep808 ? 0.28 : 0.11));
    g.gain.setValueAtTime(0.45, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + (deep808 ? 0.48 : 0.22));
    osc.connect(g);
    g.connect(fxInput);
    osc.start(t);
    osc.stop(t + 0.5);
  };

  const triggerNoiseHit = (t: number, dur: number, bandpassHz: number, level: number) => {
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.5);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const flt = ctx.createBiquadFilter();
    flt.type = 'bandpass';
    flt.frequency.value = bandpassHz;
    flt.Q.value = 0.8;
    const g = ctx.createGain();
    g.gain.setValueAtTime(level, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(flt);
    flt.connect(g);
    g.connect(fxInput);
    src.start(t);
  };

  if (kitId === 'drum_brush') {
    triggerKick(now, false, false);
    triggerNoiseHit(now + 0.02, 0.34, 2400, 0.14);
    triggerNoiseHit(now + 0.38, 0.22, 2900, 0.18);
    triggerNoiseHit(now + 0.65, 0.34, 2400, 0.14);
    return;
  }

  if (kitId === 'drum_808') {
    triggerKick(now, true, false);
    triggerNoiseHit(now + 0.42, 0.14, 3200, 0.26);
    // Rolling trap hi-hats
    [0, 0.14, 0.28, 0.42, 0.51, 0.6, 0.69, 0.78, 0.92].forEach((off) => {
      triggerNoiseHit(now + off, 0.045, 7800, 0.11);
    });
    return;
  }

  if (kitId === 'drum_909') {
    [0, 0.34, 0.68].forEach((off) => {
      triggerKick(now + off, false, true);
      triggerNoiseHit(now + off + 0.17, 0.09, 6500, 0.15);
    });
    return;
  }

  if (kitId === 'drum_80s') {
    triggerKick(now, false, true);
    // Huge gated snare burst
    triggerNoiseHit(now + 0.38, 0.28, 1750, 0.34);
    triggerKick(now + 0.74, false, true);
    return;
  }

  // Acoustic or Dusty Lo-Fi Boom-Bap
  const swing = kitId === 'drum_lofi' ? 0.045 : 0;
  triggerKick(now, false, false);
  triggerNoiseHit(now + 0.2 + swing, 0.05, 5800, 0.1);
  triggerNoiseHit(now + 0.38, 0.16, kitId === 'drum_lofi' ? 1600 : 2400, 0.26);
  triggerKick(now + 0.62 + swing, false, false);
  triggerNoiseHit(now + 0.82, 0.16, kitId === 'drum_lofi' ? 1600 : 2400, 0.24);
}

function playOfflineHarmonicFallback(
  ctx: AudioContext,
  fxInput: AudioNode,
  notes: Array<{ midi: number; offset: number; dur: number }>
): void {
  const start = ctx.currentTime + 0.015;
  for (const n of notes) {
    const t = start + n.offset;
    const f = midiToFreq(n.midi);
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const g = ctx.createGain();

    osc1.type = 'triangle';
    osc2.type = 'sawtooth';
    osc1.frequency.setValueAtTime(f, t);
    osc2.frequency.setValueAtTime(f, t);
    osc2.detune.setValueAtTime(5, t);

    const mix2 = ctx.createGain();
    mix2.gain.value = 0.22;

    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.14, t + 0.018);
    g.gain.exponentialRampToValueAtTime(0.0008, t + n.dur + 0.18);

    osc1.connect(g);
    osc2.connect(mix2);
    mix2.connect(g);
    g.connect(fxInput);

    osc1.start(t);
    osc2.start(t);
    osc1.stop(t + n.dur + 0.2);
    osc2.stop(t + n.dur + 0.2);
  }
}

/**
 * 樂器 ＆ 音色貼紙專用試聽器：
 * 使用 smplr 真實樂器取樣音源串接 Web Audio 音色貼紙效果器，讓使用者聽見真實樂器與音色變化。
 */
export async function playInstrumentPreview(
  instrument: InstrumentItem,
  timbre?: TimbreSticker
): Promise<void> {
  const session = previewCoordinator.beginSession();
  if (!session) return;

  const { ctx, bus, token } = session;
  const activeTimbre = timbre ?? instrument.timbres[0];
  const fx = activeTimbre?.fx ?? {};
  const fxInput = buildTimbreFxChain(ctx, bus, fx);

  const gmName = fx.overrideGm ?? instrument.gmProgram;

  // Custom multi-layered drum kits
  if (gmName.startsWith('drum_')) {
    playDrumKitPreview(ctx, fxInput, gmName);
    return;
  }

  const articulation = fx.articulation ?? (instrument.role === 'bass' ? 'bassline' : 'arpeggio');
  const notes = buildPhraseNotes(instrument.baseMidi, articulation);
  const sfEntry = getOrLoadSoundfont(ctx, gmName);

  if (!sfEntry.loaded) {
    // Wait briefly up to 480ms for real Soundfont sample; fallback gracefully if offline/slow
    const loadedInTime = await Promise.race([
      sfEntry.loadPromise,
      new Promise<boolean>((resolve) => setTimeout(() => resolve(false), 480)),
    ]);

    if (!previewCoordinator.isCurrent(token)) return;

    if (!loadedInTime) {
      playOfflineHarmonicFallback(ctx, fxInput, notes);
      return;
    }
  }

  if (!previewCoordinator.isCurrent(token)) return;

  try {
    sfEntry.outBus.disconnect();
  } catch {
    // ignore if not connected
  }
  sfEntry.outBus.connect(fxInput);

  const now = ctx.currentTime + 0.02;
  for (const n of notes) {
    sfEntry.instance.start({
      note: n.midi,
      velocity: n.vel,
      time: now + n.offset,
      duration: n.dur,
    });
  }
}
