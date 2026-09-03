import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { colors, gradients, radii, spacing, typography } from '@/theme';

interface XPBarProps {
  level: number;
  xpIntoLevel: number;
  xpForNextLevel: number;
  progressRatio: number;
}

export function XPBar({ level, xpIntoLevel, xpForNextLevel, progressRatio }: XPBarProps) {
  const width = useSharedValue(0);

  useEffect(() => {
    width.value = withTiming(Math.min(1, Math.max(0, progressRatio)), { duration: 700 });
  }, [progressRatio, width]);

  const fillStyle = useAnimatedStyle(() => ({
    width: `${width.value * 100}%`,
  }));

  return (
    <View>
      <View style={styles.headerRow}>
        <Text style={styles.levelText}>LEVEL {level}</Text>
        <Text style={styles.xpText}>
          {xpIntoLevel} / {xpForNextLevel} XP
        </Text>
      </View>
      <View style={styles.track}>
        <Animated.View style={[styles.fillWrapper, fillStyle]}>
          <LinearGradient
            colors={gradients.xpBar as unknown as [string, string]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  levelText: {
    ...typography.label,
    color: colors.secondary,
  },
  xpText: {
    ...typography.tiny,
    color: colors.textSecondary,
  },
  track: {
    height: 10,
    borderRadius: radii.full,
    backgroundColor: colors.glass,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  fillWrapper: {
    height: '100%',
    borderRadius: radii.full,
    overflow: 'hidden',
  },
});
