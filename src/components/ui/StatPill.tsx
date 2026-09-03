import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii, spacing, typography } from '@/theme';

interface StatPillProps {
  icon: keyof typeof Ionicons.glyphMap;
  value: string | number;
  color?: string;
  accessibilityLabel?: string;
}

export function StatPill({ icon, value, color = colors.gold, accessibilityLabel }: StatPillProps) {
  return (
    <View
      style={styles.wrapper}
      accessible
      accessibilityLabel={accessibilityLabel ?? String(value)}
    >
      <Ionicons name={icon} size={16} color={color} />
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: 6,
    paddingHorizontal: spacing.md,
    borderRadius: radii.full,
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.border,
  },
  value: {
    ...typography.bodyRegular,
    color: colors.textPrimary,
    fontSize: 14,
  },
});
