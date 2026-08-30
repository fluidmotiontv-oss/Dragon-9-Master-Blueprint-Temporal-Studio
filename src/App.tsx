import React, { useState, useEffect } from 'react';
import { ClockVisualizer } from './components/ClockVisualizer';
import { BlueprintManifestViewer } from './components/BlueprintManifestViewer';
import { DawnMediaAutomation } from './components/DawnMediaAutomation';
import { EconomicSplitEngine } from './components/EconomicSplitEngine';
import { ScraperCompilerStudio } from './components/ScraperCompilerStudio';
import { SovereignISPStudio } from './components/SovereignISPStudio';
import { Dragon9TimeState, MasterBlueprintSchema } from './types';
import { calculateDragon9Time, convertUtcToDTime } from './lib/dragon9Engine';
import { Clock, Code, Tv, DollarSign, FileSearch, Wifi, Flame, ShieldCheck, Compass, Sparkles, Layers } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'clock' | 'blueprint' | 'media' | 'economic' | 'compiler' | 'isp'>('clock');
  const [currentTimeState, setCurrentTimeState] = useState<Dragon9TimeState>(calculateDragon9Time());
  const [blueprintData, setBlueprintData] = useState<MasterBlueprintSchema | null>(null);

  useEffect(() => {
    // Continuous live ticker for primary D-Time engine header
    const interval = setInterval(() => {
      setCurrentTimeState(calculateDragon9Time(new Date()));
    }, 500);

    // Fetch initial master blueprint manifest from backend server API
    fetch('/api/dragon9/manifest')
      .then((res) => res.json())
      .then((data) => setBlueprintData(data))
      .catch((err) => console.error('Failed loading manifest:', err));

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-amber-500 selection:text-slate-950">
      {/* Top Telemetry Header */}
      <header className="border-b border-slate-800/80 bg-slate-900/90 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-tr from-amber-500 to-rose-500 rounded-xl text-slate-950 font-black shadow-[0_0_15px_rgba(245,158,11,0.3)]">
              D9
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-100 flex items-center gap-2">
                Dragon 9 Master Studio
                <span className="text-[10px] font-mono px-2 py-0.5 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-full">
                  v1.0.0
                </span>
              </h1>
              <p className="text-xs text-slate-400">Sovereign 54m Operational Engine & System Architecture</p>
            </div>
          </div>

          {/* Quick Telemetry Indicators: Standard D-Time Primary & Wall Clock Reference */}
          <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono">
            {/* PRIMARY OPERATIONAL D-TIME */}
            <div className="bg-amber-950/50 border border-amber-500/50 px-3.5 py-1.5 rounded-xl flex items-center gap-2 shadow-[0_0_12px_rgba(245,158,11,0.15)]">
              <Compass className="w-4 h-4 text-amber-400 animate-pulse" />
              <div className="flex flex-col">
                <span className="text-[9px] uppercase font-sans font-extrabold text-amber-400 tracking-wider">Primary D-Time</span>
                <span className="text-amber-200 font-bold text-sm leading-tight">{currentTimeState.fullDtimeString}</span>
              </div>
            </div>

            {/* 720m CYCLE CADENCE */}
            <div className="bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-800 flex items-center gap-1.5">
              <span className="text-[10px] text-slate-500 font-sans">720m Cadence:</span>
              <span className="text-cyan-300 font-bold">{currentTimeState.cycleMinute.toFixed(1)}m</span>
              <span className="text-slate-600">/ 720m</span>
            </div>

            {/* SECONDARY SOLAR NORM TIME (FOR SHOW / REFERENCE ONLY) */}
            <div className="bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800/80 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-slate-300 font-medium">{currentTimeState.solarNormTime}</span>
              <span className="text-[10px] font-sans text-slate-500">(Reference)</span>
            </div>

            {currentTimeState.isApexActive && (
              <div className="bg-rose-950/80 border border-rose-500/50 text-rose-300 px-3 py-1.5 rounded-xl font-bold flex items-center gap-1 animate-pulse">
                <Flame className="w-3.5 h-3.5" /> APEX ACTIVE
              </div>
            )}

            <div className="bg-emerald-950/50 border border-emerald-500/30 text-emerald-300 px-2.5 py-1.5 rounded-xl flex items-center gap-1 text-[11px]">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>0.00ms Drift</span>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Sub-Header */}
      <nav className="border-b border-slate-800 bg-slate-900/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex overflow-x-auto space-x-2 py-2">
          <button
            onClick={() => setActiveTab('clock')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 whitespace-nowrap transition-all ${
              activeTab === 'clock'
                ? 'bg-amber-500 text-slate-950 shadow-[0_0_12px_rgba(245,158,11,0.3)]'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Clock className="w-4 h-4" /> Live Clock & Telemetry
          </button>

          <button
            onClick={() => setActiveTab('blueprint')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 whitespace-nowrap transition-all ${
              activeTab === 'blueprint'
                ? 'bg-amber-500 text-slate-950 shadow-[0_0_12px_rgba(245,158,11,0.3)]'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Code className="w-4 h-4" /> Master Blueprint Manifest
          </button>

          <button
            onClick={() => setActiveTab('media')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 whitespace-nowrap transition-all ${
              activeTab === 'media'
                ? 'bg-amber-500 text-slate-950 shadow-[0_0_12px_rgba(245,158,11,0.3)]'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Tv className="w-4 h-4" /> Dawn Media & TV Deck
          </button>

          <button
            onClick={() => setActiveTab('economic')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 whitespace-nowrap transition-all ${
              activeTab === 'economic'
                ? 'bg-amber-500 text-slate-950 shadow-[0_0_12px_rgba(245,158,11,0.3)]'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <DollarSign className="w-4 h-4" /> 90 / 9 / 1 Economic Engine
          </button>

          <button
            onClick={() => setActiveTab('compiler')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 whitespace-nowrap transition-all ${
              activeTab === 'compiler'
                ? 'bg-amber-500 text-slate-950 shadow-[0_0_12px_rgba(245,158,11,0.3)]'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <FileSearch className="w-4 h-4" /> Scraper & Compiler
          </button>

          <button
            onClick={() => setActiveTab('isp')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 whitespace-nowrap transition-all ${
              activeTab === 'isp'
                ? 'bg-amber-500 text-slate-950 shadow-[0_0_12px_rgba(245,158,11,0.3)]'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Wifi className="w-4 h-4" /> Sovereign ISP Studio
          </button>
        </div>
      </nav>

      {/* Main Content Viewport */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {activeTab === 'clock' && (
          <ClockVisualizer onTimeStateChange={(st) => setCurrentTimeState(st)} />
        )}

        {activeTab === 'blueprint' && blueprintData && (
          <BlueprintManifestViewer blueprint={blueprintData} />
        )}

        {activeTab === 'media' && (
          <DawnMediaAutomation timeState={currentTimeState} />
        )}

        {activeTab === 'economic' && (
          <EconomicSplitEngine />
        )}

        {activeTab === 'compiler' && (
          <ScraperCompilerStudio />
        )}

        {activeTab === 'isp' && (
          <SovereignISPStudio />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>Dragon 9 Core Mathematical & Temporal Engine &copy; 2026 Sovereign Architecture</span>
          <span className="font-mono text-slate-400">1,440 Daily Minutes | 12×54m Standard Hours | 36m Symmetrical Apex</span>
        </div>
      </footer>
    </div>
  );
}
