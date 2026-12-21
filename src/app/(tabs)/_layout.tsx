import { router, Tabs, usePathname } from 'expo-router';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TabIcon, type TabIconName } from '@/components/TabIcon';
import { AppText } from '@/components/ui';
import { useData } from '@/data/provider';
import { TAB_LABELS } from '@/fun/config';
import { usePalette } from '@/theme/palette';

type TabItem = {
  href: '/(tabs)/pond' | '/(tabs)/quests' | '/(tabs)/talk' | '/(tabs)/ducky' | '/(tabs)/memories';
  label: string;
  icon: TabIconName;
  match: string;
  debrief?: boolean;
};

const leftTabs: TabItem[] = [
  { href: '/(tabs)/pond', label: TAB_LABELS.home, icon: 'home', match: '/pond' },
  { href: '/(tabs)/quests', label: TAB_LABELS.quests, icon: 'quests', match: '/quests' },
];

const debriefTab: TabItem = {
  href: '/(tabs)/talk',
  label: TAB_LABELS.debrief,
  icon: 'debrief',
  match: '/talk',
  debrief: true,
};

const rightTabs: TabItem[] = [
  { href: '/(tabs)/ducky', label: TAB_LABELS.ducky, icon: 'ducky', match: '/ducky' },
  { href: '/(tabs)/memories', label: TAB_LABELS.memories, icon: 'memories', match: '/memories' },
];

function TabGlyph({ tab, selected }: { tab: TabItem; selected: boolean }) {
  const palette = usePalette();
  const debrief = tab.debrief === true;
  return (
    <View
      style={
        debrief
          ? {
              width: 56,
              height: 56,
              borderRadius: 28,
              marginTop: -20,
              backgroundColor: palette.yellow,
              borderWidth: 2,
              borderColor: palette.white,
              alignItems: 'center',
              justifyContent: 'center',
            }
          : {
              width: 44,
              height: 32,
              borderRadius: 16,
              backgroundColor: selected ? palette.yellow : 'transparent',
              alignItems: 'center',
              justifyContent: 'center',
            }
      }>
      <TabIcon name={tab.icon} selected={selected || debrief} size={debrief ? 26 : 22} />
    </View>
  );
}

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
    return (
      <Pressable
        key={tab.href}
        accessibilityRole="button"
        accessibilityLabel={tab.label}
        accessibilityState={{ selected }}
        onPress={() => open(tab)}
        style={{ minWidth: tab.debrief ? 72 : 56, minHeight: 44, alignItems: 'center', justifyContent: 'flex-end', gap: 4 }}>
        <TabGlyph tab={tab} selected={selected} />
        <AppText size={12} weight="label" color={selected ? palette.text : palette.textSecondary}>
          {tab.label}
        </AppText>
      </Pressable>
    );
  };
  return (
    <View
      style={{
        backgroundColor: palette.white,
        borderTopWidth: 1,
        borderTopColor: palette.border,
        paddingTop: 8,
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
