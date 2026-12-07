/**
 * Ducktin v6.1 palette. Jimmy set it on 2026-12-01.
 * Yellow is a fill behind near-black text, always outlined in ink.
 * White text is never placed on yellow.
 */
export const colors = {
  background: '#FFFFFF',
  surface: '#FFF9E6',
  yellow: '#F7DB56',
  yellowDeep: '#E4B948',
  beak: '#ED8E3E',
  text: '#0D0000',
  textSecondary: '#5A5240',
  blue: '#387FF5',
  softAmber: '#E8A13A',
  amberWash: '#FFF1D6',
  hairline: 'rgba(13,0,0,0.08)',
  white: '#FFFFFF',
} as const;

export const darkColors = {
  background: '#14110A',
  surface: '#1F1A0F',
  yellow: '#F7DB56',
  yellowDeep: '#E4B948',
  beak: '#ED8E3E',
  text: '#FFF9E6',
  textSecondary: '#C9BFA3',
  blue: '#387FF5',
  softAmber: '#E8A13A',
  amberWash: '#3A2A0C',
  hairline: '#3A3220',
  white: '#1F1A0F',
} as const;

export const fonts = {
  anton: 'Anton',
  archivoBold: 'ArchivoBold',
  inter: 'Inter',
} as const;

export const space = {
  screen: 24,
  gap: 12,
  target: 44,
  button: 56,
} as const;

export const radius = {
  card: 24,
  button: 28,
  chip: 22,
} as const;

export type Palette = { [Key in keyof typeof colors]: string };
export type ColorName = keyof typeof colors;
