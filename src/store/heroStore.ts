import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { zustandAsyncStorage } from '@/services/storage';
import { SEED_TITLES } from '@/data/seedTitles';

const HERO_DEFAULTS = {
  name: 'Adventurer',
  title: 'Novice',
  totalXp: 0,
  gold: 0,
  totalCompletions: 0,
  unlockedTitleIds: ['novice'],
};

interface HeroState {
  name: string;
  title: string;
  totalXp: number;
  gold: number;
  totalCompletions: number;
  unlockedTitleIds: string[];
  hasHydrated: boolean;
  setHasHydrated: (value: boolean) => void;
  addXp: (amount: number) => void;
  addGold: (amount: number) => void;
  spendGold: (amount: number) => boolean;
  setName: (name: string) => void;
  incrementCompletions: () => void;
  unlockTitle: (id: string) => boolean;
  equipTitle: (id: string) => void;
  resetHero: () => void;
}

export const useHeroStore = create<HeroState>()(
  persist(
    (set, get) => ({
      ...HERO_DEFAULTS,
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
      unlockTitle: (id) => {
        if (get().unlockedTitleIds.includes(id)) return true;
        const titleDef = SEED_TITLES.find((t) => t.id === id);
        if (!titleDef) return false;
        if (!get().spendGold(titleDef.cost)) return false;
        set((state) => ({ unlockedTitleIds: [...state.unlockedTitleIds, id] }));
        return true;
      },
      equipTitle: (id) => {
        if (!get().unlockedTitleIds.includes(id)) return;
        const titleDef = SEED_TITLES.find((t) => t.id === id);
        if (!titleDef) return;
        set({ title: titleDef.label });
      },
      resetHero: () => set({ ...HERO_DEFAULTS }),
    }),
    {
      name: 'lifequest.hero',
      version: 1,
      storage: createJSONStorage(() => zustandAsyncStorage),
      // Always mark hydration complete, even on failure, so the app never gets
      // stuck showing a loading state if AsyncStorage is corrupted or unavailable.
      onRehydrateStorage: () => () => useHeroStore.getState().setHasHydrated(true),
    }
  )
);
