import type { Ionicons } from '@expo/vector-icons';
import { colors } from '@/theme';
import type { QuestCategory } from '@/models';

type IoniconName = keyof typeof Ionicons.glyphMap;

export const CATEGORY_META: Record<
  QuestCategory,
  { label: string; icon: IoniconName; color: string }
> = {
  productivity: { label: 'Productivity', icon: 'flash', color: colors.secondary },
  fitness: { label: 'Fitness', icon: 'barbell', color: colors.danger },
  learning: { label: 'Learning', icon: 'book', color: colors.primary },
  mindfulness: { label: 'Mindfulness', icon: 'leaf', color: colors.success },
  creativity: { label: 'Creativity', icon: 'color-palette', color: colors.accent },
};
