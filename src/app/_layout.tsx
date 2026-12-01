import { Anton_400Regular } from '@expo-google-fonts/anton/400Regular';
import { Archivo_700Bold } from '@expo-google-fonts/archivo/700Bold';
import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { DarkTheme, ThemeProvider, type Theme } from 'expo-router';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect } from 'react';

import AppTabs from '@/components/app-tabs';
import { openDatabase } from '@/db/database';
import { colors, fonts } from '@/theme/tokens';

const theme: Theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: colors.gold,
    background: colors.base,
    card: colors.surface,
    text: '#F4F6FB',
    border: colors.surface,
    notification: colors.gold,
  },
};

SplashScreen.preventAutoHideAsync();
void SystemUI.setBackgroundColorAsync(colors.base);

export default function RootLayout() {
  const [loaded, error] = useFonts({
    [fonts.anton]: Anton_400Regular,
    [fonts.archivoBold]: Archivo_700Bold,
    [fonts.inter]: Inter_400Regular,
  });

  useEffect(() => {
    openDatabase();
  }, []);

  useEffect(() => {
    if (loaded || error) {
      SplashScreen.hideAsync();
    }
  }, [loaded, error]);

  if (!loaded && !error) {
    return null;
  }

  return (
    <ThemeProvider value={theme}>
      <StatusBar style="light" />
      <AppTabs />
    </ThemeProvider>
  );
}
