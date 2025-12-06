import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { zustandStorage } from '../lib/storage';
import { BabyProfile } from '../types';

interface BabyState {
  profile: BabyProfile | null;
  setProfile: (profile: BabyProfile) => void;
}

export const useBabyStore = create<BabyState>()(
  persist(
    (set) => ({
      profile: null,
      setProfile: (profile) => set({ profile }),
    }),
    {
      name: 'baby-storage',
      storage: createJSONStorage(() => zustandStorage),
    }
  )
);