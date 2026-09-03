export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  goal: number;
}

export interface AchievementProgress {
  id: string;
  progress: number;
  unlockedAt: string | null;
}
