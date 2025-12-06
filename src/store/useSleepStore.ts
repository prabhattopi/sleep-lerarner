import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { zustandStorage } from '../lib/storage';
import { SleepSession } from '../types';
import * as Crypto from 'expo-crypto'; 
import { nowISO } from '../lib/dateUtils';
import { useLearnerStore } from './useLearnerStore';
import { useBabyStore } from './useBabyStore';

interface SleepState {
  sessions: SleepSession[];
  activeTimerStartISO: string | null;
  
  startTimer: () => void;
  stopTimer: (quality?: 1 | 2 | 3 | 4 | 5, notes?: string) => void;
  addSession: (session: Omit<SleepSession, 'id' | 'updatedAtISO' | 'deleted'>) => void;
  updateSession: (id: string, updates: Partial<SleepSession>) => void;
  deleteSession: (id: string) => void;
}

// Helper to trigger update in the Learner Store
const triggerRecalc = () => {
  const sessions = useSleepStore.getState().sessions;
  const profile = useBabyStore.getState().profile;
  useLearnerStore.getState().recalculate(sessions, profile?.birthDateISO);
};

export const useSleepStore = create<SleepState>()(
  persist(
    (set, get) => ({
      sessions: [],
      activeTimerStartISO: null,

      startTimer: () => {
        if (get().activeTimerStartISO) return;
        set({ activeTimerStartISO: nowISO() });
      },

      stopTimer: (quality = 3, notes = '') => {
        const { activeTimerStartISO, addSession } = get();
        if (!activeTimerStartISO) return;

        const endISO = nowISO();
        
        // Prevent 0-minute sessions
        if (activeTimerStartISO === endISO) {
           set({ activeTimerStartISO: null });
           return;
        }

        addSession({
          startISO: activeTimerStartISO,
          endISO,
          source: 'timer',
          quality,
          notes,
        });

        set({ activeTimerStartISO: null });
      },

      addSession: (payload) => {
        const newSession: SleepSession = {
          id: Crypto.randomUUID(),
          updatedAtISO: nowISO(),
          deleted: false,
          ...payload,
        };
        
        set((state) => ({
          sessions: [...state.sessions, newSession].sort((a, b) => 
            new Date(b.startISO).getTime() - new Date(a.startISO).getTime()
          )
        }));

        // TRIGGER THE LEARNER!
        setTimeout(() => triggerRecalc(), 0);
      },

      updateSession: (id, updates) => {
        set((state) => ({
          sessions: state.sessions.map((s) => 
            s.id === id ? { ...s, ...updates, updatedAtISO: nowISO() } : s
          )
        }));

        // TRIGGER THE LEARNER!
        setTimeout(() => triggerRecalc(), 0);
      },

      deleteSession: (id) => {
        // This calls updateSession, so it will trigger the recalc automatically
        get().updateSession(id, { deleted: true });
      }
    }),
    {
      name: 'sleep-session-storage',
      storage: createJSONStorage(() => zustandStorage),
      version: 1,
    }
  )
);