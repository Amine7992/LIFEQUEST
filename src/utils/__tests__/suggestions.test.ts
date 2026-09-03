import { getNovaSuggestions } from '../suggestions';
import type { AchievementMetric, Quest } from '@/models';

const REFERENCE = new Date('2026-09-03T12:00:00');

function daysAgo(n: number): Date {
  const d = new Date(REFERENCE);
  d.setDate(d.getDate() - n);
  return d;
}

const ZERO_STATS: Record<AchievementMetric, number> = {
  completions: 0,
  streak: 0,
  level: 1,
  gold: 0,
  categories: 0,
};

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

describe('getNovaSuggestions', () => {
  it('flags a daily quest completed yesterday as a streak at risk', () => {
    const quest = makeQuest({
      id: 'q1',
      category: 'fitness',
      streak: 2,
      lastCompletedAt: daysAgo(1).toISOString(),
    });
    const suggestions = getNovaSuggestions([quest], {}, ZERO_STATS, REFERENCE);
    expect(suggestions[0]).toMatchObject({ id: 'streak-q1' });
  });

  it('does not flag a streak risk once completed today', () => {
    const quest = makeQuest({
      id: 'q1',
      category: 'fitness',
      streak: 2,
      lastCompletedAt: REFERENCE.toISOString(),
    });
    const suggestions = getNovaSuggestions([quest], {}, ZERO_STATS, REFERENCE);
    expect(suggestions.some((s) => s.id === 'streak-q1')).toBe(false);
  });

  it('suggests the achievement closest to unlocking, ignoring already-unlocked ones', () => {
    const stats: Record<AchievementMetric, number> = { ...ZERO_STATS, streak: 2 };
    const suggestions = getNovaSuggestions([], {}, stats, REFERENCE);
    expect(suggestions[0]).toMatchObject({ id: 'achievement-on-a-roll' });
    expect(suggestions[0].description).toContain('1 more');
  });

  it('picks the achievement with the highest ratio when several are close to unlocking', () => {
    const stats: Record<AchievementMetric, number> = {
      ...ZERO_STATS,
      streak: 2, // on-a-roll: 2/3 ≈ 0.667
      completions: 20, // quest-regular: 20/25 = 0.8 — higher, should win
    };
    const suggestions = getNovaSuggestions([], {}, stats, REFERENCE);
    expect(suggestions[0]).toMatchObject({ id: 'achievement-quest-regular' });
  });

  it('skips an achievement suggestion once it is already unlocked', () => {
    const stats: Record<AchievementMetric, number> = { ...ZERO_STATS, streak: 2 };
    const suggestions = getNovaSuggestions(
      [],
      { 'on-a-roll': '2026-01-01T00:00:00.000Z' },
      stats,
      REFERENCE
    );
    expect(suggestions.some((s) => s.id === 'achievement-on-a-roll')).toBe(false);
  });

  it('suggests a quest in a category with no active quests', () => {
    const quests = (['productivity', 'fitness', 'learning', 'creativity'] as const).map(
      (category) =>
        makeQuest({
          id: `q-${category}`,
          category,
          streak: 1,
          lastCompletedAt: REFERENCE.toISOString(),
        })
    );
    const suggestions = getNovaSuggestions(quests, {}, ZERO_STATS, REFERENCE);
    expect(suggestions.some((s) => s.id === 'category-mindfulness')).toBe(true);
  });

  it('does not suggest an empty category once every category has an active quest', () => {
    const quests = (
      ['productivity', 'fitness', 'learning', 'mindfulness', 'creativity'] as const
    ).map((category) =>
      makeQuest({
        id: `q-${category}`,
        category,
        streak: 1,
        lastCompletedAt: REFERENCE.toISOString(),
      })
    );
    const suggestions = getNovaSuggestions(quests, {}, ZERO_STATS, REFERENCE);
    expect(suggestions.some((s) => s.id.startsWith('category-'))).toBe(false);
  });

  it('nudges the user when no quest has been completed today', () => {
    const quest = makeQuest({ id: 'q1', category: 'fitness' });
    const suggestions = getNovaSuggestions([quest], {}, ZERO_STATS, REFERENCE);
    expect(suggestions.some((s) => s.id === 'no-progress-today')).toBe(true);
  });

  it('does not nudge once something was completed today', () => {
    const quest = makeQuest({
      id: 'q1',
      category: 'fitness',
      lastCompletedAt: REFERENCE.toISOString(),
    });
    const suggestions = getNovaSuggestions([quest], {}, ZERO_STATS, REFERENCE);
    expect(suggestions.some((s) => s.id === 'no-progress-today')).toBe(false);
  });

  it('caps suggestions at 3, keeping streak-risk items first', () => {
    const quests = [
      makeQuest({
        id: 'q1',
        category: 'fitness',
        streak: 1,
        lastCompletedAt: daysAgo(1).toISOString(),
      }),
      makeQuest({
        id: 'q2',
        category: 'learning',
        streak: 1,
        lastCompletedAt: daysAgo(1).toISOString(),
      }),
    ];
    const stats: Record<AchievementMetric, number> = { ...ZERO_STATS, streak: 2 };
    const suggestions = getNovaSuggestions(quests, {}, stats, REFERENCE);
    expect(suggestions).toHaveLength(3);
    expect(suggestions[0].id).toBe('streak-q1');
    expect(suggestions[1].id).toBe('streak-q2');
  });
});
