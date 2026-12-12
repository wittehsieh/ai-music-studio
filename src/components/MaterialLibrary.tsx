import React, { useMemo, useState } from 'react';
import { useDraggable } from '@dnd-kit/core';
import { Check, ChevronDown, ChevronRight, Plus, Search, Volume2, X } from 'lucide-react';
import { GENRES, GENRE_GROUPS } from '../data/genres';
import { INSTRUMENTS, INSTRUMENT_FAMILIES } from '../data/instruments';
import { MOODS, MOOD_GROUPS } from '../data/moods';
import { GROOVES, MUSICAL_KEYS, SPACE_AND_SFX } from '../data/rhythmAndSpace';
import { VOCALS, VOCAL_CATEGORIES } from '../data/vocals';
import { playInstrumentPreview } from '../audio/InstrumentPlayer';
import { playCleanMelodyPreview } from '../audio/MelodySynthPlayer';
import { playMetronomePattern } from '../audio/MetronomePlayer';
import { RecipeState } from '../types/music';

export type DragPayload =
  | { kind: 'genre'; id: string; label: string }
  | { kind: 'mood'; id: string; label: string }
  | { kind: 'instrument'; id: string; label: string }
  | { kind: 'vocal'; id: string; label: string }
  | { kind: 'groove'; id: string; label: string }
  | { kind: 'key'; id: string; label: string }
  | { kind: 'space'; id: string; label: string };

type TabKey = 'instruments' | 'genres' | 'moods' | 'vocals' | 'rhythm';

interface DraggableCardProps {
  dragId: string;
  payload: DragPayload;
  dotColor: 'amber' | 'sky' | 'rose' | 'slate';
  titleZh: string;
  subtitleEn: string;
  desc: string;
  selected: boolean;
  recommended?: boolean;
  onPreview: () => void;
  onToggleSelect: () => void;
}

