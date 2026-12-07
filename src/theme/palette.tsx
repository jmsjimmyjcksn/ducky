import { createContext, useContext, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';

import { colors, darkColors, type Palette } from '@/theme/tokens';

const PaletteContext = createContext<Palette>(colors);

export function PaletteRoot({ children }: { children: ReactNode }) {
  return <PaletteContext.Provider value={colors}>{children}</PaletteContext.Provider>;
}

/** Dark tokens apply on Home (Pond) only. Other screens stay light. */
export function DarkHomeScope({ children }: { children: ReactNode }) {
  const scheme = useColorScheme();
  const value = scheme === 'dark' ? darkColors : colors;
  return <PaletteContext.Provider value={value}>{children}</PaletteContext.Provider>;
}

export function usePalette(): Palette {
  return useContext(PaletteContext);
}
