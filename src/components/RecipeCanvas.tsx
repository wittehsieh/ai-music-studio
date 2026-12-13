import React from 'react';
import { Timer, Volume2, X } from 'lucide-react';
import { GENRES } from '../data/genres';
import { INSTRUMENT_MAP } from '../data/instruments';
import { MOODS } from '../data/moods';
import { GROOVES, MUSICAL_KEYS, SPACE_AND_SFX } from '../data/rhythmAndSpace';
import { VOCALS } from '../data/vocals';
import { playInstrumentPreview } from '../audio/InstrumentPlayer';
import { playCleanMelodyPreview } from '../audio/MelodySynthPlayer';
import { playBpmMetronome, playMetronomePattern } from '../audio/MetronomePlayer';
import { playSpaceOrSfxPreview, playVocalPreview } from '../audio/SpaceAndVocalPlayer';
import { RecipeState } from '../types/music';

function formatBpmFeel(bpm: number): string {
  if (bpm < 76) return '慢板深呼吸';
  if (bpm < 96) return '慵懶散步';
  if (bpm < 118) return '輕快漫步';
  if (bpm < 136) return '動感小跑';
  return '高速疾馳';
}

interface ActiveChipProps {
  label: string;
  colorClass: string;
  onRemove: () => void;
  onPreview: () => void | Promise<void>;
}

function ActiveRecipeChip({ label, colorClass, onRemove, onPreview }: ActiveChipProps) {
  return (
    <div
      onClick={onRemove}
      title="點擊取消加入"
      className={`inline-flex items-center rounded-lg border text-xs overflow-hidden transition cursor-pointer ${colorClass}`}
    >
      <span className="px-2.5 py-1 flex items-center gap-1.5 hover:opacity-80">
        <span>{label}</span>
        <X className="h-3 w-3 opacity-60" />
      </span>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onPreview();
        }}
        title={`試聽 ${label}`}
        className="px-2 py-1 border-l border-white/10 bg-black/20 hover:bg-black/40 text-current flex items-center justify-center cursor-pointer"
      >
        <Volume2 className="h-3 w-3" />
      </button>
    </div>
  );
}

interface RecipeCanvasProps {
  recipe: RecipeState;
  focusedInstId: string | null;
  conflictNotice: string | null;
  onFocusInstrument: (id: string | null) => void;
  onRemoveGenre: (id: string) => void;
  onRemoveMood: (id: string) => void;
  onRemoveInstrument: (id: string) => void;
  onChangeTimbre: (instrumentId: string, timbreId: string) => void;
  onSetInstrumental: (isInst: boolean) => void;
  onRemoveVocal: (id: string) => void;
  onChangeBpm: (bpm: number) => void;
  onClearGroove: () => void;
  onClearKey: () => void;
  onRemoveSpace: (id: string) => void;
}

