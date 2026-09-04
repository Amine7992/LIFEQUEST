import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { zustandAsyncStorage } from '@/services/storage';
import { SEED_QUESTS } from '@/data/seedQuests';
import { computeNextStreak } from '@/utils/streak';
import { generateId } from '@/utils/id';
import { computeAchievementStats } from '@/utils/achievements';
import { getLevelProgress } from '@/utils/xp';
import type { Difficulty } from '@/constants/difficulty';
import type { Achievement, Quest, QuestCategory, QuestFrequency } from '@/models';
import { useHeroStore } from './heroStore';
import { useAchievementStore } from './achievementStore';

export interface CompletionResult {
  awarded: boolean;
  xp: number;
  gold: number;
  streak: number;
  unlocked: Achievement[];
  leveledUp: boolean;
  level: number;
}

export interface NewQuestInput {
  title: string;
  description?: string;
  category: QuestCategory;
  frequency: QuestFrequency;
  difficulty: Difficulty;
  xpReward: number;
  goldReward: number;
}

/** v2 added `difficulty` to Quest; backfill it for anything persisted before that. */
export function migrateQuestState(persistedState: unknown, version: number): unknown {
  if (version >= 2) return persistedState;
  const state = persistedState as { quests?: Record<string, unknown>[] } | null;
  if (state && Array.isArray(state.quests)) {
    return {
      ...state,
      quests: state.quests.map((q) => ({ difficulty: 'medium', ...q })),
    };
  }
  return persistedState;
}

interface QuestState {
  quests: Quest[];
  hasHydrated: boolean;
  setHasHydrated: (value: boolean) => void;
  completeQuest: (id: string) => CompletionResult;
  isCompletedToday: (quest: Quest) => boolean;
  addQuest: (input: NewQuestInput) => void;
  editQuest: (id: string, input: NewQuestInput) => void;
  archiveQuest: (id: string) => void;
  restoreQuest: (id: string) => void;
  deleteQuest: (id: string) => void;
  resetQuests: () => void;
}

export const useQuestStore = create<QuestState>()(
  persist(
    (set, get) => ({
      quests: SEED_QUESTS,
      hasHydrated: false,
      setHasHydrated: (value) => set({ hasHydrated: value }),
      isCompletedToday: (quest) =>
        computeNextStreak(quest.lastCompletedAt, quest.streak, quest.frequency)
          .alreadyCompletedToday,
      addQuest: (input) => {
        const quest: Quest = {
          ...input,
          id: generateId(),
          streak: 0,
          lastCompletedAt: null,
          createdAt: new Date().toISOString(),
          archived: false,
        };
        set((state) => ({ quests: [...state.quests, quest] }));
      },
      editQuest: (id, input) => {
        set((state) => ({
          quests: state.quests.map((q) => (q.id === id ? { ...q, ...input } : q)),
        }));
      },
      archiveQuest: (id) => {
        set((state) => ({
          quests: state.quests.map((q) => (q.id === id ? { ...q, archived: true } : q)),
        }));
      },
      restoreQuest: (id) => {
        set((state) => ({
          quests: state.quests.map((q) => (q.id === id ? { ...q, archived: false } : q)),
        }));
      },
      deleteQuest: (id) => {
        set((state) => ({ quests: state.quests.filter((q) => q.id !== id) }));
      },
      resetQuests: () => {
        set({ quests: SEED_QUESTS.map((quest) => ({ ...quest })) });
      },
      completeQuest: (id) => {
        const currentLevel = () => getLevelProgress(useHeroStore.getState().totalXp).level;
        const quest = get().quests.find((q) => q.id === id);
        if (!quest) {
          return {
            awarded: false,
            xp: 0,
            gold: 0,
            streak: 0,
            unlocked: [],
            leveledUp: false,
            level: currentLevel(),
          };
        }

        const now = new Date();
        const { streak, alreadyCompletedToday } = computeNextStreak(
          quest.lastCompletedAt,
          quest.streak,
          quest.frequency,
          now
        );

        if (alreadyCompletedToday) {
          return {
            awarded: false,
            xp: 0,
            gold: 0,
            streak,
            unlocked: [],
            leveledUp: false,
            level: currentLevel(),
          };
        }

        const levelBefore = currentLevel();

        set((state) => ({
          quests: state.quests.map((q) =>
            q.id === id
              ? {
                  ...q,
                  streak,
                  lastCompletedAt: now.toISOString(),
                  archived: q.frequency === 'oneTime' ? true : q.archived,
                }
              : q
          ),
        }));

        useHeroStore.getState().addXp(quest.xpReward);
        useHeroStore.getState().addGold(quest.goldReward);
        useHeroStore.getState().incrementCompletions();

        const levelAfter = getLevelProgress(useHeroStore.getState().totalXp).level;
        const leveledUp = levelAfter > levelBefore;

        const stats = computeAchievementStats(get().quests, useHeroStore.getState());
        const unlocked = useAchievementStore.getState().evaluate(stats);

        return {
          awarded: true,
          xp: quest.xpReward,
          gold: quest.goldReward,
          streak,
          unlocked,
          leveledUp,
          level: levelAfter,
        };
      },
    }),
    {
      name: 'lifequest.quests',
      version: 2,
      storage: createJSONStorage(() => zustandAsyncStorage),
      // Always mark hydration complete, even on failure, so the app never gets
      // stuck showing a loading state if AsyncStorage is corrupted or unavailable.
      onRehydrateStorage: () => () => useQuestStore.getState().setHasHydrated(true),
      migrate: migrateQuestState,
    }
  )
);
