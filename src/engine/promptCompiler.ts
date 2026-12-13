import { GENRES } from '../data/genres';
import { INSTRUMENT_MAP } from '../data/instruments';
import { MOODS } from '../data/moods';
import { AUTO_STRUCTURE_TEMPLATES, GROOVES, MUSICAL_KEYS, SPACE_AND_SFX } from '../data/rhythmAndSpace';
import { VOCALS } from '../data/vocals';
import { RecipeState, SectionEnergy, SelectedInstrument, SongSection } from '../types/music';

export interface CompiledPromptResult {
  sunoStyle: string;
  sunoStructure: string;
  lyriaPrompt: string;
  summaryZh: string;
  conflictNotice: string | null;
}

const ENERGY_CUES: Record<SectionEnergy, string> = {
  quiet: 'sparse intimate dynamics (25%)',
  medium: 'steady balanced groove (50%)',
  building: 'building crescendo tension (75%)',
  explosive: 'explosive full climax (100%)',
};

export function deriveInstrumentsForSection(
  energy: SectionEnergy,
  tag: string,
  recipeInstruments: SelectedInstrument[]
): string[] {
  if (recipeInstruments.length === 0) return [];
  const lower = tag.toLowerCase();

  const withRole = recipeInstruments
    .map((sel) => ({
      id: sel.instrumentId,
      role: INSTRUMENT_MAP.get(sel.instrumentId)?.role ?? 'harmony',
    }));

  if (energy === 'explosive') {
    return withRole.map((x) => x.id);
  }

  if (lower.includes('solo')) {
    const leads = withRole.filter((x) => x.role === 'lead').map((x) => x.id);
    const backing = withRole.filter((x) => x.role !== 'lead').map((x) => x.id);
    return leads.length > 0 ? [...leads.slice(0, 1), ...backing] : withRole.map((x) => x.id);
  }

  if (energy === 'quiet') {
    // Strip back to 1 delicate harmony or lead instrument (drop drums & heavy bass)
    const gentle =
      withRole.find((x) => x.role === 'harmony') ??
      withRole.find((x) => x.role === 'lead') ??
      withRole[0];
    return gentle ? [gentle.id] : [];
  }

  if (energy === 'medium') {
    // Verse / main groove: include harmony, bass, and lead, holding back heavy drums if rich arrangement
    const nonDrums = withRole.filter((x) => x.role !== 'drums').map((x) => x.id);
    if (nonDrums.length > 0 && withRole.length >= 3) {
      return nonDrums;
    }
    return withRole.slice(0, Math.max(1, Math.ceil(withRole.length * 0.7))).map((x) => x.id);
  }

  // 'building': include rhythm & harmony to build momentum
  const buildingSet = withRole.filter((x) => x.role !== 'lead' || withRole.length <= 2).map((x) => x.id);
  return buildingSet.length > 0 ? buildingSet : withRole.map((x) => x.id);
}

export function deriveVocalForSection(
  _energy: SectionEnergy,
  tag: string,
  isInstrumental: boolean
): boolean {
  if (isInstrumental) return false;
  const lower = tag.toLowerCase();
  if (
    lower.includes('intro') ||
    lower.includes('outro') ||
    lower.includes('solo') ||
    lower.includes('interlude')
  ) {
    return false;
  }
  return true;
}

export function generateAutoSectionsForRecipe(state: RecipeState): SongSection[] {
  const primaryGenre = GENRES.find((g) => g.id === state.genreIds[0]);
  const templateKey = primaryGenre?.autoStructure ?? (state.isInstrumental ? 'chill_loop' : 'pop_vocal');
  const template = AUTO_STRUCTURE_TEMPLATES[templateKey];

  return template.map((sec, index) => ({
    ...sec,
    uid: `auto-${templateKey}-${index}`,
    instrumentIds: deriveInstrumentsForSection(sec.energy, sec.tag, state.instruments),
    vocalActive: deriveVocalForSection(sec.energy, sec.tag, state.isInstrumental),
  }));
}

