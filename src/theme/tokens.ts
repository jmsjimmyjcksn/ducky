/**
 * Dec 20 redesign palette. Page canvas is the mockup grey; cards sit on white.
 * Text on yellow or tangerine is charcoal. White text is used on charcoal only.
 * Drifting stays a soft amber/tangerine signal, never red.
 */
export const colors = {
  background: '#F5F6F8',
  white: '#FFFFFF',
  surface: '#FFFFFF',
  canvas: '#F5F6F8',
  cream: '#FFF6D6',
  yellow: '#FFD447',
  yellowDeep: '#E8B82A',
  tangerine: '#FF9E3D',
  beak: '#FF9E3D',
  blush: '#FFA3A3',
  blushSoft: '#FFE8E8',
  text: '#3F424A',
  textSecondary: '#6B707A',
  border: '#E2E4E9',
  hairline: '#E2E4E9',
  blue: '#387FF5',
  softAmber: '#FF9E3D',
  amberWash: '#FFF6D6',
} as const;

export const darkColors = {
  background: '#1C1E24',
  white: '#2A2D35',
  surface: '#2A2D35',
  canvas: '#1C1E24',
  cream: '#3A3420',
  yellow: '#FFD447',
  yellowDeep: '#E8B82A',
  tangerine: '#FF9E3D',
  beak: '#FF9E3D',
  blush: '#FFA3A3',
  blushSoft: '#3A2A2A',
  text: '#F5F6F8',
  textSecondary: '#B4B8C2',
  border: '#3A3E48',
  hairline: '#3A3E48',
  blue: '#387FF5',
  softAmber: '#FF9E3D',
  amberWash: '#3A3420',
} as const;

export const fonts = {
  rubik: 'Rubik_700Bold',
  rubikExtra: 'Rubik_800ExtraBold',
  jakarta: 'PlusJakartaSans_500Medium',
  jakartaBold: 'PlusJakartaSans_700Bold',
  mono: 'SourceCodePro_700Bold',
  anton: 'Rubik_800ExtraBold',
  archivoBold: 'PlusJakartaSans_700Bold',
  inter: 'PlusJakartaSans_500Medium',
} as const;

export const space = {
  screen: 20,
  gap: 12,
  target: 44,
  button: 52,
} as const;

export const radius = {
  card: 24,
  button: 999,
  chip: 999,
  sm: 8,
  md: 16,
  lg: 20,
} as const;

export type Palette = { [Key in keyof typeof colors]: string };
export type ColorName = keyof typeof colors;
