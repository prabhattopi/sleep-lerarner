import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { zustandStorage } from '../lib/storage';
import { LearnerState, ScheduleBlock, SleepSession } from '../types';
import { updateLearnerState, generateSchedule } from '../lib/learnerEngine';
import { nowISO } from '../lib/dateUtils';
import * as Crypto from 'expo-crypto';

interface LearnerStore extends LearnerState {
  schedule: ScheduleBlock[];
  
  // Actions
  recalculate: (sessions: SleepSession[], babyBirthDate?: string) => void;
  getSchedule: () => ScheduleBlock[];
}

export const useLearnerStore = create<LearnerStore>()(
  persist(
    (set, get) => ({
      version: 1,
      ewmaNapLengthMin: 60, // Default start
      ewmaWakeWindowMin: 90, // Default start
      lastUpdatedISO: nowISO(),
      confidence: 0,
      schedule: [],

      recalculate: (sessions, babyBirthDate) => {
        const { ewmaWakeWindowMin, ewmaNapLengthMin } = get();

        // 1. Run the Math
        const result = updateLearnerState(
          sessions, 
          ewmaWakeWindowMin, 
          ewmaNapLengthMin, 
          babyBirthDate
        );

        // 2. Find last wakeup time
        const sorted = [...sessions].sort((a, b) => new Date(b.endISO).getTime() - new Date(a.endISO).getTime());
        const lastWakeUp = sorted.length > 0 ? sorted[0].endISO : null;

        // 3. Generate Schedule
        const schedule = generateSchedule(
          nowISO(),
          lastWakeUp,
          result.wakeWindow,
          result.napLength
        );

        set({
          ewmaWakeWindowMin: result.wakeWindow,
          ewmaNapLengthMin: result.napLength,
          confidence: result.confidence,
          lastUpdatedISO: nowISO(),
          schedule
        });
      },

      getSchedule: () => get().schedule,
    }),
    {
      name: 'learner-storage',
      storage: createJSONStorage(() => zustandStorage),
    }
  )
);