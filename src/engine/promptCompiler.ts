import { GENRES } from '../data/genres';
import { INSTRUMENT_MAP } from '../data/instruments';
import { MOODS } from '../data/moods';
import { AUTO_STRUCTURE_TEMPLATES, GROOVES, MUSICAL_KEYS, SPACE_AND_SFX } from '../data/rhythmAndSpace';
import { VOCALS } from '../data/vocals';
import { RecipeState, SectionEnergy, SongSection } from '../types/music';

export interface CompiledPromptResult {
  sunoStyle: string;
  sunoStructure: string;
  lyriaPrompt: string;
  summaryZh: string;
  conflictNotice: string | null;
}

const ENERGY_CUES: Record<SectionEnergy, string> = {
  quiet: 'sparse intimate arrangement, low dynamics',
  medium: 'steady balanced groove',
  building: 'rising tension, gradual crescendo',
  explosive: 'full arrangement climax, soaring high energy',
};

export function generateAutoSectionsForRecipe(state: RecipeState): SongSection[] {
  const primaryGenre = GENRES.find((g) => g.id === state.genreIds[0]);
  const templateKey = primaryGenre?.autoStructure ?? (state.isInstrumental ? 'chill_loop' : 'pop_vocal');
  const template = AUTO_STRUCTURE_TEMPLATES[templateKey];

  return template.map((sec, index) => ({
    ...sec,
    uid: `auto-${templateKey}-${index}`,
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

  // 2. Build Structure Metatags (Custom Timeline if toggled ON, Auto-inferred if toggled OFF)
  const activeSections = state.customStructureEnabled
    ? state.sections
    : generateAutoSectionsForRecipe(state);

  const leadInst = resolvedInstruments.find((r) => r.inst.role === 'lead') ?? resolvedInstruments[0];
  const harmonyInst = resolvedInstruments.find((r) => r.inst.role === 'harmony');
  const rhythmInst = resolvedInstruments.find((r) => r.inst.role === 'drums' || r.inst.role === 'bass');
  const ambienceItem = spaceItems.find((s) => s.kind === 'ambience');

  const structureLines = activeSections.map((sec) => {
    const cues: string[] = [ENERGY_CUES[sec.energy]];

    if (sec.instrumentIds.length > 0) {
      const localNames = sec.instrumentIds
        .map((id) => {
          const matched = resolvedInstruments.find((r) => r.inst.id === id);
          if (matched) return matched.timbre.promptPhrase;
          const raw = INSTRUMENT_MAP.get(id);
          return raw ? raw.timbres[0].promptPhrase : null;
        })
        .filter(Boolean);
      if (localNames.length > 0) {
        cues.push(`featuring ${localNames.join(' and ')}`);
      }
    } else if (!state.customStructureEnabled) {
      // Smart auto-distribution when toggle is OFF
      const lowerTag = sec.tag.toLowerCase();
      if (lowerTag.includes('intro')) {
        if (harmonyInst) cues.push(harmonyInst.timbre.promptPhrase);
        else if (leadInst) cues.push(leadInst.timbre.promptPhrase);
        if (ambienceItem) cues.push(ambienceItem.promptTag);
      } else if (lowerTag.includes('solo') && leadInst) {
        cues.push(`expressive ${leadInst.timbre.promptPhrase} solo`);
      } else if ((lowerTag.includes('chorus') || lowerTag.includes('drop') || lowerTag.includes('climax')) && rhythmInst) {
        cues.push(`driven by ${rhythmInst.timbre.promptPhrase}`);
      }
    }

    if (sec.customCue && sec.customCue.trim()) {
      cues.push(sec.customCue.trim());
    }

    return `[${sec.tag} | ${cues.join(', ')}]`;
  });

  const sunoStructure = structureLines.join('\n');

  // 3. Build Google Lyria 3.5 Natural-Language Prompt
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

  const progressionArrow = activeSections.map((s) => `[${s.tag}]`).join(' -> ');
  const lyriaPrompt = `${genreSentence}${keyAndTempo}${moodSentence}${instSentence}${vocalSentence}${prodSentence} Song progression: ${progressionArrow}.`;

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
  zhSegments.push(`${state.bpm} BPM${state.customStructureEnabled ? '・自訂段落' : '・自動段落'}`);

  return {
    sunoStyle,
    sunoStructure,
    lyriaPrompt,
    summaryZh: zhSegments.join(' ｜ '),
    conflictNotice: detectMoodConflict(state.moodIds),
  };
}
