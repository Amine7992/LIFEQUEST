export type Difficulty = 'easy' | 'medium' | 'hard';

export const DIFFICULTY_META: Record<Difficulty, { label: string; xp: number; gold: number }> = {
  easy: { label: 'Easy', xp: 15, gold: 2 },
  medium: { label: 'Medium', xp: 30, gold: 5 },
  hard: { label: 'Hard', xp: 50, gold: 10 },
};
