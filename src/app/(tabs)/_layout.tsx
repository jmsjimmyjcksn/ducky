import { SymbolView } from 'expo-symbols';
import { router, Tabs, usePathname } from 'expo-router';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui';
import { useData } from '@/data/provider';
import { TAB_LABELS } from '@/fun/config';
import { usePalette } from '@/theme/palette';
import { colors } from '@/theme/tokens';

type TabItem = {
  href: '/(tabs)/pond' | '/(tabs)/quests' | '/(tabs)/talk' | '/(tabs)/ducky' | '/(tabs)/memories';
  label: string;
  icon: 'house' | 'flag' | 'mic' | 'face.smiling' | 'book.closed';
  match: string;
  debrief?: boolean;
};

const leftTabs: TabItem[] = [
  { href: '/(tabs)/pond', label: TAB_LABELS.home, icon: 'house', match: '/pond' },
  { href: '/(tabs)/quests', label: TAB_LABELS.quests, icon: 'flag', match: '/quests' },
];

const debriefTab: TabItem = {
  href: '/(tabs)/talk',
  label: TAB_LABELS.debrief,
  icon: 'mic',
  match: '/talk',
  debrief: true,
};

const rightTabs: TabItem[] = [
  { href: '/(tabs)/ducky', label: TAB_LABELS.ducky, icon: 'face.smiling', match: '/ducky' },
  { href: '/(tabs)/memories', label: TAB_LABELS.memories, icon: 'book.closed', match: '/memories' },
];

function TabBar() {
  const path = usePathname();
  const insets = useSafeAreaInsets();
  const palette = usePalette();
  const { snapshot } = useData();
  const open = (tab: TabItem) => {
    if (tab.debrief && !snapshot.profile.micAsked) {
      router.push('/mic');
      return;
    }
    router.replace(tab.href);
  };
  const item = (tab: TabItem) => {
    const selected = path.includes(tab.match);
    const debrief = tab.debrief === true;
    return (
      <Pressable
        key={tab.href}
        accessibilityRole="button"
        accessibilityLabel={tab.label}
        accessibilityState={{ selected }}
        onPress={() => open(tab)}
        style={{ minWidth: debrief ? 72 : 56, minHeight: 44, alignItems: 'center', justifyContent: 'flex-end', gap: 2 }}>
        <View
          style={
            debrief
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
          <SymbolView name={tab.icon} size={debrief ? 26 : 20} tintColor={debrief ? colors.text : palette.text} />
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
        <View style={{ width: 76, alignItems: 'center' }}>{item(debriefTab)}</View>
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
      <Tabs.Screen name="memories" />
    </Tabs>
  );
}
