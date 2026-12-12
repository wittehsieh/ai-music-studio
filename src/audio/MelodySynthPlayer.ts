import { MelodyNote } from '../types/music';
import { midiToFreq, previewCoordinator } from './previewCoordinator';

/**
 * 曲風旋律 ＆ 氣氛調性專用試聽器：
 * 使用乾淨單純的電子音演奏代表性旋律走向，排除複雜配器干擾，讓新手一聽就抓到旋律與情緒色彩。
 */
export function playCleanMelodyPreview(phrase: MelodyNote[]): void {
  const session = previewCoordinator.beginSession();
  if (!session || phrase.length === 0) return;

  const { ctx, bus } = session;
  let cursor = ctx.currentTime + 0.015;

  for (const note of phrase) {
    const freq = midiToFreq(note.midi);
    const dur = Math.max(0.09, note.dur);

    const oscMain = ctx.createOscillator();
    const oscSubtle = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const env = ctx.createGain();

    // Pure, rounded electronic tone: sine fundamental + soft triangle unison warmth
    oscMain.type = 'sine';
    oscMain.frequency.setValueAtTime(freq, cursor);

    oscSubtle.type = 'triangle';
    oscSubtle.frequency.setValueAtTime(freq, cursor);

    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(0.28, cursor);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2800, cursor);

    env.gain.setValueAtTime(0.0001, cursor);
    env.gain.linearRampToValueAtTime(0.18, cursor + 0.014);
    env.gain.exponentialRampToValueAtTime(0.05, cursor + dur * 0.72);
    env.gain.exponentialRampToValueAtTime(0.0005, cursor + dur + 0.03);

    oscMain.connect(filter);
    oscSubtle.connect(subGain);
    subGain.connect(filter);
    filter.connect(env);
    env.connect(bus);

    oscMain.start(cursor);
    oscSubtle.start(cursor);
    oscMain.stop(cursor + dur + 0.04);
    oscSubtle.stop(cursor + dur + 0.04);

    cursor += dur + 0.015;
  }
}
