import { NativeTabs } from 'expo-router/native-tabs';

import { colors } from '@/theme/tokens';

const contentStyle = { backgroundColor: colors.background };

export default function AppTabs() {
  return (
    <NativeTabs
      backgroundColor={colors.background}
      indicatorColor={colors.yellow}
      tintColor={colors.text}
      labelStyle={{
        default: { color: colors.textSecondary },
        selected: { color: colors.text },
      }}>
      <NativeTabs.Trigger name="index" contentStyle={contentStyle}>
        <NativeTabs.Trigger.Label>Flocktin</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="person.2.fill" md="group" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="quests" contentStyle={contentStyle}>
        <NativeTabs.Trigger.Label>Quests</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="flag.fill" md="flag" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="debrief" contentStyle={contentStyle}>
        <NativeTabs.Trigger.Label>Debrief</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="mic.fill" md="mic" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="ducktin" contentStyle={contentStyle}>
        <NativeTabs.Trigger.Label>Ducktin</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="bird.fill" md="pets" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
