export const colors = {
  background: '#05060F',
  backgroundElevated: '#0B0E1E',
  surface: '#12162C',
  surfaceAlt: '#171B36',
  glass: 'rgba(255,255,255,0.06)',
  glassStrong: 'rgba(255,255,255,0.1)',
  border: 'rgba(255,255,255,0.08)',
  borderStrong: 'rgba(255,255,255,0.16)',

  primary: '#7C5CFC',
  primaryMuted: '#4C3A9E',
  secondary: '#22D3EE',
  accent: '#F472B6',
  gold: '#FBBF24',

  success: '#34D399',
  danger: '#FB7185',
  warning: '#FBBF24',
  info: '#22D3EE',

  textPrimary: '#F5F6FF',
  textSecondary: 'rgba(245,246,255,0.66)',
  textTertiary: 'rgba(245,246,255,0.42)',
  textInverse: '#05060F',

  overlay: 'rgba(5,6,15,0.72)',
} as const;

export const gradients = {
  world: ['#0B0E1E', '#1B1440', '#2C1358'] as const,
  hero: ['#151A36', '#2A1454'] as const,
  primaryButton: ['#7C5CFC', '#A855F7'] as const,
  cyanButton: ['#22D3EE', '#0EA5E9'] as const,
  gold: ['#FDE68A', '#FBBF24'] as const,
  xpBar: ['#22D3EE', '#7C5CFC'] as const,
  card: ['rgba(124,92,252,0.16)', 'rgba(34,211,238,0.08)'] as const,
  danger: ['#FB7185', '#F43F5E'] as const,
};
