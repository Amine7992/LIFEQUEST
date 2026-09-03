import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { GlassCard, LoadingState, ScreenBackground, ScreenHeader } from '@/components/ui';
import { colors, gradients, radii, spacing, typography } from '@/theme';
import { useHeroStore } from '@/store/heroStore';
import { useQuestStore } from '@/store/questStore';
import { getLevelProgress } from '@/utils/xp';

export default function HeroScreen() {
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
  const bestStreak = quests.reduce((max, q) => Math.max(max, q.streak), 0);
  const questsCompleted = quests.filter((q) => q.lastCompletedAt !== null).length;

  const stats = [
    { icon: 'trophy', label: 'Level', value: progress.level, color: colors.gold },
    { icon: 'flame', label: 'Best Streak', value: bestStreak, color: colors.danger },
    { icon: 'flag', label: 'Active Quests', value: questsCompleted, color: colors.secondary },
    { icon: 'star', label: 'Total XP', value: hero.totalXp, color: colors.primary },
  ] as const;

  return (
    <ScreenBackground>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <ScreenHeader eyebrow="HERO" title={hero.name} subtitle={hero.title} />

        <GlassCard glow="primary" padding={0} style={styles.avatarCard}>
          <LinearGradient colors={gradients.hero as unknown as [string, string]} style={styles.avatarGradient}>
            <View style={styles.avatarCircle}>
              <Ionicons name="body" size={56} color={colors.secondary} />
            </View>
            <Text style={styles.avatarLevel}>LEVEL {progress.level}</Text>
          </LinearGradient>
        </GlassCard>

        <View style={styles.grid}>
          {stats.map((stat) => (
            <GlassCard key={stat.label} style={styles.statCard}>
              <Ionicons name={stat.icon} size={22} color={stat.color} />
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </GlassCard>
          ))}
        </View>

        <GlassCard style={styles.section}>
          <Text style={styles.sectionTitle}>Hero Customization</Text>
          <Text style={styles.sectionHint}>
            Unlock outfits, pets and world decorations as you level up. Coming soon.
          </Text>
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
  avatarCard: {
    alignItems: 'center',
  },
  avatarGradient: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxl,
    borderRadius: radii.lg,
    gap: spacing.md,
  },
  avatarCircle: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLevel: {
    ...typography.label,
    color: colors.secondary,
    letterSpacing: 2,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  statCard: {
    width: '47%',
    alignItems: 'center',
    gap: spacing.xs,
  },
  statValue: {
    ...typography.h2,
    color: colors.textPrimary,
  },
  statLabel: {
    ...typography.tiny,
    color: colors.textSecondary,
  },
  section: {
    gap: spacing.xs,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.textPrimary,
  },
  sectionHint: {
    ...typography.caption,
    color: colors.textSecondary,
  },
});
