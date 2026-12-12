import {
  ElectronicLeadTone,
  MiniScore,
  ScoreBassNote,
  ScoreChordEvent,
  ScoreLeadNote,
} from '../types/music';
import { midiToFreq, previewCoordinator } from './previewCoordinator';

let cachedSpaceImpulse: AudioBuffer | null = null;

function getSpaceImpulse(ctx: AudioContext): AudioBuffer {
  if (cachedSpaceImpulse && cachedSpaceImpulse.sampleRate === ctx.sampleRate) {
    return cachedSpaceImpulse;
  }
  const len = Math.floor(ctx.sampleRate * 2.2);
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.3);
    }
  }
  cachedSpaceImpulse = buf;
  return buf;
}

function createSpaceStage(
  ctx: AudioContext,
  destination: AudioNode,
  reverbAmount: number,
  wobble: boolean
): AudioNode {
  let target: AudioNode = destination;

  if (reverbAmount > 0.03) {
    const input = ctx.createGain();
    const dry = ctx.createGain();
    const wet = ctx.createGain();
    const conv = ctx.createConvolver();
    conv.buffer = getSpaceImpulse(ctx);

    dry.gain.value = Math.max(0.45, 1 - reverbAmount * 0.35);
    wet.gain.value = reverbAmount * 0.72;

    input.connect(dry);
    dry.connect(target);
    input.connect(conv);
    conv.connect(wet);
    wet.connect(target);
    target = input;
  }

  if (wobble) {
    const modIn = ctx.createGain();
    const delay = ctx.createDelay(0.1);
    delay.delayTime.value = 0.016;
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 1.9;
    lfoGain.gain.value = 0.0028;
    lfo.connect(lfoGain);
    lfoGain.connect(delay.delayTime);
    lfo.start();
    modIn.connect(delay);
    delay.connect(target);
    target = modIn;
  }

  return target;
}

function scheduleLeadNote(
  ctx: AudioContext,
  out: AudioNode,
  note: ScoreLeadNote,
  startSec: number,
  durSec: number,
  tone: ElectronicLeadTone
): void {
  const freq = midiToFreq(note.midi);
  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const env = ctx.createGain();
  const mix2 = ctx.createGain();

  filter.type = 'lowpass';

  switch (tone) {
    case 'bright_synth':
      osc1.type = 'sawtooth';
      osc2.type = 'triangle';
      osc2.detune.value = 7;
      mix2.gain.value = 0.45;
      filter.frequency.setValueAtTime(3800, startSec);
      break;
    case 'bell_glass':
      osc1.type = 'sine';
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freq * 2, startSec);
      mix2.gain.value = 0.25;
      filter.frequency.setValueAtTime(5200, startSec);
      break;
    case 'square_8bit':
      osc1.type = 'square';
      osc2.type = 'square';
      mix2.gain.value = 0;
      filter.frequency.setValueAtTime(4500, startSec);
      break;
    case 'soft_flute_synth':
      osc1.type = 'sine';
      osc2.type = 'triangle';
      mix2.gain.value = 0.2;
      filter.frequency.setValueAtTime(1900, startSec);
      break;
    case 'dark_tension':
      osc1.type = 'sawtooth';
      osc2.type = 'sawtooth';
      osc2.detune.value = 14;
      mix2.gain.value = 0.4;
      filter.frequency.setValueAtTime(1450, startSec);
      break;
    case 'warm_lead':
    default:
      osc1.type = 'triangle';
      osc2.type = 'sine';
      osc2.detune.value = 4;
      mix2.gain.value = 0.5;
      filter.frequency.setValueAtTime(2900, startSec);
      break;
  }

  osc1.frequency.setValueAtTime(freq, startSec);
  if (tone !== 'bell_glass') {
    osc2.frequency.setValueAtTime(freq, startSec);
  }

  if (note.glideTo !== undefined) {
    const targetFreq = midiToFreq(note.glideTo);
    osc1.frequency.exponentialRampToValueAtTime(targetFreq, startSec + durSec * 0.65);
    osc2.frequency.exponentialRampToValueAtTime(
      tone === 'bell_glass' ? targetFreq * 2 : targetFreq,
      startSec + durSec * 0.65
    );
  }

  if (note.vibrato) {
    const vib = ctx.createOscillator();
    const vibGain = ctx.createGain();
    vib.frequency.setValueAtTime(5.4, startSec);
    vibGain.gain.setValueAtTime(0.001, startSec);
    vibGain.gain.linearRampToValueAtTime(freq * 0.011, startSec + Math.min(0.22, durSec * 0.5));
    vib.connect(vibGain);
    vibGain.connect(osc1.frequency);
    vib.start(startSec);
    vib.stop(startSec + durSec + 0.08);
  }

  const attack = tone === 'soft_flute_synth' ? 0.035 : 0.012;
  const peak = tone === 'square_8bit' ? 0.11 : 0.19;

  env.gain.setValueAtTime(0.0001, startSec);
  env.gain.linearRampToValueAtTime(peak, startSec + Math.min(attack, durSec * 0.4));
  env.gain.exponentialRampToValueAtTime(peak * 0.48, startSec + durSec * 0.8);
  env.gain.exponentialRampToValueAtTime(0.0005, startSec + durSec + 0.045);

  osc1.connect(filter);
  osc2.connect(mix2);
  mix2.connect(filter);
  filter.connect(env);
  env.connect(out);

  osc1.start(startSec);
  osc2.start(startSec);
  osc1.stop(startSec + durSec + 0.06);
  osc2.stop(startSec + durSec + 0.06);
}

