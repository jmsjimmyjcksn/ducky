import { createContext, useContext, type ReactNode } from 'react';

import { colors, type Palette } from '@/theme/tokens';

const PaletteContext = createContext<Palette>(colors);

export function PaletteRoot({ children }: { children: ReactNode }) {
  return <PaletteContext.Provider value={colors}>{children}</PaletteContext.Provider>;
}

export function usePalette(): Palette {
  return useContext(PaletteContext);
}
