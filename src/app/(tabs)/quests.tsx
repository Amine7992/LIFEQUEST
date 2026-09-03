import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Badge,
  Button,
  Chip,
  EmptyState,
  GlassCard,
  LoadingState,
  ScreenBackground,
  ScreenHeader,
} from '@/components/ui';
import { colors, gradients, radii, spacing, typography } from '@/theme';
import { useQuestStore } from '@/store/questStore';
import { useHeroStore } from '@/store/heroStore';
import { useAchievementStore } from '@/store/achievementStore';
import { haptics } from '@/services/haptics';
import { confirmAction } from '@/services/confirm';
import { CATEGORY_META } from '@/constants/categories';
import type { Quest, QuestCategory } from '@/models';

type CategoryFilter = QuestCategory | 'all';

export default function QuestsScreen() {
  const {
    quests,
    isCompletedToday,
    completeQuest,
    archiveQuest,
    restoreQuest,
    deleteQuest,
    hasHydrated: questsHydrated,
  } = useQuestStore();
  const heroHydrated = useHeroStore((state) => state.hasHydrated);
  const achievementsHydrated = useAchievementStore((state) => state.hasHydrated);
  const [view, setView] = useState<'active' | 'archived'>('active');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');

  // completeQuest() mutates heroStore and achievementStore too, so all three must be
  // hydrated first — otherwise a completion could apply on top of default (not yet
  // loaded) hero/achievement state, which then gets silently overwritten once that
  // store's real persisted data finishes loading.
  if (!questsHydrated || !heroHydrated || !achievementsHydrated) {
    return (
      <ScreenBackground>
        <LoadingState />
      </ScreenBackground>
    );
  }

  const activeQuests = quests.filter((q) => !q.archived);
  const archivedQuests = quests.filter((q) => q.archived);
  const listData = (view === 'active' ? activeQuests : archivedQuests).filter(
    (q) => categoryFilter === 'all' || q.category === categoryFilter
  );

  const handleComplete = (quest: Quest) => {
    const result = completeQuest(quest.id);
    if (result.awarded) {
      haptics.success();
    }
    if (result.leveledUp || result.unlocked.length > 0) {
      haptics.levelUp();
    }
  };

  const handleDelete = async (quest: Quest) => {
    haptics.warning();
    const confirmed = await confirmAction(
      'Delete quest?',
      `"${quest.title}" will be permanently deleted. This can't be undone.`,
      'Delete'
    );
    if (confirmed) deleteQuest(quest.id);
  };

  return (
    <ScreenBackground>
      <FlatList
        data={listData}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <View style={styles.headerWrap}>
            <ScreenHeader
              eyebrow="QUESTS"
              title="Today's Quests"
              subtitle="Complete quests to earn XP, gold and grow your streaks."
            />
            <View style={styles.viewToggle}>
              <Chip label="Active" selected={view === 'active'} onPress={() => setView('active')} />
              <Chip
                label={archivedQuests.length > 0 ? `Archived (${archivedQuests.length})` : 'Archived'}
                selected={view === 'archived'}
                onPress={() => setView('archived')}
              />
            </View>
            <View style={styles.categoryFilterRow}>
              <Chip
                label="All"
                selected={categoryFilter === 'all'}
                onPress={() => setCategoryFilter('all')}
              />
              {(Object.keys(CATEGORY_META) as QuestCategory[]).map((category) => (
                <Chip
                  key={category}
                  label={CATEGORY_META[category].label}
                  color={CATEGORY_META[category].color}
                  selected={categoryFilter === category}
                  onPress={() => setCategoryFilter(category)}
                />
              ))}
            </View>
          </View>
        }
        ListEmptyComponent={
          categoryFilter !== 'all' ? (
            <EmptyState
              icon="filter-outline"
              title="No quests in this category"
              subtitle="Try a different category, or clear the filter."
            />
          ) : view === 'active' ? (
            <EmptyState
              icon="flag-outline"
              title="No quests yet"
              subtitle="Create your first quest to start your journey."
            />
          ) : (
            <EmptyState
              icon="archive-outline"
              title="No archived quests"
              subtitle="Quests you archive will show up here."
            />
          )
        }
        ItemSeparatorComponent={() => <View style={{ height: spacing.md }} />}
        renderItem={({ item }) => {
          const done = isCompletedToday(item);
          const meta = CATEGORY_META[item.category];
          const archived = view === 'archived';
          return (
            <GlassCard glow={!archived && done ? 'primary' : 'none'} style={archived && styles.archivedCard}>
              <View style={styles.row}>
                <View style={[styles.icon, { backgroundColor: meta.color + '22' }]}>
                  <Ionicons name={meta.icon} size={20} color={meta.color} />
                </View>
                <View style={styles.textWrap}>
                  <Text style={styles.title}>{item.title}</Text>
                  {item.description ? (
                    <Text style={styles.description}>{item.description}</Text>
                  ) : null}
                  <View style={styles.badgeRow}>
                    <Badge label={meta.label} color={meta.color} />
                    {item.frequency !== 'oneTime' && item.streak > 0 ? (
                      <Badge
                        label={`${item.streak} ${item.frequency === 'weekly' ? 'week' : 'day'} streak`}
                        icon="flame"
                        color={colors.danger}
                      />
                    ) : null}
                  </View>
                </View>
                <View style={styles.rowActions}>
                  {archived ? (
                    <Pressable
                      hitSlop={8}
                      accessibilityRole="button"
                      accessibilityLabel={`Permanently delete ${item.title}`}
                      onPress={() => handleDelete(item)}
                    >
                      <Ionicons name="trash-outline" size={18} color={colors.danger} />
                    </Pressable>
                  ) : (
                    <>
                      <Pressable
                        hitSlop={8}
                        accessibilityRole="button"
                        accessibilityLabel={`Edit ${item.title}`}
                        onPress={() => {
                          haptics.select();
                          router.push({ pathname: '/quest/new', params: { id: item.id } });
                        }}
                      >
                        <Ionicons name="pencil-outline" size={18} color={colors.textTertiary} />
                      </Pressable>
                      <Pressable
                        hitSlop={8}
                        accessibilityRole="button"
                        accessibilityLabel={`Archive ${item.title}`}
                        onPress={() => {
                          haptics.select();
                          archiveQuest(item.id);
                        }}
                      >
                        <Ionicons name="close-circle-outline" size={20} color={colors.textTertiary} />
                      </Pressable>
                    </>
                  )}
                </View>
              </View>
              <View style={styles.footerRow}>
                <Text style={styles.reward}>
                  +{item.xpReward} XP · +{item.goldReward} gold
                </Text>
                {archived ? (
                  <Button
                    label="Restore"
                    variant="ghost"
                    onPress={() => {
                      haptics.select();
                      restoreQuest(item.id);
                    }}
                  />
                ) : (
                  <Button
                    label={done ? 'Done' : 'Complete'}
                    variant={done ? 'ghost' : 'primary'}
                    disabled={done}
                    onPress={() => handleComplete(item)}
                  />
                )}
              </View>
            </GlassCard>
          );
        }}
      />

      <Pressable
        style={styles.fab}
        accessibilityRole="button"
        accessibilityLabel="Create new quest"
        onPress={() => router.push('/quest/new')}
      >
        <LinearGradient
          colors={gradients.primaryButton as unknown as [string, string]}
          style={styles.fabGradient}
        >
          <Ionicons name="add" size={28} color={colors.textInverse} />
        </LinearGradient>
      </Pressable>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingBottom: spacing.xxxl * 2,
  },
  headerWrap: {
    gap: spacing.md,
  },
  viewToggle: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  categoryFilterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  archivedCard: {
    opacity: 0.7,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.md,
    alignItems: 'flex-start',
  },
  icon: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textWrap: {
    flex: 1,
    gap: 4,
  },
  rowActions: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'center',
  },
  title: {
    ...typography.body,
    color: colors.textPrimary,
    fontSize: 17,
  },
  description: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginTop: spacing.xs,
    flexWrap: 'wrap',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  reward: {
    ...typography.tiny,
    color: colors.gold,
  },
  fab: {
    position: 'absolute',
    right: spacing.lg,
    bottom: spacing.xl,
    borderRadius: radii.full,
    shadowColor: colors.primary,
    shadowOpacity: 0.5,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  fabGradient: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
