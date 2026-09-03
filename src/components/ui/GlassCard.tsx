import { BlurView } from 'expo-blur';
import { StyleSheet, View, type ViewProps } from 'react-native';
import { colors, radii, spacing } from '@/theme';

type Glow = 'none' | 'primary' | 'cyan' | 'gold';

interface GlassCardProps extends ViewProps {
  intensity?: number;
  glow?: Glow;
  padding?: number;
}

export function GlassCard({
  style,
  intensity = 40,
  glow = 'none',
  padding = spacing.lg,
  children,
  ...rest
}: GlassCardProps) {
  return (
    <View style={[styles.wrapper, glow !== 'none' && GLOW_STYLES[glow], style]} {...rest}>
      <BlurView intensity={intensity} tint="dark" style={StyleSheet.absoluteFill} />
      <View style={[styles.tint, StyleSheet.absoluteFill]} pointerEvents="none" />
      <View style={[styles.content, { padding }]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderRadius: radii.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  tint: {
    backgroundColor: colors.glass,
  },
  content: {
    zIndex: 1,
  },
});

const GLOW_STYLES = StyleSheet.create({
  primary: {
    shadowColor: colors.primary,
    shadowOpacity: 0.35,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  cyan: {
    shadowColor: colors.secondary,
    shadowOpacity: 0.35,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  gold: {
    shadowColor: colors.gold,
    shadowOpacity: 0.35,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
});
