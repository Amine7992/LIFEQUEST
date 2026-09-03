import type { Quest } from '@/models';

const now = new Date().toISOString();

function quest(partial: Omit<Quest, 'streak' | 'lastCompletedAt' | 'createdAt' | 'archived'>): Quest {
  return { ...partial, streak: 0, lastCompletedAt: null, createdAt: now, archived: false };
}

export const SEED_QUESTS: Quest[] = [
  quest({
    id: 'seed-hydrate',
    title: 'Drink a glass of water',
    description: 'Start the day hydrated.',
    category: 'fitness',
    frequency: 'daily',
    xpReward: 15,
    goldReward: 2,
  }),
  quest({
    id: 'seed-deep-work',
    title: 'Complete one focused work block',
    description: '25+ minutes of distraction-free work.',
    category: 'productivity',
    frequency: 'daily',
    xpReward: 35,
    goldReward: 5,
  }),
  quest({
    id: 'seed-read',
    title: 'Read for 15 minutes',
    category: 'learning',
    frequency: 'daily',
    xpReward: 25,
    goldReward: 4,
  }),
  quest({
    id: 'seed-breathe',
    title: 'Mindful breathing break',
    description: '5 minutes of calm, no screens.',
    category: 'mindfulness',
    frequency: 'daily',
    xpReward: 20,
    goldReward: 3,
  }),
];
