import type { AchievementMetric, Quest } from '@/models';
import { getLevelProgress } from './xp';

export interface HeroLike {
  totalCompletions: number;
  totalXp: number;
  gold: number;
}

export function computeAchievementStats(
  quests: Quest[],
  hero: HeroLike
): Record<AchievementMetric, number> {
  const bestStreak = quests.reduce((max, q) => Math.max(max, q.streak), 0);
  const categoriesCompleted = new Set(
    quests.filter((q) => q.lastCompletedAt !== null).map((q) => q.category)
  ).size;

  return {
    completions: hero.totalCompletions,
    streak: bestStreak,
    level: getLevelProgress(hero.totalXp).level,
    gold: hero.gold,
    categories: categoriesCompleted,
  };
}
