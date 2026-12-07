import { Anton_400Regular } from '@expo-google-fonts/anton/400Regular';
import { Archivo_700Bold } from '@expo-google-fonts/archivo/700Bold';
import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { useFonts } from 'expo-font';
import { DefaultTheme, Stack, ThemeProvider, type Theme } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';

import { DataProvider } from '@/data/provider';
import { useNoteTaps } from '@/notify/listen';
import { PaletteRoot, usePalette } from '@/theme/palette';
import { colors, fonts } from '@/theme/tokens';

SplashScreen.preventAutoHideAsync();

function Bar() {
  const scheme = useColorScheme();
  useNoteTaps();
  return <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />;
}

function ThemedApp() {
  const palette = usePalette();
  const scheme = useColorScheme();
  useEffect(() => {
    void SystemUI.setBackgroundColorAsync(palette.background);
  }, [palette.background]);
  const theme: Theme = {
    ...DefaultTheme,
    dark: scheme === 'dark',
    colors: {
      ...DefaultTheme.colors,
      primary: colors.yellow,
      background: palette.background,
      card: palette.surface,
      text: palette.text,
      border: colors.yellowDeep,
      notification: colors.beak,
    },
  };
  return (
    <ThemeProvider value={theme}>
      <DataProvider>
        <Bar />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: palette.background } }} />
      </DataProvider>
    </ThemeProvider>
  );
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
      <ThemedApp />
    </PaletteRoot>
  );
}
