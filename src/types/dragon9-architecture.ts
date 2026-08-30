/**
 * Dragon 9 Temporal Engine & Fluid Motion Architecture Schema
 * Version: 1.0.0
 * Unified Source of Truth
 */

// ============================================================================
// 1. TEMPORAL ENGINE TYPES
// ============================================================================

export type ApexType = 'MIDDAY_APEX' | 'MIDNIGHT_APEX' | 'NONE';

export type TemporalStateType = 'STANDARD_HOUR' | 'APEX_WEDGE';

export interface BaseTemporalState {
  type: TemporalStateType;
  /** Total elapsed fractional minutes in the 1,440-minute daily cycle (0.0 to 1439.99) */
  rawTotalMinutes: number;
  /** ISO timestamp of the current state calculation */
  timestamp: string;
}

export interface StandardHourState extends BaseTemporalState {
  type: 'STANDARD_HOUR';
  /** Hour number (1-12) or string '13 (Transition)' for the open transition space */
  hourNumber: number | '13 (Transition)';
  /** Current minute progress within the 54-minute hour block (0.00 to 53.99) */
  minuteInHour: number;
  /** True if currently in the unnumbered 13th hour transition zone */
  isTransitionHour: boolean;
}

export interface ApexWedgeState extends BaseTemporalState {
  type: 'APEX_WEDGE';
  apexType: ApexType;
  /** Elapsed minutes within the 18-minute Apex segment (0.00 to 17.99) */
  elapsedMinutesInApex: number;
  /** Remaining minutes in the current Apex segment (0.01 to 18.00) */
  remainingApexMinutes: number;
}

export type Dragon9TimeStateFull = StandardHourState | ApexWedgeState;

// ============================================================================
// 2. TEMPORAL CONFIGURATION SCHEMA
// ============================================================================

export interface ApexWindowConfig {
  type: ApexType;
  durationMinutes: number; // Always 18
  startMinute: number;
  endMinute: number;
  splitWindow?: {
    segmentAStart: number; // 1431
    segmentAEnd: number;   // 1440
    segmentBStart: number; // 0
    segmentBEnd: number;   // 9
  };
}

export interface Dragon9Config {
  totalDailyMinutes: number; // 1,440
  standardHourDurationMinutes: number; // 54
  standardHoursPerCycle: number; // 12
  apexWindows: {
    midday: ApexWindowConfig;
    midnight: ApexWindowConfig;
  };
  globalAnchorNode: {
    primaryLocation: string; // e.g., 'Auckland / Raglan'
    secondaryNode: string;   // 'Tokyo'
    purpose: 'Global Temporal Alignment & Cultural Rhythm';
  };
}

// ============================================================================
// 3. PLATFORM ARCHITECTURE & DAWN ENGINE
// ============================================================================

export type SystemLayer = 
  | 'TEMPORAL_ENGINE'
  | 'FRONTEND_REACT_VITE'
  | 'DAWN_ENGINE'
  | 'TV_AUTOMATION_DECK'
  | 'ENCRYPTED_VAULT'
  | 'SOVEREIGN_ISP';

export interface SovereignISPNode {
  id: string;
  name: string;
  location: string;
  ipAddress: string;
  asn: string; // Autonomous System Number e.g. AS9901
  status: 'ACTIVE' | 'PEERING' | 'STANDBY' | 'MAINTENANCE';
  throughputMbps: number;
  latencyMs: number;
  activeTunnels: number;
  encryptedVaultKey: string;
  totalGigabytesRouted: number;
}

export interface SovereignDNSMapping {
  domain: string;
  targetIp: string;
  nodeAnchor: string;
  encryptedRecordHash: string;
  ttlSeconds: number;
}

export interface SovereignISPTrafficTelemetry {
  timestamp: string;
  activeNodesCount: number;
  aggregateBandwidthGbps: number;
  averageLatencyMs: number;
  packetLossPercent: number;
  dawnStreamPriorityQoS: boolean;
  d9CycleSynced: boolean;
}

export interface DawnAudioSynthConfig {
  sampleRate: number; // e.g., 48000
  baseFrequencyHz: number;
  bpmSyncToD9: boolean;
  audioPlugins: string[];
}

export interface TVAutomationDeckConfig {
  deckId: string;
  autoPlayOnApex: boolean;
  overlayClockEnabled: boolean;
  activePlaylistId: string;
}

export interface SystemLayerStatus {
  layer: SystemLayer;
  status: 'ONLINE' | 'DEGRADED' | 'OFFLINE';
  lastPingMs: number;
  version: string;
}

// ============================================================================
// 4. SOVEREIGN ECONOMIC MODEL (90/9/1)
// ============================================================================

export interface SovereignEconomicSplit {
  /** Creator retention percentage (90%) */
  creatorAllocationPct: 90;
  /** Platform / Engine reinvestment percentage (9%) */
  infrastructureAllocationPct: 9;
  /** Community / Ecosystem reserve percentage (1%) */
  ecosystemAllocationPct: 1;
}

// ============================================================================
// 5. UNIFIED MASTER MANIFEST SCHEMA
// ============================================================================

export interface FluidMotionUnifiedManifest {
  manifestId: string;
  projectName: 'Fluid Motion Unified Studio';
  temporalConfig: Dragon9Config;
  economicModel: SovereignEconomicSplit;
  systemLayers: Record<SystemLayer, SystemLayerStatus>;
  dawnEngine: DawnAudioSynthConfig;
  tvAutomation: TVAutomationDeckConfig;
  lastSynchronizedAt: string;
}

export const DRAGON9_DEFAULT_CONFIG: Dragon9Config = {
  totalDailyMinutes: 1440,
  standardHourDurationMinutes: 54,
  standardHoursPerCycle: 12,
  apexWindows: {
    midday: {
      type: 'MIDDAY_APEX',
      durationMinutes: 18,
      startMinute: 711.0,
      endMinute: 729.0,
    },
    midnight: {
      type: 'MIDNIGHT_APEX',
      durationMinutes: 18,
      startMinute: 1431.0,
      endMinute: 9.0,
      splitWindow: {
        segmentAStart: 1431.0,
        segmentAEnd: 1440.0,
        segmentBStart: 0.0,
        segmentBEnd: 9.0,
      },
    },
  },
  globalAnchorNode: {
    primaryLocation: 'New Zealand',
    secondaryNode: 'Tokyo',
    purpose: 'Global Temporal Alignment & Cultural Rhythm',
  },
};

export const SOVEREIGN_SPLIT_CONFIG: SovereignEconomicSplit = {
  creatorAllocationPct: 90,
  infrastructureAllocationPct: 9,
  ecosystemAllocationPct: 1,
};
