import { NativeTabs } from 'expo-router/native-tabs';
import { Platform } from 'react-native';

import { colors } from '@/theme/tokens';

const contentStyle = { backgroundColor: colors.base };

// Android draws a gold indicator behind the selected label, so that label is dark.
// iOS uses the system tab bar, so the selected label stays gold.
const selectedLabelColor = Platform.OS === 'ios' ? colors.gold : colors.base;

export default function AppTabs() {
  return (
    <NativeTabs
      backgroundColor={colors.base}
      indicatorColor={colors.gold}
      tintColor={colors.gold}
      labelStyle={{
        default: { color: '#F4F6FB' },
        selected: { color: selectedLabelColor },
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
