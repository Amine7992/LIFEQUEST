import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { GlassCard, LoadingState, ScreenBackground, ScreenHeader } from '@/components/ui';
import { colors, gradients, radii, spacing, typography } from '@/theme';
import { useHeroStore } from '@/store/heroStore';
import { useQuestStore } from '@/store/questStore';
import { getLevelProgress } from '@/utils/xp';
import { computeAchievementStats } from '@/utils/achievements';
import { SEED_TITLES } from '@/data/seedTitles';
import { haptics } from '@/services/haptics';
import { useAppReady } from '@/hooks/useAppReady';

export default function HeroScreen() {
  const hero = useHeroStore();
  const { quests: allQuests } = useQuestStore();
  const appReady = useAppReady();
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(hero.name);

  if (!appReady) {
    return (
      <ScreenBackground>
        <LoadingState />
      </ScreenBackground>
    );
  }

  const quests = allQuests.filter((q) => !q.archived);
  const progress = getLevelProgress(hero.totalXp);
  // Lifetime best streak, matching how achievements are unlocked — archiving a quest
  // shouldn't make an already-earned streak disappear from the displayed stat.
  const bestStreak = computeAchievementStats(allQuests, hero).streak;
  const questsCompleted = quests.filter((q) => q.lastCompletedAt !== null).length;

  const stats = [
    { icon: 'trophy', label: 'Level', value: progress.level, color: colors.gold },
    { icon: 'flame', label: 'Best Streak', value: bestStreak, color: colors.danger },
    { icon: 'flag', label: 'Quests Completed', value: questsCompleted, color: colors.secondary },
    { icon: 'star', label: 'Total XP', value: hero.totalXp, color: colors.primary },
  ] as const;

  const handleStartEditName = () => {
    haptics.select();
    setNameDraft(hero.name);
    setEditingName(true);
  };

  const handleSaveName = () => {
    const trimmed = nameDraft.trim();
    if (trimmed.length > 0) {
      hero.setName(trimmed);
    }
    setEditingName(false);
  };

  const handleTitlePress = (id: string) => {
    if (hero.unlockedTitleIds.includes(id)) {
      haptics.select();
      hero.equipTitle(id);
      return;
    }
    const unlocked = hero.unlockTitle(id);
    haptics[unlocked ? 'success' : 'warning']();
  };

  return (
    <ScreenBackground>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <ScreenHeader
          eyebrow="HERO"
          title={
            editingName ? (
              <View style={styles.nameEditRow}>
                <TextInput
                  value={nameDraft}
                  onChangeText={setNameDraft}
                  style={styles.nameInput}
                  autoFocus
                  maxLength={24}
                  returnKeyType="done"
                  onSubmitEditing={handleSaveName}
                  accessibilityLabel="Hero name"
                />
                <Pressable
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel="Save name"
                  onPress={handleSaveName}
                >
                  <Ionicons name="checkmark-circle" size={22} color={colors.success} />
                </Pressable>
              </View>
            ) : (
              <View style={styles.nameRow}>
                <Text style={styles.nameText}>{hero.name}</Text>
                <Pressable
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel="Edit name"
                  onPress={handleStartEditName}
                >
                  <Ionicons name="pencil-outline" size={16} color={colors.textTertiary} />
                </Pressable>
              </View>
            )
          }
          subtitle={hero.title}
        />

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
            <GlassCard
              key={stat.label}
              style={styles.statCard}
              accessible
              accessibilityLabel={`${stat.label}: ${stat.value}`}
            >
              <Ionicons name={stat.icon} size={22} color={stat.color} />
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </GlassCard>
          ))}
        </View>

        <GlassCard style={styles.section}>
          <Text style={styles.sectionTitle}>Titles</Text>
          <Text style={styles.sectionHint}>Spend gold to unlock and equip a new title.</Text>
          <View style={styles.titleGrid}>
            {SEED_TITLES.map((titleDef) => {
              const owned = hero.unlockedTitleIds.includes(titleDef.id);
              const equipped = hero.title === titleDef.label;
              const affordable = hero.gold >= titleDef.cost;
              const locked = !owned && !affordable;
              const accessibilityLabel = equipped
                ? `${titleDef.label}, equipped`
                : owned
                  ? `${titleDef.label}, unlocked, tap to equip`
                  : `${titleDef.label}, locked, costs ${titleDef.cost} gold`;
              return (
                <Pressable
                  key={titleDef.id}
                  onPress={() => handleTitlePress(titleDef.id)}
                  disabled={locked}
                  accessibilityRole="button"
                  accessibilityLabel={accessibilityLabel}
                  accessibilityState={{ selected: equipped, disabled: locked }}
                  style={[
                    styles.titleChip,
                    equipped && styles.titleChipEquipped,
                    locked && styles.titleChipDisabled,
                  ]}
                >
                  <Text style={[styles.titleLabel, equipped && styles.titleLabelEquipped]}>
                    {titleDef.label}
                  </Text>
                  {equipped ? (
                    <Ionicons name="checkmark-circle" size={14} color={colors.secondary} />
                  ) : owned ? (
                    <Text style={styles.titleHint}>Equip</Text>
                  ) : (
                    <View style={styles.titleCostRow}>
                      <Ionicons name="diamond" size={12} color={colors.gold} />
                      <Text style={styles.titleCost}>{titleDef.cost}</Text>
                    </View>
                  )}
                </Pressable>
              );
            })}
          </View>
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
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  nameText: {
    ...typography.h1,
    color: colors.textPrimary,
  },
  nameEditRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  nameInput: {
    ...typography.h1,
    color: colors.textPrimary,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderStrong,
    paddingVertical: 2,
    minWidth: 140,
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
  titleGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  titleChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.glass,
  },
  titleChipEquipped: {
    borderColor: colors.secondary,
    backgroundColor: colors.secondary + '22',
  },
  titleChipDisabled: {
    opacity: 0.5,
  },
  titleLabel: {
    ...typography.caption,
    color: colors.textPrimary,
  },
  titleLabelEquipped: {
    color: colors.secondary,
  },
  titleHint: {
    ...typography.tiny,
    color: colors.textTertiary,
  },
  titleCostRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  titleCost: {
    ...typography.tiny,
    color: colors.gold,
  },
});
