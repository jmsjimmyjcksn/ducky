/**
 * Front-end match for the Dec 28 sticker mockups.
 * UI chrome stays Ducky Yellow, Ink Brown, and Warm White.
 * Pond and postcard scene art keep their own colors.
 * Text on yellow is ink. White text is not used on yellow.
 */
export const colors = {
  background: '#FFF9EB',
  white: '#FFFCF4',
  surface: '#FFFCF4',
  canvas: '#FFF9EB',
  cream: '#FFF9EB',
  creamCard: '#FFFCF4',
  creamSoft: '#F6F0E2',
  yellow: '#FFD54A',
  yellowDeep: '#EBC238',
  yellowSoft: '#FFF0CB',
  yellowGlow: '#FFE085',
  tangerine: '#FFD54A',
  beak: '#FFD54A',
  blush: '#FFD54A',
  blushSoft: '#FFF0CB',
  text: '#261710',
  textSecondary: '#56423A',
  textSubtle: '#897268',
  border: '#261710',
  hairline: '#C0A69B',
  blue: '#261710',
  softAmber: '#FFD54A',
  amberWash: '#FFF0CB',
} as const;

export const darkColors = {
  background: '#261710',
  white: '#3A2A22',
  surface: '#3A2A22',
  canvas: '#261710',
  cream: '#261710',
  creamCard: '#3A2A22',
  creamSoft: '#4A382E',
  yellow: '#FFD54A',
  yellowDeep: '#EBC238',
  yellowSoft: '#5A4630',
  yellowGlow: '#FFE085',
  tangerine: '#FFD54A',
  beak: '#FFD54A',
  blush: '#FFD54A',
  blushSoft: '#5A4630',
  text: '#FFF9EB',
  textSecondary: '#E6D3C4',
  textSubtle: '#C0A69B',
  border: '#FFD54A',
  hairline: '#897268',
  blue: '#FFF9EB',
  softAmber: '#FFD54A',
  amberWash: '#5A4630',
} as const;

export const fonts = {
  rubik: 'Fredoka_600SemiBold',
  rubikExtra: 'Fredoka_600SemiBold',
  jakarta: 'VarelaRound_400Regular',
  jakartaBold: 'Fredoka_600SemiBold',
  mono: 'FragmentMono_400Regular',
  anton: 'Fredoka_600SemiBold',
  archivoBold: 'Fredoka_600SemiBold',
  inter: 'VarelaRound_400Regular',
} as const;

export const space = {
  screen: 24,
  gap: 12,
  target: 44,
  button: 56,
} as const;

export const radius = {
  card: 28,
  button: 999,
  chip: 999,
  sm: 12,
  md: 20,
  lg: 24,
} as const;

export const stickerShadow = {
  card: '0 4px 0 #261710',
  button: '0 4px 0 #261710',
  chip: '0 3px 0 #261710',
} as const;

export type Palette = { [Key in keyof typeof colors]: string };
export type ColorName = keyof typeof colors;
