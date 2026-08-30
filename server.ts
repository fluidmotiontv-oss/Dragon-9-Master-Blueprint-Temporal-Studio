import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Helper for Gemini AI client with lazy init
let aiClient: GoogleGenAI | null = null;
function getGeminiClient() {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (key) {
      aiClient = new GoogleGenAI({ apiKey: key });
    }
  }
  return aiClient;
}

// Master Blueprint Static Specifications Data
const masterBlueprint = {
  manifest_version: 3,
  name: "Dragon 9 Master Blueprint & Temporal Studio",
  short_name: "D9 Temporal Studio",
  version: "1.0.0",
  version_name: "Apex Genesis",
  description: "Unified sovereign engine for the Dragon Nine ecosystem. Features a real-time D9 temporal clock (54-minute hours, 26.667-hour cycles), 90/9/1 Sovereign Split economic calculator, Fluid Motion TV broadcast deck, Harmony Notes system, and a TypeScript/JSON manifest compiler.",
  author: "Tim Doing — Fluid Motion TV",
  homepage_url: "https://fluidmotion.tv",
  repository: {
    type: "git",
    url: "https://github.com/dragonnine/d9-temporal-studio"
  },
  icons: {
    "16": "assets/d9-icon-16.png",
    "32": "assets/d9-icon-32.png",
    "48": "assets/d9-icon-48.png",
    "128": "assets/d9-icon-128.png"
  },
  categories: ["productivity", "utilities", "developer_tools"],
  keywords: [
    "dragon nine",
    "fluid motion",
    "temporal clock",
    "sovereign split",
    "90/9/1",
    "broadcast deck",
    "harmony notes",
    "shavings",
    "void voting"
  ],
  requestFramePermissions: [
    "storage",
    "activeTab",
    "scripting",
    "unlimitedStorage"
  ],
  "host_permissions": [
    "https://fluidmotion.tv/*",
    "https://*.dragonnine.io/*"
  ],
  "majorCapabilities": [
    "MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API",
    "MAJOR_CAPABILITY_REALTIME_DATA_STREAM",
    "MAJOR_CAPABILITY_WEBSOCKET_MESH_GATEWAY",
    "MAJOR_CAPABILITY_LOCAL_SOVEREIGN_STORAGE"
  ],
  modules: {
    temporal_clock: {
      enabled: true,
      cycle_hours: 26.667,
      hour_duration_minutes: 54,
      apex_periods_per_day: 2,
      apex_peak_degrees: 9
    },
    sovereign_split: {
      enabled: true,
      default_distribution: {
        sovereign: 90,
        harmony: 9,
        void: 1
      },
      currency: "shavings"
    },
    broadcast_deck: {
      enabled: true,
      auto_queue: true,
      mesh_gateway: true
    },
    harmony_notes: {
      enabled: true,
      sync_strategy: "realtime"
    },
    jewel_slots: {
      enabled: false,
      mode: "dormant"
    }
  },
  telemetry: {
    heartbeat_interval_ms: 8000,
    log_level: "warn"
  },
  build: {
    target: "es2022",
    bundler: "vite",
    framework: "react",
    styling: "tailwindcss",
    port: 5173,
    base_path: "/unified-studio/"
  },
  generatedAt: new Date().toISOString(),
  engine: {
    name: "Dragon 9 Core Mathematical & Temporal Engine",
    totalDailyAllocationMinutes: 1440,
    structure: {
      standardHoursCount: 12,
      standardHourDurationMinutes: 54,
      standardHoursTotalMinutes: 648,
      openTransition: {
        name: "13th Space (Open Transition)",
        description: "Unnumbered transition zone leading directly into the Apex Wedge, keeping cycle fluid rather than rigid",
        durationMinutes: "Variable / Open"
      },
      apexWedges: {
        count: 2,
        durationMinutesPerWedge: 18,
        totalApexMinutes: 36,
        windows: [
          {
            name: "Midday Apex",
            startMinute: 711.0,
            endMinute: 729.0,
            anchor: "12:00 PM"
          },
          {
            name: "Midnight Apex",
            startMinuteRange1: { startMinute: 1431.0, endMinute: 1440.0 },
            startMinuteRange2: { startMinute: 0.0, endMinute: 9.0 },
            anchor: "00:00 AM / 12:00 AM"
          }
        ]
      }
    },
    dynamicCalculation: {
      driftEliminationMethod: "Local client ms to daily fractional minute conversion before applying 54m offsets and 18m pause state checks",
      targetDriftMs: 0
    }
  },
  platformArchitecture: {
    systemLayers: [
      { layer: "Temporal Engine", implementation: "dragon9-clock.ts / Hooks", keyResponsibility: "Calculates hour index, minute progress, and Apex window state in real-time." },
      { layer: "Frontend Framework", implementation: "React / Vite", keyResponsibility: "Delivers zero-latency UI rendering, TV automation decks, and visual clock dials." },
      { layer: "Media Automation", implementation: "Dawn Engine & TV Deck", keyResponsibility: "Aligns live audio synthesis, video playout, and broadcast schedules to temporal states." },
      { layer: "Data & Storage", implementation: "Local-First / Encrypted Vaults", keyResponsibility: "Ensures user privacy, sovereign data ownership, and instant local execution." },
      { layer: "Economic Logic", implementation: "90 / 9 / 1 Split Engine", keyResponsibility: "Encodes sovereign value allocation directly into platform transactions." },
      { layer: "Sovereign ISP", implementation: "WireGuard Mesh / Autonomous Node Routing", keyResponsibility: "Decentralized zero-trust ISP mesh routing, local DNS anchoring, and sovereign bandwidth 90/9/1 settlement." }
    ]
  },
  sovereignISP: {
    protocol: "Sovereign Mesh WireGuard Tunnel (AS9901)",
    dnsTLDs: [".sovereign", ".d9", ".fluid", ".dawn"],
    primaryNodeAnchor: "Auckland / Raglan, New Zealand",
    secondaryNodeAnchor: "Tokyo, Japan",
    settlementModel: "90% Creator/Host, 9% Mesh Liquidity, 1% Protocol Reserve",
    qosPriority: "Dawn Media Broadcast Stream & Real-Time Lock-Step Telemetry"
  },
  economicLogic: {
    rule: "90 / 9 / 1 Split",
    currency: "shavings",
    allocations: [
      { label: "Sovereign Node", percentage: 90, recipient: "Creator / Operating Node" },
      { label: "Network Liquidity", percentage: 9, recipient: "Eco-Vault / Liquidity Pool" },
      { label: "Protocol Reserve", percentage: 1, recipient: "Master Reserve Vault" }
    ]
  }
};

