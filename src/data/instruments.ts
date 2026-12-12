import { InstrumentItem } from '../types/music';
import { ACOUSTIC_INSTRUMENTS } from './instrumentsAcoustic';
import { WORLD_AND_SYNTH_INSTRUMENTS } from './instrumentsWorldAndSynth';

export const INSTRUMENT_FAMILIES = [
  '🎹 鍵盤・鋼琴・風琴',
  '🎸 吉他・西式撥弦',
  '🎻 管弦・提琴弓弦',
  '🎷 木管・銅管・簧片',
  '🏮 東方國風・和風・民族',
  '🎛️ 電子合成器',
  '🔊 貝斯・低音地基',
  '🥁 鼓組・打擊節奏',
] as const;

export const INSTRUMENTS: InstrumentItem[] = [
  ...ACOUSTIC_INSTRUMENTS,
  ...WORLD_AND_SYNTH_INSTRUMENTS,
];

export const INSTRUMENT_MAP = new Map<string, InstrumentItem>(
  INSTRUMENTS.map((item) => [item.id, item])
);
