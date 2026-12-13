export type AudioDemoKind = 'instrument' | 'melody' | 'metronome';

export interface ScoreLeadNote {
  /** MIDI note (60 = C4) */
  midi: number;
  /** Start time in beats */
  beat: number;
  /** Duration in beats */
  dur: number;
  /** Optional pitch bend target MIDI note (for blues bends / R&B slides / eastern ornaments) */
  glideTo?: number;
  /** Optional expressive vibrato */
  vibrato?: boolean;
}

export interface ScoreChordEvent {
  /** Chord voicing MIDI notes */
  midis: number[];
  /** Start time in beats */
  beat: number;
  /** Duration in beats */
  dur: number;
  /** Articulation of harmonic backing */
  articulation?: 'pad' | 'comp' | 'staccato' | 'swell';
}

export interface ScoreBassNote {
  midi: number;
  beat: number;
  dur: number;
  style?: 'warm' | 'punch' | 'sub' | 'gritty';
}

export type ElectronicLeadTone =
  | 'warm_lead'
  | 'bright_synth'
  | 'bell_glass'
  | 'square_8bit'
  | 'soft_flute_synth'
  | 'dark_tension';

export interface MiniScore {
  /** Tempo of the demonstration snippet */
  bpm: number;
  /** Electronic lead tone character */
  leadTone?: ElectronicLeadTone;
  /** Spatial reverb amount (0.05 dry -> 0.75 huge ethereal/lonely space) */
  reverb?: number;
  /** Subtle tape/psychedelic pitch drift */
  wobble?: boolean;
  /** Foreground melodic line */
  lead: ScoreLeadNote[];
  /** Supporting harmony chords that establish emotional & stylistic meaning */
  chords?: ScoreChordEvent[];
  /** Supporting rhythmic bass pulse that establishes genre groove */
  bass?: ScoreBassNote[];
}

export type StructureTemplateType =
  | 'pop_vocal'
  | 'electronic_drop'
  | 'cinematic_build'
  | 'chill_loop'
  | 'jazz_acoustic'
  | 'rock_anthem';

export interface GenreItem {
  id: string;
  group: string;
  nameZh: string;
  nameEn: string;
  desc: string;
  promptTag: string;
  defaultBpm: number;
  recommendedInstIds: string[];
  keywords: string[];
  /** Multi-layered electronic musical miniature (Lead Melody + Chords + Bass Groove) */
  miniScore: MiniScore;
  autoStructure: StructureTemplateType;
}

export interface MoodItem {
  id: string;
  group: string;
  conflictGroup?: 'bright_euphoric' | 'dark_ominous' | 'calm_peaceful' | 'aggressive_intense';
  nameZh: string;
  nameEn: string;
  desc: string;
  promptTag: string;
  keywords: string[];
  /** Multi-layered electronic emotional vignette (Harmony + Space + Melodic Contour) */
  miniScore: MiniScore;
}

export type ArticulationStyle =
  | 'chord'
  | 'arpeggio'
  | 'legato'
  | 'staccato'
  | 'pluck'
  | 'strum'
  | 'bassline'
  | 'drum_hit';

export interface TimbreFxConfig {
  /** Optional General MIDI program override (e.g. pizzicato_strings, muted_trumpet) */
  overrideGm?: string;
  /** Lowpass filter cutoff Hz (lower = warmer/muted felt) */
  filterFreq?: number;
  /** Highpass filter cutoff Hz (e.g. vintage radio/thin) */
  highpassFreq?: number;
  /** Soft tube/fuzz saturation amount (0 = clean, 0.25 = warm drive, 0.65 = heavy fuzz) */
  drive?: number;
  /** Space reverb wet mix (0 = dry close-mic, 0.25 = room, 0.6 = huge hall/shoegaze) */
  reverb?: number;
  /** Subtle stereo detune chorus */
  chorus?: boolean;
  /** Lo-fi tape pitch wobble */
  wobble?: boolean;
  /** Phrase articulation when previewing this timbre */
  articulation?: ArticulationStyle;
}

export interface TimbreSticker {
  id: string;
  labelZh: string;
  desc: string;
  /** Complete English phrase describing this instrument + timbre */
  promptPhrase: string;
  fx: TimbreFxConfig;
}

export type InstrumentRole = 'lead' | 'harmony' | 'bass' | 'drums';

export interface InstrumentItem {
  id: string;
  family: string;
  role: InstrumentRole;
  nameZh: string;
  nameEn: string;
  desc: string;
  /** General MIDI Soundfont name for smplr (or custom drum kit tag) */
  gmProgram: string;
  /** Preview register center MIDI note (e.g. 60 for piano/lead, 40 for bass) */
  baseMidi: number;
  keywords: string[];
  timbres: TimbreSticker[];
}

export interface VocalOption {
  id: string;
  category: 'voice_type' | 'timbre' | 'delivery';
  nameZh: string;
  nameEn: string;
  desc: string;
  promptTag: string;
}

export interface MetronomeClick {
  /** Beat offset from 0 (in quarter-note beats) */
  offset: number;
  /** Accent strength (high = bar downbeat, mid = beat pulse, low = subdivision/offbeat) */
  accent: 'high' | 'mid' | 'low';
}

export interface GrooveItem {
  id: string;
  nameZh: string;
  nameEn: string;
  desc: string;
  promptTag: string;
  defaultBpm: number;
  clicks: MetronomeClick[];
}

export interface MusicalKeyItem {
  id: string;
  nameZh: string;
  nameEn: string;
  desc: string;
  promptTag: string;
  miniScore: MiniScore;
}

export interface SpaceAndSfxItem {
  id: string;
  kind: 'production' | 'ambience';
  nameZh: string;
  nameEn: string;
  desc: string;
  promptTag: string;
}

export interface SelectedInstrument {
  instrumentId: string;
  timbreId: string;
}

export type SectionEnergy = 'quiet' | 'medium' | 'building' | 'explosive';

export interface SongSection {
  uid: string;
  tag: string;
  labelZh: string;
  energy: SectionEnergy;
  /** Active instrument IDs enabled in the layer matrix for this section */
  instrumentIds: string[];
  /** Whether vocals are active in this section (when recipe is not instrumental) */
  vocalActive?: boolean;
  /** Optional custom note or vocal cue (e.g. whispered, a cappella, drop) */
  customCue?: string;
}

export interface RecipeState {
  genreIds: string[];
  moodIds: string[];
  instruments: SelectedInstrument[];
  isInstrumental: boolean;
  vocalIds: string[];
  bpm: number;
  grooveId: string | null;
  keyId: string | null;
  spaceIds: string[];
  customStructureEnabled: boolean;
  sections: SongSection[];
  outputFormat: 'suno' | 'lyria';
}