// API Endpoints
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/api/dragon9/manifest', (req, res) => {
  res.json(masterBlueprint);
});

// ============================================================================
// SOVEREIGN ISP BACKEND STATE & ENDPOINTS
// ============================================================================

const sovereignNodes = [
  {
    id: "node-nz-01",
    name: "Raglan Anchor Alpha",
    location: "Auckland / Raglan, NZ",
    ipAddress: "103.152.220.1",
    asn: "AS9901-NZ",
    status: "ACTIVE",
    throughputMbps: 1250,
    latencyMs: 1.2,
    activeTunnels: 48,
    encryptedVaultKey: "vlt_nz_9901_raglan_master_sec",
    totalGigabytesRouted: 14820
  },
  {
    id: "node-jp-02",
    name: "Tokyo Gateway Meridian",
    location: "Tokyo, Japan",
    ipAddress: "150.95.88.42",
    asn: "AS9901-JP",
    status: "PEERING",
    throughputMbps: 2100,
    latencyMs: 14.8,
    activeTunnels: 124,
    encryptedVaultKey: "vlt_jp_9901_tokyo_meridian_sec",
    totalGigabytesRouted: 32900
  },
  {
    id: "node-us-03",
    name: "Pacific Rim Relay",
    location: "San Francisco, US",
    ipAddress: "198.51.100.88",
    asn: "AS9901-US",
    status: "ACTIVE",
    throughputMbps: 1850,
    latencyMs: 22.4,
    activeTunnels: 92,
    encryptedVaultKey: "vlt_us_9901_pacific_relay_sec",
    totalGigabytesRouted: 21450
  },
  {
    id: "node-eu-04",
    name: "Geneva Vault Mesh Node",
    location: "Geneva, Switzerland",
    ipAddress: "185.190.140.12",
    asn: "AS9901-EU",
    status: "STANDBY",
    throughputMbps: 980,
    latencyMs: 41.5,
    activeTunnels: 19,
    encryptedVaultKey: "vlt_eu_9901_geneva_vault_sec",
    totalGigabytesRouted: 8730
  }
];

