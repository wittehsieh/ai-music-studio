import { describe, expect, it } from 'vitest';
import { compileMusicPrompt } from './promptCompiler';
import { GENRES } from '../data/genres';
import { INSTRUMENTS, INSTRUMENT_FAMILIES } from '../data/instruments';
import { MOODS } from '../data/moods';
import { GROOVES, MUSICAL_KEYS } from '../data/rhythmAndSpace';
import { RecipeState } from '../types/music';

describe('Vocabulary data integrity', () => {
  it('provides 100+ distinct instruments across all 8 families with timbre stickers', () => {
    const ids = new Set(INSTRUMENTS.map((i) => i.id));
    expect(ids.size).toBe(INSTRUMENTS.length);
    expect(INSTRUMENTS.length).toBeGreaterThanOrEqual(100);

    for (const fam of INSTRUMENT_FAMILIES) {
      const famItems = INSTRUMENTS.filter((i) => i.family === fam);
      expect(famItems.length).toBeGreaterThan(0);
    }

    for (const inst of INSTRUMENTS) {
      expect(inst.timbres.length).toBeGreaterThan(0);
      expect(inst.gmProgram.length).toBeGreaterThan(0);
    }
  });

  it('provides expressive multi-layered mini-scores for every genre, mood, and musical key, plus metronome clicks for every groove', () => {
    for (const g of GENRES) {
      expect(g.miniScore.lead.length).toBeGreaterThanOrEqual(4);
      expect((g.miniScore.chords?.length ?? 0) + (g.miniScore.bass?.length ?? 0)).toBeGreaterThan(0);
    }
    for (const m of MOODS) {
      expect(m.miniScore.lead.length).toBeGreaterThanOrEqual(2);
      expect((m.miniScore.chords?.length ?? 0) + (m.miniScore.bass?.length ?? 0)).toBeGreaterThan(0);
    }
    for (const k of MUSICAL_KEYS) {
      expect(k.miniScore.lead.length).toBeGreaterThanOrEqual(3);
      expect(k.miniScore.chords?.length ?? 0).toBeGreaterThan(0);
    }
    for (const gr of GROOVES) {
      expect(gr.clicks.length).toBeGreaterThanOrEqual(4);
    }
  });
});

describe('compileMusicPrompt', () => {
  const baseState: RecipeState = {
    genreIds: ['city_pop'],
    moodIds: ['chill_laidback'],
    instruments: [
      { instrumentId: 'rhodes_piano', timbreId: 'warm_rhodes' },
      { instrumentId: 'slap_bass', timbreId: 'citypop_slap' },
      { instrumentId: 'gated_80s_drums', timbreId: 'retro_gated_snare' },
    ],
    isInstrumental: true,
    vocalIds: [],
    bpm: 108,
    grooveId: 'bossa_syncopated',
    keyId: 'jazz_9th_dorian',
    spaceIds: ['analog_tape', 'sfx_vinyl'],
    customStructureEnabled: false,
    sections: [],
    outputFormat: 'suno',
  };

  it('compiles global Suno style and auto-generates skyline + matrix structure when toggle is OFF', () => {
    const res = compileMusicPrompt(baseState);
    expect(res.sunoStyle).toContain('1980s Japanese City Pop');
    expect(res.sunoStyle).toContain('warm vintage Rhodes electric piano');
    expect(res.sunoStyle).toContain('108 BPM');
    // Quiet intro should drop drums automatically
    expect(res.sunoStructure).toContain('[Intro | sparse intimate dynamics (25%)');
    expect(res.sunoStructure).toContain('no drums');
    // Explosive chorus should bring in full arrangement
    expect(res.sunoStructure).toContain('[Chorus | explosive full climax (100%), full arrangement');
    expect(res.conflictNotice).toBeNull();
  });

  it('compiles custom skyline energy and layer matrix cells (including a cappella contrast) when toggle is ON', () => {
    const customState: RecipeState = {
      ...baseState,
      isInstrumental: false,
      vocalIds: ['female_soprano'],
      customStructureEnabled: true,
      sections: [
        {
          uid: 's1',
          tag: 'Intro',
          labelZh: '前奏',
          energy: 'quiet',
          instrumentIds: ['rhodes_piano'],
          vocalActive: false,
        },
        {
          uid: 's2',
          tag: 'Bridge',
          labelZh: '橋段',
          energy: 'explosive',
          instrumentIds: [],
          vocalActive: true,
          customCue: 'emotional spotlight',
        },
      ],
    };
    const res = compileMusicPrompt(customState);
    expect(res.sunoStructure).toContain(
      '[Intro | sparse intimate dynamics (25%), featuring warm vintage Rhodes electric piano only, no drums, instrumental passage'
    );
    expect(res.sunoStructure).toContain(
      '[Bridge | explosive full climax (100%), a cappella vocals only, instruments drop out, soaring lead vocals, emotional spotlight]'
    );
    expect(res.lyriaPrompt).toContain('[Intro 25%] -> [Bridge 100%]');
  });

  it('flags gentle conflict notice when extreme opposite moods are combined', () => {
    const conflicted: RecipeState = {
      ...baseState,
      moodIds: ['euphoric_anthemic', 'dark_ominous'],
    };
    const res = compileMusicPrompt(conflicted);
    expect(res.conflictNotice).toBeTruthy();
  });
});
