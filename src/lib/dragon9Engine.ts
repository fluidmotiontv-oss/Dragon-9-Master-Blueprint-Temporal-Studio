import { Dragon9TimeState, EconomicSplitResult, BroadcastCue } from '../types';

/**
 * Dragon 9 Core Mathematical & Temporal Engine
 * 1,440 total daily minutes structured in perfect mathematical symmetry:
 * 
 * AM Phase (720 minutes):
 *   - 0.0m - 9.0m: Midnight Apex (Part 2 - 9m)
 *   - 9.0m - 657.0m: 12 Standard Hours x 54m = 648m
 *   - 657.0m - 711.0m: 13th Space Open Transition (54m)
 *   - 711.0m - 720.0m: Midday Apex (Part 1 - 9m)
 * 
 * PM Phase (720 minutes):
 *   - 720.0m - 729.0m: Midday Apex (Part 2 - 9m)
 *   - 729.0m - 1377.0m: 12 Standard Hours x 54m = 648m
 *   - 1377.0m - 1431.0m: 13th Space Open Transition (54m)
 *   - 1431.0m - 1440.0m: Midnight Apex (Part 1 - 9m)
 * 
 * Total = 1,440.000 Minutes (Zero-Drift Millisecond Conversion)
 */

export const TOTAL_DAILY_MINUTES = 1440;
export const STANDARD_HOUR_MINUTES = 54;
export const APEX_WEDGE_MINUTES = 18;

// Centered Apex Windows
export const MIDDAY_APEX_START = 711.0;  // 11:51 AM
export const MIDDAY_APEX_CENTER = 720.0; // 12:00 PM
export const MIDDAY_APEX_END = 729.0;    // 12:09 PM

export const MIDNIGHT_APEX_PART1_START = 1431.0; // 11:51 PM
export const MIDNIGHT_APEX_PART2_END = 9.0;       // 12:09 AM

// 13th Space Transition Zones
export const AM_TRANSITION_START = 657.0; // 10:57 AM to 11:51 AM (54m)
export const AM_TRANSITION_END = 711.0;

export const PM_TRANSITION_START = 1377.0; // 10:57 PM to 11:51 PM (54m)
export const PM_TRANSITION_END = 1431.0;

// Standard Hour Blocks
export const AM_HOURS_START = 9.0;
export const AM_HOURS_END = 657.0;

export const PM_HOURS_START = 729.0;
export const PM_HOURS_END = 1377.0;

/**
 * Convert any standard UTC timestamp, ISO date string, or Date object into D9 temporal standard state.
 * Maps standard time to 54-minute hours, 720-minute cycle-based D-Time.
 */
export function convertUtcToDTime(utcInput?: Date | string | number): Dragon9TimeState {
  if (!utcInput) {
    return calculateDragon9Time(new Date());
  }

  let dateObj: Date;
  if (utcInput instanceof Date) {
    dateObj = utcInput;
  } else if (typeof utcInput === 'number') {
    dateObj = new Date(utcInput);
  } else {
    dateObj = new Date(utcInput);
  }

  if (isNaN(dateObj.getTime())) {
    dateObj = new Date();
  }

  return calculateDragon9Time(dateObj);
}

