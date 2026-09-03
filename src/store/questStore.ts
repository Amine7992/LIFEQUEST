import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { zustandAsyncStorage } from '@/services/storage';
import { SEED_QUESTS } from '@/data/seedQuests';
import { computeNextStreak } from '@/utils/streak';
import { generateId } from '@/utils/id';
import type { Quest, QuestCategory, QuestFrequency } from '@/models';
import { useHeroStore } from './heroStore';

export interface CompletionResult {
  awarded: boolean;
  xp: number;
  gold: number;
  streak: number;
}

export interface NewQuestInput {
  title: string;
  description?: string;
  category: QuestCategory;
  frequency: QuestFrequency;
  xpReward: number;
  goldReward: number;
}

interface QuestState {
  quests: Quest[];
  hasHydrated: boolean;
  setHasHydrated: (value: boolean) => void;
  completeQuest: (id: string) => CompletionResult;
  isCompletedToday: (quest: Quest) => boolean;
  addQuest: (input: NewQuestInput) => void;
  archiveQuest: (id: string) => void;
}

export const useQuestStore = create<QuestState>()(
  persist(
    (set, get) => ({
      quests: SEED_QUESTS,
      hasHydrated: false,
      setHasHydrated: (value) => set({ hasHydrated: value }),
      isCompletedToday: (quest) =>
        computeNextStreak(quest.lastCompletedAt, quest.streak).alreadyCompletedToday,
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
      archiveQuest: (id) => {
        set((state) => ({
          quests: state.quests.map((q) => (q.id === id ? { ...q, archived: true } : q)),
        }));
      },
      completeQuest: (id) => {
        const quest = get().quests.find((q) => q.id === id);
        if (!quest) return { awarded: false, xp: 0, gold: 0, streak: 0 };

        const now = new Date();
        const { streak, alreadyCompletedToday } = computeNextStreak(
          quest.lastCompletedAt,
          quest.streak,
          now
        );

        if (alreadyCompletedToday) {
          return { awarded: false, xp: 0, gold: 0, streak };
        }

        set((state) => ({
          quests: state.quests.map((q) =>
            q.id === id ? { ...q, streak, lastCompletedAt: now.toISOString() } : q
          ),
        }));

        useHeroStore.getState().addXp(quest.xpReward);
        useHeroStore.getState().addGold(quest.goldReward);

        return { awarded: true, xp: quest.xpReward, gold: quest.goldReward, streak };
      },
    }),
    {
      name: 'lifequest.quests',
      storage: createJSONStorage(() => zustandAsyncStorage),
      onRehydrateStorage: () => (state) => state?.setHasHydrated(true),
    }
  )
);
