/**
 * Dec 27 color call: UI chrome, text, buttons, and icons use Ducky Yellow,
 * Ink Brown, and Warm White. Pond and postcard scene art keep their own colors.
 * Yellow sampled from ducky-logo-new-2026-12-23.jpg. Ink and cream follow the
 * Dec 26 Stitch exploration named in the handoff.
 * Text on yellow is ink. White text is not used on yellow.
 */
export const colors = {
  background: '#FFF9EB',
  white: '#FFF9EB',
  surface: '#FFF9EB',
  canvas: '#FFF9EB',
  cream: '#FFF9EB',
  yellow: '#FFD563',
  yellowDeep: '#E8B82A',
  tangerine: '#FFD563',
  beak: '#FFD563',
  blush: '#FFD563',
  blushSoft: '#FFF9EB',
  text: '#261710',
  textSecondary: '#56423A',
  border: '#261710',
  hairline: '#56423A',
  blue: '#261710',
  softAmber: '#FFD563',
  amberWash: '#FFF9EB',
} as const;

export const darkColors = {
  background: '#261710',
  white: '#261710',
  surface: '#261710',
  canvas: '#261710',
  cream: '#3A2A22',
  yellow: '#FFD563',
  yellowDeep: '#E8B82A',
  tangerine: '#FFD563',
  beak: '#FFD563',
  blush: '#FFD563',
  blushSoft: '#3A2A22',
  text: '#FFF9EB',
  textSecondary: '#E6D3C4',
  border: '#FFD563',
  hairline: '#56423A',
  blue: '#FFF9EB',
  softAmber: '#FFD563',
  amberWash: '#3A2A22',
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
