import { router, Tabs, usePathname } from 'expo-router';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui';
import { TAB_LABELS } from '@/fun/config';
import { usePalette } from '@/theme/palette';
import { stickerShadow } from '@/theme/tokens';

type TabItem = {
  href: '/(tabs)/today' | '/(tabs)/pond' | '/(tabs)/ducky';
  label: string;
  match: string;
};

const tabs: TabItem[] = [
  { href: '/(tabs)/today', label: TAB_LABELS.home, match: '/today' },
  { href: '/(tabs)/pond', label: TAB_LABELS.pond, match: '/pond' },
  { href: '/(tabs)/ducky', label: TAB_LABELS.ducky, match: '/ducky' },
];

function TabBar() {
  const path = usePathname();
  const insets = useSafeAreaInsets();
  const palette = usePalette();
  if (path === '/catch' || path.startsWith('/catch/')) {
    return null;
  }
  return (
    <View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        alignItems: 'center',
        paddingBottom: Math.max(insets.bottom, 12),
        paddingTop: 8,
      }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
          padding: 6,
          borderRadius: 999,
          borderWidth: 3,
          borderColor: palette.border,
          backgroundColor: palette.creamCard,
          boxShadow: stickerShadow.chip,
        }}>
        {tabs.map((tab) => {
          const selected = path.includes(tab.match);
          return (
            <Pressable
              key={tab.href}
              accessibilityRole="button"
              accessibilityLabel={tab.label}
              accessibilityState={{ selected }}
              onPress={() => router.replace(tab.href)}
              style={{
                minWidth: 88,
                minHeight: 36,
                paddingHorizontal: 18,
                borderRadius: 999,
                borderWidth: selected ? 2 : 0,
                borderColor: palette.border,
                backgroundColor: selected ? palette.yellow : 'transparent',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              <AppText size={13} weight="label" color={selected ? palette.text : palette.textSecondary}>
                {tab.label}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={() => <TabBar />}>
      <Tabs.Screen name="today" />
      <Tabs.Screen name="ducky" />
      <Tabs.Screen name="pond" />
      <Tabs.Screen name="quests" options={{ href: null }} />
      <Tabs.Screen name="talk" options={{ href: null }} />
      <Tabs.Screen name="memories" options={{ href: null }} />
    </Tabs>
  );
}
