import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii, spacing, typography } from '@/theme';

interface BadgeProps {
  label: string;
  icon?: keyof typeof Ionicons.glyphMap;
  color?: string;
}

export function Badge({ label, icon, color = colors.primary }: BadgeProps) {
  return (
    <View style={[styles.wrapper, { borderColor: color + '55', backgroundColor: color + '22' }]}>
      {icon ? <Ionicons name={icon} size={13} color={color} /> : null}
      <Text style={[styles.label, { color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: 4,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.full,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  label: {
    ...typography.tiny,
    fontFamily: typography.label.fontFamily,
  },
});
