import { SpaceAndSfxItem, VocalOption } from '../types/music';
import { midiToFreq, previewCoordinator } from './previewCoordinator';

function createSimpleImpulse(ctx: AudioContext, seconds: number, decayPower: number): AudioBuffer {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decayPower);
    }
  }
  return buf;
}

/**
 * 混音空間濾鏡 ＆ 環境氛圍音效試聽器：
 * 讓「空間殘響／磁帶音質」與「雨聲／海浪／黑膠炒豆／營火」的試聽按鈕也能一聽就懂效果差異。
 */
export function playSpaceOrSfxPreview(item: SpaceAndSfxItem): void {
  const session = previewCoordinator.beginSession();
  if (!session) return;
  const { ctx, bus } = session;
  const now = ctx.currentTime + 0.02;

  if (item.kind === 'ambience') {
    const dur = 2.4;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);

    if (item.id === 'sfx_vinyl') {
      // Warm surface hiss + random vinyl crackle pops
      for (let i = 0; i < len; i++) {
        const hiss = (Math.random() * 2 - 1) * 0.06;
        const pop = Math.random() < 0.0022 ? (Math.random() * 2 - 1) * 0.85 : 0;
        data[i] = hiss + pop;
      }
    } else if (item.id === 'sfx_campfire') {
      // Warm fire rumble + sharp wood crackle snaps + soft night cricket chirp
      for (let i = 0; i < len; i++) {
        const rumble = (Math.random() * 2 - 1) * 0.08;
        const snap = Math.random() < 0.0018 ? (Math.random() * 2 - 1) * 0.95 : 0;
        const t = i / ctx.sampleRate;
        const cricket =
          (t > 0.4 && t < 0.85) || (t > 1.3 && t < 1.75)
            ? Math.sin(2 * Math.PI * 4200 * t) * (Math.sin(2 * Math.PI * 28 * t) > 0 ? 0.04 : 0)
            : 0;
        data[i] = rumble + snap + cricket;
      }
    } else {
      // Pink-ish noise base for rain, ocean waves, cafe room murmur
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.950 * b2 + white * 0.048;
        let sample = (b0 + b1 + b2 + white * 0.018) * 1.4;
        if (item.id === 'sfx_ocean') {
          // Slow wave swell envelope
          const waveEnv = 0.25 + 0.75 * Math.pow(Math.sin((Math.PI * i) / len), 1.6);
          sample *= waveEnv;
        }
        data[i] = sample;
      }
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;

    const filter = ctx.createBiquadFilter();
    if (item.id === 'sfx_rain') {
      filter.type = 'bandpass';
      filter.frequency.value = 1800;
      filter.Q.value = 0.5;
    } else if (item.id === 'sfx_ocean') {
      filter.type = 'lowpass';
      filter.frequency.value = 750;
    } else if (item.id === 'sfx_cafe') {
      filter.type = 'bandpass';
      filter.frequency.value = 650;
      filter.Q.value = 0.7;
    } else {
      filter.type = 'lowpass';
      filter.frequency.value = 3400;
    }

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(0.45, now + 0.15);
    env.gain.setValueAtTime(0.42, now + dur - 0.35);
    env.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(filter);
    filter.connect(env);
    env.connect(bus);
    src.start(now);
    return;
  }

  // Production / Space Reverb comparison using an identical reference chord
  const notes = [60, 64, 67, 71];
  let destination: AudioNode = bus;

  if (item.id === 'cathedral_reverb' || item.id === 'live_garage' || item.id === 'hifi_wide') {
    const split = ctx.createGain();
    const dry = ctx.createGain();
    const wet = ctx.createGain();
    const conv = ctx.createConvolver();
    const seconds = item.id === 'cathedral_reverb' ? 3.2 : item.id === 'live_garage' ? 1.1 : 1.6;
    conv.buffer = createSimpleImpulse(ctx, seconds, item.id === 'cathedral_reverb' ? 1.7 : 2.8);

    dry.gain.value = item.id === 'cathedral_reverb' ? 0.35 : 0.75;
    wet.gain.value = item.id === 'cathedral_reverb' ? 0.85 : 0.38;

    split.connect(dry);
    dry.connect(bus);
    split.connect(conv);
    conv.connect(wet);
    wet.connect(bus);
    destination = split;
  }

  notes.forEach((midi, idx) => {
    const t = now + idx * 0.06;
    const freq = midiToFreq(midi);
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const env = ctx.createGain();

    osc.type = item.id === 'analog_tape' ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(freq, t);

    if (item.id === 'lofi_cassette') {
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 3.2;
      lfoGain.gain.value = freq * 0.014;
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      lfo.start(t);
      lfo.stop(t + 1.6);
    }

    filter.type = 'lowpass';
    filter.frequency.value =
      item.id === 'lofi_cassette'
        ? 1050
        : item.id === 'analog_tape'
        ? 1650
        : item.id === 'dry_close_mic'
        ? 2600
        : 3800;

    const dur = item.id === 'dry_close_mic' ? 0.65 : 1.35;
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(0.11, t + 0.015);
    env.gain.exponentialRampToValueAtTime(0.0006, t + dur);

    osc.connect(filter);
    filter.connect(env);
    env.connect(destination);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  });
}

/**
 * 人聲聲部、質地與唱腔試聽器：
 * 利用共振峰（Vocal Formant Filter）模擬不同音域（女高音／女中音／男高音／男中音／合唱團）與唱腔動態。
 */
