/**
 * Light palette from the Ducktin logo.
 * Jimmy replaced the navy and gold look with this on 2026-12-01.
 * Text on yellow, yellowDeep, or beak is `text`. White is never used on yellow.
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
} as const;

export const fonts = {
  anton: 'Anton',
  archivoBold: 'ArchivoBold',
  inter: 'Inter',
} as const;

export type ColorName = keyof typeof colors;