export const RecipeCanvas: React.FC<RecipeCanvasProps> = ({
  recipe,
  focusedInstId,
  conflictNotice,
  onFocusInstrument,
  onRemoveGenre,
  onRemoveMood,
  onRemoveInstrument,
  onChangeTimbre,
  onSetInstrumental,
  onRemoveVocal,
  onChangeBpm,
  onClearGroove,
  onClearKey,
  onRemoveSpace,
}) => {
  const activeInstSelection =
    recipe.instruments.find((i) => i.instrumentId === focusedInstId) ??
    recipe.instruments[recipe.instruments.length - 1] ??
    null;

  const activeInstItem = activeInstSelection
    ? INSTRUMENT_MAP.get(activeInstSelection.instrumentId) ?? null
    : null;

  const activeGroove = GROOVES.find((g) => g.id === recipe.grooveId) ?? null;
  const activeKey = MUSICAL_KEYS.find((k) => k.id === recipe.keyId) ?? null;

  const isEmpty =
    recipe.genreIds.length === 0 &&
    recipe.moodIds.length === 0 &&
    recipe.instruments.length === 0 &&
    recipe.vocalIds.length === 0 &&
    recipe.spaceIds.length === 0 &&
    !recipe.grooveId &&
    !recipe.keyId;

  const playCurrentMetronome = () =>
    activeGroove
      ? playMetronomePattern(activeGroove.clicks, recipe.bpm)
      : playBpmMetronome(recipe.bpm);

  return (
    <div className="rounded-2xl border border-[#1e293b] bg-[#111827] p-4 space-y-4">
      {/* Header + BPM Metronome Control */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#1e293b]">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-slate-100">我的音樂配方</span>
          <span className="text-xs text-slate-500">（點標籤可取消加入，按喇叭可試聽）</span>
        </div>

        {/* Metronome BPM Bar */}
        <div className="flex items-center gap-2 bg-[#0b0f17] border border-[#1e293b] rounded-xl px-2.5 py-1.5">
          <span className="flex items-center gap-1 text-xs font-medium text-rose-300">
            <Timer className="h-3.5 w-3.5" />
            <span>{formatBpmFeel(recipe.bpm)}</span>
          </span>

          <input
            type="range"
            min={58}
            max={180}
            step={2}
            value={recipe.bpm}
            onChange={(e) => onChangeBpm(Number(e.target.value))}
            className="w-20 sm:w-24 accent-rose-400 cursor-pointer"
          />

          <span className="text-xs font-mono tabular-nums text-slate-200 w-14 text-right">
            {recipe.bpm} BPM
          </span>

          <button
            type="button"
            onClick={playCurrentMetronome}
            title="試聽目前速度節拍器"
            className="ml-0.5 px-2 py-1 rounded-lg bg-[#162032] border border-rose-500/30 text-xs text-rose-300 hover:bg-rose-500/20 flex items-center gap-1 transition cursor-pointer"
          >
            <Volume2 className="h-3 w-3" />
            <span>試聽</span>
          </button>
        </div>
      </div>

      {isEmpty ? (
        <div className="py-7 text-center border border-dashed border-[#1e293b] rounded-xl text-xs text-slate-400 space-y-1">
          <div>直接點擊左側卡片即可加入或取消加入音樂元素</div>
          <div className="text-slate-500">每張卡片右側皆有獨立「試聽」按鈕可先聽聲音</div>
        </div>
      ) : (
        <div className="space-y-3">
          {/* Track 1: Genres, Moods & Key */}
          {(recipe.genreIds.length > 0 || recipe.moodIds.length > 0 || activeKey) && (
            <div className="rounded-xl bg-[#0d1320] border border-[#1e293b] p-3 space-y-2">
              <div className="text-xs text-sky-300 font-medium flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-sky-400" />
                旋律曲風與氣氛
              </div>
              <div className="flex flex-wrap gap-1.5">
                {recipe.genreIds.map((id) => {
                  const g = GENRES.find((x) => x.id === id);
                  if (!g) return null;
                  return (
                    <ActiveRecipeChip
                      key={id}
                      label={g.nameZh}
                      colorClass="bg-sky-500/15 border-sky-500/40 text-sky-100"
                      onRemove={() => onRemoveGenre(id)}
                      onPreview={() => playCleanMelodyPreview(g.miniScore)}
                    />
                  );
                })}

                {recipe.moodIds.map((id) => {
                  const m = MOODS.find((x) => x.id === id);
                  if (!m) return null;
                  return (
                    <ActiveRecipeChip
                      key={id}
                      label={m.nameZh}
                      colorClass="bg-[#162235] border-[#263854] text-slate-200"
                      onRemove={() => onRemoveMood(id)}
                      onPreview={() => playCleanMelodyPreview(m.miniScore)}
                    />
                  );
                })}

                {activeKey && (
                  <ActiveRecipeChip
                    label={`調性：${activeKey.nameZh}`}
                    colorClass="bg-[#162235] border-sky-500/30 text-sky-200"
                    onRemove={onClearKey}
                    onPreview={() => playCleanMelodyPreview(activeKey.miniScore)}
                  />
                )}
              </div>

              {conflictNotice && (
                <div className="text-[11px] text-amber-300/90 pt-0.5">{conflictNotice}</div>
              )}
            </div>
          )}

          {/* Track 2: Instruments + Expandable Timbre Stickers */}
          {recipe.instruments.length > 0 && (
            <div className="rounded-xl bg-[#0d1320] border border-[#1e293b] p-3 space-y-2.5">
              <div className="text-xs text-amber-300 font-medium flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-amber-400" />
                樂器與專屬音色貼紙（點選樂器展開貼紙，點 × 取消加入，點右側喇叭試聽）
              </div>

              <div className="flex flex-wrap gap-1.5">
                {recipe.instruments.map((sel) => {
                  const inst = INSTRUMENT_MAP.get(sel.instrumentId);
                  if (!inst) return null;
                  const timbre = inst.timbres.find((t) => t.id === sel.timbreId) ?? inst.timbres[0];
                  const isFocused = activeInstItem?.id === inst.id;

                  return (
                    <div
                      key={sel.instrumentId}
                      onClick={() => onFocusInstrument(inst.id)}
                      className={`inline-flex items-center rounded-lg border text-xs overflow-hidden transition cursor-pointer ${
                        isFocused
                          ? 'bg-amber-500/20 border-amber-400 text-amber-100'
                          : 'bg-[#151e2e] border-[#253248] text-slate-200 hover:border-amber-500/50'
                      }`}
                    >
                      <span className="px-2.5 py-1.5 flex items-center gap-1">
                        <span className="font-medium">{inst.nameZh}</span>
                        <span className="text-amber-300/80">
                          · {timbre.labelZh.replace(/^[^\s]+\s/, '')}
                        </span>
                      </span>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          void playInstrumentPreview(inst, timbre);
                        }}
                        title={`試聽 ${inst.nameZh}`}
                        className="px-2 py-1.5 border-l border-white/10 bg-black/20 hover:bg-black/40 text-amber-300 flex items-center cursor-pointer"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onRemoveInstrument(inst.id);
                        }}
                        title={`取消加入 ${inst.nameZh}`}
                        className="px-2 py-1.5 border-l border-white/10 hover:bg-rose-500/25 text-slate-400 hover:text-rose-200 flex items-center cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Dynamic Timbre Sticker Row for Active Instrument */}
              {activeInstItem && activeInstSelection && (
                <div className="pt-2 border-t border-[#1e293b] space-y-1.5">
                  <div className="text-[11px] text-slate-400">
                    為「<span className="text-slate-200">{activeInstItem.nameZh}</span>」選擇音色貼紙（點右側喇叭試聽）：
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {activeInstItem.timbres.map((t) => {
                      const active = activeInstSelection.timbreId === t.id;
                      return (
                        <div
                          key={t.id}
                          onClick={() => onChangeTimbre(activeInstItem.id, t.id)}
                          title={t.desc}
                          className={`inline-flex items-center rounded-full border text-xs overflow-hidden transition cursor-pointer ${
                            active
                              ? 'bg-amber-400 text-slate-950 border-amber-400 font-semibold'
                              : 'bg-[#141c2b] text-slate-300 border-[#24324a] hover:border-amber-400/60'
                          }`}
                        >
                          <span className="pl-2.5 pr-2 py-1">{t.labelZh}</span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              void playInstrumentPreview(activeInstItem, t);
                            }}
                            title={`試聽 ${t.labelZh}`}
                            className={`pr-2.5 pl-2 py-1 border-l flex items-center cursor-pointer ${
                              active
                                ? 'border-slate-950/20 hover:bg-black/15 text-slate-950'
                                : 'border-white/10 bg-black/20 hover:bg-black/40 text-amber-300'
                            }`}
                          >
                            <Volume2 className="h-3 w-3" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Track 3: Vocals, Groove & Space */}
          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            <div className="inline-flex rounded-lg border border-[#1e293b] bg-[#0b0f17] p-0.5 text-xs">
              <button
                type="button"
                onClick={() => onSetInstrumental(true)}
                className={`px-2.5 py-1 rounded-md transition cursor-pointer ${
                  recipe.isInstrumental
                    ? 'bg-[#1e293b] text-white font-medium'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                純音樂
              </button>
              <button
                type="button"
                onClick={() => onSetInstrumental(false)}
                className={`px-2.5 py-1 rounded-md transition cursor-pointer ${
                  !recipe.isInstrumental
                    ? 'bg-[#1e293b] text-white font-medium'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                有人聲
              </button>
            </div>

            {!recipe.isInstrumental &&
              recipe.vocalIds.map((vid) => {
                const v = VOCALS.find((x) => x.id === vid);
                if (!v) return null;
                return (
                  <ActiveRecipeChip
                    key={vid}
                    label={`🎤 ${v.nameZh}`}
                    colorClass="bg-[#162032] border-[#28364f] text-slate-200"
                    onRemove={() => onRemoveVocal(vid)}
                    onPreview={() => playVocalPreview(v)}
                  />
                );
              })}

            {activeGroove && (
              <ActiveRecipeChip
                label={`⏱ ${activeGroove.nameZh}`}
                colorClass="bg-rose-500/15 border-rose-500/40 text-rose-200"
                onRemove={onClearGroove}
                onPreview={() => playMetronomePattern(activeGroove.clicks, recipe.bpm)}
              />
            )}

            {recipe.spaceIds.map((sid) => {
              const s = SPACE_AND_SFX.find((x) => x.id === sid);
              if (!s) return null;
              return (
                <ActiveRecipeChip
                  key={sid}
                  label={s.nameZh}
                  colorClass="bg-[#162032] border-[#28364f] text-slate-300"
                  onRemove={() => onRemoveSpace(sid)}
                  onPreview={() => playSpaceOrSfxPreview(s)}
                />
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