function scheduleChordEvent(
  ctx: AudioContext,
  out: AudioNode,
  chord: ScoreChordEvent,
  startSec: number,
  durSec: number
): void {
  const art = chord.articulation ?? 'pad';
  const perNoteGain = Math.min(0.055, 0.17 / Math.max(1, chord.midis.length));

  chord.midis.forEach((midi, idx) => {
    const freq = midiToFreq(midi);
    const osc = ctx.createOscillator();
    const oscWarm = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const env = ctx.createGain();

    const strumDelay = art === 'comp' ? idx * 0.014 : 0;
    const t = startSec + strumDelay;

    osc.type = art === 'staccato' || art === 'comp' ? 'triangle' : 'sawtooth';
    oscWarm.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);
    oscWarm.frequency.setValueAtTime(freq, t);
    osc.detune.setValueAtTime(idx % 2 === 0 ? 5 : -5, t);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(
      art === 'staccato' ? 1900 : art === 'comp' ? 1650 : 1250,
      t
    );

    if (art === 'swell') {
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(perNoteGain * 1.15, t + durSec * 0.55);
      env.gain.exponentialRampToValueAtTime(0.0005, t + durSec + 0.2);
    } else if (art === 'staccato') {
      const shortDur = Math.min(durSec, 0.18);
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(perNoteGain * 1.25, t + 0.008);
      env.gain.exponentialRampToValueAtTime(0.0005, t + shortDur + 0.04);
    } else if (art === 'comp') {
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(perNoteGain * 1.15, t + 0.012);
      env.gain.exponentialRampToValueAtTime(perNoteGain * 0.3, t + durSec * 0.65);
      env.gain.exponentialRampToValueAtTime(0.0005, t + durSec + 0.06);
    } else {
      // smooth pad
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(perNoteGain, t + Math.min(0.14, durSec * 0.3));
      env.gain.setValueAtTime(perNoteGain * 0.85, t + Math.max(0.15, durSec * 0.78));
      env.gain.exponentialRampToValueAtTime(0.0005, t + durSec + 0.16);
    }

    osc.connect(filter);
    oscWarm.connect(filter);
    filter.connect(env);
    env.connect(out);

    osc.start(t);
    oscWarm.start(t);
    const stopTime = t + durSec + 0.24;
    osc.stop(stopTime);
    oscWarm.stop(stopTime);
  });
}

function scheduleBassNote(
  ctx: AudioContext,
  out: AudioNode,
  bass: ScoreBassNote,
  startSec: number,
  durSec: number
): void {
  const freq = midiToFreq(bass.midi);
  const style = bass.style ?? 'warm';
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const env = ctx.createGain();

  osc.type = style === 'sub' ? 'sine' : style === 'gritty' ? 'sawtooth' : 'triangle';
  osc.frequency.setValueAtTime(freq, startSec);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(
    style === 'gritty' ? 1100 : style === 'punch' ? 750 : 480,
    startSec
  );

  const peak = style === 'sub' ? 0.2 : 0.14;
  env.gain.setValueAtTime(0.0001, startSec);
  env.gain.linearRampToValueAtTime(peak, startSec + 0.01);
  env.gain.exponentialRampToValueAtTime(peak * 0.45, startSec + durSec * 0.7);
  env.gain.exponentialRampToValueAtTime(0.0005, startSec + durSec + 0.05);

  osc.connect(filter);
  filter.connect(env);
  env.connect(out);

  osc.start(startSec);
  osc.stop(startSec + durSec + 0.07);
}

/**
 * 曲風旋律 ＆ 氣氛調性專用多聲部電子音演示器：
 * 以清晰電子主旋律搭配標誌性和弦走向與低音律動（約 3～4 秒），
 * 既不混淆真實樂器音色，又能讓耳朵一秒聽懂每個曲風與氣氛所傳達的音樂意義！
 */
export function playCleanMelodyPreview(score: MiniScore): void {
  const session = previewCoordinator.beginSession();
  if (!session) return;

  const { ctx, bus } = session;
  const secPerBeat = 60 / Math.max(48, Math.min(200, score.bpm));
  const t0 = ctx.currentTime + 0.025;

  const spaceInput = createSpaceStage(
    ctx,
    bus,
    score.reverb ?? 0.22,
    Boolean(score.wobble)
  );

  const leadTone = score.leadTone ?? 'warm_lead';

  if (score.chords) {
    for (const ch of score.chords) {
      scheduleChordEvent(
        ctx,
        spaceInput,
        ch,
        t0 + ch.beat * secPerBeat,
        Math.max(0.08, ch.dur * secPerBeat)
      );
    }
  }

  if (score.bass) {
    for (const b of score.bass) {
      scheduleBassNote(
        ctx,
        bus, // keep low-end clean & tight
        b,
        t0 + b.beat * secPerBeat,
        Math.max(0.07, b.dur * secPerBeat)
      );
    }
  }

  for (const n of score.lead) {
    scheduleLeadNote(
      ctx,
      spaceInput,
      n,
      t0 + n.beat * secPerBeat,
      Math.max(0.06, n.dur * secPerBeat),
      leadTone
    );
  }
}