const sovereignDNSMappings = [
  {
    domain: "studio.dragon9.sovereign",
    targetIp: "103.152.220.1",
    nodeAnchor: "Raglan Anchor Alpha",
    encryptedRecordHash: "sha256_d9_studio_master_anchor_key",
    ttlSeconds: 60
  },
  {
    domain: "dawn.tv.fluid",
    targetIp: "150.95.88.42",
    nodeAnchor: "Tokyo Gateway Meridian",
    encryptedRecordHash: "sha256_dawn_tv_stream_live_key",
    ttlSeconds: 30
  },
  {
    domain: "vault.sovereign.isp",
    targetIp: "185.190.140.12",
    nodeAnchor: "Geneva Vault Mesh Node",
    encryptedRecordHash: "sha256_geneva_sovereign_vault_key",
    ttlSeconds: 300
  }
];

app.get('/api/sovereign-isp/nodes', (req, res) => {
  res.json({
    success: true,
    nodes: sovereignNodes,
    totalNodes: sovereignNodes.length,
    activeNodes: sovereignNodes.filter(n => n.status === 'ACTIVE' || n.status === 'PEERING').length
  });
});

app.get('/api/sovereign-isp/telemetry', (req, res) => {
  const aggregateMbps = sovereignNodes.reduce((acc, n) => acc + n.throughputMbps, 0);
  const totalGb = sovereignNodes.reduce((acc, n) => acc + n.totalGigabytesRouted, 0);
  
  res.json({
    timestamp: new Date().toISOString(),
    activeNodesCount: sovereignNodes.length,
    aggregateBandwidthGbps: Number((aggregateMbps / 1000).toFixed(2)),
    averageLatencyMs: 14.97,
    packetLossPercent: 0.00,
    dawnStreamPriorityQoS: true,
    d9CycleSynced: true,
    totalGigabytesRouted: totalGb,
    zeroDriftVerified: true
  });
});

app.get('/api/sovereign-isp/dns-mappings', (req, res) => {
  res.json({
    success: true,
    dnsRecords: sovereignDNSMappings,
    tlds: [".sovereign", ".d9", ".fluid", ".dawn"]
  });
});

app.post('/api/sovereign-isp/node/deploy', (req, res) => {
  const { name, location, ipAddress, asn } = req.body;
  if (!name || !location) {
    return res.status(400).json({ error: 'Missing name or location for Sovereign ISP node.' });
  }

  const newNode = {
    id: `node-custom-${Date.now().toString(36)}`,
    name,
    location,
    ipAddress: ipAddress || `103.152.${Math.floor(Math.random() * 200)}.${Math.floor(Math.random() * 250)}`,
    asn: asn || `AS9901-CUSTOM`,
    status: 'ACTIVE' as const,
    throughputMbps: Math.floor(Math.random() * 1500) + 500,
    latencyMs: Number((Math.random() * 10 + 2).toFixed(1)),
    activeTunnels: 1,
    encryptedVaultKey: `vlt_custom_${Date.now()}_sec`,
    totalGigabytesRouted: 0
  };

  sovereignNodes.push(newNode);

  res.json({
    success: true,
    message: `Sovereign ISP node '${name}' successfully anchored to mesh network!`,
    node: newNode
  });
});

app.post('/api/sovereign-isp/dns/register', (req, res) => {
  const { domain, targetIp, nodeAnchor } = req.body;
  if (!domain || !targetIp) {
    return res.status(400).json({ error: 'Missing domain or target IP.' });
  }

  const newRecord = {
    domain: domain.endsWith('.sovereign') || domain.endsWith('.d9') || domain.endsWith('.fluid') || domain.endsWith('.dawn')
      ? domain
      : `${domain}.sovereign`,
    targetIp,
    nodeAnchor: nodeAnchor || "Raglan Anchor Alpha",
    encryptedRecordHash: `sha256_${Date.now()}_sovereign_dns_record`,
    ttlSeconds: 60
  };

  sovereignDNSMappings.push(newRecord);

  res.json({
    success: true,
    message: `Sovereign DNS record '${newRecord.domain}' successfully anchored!`,
    record: newRecord
  });
});