export function calculateDragon9Time(date: Date = new Date()): Dragon9TimeState {
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const seconds = date.getSeconds();
  const ms = date.getMilliseconds();

  // Convert to fractional minute of the day (0.0000 to 1440.0000)
  const totalDayMs = (hours * 3600 + minutes * 60 + seconds) * 1000 + ms;
  const rawMin = totalDayMs / 60000;
  const fractionalDailyMinute = Number(rawMin.toFixed(4));

  // Check Apex States
  const isMiddayApex = fractionalDailyMinute >= MIDDAY_APEX_START && fractionalDailyMinute < MIDDAY_APEX_END;
  const isMidnightApex = fractionalDailyMinute >= MIDNIGHT_APEX_PART1_START || fractionalDailyMinute < MIDNIGHT_APEX_PART2_END;
  const isApexActive = isMiddayApex || isMidnightApex;

  let apexType: 'midday' | 'midnight' | 'none' = 'none';
  let apexWindowName = 'Standard Cycle';

  if (isMiddayApex) {
    apexType = 'midday';
    apexWindowName = 'Midday Apex Wedge (711m - 729m)';
  } else if (isMidnightApex) {
    apexType = 'midnight';
    apexWindowName = 'Midnight Apex Wedge (1431m - 009m)';
  }

  // Check 13th Space (Open Transition)
  const isAMTransition = fractionalDailyMinute >= AM_TRANSITION_START && fractionalDailyMinute < AM_TRANSITION_END;
  const isPMTransition = fractionalDailyMinute >= PM_TRANSITION_START && fractionalDailyMinute < PM_TRANSITION_END;
  const isTransitionZone = isAMTransition || isPMTransition;

  // Determine Dragon Hour Index (1 to 12 for Cycle A, 13 to 24 for Cycle B, 13/25 Transition, 13/26 Apex) & Minute within Hour (0 to 54m)
  let dragonHour: number | '13th Space' = 1;
  let dragonHourMinute = 0;

  if (isApexActive) {
    dragonHour = isMiddayApex ? 13 : 26;
    if (isMiddayApex) {
      dragonHourMinute = Math.floor(fractionalDailyMinute - MIDDAY_APEX_START);
    } else if (fractionalDailyMinute >= MIDNIGHT_APEX_PART1_START) {
      dragonHourMinute = Math.floor(fractionalDailyMinute - MIDNIGHT_APEX_PART1_START);
    } else {
      dragonHourMinute = Math.floor(fractionalDailyMinute + 9);
    }
  } else if (isTransitionZone) {
    dragonHour = isAMTransition ? 13 : 25;
    const startMin = isAMTransition ? AM_TRANSITION_START : PM_TRANSITION_START;
    dragonHourMinute = Math.floor(fractionalDailyMinute - startMin);
  } else {
    // Standard 54m Dragon Hours (Cycle A: 1-12, Cycle B: 13-24)
    if (fractionalDailyMinute >= AM_HOURS_START && fractionalDailyMinute < AM_HOURS_END) {
      const elapsed = fractionalDailyMinute - AM_HOURS_START;
      const hIdx = Math.floor(elapsed / STANDARD_HOUR_MINUTES) + 1;
      dragonHour = Math.min(Math.max(hIdx, 1), 12);
      dragonHourMinute = Math.floor(elapsed % STANDARD_HOUR_MINUTES);
    } else if (fractionalDailyMinute >= PM_HOURS_START && fractionalDailyMinute < PM_HOURS_END) {
      const elapsed = fractionalDailyMinute - PM_HOURS_START;
      const hIdx = Math.floor(elapsed / STANDARD_HOUR_MINUTES) + 13;
      dragonHour = Math.min(Math.max(hIdx, 13), 24);
      dragonHourMinute = Math.floor(elapsed % STANDARD_HOUR_MINUTES);
    }
  }

  // Determine 720-Minute Cycle State (Cycle A = 0-720m, Cycle B = 720-1440m)
  const cycleName: 'Cycle A' | 'Cycle B' = fractionalDailyMinute < 720.0 ? 'Cycle A' : 'Cycle B';
  const cycleMinute = Number((fractionalDailyMinute % 720.0).toFixed(4));

  // Standard Clock String & Solar Norm Time
  const hh = String(hours).padStart(2, '0');
  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');
  const standardTime = `${hh}:${mm}:${ss}`;

  const ampm = hours >= 12 ? 'PM' : 'AM';
  const displayHours12 = hours % 12 === 0 ? 12 : hours % 12;
  const solarNormTime = `${String(displayHours12).padStart(2, '0')}:${mm}:${ss} ${ampm} Solar`;

  // Format D-Time (Dragon 9 Operational Time)
  let dtimeString = '';
  if (typeof dragonHour === 'number') {
    const hStr = String(dragonHour).padStart(2, '0');
    const mStr = String(dragonHourMinute).padStart(2, '0');
    dtimeString = `H${hStr}:${mStr} DTIME`;
  } else if (isApexActive) {
    const mStr = String(dragonHourMinute).padStart(2, '0');
    dtimeString = `H13:${mStr} APEX DTIME`;
  } else {
    const mStr = String(dragonHourMinute).padStart(2, '0');
    dtimeString = `H13:${mStr} TRANSITION DTIME`;
  }

  const fullDtimeString = `${cycleName} • ${dtimeString}`;

  const cycleProgressPercent = Number(((fractionalDailyMinute / TOTAL_DAILY_MINUTES) * 100).toFixed(2));

  return {
    standardTime,
    solarNormTime,
    dtimeString,
    fullDtimeString,
    totalDayMs,
    fractionalDailyMinute,
    cycleName,
    cycleMinute,
    dragonHour,
    dragonHourMinute,
    isApexActive,
    apexWindowName,
    apexType,
    driftMs: 0.00, // 0.00ms lock-step precision
    isTransitionZone,
    cycleProgressPercent,
    masterGridSynced: true
  };
}

