import { ArticulationStyle, InstrumentItem, TimbreFxConfig, TimbreSticker } from '../types/music';
import { midiToFreq, previewCoordinator } from './previewCoordinator';

/**
 * Direct on-demand MP3 Soundfont loader & single-note decoder.
 * Why direct MP3 instead of smplr's default loader?
 * 1. Safari 17.4+/18+ reports canPlayType('audio/ogg') === 'maybe' (for Opus), causing smplr
 *    to request `-ogg.js` (Ogg Vorbis) which crashes Safari's decodeAudioData()!
 *    Always fetching `-mp3.js` guarantees 100% hardware MP3 decoding on iOS, macOS, Android & Windows.
 * 2. Instead of decoding all 88 piano keys upfront (~3.5s stall), we decode ONLY the 3–5 notes
 *    needed for the preview in ~15ms and cache them!
 */
const SOUNDFONT_CDN_BASE = 'https://gleitz.github.io/midi-js-soundfonts/FluidR3_GM';
const PITCH_NAMES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'] as const;

interface RawSoundfontBank {
  /** Map from MIDI pitch number (21..108) to raw base64 MP3 payload */
  byMidi: Map<number, string>;
  availableMidis: number[];
}

const rawBankPromises = new Map<string, Promise<RawSoundfontBank | null>>();
const decodedNoteCache = new Map<string, AudioBuffer>();
let cachedImpulse: AudioBuffer | null = null;

function noteNameToMidi(name: string): number | null {
  const m = /^([A-Ga-g])(b|#)?(-?\d+)$/.exec(name.trim());
  if (!m) return null;
  const stepMap: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const base = stepMap[m[1].toUpperCase()];
  if (base === undefined) return null;
  const alt = m[2] === 'b' ? -1 : m[2] === '#' ? 1 : 0;
  const oct = Number(m[3]);
  return (oct + 1) * 12 + base + alt;
}

function parseMidiJsSoundfont(source: string): RawSoundfontBank | null {
  const header = source.indexOf('MIDI.Soundfont.');
  if (header < 0) return null;
  const eqIdx = source.indexOf('=', header);
  const openBrace = source.indexOf('{', eqIdx);
  const closeBrace = source.lastIndexOf('}');
  if (openBrace < 0 || closeBrace <= openBrace) return null;

  let body = source.slice(openBrace, closeBrace + 1);
  // Remove trailing comma before closing brace if present in MIDI.js export
  body = body.replace(/,\s*\}$/, '}');

  const parsed = JSON.parse(body) as Record<string, string>;
  const byMidi = new Map<number, string>();
  for (const [noteKey, dataUrl] of Object.entries(parsed)) {
    const midi = noteNameToMidi(noteKey);
    if (midi !== null && typeof dataUrl === 'string') {
      const commaIdx = dataUrl.indexOf(',');
      byMidi.set(midi, commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl);
    }
  }
  const availableMidis = Array.from(byMidi.keys()).sort((a, b) => a - b);
  if (availableMidis.length === 0) return null;
  return { byMidi, availableMidis };
}

function fetchSoundfontBank(gmProgram: string): Promise<RawSoundfontBank | null> {
  const existing = rawBankPromises.get(gmProgram);
  if (existing) return existing;

  const url = `${SOUNDFONT_CDN_BASE}/${gmProgram}-mp3.js`;
  const promise = fetch(url, { mode: 'cors' })
    .then(async (res) => {
      if (!res.ok) return null;
      const text = await res.text();
      return parseMidiJsSoundfont(text);
    })
    .catch(() => null);

  rawBankPromises.set(gmProgram, promise);
  return promise;
}

