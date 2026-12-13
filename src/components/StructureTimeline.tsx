import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, RotateCcw, Trash2, Volume2 } from 'lucide-react';
import { INSTRUMENT_MAP } from '../data/instruments';
import { SECTION_PRESETS } from '../data/rhythmAndSpace';
import { playFullTimelineArc, playSingleEnergyStepPreview } from '../audio/ArcPreviewPlayer';
import { playInstrumentPreview } from '../audio/InstrumentPlayer';
import { SectionEnergy, SelectedInstrument, SongSection } from '../types/music';

const ENERGY_STEPS: SectionEnergy[] = ['quiet', 'medium', 'building', 'explosive'];

const ENERGY_META: Record<
  SectionEnergy,
  { pct: number; shortZh: string; textColor: string; barGradient: string }
> = {
  quiet: {
    pct: 25,
    shortZh: '靜謐',
    textColor: 'text-sky-300',
    barGradient: 'from-sky-600 to-sky-400',
  },
  medium: {
    pct: 50,
    shortZh: '平穩',
    textColor: 'text-cyan-300',
    barGradient: 'from-sky-500 to-cyan-300',
  },
  building: {
    pct: 75,
    shortZh: '蓄力',
    textColor: 'text-amber-300',
    barGradient: 'from-sky-500 via-teal-400 to-amber-400',
  },
  explosive: {
    pct: 100,
    shortZh: '爆發',
    textColor: 'text-rose-300',
    barGradient: 'from-sky-500 via-amber-400 to-rose-400 shadow-[0_0_12px_rgba(251,191,36,0.35)]',
  },
};

interface StructureTimelineProps {
  enabled: boolean;
  isInstrumental: boolean;
  sections: SongSection[];
  activeInstruments: SelectedInstrument[];
  onToggleEnabled: (enabled: boolean) => void;
  onResetToAuto: () => void;
  onAddSection: (tag: string, labelZh: string) => void;
  onChangeEnergy: (uid: string, energy: SectionEnergy) => void;
  onToggleSectionInstrument: (uid: string, instId: string) => void;
  onToggleSectionVocal: (uid: string) => void;
  onMoveSection: (index: number, dir: -1 | 1) => void;
  onDeleteSection: (uid: string) => void;
}

