import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { CompiledPromptResult } from '../engine/promptCompiler';

interface PromptOutputProps {
  format: 'suno' | 'lyria';
  compiled: CompiledPromptResult;
  onChangeFormat: (fmt: 'suno' | 'lyria') => void;
}

export const PromptOutput: React.FC<PromptOutputProps> = ({
  format,
  compiled,
  onChangeFormat,
}) => {
  const [copiedField, setCopiedField] = useState<'style' | 'struct' | 'lyria' | null>(null);

  const handleCopy = async (text: string, field: 'style' | 'struct' | 'lyria') => {
    let ok = false;
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        ok = true;
      } catch {
        ok = false;
      }
    }
    if (!ok) {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        ta.setAttribute('readonly', '');
        document.body.appendChild(ta);
        ta.select();
        ta.setSelectionRange(0, text.length);
        ok = document.execCommand('copy');
        document.body.removeChild(ta);
      } catch {
        ok = false;
      }
    }
    if (ok) {
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 1600);
    }
  };

  return (
    <div className="rounded-2xl border border-[#1e293b] bg-[#111827] p-4 space-y-3">
      {/* Format Switcher & Chinese Recipe Summary */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-sm font-semibold text-slate-100">即時 AI 音樂詠唱詞</div>

        <div className="inline-flex rounded-lg border border-[#1e293b] bg-[#0b0f17] p-0.5 text-xs">
          <button
            type="button"
            onClick={() => onChangeFormat('suno')}
            className={`px-2.5 py-1 rounded-md transition cursor-pointer ${
              format === 'suno'
                ? 'bg-[#1e293b] text-emerald-300 font-medium'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Suno / Udio 雙框
          </button>
          <button
            type="button"
            onClick={() => onChangeFormat('lyria')}
            className={`px-2.5 py-1 rounded-md transition cursor-pointer ${
              format === 'lyria'
                ? 'bg-[#1e293b] text-emerald-300 font-medium'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Google Lyria 3.5
          </button>
        </div>
      </div>

      {/* 1-Line Plain Chinese Confirmation */}
      <div className="text-xs text-slate-400 bg-[#0d1320] border border-[#1e293b] rounded-lg px-3 py-2">
        {compiled.summaryZh}
      </div>

      {format === 'suno' ? (
        <div className="space-y-2.5">
          {/* Style of Music Box */}
          <div className="rounded-xl bg-[#0b0f17] border border-[#1e293b] p-3 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">
                1. Style of Music（貼入曲風與音色欄位）
              </span>
              <button
                type="button"
                onClick={() => void handleCopy(compiled.sunoStyle, 'style')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500 text-slate-950 text-xs font-semibold hover:bg-emerald-400 transition cursor-pointer"
              >
                {copiedField === 'style' ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>已複製</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>複製 Style</span>
                  </>
                )}
              </button>
            </div>
            <div className="font-mono text-xs text-slate-200 leading-relaxed select-all break-words">
              {compiled.sunoStyle}
            </div>
          </div>

          {/* Structure / Lyrics Metatags Box */}
          <div className="rounded-xl bg-[#0b0f17] border border-[#1e293b] p-3 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">
                2. Structure Metatags（貼入歌詞／段落欄位）
              </span>
              <button
                type="button"
                onClick={() => void handleCopy(compiled.sunoStructure, 'struct')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#162032] border border-[#2a3954] text-slate-200 text-xs font-medium hover:border-emerald-400/60 transition cursor-pointer"
              >
                {copiedField === 'struct' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    <span className="text-emerald-300">已複製</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>複製段落標籤</span>
                  </>
                )}
              </button>
            </div>
            <pre className="font-mono text-xs text-slate-300 leading-relaxed whitespace-pre-wrap select-all">
              {compiled.sunoStructure}
            </pre>
          </div>
        </div>
      ) : (
        <div className="rounded-xl bg-[#0b0f17] border border-[#1e293b] p-3 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">
              Google Lyria 3.5 自然語言完整編曲描述
            </span>
            <button
              type="button"
              onClick={() => void handleCopy(compiled.lyriaPrompt, 'lyria')}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-500 text-slate-950 text-xs font-semibold hover:bg-emerald-400 transition cursor-pointer"
            >
              {copiedField === 'lyria' ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>已複製</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>複製 Prompt</span>
                </>
              )}
            </button>
          </div>
          <div className="font-mono text-xs text-slate-200 leading-relaxed select-all">
            {compiled.lyriaPrompt}
          </div>
        </div>
      )}
    </div>
  );
};
