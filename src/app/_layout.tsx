import { PlusJakartaSans_500Medium } from '@expo-google-fonts/plus-jakarta-sans/500Medium';
import { PlusJakartaSans_700Bold } from '@expo-google-fonts/plus-jakarta-sans/700Bold';
import { Rubik_700Bold } from '@expo-google-fonts/rubik/700Bold';
import { Rubik_800ExtraBold } from '@expo-google-fonts/rubik/800ExtraBold';
import { SourceCodePro_700Bold } from '@expo-google-fonts/source-code-pro/700Bold';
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
import { UpdateGate } from '@/update/UpdateGate';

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
      border: palette.border,
      notification: colors.tangerine,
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
    [fonts.rubik]: Rubik_700Bold,
    [fonts.rubikExtra]: Rubik_800ExtraBold,
    [fonts.jakarta]: PlusJakartaSans_500Medium,
    [fonts.jakartaBold]: PlusJakartaSans_700Bold,
    [fonts.mono]: SourceCodePro_700Bold,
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
      <UpdateGate>
        <ThemedApp />
      </UpdateGate>
    </PaletteRoot>
  );
}
