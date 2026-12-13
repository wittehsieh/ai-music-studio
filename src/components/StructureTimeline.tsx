import React from 'react';
import { ArrowDown, ArrowUp, Plus, RotateCcw, Trash2, Volume2, X } from 'lucide-react';
import { INSTRUMENT_MAP } from '../data/instruments';
import { SECTION_PRESETS } from '../data/rhythmAndSpace';
import { playInstrumentPreview } from '../audio/InstrumentPlayer';
import { SectionEnergy, SelectedInstrument, SongSection } from '../types/music';

const ENERGY_LABELS: Array<{ key: SectionEnergy; label: string }> = [
  { key: 'quiet', label: '安靜留白' },
  { key: 'medium', label: '平穩律動' },
  { key: 'building', label: '漸強蓄力' },
  { key: 'explosive', label: '全能爆發' },
];

interface SectionRowProps {
  section: SongSection;
  index: number;
  total: number;
  activeInstruments: SelectedInstrument[];
  onChangeEnergy: (uid: string, energy: SectionEnergy) => void;
  onRemoveInstFromSection: (uid: string, instId: string) => void;
  onAddInstToSection: (uid: string, instId: string) => void;
  onChangeCustomCue: (uid: string, cue: string) => void;
  onMove: (index: number, dir: -1 | 1) => void;
  onDelete: (uid: string) => void;
}

function SectionRow({
  section,
  index,
  total,
  activeInstruments,
  onChangeEnergy,
  onRemoveInstFromSection,
  onAddInstToSection,
  onChangeCustomCue,
  onMove,
  onDelete,
}: SectionRowProps) {
  const addableFromRecipe = activeInstruments.filter(
    (a) => !section.instrumentIds.includes(a.instrumentId)
  );

  return (
    <div className="rounded-xl border border-[#1e293b] bg-[#0d1320] p-2.5 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded-md bg-[#162032] font-mono text-xs font-semibold text-sky-300">
            [{section.tag}]
          </span>
          <span className="text-xs text-slate-400">{section.labelZh}</span>
        </div>

        <div className="flex items-center gap-1">
          <select
            value={section.energy}
            onChange={(e) => onChangeEnergy(section.uid, e.target.value as SectionEnergy)}
            className="rounded-lg bg-[#131b29] border border-[#1e293b] px-2 py-1 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
          >
            {ENERGY_LABELS.map((en) => (
              <option key={en.key} value={en.key}>
                {en.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            disabled={index === 0}
            onClick={() => onMove(index, -1)}
            className="p-1 rounded text-slate-400 hover:text-white disabled:opacity-30 cursor-pointer"
            title="上移"
          >
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={index === total - 1}
            onClick={() => onMove(index, 1)}
            className="p-1 rounded text-slate-400 hover:text-white disabled:opacity-30 cursor-pointer"
            title="下移"
          >
            <ArrowDown className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(section.uid)}
            className="p-1 rounded text-slate-500 hover:text-rose-400 cursor-pointer"
            title="刪除此段落"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Spotlighted Instruments & Optional Cue */}
      <div className="flex flex-wrap items-center gap-1.5">
        {section.instrumentIds.map((instId) => {
          const inst = INSTRUMENT_MAP.get(instId);
          if (!inst) return null;
          return (
            <div
              key={instId}
              className="inline-flex items-center rounded-md bg-amber-500/15 border border-amber-500/40 text-xs text-amber-200 overflow-hidden"
            >
              <button
                type="button"
                onClick={() => onRemoveInstFromSection(section.uid, instId)}
                className="px-2 py-0.5 flex items-center gap-1 hover:opacity-80 cursor-pointer"
                title="點擊移除此段指定樂器"
              >
                <span>{inst.nameZh}</span>
                <X className="h-3 w-3 opacity-70" />
              </button>
              <button
                type="button"
                onClick={() => void playInstrumentPreview(inst)}
                className="px-1.5 py-0.5 border-l border-amber-500/30 bg-black/20 hover:bg-black/40 text-amber-300 cursor-pointer"
                title={`試聽 ${inst.nameZh}`}
              >
                <Volume2 className="h-3 w-3" />
              </button>
            </div>
          );
        })}

        {addableFromRecipe.length > 0 && (
          <select
            value=""
            onChange={(e) => {
              if (e.target.value) onAddInstToSection(section.uid, e.target.value);
            }}
            className="rounded-md bg-[#131b29] border border-dashed border-[#293852] px-2 py-0.5 text-[11px] text-slate-400 hover:text-slate-200 focus:outline-none cursor-pointer"
          >
            <option value="">＋點選指定此段樂器</option>
            {addableFromRecipe.map((sel) => {
              const inst = INSTRUMENT_MAP.get(sel.instrumentId);
              return inst ? (
                <option key={inst.id} value={inst.id}>
                  {inst.nameZh}
                </option>
              ) : null;
            })}
          </select>
        )}

        <input
          type="text"
          value={section.customCue ?? ''}
          onChange={(e) => onChangeCustomCue(section.uid, e.target.value)}
          placeholder="局部補充（如：耳語 whispered、抽掉鼓組）"
          className="flex-1 min-w-[160px] rounded-md bg-[#111827] border border-[#1e293b] px-2 py-0.5 text-xs text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-sky-500/50"
        />
      </div>
    </div>
  );
}

interface StructureTimelineProps {
  enabled: boolean;
  sections: SongSection[];
  activeInstruments: SelectedInstrument[];
  onToggleEnabled: (enabled: boolean) => void;
  onResetToAuto: () => void;
  onAddSection: (tag: string, labelZh: string) => void;
  onChangeEnergy: (uid: string, energy: SectionEnergy) => void;
  onRemoveInstFromSection: (uid: string, instId: string) => void;
  onAddInstToSection: (uid: string, instId: string) => void;
  onChangeCustomCue: (uid: string, cue: string) => void;
  onMoveSection: (index: number, dir: -1 | 1) => void;
  onDeleteSection: (uid: string) => void;
}

export const StructureTimeline: React.FC<StructureTimelineProps> = ({
  enabled,
  sections,
  activeInstruments,
  onToggleEnabled,
  onResetToAuto,
  onAddSection,
  onChangeEnergy,
  onRemoveInstFromSection,
  onAddInstToSection,
  onChangeCustomCue,
  onMoveSection,
  onDeleteSection,
}) => {
  return (
    <div className="rounded-2xl border border-[#1e293b] bg-[#111827] px-4 py-3 space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-sm font-medium text-slate-100">自訂歌曲段落時間軸</div>
          <div className="text-xs text-slate-400">
            {enabled
              ? '已開啟自訂段落：可點選為各段落指定主導／獨奏樂器與能量起伏'
              : '未開啟時，系統將依目前曲風自動生成最佳起承轉合段落'}
          </div>
        </div>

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

      {enabled && (
        <div className="pt-2 border-t border-[#1e293b] space-y-2.5">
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
              <span>套用曲風預設段落</span>
            </button>
          </div>

          <div className="space-y-2">
            {sections.map((sec, idx) => (
              <SectionRow
                key={sec.uid}
                section={sec}
                index={idx}
                total={sections.length}
                activeInstruments={activeInstruments}
                onChangeEnergy={onChangeEnergy}
                onRemoveInstFromSection={onRemoveInstFromSection}
                onAddInstToSection={onAddInstToSection}
                onChangeCustomCue={onChangeCustomCue}
                onMove={onMoveSection}
                onDelete={onDeleteSection}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
