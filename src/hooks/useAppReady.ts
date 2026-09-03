import { useHeroStore } from '@/store/heroStore';
import { useQuestStore } from '@/store/questStore';
import { useAchievementStore } from '@/store/achievementStore';
import { useSettingsStore } from '@/store/settingsStore';

/**
 * True once every persisted store has finished loading from AsyncStorage.
 *
 * Several actions (e.g. completing a quest) mutate more than one store at once, so
 * screens must not allow interaction until *all* stores are hydrated — otherwise a
 * mutation can apply on top of a store's still-default state and then be silently
 * overwritten once that store's real persisted data finishes loading.
 */
export function useAppReady(): boolean {
  const heroHydrated = useHeroStore((state) => state.hasHydrated);
  const questsHydrated = useQuestStore((state) => state.hasHydrated);
  const achievementsHydrated = useAchievementStore((state) => state.hasHydrated);
  const settingsHydrated = useSettingsStore((state) => state.hasHydrated);
  return heroHydrated && questsHydrated && achievementsHydrated && settingsHydrated;
}
