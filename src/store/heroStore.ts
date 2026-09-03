import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { zustandAsyncStorage } from '@/services/storage';

interface HeroState {
  name: string;
  title: string;
  totalXp: number;
  gold: number;
  totalCompletions: number;
  hasHydrated: boolean;
  setHasHydrated: (value: boolean) => void;
  addXp: (amount: number) => void;
  addGold: (amount: number) => void;
  spendGold: (amount: number) => boolean;
  setName: (name: string) => void;
  incrementCompletions: () => void;
}

export const useHeroStore = create<HeroState>()(
  persist(
    (set, get) => ({
      name: 'Adventurer',
      title: 'Novice',
      totalXp: 0,
      gold: 0,
      totalCompletions: 0,
      hasHydrated: false,
      setHasHydrated: (value) => set({ hasHydrated: value }),
      addXp: (amount) => set((state) => ({ totalXp: Math.max(0, state.totalXp + amount) })),
      addGold: (amount) => set((state) => ({ gold: Math.max(0, state.gold + amount) })),
      spendGold: (amount) => {
        if (get().gold < amount) return false;
        set((state) => ({ gold: state.gold - amount }));
        return true;
      },
      setName: (name) => set({ name }),
      incrementCompletions: () =>
        set((state) => ({ totalCompletions: state.totalCompletions + 1 })),
    }),
    {
      name: 'lifequest.hero',
      storage: createJSONStorage(() => zustandAsyncStorage),
      onRehydrateStorage: () => (state) => state?.setHasHydrated(true),
    }
  )
);
