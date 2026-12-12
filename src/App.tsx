import { useEffect, useMemo, useState } from 'react';
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { ClipboardList, Layers, Music2, RotateCcw, Shuffle, Volume2, VolumeX } from 'lucide-react';
import { GENRES } from './data/genres';
import { INSTRUMENTS, INSTRUMENT_MAP } from './data/instruments';
import { MOODS } from './data/moods';
import { GROOVES } from './data/rhythmAndSpace';
import { previewCoordinator } from './audio/previewCoordinator';
import { playInstrumentPreview } from './audio/InstrumentPlayer';
import { playCleanMelodyPreview } from './audio/MelodySynthPlayer';
import { compileMusicPrompt, generateAutoSectionsForRecipe } from './engine/promptCompiler';
import { DragPayload, MaterialLibrary } from './components/MaterialLibrary';
import { RecipeCanvas } from './components/RecipeCanvas';
import { StructureTimeline } from './components/StructureTimeline';
import { PromptOutput } from './components/PromptOutput';
import { RecipeState, SectionEnergy } from './types/music';

const STORAGE_KEY = 'midnight_ai_music_studio_v1';

const DEFAULT_RECIPE: RecipeState = {
  genreIds: ['city_pop'],
  moodIds: ['chill_laidback'],
  instruments: [
    { instrumentId: 'rhodes_piano', timbreId: 'warm_rhodes' },
    { instrumentId: 'slap_bass', timbreId: 'citypop_slap' },
  ],
  isInstrumental: true,
  vocalIds: [],
  bpm: 108,
  grooveId: 'bossa_syncopated',
  keyId: 'jazz_9th_dorian',
  spaceIds: ['analog_tape'],
  customStructureEnabled: false,
  sections: [],
  outputFormat: 'suno',
};

function loadInitialState(): RecipeState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<RecipeState>;
      return { ...DEFAULT_RECIPE, ...parsed };
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_RECIPE;
}