app.post('/api/sovereign-isp/settle-bandwidth', (req, res) => {
  const { gigabytes, ratePerGb = 0.05 } = req.body;
  const gb = parseFloat(gigabytes) || 100;
  const totalAmount = gb * ratePerGb;

  const sovereignHostNode = totalAmount * 0.90; // 90% Creator/Host
  const meshLiquidityPool = totalAmount * 0.09; // 9% Infrastructure
  const protocolReserveVault = totalAmount * 0.01; // 1% Protocol

  res.json({
    gigabytes: gb,
    ratePerGb,
    totalGrossUsd: Number(totalAmount.toFixed(4)),
    split: {
      sovereignHostNodePct: 90,
      sovereignHostNodeUsd: Number(sovereignHostNode.toFixed(4)),
      meshLiquidityPoolPct: 9,
      meshLiquidityPoolUsd: Number(meshLiquidityPool.toFixed(4)),
      protocolReserveVaultPct: 1,
      protocolReserveVaultUsd: Number(protocolReserveVault.toFixed(4))
    },
    settlementTimestamp: new Date().toISOString(),
    status: 'SETTLED_90_9_1'
  });
});

// Compile raw markdown/docs into Master Blueprint schema using AI or Rule-Engine
app.post('/api/dragon9/compile-doc', async (req, res) => {
  try {
    const { markdownText, customNotes } = req.body;
    if (!markdownText && !customNotes) {
      return res.status(400).json({ error: 'Missing document content to compile.' });
    }

    const ai = getGeminiClient();
    if (ai) {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `You are an expert compiler for the Dragon 9 Temporal Engine & Platform Architecture. 
Given the following documentation notes:

${markdownText || ''}
${customNotes ? `\nAdditional Notes:\n${customNotes}` : ''}

Extract and format a structured JSON manifest adhering to the Dragon 9 Blueprint format:
{
  "title": string,
  "summary": string,
  "mathematicalFormulas": array of objects with { "name", "formula", "description" },
  "systemLayers": array of objects with { "layer", "implementation", "keyResponsibility" },
  "economicRules": object,
  "extractedHooks": array of string signatures
}
Respond ONLY with valid JSON.`,
      });

      const rawText = response.text || '';
      const cleanJsonStr = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
      try {
        const parsed = JSON.parse(cleanJsonStr);
        return res.json({ success: true, compiledBlueprint: parsed, source: 'gemini-ai' });
      } catch (parseErr) {
        // Fallback if parsing fails
      }
    }

    // High quality rule-based parsing fallback
    const text = (markdownText || '') + ' ' + (customNotes || '');
    const lines = text.split('\n');
    const formulasFound: any[] = [];
    const layersFound: any[] = [];

    lines.forEach(line => {
      if (line.includes('=') || line.includes('×') || line.includes('*') || line.includes('+')) {
        formulasFound.push({
          name: line.split('=')[0]?.trim() || "Formula Segment",
          formula: line.trim(),
          description: "Scraped temporal / mathematical calculation rule"
        });
      }
      if (line.toLowerCase().includes('engine') || line.toLowerCase().includes('framework') || line.toLowerCase().includes('storage') || line.toLowerCase().includes('deck')) {
        const parts = line.split(':');
        layersFound.push({
          layer: parts[0]?.replace(/^[-*#\d.]+\s*/, '').trim() || "System Component",
          implementation: parts[1]?.trim() || "Integrated Module",
          keyResponsibility: "Scraped infrastructure specification"
        });
      }
    });

    res.json({
      success: true,
      compiledBlueprint: {
        title: "Compiled Dragon 9 Master Document",
        summary: `Successfully parsed ${lines.length} lines of technical specification into Dragon 9 Schema.`,
        mathematicalFormulas: formulasFound.length > 0 ? formulasFound : masterBlueprint.engine.structure,
        systemLayers: layersFound.length > 0 ? layersFound : masterBlueprint.platformArchitecture.systemLayers,
        economicRules: masterBlueprint.economicLogic,
        extractedHooks: [
          "useDragon9Clock() => { fractionalMinute, dragonHour, isApex, apexType }",
          "calculateDrift(clientMs) => number",
          "execute90_9_1Split(amount) => { sovereign, liquidity, reserve }"
        ]
      },
      source: 'rule-parser'
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Internal compilation error' });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Dragon 9 Studio Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
