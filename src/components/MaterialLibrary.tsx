import React, { useMemo, useState } from 'react';
import { Check, ChevronDown, ChevronRight, Search, Volume2, X } from 'lucide-react';
import { GENRES, GENRE_GROUPS } from '../data/genres';
import { INSTRUMENTS, INSTRUMENT_FAMILIES } from '../data/instruments';
import { MOODS, MOOD_GROUPS } from '../data/moods';
import { GROOVES, MUSICAL_KEYS, SPACE_AND_SFX } from '../data/rhythmAndSpace';
import { VOCALS, VOCAL_CATEGORIES } from '../data/vocals';
import { playInstrumentPreview } from '../audio/InstrumentPlayer';
import { playCleanMelodyPreview } from '../audio/MelodySynthPlayer';
import { playMetronomePattern } from '../audio/MetronomePlayer';
import { playSpaceOrSfxPreview, playVocalPreview } from '../audio/SpaceAndVocalPlayer';
import { RecipeState } from '../types/music';

type TabKey = 'instruments' | 'genres' | 'moods' | 'vocals' | 'rhythm';

interface SelectableBlockCardProps {
  dotColor: 'amber' | 'sky' | 'rose' | 'slate';
  titleZh: string;
  subtitleEn: string;
  desc: string;
  selected: boolean;
  recommended?: boolean;
  onToggleSelect: () => void;
  onPreview: () => void | Promise<void>;
}

