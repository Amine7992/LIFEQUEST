import { Platform } from 'react-native';
import { colors } from './colors';

function glow(color: string, opacity: number, radius: number, offsetY: number, elevation: number) {
  return Platform.select({
    ios: {
      shadowColor: color,
      shadowOpacity: opacity,
      shadowRadius: radius,
      shadowOffset: { width: 0, height: offsetY },
    },
    android: { elevation },
    default: {},
  });
}

export const shadows = {
  card: glow('#000000', 0.3, 12, 6, 6),
  primaryGlow: glow(colors.primary, 0.35, 18, 8, 8),
  cyanGlow: glow(colors.secondary, 0.35, 18, 8, 8),
  goldGlow: glow(colors.gold, 0.35, 18, 8, 8),
};
