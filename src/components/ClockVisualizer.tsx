import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Dragon9TimeState } from '../types';
import {
  calculateDragon9Time,
  convertUtcToDTime,
  TOTAL_DAILY_MINUTES,
  MIDDAY_APEX_START,
  MIDDAY_APEX_END,
  MIDNIGHT_APEX_PART1_START,
  MIDNIGHT_APEX_PART2_END,
  AM_TRANSITION_START,
  PM_TRANSITION_START
} from '../lib/dragon9Engine';
import { Play, Pause, RotateCcw, Zap, Clock, ShieldCheck, Activity, Compass, Flame, Eye, Info } from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
  ReferenceArea,
  ReferenceDot
} from 'recharts';

interface ClockVisualizerProps {
  onTimeStateChange?: (state: Dragon9TimeState) => void;
}

const WaveGraph = React.memo(({ waveData, currentCycleMin }: { waveData: any[], currentCycleMin: number }) => {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={waveData} margin={{ top: 15, right: 25, left: -20, bottom: 5 }}>
        <defs>
          <linearGradient id="energyGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.6} />
            <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.05} />
          </linearGradient>
        </defs>
        <XAxis
          dataKey="minute"
          stroke="#64748b"
          fontSize={10}
          tickLine={false}
          unit="m"
          ticks={[0, 54, 108, 162, 216, 270, 324, 378, 432, 486, 540, 594, 648, 657, 711, 720]}
        />
        <YAxis stroke="#64748b" fontSize={10} domain={[0, 100]} tickLine={false} />
        <Tooltip
          content={({ active, payload }) => {
            if (active && payload && payload.length) {
              const d = payload[0].payload;
              return (
                <div className="bg-slate-950 border border-slate-700 p-2.5 rounded-xl shadow-xl text-xs font-mono">
                  <div className="text-amber-400 font-bold mb-1">Minute {d.minute}m / 720m</div>
                  <div className="text-slate-200">Zone: <span className="text-cyan-300 font-semibold">{d.zone}</span></div>
                  <div className="text-slate-400">Harmonic Cadence: <span className="text-slate-100">{d.energy}%</span></div>
                </div>
              );
            }
            return null;
          }}
        />
        <ReferenceArea {...({ x1: 657, x2: 711, stroke: '#f59e0b', strokeDasharray: '3 3', fill: '#f59e0b', fillOpacity: 0.25 } as any)} />
        <ReferenceArea {...({ x1: 711, x2: 720, stroke: '#f43f5e', fill: '#f43f5e', fillOpacity: 0.45 } as any)} />
        <Area type="monotone" dataKey="energy" stroke="#38bdf8" strokeWidth={2.5} fillOpacity={1} fill="url(#energyGradient)" />
        <ReferenceLine x={Number(currentCycleMin.toFixed(0))} stroke="#f59e0b" strokeWidth={2} strokeDasharray="2 2" />
        <ReferenceDot
          x={Math.round(currentCycleMin / 10) * 10}
          y={waveData.find((p) => p.minute === Math.round(currentCycleMin / 10) * 10)?.energy || 50}
          r={6}
          fill="#f59e0b"
          stroke="#ffffff"
          strokeWidth={2}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}, (prev, next) => {
  return prev.waveData === next.waveData && Math.abs(prev.currentCycleMin - next.currentCycleMin) < 1;
});

