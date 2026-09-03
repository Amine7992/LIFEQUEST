import { useAchievementStore } from '../achievementStore';
import type { AchievementMetric } from '@/models';

const ZERO_STATS: Record<AchievementMetric, number> = {
  completions: 0,
  streak: 0,
  level: 1,
  gold: 0,
  categories: 0,
};

describe('useAchievementStore', () => {
  beforeEach(() => {
    useAchievementStore.setState({ unlockedAt: {} });
  });

  it('unlocks nothing when no stat meets its goal', () => {
    const unlocked = useAchievementStore.getState().evaluate(ZERO_STATS);
    expect(unlocked).toEqual([]);
    expect(useAchievementStore.getState().unlockedAt).toEqual({});
  });

  it('unlocks an achievement once its metric reaches the goal', () => {
    const unlocked = useAchievementStore.getState().evaluate({ ...ZERO_STATS, completions: 1 });
    expect(unlocked.map((a) => a.id)).toEqual(['first-steps']);
    expect(useAchievementStore.getState().isUnlocked('first-steps')).toBe(true);
  });

  it('does not re-unlock (or re-report) an already-unlocked achievement', () => {
    useAchievementStore.getState().evaluate({ ...ZERO_STATS, completions: 1 });
    const secondPass = useAchievementStore.getState().evaluate({ ...ZERO_STATS, completions: 1 });
    expect(secondPass).toEqual([]);
  });

  it('unlocks every achievement whose goal is met in a single evaluation', () => {
    const unlocked = useAchievementStore.getState().evaluate({
      completions: 1,
      streak: 3,
      level: 1,
      gold: 0,
      categories: 0,
    });
    expect(unlocked.map((a) => a.id).sort()).toEqual(['first-steps', 'on-a-roll'].sort());
  });

  it('reports isUnlocked as false for an achievement never evaluated as met', () => {
    expect(useAchievementStore.getState().isUnlocked('legendary')).toBe(false);
  });

  it('clears all unlocked achievements on reset', () => {
    useAchievementStore.getState().evaluate({ ...ZERO_STATS, completions: 1 });
    expect(useAchievementStore.getState().isUnlocked('first-steps')).toBe(true);

    useAchievementStore.getState().resetAchievements();

    expect(useAchievementStore.getState().unlockedAt).toEqual({});
    expect(useAchievementStore.getState().isUnlocked('first-steps')).toBe(false);
  });
});