function base64ToArrayBuffer(b64: string): ArrayBuffer {
  const binary = window.atob(b64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

async function getDecodedNote(
  ctx: AudioContext,
  gmProgram: string,
  bank: RawSoundfontBank,
  targetMidi: number
): Promise<{ buffer: AudioBuffer; detuneCents: number } | null> {
  // Find exact or nearest sampled MIDI pitch
  let bestMidi = bank.availableMidis[0];
  let minDiff = Math.abs(targetMidi - bestMidi);
  for (const m of bank.availableMidis) {
    const diff = Math.abs(targetMidi - m);
    if (diff < minDiff) {
      minDiff = diff;
      bestMidi = m;
    }
  }

  const cacheKey = `${gmProgram}:${bestMidi}:${ctx.sampleRate}`;
  const cached = decodedNoteCache.get(cacheKey);
  if (cached) {
    return { buffer: cached, detuneCents: (targetMidi - bestMidi) * 100 };
  }

  const b64 = bank.byMidi.get(bestMidi);
  if (!b64) return null;

  try {
    const arrayBuf = base64ToArrayBuffer(b64);
    const decoded = await new Promise<AudioBuffer>((resolve, reject) => {
      const p = ctx.decodeAudioData(arrayBuf, resolve, reject);
      if (p && typeof p.catch === 'function') {
        p.catch(reject);
      }
    });
    decodedNoteCache.set(cacheKey, decoded);
    return { buffer: decoded, detuneCents: (targetMidi - bestMidi) * 100 };
  } catch {
    return null;
  }
}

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

  const wetAmount = fx.reverb ?? 0.22;
  if (wetAmount > 0.02) {
    const split = ctx.createGain();
    const dry = ctx.createGain();
    const wet = ctx.createGain();
    const convolver = ctx.createConvolver();
    convolver.buffer = getReverbImpulse(ctx);

    dry.gain.value = Math.max(0.5, 1 - wetAmount * 0.4);
    wet.gain.value = wetAmount * 0.75;

    split.connect(dry);
    dry.connect(tail);
    split.connect(convolver);
    convolver.connect(wet);
    wet.connect(tail);
    tail = split;
  }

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
      dryMod.gain.value = 0.78;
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

  if (fx.drive && fx.drive > 0.02) {
    const shaper = ctx.createWaveShaper();
    const trim = ctx.createGain();
    shaper.curve = makeDriveCurve(fx.drive);
    shaper.oversample = '2x';
    trim.gain.value = Math.max(0.5, 0.95 - fx.drive * 0.5);
    shaper.connect(trim);
    trim.connect(tail);
    tail = shaper;
  }

  if (fx.filterFreq) {
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = fx.filterFreq;
    lp.Q.value = 0.9;
    lp.connect(tail);
    tail = lp;
  }

  if (fx.highpassFreq) {
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = fx.highpassFreq;
    hp.connect(tail);
    tail = hp;
  }

  return tail;
}

function buildPhraseNotes(
  baseMidi: number,
  articulation: ArticulationStyle
): Array<{ midi: number; offset: number; dur: number; gain: number }> {
  switch (articulation) {
    case 'chord':
      return [0, 4, 7, 11].map((semi, i) => ({
        midi: baseMidi + semi,
        offset: i * 0.04,
        dur: 1.15,
        gain: 0.75,
      }));
    case 'strum':
      return [0, 4, 7, 12, 16].map((semi, i) => ({
        midi: baseMidi + semi,
        offset: i * 0.032,
        dur: 1.05,
        gain: 0.75,
      }));
    case 'arpeggio':
      return [0, 4, 7, 11, 12].map((semi, i) => ({
        midi: baseMidi + semi,
        offset: i * 0.16,
        dur: 0.7,
        gain: 0.85,
      }));
    case 'staccato':
    case 'pluck':
      return [0, 4, 7, 12, 7].map((semi, i) => ({
        midi: baseMidi + semi,
        offset: i * 0.16,
        dur: 0.18,
        gain: 0.92,
      }));
    case 'bassline':
      return [
        { midi: baseMidi, offset: 0, dur: 0.28, gain: 0.98 },
        { midi: baseMidi, offset: 0.3, dur: 0.2, gain: 0.88 },
        { midi: baseMidi + 7, offset: 0.54, dur: 0.24, gain: 0.92 },
        { midi: baseMidi + 10, offset: 0.8, dur: 0.24, gain: 0.92 },
        { midi: baseMidi + 12, offset: 1.06, dur: 0.45, gain: 0.96 },
      ];
    case 'legato':
    default:
      return [
        { midi: baseMidi, offset: 0, dur: 0.48, gain: 0.88 },
        { midi: baseMidi + 2, offset: 0.44, dur: 0.44, gain: 0.9 },
        { midi: baseMidi + 7, offset: 0.84, dur: 0.95, gain: 0.95 },
      ];
  }
}

function playDrumKitPreview(ctx: AudioContext, fxInput: AudioNode, kitId: string): void {
  const now = ctx.currentTime + 0.02;

  const triggerKick = (t: number, deep808 = false, punch909 = false) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(punch909 ? 170 : 140, t);
    osc.frequency.exponentialRampToValueAtTime(deep808 ? 38 : 48, t + (deep808 ? 0.28 : 0.12));
    g.gain.setValueAtTime(0.62, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + (deep808 ? 0.5 : 0.24));
    osc.connect(g);
    g.connect(fxInput);
    osc.start(t);
    osc.stop(t + 0.52);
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
    triggerNoiseHit(now + 0.02, 0.34, 2400, 0.24);
    triggerNoiseHit(now + 0.38, 0.24, 2900, 0.28);
    triggerNoiseHit(now + 0.68, 0.36, 2400, 0.24);
    return;
  }

  if (kitId === 'drum_808') {
    triggerKick(now, true, false);
    triggerNoiseHit(now + 0.42, 0.14, 3200, 0.38);
    [0, 0.14, 0.28, 0.42, 0.51, 0.6, 0.69, 0.78, 0.92].forEach((off) => {
      triggerNoiseHit(now + off, 0.045, 7500, 0.18);
    });
    return;
  }

  if (kitId === 'drum_909') {
    [0, 0.36, 0.72, 1.08].forEach((off) => {
      triggerKick(now + off, false, true);
      triggerNoiseHit(now + off + 0.18, 0.09, 6200, 0.22);
    });
    return;
  }

  if (kitId === 'drum_80s') {
    triggerKick(now, false, true);
    triggerNoiseHit(now + 0.4, 0.3, 1750, 0.46);
    triggerKick(now + 0.8, false, true);
    triggerNoiseHit(now + 1.2, 0.3, 1750, 0.46);
    return;
  }

  const swing = kitId === 'drum_lofi' ? 0.045 : 0;
  triggerKick(now, false, false);
  triggerNoiseHit(now + 0.2 + swing, 0.05, 5800, 0.16);
  triggerNoiseHit(now + 0.38, 0.16, kitId === 'drum_lofi' ? 1600 : 2400, 0.38);
  triggerKick(now + 0.62 + swing, false, false);
  triggerNoiseHit(now + 0.84, 0.16, kitId === 'drum_lofi' ? 1600 : 2400, 0.36);
}