function SelectableBlockCard({
  dotColor,
  titleZh,
  subtitleEn,
  desc,
  selected,
  recommended,
  onToggleSelect,
  onPreview,
}: SelectableBlockCardProps) {
  const [justPlayed, setJustPlayed] = useState(false);

  const dotClass =
    dotColor === 'amber'
      ? 'bg-amber-400'
      : dotColor === 'sky'
      ? 'bg-sky-400'
      : dotColor === 'rose'
      ? 'bg-rose-400'
      : 'bg-emerald-400';

  const activeBorder =
    dotColor === 'amber'
      ? 'border-amber-400/80 bg-[#182235]'
      : dotColor === 'sky'
      ? 'border-sky-400/80 bg-[#152338]'
      : dotColor === 'rose'
      ? 'border-rose-400/80 bg-[#1f1b2e]'
      : 'border-emerald-400/75 bg-[#14262b]';

  const playAccent =
    dotColor === 'amber'
      ? 'text-amber-300 border-amber-500/40 bg-amber-500/15'
      : dotColor === 'sky'
      ? 'text-sky-300 border-sky-500/40 bg-sky-500/15'
      : dotColor === 'rose'
      ? 'text-rose-300 border-rose-500/40 bg-rose-500/15'
      : 'text-emerald-300 border-emerald-500/40 bg-emerald-500/15';

  const handlePlayClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setJustPlayed(true);
    void Promise.resolve(onPreview()).finally(() => {
      window.setTimeout(() => setJustPlayed(false), 950);
    });
  };

  return (
    <div
      role="button"
      tabIndex={0}
      aria-pressed={selected}
      onClick={onToggleSelect}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onToggleSelect();
        }
      }}
      className={`group relative rounded-xl border p-2.5 transition select-none cursor-pointer ${
        selected
          ? activeBorder
          : 'border-[#1e293b] bg-[#131b29] hover:border-[#334155] hover:bg-[#162032]'
      }`}
    >
      <div className="flex items-center justify-between gap-2.5">
        {/* Left: Selection Check + Title & Description */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span
              className={`h-4 w-4 rounded-md border flex items-center justify-center shrink-0 transition ${
                selected
                  ? 'bg-emerald-500 border-emerald-400 text-slate-950'
                  : 'border-slate-600 bg-[#0b0f17]'
              }`}
            >
              {selected && <Check className="h-3 w-3 stroke-[3]" />}
            </span>
            <span className={`inline-block h-2 w-2 rounded-full shrink-0 ${dotClass}`} />
            <span className="text-sm font-medium text-slate-100 truncate">{titleZh}</span>
            {recommended && !selected && (
              <span className="px-1.5 py-0.2 rounded text-[11px] bg-amber-500/15 text-amber-300 shrink-0">
                推薦
              </span>
            )}
          </div>
          <div className="text-xs text-slate-400 truncate mt-1 pl-6">{desc}</div>
          <div className="text-[11px] font-mono text-slate-500 truncate mt-0.5 pl-6">
            {subtitleEn}
          </div>
        </div>

        {/* Right: Dedicated Audio Preview Button */}
        <button
          type="button"
          onClick={handlePlayClick}
          title={`試聽 ${titleZh}`}
          className={`px-2.5 py-2 rounded-lg border text-xs font-medium flex items-center gap-1 shrink-0 transition cursor-pointer ${
            justPlayed
              ? playAccent
              : 'bg-[#0b0f17] text-slate-300 border-[#243247] hover:border-slate-400 hover:text-white active:scale-95'
          }`}
        >
          <Volume2 className="h-3.5 w-3.5 shrink-0" />
          <span>試聽</span>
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
    { key: 'vocals', label: '人聲', dot: 'bg-emerald-400' },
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
                    <SelectableBlockCard
                      key={inst.id}
                      dotColor="amber"
                      titleZh={inst.nameZh}
                      subtitleEn={inst.nameEn}
                      desc={inst.desc}
                      selected={selectedInstSet.has(inst.id)}
                      recommended={recommendedSet.has(inst.id)}
                      onToggleSelect={() => onToggleInstrument(inst.id)}
                      onPreview={() => void playInstrumentPreview(inst)}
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
                    <SelectableBlockCard
                      key={g.id}
                      dotColor="sky"
                      titleZh={g.nameZh}
                      subtitleEn={g.nameEn}
                      desc={g.desc}
                      selected={recipe.genreIds.includes(g.id)}
                      onToggleSelect={() => onToggleGenre(g.id)}
                      onPreview={() => playCleanMelodyPreview(g.miniScore)}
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
                    <SelectableBlockCard
                      key={m.id}
                      dotColor="sky"
                      titleZh={m.nameZh}
                      subtitleEn={m.nameEn}
                      desc={m.desc}
                      selected={recipe.moodIds.includes(m.id)}
                      onToggleSelect={() => onToggleMood(m.id)}
                      onPreview={() => playCleanMelodyPreview(m.miniScore)}
                    />
                  ))}
                </div>
              </div>
            )}

            {searchResults.vocals.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-xs font-medium text-emerald-300">● 人聲設定（{searchResults.vocals.length}）</div>
                <div className="grid grid-cols-1 gap-1.5">
                  {searchResults.vocals.map((v) => (
                    <SelectableBlockCard
                      key={v.id}
                      dotColor="slate"
                      titleZh={v.nameZh}
                      subtitleEn={v.nameEn}
                      desc={v.desc}
                      selected={!recipe.isInstrumental && recipe.vocalIds.includes(v.id)}
                      onToggleSelect={() => onToggleVocal(v.id)}
                      onPreview={() => playVocalPreview(v)}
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
                    <SelectableBlockCard
                      key={gr.id}
                      dotColor="rose"
                      titleZh={gr.nameZh}
                      subtitleEn={gr.nameEn}
                      desc={gr.desc}
                      selected={recipe.grooveId === gr.id}
                      onToggleSelect={() => onSelectGroove(gr.id)}
                      onPreview={() => playMetronomePattern(gr.clicks, recipe.bpm)}
                    />
                  ))}
                </div>
              </div>
            )}

            {searchResults.spaces.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-xs font-medium text-emerald-300">● 空間與環境音（{searchResults.spaces.length}）</div>
                <div className="grid grid-cols-1 gap-1.5">
                  {searchResults.spaces.map((s) => (
                    <SelectableBlockCard
                      key={s.id}
                      dotColor="slate"
                      titleZh={s.nameZh}
                      subtitleEn={s.nameEn}
                      desc={s.desc}
                      selected={recipe.spaceIds.includes(s.id)}
                      onToggleSelect={() => onToggleSpace(s.id)}
                      onPreview={() => playSpaceOrSfxPreview(s)}
                    />
                  ))}
                </div>
              </div>
            )}

            {searchResults.instruments.length === 0 &&
              searchResults.genres.length === 0 &&
              searchResults.moods.length === 0 &&
              searchResults.vocals.length === 0 &&
              searchResults.grooves.length === 0 &&
              searchResults.spaces.length === 0 && (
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
                  點擊卡片直接加入／取消加入，按右側「<span className="text-amber-300">試聽</span>」播放真實樂器音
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
                            <SelectableBlockCard
                              key={inst.id}
                              dotColor="amber"
                              titleZh={inst.nameZh}
                              subtitleEn={`${inst.nameEn} · ${inst.timbres.length} 種音色貼紙`}
                              desc={inst.desc}
                              selected={selectedInstSet.has(inst.id)}
                              recommended={recommendedSet.has(inst.id)}
                              onToggleSelect={() => onToggleInstrument(inst.id)}
                              onPreview={() => void playInstrumentPreview(inst)}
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
                  點擊卡片加入／取消加入，按右側「<span className="text-sky-300">試聽</span>」聽該曲風旋律與和弦走向
                </div>
                {GENRE_GROUPS.map((grp) => (
                  <div key={grp} className="space-y-1.5">
                    <div className="text-xs font-semibold text-slate-400 px-1">{grp}</div>
                    <div className="grid grid-cols-1 gap-1.5">
                      {GENRES.filter((g) => g.group === grp).map((g) => (
                        <SelectableBlockCard
                          key={g.id}
                          dotColor="sky"
                          titleZh={g.nameZh}
                          subtitleEn={`${g.nameEn} · 預設 ${g.defaultBpm} BPM`}
                          desc={g.desc}
                          selected={recipe.genreIds.includes(g.id)}
                          onToggleSelect={() => onToggleGenre(g.id)}
                          onPreview={() => playCleanMelodyPreview(g.miniScore)}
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
                  點擊卡片加入／取消加入，按右側「<span className="text-sky-300">試聽</span>」聽該氣氛和聲色彩
                </div>
                {MOOD_GROUPS.map((grp) => (
                  <div key={grp} className="space-y-1.5">
                    <div className="text-xs font-semibold text-slate-400 px-1">{grp}</div>
                    <div className="grid grid-cols-1 gap-1.5">
                      {MOODS.filter((m) => m.group === grp).map((m) => (
                        <SelectableBlockCard
                          key={m.id}
                          dotColor="sky"
                          titleZh={m.nameZh}
                          subtitleEn={m.nameEn}
                          desc={m.desc}
                          selected={recipe.moodIds.includes(m.id)}
                          onToggleSelect={() => onToggleMood(m.id)}
                          onPreview={() => playCleanMelodyPreview(m.miniScore)}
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
                  點擊卡片加入／取消加入，按右側「<span className="text-emerald-300">試聽</span>」聽音域與唱腔示意
                </div>
                {VOCAL_CATEGORIES.map((cat) => (
                  <div key={cat.key} className="space-y-1.5">
                    <div className="text-xs font-semibold text-slate-400 px-1">{cat.label}</div>
                    <div className="grid grid-cols-1 gap-1.5">
                      {VOCALS.filter((v) => v.category === cat.key).map((v) => (
                        <SelectableBlockCard
                          key={v.id}
                          dotColor="slate"
                          titleZh={v.nameZh}
                          subtitleEn={v.nameEn}
                          desc={v.desc}
                          selected={!recipe.isInstrumental && recipe.vocalIds.includes(v.id)}
                          onToggleSelect={() => onToggleVocal(v.id)}
                          onPreview={() => playVocalPreview(v)}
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
                    ● 節奏律動骨架（右側試聽以清脆節拍器單音演示）
                  </div>
                  <div className="grid grid-cols-1 gap-1.5">
                    {GROOVES.map((gr) => (
                      <SelectableBlockCard
                        key={gr.id}
                        dotColor="rose"
                        titleZh={gr.nameZh}
                        subtitleEn={gr.nameEn}
                        desc={gr.desc}
                        selected={recipe.grooveId === gr.id}
                        onToggleSelect={() => onSelectGroove(gr.id)}
                        onPreview={() => playMetronomePattern(gr.clicks, recipe.bpm)}
                      />
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-sky-300 px-1">
                    ● 調性音階底色（右側試聽演示調式色彩）
                  </div>
                  <div className="grid grid-cols-1 gap-1.5">
                    {MUSICAL_KEYS.map((k) => (
                      <SelectableBlockCard
                        key={k.id}
                        dotColor="sky"
                        titleZh={k.nameZh}
                        subtitleEn={k.nameEn}
                        desc={k.desc}
                        selected={recipe.keyId === k.id}
                        onToggleSelect={() => onSelectKey(k.id)}
                        onPreview={() => playCleanMelodyPreview(k.miniScore)}
                      />
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-emerald-300 px-1">
                    ● 混音空間殘響 ＆ 環境氛圍音效（右側試聽空間與環境音）
                  </div>
                  <div className="grid grid-cols-1 gap-1.5">
                    {SPACE_AND_SFX.map((s) => (
                      <SelectableBlockCard
                        key={s.id}
                        dotColor="slate"
                        titleZh={s.nameZh}
                        subtitleEn={s.nameEn}
                        desc={s.desc}
                        selected={recipe.spaceIds.includes(s.id)}
                        onToggleSelect={() => onToggleSpace(s.id)}
                        onPreview={() => playSpaceOrSfxPreview(s)}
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
