import React, { useState, useEffect, useRef } from 'react';
import { Dragon9TimeState, BroadcastCue } from '../types';
import { generateBroadcastCues } from '../lib/dragon9Engine';
import { Radio, Volume2, VolumeX, Play, Tv, Sparkles, Activity, Music } from 'lucide-react';

interface DawnMediaAutomationProps {
  timeState: Dragon9TimeState;
}

export const DawnMediaAutomation: React.FC<DawnMediaAutomationProps> = ({ timeState }) => {
  const [isAudioEnabled, setIsAudioEnabled] = useState(false);
  const [volume, setVolume] = useState(0.2);
  const [cues, setCues] = useState<BroadcastCue[]>([]);
  const [activeCue, setActiveCue] = useState<BroadcastCue | null>(null);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  useEffect(() => {
    const updatedCues = generateBroadcastCues(timeState.fractionalDailyMinute);
    setCues(updatedCues);

    const currentLiveCue = updatedCues.find(c => c.status === 'LIVE') || updatedCues[0];
    setActiveCue(currentLiveCue);

    // Update Web Audio synthesizer frequency if active
    if (audioCtxRef.current && oscRef.current && currentLiveCue) {
      oscRef.current.frequency.setTargetAtTime(currentLiveCue.audioFreq, audioCtxRef.current.currentTime, 0.1);
    }
  }, [timeState.fractionalDailyMinute]);

  const toggleAudio = () => {
    if (!isAudioEnabled) {
      try {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(activeCue ? activeCue.audioFreq : 432, ctx.currentTime);
        gain.gain.setValueAtTime(volume, ctx.currentTime);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();

        audioCtxRef.current = ctx;
        oscRef.current = osc;
        gainRef.current = gain;
        setIsAudioEnabled(true);
      } catch (e) {
        console.error('Audio synthesizer error:', e);
      }
    } else {
      if (oscRef.current) {
        oscRef.current.stop();
        oscRef.current.disconnect();
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close();
      }
      setIsAudioEnabled(false);
    }
  };

  const handleVolumeChange = (newVol: number) => {
    setVolume(newVol);
    if (gainRef.current && audioCtxRef.current) {
      gainRef.current.gain.setTargetAtTime(newVol, audioCtxRef.current.currentTime, 0.05);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider bg-rose-500/10 text-rose-400 border border-rose-500/20 rounded-full flex items-center gap-1">
              <Tv className="w-3.5 h-3.5" /> Dawn Engine & TV Deck
            </span>
          </div>
          <h3 className="text-xl font-bold text-slate-100">Media Automation & Audio Synthesis</h3>
          <p className="text-slate-400 text-xs">Synchronized live video playout, audio harmonic synthesis, and broadcast cues</p>
        </div>

        {/* Audio Synthesizer Controls */}
        <div className="flex items-center gap-3 bg-slate-950 p-2 rounded-xl border border-slate-800">
          <button
            onClick={toggleAudio}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
              isAudioEnabled
                ? 'bg-rose-500 text-slate-950 shadow-[0_0_12px_rgba(244,63,94,0.4)]'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            {isAudioEnabled ? <Volume2 className="w-4 h-4 animate-bounce" /> : <VolumeX className="w-4 h-4" />}
            {isAudioEnabled ? 'Audio Live' : 'Enable Synth'}
          </button>

          {isAudioEnabled && (
            <div className="flex items-center gap-2">
              <input
                type="range"
                min="0"
                max="0.5"
                step="0.01"
                value={volume}
                onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                className="w-20 h-1.5 bg-slate-800 rounded appearance-none cursor-pointer accent-rose-500"
              />
              <span className="text-xs font-mono text-slate-400">{Math.round(volume * 200)}%</span>
            </div>
          )}
        </div>
      </div>

      {/* Main Grid: Deck Playout + Waveform Visualizer */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mt-6">
        {/* Playout Screen / Current Broadcast Deck */}
        <div className="md:col-span-7 bg-slate-950 p-5 rounded-xl border border-slate-800 flex flex-col justify-between relative overflow-hidden">
          {/* Animated Waveform Background */}
          {isAudioEnabled && (
            <div className="absolute inset-0 opacity-10 flex items-center justify-around pointer-events-none">
              {[40, 70, 30, 90, 60, 100, 45, 80, 50, 95].map((h, i) => (
                <div
                  key={i}
                  className="w-2 bg-rose-500 rounded-full animate-pulse"
                  style={{ height: `${h}%`, animationDuration: `${0.4 + i * 0.1}s` }}
                ></div>
              ))}
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-rose-400 flex items-center gap-1.5">
                <Radio className="w-3.5 h-3.5 animate-pulse" /> Live Broadcast Stream
              </span>
              <span className="text-xs font-mono text-slate-400 bg-slate-900 px-2.5 py-1 rounded-md border border-slate-800">
                Deck Frequency: {activeCue?.audioFreq || 432} Hz
              </span>
            </div>

            <div className="bg-slate-900/90 p-4 rounded-xl border border-slate-800 mb-4">
              <div className="text-xs text-slate-400 uppercase font-bold tracking-wide">Current Segment</div>
              <div className="text-lg font-bold text-slate-100 mt-1 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400" /> {activeCue?.title}
              </div>
              <div className="text-xs text-amber-400/80 font-mono mt-1">
                Trigger Minute: {activeCue?.timeMinute.toFixed(1)}m | Type: {activeCue?.type}
              </div>
            </div>
          </div>

          {/* Broadcast Status Deck Logs */}
          <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800/80">
            <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
              <span>SYNC: DRAGON9_LOCKSTEP</span>
              <span>STATE: {timeState.isApexActive ? 'APEX_RESONANCE' : 'STANDARD_CYCLE'}</span>
            </div>
          </div>
        </div>

        {/* Schedule Cue List */}
        <div className="md:col-span-5 space-y-3">
          <h4 className="text-sm font-bold text-slate-200 uppercase tracking-wider mb-2 flex items-center gap-2">
            <Activity className="w-4 h-4 text-amber-400" /> Deck Playout Cues
          </h4>

          {cues.map((cue) => (
            <div
              key={cue.id}
              className={`p-3.5 rounded-xl border transition-all ${
                cue.status === 'LIVE'
                  ? 'bg-rose-950/40 border-rose-500/50 text-slate-100 shadow-[0_0_15px_rgba(244,63,94,0.15)]'
                  : 'bg-slate-950/60 border-slate-800 text-slate-400'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-200">{cue.title}</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                  cue.status === 'LIVE' ? 'bg-rose-500 text-slate-950 animate-pulse' : 'bg-slate-800 text-slate-400'
                }`}>
                  {cue.status}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs text-slate-400 font-mono mt-2">
                <span>Minute {cue.timeMinute}m</span>
                <span className="text-amber-400/90">{cue.audioFreq} Hz Harmonic</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
