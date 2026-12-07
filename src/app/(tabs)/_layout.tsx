import { SymbolView } from 'expo-symbols';
import { router, Tabs, usePathname } from 'expo-router';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui';
import { strings } from '@/content/strings';
import { useData } from '@/data/provider';
import { usePalette } from '@/theme/palette';
import { colors } from '@/theme/tokens';

const tabs = [
  { href: '/(tabs)/pond' as const, label: strings.pond, icon: 'drop' as const, match: '/pond' },
  { href: '/(tabs)/quests' as const, label: strings.questsTab, icon: 'flag' as const, match: '/quests' },
  { href: '/(tabs)/talk' as const, label: strings.talkTab, icon: 'mic' as const, match: '/talk' },
  { href: '/(tabs)/ducky' as const, label: strings.duckyTab, icon: 'face.smiling' as const, match: '/ducky' },
];

function TabBar() {
  const path = usePathname();
  const insets = useSafeAreaInsets();
  const palette = usePalette();
  const { snapshot } = useData();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'flex-end',
        justifyContent: 'space-around',
        backgroundColor: palette.surface,
        borderTopWidth: 1,
        borderTopColor: palette.yellowDeep,
        paddingTop: 8,
        paddingBottom: Math.max(insets.bottom, 10),
        paddingHorizontal: 8,
      }}>
      {tabs.map((tab) => {
        const selected = path.includes(tab.match);
        const talk = tab.match === '/talk';
        return (
          <Pressable
            key={tab.href}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            onPress={() => {
              if (talk && !snapshot.profile.micAsked) {
                router.push('/mic');
                return;
              }
              router.replace(tab.href);
            }}
            style={{ minWidth: 64, minHeight: 44, alignItems: 'center', justifyContent: 'center', gap: 2 }}>
            <View
              style={
                talk
                  ? {
                      width: 56,
                      height: 56,
                      borderRadius: 28,
                      marginTop: -28,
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
      })}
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
