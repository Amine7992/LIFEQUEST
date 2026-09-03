import { Ionicons } from '@expo/vector-icons';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { GlassCard, LoadingState, ScreenBackground, ScreenHeader } from '@/components/ui';
import { colors, radii, spacing, typography } from '@/theme';
import { useHeroStore } from '@/store/heroStore';
import { useQuestStore } from '@/store/questStore';
import { useAchievementStore } from '@/store/achievementStore';
import { getLevelProgress } from '@/utils/xp';
import { computeAchievementStats } from '@/utils/achievements';
import { CATEGORY_META } from '@/constants/categories';
import { SEED_ACHIEVEMENTS } from '@/data/seedAchievements';
import { useAppReady } from '@/hooks/useAppReady';
import type { QuestCategory } from '@/models';

export default function ProgressScreen() {
  const hero = useHeroStore();
  const { quests: allQuests } = useQuestStore();
  const { unlockedAt } = useAchievementStore();
  const appReady = useAppReady();

  if (!appReady) {
    return (
      <ScreenBackground>
        <LoadingState />
      </ScreenBackground>
    );
  }

  const quests = allQuests.filter((q) => !q.archived);
  const progress = getLevelProgress(hero.totalXp);
  // Lifetime count — archiving a quest you'd already completed shouldn't make it
  // disappear from your completed total.
  const questsCompleted = allQuests.filter((q) => q.lastCompletedAt !== null).length;
  const achievementStats = computeAchievementStats(allQuests, hero);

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
          <GlassCard
            style={styles.summaryCard}
            accessible
            accessibilityLabel={`Level: ${progress.level}`}
          >
            <Text style={styles.summaryValue}>{progress.level}</Text>
            <Text style={styles.summaryLabel}>Level</Text>
          </GlassCard>
          <GlassCard
            style={styles.summaryCard}
            accessible
            accessibilityLabel={`Total XP: ${hero.totalXp}`}
          >
            <Text style={styles.summaryValue}>{hero.totalXp}</Text>
            <Text style={styles.summaryLabel}>Total XP</Text>
          </GlassCard>
          <GlassCard
            style={styles.summaryCard}
            accessible
            accessibilityLabel={`Quests completed: ${questsCompleted}`}
          >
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

        <GlassCard style={styles.section}>
          <Text style={styles.sectionTitle}>Achievements</Text>
          {SEED_ACHIEVEMENTS.map((achievement) => {
            const unlocked = Boolean(unlockedAt[achievement.id]);
            const value = achievementStats[achievement.metric];
            const ratio = Math.min(1, value / achievement.goal);
            return (
              <View
                key={achievement.id}
                style={styles.achievementRow}
                accessible
                accessibilityLabel={
                  unlocked
                    ? `${achievement.title}, unlocked. ${achievement.description}`
                    : `${achievement.title}, locked, ${value} of ${achievement.goal}. ${achievement.description}`
                }
              >
                <View
                  style={[
                    styles.achievementIcon,
                    { backgroundColor: unlocked ? colors.gold + '22' : colors.glass },
                  ]}
                >
                  <Ionicons
                    name={achievement.icon}
                    size={18}
                    color={unlocked ? colors.gold : colors.textTertiary}
                  />
                </View>
                <View style={styles.achievementBody}>
                  <Text
                    style={[
                      styles.achievementTitle,
                      !unlocked && styles.achievementTitleLocked,
                    ]}
                  >
                    {achievement.title}
                  </Text>
                  <Text style={styles.achievementDescription}>{achievement.description}</Text>
                  {!unlocked ? (
                    <View style={styles.achievementTrack}>
                      <View
                        style={[
                          styles.achievementFill,
                          { width: `${ratio * 100}%` },
                        ]}
                      />
                    </View>
                  ) : null}
                </View>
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
  achievementRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'flex-start',
  },
  achievementIcon: {
    width: 36,
    height: 36,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  achievementBody: {
    flex: 1,
    gap: 2,
  },
  achievementTitle: {
    ...typography.bodyRegular,
    color: colors.textPrimary,
  },
  achievementTitleLocked: {
    color: colors.textSecondary,
  },
  achievementDescription: {
    ...typography.tiny,
    color: colors.textTertiary,
  },
  achievementTrack: {
    marginTop: 4,
    height: 4,
    borderRadius: radii.full,
    backgroundColor: colors.glass,
    overflow: 'hidden',
  },
  achievementFill: {
    height: '100%',
    borderRadius: radii.full,
    backgroundColor: colors.gold,
  },
});
