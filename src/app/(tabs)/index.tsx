import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Button,
  GlassCard,
  LoadingState,
  ScreenBackground,
  ScreenHeader,
  StatPill,
  XPBar,
} from '@/components/ui';
import { colors, gradients, radii, spacing, typography } from '@/theme';
import { useHeroStore } from '@/store/heroStore';
import { useQuestStore } from '@/store/questStore';
import { getLevelProgress } from '@/utils/xp';
import { computeAchievementStats } from '@/utils/achievements';
import { CATEGORY_META } from '@/constants/categories';
import { haptics } from '@/services/haptics';
import { useAppReady } from '@/hooks/useAppReady';

export default function WorldScreen() {
  const hero = useHeroStore();
  const { quests: allQuests, isCompletedToday } = useQuestStore();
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
  const completedToday = quests.filter((q) => isCompletedToday(q)).length;
  // Lifetime best streak, matching how achievements are unlocked — archiving a quest
  // shouldn't make an already-earned streak disappear from the displayed stat.
  const bestStreak = computeAchievementStats(allQuests, hero).streak;
  const worldStage = Math.min(5, Math.floor(progress.level / 3) + 1);

  return (
    <ScreenBackground>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.headerRow}>
          <View style={styles.headerText}>
            <ScreenHeader
              eyebrow="MY WORLD"
              title={`Welcome back, ${hero.name}`}
              subtitle="Your life. Your quests. Your world."
            />
          </View>
          <Pressable
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Settings"
            onPress={() => {
              haptics.select();
              router.push('/settings');
            }}
          >
            <Ionicons name="settings-outline" size={22} color={colors.textSecondary} />
          </Pressable>
        </View>

        <GlassCard glow="primary" style={styles.section}>
          <XPBar
            level={progress.level}
            xpIntoLevel={progress.xpIntoLevel}
            xpForNextLevel={progress.xpForNextLevel}
            progressRatio={progress.progressRatio}
          />
          <View style={styles.statsRow}>
            <StatPill
              icon="flame"
              value={bestStreak}
              color={colors.danger}
              accessibilityLabel={`Best streak: ${bestStreak} days`}
            />
            <StatPill
              icon="diamond"
              value={hero.gold}
              color={colors.gold}
              accessibilityLabel={`Gold: ${hero.gold}`}
            />
            <StatPill
              icon="checkmark-done"
              value={`${completedToday}/${quests.length}`}
              color={colors.success}
              accessibilityLabel={`Completed today: ${completedToday} of ${quests.length}`}
            />
          </View>
        </GlassCard>

        <GlassCard style={styles.section} padding={0}>
          <LinearGradient
            colors={gradients.hero as unknown as [string, string]}
            style={styles.worldVisual}
          >
            <Ionicons name="planet" size={40} color={colors.secondary} />
            <Text style={styles.worldStage}>World Stage {worldStage}</Text>
            <Text style={styles.worldHint}>
              Complete quests to grow your world and unlock new biomes.
            </Text>
          </LinearGradient>
        </GlassCard>

        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Today&apos;s Quests</Text>
          <Text
            style={styles.sectionLink}
            accessibilityRole="link"
            accessibilityLabel="View all quests"
            onPress={() => router.push('/quests')}
          >
            View all
          </Text>
        </View>

        {quests.slice(0, 3).map((quest) => {
          const done = isCompletedToday(quest);
          const meta = CATEGORY_META[quest.category];
          return (
            <GlassCard
              key={quest.id}
              style={styles.questRow}
              accessible
              accessibilityLabel={`${quest.title}, ${done ? 'completed today' : 'not completed today'}`}
            >
              <View style={styles.questRowInner}>
                <View style={[styles.questIcon, { backgroundColor: meta.color + '22' }]}>
                  <Ionicons name={meta.icon} size={18} color={meta.color} />
                </View>
                <View style={styles.questTextWrap}>
                  <Text style={styles.questTitle}>{quest.title}</Text>
                  <Text style={styles.questReward}>+{quest.xpReward} XP</Text>
                </View>
                <Ionicons
                  name={done ? 'checkmark-circle' : 'ellipse-outline'}
                  size={22}
                  color={done ? colors.success : colors.textTertiary}
                />
              </View>
            </GlassCard>
          );
        })}

        {quests.length === 0 ? (
          <Button label="Add your first quest" onPress={() => router.push('/quests')} />
        ) : null}
      </ScrollView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingBottom: spacing.xxxl * 2,
    gap: spacing.lg,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerText: {
    flex: 1,
  },
  section: {
    gap: spacing.md,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  worldVisual: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxl,
    gap: spacing.xs,
    borderRadius: radii.lg,
  },
  worldStage: {
    ...typography.h3,
    color: colors.textPrimary,
    marginTop: spacing.sm,
  },
  worldHint: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
    paddingHorizontal: spacing.xl,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.textPrimary,
  },
  sectionLink: {
    ...typography.caption,
    color: colors.secondary,
  },
  questRow: {
    padding: spacing.md,
  },
  questRowInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  questIcon: {
    width: 36,
    height: 36,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  questTextWrap: {
    flex: 1,
    gap: 2,
  },
  questTitle: {
    ...typography.bodyRegular,
    color: colors.textPrimary,
  },
  questReward: {
    ...typography.tiny,
    color: colors.textSecondary,
  },
});
