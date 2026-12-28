import { router, Tabs, usePathname } from 'expo-router';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TabIcon, type TabIconName } from '@/components/TabIcon';
import { AppText } from '@/components/ui';
import { TAB_LABELS } from '@/fun/config';
import { usePalette } from '@/theme/palette';

type TabItem = {
  href: '/(tabs)/today' | '/(tabs)/catch' | '/(tabs)/ducky';
  label: string;
  icon: TabIconName;
  match: string;
};

const tabs: TabItem[] = [
  { href: '/(tabs)/today', label: TAB_LABELS.home, icon: 'home', match: '/today' },
  { href: '/(tabs)/catch', label: TAB_LABELS.catch, icon: 'debrief', match: '/catch' },
  { href: '/(tabs)/ducky', label: TAB_LABELS.ducky, icon: 'ducky', match: '/ducky' },
];

function TabBar() {
  const path = usePathname();
  const insets = useSafeAreaInsets();
  const palette = usePalette();
  return (
    <View
      style={{
        backgroundColor: palette.cream,
        borderTopWidth: 2,
        borderTopColor: palette.text,
        paddingTop: 8,
        paddingBottom: Math.max(insets.bottom, 10),
        paddingHorizontal: 8,
      }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-evenly', alignItems: 'flex-end' }}>
        {tabs.map((tab) => {
          const selected = path.includes(tab.match);
          return (
            <Pressable
              key={tab.href}
              accessibilityRole="button"
              accessibilityLabel={tab.label}
              accessibilityState={{ selected }}
              onPress={() => router.replace(tab.href)}
              style={{ minWidth: 72, minHeight: 44, alignItems: 'center', justifyContent: 'flex-end', gap: 4 }}>
              <View
                style={{
                  width: 44,
                  height: 32,
                  borderRadius: 16,
                  backgroundColor: selected ? palette.yellow : 'transparent',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                <TabIcon name={tab.icon} selected={selected} size={22} />
              </View>
              <AppText size={12} weight="label" color={selected ? palette.text : palette.textSecondary}>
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
      <Tabs.Screen name="catch" />
      <Tabs.Screen name="ducky" />
      <Tabs.Screen name="pond" options={{ href: null }} />
      <Tabs.Screen name="quests" options={{ href: null }} />
      <Tabs.Screen name="talk" options={{ href: null }} />
      <Tabs.Screen name="memories" options={{ href: null }} />
    </Tabs>
  );
}
