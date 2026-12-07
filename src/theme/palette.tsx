import { createContext, useContext, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';

import { colors, darkColors, type Palette } from '@/theme/tokens';

const PaletteContext = createContext<Palette>(colors);

export function PaletteRoot({ children }: { children: ReactNode }) {
  const scheme = useColorScheme();
  const value = scheme === 'dark' ? darkColors : colors;
  return <PaletteContext.Provider value={value}>{children}</PaletteContext.Provider>;
}

export function usePalette(): Palette {
  return useContext(PaletteContext);
}
