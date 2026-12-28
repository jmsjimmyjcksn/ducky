import { router, usePathname } from 'expo-router';
import { Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui';
import { useData } from '@/data/provider';
import { usePalette } from '@/theme/palette';
import { stickerShadow } from '@/theme/tokens';

const HOME_PATHS = new Set(['/', '/today', '/(tabs)/today']);
const ONBOARDING = new Set(['/egg', '/hatched', '/name', '/chip', '/catch-onboarding', '/notify', '/first-quest']);

export function HomeButton() {
  const path = usePathname();
  const insets = useSafeAreaInsets();
  const palette = usePalette();
  const { snapshot } = useData();
  if (!snapshot.profile.onboarded && snapshot.profile.stage !== 'home') {
    return null;
  }
  if (HOME_PATHS.has(path) || ONBOARDING.has(path) || path.startsWith('/catch')) {
    return null;
  }
  const tabbed = path === '/pond' || path === '/ducky';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Home"
      onPress={() => router.replace('/(tabs)/today')}
      style={{
        position: 'absolute',
        left: 16,
        ...(tabbed ? { bottom: Math.max(insets.bottom, 12) + 64 } : { top: insets.top + 58 }),
        zIndex: 20,
        minHeight: 40,
        paddingHorizontal: 16,
        borderRadius: 999,
        borderWidth: 3,
        borderColor: palette.border,
        backgroundColor: palette.yellow,
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: stickerShadow.chip,
      }}>
      <AppText size={14} weight="label">
        Home
      </AppText>
    </Pressable>
  );
}
