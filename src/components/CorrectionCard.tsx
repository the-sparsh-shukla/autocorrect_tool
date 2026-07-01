import React from 'react';
import { ArrowRight, Check, X } from 'lucide-react';
import { Correction } from '../types';

interface CorrectionCardProps {
  correction: Correction;
  onAccept: (correction: Correction) => void;
  onIgnore: (id: string) => void;
}

export default function CorrectionCard({ correction, onAccept, onIgnore }: CorrectionCardProps) {
  const getCategoryStyles = (type: string) => {
    switch (type) {
      case 'spelling':
        return {
          label: 'Spelling',
          color: 'text-rose-200 bg-rose-400/10 border-rose-400/15',
        };
      case 'grammar':
        return {
          label: 'Grammar',
          color: 'text-amber-200 bg-amber-400/10 border-amber-400/15',
        };
      case 'punctuation':
        return {
          label: 'Punctuation',
          color: 'text-sky-200 bg-sky-400/10 border-sky-400/15',
        };
      case 'style':
      case 'fluency':
        return {
          label: 'Style & Tone',
          color: 'text-cyan-200 bg-cyan-400/10 border-cyan-400/15',
        };
      default:
        return {
          label: 'Correction',
          color: 'text-slate-300 bg-white/5 border-white/10',
        };
    }
  };

  const badge = getCategoryStyles(correction.type);

  return (
    <div
      className="rounded-2xl border border-white/10 bg-slate-950/60 p-4 text-sm text-slate-200 shadow-[0_12px_30px_rgba(15,23,42,0.2)] transition duration-200 hover:-translate-y-0.5 hover:border-white/20"
      id={`correction-card-${correction.id}`}
    >
      <div className="flex items-center justify-between gap-3">
        <span className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.25em] ${badge.color}`}>
          {badge.label}
        </span>
        <button
          onClick={() => onIgnore(correction.id)}
          className="rounded-lg p-1 text-slate-500 transition-colors hover:bg-white/5 hover:text-slate-200"
          title="Ignore correction"
          id={`ignore-btn-${correction.id}`}
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-slate-400 line-through">
            {correction.original}
          </span>
          <ArrowRight className="h-3.5 w-3.5 text-slate-500" />
          <span className="rounded-full border border-emerald-400/15 bg-emerald-400/10 px-2.5 py-1 font-medium text-emerald-100">
            {correction.corrected}
          </span>
        </div>
        <p className="text-xs leading-6 text-slate-400">
          {correction.explanation}
        </p>
      </div>

      <button
        onClick={() => onAccept(correction)}
        className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-slate-100 transition-colors hover:bg-white/10 active:scale-[0.99]"
        id={`accept-btn-${correction.id}`}
      >
        <Check className="w-3.5 h-3.5 text-emerald-300" />
        Accept suggestion
      </button>
    </div>
  );
}
