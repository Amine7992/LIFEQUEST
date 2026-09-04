import { useQuestStore, migrateQuestState } from '../questStore';
import { useHeroStore } from '../heroStore';
import { useAchievementStore } from '../achievementStore';
import type { NewQuestInput } from '../questStore';

const RUN_5K: NewQuestInput = {
  title: 'Run 5k',
  category: 'fitness',
  frequency: 'daily',
  difficulty: 'medium',
  xpReward: 30,
  goldReward: 5,
};

function resetStores() {
  useQuestStore.setState({ quests: [] });
  useHeroStore.setState({
    name: 'Adventurer',
    title: 'Novice',
    totalXp: 0,
    gold: 0,
    totalCompletions: 0,
    unlockedTitleIds: ['novice'],
  });
  useAchievementStore.setState({ unlockedAt: {} });
}

describe('useQuestStore', () => {
  beforeEach(resetStores);

  describe('addQuest / editQuest / archiveQuest / restoreQuest', () => {
    it('adds a new quest with sane defaults', () => {
      useQuestStore.getState().addQuest(RUN_5K);
      const quests = useQuestStore.getState().quests;
      expect(quests).toHaveLength(1);
      expect(quests[0]).toMatchObject({
        title: 'Run 5k',
        streak: 0,
        lastCompletedAt: null,
        archived: false,
      });
    });

    it('edits a quest in place without touching its progress fields', () => {
      useQuestStore.getState().addQuest(RUN_5K);
      const id = useQuestStore.getState().quests[0].id;
      useQuestStore.getState().completeQuest(id);

      useQuestStore.getState().editQuest(id, {
        title: 'Run 10k',
        category: 'fitness',
        frequency: 'daily',
        difficulty: 'hard',
        xpReward: 50,
        goldReward: 8,
      });

      const quest = useQuestStore.getState().quests.find((q) => q.id === id);
      expect(quest?.title).toBe('Run 10k');
      expect(quest?.xpReward).toBe(50);
      expect(quest?.streak).toBe(1);
      expect(quest?.lastCompletedAt).not.toBeNull();
    });

    it('archives and restores a quest', () => {
      useQuestStore.getState().addQuest(RUN_5K);
      const id = useQuestStore.getState().quests[0].id;

      useQuestStore.getState().archiveQuest(id);
      expect(useQuestStore.getState().quests[0].archived).toBe(true);

      useQuestStore.getState().restoreQuest(id);
      expect(useQuestStore.getState().quests[0].archived).toBe(false);
    });

    it('permanently deletes a quest', () => {
      useQuestStore.getState().addQuest(RUN_5K);
      const id = useQuestStore.getState().quests[0].id;

      useQuestStore.getState().deleteQuest(id);

      expect(useQuestStore.getState().quests).toHaveLength(0);
    });

    it('deleting an unknown id is a harmless no-op', () => {
      useQuestStore.getState().addQuest(RUN_5K);

      useQuestStore.getState().deleteQuest('does-not-exist');

      expect(useQuestStore.getState().quests).toHaveLength(1);
    });

    it('resets quests back to the seed set', () => {
      useQuestStore.getState().addQuest(RUN_5K);
      expect(useQuestStore.getState().quests.length).toBeGreaterThan(0);

      useQuestStore.getState().resetQuests();

      const quests = useQuestStore.getState().quests;
      expect(quests.every((q) => q.lastCompletedAt === null && q.streak === 0)).toBe(true);
      expect(quests.some((q) => q.id === 'seed-hydrate')).toBe(true);
    });
  });

  describe('completeQuest', () => {
    it('awards XP and gold, and increments hero completions', () => {
      useQuestStore.getState().addQuest(RUN_5K);
      const id = useQuestStore.getState().quests[0].id;

      const result = useQuestStore.getState().completeQuest(id);

      expect(result.awarded).toBe(true);
      expect(result.xp).toBe(30);
      expect(result.gold).toBe(5);
      expect(useHeroStore.getState().totalXp).toBe(30);
      expect(useHeroStore.getState().gold).toBe(5);
      expect(useHeroStore.getState().totalCompletions).toBe(1);
    });

    it('blocks completing a daily quest twice on the same day', () => {
      useQuestStore.getState().addQuest(RUN_5K);
      const id = useQuestStore.getState().quests[0].id;

      useQuestStore.getState().completeQuest(id);
      const second = useQuestStore.getState().completeQuest(id);

      expect(second.awarded).toBe(false);
      expect(useHeroStore.getState().totalXp).toBe(30);
      expect(useHeroStore.getState().totalCompletions).toBe(1);
    });

    it('returns a no-op result for an unknown quest id', () => {
      const result = useQuestStore.getState().completeQuest('does-not-exist');
      expect(result).toEqual({
        awarded: false,
        xp: 0,
        gold: 0,
        streak: 0,
        unlocked: [],
        leveledUp: false,
        level: 1,
      });
    });

    it('reports leveledUp when the awarded XP crosses a level threshold', () => {
      useQuestStore.getState().addQuest({ ...RUN_5K, xpReward: 100 });
      const id = useQuestStore.getState().quests[0].id;

      const result = useQuestStore.getState().completeQuest(id);

      expect(result.leveledUp).toBe(true);
      expect(result.level).toBe(2);
    });

    it('does not report leveledUp when XP stays within the same level', () => {
      useQuestStore.getState().addQuest({ ...RUN_5K, xpReward: 10 });
      const id = useQuestStore.getState().quests[0].id;

      const result = useQuestStore.getState().completeQuest(id);

      expect(result.leveledUp).toBe(false);
    });

    it('reports newly unlocked achievements on completion', () => {
      useQuestStore.getState().addQuest(RUN_5K);
      const id = useQuestStore.getState().quests[0].id;

      const result = useQuestStore.getState().completeQuest(id);

      expect(result.unlocked.map((a) => a.id)).toEqual(['first-steps']);
      expect(useAchievementStore.getState().isUnlocked('first-steps')).toBe(true);
    });

    it('does not report an already-unlocked achievement again on a later completion', () => {
      useQuestStore.getState().addQuest({ ...RUN_5K, frequency: 'weekly' });
      const id = useQuestStore.getState().quests[0].id;

      useQuestStore.getState().completeQuest(id);

      const twoWeeksAgo = new Date();
      twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);
      useQuestStore.setState((state) => ({
        quests: state.quests.map((q) => ({ ...q, lastCompletedAt: twoWeeksAgo.toISOString() })),
      }));

      const second = useQuestStore.getState().completeQuest(id);
      expect(second.awarded).toBe(true);
      expect(second.unlocked).toEqual([]);
    });

    it('auto-archives a one-time quest once it is completed', () => {
      useQuestStore.getState().addQuest({ ...RUN_5K, frequency: 'oneTime' });
      const id = useQuestStore.getState().quests[0].id;

      useQuestStore.getState().completeQuest(id);

      expect(useQuestStore.getState().quests[0].archived).toBe(true);
    });

    it('leaves daily and weekly quests active after completion', () => {
      useQuestStore.getState().addQuest(RUN_5K);
      const id = useQuestStore.getState().quests[0].id;

      useQuestStore.getState().completeQuest(id);

      expect(useQuestStore.getState().quests[0].archived).toBe(false);
    });
  });

  describe('isCompletedToday', () => {
    it('respects quest frequency when checking completion status', () => {
      useQuestStore.getState().addQuest({ ...RUN_5K, frequency: 'weekly' });
      const quest = useQuestStore.getState().quests[0];
      expect(useQuestStore.getState().isCompletedToday(quest)).toBe(false);

      useQuestStore.getState().completeQuest(quest.id);
      const updated = useQuestStore.getState().quests[0];
      expect(useQuestStore.getState().isCompletedToday(updated)).toBe(true);
    });
  });

  describe('migrateQuestState', () => {
    it('backfills a difficulty for quests persisted before v2', () => {
      const legacyState = {
        quests: [{ id: 'q1', title: 'Old quest', category: 'fitness', frequency: 'daily' }],
      };

      const migrated = migrateQuestState(legacyState, 1) as typeof legacyState;

      expect(migrated.quests[0]).toMatchObject({ id: 'q1', difficulty: 'medium' });
    });

    it('does not override an existing difficulty', () => {
      const legacyState = {
        quests: [{ id: 'q1', difficulty: 'hard' }],
      };

      const migrated = migrateQuestState(legacyState, 1) as typeof legacyState;

      expect(migrated.quests[0].difficulty).toBe('hard');
    });

    it('passes state through unchanged once already at the current version', () => {
      const state = { quests: [{ id: 'q1' }] };
      expect(migrateQuestState(state, 2)).toBe(state);
    });

    it('tolerates missing or malformed persisted state', () => {
      expect(migrateQuestState(null, 1)).toBeNull();
      expect(migrateQuestState(undefined, 1)).toBeUndefined();
      expect(migrateQuestState({}, 1)).toEqual({});
    });
  });
});
