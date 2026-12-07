import { Anton_400Regular } from '@expo-google-fonts/anton/400Regular';
import { Archivo_700Bold } from '@expo-google-fonts/archivo/700Bold';
import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { useFonts } from 'expo-font';
import { DefaultTheme, Stack, ThemeProvider, usePathname, type Theme } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';

import { DataProvider } from '@/data/provider';
import { useNoteTaps } from '@/notify/listen';
import { PaletteRoot } from '@/theme/palette';
import { colors, fonts } from '@/theme/tokens';

const theme: Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.yellow,
    background: colors.background,
    card: colors.surface,
    text: colors.text,
    border: colors.yellowDeep,
    notification: colors.beak,
  },
};

SplashScreen.preventAutoHideAsync();
void SystemUI.setBackgroundColorAsync(colors.background);

function Bar() {
  const path = usePathname();
  const scheme = useColorScheme();
  const darkHome = scheme === 'dark' && path.includes('pond');
  useNoteTaps();
  return <StatusBar style={darkHome ? 'light' : 'dark'} />;
}

export default function RootLayout() {
  const [loaded, error] = useFonts({
    [fonts.anton]: Anton_400Regular,
    [fonts.archivoBold]: Archivo_700Bold,
    [fonts.inter]: Inter_400Regular,
  });

  useEffect(() => {
    if (loaded || error) {
      SplashScreen.hideAsync();
    }
  }, [loaded, error]);

  if (!loaded && !error) {
    return null;
  }

  return (
    <PaletteRoot>
      <ThemeProvider value={theme}>
        <DataProvider>
          <Bar />
          <Stack screenOptions={{ headerShown: false }} />
        </DataProvider>
      </ThemeProvider>
    </PaletteRoot>
  );
}
