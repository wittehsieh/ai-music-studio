import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { Timer, Volume2, X } from 'lucide-react';
import { GENRES } from '../data/genres';
import { INSTRUMENT_MAP } from '../data/instruments';
import { MOODS } from '../data/moods';
import { GROOVES, MUSICAL_KEYS, SPACE_AND_SFX } from '../data/rhythmAndSpace';
import { VOCALS } from '../data/vocals';
import { playInstrumentPreview } from '../audio/InstrumentPlayer';
import { playCleanMelodyPreview } from '../audio/MelodySynthPlayer';
import { playBpmMetronome, playMetronomePattern } from '../audio/MetronomePlayer';
import { RecipeState } from '../types/music';

function formatBpmFeel(bpm: number): string {
  if (bpm < 76) return '慢板深呼吸';
  if (bpm < 96) return '慵懶散步';
  if (bpm < 118) return '輕快漫步';
  if (bpm < 136) return '動感小跑';
  return '高速疾馳';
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
  const { setNodeRef, isOver } = useDroppable({
    id: 'recipe-canvas',
  });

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

  return (
    <div
      ref={setNodeRef}
      className={`rounded-2xl border p-4 space-y-4 transition ${
        isOver
          ? 'border-sky-400 bg-[#152033]'
          : 'border-[#1e293b] bg-[#111827]'
      }`}
    >
      {/* Header + BPM Metronome Control */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#1e293b]">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-slate-100">我的音樂配方</span>
          <span className="text-xs text-slate-500">（可拖拉積木至此）</span>
        </div>

        {/* Metronome BPM Bar */}
        <div className="flex items-center gap-2.5 bg-[#0b0f17] border border-[#1e293b] rounded-xl px-3 py-1.5">
          <button
            type="button"
            onClick={() =>
              activeGroove
                ? playMetronomePattern(activeGroove.clicks, recipe.bpm)
                : playBpmMetronome(recipe.bpm)
            }
            className="flex items-center gap-1 text-xs font-medium text-rose-300 hover:text-rose-200 transition cursor-pointer"
            title="點擊用節拍器單音試聽目前速度"
          >
            <Timer className="h-3.5 w-3.5" />
            <span>{formatBpmFeel(recipe.bpm)}</span>
          </button>

          <input
            type="range"
            min={58}
            max={180}
            step={2}
            value={recipe.bpm}
            onChange={(e) => onChangeBpm(Number(e.target.value))}
            onMouseUp={() =>
              activeGroove
                ? playMetronomePattern(activeGroove.clicks, recipe.bpm)
                : playBpmMetronome(recipe.bpm)
            }
            onTouchEnd={() =>
              activeGroove
                ? playMetronomePattern(activeGroove.clicks, recipe.bpm)
                : playBpmMetronome(recipe.bpm)
            }
            className="w-24 sm:w-28 accent-rose-400 cursor-pointer"
          />

          <span className="text-xs font-mono tabular-nums text-slate-200 w-14 text-right">
            {recipe.bpm} BPM
          </span>
        </div>
      </div>

      {isEmpty ? (
        <div className="py-7 text-center border border-dashed border-[#1e293b] rounded-xl text-xs text-slate-400 space-y-1">
          <div>從左側點選「＋」或將積木拖拉進這裡，即可開始拼湊音樂元素</div>
          <div className="text-slate-500">想找靈感也可以點擊右上角的「隨機靈感」</div>
        </div>
      ) : (
        <div className="space-y-3">
          {/* Track 1: Genres, Moods & Key (Electronic Melody Demo) */}
          {(recipe.genreIds.length > 0 || recipe.moodIds.length > 0 || activeKey) && (
            <div className="rounded-xl bg-[#0d1320] border border-[#1e293b] p-3 space-y-2">
              <div className="text-xs text-sky-300 font-medium flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-sky-400" />
                旋律曲風與氣氛（點擊標籤可重聽電子音旋律）
              </div>
              <div className="flex flex-wrap gap-1.5">
                {recipe.genreIds.map((id) => {
                  const g = GENRES.find((x) => x.id === id);
                  if (!g) return null;
                  return (
                    <span
                      key={id}
                      onClick={() => playCleanMelodyPreview(g.melodyPhrase)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-sky-500/15 border border-sky-500/40 text-xs text-sky-100 cursor-pointer hover:bg-sky-500/25"
                    >
                      <span>{g.nameZh}</span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onRemoveGenre(id);
                        }}
                        className="text-sky-300 hover:text-white cursor-pointer"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  );
                })}

                {recipe.moodIds.map((id) => {
                  const m = MOODS.find((x) => x.id === id);
                  if (!m) return null;
                  return (
                    <span
                      key={id}
                      onClick={() => playCleanMelodyPreview(m.melodyPhrase)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#162235] border border-[#263854] text-xs text-slate-200 cursor-pointer hover:border-sky-400/50"
                    >
                      <span>{m.nameZh}</span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onRemoveMood(id);
                        }}
                        className="text-slate-400 hover:text-white cursor-pointer"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  );
                })}

                {activeKey && (
                  <span
                    onClick={() => playCleanMelodyPreview(activeKey.melodyPhrase)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#162235] border border-sky-500/30 text-xs text-sky-200 cursor-pointer"
                  >
                    <span>調性：{activeKey.nameZh}</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onClearKey();
                      }}
                      className="text-slate-400 hover:text-white cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                )}
              </div>

              {conflictNotice && (
                <div className="text-[11px] text-amber-300/90 pt-0.5">{conflictNotice}</div>
              )}
            </div>
          )}

          {/* Track 2: Instruments + Expandable Timbre Stickers (Real Instrument Sound) */}
          {recipe.instruments.length > 0 && (
            <div className="rounded-xl bg-[#0d1320] border border-[#1e293b] p-3 space-y-2.5">
              <div className="text-xs text-amber-300 font-medium flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-amber-400" />
                樂器與專屬音色貼紙（點選樂器切換音色，真實音源試聽）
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
                      onClick={() => {
                        onFocusInstrument(inst.id);
                        void playInstrumentPreview(inst, timbre);
                      }}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs transition cursor-pointer ${
                        isFocused
                          ? 'bg-amber-500/20 border-amber-400 text-amber-100'
                          : 'bg-[#151e2e] border-[#253248] text-slate-200 hover:border-amber-500/50'
                      }`}
                    >
                      <Volume2 className="h-3 w-3 text-amber-300 shrink-0" />
                      <span className="font-medium">{inst.nameZh}</span>
                      <span className="text-amber-300/80">· {timbre.labelZh.replace(/^[^\s]+\s/, '')}</span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onRemoveInstrument(inst.id);
                        }}
                        className="text-slate-400 hover:text-white ml-0.5 cursor-pointer"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Dynamic Timbre Sticker Row for Active Instrument */}
              {activeInstItem && activeInstSelection && (
                <div className="pt-2 border-t border-[#1e293b] space-y-1.5">
                  <div className="text-[11px] text-slate-400">
                    為「<span className="text-slate-200">{activeInstItem.nameZh}</span>」貼上音色與演奏技法：
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {activeInstItem.timbres.map((t) => {
                      const active = activeInstSelection.timbreId === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => {
                            onChangeTimbre(activeInstItem.id, t.id);
                            void playInstrumentPreview(activeInstItem, t);
                          }}
                          title={t.desc}
                          className={`px-2.5 py-1 rounded-full text-xs border transition cursor-pointer ${
                            active
                              ? 'bg-amber-400 text-slate-950 border-amber-400 font-semibold'
                              : 'bg-[#141c2b] text-slate-300 border-[#24324a] hover:border-amber-400/60'
                          }`}
                        >
                          {t.labelZh}
                        </button>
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
                  <span
                    key={vid}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#162032] border border-[#28364f] text-xs text-slate-200"
                  >
                    <span>🎤 {v.nameZh}</span>
                    <button
                      type="button"
                      onClick={() => onRemoveVocal(vid)}
                      className="text-slate-400 hover:text-white cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                );
              })}

            {activeGroove && (
              <span
                onClick={() => playMetronomePattern(activeGroove.clicks, recipe.bpm)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-500/15 border border-rose-500/40 text-xs text-rose-200 cursor-pointer"
              >
                <span>⏱ {activeGroove.nameZh}</span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onClearGroove();
                  }}
                  className="text-rose-300 hover:text-white cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}

            {recipe.spaceIds.map((sid) => {
              const s = SPACE_AND_SFX.find((x) => x.id === sid);
              if (!s) return null;
              return (
                <span
                  key={sid}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#162032] border border-[#28364f] text-xs text-slate-300"
                >
                  <span>{s.nameZh}</span>
                  <button
                    type="button"
                    onClick={() => onRemoveSpace(sid)}
                    className="text-slate-400 hover:text-white cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
