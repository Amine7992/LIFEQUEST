import { Pressable, StyleSheet, Text } from 'react-native';
import { colors, radii, spacing, typography } from '@/theme';
import { haptics } from '@/services/haptics';

interface ChipProps {
  label: string;
  selected: boolean;
  color?: string;
  onPress: () => void;
}

export function Chip({ label, selected, color = colors.primary, onPress }: ChipProps) {
  return (
    <Pressable
      onPress={() => {
        haptics.select();
        onPress();
      }}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      style={[
        styles.chip,
        {
          borderColor: selected ? color : colors.border,
          backgroundColor: selected ? color + '26' : colors.glass,
        },
      ]}
    >
      <Text style={[styles.label, { color: selected ? color : colors.textSecondary }]}>
        {label}
      </Text>
    </Pressable>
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