/**
 * Sovereign Economic Logic 90 / 9 / 1 Split
 */
export function calculate90_9_1Split(totalAmount: number): EconomicSplitResult {
  const sovereignNode = totalAmount * 0.90;
  const networkLiquidity = totalAmount * 0.09;
  const protocolReserve = totalAmount * 0.01;

  return {
    total: totalAmount,
    sovereignNode: Number(sovereignNode.toFixed(4)),
    networkLiquidity: Number(networkLiquidity.toFixed(4)),
    protocolReserve: Number(protocolReserve.toFixed(4)),
    formatted: {
      sovereignNode: sovereignNode.toLocaleString('en-US', { style: 'currency', currency: 'USD' }),
      networkLiquidity: networkLiquidity.toLocaleString('en-US', { style: 'currency', currency: 'USD' }),
      protocolReserve: protocolReserve.toLocaleString('en-US', { style: 'currency', currency: 'USD' })
    }
  };
}

/**
 * Generate broadcast TV deck schedule cues based on Dragon 9 temporal state
 */
export function generateBroadcastCues(fractionalMinute: number): BroadcastCue[] {
  return [
    {
      id: 'cue-midday-apex',
      timeMinute: 711.0,
      title: 'MIDDAY APEX RESONANCE CEREMONY (711m - 729m)',
      type: 'APEX_CEREMONY',
      status: fractionalMinute >= 711.0 && fractionalMinute < 729.0 ? 'LIVE' : fractionalMinute >= 729.0 ? 'COMPLETED' : 'PENDING',
      audioFreq: 528.0
    },
    {
      id: 'cue-midnight-apex',
      timeMinute: 1431.0,
      title: 'MIDNIGHT APEX HARMONIC TRANSITION (1431m - 009m)',
      type: 'APEX_CEREMONY',
      status: (fractionalMinute >= 1431.0 || fractionalMinute < 9.0) ? 'LIVE' : 'PENDING',
      audioFreq: 432.0
    },
    {
      id: 'cue-am-13th-transition',
      timeMinute: 657.0,
      title: '13TH SPACE AM OPEN TRANSITION (657m - 711m)',
      type: 'DECK_TRANSITION',
      status: fractionalMinute >= 657.0 && fractionalMinute < 711.0 ? 'LIVE' : fractionalMinute >= 711.0 ? 'COMPLETED' : 'PENDING',
      audioFreq: 639.0
    },
    {
      id: 'cue-pm-13th-transition',
      timeMinute: 1377.0,
      title: '13TH SPACE PM OPEN TRANSITION (1377m - 1431m)',
      type: 'DECK_TRANSITION',
      status: fractionalMinute >= 1377.0 && fractionalMinute < 1431.0 ? 'LIVE' : fractionalMinute >= 1431.0 ? 'COMPLETED' : 'PENDING',
      audioFreq: 741.0
    },
    {
      id: 'cue-hour-block-std',
      timeMinute: Math.floor(fractionalMinute / 54) * 54,
      title: `STANDARD 54m DRAGON CYCLE BLOCK`,
      type: 'STANDARD_BLOCK',
      status: 'LIVE',
      audioFreq: 396.0
    }
  ];
}