function DraggableBlockCard({
  dragId,
  payload,
  dotColor,
  titleZh,
  subtitleEn,
  desc,
  selected,
  recommended,
  onPreview,
  onToggleSelect,
}: DraggableCardProps) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: dragId,
    data: payload,
  });

  const dotClass =
    dotColor === 'amber'
      ? 'bg-amber-400'
      : dotColor === 'sky'
      ? 'bg-sky-400'
      : dotColor === 'rose'
      ? 'bg-rose-400'
      : 'bg-slate-400';

  const activeBorder =
    dotColor === 'amber'
      ? 'border-amber-500/60 bg-[#172133]'
      : dotColor === 'sky'
      ? 'border-sky-500/60 bg-[#152235]'
      : dotColor === 'rose'
      ? 'border-rose-500/60 bg-[#1c1a2c]'
      : 'border-emerald-500/50 bg-[#142429]';

  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      onClick={() => onPreview()}
      className={`group relative rounded-xl border p-2.5 transition select-none cursor-pointer touch-manipulation ${
        isDragging ? 'opacity-40' : ''
      } ${
        selected
          ? activeBorder
          : 'border-[#1e293b] bg-[#131b29] hover:border-[#334155] hover:bg-[#162032]'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className={`inline-block h-2 w-2 rounded-full shrink-0 ${dotClass}`} />
            <span className="text-sm font-medium text-slate-100 truncate">{titleZh}</span>
            {recommended && !selected && (
              <span className="px-1.5 py-0.2 rounded text-[11px] bg-amber-500/15 text-amber-300 shrink-0">
                推薦
              </span>
            )}
          </div>
          <div className="text-xs text-slate-400 truncate mt-0.5 pl-3.5">{desc}</div>
          <div className="text-[11px] font-mono text-slate-500 truncate mt-0.5 pl-3.5 flex items-center gap-1">
            <Volume2 className="h-3 w-3 opacity-60 shrink-0" />
            <span className="truncate">{subtitleEn}</span>
          </div>
        </div>

        <button
          type="button"
          aria-label={selected ? `移除 ${titleZh}` : `加入 ${titleZh}`}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            onToggleSelect();
          }}
          className={`h-7 w-7 rounded-lg flex items-center justify-center shrink-0 transition cursor-pointer ${
            selected
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30'
              : 'bg-[#0b0f17] text-slate-300 border border-[#1e293b] hover:border-slate-500 hover:text-white'
          }`}
        >
          {selected ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
        </button>
      </div>
    </div>
  );
}

interface MaterialLibraryProps {
  recipe: RecipeState;
  onToggleGenre: (id: string) => void;
  onToggleMood: (id: string) => void;
  onToggleInstrument: (id: string) => void;
  onToggleVocal: (id: string) => void;
  onSelectGroove: (id: string) => void;
  onSelectKey: (id: string) => void;
  onToggleSpace: (id: string) => void;
}

export const MaterialLibrary: React.FC<MaterialLibraryProps> = ({
  recipe,
  onToggleGenre,
  onToggleMood,
  onToggleInstrument,
  onToggleVocal,
  onSelectGroove,
  onSelectKey,
  onToggleSpace,
}) => {
  const [activeTab, setActiveTab] = useState<TabKey>('instruments');
  const [search, setSearch] = useState('');
  const [openFamilies, setOpenFamilies] = useState<Record<string, boolean>>({
    [INSTRUMENT_FAMILIES[0]]: true,
    [INSTRUMENT_FAMILIES[4]]: true,
  });

  const recommendedSet = useMemo(() => {
    const ids = new Set<string>();
    for (const gid of recipe.genreIds) {
      const g = GENRES.find((x) => x.id === gid);
      g?.recommendedInstIds.forEach((i) => ids.add(i));
    }
    return ids;
  }, [recipe.genreIds]);

  const selectedInstSet = useMemo(
    () => new Set(recipe.instruments.map((x) => x.instrumentId)),
    [recipe.instruments]
  );

  const query = search.trim().toLowerCase();

  const searchResults = useMemo(() => {
    if (!query) return null;
    const matchText = (...fields: Array<string | string[]>) =>
      fields.some((f) =>
        Array.isArray(f)
          ? f.some((k) => k.toLowerCase().includes(query))
          : f.toLowerCase().includes(query)
      );

    return {
      instruments: INSTRUMENTS.filter((i) =>
        matchText(
          i.nameZh,
          i.nameEn,
          i.desc,
          i.family,
          i.keywords,
          i.timbres.map((t) => `${t.labelZh} ${t.promptPhrase}`)
        )
      ),
      genres: GENRES.filter((g) => matchText(g.nameZh, g.nameEn, g.desc, g.keywords)),
      moods: MOODS.filter((m) => matchText(m.nameZh, m.nameEn, m.desc, m.keywords)),
      vocals: VOCALS.filter((v) => matchText(v.nameZh, v.nameEn, v.desc)),
      grooves: GROOVES.filter((g) => matchText(g.nameZh, g.nameEn, g.desc)),
      spaces: SPACE_AND_SFX.filter((s) => matchText(s.nameZh, s.nameEn, s.desc)),
    };
  }, [query]);

  const toggleFamily = (fam: string) => {
    setOpenFamilies((prev) => ({ ...prev, [fam]: !prev[fam] }));
  };

  const tabs: Array<{ key: TabKey; label: string; dot?: string }> = [
    { key: 'instruments', label: '樂器', dot: 'bg-amber-400' },
    { key: 'genres', label: '曲風', dot: 'bg-sky-400' },
    { key: 'moods', label: '氣氛', dot: 'bg-sky-400' },
    { key: 'vocals', label: '人聲' },
    { key: 'rhythm', label: '節奏・空間', dot: 'bg-rose-400' },
  ];

  return (
    <div className="flex flex-col h-full bg-[#111827] rounded-2xl border border-[#1e293b] overflow-hidden">
      {/* Search Header */}
      <div className="p-3 border-b border-[#1e293b] space-y-2.5 bg-[#0f1624]">
        <div className="relative">
          <Search className="h-4 w-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜尋樂器、曲風或白話感覺（如：催淚、武俠、微醺）"
            className="w-full rounded-xl bg-[#0b0f17] border border-[#1e293b] pl-9 pr-8 py-2 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-500/60"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {!query && (
          <div className="flex gap-1 overflow-x-auto pb-0.5 no-scrollbar">
            {tabs.map((t) => {
              const active = activeTab === t.key;
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setActiveTab(t.key)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap flex items-center gap-1.5 transition cursor-pointer ${
                    active
                      ? 'bg-[#1e293b] text-white border border-slate-600/60'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-[#151e2e]'
                  }`}
                >
                  {t.dot && <span className={`h-1.5 w-1.5 rounded-full ${t.dot}`} />}
                  {t.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Scrollable Content List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {searchResults ? (
          <div className="space-y-4">
            {searchResults.instruments.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-xs font-medium text-amber-300">● 樂器與音色（{searchResults.instruments.length}）</div>
                <div className="grid grid-cols-1 gap-1.5">
                  {searchResults.instruments.map((inst) => (
                    <DraggableBlockCard
                      key={inst.id}
                      dragId={`inst-${inst.id}`}
                      payload={{ kind: 'instrument', id: inst.id, label: inst.nameZh }}
                      dotColor="amber"
                      titleZh={inst.nameZh}
                      subtitleEn={`${inst.nameEn} · 真實樂器音`}
                      desc={inst.desc}
                      selected={selectedInstSet.has(inst.id)}
                      recommended={recommendedSet.has(inst.id)}
                      onPreview={() => void playInstrumentPreview(inst)}
                      onToggleSelect={() => onToggleInstrument(inst.id)}
                    />
                  ))}
                </div>
              </div>
            )}

            {searchResults.genres.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-xs font-medium text-sky-300">● 曲風旋律（{searchResults.genres.length}）</div>
                <div className="grid grid-cols-1 gap-1.5">
                  {searchResults.genres.map((g) => (
                    <DraggableBlockCard
                      key={g.id}
                      dragId={`genre-${g.id}`}
                      payload={{ kind: 'genre', id: g.id, label: g.nameZh }}
                      dotColor="sky"
                      titleZh={g.nameZh}
                      subtitleEn={`${g.nameEn} · 電子音聽旋律`}
                      desc={g.desc}
                      selected={recipe.genreIds.includes(g.id)}
                      onPreview={() => playCleanMelodyPreview(g.melodyPhrase)}
                      onToggleSelect={() => onToggleGenre(g.id)}
                    />
                  ))}
                </div>
              </div>
            )}

            {searchResults.moods.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-xs font-medium text-sky-300">● 氣氛色彩（{searchResults.moods.length}）</div>
                <div className="grid grid-cols-1 gap-1.5">
                  {searchResults.moods.map((m) => (
                    <DraggableBlockCard
                      key={m.id}
                      dragId={`mood-${m.id}`}
                      payload={{ kind: 'mood', id: m.id, label: m.nameZh }}
                      dotColor="sky"
                      titleZh={m.nameZh}
                      subtitleEn={`${m.nameEn} · 電子音聽氣氛`}
                      desc={m.desc}
                      selected={recipe.moodIds.includes(m.id)}
                      onPreview={() => playCleanMelodyPreview(m.melodyPhrase)}
                      onToggleSelect={() => onToggleMood(m.id)}
                    />
                  ))}
                </div>
              </div>
            )}

            {searchResults.grooves.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-xs font-medium text-rose-300">● 節奏律動（{searchResults.grooves.length}）</div>
                <div className="grid grid-cols-1 gap-1.5">
                  {searchResults.grooves.map((gr) => (
                    <DraggableBlockCard
                      key={gr.id}
                      dragId={`groove-${gr.id}`}
                      payload={{ kind: 'groove', id: gr.id, label: gr.nameZh }}
                      dotColor="rose"
                      titleZh={gr.nameZh}
                      subtitleEn={`${gr.nameEn} · 節拍器單音`}
                      desc={gr.desc}
                      selected={recipe.grooveId === gr.id}
                      onPreview={() => playMetronomePattern(gr.clicks, recipe.bpm)}
                      onToggleSelect={() => onSelectGroove(gr.id)}
                    />
                  ))}
                </div>
              </div>
            )}

            {searchResults.instruments.length === 0 &&
              searchResults.genres.length === 0 &&
              searchResults.moods.length === 0 &&
              searchResults.grooves.length === 0 && (
                <div className="text-center py-10 text-xs text-slate-500">
                  找不到符合「{search}」的項目，試試搜「古風」、「爵士」、「微醺」或「大提琴」
                </div>
              )}
          </div>
        ) : (
          <>
            {/* TAB 1: 8 Instrument Families Accordion */}
            {activeTab === 'instruments' && (
              <div className="space-y-2">
                <div className="text-xs text-slate-400 px-0.5">
                  點擊卡片試聽<span className="text-amber-300">真實樂器音</span>，點「＋」或拖拉至右側後可換音色貼紙
                </div>
                {INSTRUMENT_FAMILIES.map((family) => {
                  const items = INSTRUMENTS.filter((i) => i.family === family);
                  const isOpen = Boolean(openFamilies[family]);
                  const activeCount = items.filter((i) => selectedInstSet.has(i.id)).length;

                  return (
                    <div key={family} className="rounded-xl border border-[#1e293b] bg-[#0e1422] overflow-hidden">
                      <button
                        type="button"
                        onClick={() => toggleFamily(family)}
                        className="w-full px-3 py-2.5 flex items-center justify-between text-left hover:bg-[#151e2e] transition cursor-pointer"
                      >
                        <div className="flex items-center gap-2">
                          {isOpen ? (
                            <ChevronDown className="h-4 w-4 text-slate-400" />
                          ) : (
                            <ChevronRight className="h-4 w-4 text-slate-400" />
                          )}
                          <span className="text-xs sm:text-sm font-medium text-slate-200">{family}</span>
                          <span className="text-xs text-slate-500">({items.length})</span>
                        </div>
                        {activeCount > 0 && (
                          <span className="px-2 py-0.5 rounded-full text-[11px] bg-amber-500/20 text-amber-300 font-medium">
                            已選 {activeCount}
                          </span>
                        )}
                      </button>

                      {isOpen && (
                        <div className="p-2 pt-0.5 grid grid-cols-1 gap-1.5 border-t border-[#1e293b]/60">
                          {items.map((inst) => (
                            <DraggableBlockCard
                              key={inst.id}
                              dragId={`inst-${inst.id}`}
                              payload={{ kind: 'instrument', id: inst.id, label: inst.nameZh }}
                              dotColor="amber"
                              titleZh={inst.nameZh}
                              subtitleEn={`${inst.nameEn} · ${inst.timbres.length} 種音色貼紙`}
                              desc={inst.desc}
                              selected={selectedInstSet.has(inst.id)}
                              recommended={recommendedSet.has(inst.id)}
                              onPreview={() => void playInstrumentPreview(inst)}
                              onToggleSelect={() => onToggleInstrument(inst.id)}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* TAB 2: Genres */}
            {activeTab === 'genres' && (
              <div className="space-y-4">
                <div className="text-xs text-slate-400 px-0.5">
                  點擊卡片以<span className="text-sky-300">乾淨電子音</span>演示該曲風代表性旋律線條（建議選 1～2 個）
                </div>
                {GENRE_GROUPS.map((grp) => (
                  <div key={grp} className="space-y-1.5">
                    <div className="text-xs font-semibold text-slate-400 px-1">{grp}</div>
                    <div className="grid grid-cols-1 gap-1.5">
                      {GENRES.filter((g) => g.group === grp).map((g) => (
                        <DraggableBlockCard
                          key={g.id}
                          dragId={`genre-${g.id}`}
                          payload={{ kind: 'genre', id: g.id, label: g.nameZh }}
                          dotColor="sky"
                          titleZh={g.nameZh}
                          subtitleEn={`${g.nameEn} · 預設 ${g.defaultBpm} BPM`}
                          desc={g.desc}
                          selected={recipe.genreIds.includes(g.id)}
                          onPreview={() => playCleanMelodyPreview(g.melodyPhrase)}
                          onToggleSelect={() => onToggleGenre(g.id)}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* TAB 3: Moods */}
            {activeTab === 'moods' && (
              <div className="space-y-4">
                <div className="text-xs text-slate-400 px-0.5">
                  點擊卡片以<span className="text-sky-300">乾淨電子音</span>演示該氣氛的音階情緒色彩
                </div>
                {MOOD_GROUPS.map((grp) => (
                  <div key={grp} className="space-y-1.5">
                    <div className="text-xs font-semibold text-slate-400 px-1">{grp}</div>
                    <div className="grid grid-cols-1 gap-1.5">
                      {MOODS.filter((m) => m.group === grp).map((m) => (
                        <DraggableBlockCard
                          key={m.id}
                          dragId={`mood-${m.id}`}
                          payload={{ kind: 'mood', id: m.id, label: m.nameZh }}
                          dotColor="sky"
                          titleZh={m.nameZh}
                          subtitleEn={m.nameEn}
                          desc={m.desc}
                          selected={recipe.moodIds.includes(m.id)}
                          onPreview={() => playCleanMelodyPreview(m.melodyPhrase)}
                          onToggleSelect={() => onToggleMood(m.id)}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* TAB 4: Vocals */}
            {activeTab === 'vocals' && (
              <div className="space-y-4">
                <div className="text-xs text-slate-400 px-0.5">
                  挑選歌手聲部、嗓音質地與唱腔（加入任一項將自動切換為「有人聲」模式）
                </div>
                {VOCAL_CATEGORIES.map((cat) => (
                  <div key={cat.key} className="space-y-1.5">
                    <div className="text-xs font-semibold text-slate-400 px-1">{cat.label}</div>
                    <div className="grid grid-cols-1 gap-1.5">
                      {VOCALS.filter((v) => v.category === cat.key).map((v) => (
                        <DraggableBlockCard
                          key={v.id}
                          dragId={`vocal-${v.id}`}
                          payload={{ kind: 'vocal', id: v.id, label: v.nameZh }}
                          dotColor="slate"
                          titleZh={v.nameZh}
                          subtitleEn={v.nameEn}
                          desc={v.desc}
                          selected={!recipe.isInstrumental && recipe.vocalIds.includes(v.id)}
                          onPreview={() => onToggleVocal(v.id)}
                          onToggleSelect={() => onToggleVocal(v.id)}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* TAB 5: Rhythm Metronome, Keys & Space */}
            {activeTab === 'rhythm' && (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-rose-300 px-1">
                    ● 節奏律動骨架（點擊以清脆節拍器單音演示）
                  </div>
                  <div className="grid grid-cols-1 gap-1.5">
                    {GROOVES.map((gr) => (
                      <DraggableBlockCard
                        key={gr.id}
                        dragId={`groove-${gr.id}`}
                        payload={{ kind: 'groove', id: gr.id, label: gr.nameZh }}
                        dotColor="rose"
                        titleZh={gr.nameZh}
                        subtitleEn={`${gr.nameEn} · 節拍器單音`}
                        desc={gr.desc}
                        selected={recipe.grooveId === gr.id}
                        onPreview={() => playMetronomePattern(gr.clicks, recipe.bpm)}
                        onToggleSelect={() => onSelectGroove(gr.id)}
                      />
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-sky-300 px-1">
                    ● 調性音階底色（點擊以電子音演示音階）
                  </div>
                  <div className="grid grid-cols-1 gap-1.5">
                    {MUSICAL_KEYS.map((k) => (
                      <DraggableBlockCard
                        key={k.id}
                        dragId={`key-${k.id}`}
                        payload={{ kind: 'key', id: k.id, label: k.nameZh }}
                        dotColor="sky"
                        titleZh={k.nameZh}
                        subtitleEn={k.nameEn}
                        desc={k.desc}
                        selected={recipe.keyId === k.id}
                        onPreview={() => playCleanMelodyPreview(k.melodyPhrase)}
                        onToggleSelect={() => onSelectKey(k.id)}
                      />
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-slate-400 px-1">
                    混音空間殘響 ＆ 環境氛圍音效
                  </div>
                  <div className="grid grid-cols-1 gap-1.5">
                    {SPACE_AND_SFX.map((s) => (
                      <DraggableBlockCard
                        key={s.id}
                        dragId={`space-${s.id}`}
                        payload={{ kind: 'space', id: s.id, label: s.nameZh }}
                        dotColor="slate"
                        titleZh={s.nameZh}
                        subtitleEn={s.nameEn}
                        desc={s.desc}
                        selected={recipe.spaceIds.includes(s.id)}
                        onPreview={() => onToggleSpace(s.id)}
                        onToggleSelect={() => onToggleSpace(s.id)}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