function playOfflineHarmonicFallback(
  ctx: AudioContext,
  fxInput: AudioNode,
  notes: Array<{ midi: number; offset: number; dur: number }>
): void {
  const start = ctx.currentTime + 0.02;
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
    mix2.gain.value = 0.25;

    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.24, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0008, t + n.dur + 0.2);

    osc1.connect(g);
    osc2.connect(mix2);
    mix2.connect(g);
    g.connect(fxInput);

    osc1.start(t);
    osc2.start(t);
    osc1.stop(t + n.dur + 0.22);
    osc2.stop(t + n.dur + 0.22);
  }
}

export function midiToNoteLabel(midi: number): string {
  const clamped = Math.max(21, Math.min(108, Math.round(midi)));
  return `${PITCH_NAMES[clamped % 12]}${Math.floor(clamped / 12) - 1}`;
}

/**
 * 樂器 ＆ 音色貼紙專用真實取樣試聽器：
 * 確保先完成行動裝置與桌面瀏覽器 AudioContext 解鎖，再以 MP3 Soundfont 真實取樣播放。
 */
export async function playInstrumentPreview(
  instrument: InstrumentItem,
  timbre?: TimbreSticker
): Promise<void> {
  const session = await previewCoordinator.beginSessionAsync();
  if (!session) return;

  const { ctx, bus, token } = session;
  const activeTimbre = timbre ?? instrument.timbres[0];
  const fx = activeTimbre?.fx ?? {};
  const fxInput = buildTimbreFxChain(ctx, bus, fx);
  const gmName = fx.overrideGm ?? instrument.gmProgram;

  if (gmName.startsWith('drum_')) {
    playDrumKitPreview(ctx, fxInput, gmName);
    return;
  }

  const articulation = fx.articulation ?? (instrument.role === 'bass' ? 'bassline' : 'arpeggio');
  const notes = buildPhraseNotes(instrument.baseMidi, articulation);

  // Fetch MP3 Soundfont bank (fast & cached after first load; max 2.5s timeout before offline fallback)
  const bank = await Promise.race([
    fetchSoundfontBank(gmName),
    new Promise<null>((resolve) => window.setTimeout(() => resolve(null), 2500)),
  ]);

  if (!previewCoordinator.isCurrent(token)) return;

  if (!bank) {
    playOfflineHarmonicFallback(ctx, fxInput, notes);
    return;
  }

  // Decode only the 3–5 notes actually played (~12ms!)
  const decodedList = await Promise.all(
    notes.map((n) => getDecodedNote(ctx, gmName, bank, n.midi))
  );

  if (!previewCoordinator.isCurrent(token)) return;

  if (decodedList.every((d) => d === null)) {
    playOfflineHarmonicFallback(ctx, fxInput, notes);
    return;
  }

  const startBase = ctx.currentTime + 0.02;
  notes.forEach((n, idx) => {
    const decoded = decodedList[idx];
    if (!decoded) return;

    const src = ctx.createBufferSource();
    src.buffer = decoded.buffer;
    if (decoded.detuneCents !== 0) {
      src.playbackRate.value = Math.pow(2, decoded.detuneCents / 1200);
    }

    const env = ctx.createGain();
    const t = startBase + n.offset;
    const release = 0.22;

    // Soundfont samples have soft natural volume; boost cleanly into master compressor
    const peakGain = n.gain * 1.9;
    env.gain.setValueAtTime(peakGain, t);
    env.gain.setValueAtTime(peakGain, t + n.dur);
    env.gain.exponentialRampToValueAtTime(0.001, t + n.dur + release);

    src.connect(env);
    env.connect(fxInput);
    src.start(t);
    src.stop(t + n.dur + release + 0.05);
  });
}
