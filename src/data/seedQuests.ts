import type { Quest } from '@/models';
import { DIFFICULTY_META, type Difficulty } from '@/constants/difficulty';

const now = new Date().toISOString();

function quest(
  partial: Omit<
    Quest,
    'streak' | 'lastCompletedAt' | 'createdAt' | 'archived' | 'xpReward' | 'goldReward'
  > & { difficulty: Difficulty }
): Quest {
  const reward = DIFFICULTY_META[partial.difficulty];
  return {
    ...partial,
    xpReward: reward.xp,
    goldReward: reward.gold,
    streak: 0,
    lastCompletedAt: null,
    createdAt: now,
    archived: false,
  };
}

export const SEED_QUESTS: Quest[] = [
  quest({
    id: 'seed-hydrate',
    title: 'Drink a glass of water',
    description: 'Start the day hydrated.',
    category: 'fitness',
    frequency: 'daily',
    difficulty: 'easy',
  }),
  quest({
    id: 'seed-deep-work',
    title: 'Complete one focused work block',
    description: '25+ minutes of distraction-free work.',
    category: 'productivity',
    frequency: 'daily',
    difficulty: 'medium',
  }),
  quest({
    id: 'seed-read',
    title: 'Read for 15 minutes',
    category: 'learning',
    frequency: 'daily',
    difficulty: 'easy',
  }),
  quest({
    id: 'seed-breathe',
    title: 'Mindful breathing break',
    description: '5 minutes of calm, no screens.',
    category: 'mindfulness',
    frequency: 'daily',
    difficulty: 'easy',
  }),
];
