import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown, LinearTransition } from 'react-native-reanimated';
import { Button, GlassCard, LoadingState, ScreenBackground, ScreenHeader } from '@/components/ui';
import { colors, radii, spacing, typography } from '@/theme';
import { useHeroStore } from '@/store/heroStore';
import { useQuestStore } from '@/store/questStore';
import { useAchievementStore } from '@/store/achievementStore';
import { computeAchievementStats } from '@/utils/achievements';
import type { Suggestion } from '@/utils/suggestions';
import { activeNovaProvider } from '@/services/novaProvider';
import { haptics } from '@/services/haptics';
import { useAppReady } from '@/hooks/useAppReady';
import { celebrateCompletion } from '@/utils/questFeedback';

interface SuggestionAction {
  label: string;
  onPress: () => void;
}

function getSuggestionAction(
  suggestion: Suggestion,
  completeQuest: ReturnType<typeof useQuestStore.getState>['completeQuest']
): SuggestionAction | null {
  if (suggestion.id.startsWith('streak-')) {
    const questId = suggestion.id.slice('streak-'.length);
    return {
      label: 'Complete now',
      onPress: () => {
        celebrateCompletion(completeQuest(questId));
      },
    };
  }
  if (suggestion.id.startsWith('category-') || suggestion.id === 'no-progress-today') {
    return {
      label: suggestion.id === 'no-progress-today' ? 'View quests' : 'Add quest',
      onPress: () => {
        haptics.select();
        router.push(suggestion.id === 'no-progress-today' ? '/quests' : '/quest/new');
      },
    };
  }
  return null;
}

export default function NovaScreen() {
  const hero = useHeroStore();
  const { quests, completeQuest } = useQuestStore();
  const { unlockedAt } = useAchievementStore();
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);

  const dataReady = useAppReady();

  useEffect(() => {
    if (!dataReady) return;
    let cancelled = false;
    const stats = computeAchievementStats(quests, hero);
    activeNovaProvider
      .getSuggestions({ quests, unlockedAchievementIds: unlockedAt, stats })
      .then((result) => {
        if (!cancelled) setSuggestions(result);
      })
      .catch(() => {
        if (!cancelled) setSuggestions([]);
      });
    return () => {
      cancelled = true;
    };
  }, [dataReady, quests, unlockedAt, hero]);

  if (!dataReady) {
    return (
      <ScreenBackground>
        <LoadingState />
      </ScreenBackground>
    );
  }

  return (
    <ScreenBackground>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <ScreenHeader
          eyebrow="AI COACH"
          title="NOVA"
          subtitle="Suggestions based on your recent progress."
        />

        {suggestions.length === 0 ? (
          <Animated.View entering={FadeInDown.duration(280)}>
            <GlassCard glow="cyan" style={styles.emptyCard}>
              <Ionicons name="sparkles" size={36} color={colors.secondary} />
              <Text style={styles.emptyTitle}>You&apos;re all caught up</Text>
              <Text style={styles.emptySubtitle}>
                No urgent nudges right now — keep completing quests and Nova will surface new
                ideas.
              </Text>
            </GlassCard>
          </Animated.View>
        ) : (
          suggestions.map((suggestion, index) => {
            const action = getSuggestionAction(suggestion, completeQuest);
            return (
              <Animated.View
                key={suggestion.id}
                entering={FadeInDown.duration(280).delay(index * 60)}
                layout={LinearTransition.springify().damping(18)}
              >
                <GlassCard glow="cyan" style={styles.suggestionCard}>
                  <View style={styles.suggestionRow}>
                    <View style={styles.suggestionIcon}>
                      <Ionicons name={suggestion.icon} size={20} color={colors.secondary} />
                    </View>
                    <View style={styles.suggestionBody}>
                      <Text style={styles.suggestionTitle}>{suggestion.title}</Text>
                      <Text style={styles.suggestionDescription}>{suggestion.description}</Text>
                    </View>
                  </View>
                  {action ? (
                    <Button
                      label={action.label}
                      variant="ghost"
                      onPress={action.onPress}
                      style={styles.suggestionAction}
                    />
                  ) : null}
                </GlassCard>
              </Animated.View>
            );
          })
        )}
      </ScrollView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingBottom: spacing.xxxl * 2,
    gap: spacing.md,
  },
  emptyCard: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  emptyTitle: {
    ...typography.h3,
    color: colors.textPrimary,
  },
  emptySubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  suggestionCard: {
    gap: spacing.sm,
  },
  suggestionRow: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'flex-start',
  },
  suggestionAction: {
    alignSelf: 'flex-end',
  },
  suggestionIcon: {
    width: 36,
    height: 36,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.secondary + '22',
  },
  suggestionBody: {
    flex: 1,
    gap: 2,
  },
  suggestionTitle: {
    ...typography.bodyRegular,
    color: colors.textPrimary,
  },
  suggestionDescription: {
    ...typography.caption,
    color: colors.textSecondary,
  },
});
