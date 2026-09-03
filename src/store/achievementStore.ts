import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { zustandAsyncStorage } from '@/services/storage';
import { SEED_ACHIEVEMENTS } from '@/data/seedAchievements';
import type { Achievement, AchievementMetric } from '@/models';

export type AchievementStats = Record<AchievementMetric, number>;

interface AchievementState {
  unlockedAt: Record<string, string>;
  hasHydrated: boolean;
  setHasHydrated: (value: boolean) => void;
  isUnlocked: (id: string) => boolean;
  evaluate: (stats: AchievementStats) => Achievement[];
  resetAchievements: () => void;
}

export const useAchievementStore = create<AchievementState>()(
  persist(
    (set, get) => ({
      unlockedAt: {},
      hasHydrated: false,
      setHasHydrated: (value) => set({ hasHydrated: value }),
      isUnlocked: (id) => Boolean(get().unlockedAt[id]),
      evaluate: (stats) => {
        const current = get().unlockedAt;
        const additions: Record<string, string> = {};
        const newlyUnlocked: Achievement[] = [];

        for (const achievement of SEED_ACHIEVEMENTS) {
          if (current[achievement.id]) continue;
          if (stats[achievement.metric] >= achievement.goal) {
            additions[achievement.id] = new Date().toISOString();
            newlyUnlocked.push(achievement);
          }
        }

        if (newlyUnlocked.length > 0) {
          set({ unlockedAt: { ...current, ...additions } });
        }

        return newlyUnlocked;
      },
      resetAchievements: () => set({ unlockedAt: {} }),
    }),
    {
      name: 'lifequest.achievements',
      version: 1,
      storage: createJSONStorage(() => zustandAsyncStorage),
      // Always mark hydration complete, even on failure, so the app never gets
      // stuck showing a loading state if AsyncStorage is corrupted or unavailable.
      onRehydrateStorage: () => () => useAchievementStore.getState().setHasHydrated(true),
    }
  )
);
