import { usePathname } from 'expo-router';
import { TabList, Tabs, TabSlot, TabTrigger } from 'expo-router/ui';
import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts } from '@/theme/tokens';

const tabs = [
  { name: 'index', href: '/', label: 'Flocktin' },
  { name: 'quests', href: '/quests', label: 'Quests' },
  { name: 'debrief', href: '/debrief', label: 'Debrief' },
  { name: 'ducktin', href: '/ducktin', label: 'Ducktin' },
] as const;

export default function AppTabs() {
  return (
    <View style={styles.root}>
      <Tabs>
        <TabSlot style={styles.slot} />
        <TabList style={styles.bar}>
          {tabs.map((tab) => (
            <TabTrigger key={tab.name} name={tab.name} href={tab.href} style={styles.trigger}>
              <TabLabel href={tab.href} label={tab.label} />
            </TabTrigger>
          ))}
        </TabList>
      </Tabs>
    </View>
  );
}

function TabLabel({ href, label }: { href: string; label: string }) {
  const pathname = usePathname();
  const focused = pathname === href;

  return <Text style={[styles.label, focused ? styles.labelFocused : null]}>{label}</Text>;
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  slot: {
    flex: 1,
    backgroundColor: colors.background,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.yellowDeep,
    paddingVertical: 10,
    paddingHorizontal: 4,
  },
  trigger: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
  },
  label: {
    color: colors.textSecondary,
    fontFamily: fonts.inter,
    fontSize: 13,
    textAlign: 'center',
    overflow: 'hidden',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  labelFocused: {
    color: colors.text,
    backgroundColor: colors.yellow,
    fontFamily: fonts.archivoBold,
  },
});
