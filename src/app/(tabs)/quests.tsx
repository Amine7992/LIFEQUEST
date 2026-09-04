import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Chip, EmptyState, LoadingState, ScreenBackground, ScreenHeader } from '@/components/ui';
import { QuestCard } from '@/components/quests/QuestCard';
import { colors, gradients, radii, spacing } from '@/theme';
import { useQuestStore } from '@/store/questStore';
import { haptics } from '@/services/haptics';
import { confirmAction } from '@/services/confirm';
import { CATEGORY_META } from '@/constants/categories';
import { useAppReady } from '@/hooks/useAppReady';
import { celebrateCompletion } from '@/utils/questFeedback';
import type { Quest, QuestCategory } from '@/models';

type CategoryFilter = QuestCategory | 'all';

export default function QuestsScreen() {
  const { quests, isCompletedToday, completeQuest, archiveQuest, restoreQuest, deleteQuest } =
    useQuestStore();
  // completeQuest() also mutates heroStore and achievementStore, so all stores must be
  // hydrated first — otherwise a completion could apply on top of default (not yet
  // loaded) state, which then gets silently overwritten once that store's real
  // persisted data finishes loading.
  const appReady = useAppReady();
  const [view, setView] = useState<'active' | 'archived'>('active');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');

  if (!appReady) {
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
  const archived = view === 'archived';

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
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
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

        {listData.length === 0 ? (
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
        ) : (
          <View style={styles.list}>
            {listData.map((item) => (
              <QuestCard
                key={item.id}
                quest={item}
                archived={archived}
                done={isCompletedToday(item)}
                onComplete={() => celebrateCompletion(completeQuest(item.id))}
                onArchive={() => {
                  haptics.select();
                  archiveQuest(item.id);
                }}
                onRestore={() => {
                  haptics.select();
                  restoreQuest(item.id);
                }}
                onDelete={() => handleDelete(item)}
              />
            ))}
          </View>
        )}
      </ScrollView>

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
  list: {
    gap: spacing.md,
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
