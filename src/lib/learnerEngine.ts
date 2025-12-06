import { differenceInMinutes, addMinutes, startOfDay, isAfter, parseISO } from 'date-fns';
import { SleepSession, ScheduleBlock, BabyProfile } from '../types';
import { getBaseline } from './baseline';

// CONSTANTS
const ALPHA = 0.3; // Learning rate (0 = no learning, 1 = instant adaptation)

/**
 * Calculates the exponential weighted moving average
 */
export const calculateEWMA = (current: number, previous: number): number => {
  if (previous === 0) return current;
  return Math.round(ALPHA * current + (1 - ALPHA) * previous);
};

/**
 * Main function to update learner state based on history
 */
export const updateLearnerState = (
  sessions: SleepSession[],
  currentEwmaWake: number,
  currentEwmaNap: number,
  babyBirthDate?: string
) => {
  // 1. Sort sessions chronological
  const sorted = [...sessions]
    .filter(s => !s.deleted && s.source !== 'manual') // Only learn from 'real' timer data usually, but explicit manual is ok too
    .sort((a, b) => new Date(a.startISO).getTime() - new Date(b.startISO).getTime());

  if (sorted.length === 0) {
    // Return defaults based on age if no data
    const ageMonths = babyBirthDate 
      ? differenceInMinutes(new Date(), parseISO(babyBirthDate)) / 43200 
      : 6; // Default 6 months
    const base = getBaseline(ageMonths);
    return {
      wakeWindow: base.maxWakeWindow,
      napLength: base.targetNap,
      confidence: 0,
    };
  }

  // 2. Re-calculate EWMA from scratch (or incrementally)
  // For robustness, we re-run the stream to ensure determinism
  let wakeWindow = currentEwmaWake || 90;
  let napLength = currentEwmaNap || 60;
  let validWakeSamples = 0;

  for (let i = 0; i < sorted.length; i++) {
    const session = sorted[i];
    
    // Update Nap Length
    const duration = differenceInMinutes(parseISO(session.endISO), parseISO(session.startISO));
    if (duration > 15 && duration < 300) { // Filter anomalies
       napLength = calculateEWMA(duration, napLength);
    }

    // Update Wake Window (time since PREVIOUS session end)
    if (i > 0) {
      const prevSession = sorted[i - 1];
      const wakeDuration = differenceInMinutes(parseISO(session.startISO), parseISO(prevSession.endISO));
      
      // Filter weird data (e.g., wake window > 12 hours or < 15 mins)
      if (wakeDuration > 15 && wakeDuration < 720) {
        wakeWindow = calculateEWMA(wakeDuration, wakeWindow);
        validWakeSamples++;
      }
    }
  }

  // Calculate confidence (simple heuristic based on sample size)
  const confidence = Math.min(validWakeSamples * 0.1, 1.0);

  return { wakeWindow, napLength, confidence };
};

/**
 * Generate Schedule for Today/Tomorrow
 */
export const generateSchedule = (
  nowISO: string,
  lastWakeUpISO: string | null,
  ewmaWakeWindow: number,
  ewmaNapLength: number
): ScheduleBlock[] => {
  const blocks: ScheduleBlock[] = [];
  const start = new Date(nowISO);
  let simulateTime = lastWakeUpISO ? new Date(lastWakeUpISO) : new Date(nowISO);
  
  // If we haven't woken up yet (or no data), assume we woke up "just now" for scheduling
  if (!lastWakeUpISO) simulateTime = start;

  // Generate next 3 events
  for (let i = 0; i < 3; i++) {
    // 1. Calculate next sleep start
    const nextSleepStart = addMinutes(simulateTime, ewmaWakeWindow);
    
    // If next sleep is in the past (e.g., we are overdue), clamp to "now + 15 mins"
    const actualStart = isAfter(start, nextSleepStart) 
      ? addMinutes(start, 15 + (i * (ewmaWakeWindow + ewmaNapLength))) 
      : nextSleepStart;

    const nextSleepEnd = addMinutes(actualStart, ewmaNapLength);

    blocks.push({
      id: `sched_${i}`,
      kind: 'nap', // Simplification: Logic to detect bedtime (e.g. after 7pm) would go here
      startISO: actualStart.toISOString(),
      endISO: nextSleepEnd.toISOString(),
      confidence: 0.8 - (i * 0.1), // Confidence drops further out
      rationale: `Based on ~${ewmaWakeWindow}m wake window`,
    });

    // Advance simulation
    simulateTime = nextSleepEnd;
  }

  return blocks;
};