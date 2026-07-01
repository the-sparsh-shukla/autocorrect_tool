import { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  ChevronRight,
  CircleSlash2,
  Clock3,
  Sparkles,
  Trash2,
  Undo2,
} from 'lucide-react';
import CorrectionCard from './components/CorrectionCard';
import { AutocorrectResult, Correction, CorrectionMode } from './types';

const SAMPLE_PRESETS: Array<{ label: string; text: string; mode: CorrectionMode }> = [
  {
    label: 'Grammar & Spelling',
    text: "There is some apples and orange on the table, but I doesn't wants them.",
    mode: 'standard' as CorrectionMode,
  },
  {
    label: 'Professional',
    text: "hey folks, let's catch up and talk about the project stuff tomorrow morning. cheers",
    mode: 'professional' as CorrectionMode,
  },
  {
    label: 'Friendly Casual',
    text: 'With reference to your query, we are pleased to confirm that the changes have been deployed.',
    mode: 'casual' as CorrectionMode,
  },
  {
    label: 'Concise',
    text: 'It is extremely important that we should keep in mind the fact that simpler code is better.',
    mode: 'concise' as CorrectionMode,
  },
];

const MODE_COPY: Record<CorrectionMode, { label: string; description: string }> = {
  standard: {
    label: 'Standard',
    description: 'Balanced proofreading for spelling, grammar, and punctuation.',
  },
  professional: {
    label: 'Professional',
    description: 'Sharper phrasing for work notes, updates, and formal messages.',
  },
  casual: {
    label: 'Casual',
    description: 'Relaxed rewrites that still read naturally and cleanly.',
  },
  concise: {
    label: 'Concise',
    description: 'Trim the extra words and keep the meaning tight.',
  },
};

