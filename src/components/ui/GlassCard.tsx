import { BlurView } from 'expo-blur';
import { StyleSheet, View, type ViewProps } from 'react-native';
import { colors, radii, shadows, spacing } from '@/theme';

type Glow = 'none' | 'primary' | 'cyan' | 'gold';

const GLOW_STYLES = {
  primary: shadows.primaryGlow,
  cyan: shadows.cyanGlow,
  gold: shadows.goldGlow,
} as const;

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
  // The shadow lives on this outer view because the inner one needs
  // overflow: 'hidden' to clip the blur to its rounded corners — and on iOS,
  // overflow: hidden on a view silently clips its own shadow to nothing.
  return (
    <View style={[glow !== 'none' ? GLOW_STYLES[glow] : shadows.card, style]} {...rest}>
      <View style={styles.wrapper}>
        <BlurView intensity={intensity} tint="dark" style={StyleSheet.absoluteFill} />
        <View style={[styles.tint, StyleSheet.absoluteFill]} pointerEvents="none" />
        <View style={[styles.content, { padding }]}>{children}</View>
      </View>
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