function detectMoodConflict(selectedMoodIds: string[]): string | null {
  const groups = new Set(
    selectedMoodIds
      .map((id) => MOODS.find((m) => m.id === id)?.conflictGroup)
      .filter(Boolean)
  );
  if (groups.has('bright_euphoric') && groups.has('dark_ominous')) {
    return '已同時選擇「明亮狂喜」與「暗黑陰森」反向氣氛，AI 可能會產生戲劇化反差轉折。';
  }
  if (groups.has('calm_peaceful') && groups.has('aggressive_intense')) {
    return '已同時選擇「靜謐平靜」與「狂暴攻擊性」氣氛，建議確認是否要營造暴風雨前的反差感。';
  }
  return null;
}

export function compileMusicPrompt(state: RecipeState): CompiledPromptResult {
  const genres = state.genreIds
    .map((id) => GENRES.find((g) => g.id === id))
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const moods = state.moodIds
    .map((id) => MOODS.find((m) => m.id === id))
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const resolvedInstruments = state.instruments
    .map((sel) => {
      const inst = INSTRUMENT_MAP.get(sel.instrumentId);
      if (!inst) return null;
      const timbre = inst.timbres.find((t) => t.id === sel.timbreId) ?? inst.timbres[0];
      return { inst, timbre };
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const vocals = state.vocalIds
    .map((id) => VOCALS.find((v) => v.id === id))
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const groove = GROOVES.find((g) => g.id === state.grooveId) ?? null;
  const musicalKey = MUSICAL_KEYS.find((k) => k.id === state.keyId) ?? null;
  const spaceItems = state.spaceIds
    .map((id) => SPACE_AND_SFX.find((s) => s.id === id))
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  // 1. Build Suno / Udio Global Style Box
  const styleParts: string[] = [];
  if (genres.length > 0) {
    styleParts.push(genres.map((g) => g.promptTag).join(', '));
  }
  if (moods.length > 0) {
    styleParts.push(moods.map((m) => m.promptTag).join(', '));
  }
  if (resolvedInstruments.length > 0) {
    styleParts.push(resolvedInstruments.map((r) => r.timbre.promptPhrase).join(', '));
  }
  if (state.isInstrumental) {
    styleParts.push('instrumental, no vocals');
  } else if (vocals.length > 0) {
    styleParts.push(vocals.map((v) => v.promptTag).join(', '));
  }
  if (groove) {
    styleParts.push(groove.promptTag);
  }
  if (musicalKey) {
    styleParts.push(musicalKey.promptTag);
  }
  styleParts.push(`${state.bpm} BPM`);
  if (spaceItems.length > 0) {
    styleParts.push(spaceItems.map((s) => s.promptTag).join(', '));
  }

  const sunoStyle = styleParts.join(', ');

  // 2. Build Structure Metatags from Skyline + Layer Matrix
  const activeSections = state.customStructureEnabled
    ? state.sections
    : generateAutoSectionsForRecipe(state);

  const hasGlobalDrums = resolvedInstruments.some((r) => r.inst.role === 'drums');
  const ambienceItem = spaceItems.find((s) => s.kind === 'ambience');

  const structureLines = activeSections.map((sec, idx) => {
    const cues: string[] = [ENERGY_CUES[sec.energy]];
    const vocalOn = !state.isInstrumental && (sec.vocalActive ?? deriveVocalForSection(sec.energy, sec.tag, false));

    if (resolvedInstruments.length > 0) {
      const activeResolved = sec.instrumentIds
        .map((id) => {
          const inRecipe = resolvedInstruments.find((r) => r.inst.id === id);
          if (inRecipe) return inRecipe;
          const raw = INSTRUMENT_MAP.get(id);
          return raw ? { inst: raw, timbre: raw.timbres[0] } : null;
        })
        .filter((x): x is NonNullable<typeof x> => Boolean(x));

      const activePhrases = activeResolved.map((r) => r.timbre.promptPhrase);
      const sectionHasDrums = activeResolved.some((r) => r.inst.role === 'drums');

      if (activePhrases.length === 0) {
        if (vocalOn) {
          cues.push('a cappella vocals only, instruments drop out');
        } else {
          cues.push('stripped-back atmospheric pause');
        }
      } else if (
        activePhrases.length >= resolvedInstruments.length &&
        resolvedInstruments.length >= 2
      ) {
        cues.push(`full arrangement (${activePhrases.join(', ')})`);
      } else {
        cues.push(`featuring ${activePhrases.join(' and ')} only`);
        if (hasGlobalDrums && !sectionHasDrums) {
          cues.push('no drums');
        }
      }
    }

    if (!state.isInstrumental) {
      if (!vocalOn && resolvedInstruments.length > 0) {
        cues.push('instrumental passage');
      } else if (vocalOn && sec.energy === 'explosive') {
        cues.push('soaring lead vocals');
      }
    }

    if (idx === 0 && ambienceItem) {
      cues.push(ambienceItem.promptTag);
    }

    if (sec.customCue && sec.customCue.trim()) {
      cues.push(sec.customCue.trim());
    }

    return `[${sec.tag} | ${cues.join(', ')}]`;
  });

  const sunoStructure = structureLines.join('\n');

  // 3. Build Google Lyria 3.5 Natural-Language Prompt with Dynamic Arc Description
  const genreSentence =
    genres.length > 0
      ? `A ${genres.map((g) => g.nameEn).join(' and ')} composition`
      : 'A musical composition';
  const keyAndTempo = `${musicalKey ? ` ${musicalKey.promptTag}` : ''} around ${state.bpm} BPM${
    groove ? ` with a ${groove.promptTag}` : ''
  }.`;

  const moodSentence =
    moods.length > 0
      ? ` The atmosphere is ${moods.map((m) => m.promptTag).join(', ')}.`
      : '';

  const leads = resolvedInstruments.filter((r) => r.inst.role === 'lead').map((r) => r.timbre.promptPhrase);
  const harmonies = resolvedInstruments.filter((r) => r.inst.role === 'harmony').map((r) => r.timbre.promptPhrase);
  const lowEnd = resolvedInstruments
    .filter((r) => r.inst.role === 'bass' || r.inst.role === 'drums')
    .map((r) => r.timbre.promptPhrase);

  const instChunks: string[] = [];
  if (leads.length > 0) instChunks.push(`lead melody on ${leads.join(' and ')}`);
  if (harmonies.length > 0) instChunks.push(`supported by ${harmonies.join(' and ')}`);
  if (lowEnd.length > 0) instChunks.push(`anchored by ${lowEnd.join(' and ')}`);

  const instSentence =
    instChunks.length > 0 ? ` Instrumentation features ${instChunks.join(', ')}.` : '';

  const vocalSentence = state.isInstrumental
    ? ' Instrumental only, no vocals.'
    : vocals.length > 0
    ? ` Vocals feature ${vocals.map((v) => v.promptTag).join(', ')}.`
    : '';

  const prodSentence =
    spaceItems.length > 0 ? ` Production includes ${spaceItems.map((s) => s.promptTag).join(', ')}.` : '';

  const arcFlow = activeSections
    .map((s) => {
      const pct = s.energy === 'quiet' ? '25%' : s.energy === 'medium' ? '50%' : s.energy === 'building' ? '75%' : '100%';
      return `[${s.tag} ${pct}]`;
    })
    .join(' -> ');

  const lyriaPrompt = `${genreSentence}${keyAndTempo}${moodSentence}${instSentence}${vocalSentence}${prodSentence} Dynamic arc & progression: ${arcFlow}.`;

  // 4. Human-readable Chinese Summary
  const zhSegments: string[] = [];
  if (genres.length > 0) zhSegments.push(`曲風：${genres.map((g) => g.nameZh).join('＋')}`);
  if (moods.length > 0) zhSegments.push(`氣氛：${moods.map((m) => m.nameZh).join('、')}`);
  if (resolvedInstruments.length > 0) {
    zhSegments.push(
      `配器：${resolvedInstruments
        .map((r) => `${r.inst.nameZh}（${r.timbre.labelZh.replace(/^[^\s]+\s/, '')}）`)
        .join('、')}`
    );
  }
  zhSegments.push(
    state.isInstrumental
      ? '純音樂'
      : vocals.length > 0
      ? `人聲：${vocals.map((v) => v.nameZh).join('・')}`
      : '含人聲'
  );
  zhSegments.push(`${state.bpm} BPM${state.customStructureEnabled ? '・自訂起伏矩陣' : '・自動起伏段落'}`);

  return {
    sunoStyle,
    sunoStructure,
    lyriaPrompt,
    summaryZh: zhSegments.join(' ｜ '),
    conflictNotice: detectMoodConflict(state.moodIds),
  };
}
