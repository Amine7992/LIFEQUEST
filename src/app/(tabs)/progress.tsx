import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { GlassCard, LoadingState, ScreenBackground, ScreenHeader } from '@/components/ui';
import { colors, radii, spacing, typography } from '@/theme';
import { useHeroStore } from '@/store/heroStore';
import { useQuestStore } from '@/store/questStore';
import { getLevelProgress } from '@/utils/xp';
import { CATEGORY_META } from '@/constants/categories';
import type { QuestCategory } from '@/models';

export default function ProgressScreen() {
  const hero = useHeroStore();
  const { quests: allQuests, hasHydrated: questsHydrated } = useQuestStore();

  if (!hero.hasHydrated || !questsHydrated) {
    return (
      <ScreenBackground>
        <LoadingState />
      </ScreenBackground>
    );
  }

  const quests = allQuests.filter((q) => !q.archived);
  const progress = getLevelProgress(hero.totalXp);
  const questsCompleted = quests.filter((q) => q.lastCompletedAt !== null).length;

  const categoryCounts = quests.reduce<Record<string, number>>((acc, quest) => {
    acc[quest.category] = (acc[quest.category] ?? 0) + 1;
    return acc;
  }, {});
  const maxCount = Math.max(1, ...Object.values(categoryCounts));

  return (
    <ScreenBackground>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <ScreenHeader
          eyebrow="PROGRESS"
          title="Your Journey"
          subtitle="Stats and history across every quest you've taken on."
        />

        <View style={styles.summaryRow}>
          <GlassCard style={styles.summaryCard}>
            <Text style={styles.summaryValue}>{progress.level}</Text>
            <Text style={styles.summaryLabel}>Level</Text>
          </GlassCard>
          <GlassCard style={styles.summaryCard}>
            <Text style={styles.summaryValue}>{hero.totalXp}</Text>
            <Text style={styles.summaryLabel}>Total XP</Text>
          </GlassCard>
          <GlassCard style={styles.summaryCard}>
            <Text style={styles.summaryValue}>{questsCompleted}</Text>
            <Text style={styles.summaryLabel}>Quests</Text>
          </GlassCard>
        </View>

        <GlassCard style={styles.section}>
          <Text style={styles.sectionTitle}>Quests by Category</Text>
          {(Object.keys(categoryCounts) as QuestCategory[]).map((category) => {
            const meta = CATEGORY_META[category];
            const count = categoryCounts[category];
            return (
              <View key={category} style={styles.barRow}>
                <Text style={styles.barLabel}>{meta.label}</Text>
                <View style={styles.barTrack}>
                  <View
                    style={[
                      styles.barFill,
                      { width: `${(count / maxCount) * 100}%`, backgroundColor: meta.color },
                    ]}
                  />
                </View>
                <Text style={styles.barCount}>{count}</Text>
              </View>
            );
          })}
        </GlassCard>
      </ScrollView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingBottom: spacing.xxxl * 2,
    gap: spacing.lg,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  summaryCard: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  summaryValue: {
    ...typography.h2,
    color: colors.textPrimary,
  },
  summaryLabel: {
    ...typography.tiny,
    color: colors.textSecondary,
  },
  section: {
    gap: spacing.md,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.textPrimary,
  },
  barRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  barLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    width: 92,
  },
  barTrack: {
    flex: 1,
    height: 8,
    borderRadius: radii.full,
    backgroundColor: colors.glass,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: radii.full,
  },
  barCount: {
    ...typography.tiny,
    color: colors.textSecondary,
    width: 20,
    textAlign: 'right',
  },
});
