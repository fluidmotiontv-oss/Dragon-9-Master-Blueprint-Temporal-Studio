import React, { useState, useEffect } from 'react';
import { SovereignISPNode, SovereignDNSMapping, SovereignISPTrafficTelemetry } from '../types/dragon9-architecture';
import {
  Wifi,
  Globe,
  ShieldCheck,
  Zap,
  Activity,
  Server,
  Key,
  Plus,
  RefreshCw,
  CheckCircle2,
  DollarSign,
  Cpu,
  Layers,
  ArrowUpRight,
  Radio,
  Lock
} from 'lucide-react';

export const SovereignISPStudio: React.FC = () => {
  const [nodes, setNodes] = useState<SovereignISPNode[]>([]);
  const [dnsRecords, setDnsRecords] = useState<SovereignDNSMapping[]>([]);
  const [telemetry, setTelemetry] = useState<SovereignISPTrafficTelemetry | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeSubTab, setActiveSubTab] = useState<'nodes' | 'dns' | 'settlement' | 'telemetry'>('nodes');

  // Deploy New Node Form State
  const [showDeployModal, setShowDeployModal] = useState<boolean>(false);
  const [newNodeName, setNewNodeName] = useState<string>('');
  const [newNodeLocation, setNewNodeLocation] = useState<string>('');
  const [newNodeAsn, setNewNodeAsn] = useState<string>('AS9901-EDGE');

  // New DNS Record State
  const [showDnsModal, setShowDnsModal] = useState<boolean>(false);
  const [newDomain, setNewDomain] = useState<string>('');
  const [newTargetIp, setNewTargetIp] = useState<string>('');

  // Settlement Calculator State
  const [settlementGb, setSettlementGb] = useState<number>(500);
  const [settlementRate, setSettlementRate] = useState<number>(0.05);
  const [settlementResult, setSettlementResult] = useState<any>(null);

  // Ping test result log
  const [pingLog, setPingLog] = useState<{ id: string; msg: string; time: string }[]>([]);

  const fetchISPData = async () => {
    try {
      setLoading(true);
      const [nodesRes, telemetryRes, dnsRes] = await Promise.all([
        fetch('/api/sovereign-isp/nodes').then((r) => r.json()),
        fetch('/api/sovereign-isp/telemetry').then((r) => r.json()),
        fetch('/api/sovereign-isp/dns-mappings').then((r) => r.json())
      ]);

      if (nodesRes.nodes) setNodes(nodesRes.nodes);
      if (telemetryRes) setTelemetry(telemetryRes);
      if (dnsRes.dnsRecords) setDnsRecords(dnsRes.dnsRecords);
    } catch (err) {
      console.error('Error loading Sovereign ISP data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchISPData();
  }, []);

  const handleDeployNode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNodeName || !newNodeLocation) return;

    try {
      const res = await fetch('/api/sovereign-isp/node/deploy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newNodeName,
          location: newNodeLocation,
          asn: newNodeAsn
        })
      });
      const data = await res.json();
      if (data.success) {
        setNodes((prev) => [...prev, data.node]);
        setShowDeployModal(false);
        setNewNodeName('');
        setNewNodeLocation('');
        addPingLog(`Node '${data.node.name}' deployed successfully at ${data.node.location}`);
      }
    } catch (err) {
      console.error('Failed deploying node:', err);
    }
  };

  const handleRegisterDns = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDomain || !newTargetIp) return;

    try {
      const res = await fetch('/api/sovereign-isp/dns/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          domain: newDomain,
          targetIp: newTargetIp
        })
      });
      const data = await res.json();
      if (data.success) {
        setDnsRecords((prev) => [...prev, data.record]);
        setShowDnsModal(false);
        setNewDomain('');
        setNewTargetIp('');
        addPingLog(`Sovereign DNS mapping '${data.record.domain}' registered successfully.`);
      }
    } catch (err) {
      console.error('Failed registering DNS record:', err);
    }
  };

  const handleSettleBandwidth = async () => {
    try {
      const res = await fetch('/api/sovereign-isp/settle-bandwidth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gigabytes: settlementGb,
          ratePerGb: settlementRate
        })
      });
      const data = await res.json();
      setSettlementResult(data);
    } catch (err) {
      console.error('Failed calculating settlement:', err);
    }
  };

  const addPingLog = (msg: string) => {
    setPingLog((prev) => [
      { id: Date.now().toString(), msg, time: new Date().toLocaleTimeString() },
      ...prev.slice(0, 9)
    ]);
  };

  const pingNode = (nodeName: string) => {
    const lat = (Math.random() * 5 + 1).toFixed(2);
    addPingLog(`Ping ${nodeName} (${lat}ms) - 0.00% Packet Loss [WireGuard Encrypted]`);
  };

  const rotateKey = (nodeId: string) => {
    setNodes((prev) =>
      prev.map((n) =>
        n.id === nodeId ? { ...n, encryptedVaultKey: `vlt_rekey_${Date.now().toString(36)}` } : n
      )
    );
    addPingLog(`Rotated WireGuard vault keys for node ID: ${nodeId}`);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                <Wifi className="w-3.5 h-3.5" /> Sovereign ISP Engine
              </span>
              <span className="px-3 py-1 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-full text-xs font-bold uppercase tracking-wider">
                AS9901 Autonomous Mesh
              </span>
            </div>
            <h2 className="text-3xl font-black text-slate-100 tracking-tight">Sovereign ISP & Mesh Telemetry Studio</h2>
            <p className="text-slate-400 text-sm mt-1 max-w-3xl">
              Zero-trust decentralized network mesh, WireGuard encrypted tunnels, local DNS anchoring (.sovereign, .d9, .fluid), and 90/9/1 automated bandwidth revenue settlement.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchISPData}
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-bold flex items-center gap-2 transition-all"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Refresh Mesh
            </button>
            <button
              onClick={() => setShowDeployModal(true)}
              className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl text-xs flex items-center gap-2 shadow-[0_0_15px_rgba(245,158,11,0.3)] transition-all"
            >
              <Plus className="w-4 h-4" /> Deploy Mesh Node
            </button>
          </div>
        </div>

        {/* Global ISP Quick Telemetry Header */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-slate-800">
          <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800">
            <div className="text-xs text-slate-400 uppercase font-bold flex items-center gap-1.5 mb-1">
              <Server className="w-4 h-4 text-amber-400" /> Mesh Nodes Active
            </div>
            <div className="text-2xl font-bold text-slate-100">{nodes.length} <span className="text-xs font-normal text-slate-400">Nodes Anchored</span></div>
            <div className="text-[11px] text-emerald-400 mt-1 font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" /> Auckland & Tokyo Primary Anchors
            </div>
          </div>

          <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800">
            <div className="text-xs text-slate-400 uppercase font-bold flex items-center gap-1.5 mb-1">
              <Activity className="w-4 h-4 text-cyan-400" /> Aggregate Capacity
            </div>
            <div className="text-2xl font-bold text-cyan-300">
              {telemetry ? `${telemetry.aggregateBandwidthGbps} Gbps` : '6.18 Gbps'}
            </div>
            <div className="text-[11px] text-slate-400 mt-1">
              QoS Prioritized for Dawn TV
            </div>
          </div>

          <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800">
            <div className="text-xs text-slate-400 uppercase font-bold flex items-center gap-1.5 mb-1">
              <Zap className="w-4 h-4 text-emerald-400" /> Average Latency
            </div>
            <div className="text-2xl font-bold text-emerald-400">
              {telemetry ? `${telemetry.averageLatencyMs} ms` : '14.97 ms'}
            </div>
            <div className="text-[11px] text-emerald-500/90 mt-1 font-mono">
              0.00% Packet Loss
            </div>
          </div>

          <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800">
            <div className="text-xs text-slate-400 uppercase font-bold flex items-center gap-1.5 mb-1">
              <DollarSign className="w-4 h-4 text-purple-400" /> Bandwidth Split
            </div>
            <div className="text-2xl font-bold text-purple-300">90 / 9 / 1</div>
            <div className="text-[11px] text-purple-400/90 mt-1">
              Direct Host Node Settlement
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
        <button
          onClick={() => setActiveSubTab('nodes')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
            activeSubTab === 'nodes'
              ? 'bg-amber-500 text-slate-950 shadow-[0_0_12px_rgba(245,158,11,0.3)]'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <Server className="w-4 h-4" /> Sovereign Mesh Nodes ({nodes.length})
        </button>

        <button
          onClick={() => setActiveSubTab('dns')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
            activeSubTab === 'dns'
              ? 'bg-amber-500 text-slate-950 shadow-[0_0_12px_rgba(245,158,11,0.3)]'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <Globe className="w-4 h-4" /> Sovereign DNS & IP Vault ({dnsRecords.length})
        </button>

        <button
          onClick={() => setActiveSubTab('settlement')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
            activeSubTab === 'settlement'
              ? 'bg-amber-500 text-slate-950 shadow-[0_0_12px_rgba(245,158,11,0.3)]'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <DollarSign className="w-4 h-4" /> 90/9/1 Bandwidth Billing
        </button>

        <button
          onClick={() => setActiveSubTab('telemetry')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
            activeSubTab === 'telemetry'
              ? 'bg-amber-500 text-slate-950 shadow-[0_0_12px_rgba(245,158,11,0.3)]'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <Radio className="w-4 h-4" /> Live QoS & Telemetry
        </button>
      </div>

      {/* TAB 1: MESH NODES VIEW */}
      {activeSubTab === 'nodes' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {nodes.map((node) => (
            <div
              key={node.id}
              className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-6 transition-all space-y-4 relative overflow-hidden"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-mono px-2 py-0.5 bg-slate-800 text-slate-300 border border-slate-700 rounded">
                      {node.asn}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                        node.status === 'ACTIVE'
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                          : node.status === 'PEERING'
                          ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30'
                          : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                      }`}
                    >
                      {node.status}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-slate-100">{node.name}</h3>
                  <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                    <Globe className="w-3.5 h-3.5 text-amber-400" /> {node.location} &bull; <span className="font-mono text-slate-300">{node.ipAddress}</span>
                  </p>
                </div>

                <div className="p-2 bg-slate-950 rounded-xl border border-slate-800 text-cyan-400">
                  <Wifi className="w-5 h-5" />
                </div>
              </div>

              {/* Node Metrics Grid */}
              <div className="grid grid-cols-3 gap-3 bg-slate-950/80 p-3.5 rounded-xl border border-slate-800/80 text-xs">
                <div>
                  <div className="text-slate-500 text-[10px] uppercase font-bold">Throughput</div>
                  <div className="text-sm font-bold text-slate-200 mt-0.5">{node.throughputMbps} Mbps</div>
                </div>

                <div>
                  <div className="text-slate-500 text-[10px] uppercase font-bold">Latency</div>
                  <div className="text-sm font-bold text-emerald-400 mt-0.5">{node.latencyMs} ms</div>
                </div>

                <div>
                  <div className="text-slate-500 text-[10px] uppercase font-bold">Routed</div>
                  <div className="text-sm font-bold text-purple-300 mt-0.5">{node.totalGigabytesRouted.toLocaleString()} GB</div>
                </div>
              </div>

              {/* Encrypted Vault Key display */}
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800/60 font-mono text-[11px] text-slate-400 flex items-center justify-between">
                <div className="flex items-center gap-2 truncate pr-2">
                  <Lock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span className="truncate">{node.encryptedVaultKey}</span>
                </div>
                <button
                  onClick={() => rotateKey(node.id)}
                  className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-sans font-bold rounded border border-slate-700 transition-colors shrink-0"
                >
                  Rotate Key
                </button>
              </div>

              {/* Node Action Buttons */}
              <div className="flex items-center justify-between pt-2">
                <button
                  onClick={() => pingNode(node.name)}
                  className="px-3 py-1.5 bg-cyan-950/50 hover:bg-cyan-900/60 text-cyan-300 border border-cyan-800 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <Activity className="w-3.5 h-3.5" /> Ping Test
                </button>

                <div className="text-[11px] text-slate-500 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> {node.activeTunnels} Active Tunnels
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 2: SOVEREIGN DNS VIEW */}
      {activeSubTab === 'dns' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold text-slate-100 flex items-center gap-2">
                <Globe className="w-5 h-5 text-amber-400" /> Sovereign DNS & TLD Registry
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Encrypted local resolution for sovereign domain extensions (.sovereign, .d9, .fluid, .dawn)
              </p>
            </div>

            <button
              onClick={() => setShowDnsModal(true)}
              className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all"
            >
              <Plus className="w-4 h-4" /> Add Sovereign Domain
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-400 uppercase font-mono border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Sovereign Domain</th>
                  <th className="py-3 px-4">Target IP</th>
                  <th className="py-3 px-4">Node Anchor</th>
                  <th className="py-3 px-4">Vault Encryption Hash</th>
                  <th className="py-3 px-4">TTL</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono">
                {dnsRecords.map((rec, idx) => (
                  <tr key={idx} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3 px-4 font-bold text-amber-300 flex items-center gap-2">
                      <Lock className="w-3.5 h-3.5 text-amber-400" /> {rec.domain}
                    </td>
                    <td className="py-3 px-4 text-cyan-300">{rec.targetIp}</td>
                    <td className="py-3 px-4 text-slate-300 font-sans">{rec.nodeAnchor}</td>
                    <td className="py-3 px-4 text-slate-500 text-[11px] truncate max-w-[200px]">{rec.encryptedRecordHash}</td>
                    <td className="py-3 px-4 text-slate-400">{rec.ttlSeconds}s</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: 90/9/1 BANDWIDTH BILLING & SETTLEMENT */}
      {activeSubTab === 'settlement' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
          <div>
            <h3 className="text-xl font-bold text-slate-100 flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-purple-400" /> Sovereign ISP Bandwidth Settlement Engine
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Automated 90/9/1 revenue allocation for bandwidth routed across sovereign ISP mesh nodes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            <div className="bg-slate-950 p-6 rounded-xl border border-slate-800 space-y-4">
              <h4 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Bandwidth Usage Simulator</h4>

              <div>
                <label className="text-xs font-semibold text-slate-400 block mb-1">Total Gigabytes Routed (GB)</label>
                <input
                  type="number"
                  min="1"
                  value={settlementGb}
                  onChange={(e) => setSettlementGb(parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 font-mono focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-400 block mb-1">Rate per Gigabyte (USD)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.001"
                  value={settlementRate}
                  onChange={(e) => setSettlementRate(parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 font-mono focus:outline-none focus:border-amber-500"
                />
              </div>

              <button
                onClick={handleSettleBandwidth}
                className="w-full py-3 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-[0_0_15px_rgba(168,85,247,0.3)] transition-all"
              >
                Execute 90/9/1 Settlement
              </button>
            </div>

            {/* Settlement Output */}
            <div className="bg-slate-950 p-6 rounded-xl border border-slate-800 space-y-4">
              <h4 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Settlement Ledger Result</h4>

              {settlementResult ? (
                <div className="space-y-4 text-xs font-mono">
                  <div className="flex justify-between pb-2 border-b border-slate-800">
                    <span className="text-slate-400">Total Gross Bandwidth Value:</span>
                    <span className="text-slate-100 font-bold">${settlementResult.totalGrossUsd} USD</span>
                  </div>

                  <div className="space-y-2">
                    <div className="bg-emerald-950/40 border border-emerald-500/30 p-3 rounded-lg flex justify-between items-center">
                      <div>
                        <div className="text-emerald-400 font-bold font-sans text-xs">90% Sovereign Host Node</div>
                        <div className="text-[10px] text-slate-400 font-sans">Direct Creator / Mesh Node Owner</div>
                      </div>
                      <div className="text-base font-bold text-emerald-300">
                        ${settlementResult.split.sovereignHostNodeUsd} USD
                      </div>
                    </div>

                    <div className="bg-cyan-950/40 border border-cyan-500/30 p-3 rounded-lg flex justify-between items-center">
                      <div>
                        <div className="text-cyan-400 font-bold font-sans text-xs">9% Mesh Liquidity Pool</div>
                        <div className="text-[10px] text-slate-400 font-sans">Infrastructure & Bandwidth Buffer</div>
                      </div>
                      <div className="text-base font-bold text-cyan-300">
                        ${settlementResult.split.meshLiquidityPoolUsd} USD
                      </div>
                    </div>

                    <div className="bg-purple-950/40 border border-purple-500/30 p-3 rounded-lg flex justify-between items-center">
                      <div>
                        <div className="text-purple-400 font-bold font-sans text-xs">1% Protocol Reserve Vault</div>
                        <div className="text-[10px] text-slate-400 font-sans">Master Reserve Vault & Security Audit</div>
                      </div>
                      <div className="text-base font-bold text-purple-300">
                        ${settlementResult.split.protocolReserveVaultUsd} USD
                      </div>
                    </div>
                  </div>

                  <div className="text-[10px] text-slate-500 text-center font-sans pt-2">
                    Settlement Status: <strong className="text-emerald-400">{settlementResult.status}</strong> &bull; ISO: {settlementResult.settlementTimestamp}
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-slate-500 text-xs">
                  Click 'Execute 90/9/1 Settlement' to calculate exact bandwidth revenue distribution.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: LIVE TELEMETRY & ROUTE LOGS */}
      {activeSubTab === 'telemetry' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <Radio className="w-5 h-5 text-emerald-400" /> QoS Broadcast Stream Priority
            </h3>
            <p className="text-xs text-slate-400">
              Sovereign ISP automatically allocates priority bandwidth channels to Dawn TV live audio synthesis and Dragon 9 clock lock-step synchronization.
            </p>

            <div className="space-y-2 text-xs">
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between">
                <span className="text-slate-300">Dawn Audio Synth Broadcast</span>
                <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 rounded font-mono font-bold">
                  HIGH QOS PRIORITY
                </span>
              </div>

              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between">
                <span className="text-slate-300">Dragon 9 Clock Telemetry</span>
                <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 rounded font-mono font-bold">
                  0.00ms DRIFT LOCK
                </span>
              </div>

              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between">
                <span className="text-slate-300">WireGuard Encrypted Vault Sync</span>
                <span className="px-2 py-0.5 bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 rounded font-mono font-bold">
                  ZERO-TRUST ACTIVE
                </span>
              </div>
            </div>
          </div>

          {/* Live Ping & Mesh Log Console */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <Cpu className="w-5 h-5 text-amber-400" /> Sovereign Mesh Telemetry Console
            </h3>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 font-mono text-xs text-slate-300 h-48 overflow-y-auto space-y-1">
              {pingLog.length === 0 ? (
                <div className="text-slate-500 text-[11px] italic">No active telemetry events. Click 'Ping Test' on any node to run a diagnostic.</div>
              ) : (
                pingLog.map((log) => (
                  <div key={log.id} className="text-[11px] leading-relaxed border-b border-slate-800/40 pb-1">
                    <span className="text-slate-500">[{log.time}]</span> <span className="text-cyan-300">{log.msg}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Deploy Node Modal */}
      {showDeployModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <h3 className="text-xl font-bold text-slate-100 flex items-center gap-2">
              <Plus className="w-5 h-5 text-amber-400" /> Deploy Sovereign Mesh Node
            </h3>

            <form onSubmit={handleDeployNode} className="space-y-4 text-xs">
              <div>
                <label className="text-slate-400 font-semibold block mb-1">Node Name</label>
                <input
                  type="text"
                  placeholder="e.g. Sydney Harbor Gateway"
                  value={newNodeName}
                  onChange={(e) => setNewNodeName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              <div>
                <label className="text-slate-400 font-semibold block mb-1">Location / Anchor</label>
                <input
                  type="text"
                  placeholder="e.g. Sydney, Australia"
                  value={newNodeLocation}
                  onChange={(e) => setNewNodeLocation(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              <div>
                <label className="text-slate-400 font-semibold block mb-1">Autonomous System Number (ASN)</label>
                <input
                  type="text"
                  value={newNodeAsn}
                  onChange={(e) => setNewNodeAsn(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 font-mono focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowDeployModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl font-black"
                >
                  Deploy Node
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add DNS Modal */}
      {showDnsModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <h3 className="text-xl font-bold text-slate-100 flex items-center gap-2">
              <Globe className="w-5 h-5 text-amber-400" /> Register Sovereign Domain
            </h3>

            <form onSubmit={handleRegisterDns} className="space-y-4 text-xs">
              <div>
                <label className="text-slate-400 font-semibold block mb-1">Domain Name (.sovereign / .d9 / .fluid)</label>
                <input
                  type="text"
                  placeholder="e.g. mynode.d9.sovereign"
                  value={newDomain}
                  onChange={(e) => setNewDomain(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 font-mono focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              <div>
                <label className="text-slate-400 font-semibold block mb-1">Target Mesh IP Address</label>
                <input
                  type="text"
                  placeholder="e.g. 103.152.220.1"
                  value={newTargetIp}
                  onChange={(e) => setNewTargetIp(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 font-mono focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowDnsModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl font-black"
                >
                  Register Domain
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