export const ClockVisualizer: React.FC<ClockVisualizerProps> = ({ onTimeStateChange }) => {
  const [isSimulated, setIsSimulated] = useState(false);
  const [simulatedMinute, setSimulatedMinute] = useState(715.0); // Default near Midday Apex for demo
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [isPlaying, setIsPlaying] = useState(true);
  const [dialMode, setDialMode] = useState<'720m_dual' | '24h_cycle' | '54m_sector'>('720m_dual');

  const [timeState, setTimeState] = useState<Dragon9TimeState>(calculateDragon9Time());
  const animRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(Date.now());

  useEffect(() => {
    const updateClock = () => {
      const now = Date.now();
      const deltaSec = (now - lastTimeRef.current) / 1000;
      lastTimeRef.current = now;

      if (isSimulated) {
        if (isPlaying) {
          setSimulatedMinute((prev) => {
            const next = prev + (deltaSec * playbackSpeed) / 60;
            return next >= TOTAL_DAILY_MINUTES ? next % TOTAL_DAILY_MINUTES : next;
          });
        }
        const simTotalSec = simulatedMinute * 60;
        const simHours = Math.floor(simTotalSec / 3600) % 24;
        const simMinutes = Math.floor((simTotalSec % 3600) / 60);
        const simSeconds = Math.floor(simTotalSec % 60);
        const simMs = Math.floor((simTotalSec % 1) * 1000);

        const d = new Date();
        d.setHours(simHours, simMinutes, simSeconds, simMs);
        const state = calculateDragon9Time(d);
        setTimeState(state);
        onTimeStateChange?.(state);
      } else {
        const state = calculateDragon9Time(new Date());
        setTimeState(state);
        onTimeStateChange?.(state);
      }

      animRef.current = requestAnimationFrame(updateClock);
    };

    animRef.current = requestAnimationFrame(updateClock);
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [isSimulated, simulatedMinute, isPlaying, playbackSpeed, onTimeStateChange]);

  const jumpTo = (minute: number) => {
    setIsSimulated(true);
    setSimulatedMinute(minute);
  };

  const resetToRealTime = () => {
    setIsSimulated(false);
    setIsPlaying(true);
    setPlaybackSpeed(1);
  };

  // Math constants for SVG dial
  const center = 180;
  const outerRadius = 150;
  const dialRadius = 130;

  /**
   * Convert fractional minute (0 - 1440) to angle in radians.
   * 0m = Midnight = Top (-PI/2)
   * 720m = 12:00 PM Midday = Bottom (+PI/2)
   */
  const minuteToAngle = (min: number) => {
    const normMin = ((min % TOTAL_DAILY_MINUTES) + TOTAL_DAILY_MINUTES) % TOTAL_DAILY_MINUTES;
    const fraction = normMin / TOTAL_DAILY_MINUTES;
    return fraction * 2 * Math.PI - Math.PI / 2;
  };

  const polarToCartesian = (centerX: number, centerY: number, radius: number, angleInRadians: number) => {
    return {
      x: Number((centerX + radius * Math.cos(angleInRadians)).toFixed(3)),
      y: Number((centerY + radius * Math.sin(angleInRadians)).toFixed(3))
    };
  };

  /**
   * Generates a precise SVG arc path between startMin and endMin (clockwise)
   */
  const describeArc = (centerX: number, centerY: number, radius: number, startMin: number, endMin: number) => {
    const startAngle = minuteToAngle(startMin);
    const endAngle = minuteToAngle(endMin);

    const start = polarToCartesian(centerX, centerY, radius, startAngle);
    const end = polarToCartesian(centerX, centerY, radius, endAngle);

    let minuteSpan = endMin - startMin;
    if (minuteSpan < 0) minuteSpan += TOTAL_DAILY_MINUTES;

    const largeArcFlag = minuteSpan > 720 ? "1" : "0";
    const sweepFlag = "1"; // Clockwise

    return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArcFlag} ${sweepFlag} ${end.x} ${end.y}`;
  };

  /**
   * Generates a precise SVG arc path for a 720-minute cycle (0 to 720m)
   */
  const describeArc720 = (centerX: number, centerY: number, radius: number, startMin: number, endMin: number) => {
    const startAngle = (startMin / 720.0) * 2 * Math.PI - Math.PI / 2;
    const endAngle = (endMin / 720.0) * 2 * Math.PI - Math.PI / 2;

    const start = polarToCartesian(centerX, centerY, radius, startAngle);
    const end = polarToCartesian(centerX, centerY, radius, endAngle);

    let minuteSpan = endMin - startMin;
    if (minuteSpan < 0) minuteSpan += 720.0;

    const largeArcFlag = minuteSpan > 360 ? "1" : "0";
    const sweepFlag = "1"; // Clockwise

    return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArcFlag} ${sweepFlag} ${end.x} ${end.y}`;
  };

  const activeMinute = isSimulated ? simulatedMinute : timeState.fractionalDailyMinute;
  const currentHandAngle = minuteToAngle(activeMinute);
  const handEnd = polarToCartesian(center, center, dialRadius - 12, currentHandAngle);

  const isCycleB = timeState.cycleName === 'Cycle B';

  // Generate 720-minute cycle cadence wave data points for Recharts wave graph
  const waveData = useMemo(() => {
    const points = [];
    const baseHour = isCycleB ? 13 : 1;
    for (let m = 0; m <= 720; m += 10) {
      const baseWave = Math.sin((m / 720) * Math.PI * 2) * 35 + 50;

      let zone = 'Standard Hour (54m)';
      let energy = baseWave;

      if (m >= 657 && m < 711) {
        zone = isCycleB ? 'H25 Transition (54m)' : 'H13 Transition (54m)';
        energy += 15;
      } else if (m >= 711 && m <= 720) {
        zone = isCycleB ? 'H26 Apex Wedge (36m)' : 'H13 Apex Wedge (36m)';
        energy = 95;
      }

      let hourTickLabel = '';
      if (m < 648 && m % 54 === 0) {
        hourTickLabel = `H${m / 54 + baseHour}`;
      } else if (m === 657) {
        hourTickLabel = isCycleB ? 'H25' : 'H13';
      } else if (m === 711) {
        hourTickLabel = isCycleB ? 'H26' : 'Apex';
      } else if (m === 720) {
        hourTickLabel = '720m';
      }

      points.push({
        minute: m,
        energy: Number(energy.toFixed(2)),
        zone,
        hourTickLabel,
      });
    }
    return points;
  }, [isCycleB]);

  const currentCycleMin = activeMinute % 720;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl backdrop-blur-md">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-full">
              Dragon 9 Timing Engine
            </span>
            {timeState.isApexActive && (
              <span className="animate-pulse px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider bg-rose-500/20 text-rose-400 border border-rose-500/30 rounded-full flex items-center gap-1">
                <Flame className="w-3.5 h-3.5" /> Apex Wedge Active
              </span>
            )}
          </div>
          <h2 className="text-2xl font-bold text-slate-100 tracking-tight">Real-Time Lock-Step Telemetry</h2>
          <p className="text-slate-400 text-sm">1,440-minute daily cycle with 12×54m standard hours, 13th space transitions & 36m apex wedges</p>
        </div>

        {/* Live Apex & Master Grid Status Cards */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={resetToRealTime}
            className={`px-3 py-2.5 rounded-xl border flex items-center gap-2 font-bold text-xs transition-all ${
              !isSimulated
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/40 shadow-[0_0_12px_rgba(16,185,129,0.2)]'
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
            }`}
          >
            <ShieldCheck className={`w-4 h-4 ${!isSimulated ? 'text-emerald-400 animate-pulse' : 'text-slate-400'}`} />
            {!isSimulated ? 'MASTER GRID SYNCED' : 'SYNC WITH MASTER GRID'}
          </button>

          <div className={`px-4 py-2.5 rounded-xl border transition-all ${
            timeState.isApexActive
              ? 'bg-rose-950/40 border-rose-500/50 text-rose-200 shadow-[0_0_20px_rgba(244,63,94,0.15)]'
              : timeState.isTransitionZone
              ? 'bg-amber-950/40 border-amber-500/50 text-amber-200'
              : 'bg-slate-800/60 border-slate-700 text-slate-300'
          }`}>
            <div className="text-[10px] uppercase tracking-wider font-semibold opacity-75">Apex Window State</div>
            <div className="text-xs font-bold flex items-center gap-2 mt-0.5">
              <span className={`w-2 h-2 rounded-full ${timeState.isApexActive ? 'bg-rose-400 animate-ping' : 'bg-slate-500'}`}></span>
              {timeState.apexWindowName}
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Visual Dial + Telemetry Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6 items-center">
        {/* SVG Dial Visualizer */}
        <div className="lg:col-span-6 flex flex-col items-center justify-center p-6 bg-slate-950/80 rounded-2xl border border-slate-800 relative">
          
          {/* View Mode Switcher */}
          <div className="absolute top-4 left-4 z-10 flex items-center gap-1 bg-slate-900/90 p-1 rounded-lg border border-slate-800 text-[10px]">
            <button
              onClick={() => setDialMode('720m_dual')}
              className={`px-2.5 py-1 rounded font-bold transition-all ${
                dialMode === '720m_dual' ? 'bg-amber-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Dual 720m Cycles
            </button>
            <button
              onClick={() => setDialMode('24h_cycle')}
              className={`px-2.5 py-1 rounded font-bold transition-all ${
                dialMode === '24h_cycle' ? 'bg-amber-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              1440m Master
            </button>
            <button
              onClick={() => setDialMode('54m_sector')}
              className={`px-2.5 py-1 rounded font-bold transition-all ${
                dialMode === '54m_sector' ? 'bg-amber-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              54m Sector
            </button>
          </div>

          <div className="relative mt-8 w-full flex flex-col items-center">
            {dialMode === '720m_dual' ? (
              /* DUAL 720-MINUTE SYMMETRICAL CYCLES (CYCLE A & CYCLE B) */
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full max-w-xl items-center">
                
                {/* CYCLE A DIAL (0m - 720m) */}
                <div className={`flex flex-col items-center p-4 rounded-2xl border transition-all ${
                  timeState.cycleName === 'Cycle A'
                    ? 'bg-amber-950/20 border-amber-500/50 shadow-[0_0_20px_rgba(245,158,11,0.15)]'
                    : 'bg-slate-900/40 border-slate-800 opacity-60'
                }`}>
                  <div className="flex items-center justify-between w-full mb-2 px-1">
                    <span className="text-[11px] font-bold text-amber-400 tracking-wider uppercase">Cycle A (Morning / Day)</span>
                    <span className="text-[10px] font-mono text-slate-400 font-semibold">0m – 720m</span>
                  </div>

                  <svg width="220" height="220" className="drop-shadow-xl">
                    {/* Bezel Ring */}
                    <circle cx="110" cy="110" r="98" fill="none" stroke="#1e293b" strokeWidth="6" />
                    <circle cx="110" cy="110" r="94" fill="#090d16" stroke="#334155" strokeWidth="1.5" />
                    <circle cx="110" cy="110" r="76" fill="none" stroke="#1e293b" strokeWidth="1" strokeDasharray="2,2" />
                    
                    {/* 12 x 54m Hour Sector Ticks & Aligned Numerals */}
                    {Array.from({ length: 12 }).map((_, idx) => {
                      const startAngle = ((9 + idx * 54) / 720) * 2 * Math.PI - Math.PI / 2;
                      const textAngle = startAngle;
                      const pInner = polarToCartesian(110, 110, 84, startAngle);
                      const pOuter = polarToCartesian(110, 110, 94, startAngle);
                      const pText = polarToCartesian(110, 110, 64, textAngle);
                      return (
                        <g key={`cycleA-h-${idx}`}>
                          <line x1={pInner.x} y1={pInner.y} x2={pOuter.x} y2={pOuter.y} stroke="#64748b" strokeWidth="1.5" />
                          <text
                            x={pText.x}
                            y={pText.y}
                            fill="#cbd5e1"
                            fontSize="12"
                            fontWeight="500"
                            textAnchor="middle"
                            dominantBaseline="middle"
                          >
                            {idx + 1}
                          </text>
                        </g>
                      );
                    })}

                    {/* 13th Space Transition Arc (657m - 711m) */}
                    <path
                      d={describeArc720(110, 110, 94, 657, 711)}
                      fill="none"
                      stroke="#f59e0b"
                      strokeWidth="5"
                      strokeDasharray="4,2"
                    />

                    {/* Midday Apex Wedge Arc (711m - 720m) */}
                    <path
                      d={describeArc720(110, 110, 94, 711, 720)}
                      fill="none"
                      stroke="#f43f5e"
                      strokeWidth="9"
                      strokeLinecap="round"
                    />

                    {/* 13th Hour Special Apex Badge at 711m (11:51 AM spot) */}
                    {(() => {
                      const angle13 = (711 / 720) * 2 * Math.PI - Math.PI / 2;
                      const pTickIn = polarToCartesian(110, 110, 80, angle13);
                      const pTickOut = polarToCartesian(110, 110, 96, angle13);
                      const pText = polarToCartesian(110, 110, 64, angle13);
                      return (
                        <g key="cycleA-h13">
                          <line x1={pTickIn.x} y1={pTickIn.y} x2={pTickOut.x} y2={pTickOut.y} stroke="#f43f5e" strokeWidth="2" />
                          <circle cx={pTickOut.x} cy={pTickOut.y} r="3" fill="#f43f5e" />
                          <text x={pText.x} y={pText.y} fill="#f43f5e" fontSize="13" fontWeight="bold" textAnchor="middle" dominantBaseline="middle">
                            13
                          </text>
                        </g>
                      );
                    })()}

                    {/* Center Hub */}
                    <circle cx="110" cy="110" r="24" fill="#0f172a" stroke="#f59e0b" strokeWidth="2" />
                    <text x="110" y="106" fill="#f8fafc" fontSize="9" fontWeight="bold" textAnchor="middle">CYCLE A</text>
                    <text x="110" y="118" fill="#f59e0b" fontSize="8" fontWeight="700" textAnchor="middle">720m</text>

                    {/* Hand for Cycle A */}
                    {(() => {
                      const curMinA = activeMinute < 720 ? activeMinute : 720;
                      const angleA = (curMinA / 720) * 2 * Math.PI - Math.PI / 2;
                      const handA = polarToCartesian(110, 110, 78, angleA);
                      return (
                        <g>
                          <line x1="110" y1="110" x2={handA.x} y2={handA.y} stroke="#f59e0b" strokeWidth="2.5" strokeLinecap="round" className="filter drop-shadow-[0_0_6px_rgba(245,158,11,0.8)]" />
                          <circle cx={handA.x} cy={handA.y} r="3.5" fill="#f59e0b" />
                        </g>
                      );
                    })()}
                  </svg>
                  <div className="text-xs font-mono font-bold text-amber-300 mt-2">
                    {activeMinute < 720 ? activeMinute.toFixed(1) : '720.0'}m <span className="text-[10px] text-slate-500 font-normal">/ 720m</span>
                  </div>
                </div>

                {/* CYCLE B DIAL (720m - 1440m) */}
                <div className={`flex flex-col items-center p-4 rounded-2xl border transition-all ${
                  timeState.cycleName === 'Cycle B'
                    ? 'bg-cyan-950/20 border-cyan-500/50 shadow-[0_0_20px_rgba(6,182,212,0.15)]'
                    : 'bg-slate-900/40 border-slate-800 opacity-60'
                }`}>
                  <div className="flex items-center justify-between w-full mb-2 px-1">
                    <span className="text-[11px] font-bold text-cyan-400 tracking-wider uppercase">Cycle B (Afternoon / Night)</span>
                    <span className="text-[10px] font-mono text-slate-400 font-semibold">720m – 1440m</span>
                  </div>

                  <svg width="220" height="220" className="drop-shadow-xl">
                    {/* Bezel Ring */}
                    <circle cx="110" cy="110" r="98" fill="none" stroke="#1e293b" strokeWidth="6" />
                    <circle cx="110" cy="110" r="94" fill="#090d16" stroke="#334155" strokeWidth="1.5" />
                    <circle cx="110" cy="110" r="76" fill="none" stroke="#1e293b" strokeWidth="1" strokeDasharray="2,2" />
                    
                    {/* 12 x 54m Hour Sector Ticks & Aligned Numerals */}
                    {Array.from({ length: 12 }).map((_, idx) => {
                      const startAngle = ((9 + idx * 54) / 720) * 2 * Math.PI - Math.PI / 2;
                      const textAngle = startAngle;
                      const pInner = polarToCartesian(110, 110, 84, startAngle);
                      const pOuter = polarToCartesian(110, 110, 94, startAngle);
                      const pText = polarToCartesian(110, 110, 64, textAngle);
                      return (
                        <g key={`cycleB-h-${idx}`}>
                          <line x1={pInner.x} y1={pInner.y} x2={pOuter.x} y2={pOuter.y} stroke="#64748b" strokeWidth="1.5" />
                          <text
                            x={pText.x}
                            y={pText.y}
                            fill="#cbd5e1"
                            fontSize="12"
                            fontWeight="500"
                            textAnchor="middle"
                            dominantBaseline="middle"
                          >
                            {idx + 13}
                          </text>
                        </g>
                      );
                    })}

                    {/* 13th Space Transition Arc (657m - 711m relative) */}
                    <path
                      d={describeArc720(110, 110, 94, 657, 711)}
                      fill="none"
                      stroke="#06b6d4"
                      strokeWidth="5"
                      strokeDasharray="4,2"
                    />

                    {/* Midnight Apex Wedge Arc (711m - 720m relative) */}
                    <path
                      d={describeArc720(110, 110, 94, 711, 720)}
                      fill="none"
                      stroke="#ec4899"
                      strokeWidth="9"
                      strokeLinecap="round"
                    />

                    {/* 26th Hour Special Apex Badge at 711m relative (23:51 PM spot) */}
                    {(() => {
                      const angle26 = (711 / 720) * 2 * Math.PI - Math.PI / 2;
                      const pTickIn = polarToCartesian(110, 110, 80, angle26);
                      const pTickOut = polarToCartesian(110, 110, 96, angle26);
                      const pText = polarToCartesian(110, 110, 64, angle26);
                      return (
                        <g key="cycleB-h26">
                          <line x1={pTickIn.x} y1={pTickIn.y} x2={pTickOut.x} y2={pTickOut.y} stroke="#ec4899" strokeWidth="2" />
                          <circle cx={pTickOut.x} cy={pTickOut.y} r="3" fill="#ec4899" />
                          <text x={pText.x} y={pText.y} fill="#ec4899" fontSize="13" fontWeight="bold" textAnchor="middle" dominantBaseline="middle">
                            26
                          </text>
                        </g>
                      );
                    })()}

                    {/* Center Hub */}
                    <circle cx="110" cy="110" r="24" fill="#0f172a" stroke="#06b6d4" strokeWidth="2" />
                    <text x="110" y="106" fill="#f8fafc" fontSize="9" fontWeight="bold" textAnchor="middle">CYCLE B</text>
                    <text x="110" y="118" fill="#06b6d4" fontSize="8" fontWeight="700" textAnchor="middle">720m</text>

                    {/* Hand for Cycle B */}
                    {(() => {
                      const curMinB = activeMinute >= 720 ? activeMinute - 720 : 0;
                      const angleB = (curMinB / 720) * 2 * Math.PI - Math.PI / 2;
                      const handB = polarToCartesian(110, 110, 78, angleB);
                      return (
                        <g>
                          <line x1="110" y1="110" x2={handB.x} y2={handB.y} stroke="#06b6d4" strokeWidth="2.5" strokeLinecap="round" className="filter drop-shadow-[0_0_6px_rgba(6,182,212,0.8)]" />
                          <circle cx={handB.x} cy={handB.y} r="3.5" fill="#06b6d4" />
                        </g>
                      );
                    })()}
                  </svg>
                  <div className="text-xs font-mono font-bold text-cyan-300 mt-2">
                    {activeMinute >= 720 ? (activeMinute - 720).toFixed(1) : '0.0'}m <span className="text-[10px] text-slate-500 font-normal">/ 720m</span>
                  </div>
                </div>

              </div>
            ) : dialMode === '54m_sector' ? (
              /* SINGLE 54-MINUTE SECTOR ZOOM */
              <div className="flex flex-col items-center p-4">
                <svg width="280" height="280" className="drop-shadow-xl">
                  <circle cx="140" cy="140" r="110" fill="#0b0f19" stroke="#38bdf8" strokeWidth="2" />
                  {Array.from({ length: 54 }).map((_, m) => {
                    const angle = (m / 54) * 2 * Math.PI - Math.PI / 2;
                    const p1 = polarToCartesian(140, 140, m % 9 === 0 ? 98 : 104, angle);
                    const p2 = polarToCartesian(140, 140, 110, angle);
                    return (
                      <line key={`sec-${m}`} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke={m % 9 === 0 ? '#f59e0b' : '#334155'} strokeWidth={m % 9 === 0 ? 2 : 1} />
                    );
                  })}
                  <circle cx="140" cy="140" r="30" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
                  <text x="140" y="136" fill="#f8fafc" fontSize="11" fontWeight="bold" textAnchor="middle">54m Sector</text>
                  <text x="140" y="150" fill="#f59e0b" fontSize="9" fontWeight="bold" textAnchor="middle">
                    {typeof timeState.dragonHour === 'number' ? `H${timeState.dragonHour}` : '13th Space'}
                  </text>
                  {(() => {
                    const angleSec = (timeState.dragonHourMinute / 54) * 2 * Math.PI - Math.PI / 2;
                    const hSec = polarToCartesian(140, 140, 95, angleSec);
                    return <line x1="140" y1="140" x2={hSec.x} y2={hSec.y} stroke="#38bdf8" strokeWidth="3" strokeLinecap="round" />;
                  })()}
                </svg>
                <div className="text-sm font-mono font-bold text-cyan-300 mt-2">
                  Minute {timeState.dragonHourMinute} / 54m
                </div>
              </div>
            ) : (
              /* MASTER 1440m 24H SINGLE DIAL */
              <svg width="340" height="340" className="drop-shadow-2xl">
                {/* Precision Outer Bezel */}
                <circle cx={center} cy={center} r={outerRadius + 10} fill="none" stroke="#1e293b" strokeWidth="12" />
                <circle cx={center} cy={center} r={dialRadius + 4} fill="#090d16" stroke="#334155" strokeWidth="1.5" />
                <circle cx={center} cy={center} r={dialRadius - 28} fill="none" stroke="#1e293b" strokeWidth="1" strokeDasharray="3,3" />

                {/* Standard 24-Hour Outer Rim Labels & Ticks */}
                {Array.from({ length: 24 }).map((_, h) => {
                  const hourMin = h * 60;
                  const angle = minuteToAngle(hourMin);
                  const pInner = polarToCartesian(center, center, dialRadius - 6, angle);
                  const pOuter = polarToCartesian(center, center, dialRadius + 4, angle);
                  const pText = polarToCartesian(center, center, outerRadius + 14, angle);
                  const isMajor = h % 3 === 0;

                  return (
                    <g key={`h-tick-${h}`}>
                      <line x1={pInner.x} y1={pInner.y} x2={pOuter.x} y2={pOuter.y} stroke={isMajor ? '#f59e0b' : '#475569'} strokeWidth={isMajor ? 2 : 1} />
                      {isMajor && (
                        <text
                          x={pText.x}
                          y={pText.y}
                          fill={isMajor ? '#fbbf24' : '#64748b'}
                          fontSize="9"
                          fontWeight="bold"
                          fontFamily="ui-monospace, SFMono-Regular, monospace"
                          textAnchor="middle"
                          dominantBaseline="middle"
                        >
                          {String(h).padStart(2, '0')}:00
                        </text>
                      )}
                    </g>
                  );
                })}

                {/* Inner Dragon Hour Track (H1..H12 Cycle A, H13..H24 Cycle B) */}
                {Array.from({ length: 24 }).map((_, idx) => {
                  const isB = idx >= 12;
                  const startM = isB ? 720 + 9 + (idx - 12) * 54 : 9 + idx * 54;
                  const textM = startM;
                  const angle = minuteToAngle(textM);
                  const pText = polarToCartesian(center, center, dialRadius - 16, angle);
                  return (
                    <text
                      key={`dh-master-${idx}`}
                      x={pText.x}
                      y={pText.y}
                      fill={isB ? '#06b6d4' : '#f59e0b'}
                      fontSize="11"
                      fontWeight="500"
                      textAnchor="middle"
                      dominantBaseline="middle"
                      opacity="0.9"
                    >
                      {idx + 1}
                    </text>
                  );
                })}

                {/* Midday Apex Wedge Arc (711m to 729m) */}
                <path d={describeArc(center, center, dialRadius + 2, MIDDAY_APEX_START, MIDDAY_APEX_END)} fill="none" stroke="#f43f5e" strokeWidth="12" strokeLinecap="round" className="opacity-90 filter drop-shadow-[0_0_10px_rgba(244,63,94,0.8)]" />

                {/* Midnight Apex Wedge Arc (1431m to 9m) */}
                <path d={describeArc(center, center, dialRadius + 2, MIDNIGHT_APEX_PART1_START, MIDNIGHT_APEX_PART2_END)} fill="none" stroke="#ec4899" strokeWidth="12" strokeLinecap="round" className="opacity-90 filter drop-shadow-[0_0_10px_rgba(236,72,153,0.8)]" />

                {/* H13 Apex Badge at 711m (11:51 AM) */}
                {(() => {
                  const angle13 = minuteToAngle(711);
                  const pText13 = polarToCartesian(center, center, dialRadius - 16, angle13);
                  const pLineIn = polarToCartesian(center, center, dialRadius - 28, angle13);
                  const pLineOut = polarToCartesian(center, center, dialRadius + 4, angle13);
                  return (
                    <g key="master-h13">
                      <line x1={pLineIn.x} y1={pLineIn.y} x2={pLineOut.x} y2={pLineOut.y} stroke="#f43f5e" strokeWidth="2" />
                      <text x={pText13.x} y={pText13.y} fill="#f43f5e" fontSize="12" fontWeight="bold" textAnchor="middle" dominantBaseline="middle">
                        13
                      </text>
                    </g>
                  );
                })()}

                {/* H26 Apex Badge at 1431m (23:51 PM) */}
                {(() => {
                  const angle26 = minuteToAngle(1431);
                  const pText26 = polarToCartesian(center, center, dialRadius - 16, angle26);
                  const pLineIn = polarToCartesian(center, center, dialRadius - 28, angle26);
                  const pLineOut = polarToCartesian(center, center, dialRadius + 4, angle26);
                  return (
                    <g key="master-h26">
                      <line x1={pLineIn.x} y1={pLineIn.y} x2={pLineOut.x} y2={pLineOut.y} stroke="#ec4899" strokeWidth="2" />
                      <text x={pText26.x} y={pText26.y} fill="#ec4899" fontSize="12" fontWeight="bold" textAnchor="middle" dominantBaseline="middle">
                        26
                      </text>
                    </g>
                  );
                })()}

                {/* 13th Space Transition Wedges */}
                <path d={describeArc(center, center, dialRadius + 2, AM_TRANSITION_START, MIDDAY_APEX_START)} fill="none" stroke="#f59e0b" strokeWidth="6" strokeDasharray="4,3" className="opacity-80" />
                <path d={describeArc(center, center, dialRadius + 2, PM_TRANSITION_START, MIDNIGHT_APEX_PART1_START)} fill="none" stroke="#f59e0b" strokeWidth="6" strokeDasharray="4,3" className="opacity-80" />

                {/* Center Hub */}
                <circle cx={center} cy={center} r="36" fill="#0f172a" stroke="#38bdf8" strokeWidth="2.5" />
                <text x={center} y={center - 6} fill="#f8fafc" fontSize="11" fontWeight="bold" textAnchor="middle">DRAGON 9</text>
                <text x={center} y={center + 8} fill="#f59e0b" fontSize="9" fontWeight="700" textAnchor="middle">1440m LOCK</text>

                {/* Sweeping Indicator Hand */}
                <line x1={center} y1={center} x2={handEnd.x} y2={handEnd.y} stroke={timeState.isApexActive ? "#f43f5e" : "#38bdf8"} strokeWidth="3.5" strokeLinecap="round" className="transition-all duration-75 filter drop-shadow-[0_0_8px_rgba(56,189,248,0.9)]" />
                <circle cx={handEnd.x} cy={handEnd.y} r="6" fill={timeState.isApexActive ? "#f43f5e" : "#38bdf8"} />
              </svg>
            )}
          </div>

          <div className="mt-4 text-center flex flex-col items-center">
            {/* D-Time Prominent Badge & Display */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1 bg-amber-500/10 border border-amber-500/30 rounded-full mb-1">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
              <span className="text-sm font-black text-amber-300 font-mono tracking-wider">{timeState.fullDtimeString}</span>
            </div>

            {/* Solar Norm Time */}
            <div className="text-sm text-slate-300 font-medium">
              Norm Solar Time: <span className="font-mono font-bold text-slate-100">{timeState.solarNormTime}</span>
            </div>

            {/* Fractional Daily Minute Metric */}
            <div className="text-xs text-slate-400 font-mono mt-0.5">
              Fractional Cadence: <span className="text-amber-400 font-bold">{activeMinute.toFixed(2)}m</span> / 1,440.0m
            </div>
          </div>
        </div>

        {/* Telemetry Cards Grid */}
        <div className="lg:col-span-6 grid grid-cols-2 gap-4">
          {/* 720m Dual Cycle Telemetry Card */}
          <div className="col-span-2 bg-gradient-to-r from-amber-950/40 via-slate-900 to-cyan-950/40 p-4 rounded-xl border border-amber-500/30 flex items-center justify-between">
            <div>
              <div className="text-xs text-amber-400 font-bold uppercase tracking-wider flex items-center gap-1.5 mb-0.5">
                <Clock className="w-4 h-4 text-amber-400" /> Symmetrical 720m Dual Cycle
              </div>
              <div className="text-xl font-bold text-slate-100 flex items-center gap-2">
                <span className={`px-2 py-0.5 text-xs rounded font-extrabold ${
                  timeState.cycleName === 'Cycle A' ? 'bg-amber-500 text-slate-950' : 'bg-cyan-500 text-slate-950'
                }`}>
                  {timeState.cycleName}
                </span>
                <span className="font-mono text-amber-300">{timeState.cycleMinute.toFixed(1)}m</span>
                <span className="text-xs text-slate-400 font-normal">/ 720.0m</span>
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-slate-400">720m Progress</div>
              <div className="text-lg font-mono font-bold text-cyan-300">
                {((timeState.cycleMinute / 720.0) * 100).toFixed(1)}%
              </div>
            </div>
          </div>

          {/* Standard Solar Norm Time */}
          <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800">
            <div className="text-xs text-slate-400 uppercase font-semibold flex items-center gap-1.5 mb-1">
              <Clock className="w-4 h-4 text-cyan-400" /> Solar Norm Time
            </div>
            <div className="text-lg font-mono font-bold text-slate-100">{timeState.solarNormTime}</div>
            <div className="text-xs text-slate-500 mt-1">24-Hour Earth Solar Lock ({timeState.standardTime})</div>
          </div>

          {/* Operational D-Time */}
          <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800">
            <div className="text-xs text-amber-400 uppercase font-semibold flex items-center gap-1.5 mb-1">
              <Compass className="w-4 h-4 text-amber-400" /> Dragon D-Time
            </div>
            <div className="text-lg font-mono font-bold text-amber-300">{timeState.dtimeString}</div>
            <div className="text-xs text-slate-500 mt-1">26-Hour Operational Segment</div>
          </div>

          <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800">
            <div className="text-xs text-slate-400 uppercase font-semibold flex items-center gap-1.5 mb-1">
              <ShieldCheck className="w-4 h-4 text-emerald-400" /> Drift Elimination
            </div>
            <div className="text-xl font-mono font-bold text-emerald-400 flex items-center gap-1">
              {timeState.driftMs.toFixed(3)} ms
              <span className="text-xs font-normal text-emerald-500/80">LOCKED</span>
            </div>
            <div className="text-xs text-slate-500 mt-1">Zero-Drift Millisecond Conversion</div>
          </div>

          <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800">
            <div className="text-xs text-slate-400 uppercase font-semibold flex items-center gap-1.5 mb-1">
              <Activity className="w-4 h-4 text-purple-400" /> Cycle Progress
            </div>
            <div className="text-xl font-mono font-bold text-purple-300">{timeState.cycleProgressPercent}%</div>
            <div className="w-full bg-slate-800 rounded-full h-1.5 mt-2 overflow-hidden">
              <div
                className="bg-purple-500 h-1.5 rounded-full transition-all duration-300"
                style={{ width: `${timeState.cycleProgressPercent}%` }}
              ></div>
            </div>
          </div>

          {/* 13th Space Open Transition Card */}
          <div className="col-span-2 bg-gradient-to-r from-amber-950/30 to-slate-900 border border-amber-500/30 p-4 rounded-xl">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold text-amber-300 uppercase tracking-wide">13th Space (Open Transition)</h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  Unnumbered fluid transition zone connecting standard 54m sectors directly to Apex Wedges.
                </p>
              </div>
              <span className={`px-2.5 py-1 text-xs font-bold rounded-lg border ${
                timeState.isTransitionZone
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 animate-pulse'
                  : 'bg-slate-800 text-slate-400 border-slate-700'
              }`}>
                {timeState.isTransitionZone ? 'IN TRANSITION' : 'STANDBY'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Controls & Time Travel Slider */}
      <div className="mt-6 pt-6 border-t border-slate-800">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-3">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-400" />
            <span className="text-sm font-semibold text-slate-200">Temporal Simulator & Scrub Control</span>
            {isSimulated && (
              <span className="text-xs px-2 py-0.5 bg-cyan-950 text-cyan-300 border border-cyan-800 rounded">
                SIMULATING TIME
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {isSimulated && (
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {isPlaying ? 'Pause' : 'Play'}
              </button>
            )}

            <div className="flex rounded-lg overflow-hidden border border-slate-700">
              {[1, 10, 60, 300].map((speed) => (
                <button
                  key={speed}
                  onClick={() => {
                    setIsSimulated(true);
                    setPlaybackSpeed(speed);
                  }}
                  className={`px-2.5 py-1 text-xs font-semibold ${
                    isSimulated && playbackSpeed === speed
                      ? 'bg-amber-500 text-slate-950 font-bold'
                      : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                  }`}
                >
                  {speed}x
                </button>
              ))}
            </div>

            <button
              onClick={resetToRealTime}
              className="px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Sync Live Time
            </button>
          </div>
        </div>

        {/* Slider bar */}
        <input
          type="range"
          min="0"
          max={TOTAL_DAILY_MINUTES}
          step="0.1"
          value={isSimulated ? simulatedMinute : timeState.fractionalDailyMinute}
          onChange={(e) => {
            setIsSimulated(true);
            setSimulatedMinute(parseFloat(e.target.value));
          }}
          className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
        />

        {/* Preset Jump Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-2 mt-3 text-xs">
          <span className="text-slate-400">Quick Apex Jumps:</span>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => jumpTo(MIDDAY_APEX_START + 1)}
              className="px-2.5 py-1 bg-rose-950/60 hover:bg-rose-900/80 text-rose-300 border border-rose-700/50 rounded transition-colors"
            >
              Midday Apex (711m)
            </button>
            <button
              onClick={() => jumpTo(MIDNIGHT_APEX_PART1_START + 1)}
              className="px-2.5 py-1 bg-pink-950/60 hover:bg-pink-900/80 text-pink-300 border border-pink-700/50 rounded transition-colors"
            >
              Midnight Apex (1431m)
            </button>
            <button
              onClick={() => jumpTo(AM_TRANSITION_START + 1)}
              className="px-2.5 py-1 bg-amber-950/60 hover:bg-amber-900/80 text-amber-300 border border-amber-700/50 rounded transition-colors"
            >
              13th Space Open Transition (657m)
            </button>
            <button
              onClick={() => jumpTo(324)}
              className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded transition-colors"
            >
              Standard Hour 7 (324m)
            </button>
          </div>
        </div>
      </div>

      {/* 720-Minute Temporal Cadence Wave Graph (Recharts) */}
      <div className="mt-8 bg-slate-950/90 p-5 rounded-2xl border border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-cyan-400" />
              <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wide">
                720-Minute Temporal Cadence Wave Graph
              </h3>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Real-time harmonic progression across 720m cycles ({timeState.cycleName}) highlighting standard hours, 13th Space Transition (657m–711m), and Apex Wedges (711m–720m)
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs font-mono">
            <span className="px-2.5 py-1 bg-amber-500/10 border border-amber-500/30 text-amber-300 rounded-lg font-bold">
              Active: {currentCycleMin.toFixed(1)}m / 720m
            </span>
          </div>
        </div>

        {/* Legend / Key */}
        <div className="flex flex-wrap items-center gap-4 text-[11px] mb-3 text-slate-400 font-mono">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-cyan-500/30 border border-cyan-400"></span>
            <span>Standard Hours (0m – 648m)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-amber-500/40 border border-amber-400"></span>
            <span>13th Space Transition (657m – 711m)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-rose-500/50 border border-rose-400"></span>
            <span>Apex Wedge (711m – 720m)</span>
          </div>
        </div>

        <div className="w-full h-64 bg-slate-900/60 p-2 rounded-xl border border-slate-800/80">
          <WaveGraph waveData={waveData} currentCycleMin={currentCycleMin} />
        </div>
      </div>

      {/* D-Time Conversion Utility Box: Map UTC / Solar Timestamp to Dragon 9 Standard */}
      <div className="mt-8 bg-slate-950/90 p-5 rounded-2xl border border-amber-500/30">
        <div className="flex items-center gap-2 mb-3">
          <Compass className="w-5 h-5 text-amber-400" />
          <h3 className="text-sm font-bold text-amber-300 uppercase tracking-wide">
            D-Time Conversion Utility (Standard UTC Timestamp → D9 Mapping)
          </h3>
        </div>
        <p className="text-xs text-slate-400 mb-4">
          All system operations run in standard Dragon 9 D-Time (54-minute hours & 720-minute dual cycles). Standard wall-clock/UTC timestamps are converted using the zero-drift 1,440-minute solar formula below:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-1 flex flex-col justify-center">
            <label className="text-xs font-semibold text-slate-300 mb-1">Select / Enter UTC Date-Time or ISO String:</label>
            <input
              type="datetime-local"
              onChange={(e) => {
                if (e.target.value) {
                  const d = new Date(e.target.value);
                  const dtState = convertUtcToDTime(d);
                  setSimulatedMinute(dtState.fractionalDailyMinute);
                  setIsSimulated(true);
                }
              }}
              className="bg-slate-900 text-slate-100 px-3 py-2 rounded-xl border border-slate-700 font-mono text-xs focus:outline-none focus:border-amber-500"
            />
            <span className="text-[10px] text-slate-500 mt-1">Normal solar clock time is displayed for reference only.</span>
          </div>

          <div className="md:col-span-2 bg-slate-900/90 p-4 rounded-xl border border-slate-800 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-400">CONVERTED D-TIME (D9 OPERATIONAL STANDARD)</span>
              <span className="text-[10px] font-mono px-2 py-0.5 bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded font-bold">
                ZERO-DRIFT LOCK
              </span>
            </div>
            <div className="flex flex-wrap items-baseline gap-3">
              <span className="text-2xl font-black font-mono text-amber-400">{timeState.fullDtimeString}</span>
              <span className="text-xs font-mono text-cyan-300 font-semibold">{timeState.cycleMinute.toFixed(1)}m / 720m Cadence</span>
            </div>
            <div className="mt-2 text-xs text-slate-400 flex items-center justify-between border-t border-slate-800/80 pt-2">
              <span>Wall-Clock Reference: <strong className="text-slate-200 font-mono">{timeState.solarNormTime}</strong></span>
              <span>Cadence: <strong className="text-slate-200 font-mono">{timeState.fractionalDailyMinute.toFixed(2)}m / 1440m</strong></span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
