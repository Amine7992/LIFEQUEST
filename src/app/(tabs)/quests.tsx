import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Badge,
  Button,
  EmptyState,
  GlassCard,
  LoadingState,
  ScreenBackground,
  ScreenHeader,
} from '@/components/ui';
import { colors, gradients, radii, spacing, typography } from '@/theme';
import { useQuestStore } from '@/store/questStore';
import { haptics } from '@/services/haptics';
import { CATEGORY_META } from '@/constants/categories';
import type { Quest } from '@/models';

export default function QuestsScreen() {
  const { quests, isCompletedToday, completeQuest, archiveQuest, hasHydrated } = useQuestStore();

  if (!hasHydrated) {
    return (
      <ScreenBackground>
        <LoadingState />
      </ScreenBackground>
    );
  }

  const activeQuests = quests.filter((q) => !q.archived);

  const handleComplete = (quest: Quest) => {
    const result = completeQuest(quest.id);
    if (result.awarded) {
      haptics.success();
    }
    if (result.unlocked.length > 0) {
      haptics.levelUp();
    }
  };

  return (
    <ScreenBackground>
      <FlatList
        data={activeQuests}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <ScreenHeader
            eyebrow="QUESTS"
            title="Today's Quests"
            subtitle="Complete quests to earn XP, gold and grow your streaks."
          />
        }
        ListEmptyComponent={
          <EmptyState
            icon="flag-outline"
            title="No quests yet"
            subtitle="Create your first quest to start your journey."
          />
        }
        ItemSeparatorComponent={() => <View style={{ height: spacing.md }} />}
        renderItem={({ item }) => {
          const done = isCompletedToday(item);
          const meta = CATEGORY_META[item.category];
          return (
            <GlassCard glow={done ? 'primary' : 'none'}>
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
                  <Pressable
                    hitSlop={8}
                    onPress={() => {
                      haptics.select();
                      router.push({ pathname: '/quest/new', params: { id: item.id } });
                    }}
                  >
                    <Ionicons name="pencil-outline" size={18} color={colors.textTertiary} />
                  </Pressable>
                  <Pressable
                    hitSlop={8}
                    onPress={() => {
                      haptics.select();
                      archiveQuest(item.id);
                    }}
                  >
                    <Ionicons name="close-circle-outline" size={20} color={colors.textTertiary} />
                  </Pressable>
                </View>
              </View>
              <View style={styles.footerRow}>
                <Text style={styles.reward}>
                  +{item.xpReward} XP · +{item.goldReward} gold
                </Text>
                <Button
                  label={done ? 'Done' : 'Complete'}
                  variant={done ? 'ghost' : 'primary'}
                  disabled={done}
                  onPress={() => handleComplete(item)}
                />
              </View>
            </GlassCard>
          );
        }}
      />

      <Pressable style={styles.fab} onPress={() => router.push('/quest/new')}>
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