export const StructureTimeline: React.FC<StructureTimelineProps> = ({
  enabled,
  isInstrumental,
  sections,
  activeInstruments,
  onToggleEnabled,
  onResetToAuto,
  onAddSection,
  onChangeEnergy,
  onToggleSectionInstrument,
  onToggleSectionVocal,
  onMoveSection,
  onDeleteSection,
}) => {
  const [playingIdx, setPlayingIdx] = useState<number | null>(null);

  const handleGradientBarClick = (
    e: React.MouseEvent<HTMLButtonElement>,
    sec: SongSection
  ) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickRatioFromBottom = Math.max(
      0,
      Math.min(1, (rect.bottom - e.clientY) / Math.max(1, rect.height))
    );
    const targetIdx = Math.min(3, Math.floor(clickRatioFromBottom * 4));
    let nextEnergy = ENERGY_STEPS[targetIdx];

    // If user tapped the exact current height, cycle upward so single-thumb tapping is effortless
    if (nextEnergy === sec.energy) {
      const curIdx = ENERGY_STEPS.indexOf(sec.energy);
      nextEnergy = ENERGY_STEPS[(curIdx + 1) % ENERGY_STEPS.length];
    }

    onChangeEnergy(sec.uid, nextEnergy);
    playSingleEnergyStepPreview(nextEnergy);
  };

  const resolvedRows = activeInstruments
    .map((sel) => {
      const inst = INSTRUMENT_MAP.get(sel.instrumentId);
      if (!inst) return null;
      const timbre = inst.timbres.find((t) => t.id === sel.timbreId) ?? inst.timbres[0];
      return { inst, timbre };
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  return (
    <div className="rounded-2xl border border-[#1e293b] bg-[#111827] px-4 py-3.5 space-y-3">
      {/* Header Row: Toggle + Arc Audio Preview */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="text-sm font-semibold text-slate-100">
            段落起伏天際線 ＆ 樂器出場矩陣
          </div>
          <div className="text-xs text-slate-400">
            {enabled
              ? '點上方「漸層能量條」調整各段高低起伏，點下方「圓點矩陣」決定誰在哪一段出場'
              : '未開啟時，系統將依目前曲風自動推導最佳起伏曲線與各段落樂器進退場'}
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {enabled && sections.length > 0 && (
            <button
              type="button"
              onClick={() => void playFullTimelineArc(sections, setPlayingIdx)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#162032] border border-sky-500/40 text-xs font-medium text-sky-200 hover:bg-sky-500/20 transition cursor-pointer"
              title="從前奏到尾奏連續試聽整條起伏變化"
            >
              <Volume2 className="h-3.5 w-3.5 text-sky-400" />
              <span>試聽全曲起伏</span>
            </button>
          )}

          <button
            type="button"
            role="switch"
            aria-checked={enabled}
            onClick={() => onToggleEnabled(!enabled)}
            className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors cursor-pointer ${
              enabled ? 'bg-sky-500' : 'bg-[#1e293b]'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                enabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>

      {enabled && (
        <div className="pt-2.5 border-t border-[#1e293b] space-y-3">
          {/* Top Quick-Add Section Pills + Reset */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1">
              {SECTION_PRESETS.map((p) => (
                <button
                  key={p.tag}
                  type="button"
                  onClick={() => onAddSection(p.tag, p.labelZh)}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#162032] border border-[#24324a] text-xs text-slate-300 hover:text-white hover:border-sky-500/50 transition cursor-pointer"
                >
                  <Plus className="h-3 w-3" />
                  <span>{p.labelZh}</span>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onResetToAuto}
              className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-slate-200 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>重設曲風預設起伏</span>
            </button>
          </div>

          {/* Unified Aligned Skyline + Layer Matrix Board */}
          <div className="rounded-xl border border-[#1e293b] bg-[#0b0f17] overflow-x-auto">
            <table className="w-full border-collapse text-xs">
              <thead>
                {/* ROW 1: Gradient Energy Skyline Bars */}
                <tr className="border-b border-[#1e293b]">
                  <th className="sticky left-0 z-10 bg-[#0d1320] border-r border-[#1e293b] p-3 text-left align-bottom min-w-[132px] sm:min-w-[152px]">
                    <div className="font-semibold text-slate-200">起伏能量條</div>
                    <div className="text-[11px] font-normal text-slate-400 mt-1 leading-relaxed">
                      點擊漸層柱調整高度
                      <br />
                      連動下方預設配器
                    </div>
                  </th>

                  {sections.map((sec, idx) => {
                    const meta = ENERGY_META[sec.energy];
                    const isPlaying = playingIdx === idx;

                    return (
                      <th
                        key={sec.uid}
                        className={`p-2 align-bottom min-w-[82px] transition-colors ${
                          isPlaying ? 'bg-sky-500/15' : 'hover:bg-[#111827]/70'
                        }`}
                      >
                        <div className="flex flex-col items-center">
                          {/* Percentage + Chinese Energy Label */}
                          <span className={`font-mono text-[11px] font-semibold ${meta.textColor}`}>
                            {meta.pct}%
                          </span>
                          <span className="text-[11px] font-normal text-slate-400 mb-1.5">
                            {meta.shortZh}
                          </span>

                          {/* Option 4 Vertical Glowing Gradient Bar inside Option 1 Skyline Column */}
                          <button
                            type="button"
                            onClick={(e) => handleGradientBarClick(e, sec)}
                            title={`點擊切換 ${sec.labelZh} 起伏高度（目前 ${meta.pct}% ${meta.shortZh}）`}
                            className={`relative w-6 sm:w-7 h-24 rounded-full bg-[#070a10] border p-0.5 flex items-end overflow-hidden transition cursor-pointer ${
                              isPlaying
                                ? 'border-amber-300 scale-105'
                                : 'border-[#223047] hover:border-sky-400/80'
                            }`}
                          >
                            <div
                              className={`w-full rounded-full bg-gradient-to-t transition-all duration-200 ${meta.barGradient}`}
                              style={{ height: `${meta.pct}%` }}
                            />
                          </button>

                          {/* Section Title & Tag */}
                          <div className="mt-2 font-semibold text-slate-100 truncate max-w-[78px]">
                            {sec.labelZh}
                          </div>
                          <div className="font-mono text-[10px] font-normal text-slate-500 truncate max-w-[78px]">
                            [{sec.tag}]
                          </div>

                          {/* Compact Reorder & Delete Controls */}
                          <div className="flex items-center gap-0.5 mt-1 text-slate-500">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => onMoveSection(idx, -1)}
                              className="p-0.5 hover:text-slate-200 disabled:opacity-25 cursor-pointer"
                              title="左移"
                            >
                              <ChevronLeft className="h-3 w-3" />
                            </button>
                            {sections.length > 1 && (
                              <button
                                type="button"
                                onClick={() => onDeleteSection(sec.uid)}
                                className="p-0.5 hover:text-rose-400 cursor-pointer"
                                title="刪除此段"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={idx === sections.length - 1}
                              onClick={() => onMoveSection(idx, 1)}
                              className="p-0.5 hover:text-slate-200 disabled:opacity-25 cursor-pointer"
                              title="右移"
                            >
                              <ChevronRight className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>

              {/* ROW 2..K: Option 3 Layering On/Off Matrix */}
              <tbody className="divide-y divide-[#1e293b]/70">
                {!isInstrumental && (
                  <tr className="hover:bg-[#111827]/50">
                    <td className="sticky left-0 z-10 bg-[#0d1320] border-r border-[#1e293b] px-3 py-2 font-medium text-emerald-300 whitespace-nowrap">
                      🎤 主唱人聲
                    </td>
                    {sections.map((sec, idx) => {
                      const on = Boolean(sec.vocalActive);
                      const isPlaying = playingIdx === idx;
                      return (
                        <td
                          key={sec.uid}
                          className={`p-1.5 text-center ${isPlaying ? 'bg-sky-500/10' : ''}`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              const nextCount =
                                sec.instrumentIds.length + (!on ? 1 : 0);
                              onToggleSectionVocal(sec.uid);
                              playSingleEnergyStepPreview(sec.energy, nextCount);
                            }}
                            title={`${sec.labelZh}：${on ? '有人聲演唱（點擊改為純伴奏）' : '無主唱（點擊開啟人聲）'}`}
                            className={`w-11 h-7 mx-auto rounded-lg border flex items-center justify-center transition cursor-pointer ${
                              on
                                ? 'bg-emerald-400/90 border-emerald-300 text-slate-950 font-bold shadow-[0_0_8px_rgba(52,211,153,0.25)]'
                                : 'bg-[#090d16] border-[#1e293b] text-slate-600 hover:border-slate-500 hover:text-slate-300'
                            }`}
                          >
                            {on ? '●' : '·'}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                )}

                {resolvedRows.map(({ inst, timbre }) => (
                  <tr key={inst.id} className="hover:bg-[#111827]/50">
                    <td className="sticky left-0 z-10 bg-[#0d1320] border-r border-[#1e293b] px-2.5 py-2">
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="font-medium text-slate-200 truncate max-w-[96px] sm:max-w-[112px]" title={inst.nameZh}>
                          {inst.nameZh}
                        </span>
                        <button
                          type="button"
                          onClick={() => void playInstrumentPreview(inst, timbre)}
                          title={`試聽 ${inst.nameZh}`}
                          className="p-1 rounded-md bg-[#151e2e] border border-[#243247] text-amber-300 hover:border-amber-400/60 shrink-0 cursor-pointer"
                        >
                          <Volume2 className="h-3 w-3" />
                        </button>
                      </div>
                    </td>

                    {sections.map((sec, idx) => {
                      const on = sec.instrumentIds.includes(inst.id);
                      const isPlaying = playingIdx === idx;
                      return (
                        <td
                          key={sec.uid}
                          className={`p-1.5 text-center ${isPlaying ? 'bg-sky-500/10' : ''}`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              const nextCount =
                                sec.instrumentIds.length +
                                (!on ? 1 : -1) +
                                (sec.vocalActive ? 1 : 0);
                              onToggleSectionInstrument(sec.uid, inst.id);
                              playSingleEnergyStepPreview(sec.energy, Math.max(1, nextCount));
                            }}
                            title={`${sec.labelZh} — ${inst.nameZh}：${on ? '出場中（點擊關閉留白）' : '休息留白（點擊開啟出場）'}`}
                            className={`w-11 h-7 mx-auto rounded-lg border flex items-center justify-center transition cursor-pointer ${
                              on
                                ? 'bg-amber-400/90 border-amber-300 text-slate-950 font-bold shadow-[0_0_8px_rgba(251,191,36,0.22)]'
                                : 'bg-[#090d16] border-[#1e293b] text-slate-600 hover:border-slate-500 hover:text-slate-300'
                            }`}
                          >
                            {on ? '●' : '·'}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}

                {resolvedRows.length === 0 && isInstrumental && (
                  <tr>
                    <td
                      colSpan={sections.length + 1}
                      className="px-4 py-3 text-center text-slate-500"
                    >
                      在左側挑選加入樂器後，此處會自動列出每樣樂器在各段落的出場開關矩陣
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