export function playVocalPreview(vocal: VocalOption): void {
  const session = previewCoordinator.beginSession();
  if (!session) return;
  const { ctx, bus } = session;
  const now = ctx.currentTime + 0.02;

  const triggerFormantVoice = (
    midi: number,
    start: number,
    dur: number,
    opts: { breathy?: boolean; raspy?: boolean; vibratoDepth?: number; gain?: number }
  ) => {
    const freq = midiToFreq(midi);
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, start);

    // Vibrato
    const vib = ctx.createOscillator();
    const vibGain = ctx.createGain();
    vib.frequency.value = vocal.id === 'operatic' ? 6.2 : 5.2;
    vibGain.gain.value = freq * (opts.vibratoDepth ?? 0.01);
    vib.connect(vibGain);
    vibGain.connect(osc.frequency);

    // "Ah" vowel formants (~750 Hz & ~1200 Hz)
    const f1 = ctx.createBiquadFilter();
    f1.type = 'bandpass';
    f1.frequency.value = 760;
    f1.Q.value = 3.2;

    const f2 = ctx.createBiquadFilter();
    f2.type = 'bandpass';
    f2.frequency.value = 1240;
    f2.Q.value = 3.5;

    const env = ctx.createGain();
    const level = opts.gain ?? 0.22;
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(level, start + Math.min(0.08, dur * 0.35));
    env.gain.setValueAtTime(level * 0.85, start + dur * 0.72);
    env.gain.exponentialRampToValueAtTime(0.0006, start + dur + 0.08);

    osc.connect(f1);
    osc.connect(f2);
    f1.connect(env);
    f2.connect(env);
    env.connect(bus);

    if (opts.breathy) {
      const len = Math.floor(ctx.sampleRate * dur);
      const nBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const ch = nBuf.getChannelData(0);
      for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * 0.14;
      const nSrc = ctx.createBufferSource();
      nSrc.buffer = nBuf;
      const nFlt = ctx.createBiquadFilter();
      nFlt.type = 'bandpass';
      nFlt.frequency.value = 2200;
      nSrc.connect(nFlt);
      nFlt.connect(env);
      nSrc.start(start);
    }

    if (opts.raspy) {
      const subOsc = ctx.createOscillator();
      subOsc.type = 'sawtooth';
      subOsc.frequency.setValueAtTime(freq * 0.5, start);
      subOsc.detune.value = 18;
      const rGain = ctx.createGain();
      rGain.gain.value = 0.25;
      subOsc.connect(rGain);
      rGain.connect(f1);
      subOsc.start(start);
      subOsc.stop(start + dur + 0.1);
    }

    osc.start(start);
    vib.start(start);
    osc.stop(start + dur + 0.1);
    vib.stop(start + dur + 0.1);
  };

  switch (vocal.id) {
    case 'female_soprano':
    case 'crystalline_pure':
      [72, 76, 79].forEach((m, i) => triggerFormantVoice(m, now + i * 0.36, 0.38, { vibratoDepth: 0.012 }));
      break;
    case 'cute_female':
      [76, 79, 84].forEach((m, i) => triggerFormantVoice(m, now + i * 0.24, 0.22, { vibratoDepth: 0.005 }));
      break;
    case 'female_alto':
    case 'silky_velvet':
      [62, 65, 69].forEach((m, i) => triggerFormantVoice(m, now + i * 0.38, 0.4, { vibratoDepth: 0.011 }));
      break;
    case 'male_tenor':
    case 'belted_power':
      [60, 64, 67].forEach((m, i) => triggerFormantVoice(m, now + i * 0.36, 0.42, { vibratoDepth: 0.014, gain: 0.26 }));
      break;
    case 'male_baritone':
      [50, 53, 57].forEach((m, i) => triggerFormantVoice(m, now + i * 0.4, 0.44, { vibratoDepth: 0.009 }));
      break;
    case 'duet_vocal':
      triggerFormantVoice(55, now, 0.55, { gain: 0.18 });
      triggerFormantVoice(67, now + 0.45, 0.55, { gain: 0.18 });
      triggerFormantVoice(59, now + 0.95, 0.7, { gain: 0.16 });
      triggerFormantVoice(71, now + 0.95, 0.7, { gain: 0.16 });
      break;
    case 'epic_choir':
    case 'gospel_choir':
    case 'stacked_harmonies':
      [48, 55, 60, 64, 67].forEach((m) =>
        triggerFormantVoice(m, now, 1.35, { vibratoDepth: 0.012, gain: 0.1 })
      );
      break;
    case 'breathy_airy':
    case 'whispered':
      [67, 65, 64].forEach((m, i) =>
        triggerFormantVoice(m, now + i * 0.38, 0.36, { breathy: true, vibratoDepth: 0.004, gain: 0.16 })
      );
      break;
    case 'raspy_husky':
      [57, 60, 62].forEach((m, i) =>
        triggerFormantVoice(m, now + i * 0.38, 0.4, { raspy: true, vibratoDepth: 0.012 })
      );
      break;
    case 'operatic':
      [69, 74, 77].forEach((m, i) =>
        triggerFormantVoice(m, now + i * 0.42, 0.48, { vibratoDepth: 0.024, gain: 0.25 })
      );
      break;
    case 'falsetto':
      triggerFormantVoice(62, now, 0.38, { vibratoDepth: 0.006 });
      triggerFormantVoice(74, now + 0.4, 0.65, { breathy: true, vibratoDepth: 0.01, gain: 0.17 });
      break;
    case 'vocal_chops':
      [72, 79, 76, 84, 81].forEach((m, i) =>
        triggerFormantVoice(m, now + i * 0.16, 0.12, { vibratoDepth: 0 })
      );
      break;
    case 'autotune_robotic':
    case 'melodic_rap':
    default:
      [64, 67, 69, 67, 64].forEach((m, i) =>
        triggerFormantVoice(m, now + i * 0.19, 0.17, { vibratoDepth: 0 })
      );
      break;
  }
}
