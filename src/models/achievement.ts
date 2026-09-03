import type { Ionicons } from '@expo/vector-icons';

export type AchievementMetric = 'completions' | 'streak' | 'level' | 'gold' | 'categories';

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  metric: AchievementMetric;
  goal: number;
}
