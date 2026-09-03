import { computeAchievementStats } from '../achievements';
import type { Quest } from '@/models';

function makeQuest(partial: Partial<Quest> & Pick<Quest, 'id' | 'category'>): Quest {
  return {
    title: 'Test quest',
    frequency: 'daily',
    difficulty: 'easy',
    xpReward: 10,
    goldReward: 1,
    streak: 0,
    lastCompletedAt: null,
    createdAt: '2026-01-01T00:00:00.000Z',
    archived: false,
    ...partial,
  };
}

describe('computeAchievementStats', () => {
  it('reads completions and gold straight from the hero', () => {
    const stats = computeAchievementStats([], {
      totalCompletions: 12,
      totalXp: 0,
      gold: 340,
    });
    expect(stats.completions).toBe(12);
    expect(stats.gold).toBe(340);
  });

  it('derives level from totalXp via the XP curve', () => {
    const stats = computeAchievementStats([], { totalCompletions: 0, totalXp: 100, gold: 0 });
    expect(stats.level).toBe(2);
  });

  it('takes the best streak across the given quests', () => {
    const quests = [
      makeQuest({ id: 'a', category: 'fitness', streak: 2 }),
      makeQuest({ id: 'b', category: 'learning', streak: 7 }),
      makeQuest({ id: 'c', category: 'creativity', streak: 4 }),
    ];
    const stats = computeAchievementStats(quests, { totalCompletions: 0, totalXp: 0, gold: 0 });
    expect(stats.streak).toBe(7);
  });

  it('counts distinct categories with at least one completion', () => {
    const quests = [
      makeQuest({ id: 'a', category: 'fitness', lastCompletedAt: '2026-01-02T00:00:00.000Z' }),
      makeQuest({ id: 'b', category: 'fitness', lastCompletedAt: '2026-01-03T00:00:00.000Z' }),
      makeQuest({ id: 'c', category: 'learning', lastCompletedAt: '2026-01-04T00:00:00.000Z' }),
      makeQuest({ id: 'd', category: 'creativity', lastCompletedAt: null }),
    ];
    const stats = computeAchievementStats(quests, { totalCompletions: 0, totalXp: 0, gold: 0 });
    expect(stats.categories).toBe(2);
  });

  it('returns zeroed stats for an empty quest list and fresh hero', () => {
    const stats = computeAchievementStats([], { totalCompletions: 0, totalXp: 0, gold: 0 });
    expect(stats).toEqual({ completions: 0, streak: 0, level: 1, gold: 0, categories: 0 });
  });
});