export default function App() {
  const [text, setText] = useState('');
  const [mode, setMode] = useState<CorrectionMode>('standard');
  const [result, setResult] = useState<AutocorrectResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<string[]>([]);
  const [howItWorksTab, setHowItWorksTab] = useState<'flow' | 'payload' | 'repair'>('flow');

  const activeMode = MODE_COPY[mode];

  const handleCheckText = async () => {
    if (!text.trim()) {
      setError('Write or paste text before checking it.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/autocorrect', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text, mode }),
      });

      if (!response.ok) {
        throw new Error(`Server returned status: ${response.status}`);
      }

      const data: AutocorrectResult = await response.json();
      setResult(data);
      setHistory((prev) => [...prev, text]);
    } catch (err: any) {
      console.error('Autocorrect check failed:', err);
      setError(err.message || 'Could not reach the backend. Check your network or server status.');
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptCorrection = (correction: Correction) => {
    setHistory((prev) => [...prev, text]);

    setText((prevText) => {
      const index = correction.startIndex;

      if (typeof index === 'number' && index >= 0 && index < prevText.length) {
        const left = prevText.substring(0, index);
        const right = prevText.substring(index);

        if (right.startsWith(correction.original)) {
          return left + correction.corrected + right.substring(correction.original.length);
        }
      }

      return prevText.replace(correction.original, correction.corrected);
    });

    if (result) {
      setResult({
        ...result,
        corrections: result.corrections.filter((item) => item.id !== correction.id),
      });
    }
  };

  const handleIgnoreCorrection = (id: string) => {
    if (result) {
      setResult({
        ...result,
        corrections: result.corrections.filter((item) => item.id !== id),
      });
    }
  };

  const handleAcceptAll = () => {
    if (!result || result.corrections.length === 0) return;
    setHistory((prev) => [...prev, text]);
    setText(result.correctedText);
    setResult({
      ...result,
      corrections: [],
    });
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const previous = history[history.length - 1];
    setText(previous);
    setHistory((prev) => prev.slice(0, -1));
    setResult(null);
  };

  const handleClear = () => {
    setText('');
    setResult(null);
    setError(null);
  };

  const correctionsCount = result?.corrections.length ?? 0;

  return (
    <div className="min-h-screen text-slate-100 app-shell" id="app-wrapper">
      <header className="app-header" id="header">
        <div className="flex items-center gap-3">
          <div className="brand-mark flex h-10 w-10 items-center justify-center rounded-2xl text-sm font-black text-slate-950 shadow-lg shadow-cyan-500/20">
            A
          </div>
          <div>
            <span className="block text-sm font-semibold uppercase tracking-[0.2em] text-slate-200">Autocorrect Tool</span>
            <span className="block text-[11px] text-slate-400">Sharper text, fewer rewrites.</span>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs font-medium">
          <span className="status-pill">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Server online
          </span>
        </div>
      </header>

      <main className="app-main" id="main-content">
        <section className="space-y-5 lg:col-span-7" id="editor-workspace">
          <div className="hero-panel">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="max-w-2xl space-y-2">
                <p className="section-eyebrow">Proofreading workspace</p>
                <h1 className="text-3xl font-semibold tracking-tight text-slate-50 md:text-4xl">
                  Tight edits, cleaner tone, and a workflow that stays out of the way.
                </h1>
                <p className="max-w-xl text-sm leading-7 text-slate-300 md:text-base">
                  Paste text, choose a voice, and review suggestions one at a time or all at once.
                </p>
              </div>

              <div className="hidden items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-xs text-slate-300 sm:flex">
                <Clock3 className="h-4 w-4 text-cyan-300" />
                Fast, local first pass
              </div>
            </div>
          </div>

          <div className="mode-strip" id="mode-tabs">
            {(['standard', 'professional', 'casual', 'concise'] as CorrectionMode[]).map((item) => (
              <button
                key={item}
                onClick={() => setMode(item)}
                className={`mode-button ${mode === item ? 'mode-button-active' : ''}`}
                id={`mode-tab-${item}`}
              >
                <span className="block text-[10px] uppercase tracking-[0.24em] text-inherit opacity-70">
                  {MODE_COPY[item].label}
                </span>
                <span className="mt-1 block text-xs text-slate-300">{MODE_COPY[item].description}</span>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4" id="presets">
            {SAMPLE_PRESETS.map((preset, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setText(preset.text);
                  setMode(preset.mode);
                  setResult(null);
                  setError(null);
                }}
                className="preset-card"
                id={`preset-${idx}`}
              >
                <div className="font-medium text-slate-100">{preset.label}</div>
                <div className="mt-2 line-clamp-2 min-h-[2.5rem] text-slate-500">{preset.text}</div>
              </button>
            ))}
          </div>

          <div className="editor-shell" id="writer-container">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 text-xs text-slate-400 md:px-5">
              <div className="flex items-center gap-2 font-medium text-slate-200">
                <span className="h-2 w-2 rounded-full bg-cyan-300 shadow-[0_0_16px_rgba(103,232,249,0.55)]" />
                Writing board
              </div>
              <div className="flex items-center gap-4">
                <span>{text.length} characters</span>
                {history.length > 0 && (
                  <button
                    onClick={handleUndo}
                    className="inline-flex items-center gap-1 text-slate-200 transition-colors hover:text-white"
                    id="undo-action"
                  >
                    <Undo2 className="h-3.5 w-3.5 text-cyan-300" />
                    Undo
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-3 p-4 md:p-5">
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Paste a draft, email, caption, or paragraph to polish."
                className="writer-input"
                id="text-input"
              />

              {error && (
                <div className="inline-flex items-start gap-2 rounded-xl border border-rose-500/20 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
                  <span>{error}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-2">
                <button
                  onClick={handleClear}
                  disabled={!text}
                  className="icon-button"
                  title="Clear writing board"
                  id="clear-btn"
                >
                  <Trash2 className="h-4 w-4" />
                </button>

                <button
                  onClick={handleCheckText}
                  disabled={loading || !text.trim()}
                  className={`primary-button ${loading || !text.trim() ? 'cursor-not-allowed opacity-55' : ''}`}
                  id="check-btn"
                >
                  {loading ? (
                    <span className="animate-pulse">Checking...</span>
                  ) : (
                    <>
                      Review text
                      <ChevronRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          <div className="note-panel" id="student-brief">
            <p className="text-xs uppercase tracking-[0.22em] text-slate-400">Connection</p>
            <p className="mt-2 text-sm leading-6 text-slate-300">
              The client sends your draft to <span className="text-slate-50">/api/autocorrect</span>, and the server returns structured corrections without exposing credentials in the browser.
            </p>
          </div>
        </section>

        <section className="space-y-5 lg:col-span-5" id="insights-panel">
          <div className="panel-shell" id="cards-container">
            <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <h2 className="text-sm font-semibold text-white">Suggestions</h2>
                <p className="text-xs text-slate-400">Accept changes one by one or clear the deck in a single pass.</p>
              </div>
              {result && result.corrections.length > 0 && (
                <button onClick={handleAcceptAll} className="secondary-button" id="accept-all">
                  Accept all ({correctionsCount})
                </button>
              )}
            </div>

            <div className="mt-4 min-h-[20rem] max-h-[32rem] space-y-4 overflow-y-auto pr-1" id="suggestions-list">
              {loading ? (
                <div className="empty-state">
                  <div className="spinner-ring" />
                  <span>Analyzing text</span>
                </div>
              ) : result ? (
                result.corrections.length === 0 ? (
                  <div className="empty-state text-center py-12">
                    <Check className="h-9 w-9 text-emerald-300" />
                    <h3 className="text-base font-semibold text-slate-100">Nothing else to fix</h3>
                    <p className="max-w-[18rem] text-sm text-slate-400">
                      The current draft is already clean enough to ship.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {result.corrections.map((corr) => (
                      <CorrectionCard
                        key={corr.id}
                        correction={corr}
                        onAccept={handleAcceptCorrection}
                        onIgnore={handleIgnoreCorrection}
                      />
                    ))}
                  </div>
                )
              ) : (
                <div className="empty-state text-center py-12">
                  <Sparkles className="h-5 w-5 text-cyan-300" />
                  <h3 className="text-sm font-medium text-slate-100">Ready when you are</h3>
                  <p className="max-w-[16rem] text-sm text-slate-400">
                    Add text and choose a mode to generate corrections.
                  </p>
                </div>
              )}
            </div>

            {result && !loading && (
              <div className="grid grid-cols-3 gap-3 border-t border-white/10 pt-4 text-xs">
                <div className="metric-card">
                  <span>Health</span>
                  <strong>{result.healthScore}%</strong>
                </div>
                <div className="metric-card">
                  <span>Readability</span>
                  <strong className="truncate">{result.readabilityScore}</strong>
                </div>
                <div className="metric-card">
                  <span>Tone</span>
                  <strong className="truncate" title={result.toneAnalysis}>
                    {result.toneAnalysis}
                  </strong>
                </div>
              </div>
            )}
          </div>

          <div className="panel-shell" id="how-it-works-panel">
            <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <h2 className="text-sm font-semibold text-white">Flow</h2>
                <p className="text-xs text-slate-400">A compact view of how text moves through the app.</p>
              </div>

              <div className="segmented-control" id="explain-tabs">
                {(['flow', 'payload', 'repair'] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setHowItWorksTab(tab)}
                    className={`segmented-button ${howItWorksTab === tab ? 'segmented-button-active' : ''}`}
                    id={`explain-tab-${tab}`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4 text-sm leading-6 text-slate-300" id="explain-content">
              {howItWorksTab === 'flow' && (
                <div className="space-y-3">
                  <div className="flow-step">
                    <ArrowRight className="h-4 w-4 shrink-0 text-cyan-300" />
                    <p>Draft text and choose a tone.</p>
                  </div>
                  <div className="flow-step">
                    <ArrowRight className="h-4 w-4 shrink-0 text-cyan-300" />
                    <p>The server returns structured corrections and a cleaned version.</p>
                  </div>
                  <div className="flow-step">
                    <ArrowRight className="h-4 w-4 shrink-0 text-cyan-300" />
                    <p>Apply the edits you want and keep the rest of the draft intact.</p>
                  </div>
                </div>
              )}

              {howItWorksTab === 'payload' && (
                <div className="space-y-3">
                  <p className="text-slate-300">Request payload preview.</p>
                  <pre className="payload-code">
{`{
  "text": "${text ? (text.length > 50 ? `${text.substring(0, 47)}...` : text) : 'Writing context here...'}",
  "mode": "${mode}"
}`}
                  </pre>
                </div>
              )}

              {howItWorksTab === 'repair' && (
                <div className="space-y-3">
                  <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-4">
                    <CircleSlash2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                    <div>
                      <p className="font-medium text-slate-100">Edits stay local.</p>
                      <p className="text-sm text-slate-400">Accepted suggestions update the selected span instead of reflowing the whole draft.</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="app-footer" id="footer">
        <span>Autocorrect Tool</span>
        <span>Express API + Vite + Gemini</span>
      </footer>
    </div>
  );
}