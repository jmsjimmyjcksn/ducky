import { router } from 'expo-router';
import { Image } from 'react-native';

import { AppText, Button, Screen } from '@/components/ui';
import { GROWTH_STAGES, currentGrowthStage, growthStageName, nextWorldChange } from '@/companion/growth';

export default function GrowthScreen() {
  const stage = currentGrowthStage();
  return (
    <Screen footer={<Button label="Back" onPress={() => router.back()} />}>
      <AppText size={28} weight="title">
        Growth
      </AppText>
      <AppText>
        {growthStageName(stage)}. {nextWorldChange(stage)}
      </AppText>
      <AppText muted>How many quests or returned postcards move each stage is not set yet.</AppText>
      <Image
        accessibilityLabel="Ducky growth stages"
        source={require('@/assets/redesign/cutout/lineup.png')}
        style={{ width: '100%', height: 220, resizeMode: 'contain' }}
      />
      {GROWTH_STAGES.map((item) => (
        <AppText key={item.stage}>
          {item.stage}. {item.name}
          {item.stage === stage ? ' · here for now' : ''}
        </AppText>
      ))}
    </Screen>
  );
}
