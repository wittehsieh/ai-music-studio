import { SectionEnergy, SongSection } from '../types/music';
import { midiToFreq, previewCoordinator } from './previewCoordinator';

const ENERGY_NUMERIC: Record<SectionEnergy, number> = {
  quiet: 1,
  medium: 2,
  building: 3,
  explosive: 4,
};

export function playSingleEnergyStepPreview(energy: SectionEnergy, activeLayerCount?: number): void {
  void (async () => {
    const session = await previewCoordinator.beginSessionAsync();
    if (!session) return;
    const { ctx, bus } = session;
    scheduleArcSlice(ctx, bus, ctx.currentTime + 0.02, 0.38, energy, 0, activeLayerCount);
  })();
}

function scheduleArcSlice(
  ctx: AudioContext,
  bus: AudioNode,
  startSec: number,
  durSec: number,
  energy: SectionEnergy,
  stepIdx: number,
  activeLayerCount?: number
): void {
  const lv = ENERGY_NUMERIC[energy];
  // Chord progression across sections so the walkthrough sounds genuinely musical
  const progression: number[][] = [
    [60, 64, 67, 71],     // Cmaj7
    [57, 60, 64, 67],     // Am7
    [53, 57, 60, 64],     // Fmaj7
    [55, 59, 62, 67, 74], // G6/9
    [53, 56, 60, 62],     // Fm6 contrast
    [60, 64, 67, 72, 76], // C major climax
    [60, 64, 67, 71],     // Cmaj7 resolve
  ];
  const baseChord = progression[stepIdx % progression.length];

  // Number of notes & brightness scales with both energy bar height AND active matrix layers
  const effectiveDensity =
    activeLayerCount !== undefined ? Math.max(1, Math.min(5, activeLayerCount + (lv >= 3 ? 1 : 0))) : lv + 1;
  const chordNotes = baseChord.slice(0, Math.max(1, Math.min(baseChord.length, effectiveDensity)));

  const totalGain = [0.11, 0.17, 0.24, 0.34][lv - 1];
  const perNote = totalGain / Math.sqrt(chordNotes.length);

  // Add subtle bass pulse on medium/building/explosive
  if (lv >= 2) {
    const rootMidi = baseChord[0] - 12;
    const bOsc = ctx.createOscillator();
    const bGain = ctx.createGain();
    bOsc.type = lv === 4 ? 'sawtooth' : 'triangle';
    bOsc.frequency.setValueAtTime(midiToFreq(rootMidi), startSec);
    const bFlt = ctx.createBiquadFilter();
    bFlt.type = 'lowpass';
    bFlt.frequency.value = lv === 4 ? 950 : 520;
    bGain.gain.setValueAtTime(0.0001, startSec);
    bGain.gain.linearRampToValueAtTime(lv === 4 ? 0.24 : 0.14, startSec + 0.015);
    bGain.gain.exponentialRampToValueAtTime(0.0008, startSec + durSec);
    bOsc.connect(bFlt);
    bFlt.connect(bGain);
    bGain.connect(bus);
    bOsc.start(startSec);
    bOsc.stop(startSec + durSec + 0.04);
  }

  // Add rhythmic metronome tick on building/explosive
  if (lv >= 3) {
    const subdivisions = lv === 4 ? [0, durSec * 0.5] : [0];
    for (const sub of subdivisions) {
      const kOsc = ctx.createOscillator();
      const kEnv = ctx.createGain();
      kOsc.type = 'triangle';
      kOsc.frequency.setValueAtTime(lv === 4 ? 1320 : 980, startSec + sub);
      kOsc.frequency.exponentialRampToValueAtTime(420, startSec + sub + 0.035);
      kEnv.gain.setValueAtTime(0.18, startSec + sub);
      kEnv.gain.exponentialRampToValueAtTime(0.001, startSec + sub + 0.04);
      kOsc.connect(kEnv);
      kEnv.connect(bus);
      kOsc.start(startSec + sub);
      kOsc.stop(startSec + sub + 0.05);
    }
  }

  chordNotes.forEach((midi, nIdx) => {
    const osc = ctx.createOscillator();
    const flt = ctx.createBiquadFilter();
    const env = ctx.createGain();

    osc.type = lv >= 3 ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(midiToFreq(midi), startSec);
    osc.detune.value = nIdx % 2 === 0 ? 4 : -4;

    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(850 + lv * 850, startSec);

    env.gain.setValueAtTime(0.0001, startSec);
    env.gain.linearRampToValueAtTime(perNote, startSec + 0.02);
    env.gain.exponentialRampToValueAtTime(0.0008, startSec + durSec + 0.04);

    osc.connect(flt);
    flt.connect(env);
    env.connect(bus);
    osc.start(startSec);
    osc.stop(startSec + durSec + 0.06);
  });
}

/**
 * 依序播放整條段落天際線的起伏變化，並透過回呼即時高亮目前播放到的段落柱！
 */
export async function playFullTimelineArc(
  sections: SongSection[],
  onStepHighlight?: (index: number | null) => void
): Promise<void> {
  if (sections.length === 0) return;
  const session = await previewCoordinator.beginSessionAsync();
  if (!session) return;

  const { ctx, bus, token } = session;
  const stepDur = 0.36;
  const t0 = ctx.currentTime + 0.03;

  sections.forEach((sec, idx) => {
    const layerCount = sec.instrumentIds.length + (sec.vocalActive ? 1 : 0);
    scheduleArcSlice(ctx, bus, t0 + idx * stepDur, stepDur * 0.92, sec.energy, idx, layerCount);

    if (onStepHighlight) {
      window.setTimeout(() => {
        if (previewCoordinator.isCurrent(token)) {
          onStepHighlight(idx);
        }
      }, Math.round(idx * stepDur * 1000));
    }
  });

  if (onStepHighlight) {
    window.setTimeout(() => {
      if (previewCoordinator.isCurrent(token)) {
        onStepHighlight(null);
      }
    }, Math.round(sections.length * stepDur * 1000) + 80);
  }
}
