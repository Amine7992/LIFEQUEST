export type QuestCategory =
  | 'productivity'
  | 'fitness'
  | 'learning'
  | 'mindfulness'
  | 'creativity';

export type QuestFrequency = 'daily' | 'weekly' | 'oneTime';

export interface Quest {
  id: string;
  title: string;
  description?: string;
  category: QuestCategory;
  frequency: QuestFrequency;
  xpReward: number;
  goldReward: number;
  streak: number;
  lastCompletedAt: string | null;
  createdAt: string;
  archived: boolean;
}
