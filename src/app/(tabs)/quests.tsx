import { FlatList, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  Badge,
  Button,
  EmptyState,
  GlassCard,
  LoadingState,
  ScreenBackground,
  ScreenHeader,
} from '@/components/ui';
import { colors, radii, spacing, typography } from '@/theme';
import { useQuestStore } from '@/store/questStore';
import { haptics } from '@/services/haptics';
import { CATEGORY_META } from '@/constants/categories';
import type { Quest } from '@/models';

export default function QuestsScreen() {
  const { quests, isCompletedToday, completeQuest, hasHydrated } = useQuestStore();

  if (!hasHydrated) {
    return (
      <ScreenBackground>
        <LoadingState />
      </ScreenBackground>
    );
  }

  const handleComplete = (quest: Quest) => {
    const result = completeQuest(quest.id);
    if (result.awarded) {
      haptics.success();
    }
  };

  return (
    <ScreenBackground>
      <FlatList
        data={quests}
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
            subtitle="New quests will appear here once added."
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
                    {item.streak > 0 ? (
                      <Badge label={`${item.streak} day streak`} icon="flame" color={colors.danger} />
                    ) : null}
                  </View>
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
});
