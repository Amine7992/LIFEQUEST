import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useCelebrationStore } from '@/store/celebrationStore';
import { colors, gradients, radii, spacing, typography } from '@/theme';
import { haptics } from '@/services/haptics';

const DISPLAY_MS = 2600;
const EXIT_MS = 220;

export function CelebrationOverlay() {
  const current = useCelebrationStore((state) => state.current);
  const dismissCurrent = useCelebrationStore((state) => state.dismissCurrent);
  const insets = useSafeAreaInsets();
  const progress = useSharedValue(0);

  useEffect(() => {
    if (!current) return;
    progress.value = 0;
    progress.value = withSequence(
      withSpring(1, { damping: 14, stiffness: 180 }),
      withDelay(
        DISPLAY_MS,
        withTiming(0, { duration: EXIT_MS }, (finished) => {
          if (finished) runOnJS(dismissCurrent)();
        })
      )
    );
    // Re-run whenever a new celebration becomes current (id changes).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current?.id]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [
      { translateY: (1 - progress.value) * -24 },
      { scale: 0.92 + progress.value * 0.08 },
    ],
  }));

  if (!current) return null;

  const isLevelUp = current.type === 'level-up';
  const icon = isLevelUp ? 'trophy' : current.achievement.icon;
  const eyebrow = isLevelUp ? 'LEVEL UP' : 'ACHIEVEMENT UNLOCKED';
  const title = isLevelUp ? `Level ${current.level}` : current.achievement.title;
  const subtitle = isLevelUp
    ? "You're getting stronger. Keep the momentum going."
    : current.achievement.description;

  const handleDismiss = () => {
    haptics.select();
    progress.value = withTiming(0, { duration: EXIT_MS }, (finished) => {
      if (finished) runOnJS(dismissCurrent)();
    });
  };

  return (
    <View
      pointerEvents="box-none"
      style={[styles.container, { top: insets.top + spacing.sm }]}
    >
      <Animated.View style={animatedStyle}>
        <Pressable
          onPress={handleDismiss}
          accessibilityRole="button"
          accessibilityLabel={`${eyebrow}: ${title}. Tap to dismiss.`}
        >
          <LinearGradient
            colors={gradients.gold}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.card}
          >
            <View style={styles.iconWrap}>
              <Ionicons name={icon} size={26} color={colors.textInverse} />
            </View>
            <View style={styles.textWrap}>
              <Text style={styles.eyebrow}>{eyebrow}</Text>
              <Text style={styles.title}>{title}</Text>
              <Text style={styles.subtitle} numberOfLines={2}>
                {subtitle}
              </Text>
            </View>
          </LinearGradient>
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    zIndex: 100,
    alignItems: 'center',
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderRadius: radii.lg,
    padding: spacing.md,
    width: '100%',
    shadowColor: colors.gold,
    shadowOpacity: 0.5,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 10,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: radii.md,
    backgroundColor: 'rgba(5,6,15,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  textWrap: {
    flex: 1,
    gap: 2,
  },
  eyebrow: {
    ...typography.label,
    color: colors.textInverse,
    opacity: 0.7,
  },
  title: {
    ...typography.h3,
    color: colors.textInverse,
  },
  subtitle: {
    ...typography.tiny,
    color: colors.textInverse,
    opacity: 0.85,
  },
});
