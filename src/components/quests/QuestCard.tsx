import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  FadeInDown,
  FadeOutUp,
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { Badge, Button, GlassCard } from '@/components/ui';
import { colors, radii, spacing, typography } from '@/theme';
import { CATEGORY_META } from '@/constants/categories';
import { haptics } from '@/services/haptics';
import type { Quest } from '@/models';

interface QuestCardProps {
  quest: Quest;
  archived: boolean;
  done: boolean;
  onComplete: () => void;
  onArchive: () => void;
  onRestore: () => void;
  onDelete: () => void;
}

export function QuestCard({
  quest,
  archived,
  done,
  onComplete,
  onArchive,
  onRestore,
  onDelete,
}: QuestCardProps) {
  const meta = CATEGORY_META[quest.category];
  const cardScale = useSharedValue(1);
  const rewardOpacity = useSharedValue(0);
  const rewardTranslate = useSharedValue(0);

  const handleComplete = () => {
    onComplete();
    cardScale.value = withSequence(
      withTiming(1.025, { duration: 120 }),
      withTiming(1, { duration: 160 })
    );
    rewardTranslate.value = 0;
    rewardOpacity.value = withSequence(
      withTiming(1, { duration: 150 }),
      withDelay(650, withTiming(0, { duration: 300 }))
    );
    rewardTranslate.value = withTiming(-18, { duration: 1000 });
  };

  const cardAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: cardScale.value }],
  }));
  const rewardAnimatedStyle = useAnimatedStyle(() => ({
    opacity: rewardOpacity.value,
    transform: [{ translateY: rewardTranslate.value }],
  }));

  return (
    <Animated.View
      entering={FadeInDown.duration(280)}
      exiting={FadeOutUp.duration(220)}
      layout={LinearTransition.springify().damping(18)}
    >
      <Animated.View style={cardAnimatedStyle}>
        <GlassCard
          glow={!archived && done ? 'primary' : 'none'}
          style={archived ? styles.archivedCard : undefined}
        >
          <View style={styles.row}>
            <View style={[styles.icon, { backgroundColor: meta.color + '22' }]}>
              <Ionicons name={meta.icon} size={20} color={meta.color} />
            </View>
            <View style={styles.textWrap}>
              <Text style={styles.title}>{quest.title}</Text>
              {quest.description ? (
                <Text style={styles.description}>{quest.description}</Text>
              ) : null}
              <View style={styles.badgeRow}>
                <Badge label={meta.label} color={meta.color} />
                {quest.frequency !== 'oneTime' && quest.streak > 0 ? (
                  <Badge
                    label={`${quest.streak} ${quest.frequency === 'weekly' ? 'week' : 'day'} streak`}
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
                  accessibilityLabel={`Permanently delete ${quest.title}`}
                  onPress={onDelete}
                >
                  <Ionicons name="trash-outline" size={18} color={colors.danger} />
                </Pressable>
              ) : (
                <>
                  <Pressable
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel={`Edit ${quest.title}`}
                    onPress={() => {
                      haptics.select();
                      router.push({ pathname: '/quest/new', params: { id: quest.id } });
                    }}
                  >
                    <Ionicons name="pencil-outline" size={18} color={colors.textTertiary} />
                  </Pressable>
                  <Pressable
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel={`Archive ${quest.title}`}
                    onPress={onArchive}
                  >
                    <Ionicons name="close-circle-outline" size={20} color={colors.textTertiary} />
                  </Pressable>
                </>
              )}
            </View>
          </View>
          <View style={styles.footerRow}>
            <View>
              <Text style={styles.reward}>
                +{quest.xpReward} XP · +{quest.goldReward} gold
              </Text>
              <Animated.View
                style={[styles.rewardFloat, rewardAnimatedStyle]}
                pointerEvents="none"
                importantForAccessibility="no-hide-descendants"
              >
                <Text style={styles.rewardFloatText}>
                  +{quest.xpReward} XP · +{quest.goldReward} gold
                </Text>
              </Animated.View>
            </View>
            {archived ? (
              <Button label="Restore" variant="ghost" onPress={onRestore} />
            ) : (
              <Button
                label={done ? 'Done' : 'Complete'}
                variant={done ? 'ghost' : 'primary'}
                disabled={done}
                onPress={handleComplete}
              />
            )}
          </View>
        </GlassCard>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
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
  rewardFloat: {
    position: 'absolute',
    left: 0,
    bottom: 4,
  },
  rewardFloatText: {
    ...typography.caption,
    color: colors.success,
    fontFamily: typography.label.fontFamily,
  },
});
