import { useEffect } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { colors, radii, spacing, typography } from '@/theme';
import { haptics } from '@/services/haptics';

interface ChipProps {
  label: string;
  selected: boolean;
  color?: string;
  onPress: () => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function Chip({ label, selected, color = colors.primary, onPress }: ChipProps) {
  const pressScale = useSharedValue(1);
  const selectScale = useSharedValue(1);

  useEffect(() => {
    if (selected) {
      selectScale.value = withSequence(
        withTiming(1.06, { duration: 90 }),
        withSpring(1, { damping: 10, stiffness: 220 })
      );
    }
    // Only pop when this chip becomes selected, not on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pressScale.value * selectScale.value }],
  }));

  return (
    <AnimatedPressable
      onPress={() => {
        haptics.select();
        onPress();
      }}
      onPressIn={() => {
        pressScale.value = withTiming(0.94, { duration: 90 });
      }}
      onPressOut={() => {
        pressScale.value = withTiming(1, { duration: 120 });
      }}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      style={[
        styles.chip,
        animatedStyle,
        {
          borderColor: selected ? color : colors.border,
          backgroundColor: selected ? color + '26' : colors.glass,
        },
      ]}
    >
      <Text style={[styles.label, { color: selected ? color : colors.textSecondary }]}>
        {label}
      </Text>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: radii.full,
    borderWidth: 1,
  },
  label: {
    ...typography.caption,
  },
});
