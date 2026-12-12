import { MetronomeClick } from '../types/music';
import { previewCoordinator } from './previewCoordinator';

/**
 * 節奏律動 ＆ BPM 速度專用試聽器：
 * 使用清脆高低單音節拍器演奏，讓使用者一秒分辨快慢、直拍、微醺搖擺 (Swing)、切分拍與三拍華爾滋。
 */
export function playMetronomePattern(clicks: MetronomeClick[], bpm: number): void {
  const session = previewCoordinator.beginSession();
  if (!session || clicks.length === 0) return;

  const { ctx, bus } = session;
  const safeBpm = Math.max(45, Math.min(220, bpm));
  const secPerBeat = 60 / safeBpm;
  const start = ctx.currentTime + 0.02;

  for (const click of clicks) {
    const t = start + click.offset * secPerBeat;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();

    const pitch =
      click.accent === 'high' ? 1360 : click.accent === 'mid' ? 940 : 700;
    const peak =
      click.accent === 'high' ? 0.24 : click.accent === 'mid' ? 0.14 : 0.085;

    osc.type = 'sine';
    osc.frequency.setValueAtTime(pitch, t);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.72, t + 0.035);

    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(peak, t + 0.003);
    env.gain.exponentialRampToValueAtTime(0.0005, t + 0.048);

    osc.connect(env);
    env.connect(bus);

    osc.start(t);
    osc.stop(t + 0.055);
  }
}

export function playBpmMetronome(bpm: number): void {
  playMetronomePattern(
    [
      { offset: 0, accent: 'high' },
      { offset: 1, accent: 'mid' },
      { offset: 2, accent: 'mid' },
      { offset: 3, accent: 'mid' },
    ],
    bpm
  );
}
