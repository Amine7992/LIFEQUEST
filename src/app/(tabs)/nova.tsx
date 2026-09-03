import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GlassCard, ScreenBackground, ScreenHeader } from '@/components/ui';
import { colors, spacing, typography } from '@/theme';

export default function NovaScreen() {
  return (
    <ScreenBackground>
      <View style={styles.content}>
        <ScreenHeader eyebrow="AI COACH" title="NOVA" />
        <GlassCard glow="cyan" style={styles.card}>
          <Ionicons name="sparkles" size={36} color={colors.secondary} />
          <Text style={styles.title}>NOVA is warming up</Text>
          <Text style={styles.subtitle}>
            Soon NOVA will analyze your progress and suggest realistic quests tailored to you.
          </Text>
        </GlassCard>
      </View>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingBottom: spacing.xxxl,
  },
  card: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  title: {
    ...typography.h3,
    color: colors.textPrimary,
  },
  subtitle: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
