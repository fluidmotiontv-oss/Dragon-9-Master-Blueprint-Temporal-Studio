import React, { useState } from 'react';
import { calculate90_9_1Split } from '../lib/dragon9Engine';
import { EconomicSplitResult } from '../types';
import { DollarSign, Shield, Layers, PieChart, Download, ArrowRight, Wallet } from 'lucide-react';

export const EconomicSplitEngine: React.FC = () => {
  const [transactionAmount, setTransactionAmount] = useState<number>(1000);
  const splitResult: EconomicSplitResult = calculate90_9_1Split(transactionAmount);

  const exportAuditPayload = () => {
    const payload = {
      rule: "90 / 9 / 1 Sovereign Split",
      timestamp: new Date().toISOString(),
      transactionTotal: transactionAmount,
      allocations: {
        sovereignNode: { percentage: 90, amount: splitResult.sovereignNode },
        networkLiquidity: { percentage: 9, amount: splitResult.networkLiquidity },
        protocolReserve: { percentage: 1, amount: splitResult.protocolReserve }
      },
      verificationHash: `DRAGON9-SPLIT-${Math.random().toString(36).substring(2, 10).toUpperCase()}`
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dragon9-split-audit-${Date.now()}.json`;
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
            <span className="px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider bg-purple-500/10 text-purple-400 border border-purple-500/20 rounded-full flex items-center gap-1">
              <DollarSign className="w-3.5 h-3.5" /> Economic Engine
            </span>
          </div>
          <h3 className="text-xl font-bold text-slate-100">90 / 9 / 1 Sovereign Value Allocation</h3>
          <p className="text-slate-400 text-xs">Encodes sovereign node economic distribution directly into platform transactions</p>
        </div>

        <button
          onClick={exportAuditPayload}
          className="px-3 py-2 bg-purple-600 hover:bg-purple-500 text-slate-100 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors shadow-[0_0_12px_rgba(147,51,234,0.3)]"
        >
          <Download className="w-4 h-4" /> Export Audit Payload
        </button>
      </div>

      {/* Simulator Inputs */}
      <div className="mt-6 bg-slate-950 p-5 rounded-xl border border-slate-800">
        <label className="text-xs font-bold uppercase tracking-wider text-slate-300 block mb-2">
          Transaction Amount ($ USD)
        </label>
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="relative w-full sm:w-64">
            <DollarSign className="w-5 h-5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="number"
              value={transactionAmount}
              onChange={(e) => setTransactionAmount(Math.max(0, parseFloat(e.target.value) || 0))}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2 pl-10 pr-4 text-slate-100 font-mono font-bold focus:outline-none focus:border-purple-500"
            />
          </div>

          <input
            type="range"
            min="10"
            max="10000"
            step="10"
            value={transactionAmount}
            onChange={(e) => setTransactionAmount(parseFloat(e.target.value))}
            className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-purple-500"
          />
        </div>
      </div>

      {/* Visual Stacked Progress Bar */}
      <div className="mt-6">
        <div className="flex justify-between text-xs text-slate-400 mb-2 font-mono">
          <span>Allocation Distribution</span>
          <span>Total: ${transactionAmount.toLocaleString()}</span>
        </div>
        <div className="w-full h-4 bg-slate-950 rounded-full overflow-hidden flex p-0.5 border border-slate-800">
          <div
            className="bg-emerald-500 h-full rounded-l-full transition-all duration-300 flex items-center justify-center text-[9px] font-black text-slate-950"
            style={{ width: '90%' }}
          >
            90%
          </div>
          <div
            className="bg-cyan-500 h-full transition-all duration-300 flex items-center justify-center text-[9px] font-black text-slate-950"
            style={{ width: '9%' }}
          >
            9%
          </div>
          <div
            className="bg-purple-500 h-full rounded-r-full transition-all duration-300 flex items-center justify-center text-[9px] font-black text-slate-950"
            style={{ width: '1%' }}
          >
            1%
          </div>
        </div>
      </div>

      {/* Allocation Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
        {/* Sovereign Node (90%) */}
        <div className="bg-slate-950/80 p-4 rounded-xl border border-emerald-500/30">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
              <Wallet className="w-4 h-4" /> Sovereign Node (90%)
            </span>
            <span className="text-xs font-mono font-bold px-2 py-0.5 bg-emerald-500/10 text-emerald-300 rounded">
              90.00%
            </span>
          </div>
          <div className="text-2xl font-mono font-bold text-slate-100">
            {splitResult.formatted.sovereignNode}
          </div>
          <p className="text-xs text-slate-400 mt-1">Direct payout to node operator / creator sovereign wallet</p>
        </div>

        {/* Network Liquidity (9%) */}
        <div className="bg-slate-950/80 p-4 rounded-xl border border-cyan-500/30">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
              <Layers className="w-4 h-4" /> Eco-Vault Liquidity (9%)
            </span>
            <span className="text-xs font-mono font-bold px-2 py-0.5 bg-cyan-500/10 text-cyan-300 rounded">
              9.00%
            </span>
          </div>
          <div className="text-2xl font-mono font-bold text-slate-100">
            {splitResult.formatted.networkLiquidity}
          </div>
          <p className="text-xs text-slate-400 mt-1">Automated network liquidity pool & ecosystem vault</p>
        </div>

        {/* Protocol Reserve (1%) */}
        <div className="bg-slate-950/80 p-4 rounded-xl border border-purple-500/30">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-purple-400 uppercase tracking-wider flex items-center gap-1.5">
              <Shield className="w-4 h-4" /> Master Reserve (1%)
            </span>
            <span className="text-xs font-mono font-bold px-2 py-0.5 bg-purple-500/10 text-purple-300 rounded">
              1.00%
            </span>
          </div>
          <div className="text-2xl font-mono font-bold text-slate-100">
            {splitResult.formatted.protocolReserve}
          </div>
          <p className="text-xs text-slate-400 mt-1">Protocol security, master maintenance & reserve governance</p>
        </div>
      </div>
    </div>
  );
};
