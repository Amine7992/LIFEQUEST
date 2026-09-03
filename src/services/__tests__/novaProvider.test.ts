import { localNovaProvider } from '../novaProvider';
import type { AchievementMetric } from '@/models';

const ZERO_STATS: Record<AchievementMetric, number> = {
  completions: 0,
  streak: 0,
  level: 1,
  gold: 0,
  categories: 0,
};

describe('localNovaProvider', () => {
  it('resolves with suggestions derived from the given context', async () => {
    const suggestions = await localNovaProvider.getSuggestions({
      quests: [],
      unlockedAchievementIds: {},
      stats: ZERO_STATS,
    });
    expect(Array.isArray(suggestions)).toBe(true);
  });

  it('never rejects for an empty context', async () => {
    await expect(
      localNovaProvider.getSuggestions({
        quests: [],
        unlockedAchievementIds: {},
        stats: ZERO_STATS,
      })
    ).resolves.toBeDefined();
  });
});
