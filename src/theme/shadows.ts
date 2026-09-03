import { Platform } from 'react-native';

function glow(color: string, elevation: number) {
  return Platform.select({
    ios: {
      shadowColor: color,
      shadowOpacity: 0.45,
      shadowRadius: elevation * 1.6,
      shadowOffset: { width: 0, height: elevation * 0.5 },
    },
    android: { elevation },
    default: {},
  });
}

export const shadows = {
  card: glow('#000000', 6),
  primaryGlow: glow('#7C5CFC', 10),
  cyanGlow: glow('#22D3EE', 10),
  goldGlow: glow('#FBBF24', 8),
};
