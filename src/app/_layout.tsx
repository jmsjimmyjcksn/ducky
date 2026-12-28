import { FragmentMono_400Regular } from '@expo-google-fonts/fragment-mono/400Regular';
import { Fredoka_600SemiBold } from '@expo-google-fonts/fredoka/600SemiBold';
import { VarelaRound_400Regular } from '@expo-google-fonts/varela-round/400Regular';
import { useFonts } from 'expo-font';
import { DefaultTheme, router, Stack, ThemeProvider, type Theme } from 'expo-router';
import { AppState } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect } from 'react';

import { HomeButton } from '@/components/HomeButton';
import { KeyboardDoneBar } from '@/components/keyboard';
import { DataProvider } from '@/data/provider';
import { noteMessagingAppState, takeMessagingReturn } from '@/morning/handoff';
import { useNoteTaps } from '@/notify/listen';
import { PaletteRoot, usePalette } from '@/theme/palette';
import { colors } from '@/theme/tokens';
import { UpdateGate } from '@/update/UpdateGate';

SplashScreen.preventAutoHideAsync();

function Bar() {
  useNoteTaps();
  return <StatusBar style="dark" />;
}

function MessagingReturn() {
  useEffect(() => {
    const sub = AppState.addEventListener('change', (status) => {
      noteMessagingAppState(status);
      if (status !== 'active') {
        return;
      }
      const personId = takeMessagingReturn();
      if (personId) {
        router.push({ pathname: '/after-send', params: { personId, tier: '2' } });
      }
    });
    return () => sub.remove();
  }, []);
  return null;
}

function ThemedApp() {
  const palette = usePalette();
  useEffect(() => {
    void SystemUI.setBackgroundColorAsync(palette.background);
  }, [palette.background]);
  const theme: Theme = {
    ...DefaultTheme,
    dark: false,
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
        <MessagingReturn />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: palette.background } }} />
        <HomeButton />
        <KeyboardDoneBar />
      </DataProvider>
    </ThemeProvider>
  );
}

export default function RootLayout() {
  const [loaded, error] = useFonts({
    Fredoka_600SemiBold,
    VarelaRound_400Regular,
    FragmentMono_400Regular,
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