export function App() {
  const [recipe, setRecipe] = useState<RecipeState>(loadInitialState);
  const [focusedInstId, setFocusedInstId] = useState<string | null>(
    () => recipe.instruments[0]?.instrumentId ?? null
  );
  const [muted, setMuted] = useState(false);
  const [activeDrag, setActiveDrag] = useState<DragPayload | null>(null);
  const [mobileTab, setMobileTab] = useState<'library' | 'recipe' | 'prompt'>('library');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(recipe));
    } catch {
      // ignore
    }
  }, [recipe]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    })
  );

  const compiled = useMemo(() => compileMusicPrompt(recipe), [recipe]);

  const selectedCount =
    recipe.genreIds.length +
    recipe.moodIds.length +
    recipe.instruments.length +
    (recipe.isInstrumental ? 0 : recipe.vocalIds.length) +
    (recipe.grooveId ? 1 : 0) +
    (recipe.keyId ? 1 : 0) +
    recipe.spaceIds.length;

  // Toggle / Add helpers
  const toggleGenre = (id: string, forceAdd = false) => {
    setRecipe((prev) => {
      const exists = prev.genreIds.includes(id);
      if (exists && !forceAdd) {
        return { ...prev, genreIds: prev.genreIds.filter((x) => x !== id) };
      }
      if (exists) return prev;
      const g = GENRES.find((x) => x.id === id);
      const nextGenres = [...prev.genreIds, id].slice(-2);
      return {
        ...prev,
        genreIds: nextGenres,
        bpm: prev.genreIds.length === 0 && g ? g.defaultBpm : prev.bpm,
      };
    });
  };

  const toggleMood = (id: string, forceAdd = false) => {
    setRecipe((prev) => {
      const exists = prev.moodIds.includes(id);
      if (exists && !forceAdd) {
        return { ...prev, moodIds: prev.moodIds.filter((x) => x !== id) };
      }
      if (exists) return prev;
      return { ...prev, moodIds: [...prev.moodIds, id].slice(-3) };
    });
  };

  const toggleInstrument = (id: string, forceAdd = false) => {
    const inst = INSTRUMENT_MAP.get(id);
    if (!inst) return;
    setRecipe((prev) => {
      const exists = prev.instruments.some((x) => x.instrumentId === id);
      if (exists && !forceAdd) {
        return {
          ...prev,
          instruments: prev.instruments.filter((x) => x.instrumentId !== id),
        };
      }
      if (exists) return prev;
      return {
        ...prev,
        instruments: [
          ...prev.instruments,
          { instrumentId: id, timbreId: inst.timbres[0].id },
        ],
      };
    });
    setFocusedInstId(id);
  };

  const toggleVocal = (id: string, forceAdd = false) => {
    setRecipe((prev) => {
      const exists = !prev.isInstrumental && prev.vocalIds.includes(id);
      if (exists && !forceAdd) {
        return { ...prev, vocalIds: prev.vocalIds.filter((x) => x !== id) };
      }
      const nextVocals = prev.vocalIds.includes(id) ? prev.vocalIds : [...prev.vocalIds, id];
      return { ...prev, isInstrumental: false, vocalIds: nextVocals };
    });
  };

  const selectGroove = (id: string, forceAdd = false) => {
    setRecipe((prev) => {
      if (prev.grooveId === id && !forceAdd) {
        return { ...prev, grooveId: null };
      }
      return { ...prev, grooveId: id };
    });
  };

  const selectKey = (id: string, forceAdd = false) => {
    setRecipe((prev) => {
      if (prev.keyId === id && !forceAdd) {
        return { ...prev, keyId: null };
      }
      return { ...prev, keyId: id };
    });
  };

  const toggleSpace = (id: string, forceAdd = false) => {
    setRecipe((prev) => {
      const exists = prev.spaceIds.includes(id);
      if (exists && !forceAdd) {
        return { ...prev, spaceIds: prev.spaceIds.filter((x) => x !== id) };
      }
      if (exists) return prev;
      return { ...prev, spaceIds: [...prev.spaceIds, id] };
    });
  };

  const handleDragStart = (event: DragStartEvent) => {
    const payload = event.active.data.current as DragPayload | undefined;
    if (payload) setActiveDrag(payload);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveDrag(null);
    const payload = event.active.data.current as DragPayload | undefined;
    const overId = event.over?.id ? String(event.over.id) : null;
    if (!payload || !overId) return;

    // Dropped onto a specific section in StructureTimeline
    if (overId.startsWith('section-drop-') && payload.kind === 'instrument') {
      const sectionUid = overId.replace('section-drop-', '');
      toggleInstrument(payload.id, true);
      const inst = INSTRUMENT_MAP.get(payload.id);
      if (inst) void playInstrumentPreview(inst);
      setRecipe((prev) => ({
        ...prev,
        sections: prev.sections.map((s) =>
          s.uid === sectionUid && !s.instrumentIds.includes(payload.id)
            ? { ...s, instrumentIds: [...s.instrumentIds, payload.id] }
            : s
        ),
      }));
      return;
    }

    if (overId === 'recipe-canvas' || overId.startsWith('section-drop-')) {
      if (payload.kind === 'genre') {
        toggleGenre(payload.id, true);
        const g = GENRES.find((x) => x.id === payload.id);
        if (g) playCleanMelodyPreview(g.melodyPhrase);
      } else if (payload.kind === 'mood') {
        toggleMood(payload.id, true);
        const m = MOODS.find((x) => x.id === payload.id);
        if (m) playCleanMelodyPreview(m.melodyPhrase);
      } else if (payload.kind === 'instrument') {
        toggleInstrument(payload.id, true);
        const inst = INSTRUMENT_MAP.get(payload.id);
        if (inst) void playInstrumentPreview(inst);
      } else if (payload.kind === 'vocal') {
        toggleVocal(payload.id, true);
      } else if (payload.kind === 'groove') {
        selectGroove(payload.id, true);
      } else if (payload.kind === 'key') {
        selectKey(payload.id, true);
      } else if (payload.kind === 'space') {
        toggleSpace(payload.id, true);
      }
    }
  };

  const handleRandomInspire = () => {
    const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
    const g = pick(GENRES);
    const m = pick(MOODS);
    const leads = INSTRUMENTS.filter((i) => i.role === 'lead');
    const harmonies = INSTRUMENTS.filter((i) => i.role === 'harmony');
    const basses = INSTRUMENTS.filter((i) => i.role === 'bass');
    const lead = pick(leads);
    const harmony = pick(harmonies);
    const bass = pick(basses);
    const groove = pick(GROOVES);

    const next: RecipeState = {
      ...recipe,
      genreIds: [g.id],
      moodIds: [m.id],
      instruments: [
        { instrumentId: lead.id, timbreId: pick(lead.timbres).id },
        { instrumentId: harmony.id, timbreId: pick(harmony.timbres).id },
        { instrumentId: bass.id, timbreId: pick(bass.timbres).id },
      ],
      bpm: g.defaultBpm,
      grooveId: groove.id,
    };
    if (next.customStructureEnabled) {
      next.sections = generateAutoSectionsForRecipe(next);
    }
    setRecipe(next);
    setFocusedInstId(lead.id);
    playCleanMelodyPreview(g.melodyPhrase);
  };

  const handleClearAll = () => {
    setRecipe({
      genreIds: [],
      moodIds: [],
      instruments: [],
      isInstrumental: true,
      vocalIds: [],
      bpm: 96,
      grooveId: null,
      keyId: null,
      spaceIds: [],
      customStructureEnabled: false,
      sections: [],
      outputFormat: recipe.outputFormat,
    });
    setFocusedInstId(null);
  };

  const handleToggleStructure = (enabled: boolean) => {
    setRecipe((prev) => ({
      ...prev,
      customStructureEnabled: enabled,
      sections:
        enabled && prev.sections.length === 0
          ? generateAutoSectionsForRecipe(prev)
          : prev.sections,
    }));
  };

  return (
    <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <div className="min-h-dvh flex flex-col bg-[#0b0f17] text-slate-100">
        {/* Minimal Midnight Studio Header */}
        <header className="sticky top-0 z-30 border-b border-[#1e293b] bg-[#0b0f17]/90 backdrop-blur-md px-4 py-2.5">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-xl bg-[#162032] border border-[#28364f] flex items-center justify-center text-sky-400">
                <Music2 className="h-4 w-4" />
              </div>
              <div>
                <h1 className="text-sm sm:text-base font-semibold tracking-tight text-white">
                  MIDNIGHT STUDIO
                </h1>
                <div className="hidden md:flex items-center gap-3 text-[11px] text-slate-400">
                  <span className="flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                    樂器＝真實音源
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />
                    曲風氣氛＝電子音旋律
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-rose-400" />
                    節奏＝節拍器單音
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const next = !muted;
                  setMuted(next);
                  previewCoordinator.setMuted(next);
                }}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs transition cursor-pointer ${
                  muted
                    ? 'border-[#1e293b] bg-[#111827] text-slate-500'
                    : 'border-[#25344d] bg-[#151e2e] text-slate-200 hover:border-sky-500/50'
                }`}
                title="試聽聲音開關"
              >
                {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5 text-sky-400" />}
                <span className="hidden sm:inline">{muted ? '已靜音' : '試聽開啟'}</span>
              </button>

              <button
                type="button"
                onClick={handleRandomInspire}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-[#25344d] bg-[#151e2e] text-xs text-slate-200 hover:border-amber-400/50 transition cursor-pointer"
              >
                <Shuffle className="h-3.5 w-3.5 text-amber-400" />
                <span>隨機靈感</span>
              </button>

              <button
                type="button"
                onClick={handleClearAll}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-[#1e293b] bg-[#111827] text-xs text-slate-400 hover:text-rose-300 transition cursor-pointer"
                title="清空畫布"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">清空</span>
              </button>
            </div>
          </div>
        </header>

        {/* Main Workspace: Clean 2-Column on Desktop, Tabbed View on Mobile */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-4 py-3 pb-20 lg:pb-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:h-[calc(100dvh-76px)]">
            {/* Left Column: Material Drawer */}
            <section
              className={`lg:col-span-5 lg:h-full overflow-hidden ${
                mobileTab === 'library' ? 'block h-[calc(100dvh-142px)]' : 'hidden lg:block'
              }`}
            >
              <MaterialLibrary
                recipe={recipe}
                onToggleGenre={(id) => toggleGenre(id)}
                onToggleMood={(id) => toggleMood(id)}
                onToggleInstrument={(id) => toggleInstrument(id)}
                onToggleVocal={(id) => toggleVocal(id)}
                onSelectGroove={(id) => selectGroove(id)}
                onSelectKey={(id) => selectKey(id)}
                onToggleSpace={(id) => toggleSpace(id)}
              />
            </section>

            {/* Right Column: Recipe Canvas + Optional Timeline Toggle + Live Prompt */}
            <section
              className={`lg:col-span-7 lg:h-full lg:overflow-y-auto space-y-3.5 pr-0 lg:pr-1 ${
                mobileTab !== 'library' ? 'block' : 'hidden lg:block'
              }`}
            >
              <div className={mobileTab === 'prompt' ? 'hidden lg:block space-y-3.5' : 'space-y-3.5'}>
                <RecipeCanvas
                  recipe={recipe}
                  focusedInstId={focusedInstId}
                  conflictNotice={compiled.conflictNotice}
                  onFocusInstrument={setFocusedInstId}
                  onRemoveGenre={(id) => toggleGenre(id)}
                  onRemoveMood={(id) => toggleMood(id)}
                  onRemoveInstrument={(id) => toggleInstrument(id)}
                  onChangeTimbre={(instId, timbreId) =>
                    setRecipe((prev) => ({
                      ...prev,
                      instruments: prev.instruments.map((x) =>
                        x.instrumentId === instId ? { ...x, timbreId } : x
                      ),
                    }))
                  }
                  onSetInstrumental={(isInst) =>
                    setRecipe((prev) => ({ ...prev, isInstrumental: isInst }))
                  }
                  onRemoveVocal={(id) => toggleVocal(id)}
                  onChangeBpm={(bpm) => setRecipe((prev) => ({ ...prev, bpm }))}
                  onClearGroove={() => setRecipe((prev) => ({ ...prev, grooveId: null }))}
                  onClearKey={() => setRecipe((prev) => ({ ...prev, keyId: null }))}
                  onRemoveSpace={(id) => toggleSpace(id)}
                />

                <StructureTimeline
                  enabled={recipe.customStructureEnabled}
                  sections={recipe.sections}
                  activeInstruments={recipe.instruments}
                  onToggleEnabled={handleToggleStructure}
                  onResetToAuto={() =>
                    setRecipe((prev) => ({
                      ...prev,
                      sections: generateAutoSectionsForRecipe(prev),
                    }))
                  }
                  onAddSection={(tag, labelZh) =>
                    setRecipe((prev) => ({
                      ...prev,
                      sections: [
                        ...prev.sections,
                        {
                          uid: `sec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                          tag,
                          labelZh,
                          energy: 'medium',
                          instrumentIds: [],
                        },
                      ],
                    }))
                  }
                  onChangeEnergy={(uid, energy: SectionEnergy) =>
                    setRecipe((prev) => ({
                      ...prev,
                      sections: prev.sections.map((s) => (s.uid === uid ? { ...s, energy } : s)),
                    }))
                  }
                  onAddInstToSection={(uid, instId) =>
                    setRecipe((prev) => ({
                      ...prev,
                      sections: prev.sections.map((s) =>
                        s.uid === uid && !s.instrumentIds.includes(instId)
                          ? { ...s, instrumentIds: [...s.instrumentIds, instId] }
                          : s
                      ),
                    }))
                  }
                  onRemoveInstFromSection={(uid, instId) =>
                    setRecipe((prev) => ({
                      ...prev,
                      sections: prev.sections.map((s) =>
                        s.uid === uid
                          ? { ...s, instrumentIds: s.instrumentIds.filter((i) => i !== instId) }
                          : s
                      ),
                    }))
                  }
                  onChangeCustomCue={(uid, cue) =>
                    setRecipe((prev) => ({
                      ...prev,
                      sections: prev.sections.map((s) =>
                        s.uid === uid ? { ...s, customCue: cue } : s
                      ),
                    }))
                  }
                  onMoveSection={(index, dir) =>
                    setRecipe((prev) => {
                      const target = index + dir;
                      if (target < 0 || target >= prev.sections.length) return prev;
                      const copy = [...prev.sections];
                      const [moved] = copy.splice(index, 1);
                      copy.splice(target, 0, moved);
                      return { ...prev, sections: copy };
                    })
                  }
                  onDeleteSection={(uid) =>
                    setRecipe((prev) => ({
                      ...prev,
                      sections: prev.sections.filter((s) => s.uid !== uid),
                    }))
                  }
                />
              </div>

              <div className={mobileTab === 'recipe' ? 'hidden lg:block' : 'block'}>
                <PromptOutput
                  format={recipe.outputFormat}
                  compiled={compiled}
                  onChangeFormat={(fmt) => setRecipe((prev) => ({ ...prev, outputFormat: fmt }))}
                />
              </div>
            </section>
          </div>
        </main>

        {/* Mobile Bottom Tab Navigation (< lg) */}
        <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[#1e293b] bg-[#0f1624]/95 backdrop-blur-md grid grid-cols-3 py-1.5 px-2">
          <button
            type="button"
            onClick={() => setMobileTab('library')}
            className={`flex flex-col items-center justify-center py-1 rounded-xl text-xs transition cursor-pointer ${
              mobileTab === 'library' ? 'text-sky-400 font-semibold' : 'text-slate-400'
            }`}
          >
            <Music2 className="h-4 w-4 mb-0.5" />
            <span>挑素材</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileTab('recipe')}
            className={`flex flex-col items-center justify-center py-1 rounded-xl text-xs transition cursor-pointer ${
              mobileTab === 'recipe' ? 'text-amber-300 font-semibold' : 'text-slate-400'
            }`}
          >
            <Layers className="h-4 w-4 mb-0.5" />
            <span>我的配方 ({selectedCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileTab('prompt')}
            className={`flex flex-col items-center justify-center py-1 rounded-xl text-xs transition cursor-pointer ${
              mobileTab === 'prompt' ? 'text-emerald-300 font-semibold' : 'text-slate-400'
            }`}
          >
            <ClipboardList className="h-4 w-4 mb-0.5" />
            <span>複製 Prompt</span>
          </button>
        </nav>

        {/* Floating Drag Overlay */}
        <DragOverlay>
          {activeDrag ? (
            <div className="px-3 py-1.5 rounded-xl bg-[#162032] border border-sky-400 text-xs font-medium text-white shadow-xl">
              {activeDrag.label}
            </div>
          ) : null}
        </DragOverlay>
      </div>
    </DndContext>
  );
}

export default App;
