import type { Ionicons } from '@expo/vector-icons';
import type { Achievement, AchievementMetric, Quest, QuestCategory } from '@/models';
import { CATEGORY_META } from '@/constants/categories';
import { SEED_ACHIEVEMENTS } from '@/data/seedAchievements';
import { isSameDay, isYesterday } from './date';

export interface Suggestion {
  id: string;
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
}

/** Deterministic, local heuristics — no network calls or external services. */
export function getNovaSuggestions(
  quests: Quest[],
  unlockedIds: Record<string, string>,
  stats: Record<AchievementMetric, number>,
  now: Date = new Date()
): Suggestion[] {
  const activeQuests = quests.filter((q) => !q.archived);
  const suggestions: Suggestion[] = [];

  for (const quest of activeQuests) {
    if (
      quest.frequency === 'daily' &&
      quest.streak > 0 &&
      quest.lastCompletedAt &&
      isYesterday(new Date(quest.lastCompletedAt), now)
    ) {
      suggestions.push({
        id: `streak-${quest.id}`,
        icon: 'flame',
        title: 'Keep your streak alive',
        description: `Complete "${quest.title}" today to protect your ${quest.streak}-day streak.`,
      });
    }
  }

  let closest: { achievement: Achievement; ratio: number } | null = null;
  for (const achievement of SEED_ACHIEVEMENTS) {
    if (unlockedIds[achievement.id]) continue;
    const ratio = stats[achievement.metric] / achievement.goal;
    if (ratio >= 0.5 && ratio < 1 && (!closest || ratio > closest.ratio)) {
      closest = { achievement, ratio };
    }
  }
  if (closest) {
    const remaining = Math.max(0, closest.achievement.goal - stats[closest.achievement.metric]);
    suggestions.push({
      id: `achievement-${closest.achievement.id}`,
      icon: closest.achievement.icon,
      title: `Almost there: ${closest.achievement.title}`,
      description: `${remaining} more to unlock "${closest.achievement.title}".`,
    });
  }

  const activeCategories = new Set(activeQuests.map((q) => q.category));
  const emptyCategory = (Object.keys(CATEGORY_META) as QuestCategory[]).find(
    (category) => !activeCategories.has(category)
  );
  if (emptyCategory) {
    const meta = CATEGORY_META[emptyCategory];
    suggestions.push({
      id: `category-${emptyCategory}`,
      icon: meta.icon,
      title: `Try a ${meta.label.toLowerCase()} quest`,
      description: `You don't have any active quests in ${meta.label}. Add one to round out your routine.`,
    });
  }

  const completedToday = activeQuests.some(
    (q) => q.lastCompletedAt && isSameDay(new Date(q.lastCompletedAt), now)
  );
  if (activeQuests.length > 0 && !completedToday) {
    suggestions.push({
      id: 'no-progress-today',
      icon: 'sparkles',
      title: 'Start your day',
      description: "You haven't completed a quest today. Pick a quick one to build momentum.",
    });
  }

  return suggestions.slice(0, 3);
}
