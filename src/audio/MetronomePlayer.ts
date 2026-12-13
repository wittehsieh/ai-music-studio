import { MetronomeClick } from '../types/music';
import { previewCoordinator } from './previewCoordinator';

/**
 * 節奏律動 ＆ BPM 速度專用試聽器：
 * 等待 AudioContext 解鎖完成後，播放清脆響亮的高低單音節拍器（即使在手機喇叭也清晰分明）。
 */
export async function playMetronomePattern(clicks: MetronomeClick[], bpm: number): Promise<void> {
  const session = await previewCoordinator.beginSessionAsync();
  if (!session || clicks.length === 0) return;

  const { ctx, bus } = session;
  const safeBpm = Math.max(45, Math.min(220, bpm));
  const secPerBeat = 60 / safeBpm;
  const start = ctx.currentTime + 0.03;

  for (const click of clicks) {
    const t = start + click.offset * secPerBeat;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();

    const pitch =
      click.accent === 'high' ? 1480 : click.accent === 'mid' ? 1040 : 780;
    const peak =
      click.accent === 'high' ? 0.42 : click.accent === 'mid' ? 0.28 : 0.18;

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(pitch, t);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.68, t + 0.042);

    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(peak, t + 0.003);
    env.gain.exponentialRampToValueAtTime(0.0005, t + 0.055);

    osc.connect(env);
    env.connect(bus);

    osc.start(t);
    osc.stop(t + 0.065);
  }
}

export async function playBpmMetronome(bpm: number): Promise<void> {
  await playMetronomePattern(
    [
      { offset: 0, accent: 'high' },
      { offset: 1, accent: 'mid' },
      { offset: 2, accent: 'mid' },
      { offset: 3, accent: 'mid' },
    ],
    bpm
  );
}
