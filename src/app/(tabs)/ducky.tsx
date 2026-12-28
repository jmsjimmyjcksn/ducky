import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { DuckyLook } from '@/components/DuckyLook';
import { PondStage } from '@/components/PondStage';
import { AppText, Button } from '@/components/ui';
import { currentGrowthStage, growthStageName } from '@/companion/growth';
import { useData } from '@/data/provider';
import { contactLabel } from '@/game/rules';
import { useLook } from '@/hooks/useLook';

export default function DuckyScreen() {
  const look = useLook();
  const { snapshot } = useData();
  const [now] = useState(() => Date.now());
  const quiet = snapshot.people.some((person) => contactLabel(person.lastContactAt, now).drifting);
  const stage = currentGrowthStage();
  return (
    <PondStage
      kind={quiet ? 'lonely' : 'spring'}
      header={
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <AppText size={14} weight="label">
            {snapshot.profile.feathers} Feathers
          </AppText>
          <Pressable accessibilityRole="button" onPress={() => router.push('/settings')}>
            <AppText size={14} weight="label">
              Settings
            </AppText>
          </Pressable>
        </View>
      }
      footer={
        <>
          <Button label="Spend time with Ducky" onPress={() => router.push('/interact')} />
          <Button label="Growth" tone="outline" onPress={() => router.push('/growth')} />
          <Button label="Dress Ducky" tone="ghost" onPress={() => router.push('/closet')} />
        </>
      }>
      <DuckyLook look={look} size={200} stage={stage} />
      <View style={{ backgroundColor: '#FFF9EB', borderRadius: 16, paddingHorizontal: 14, paddingVertical: 10, gap: 4 }}>
        <AppText size={22} weight="title" center>
          {growthStageName(stage)}
        </AppText>
        <AppText center muted>
          {quiet ? 'Ducky is waiting, quietly.' : 'Ducky is warm when your people are warm.'}
        </AppText>
      </View>
    </PondStage>
  );
}
