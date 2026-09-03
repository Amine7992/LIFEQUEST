export const fonts = {
  display: 'Orbitron_700Bold',
  displayBlack: 'Orbitron_900Black',
  displaySemiBold: 'Orbitron_600SemiBold',
  displayMedium: 'Orbitron_500Medium',
  body: 'Rajdhani_500Medium',
  bodyRegular: 'Rajdhani_400Regular',
  bodySemiBold: 'Rajdhani_600SemiBold',
  bodyBold: 'Rajdhani_700Bold',
} as const;

export const fontSizes = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 22,
  xxl: 28,
  display: 36,
  hero: 48,
} as const;

export const typography = {
  hero: { fontFamily: fonts.displayBlack, fontSize: fontSizes.hero },
  h1: { fontFamily: fonts.display, fontSize: fontSizes.display },
  h2: { fontFamily: fonts.displaySemiBold, fontSize: fontSizes.xxl },
  h3: { fontFamily: fonts.displayMedium, fontSize: fontSizes.xl },
  label: { fontFamily: fonts.bodySemiBold, fontSize: fontSizes.sm, letterSpacing: 1.2 },
  body: { fontFamily: fonts.body, fontSize: fontSizes.md },
  bodyRegular: { fontFamily: fonts.bodyRegular, fontSize: fontSizes.md },
  caption: { fontFamily: fonts.bodyRegular, fontSize: fontSizes.sm },
  tiny: { fontFamily: fonts.bodyRegular, fontSize: fontSizes.xs },
} as const;
