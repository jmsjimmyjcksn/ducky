import { SymbolView } from 'expo-symbols';
import { router, Tabs, usePathname } from 'expo-router';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui';
import { strings } from '@/content/strings';
import { useData } from '@/data/provider';
import { usePalette } from '@/theme/palette';
import { colors } from '@/theme/tokens';

type TabItem = {
  href: '/(tabs)/pond' | '/(tabs)/quests' | '/(tabs)/talk' | '/(tabs)/ducky';
  label: string;
  icon: 'drop' | 'flag' | 'mic' | 'face.smiling';
  match: string;
};

const leftTabs: TabItem[] = [
  { href: '/(tabs)/pond', label: strings.pond, icon: 'drop', match: '/pond' },
  { href: '/(tabs)/quests', label: strings.questsTab, icon: 'flag', match: '/quests' },
];

const talkTab: TabItem = { href: '/(tabs)/talk', label: strings.talkTab, icon: 'mic', match: '/talk' };

const rightTabs: TabItem[] = [{ href: '/(tabs)/ducky', label: strings.duckyTab, icon: 'face.smiling', match: '/ducky' }];

function TabBar() {
  const path = usePathname();
  const insets = useSafeAreaInsets();
  const palette = usePalette();
  const { snapshot } = useData();
  const open = (href: TabItem['href'], talk: boolean) => {
    if (talk && !snapshot.profile.micAsked) {
      router.push('/mic');
      return;
    }
    router.replace(href);
  };
  const item = (tab: TabItem, talk = false) => {
    const selected = path.includes(tab.match);
    return (
      <Pressable
        key={tab.href}
        accessibilityRole="button"
        accessibilityLabel={tab.label}
        accessibilityState={{ selected }}
        onPress={() => open(tab.href, talk)}
        style={{ minWidth: talk ? 72 : 64, minHeight: 44, alignItems: 'center', justifyContent: 'flex-end', gap: 2 }}>
        <View
          style={
            talk
              ? {
                  width: 56,
                  height: 56,
                  borderRadius: 28,
                  marginTop: -22,
                  backgroundColor: colors.yellow,
                  borderWidth: 2.5,
                  borderColor: colors.text,
                  alignItems: 'center',
                  justifyContent: 'center',
                }
              : undefined
          }>
          <SymbolView name={tab.icon} size={talk ? 26 : 22} tintColor={talk ? colors.text : palette.text} />
        </View>
        <AppText size={11} weight="label" color={selected ? palette.text : palette.textSecondary}>
          {tab.label}
        </AppText>
      </Pressable>
    );
  };
  return (
    <View
      style={{
        backgroundColor: palette.surface,
        borderTopWidth: 1,
        borderTopColor: palette.yellowDeep,
        paddingTop: 28,
        paddingBottom: Math.max(insets.bottom, 10),
        paddingLeft: Math.max(insets.left, 8),
        paddingRight: Math.max(insets.right, 8),
      }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
        <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'space-evenly', alignItems: 'flex-end' }}>
          {leftTabs.map((tab) => item(tab))}
        </View>
        <View style={{ width: 84, alignItems: 'center' }}>{item(talkTab, true)}</View>
        <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'space-evenly', alignItems: 'flex-end' }}>
          {rightTabs.map((tab) => item(tab))}
        </View>
      </View>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={() => <TabBar />}>
      <Tabs.Screen name="pond" />
      <Tabs.Screen name="quests" />
      <Tabs.Screen name="talk" />
      <Tabs.Screen name="ducky" />
    </Tabs>
  );
}
