import React, { useState } from 'react';
import { FileSearch, Sparkles, Check, Download, AlertCircle, RefreshCw, FileText } from 'lucide-react';

export const ScraperCompilerStudio: React.FC = () => {
  const [inputText, setInputText] = useState<string>(`# Sample Repository Scrape Input
1. Core Mathematical & Temporal Engine (Dragon 9)
Total Daily Allocation = 1440 Minutes
12 Standard Hours x 54 Minutes = 648 Minutes
1 Transition Segment (13th Space) = Variable / Open Transition
2 Symmetrical Apex Wedges x 18 Minutes = 36 Minutes
Midday Apex: 711.0m to 729.0m
Midnight Apex: 1431.0m to 1440m / 0m to 9.0m

2. Platform Stack Inventory
System Layer: Temporal Engine (dragon9-clock.js)
Frontend Framework: React / Vite
Media Automation: Dawn Engine & TV Deck
Data Storage: Encrypted Vaults
Economic Logic: 90/9/1 Sovereign Split
`);

  const [additionalNotes, setAdditionalNotes] = useState<string>('');
  const [isCompiling, setIsCompiling] = useState(false);
  const [compiledResult, setCompiledResult] = useState<any | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleCompile = async () => {
    setIsCompiling(true);
    setErrorMsg(null);

    try {
      const response = await fetch('/api/dragon9/compile-doc', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          markdownText: inputText,
          customNotes: additionalNotes
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to compile blueprint');
      }

      setCompiledResult(data);
    } catch (err: any) {
      setErrorMsg(err.message || 'Error executing document compilation');
    } finally {
      setIsCompiling(false);
    }
  };

  const handleDownloadCompiled = () => {
    if (!compiledResult) return;
    const blob = new Blob([JSON.stringify(compiledResult, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dragon9-compiled-master-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 rounded-full flex items-center gap-1">
              <FileSearch className="w-3.5 h-3.5" /> Scraper & Blueprint Aggregator
            </span>
          </div>
          <h3 className="text-xl font-bold text-slate-100">Markdown Docs & Repository Compiler</h3>
          <p className="text-slate-400 text-xs">Extracts temporal formulas, system layers, and API hooks into a unified master blueprint</p>
        </div>
      </div>

      {/* Main Grid: Input Form vs Output Results */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        {/* Left Column: Input text area */}
        <div className="space-y-4">
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-300 block mb-1">
              Raw Repository Specs / Markdown Docs
            </label>
            <textarea
              rows={10}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Paste scraped markdown docs, codebase notes, or architectural specs..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs font-mono text-slate-200 focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-300 block mb-1">
              Additional Custom Directives (Optional)
            </label>
            <input
              type="text"
              value={additionalNotes}
              onChange={(e) => setAdditionalNotes(e.target.value)}
              placeholder="e.g. Include custom broadcast schedule hooks and midnight crossover tests..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs font-mono text-slate-200 focus:outline-none focus:border-cyan-500"
            />
          </div>

          <button
            onClick={handleCompile}
            disabled={isCompiling}
            className="w-full py-3 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all shadow-[0_0_15px_rgba(6,182,212,0.3)] disabled:opacity-50"
          >
            {isCompiling ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" /> Compiling Master Blueprint...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" /> Run Data Scrape & Compile Blueprint
              </>
            )}
          </button>

          {errorMsg && (
            <div className="bg-rose-950/60 border border-rose-500/50 p-3 rounded-xl text-xs text-rose-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" /> {errorMsg}
            </div>
          )}
        </div>

        {/* Right Column: Compiled JSON result */}
        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3 border-b border-slate-800 pb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                <FileText className="w-4 h-4" /> Compiled Output Manifest
              </span>
              {compiledResult && (
                <span className="text-[10px] font-mono px-2 py-0.5 bg-cyan-950 text-cyan-300 border border-cyan-800 rounded uppercase">
                  Source: {compiledResult.source}
                </span>
              )}
            </div>

            {compiledResult ? (
              <pre className="bg-slate-900 p-3 rounded-lg border border-slate-800/80 text-cyan-300 font-mono text-xs overflow-x-auto max-h-80">
                {JSON.stringify(compiledResult.compiledBlueprint, null, 2)}
              </pre>
            ) : (
              <div className="flex flex-col items-center justify-center py-16 text-slate-500 text-xs text-center">
                <FileSearch className="w-8 h-8 mb-2 opacity-40" />
                Click "Run Data Scrape & Compile Blueprint" to generate your unified JSON manifest.
              </div>
            )}
          </div>

          {compiledResult && (
            <button
              onClick={handleDownloadCompiled}
              className="mt-4 w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold rounded-lg text-xs flex items-center justify-center gap-1.5 transition-colors"
            >
              <Download className="w-4 h-4" /> Export Compiled Manifest JSON
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
