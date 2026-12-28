import { router } from 'expo-router';

import { AppText, Button, Screen } from '@/components/ui';

export default function MysteryScreen() {
  return (
    <Screen footer={<Button label="Back" onPress={() => router.back()} />}>
      <AppText size={28} weight="title">
        Mystery box
      </AppText>
      <AppText>Cost and odds are not set yet, so this box does not open and does not spend Feathers.</AppText>
    </Screen>
  );
}
