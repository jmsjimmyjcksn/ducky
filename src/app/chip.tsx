import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Ducky } from '@/components/Ducky';
import { AppText, Button, ChoiceChip, Screen } from '@/components/ui';
import { knowChips, strings } from '@/content/strings';
import { useData } from '@/data/provider';

export default function ChipScreen() {
  const { repo, refresh, snapshot } = useData();
  const profile = snapshot.profile;
  const [group, setGroup] = useState(profile.pendingGroup || 'Friend');
  const go = (nextGroup: string) => {
    void repo
      .setPending(profile.pendingName || 'Sam', nextGroup)
      .then(() => repo.createFirstPerson())
      .then(() => {
        refresh();
        router.replace('/first-quest');
      });
  };
  return (
    <Screen
      footer={
        <>
          <Button label={strings.next} onPress={() => go(group)} />
          <Button label={strings.skip} tone="ghost" onPress={() => go('Friend')} />
        </>
      }>
      <AppText size={44} weight="title">
        {strings.chipTitle}
      </AppText>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Ducky pose="curious" size={110} />
        <AppText weight="label">{strings.chipAsk(profile.pendingName || 'Sam')}</AppText>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        {knowChips.map((chip) => (
          <ChoiceChip key={chip} label={chip} selected={group === chip} onPress={() => setGroup(chip)} />
        ))}
      </View>
    </Screen>
  );
}
