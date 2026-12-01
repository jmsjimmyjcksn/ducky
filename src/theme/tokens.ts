export const colors = {
  base: '#0B1020',
  surface: '#131A2E',
  gold: '#F5B93F',
  cyan: '#2DD4EE',
  pink: '#F0567A',
  purple: '#9B6BF3',
  lime: '#9BD147',
  teal: '#2FBFA5',
  softAmber: '#E8A13A',
} as const;

export const fonts = {
  anton: 'Anton',
  archivoBold: 'ArchivoBold',
  inter: 'Inter',
} as const;

export type ColorName = keyof typeof colors;
