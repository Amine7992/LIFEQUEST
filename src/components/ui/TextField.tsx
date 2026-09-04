import { useState } from 'react';
import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { colors, radii, spacing, typography } from '@/theme';

interface TextFieldProps extends TextInputProps {
  label: string;
}

export function TextField({ label, style, onFocus, onBlur, ...rest }: TextFieldProps) {
  const [focused, setFocused] = useState(false);
  const glow = useSharedValue(0);

  const glowStyle = useAnimatedStyle(() => ({
    shadowOpacity: glow.value * 0.4,
  }));

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <Animated.View style={[styles.glowWrap, glowStyle]}>
        <TextInput
          placeholderTextColor={colors.textTertiary}
          style={[styles.input, focused && styles.inputFocused, style]}
          onFocus={(e) => {
            setFocused(true);
            glow.value = withTiming(1, { duration: 150 });
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            glow.value = withTiming(0, { duration: 150 });
            onBlur?.(e);
          }}
          {...rest}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing.xs },
  label: { ...typography.label, color: colors.textSecondary },
  glowWrap: {
    borderRadius: radii.md,
    shadowColor: colors.primary,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 0 },
    elevation: 0,
  },
  input: {
    ...typography.bodyRegular,
    color: colors.textPrimary,
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  inputFocused: {
    borderColor: colors.primary,
  },
});
