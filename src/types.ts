export * from './types/dragon9-architecture';

export interface ApexWindow {
  name: string;
  isActive: boolean;
  type: 'midday' | 'midnight' | 'none';
  startMinute: number;
  endMinute: number;
  description: string;
}

export interface Dragon9TimeState {
  standardTime: string; // HH:mm:ss
  solarNormTime: string; // e.g., "11:55:00 AM Solar"
  dtimeString: string; // e.g., "08:24 DTIME" or "13:18 DTIME"
  fullDtimeString: string; // e.g., "CYCLE A • 08:24 DTIME"
  totalDayMs: number;
  fractionalDailyMinute: number; // 0.0 to 1440.0
  cycleName: 'Cycle A' | 'Cycle B';
  cycleMinute: number; // 0.0 to 720.0
  dragonHour: number | '13th Space';
  dragonHourMinute: number; // 0 to 54
  isApexActive: boolean;
  apexWindowName: string;
  apexType: 'midday' | 'midnight' | 'none';
  driftMs: number; // 0.00ms lock-step accuracy
  isTransitionZone: boolean;
  cycleProgressPercent: number; // 0 - 100%
  masterGridSynced: boolean;
}

export interface SystemLayerSpec {
  layer: string;
  implementation: string;
  keyResponsibility: string;
  category: 'engine' | 'frontend' | 'automation' | 'storage' | 'economic' | 'network' | 'sovereign-isp';
}

export interface EconomicSplitResult {
  total: number;
  sovereignNode: number; // 90%
  networkLiquidity: number; // 9%
  protocolReserve: number; // 1%
  formatted: {
    sovereignNode: string;
    networkLiquidity: string;
    protocolReserve: string;
  };
}

export interface BroadcastCue {
  id: string;
  timeMinute: number;
  title: string;
  type: 'APEX_CEREMONY' | 'HARMONIC_PULSE' | 'DECK_TRANSITION' | 'STANDARD_BLOCK';
  status: 'PENDING' | 'LIVE' | 'COMPLETED';
  audioFreq: number;
}

export interface MasterBlueprintSchema {
  version: string;
  generatedAt: string;
  engine: {
    name: string;
    totalDailyAllocationMinutes: number;
    structure: {
      standardHoursCount: number;
      standardHourDurationMinutes: number;
      standardHoursTotalMinutes: number;
      openTransition: {
        name: string;
        description: string;
        durationMinutes: string;
      };
      apexWedges: {
        count: number;
        durationMinutesPerWedge: number;
        totalApexMinutes: number;
        windows: Array<{
          name: string;
          startMinute?: number;
          endMinute?: number;
          anchor: string;
          [key: string]: any;
        }>;
      };
    };
    dynamicCalculation: {
      driftEliminationMethod: string;
      targetDriftMs: number;
    };
  };
  platformArchitecture: {
    systemLayers: SystemLayerSpec[];
  };
  economicLogic: {
    rule: string;
    allocations: Array<{
      label: string;
      percentage: number;
      recipient: string;
    }>;
  };
}
